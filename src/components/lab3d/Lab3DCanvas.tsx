"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RotateCcw, Orbit, Sparkles, Maximize2 } from "lucide-react";
import type { Lab3DScenePreset } from "@/modules/experiments/types";

export interface Lab3DStateProps {
  preset: Lab3DScenePreset;
  /** 현재 조작변인 값 (예: 온도 20~80, 추 개수 0~5, 거리 10~30, 전지 1~4) */
  xValue: number;
  /** 조작변인 최소/최대 (범용 정규화용) */
  minX?: number;
  maxX?: number;
  /** 용해 시뮬레이터 전용 옵션 */
  solute?: "설탕" | "소금";
  waterVolumeMl?: 50 | 100;
  spoons?: number;
  dissolvedSpoons?: number;
  excessSpoons?: number;
  particleCount?: number;
  /** 전자석 전용 스위치 상태 */
  switchClosed?: boolean;
  /** 결과값 (표시/참고용) */
  yValue?: number;
  /** HUD 오버레이 라벨 */
  hudTitle?: string;
  hudSubtitle?: string;
  heightClassName?: string;
}

function createSoftParticleTexture(
  innerColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, outerColor);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const ocean = ctx.createLinearGradient(0, 0, 0, 256);
    ocean.addColorStop(0, "#0c4a6e");
    ocean.addColorStop(0.5, "#0284c7");
    ocean.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 512, 256);

    // Continents (stylized high-contrast 4K globe)
    ctx.fillStyle = "#22c55e";
    const blobs = [
      [110, 95, 48, 36],
      [145, 155, 32, 46],
      [265, 85, 56, 38],
      [290, 140, 36, 42],
      [385, 95, 64, 44],
      [420, 175, 30, 22],
    ];
    for (const [x, y, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Polar caps & soft cloud swirls
    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 238, 512, 18);

    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.ellipse(
        (i * 41) % 512,
        36 + ((i * 29) % 180),
        34,
        7,
        0.1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarShape(): THREE.Shape {
  const shape = new THREE.Shape();
  const outer = 0.44;
  const inner = 0.2;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function Lab3DCanvas(props: Lab3DStateProps) {
  const {
    preset,
    minX = 0,
    maxX = 100,
    hudTitle,
    hudSubtitle,
    heightClassName = "h-[330px] sm:h-[380px]",
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);
  const resetCamRef = useRef<(() => void) | null>(null);

  // 최신 props를 애니메이션 루프와 동기화하기 위한 ref (effect 내부에서 안전하게 갱신)
  const liveStateRef = useRef<Lab3DStateProps>(props);
  const autoRotateRef = useRef<boolean>(autoRotate);

  useEffect(() => {
    liveStateRef.current = props;
    autoRotateRef.current = autoRotate;
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      window.requestAnimationFrame(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // 스튜디오 HDR 환경 반사맵
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const defaultCamPos =
      preset === "optics"
        ? new THREE.Vector3(0.4, 2.3, 6.2)
        : preset === "astronomy"
          ? new THREE.Vector3(0, 2.8, 6.4)
          : new THREE.Vector3(0.8, 2.2, 5.2);
    const defaultTarget =
      preset === "dissolution" || preset === "thermal"
        ? new THREE.Vector3(0, 0.45, 0)
        : preset === "spring"
          ? new THREE.Vector3(0, 0.65, 0)
          : new THREE.Vector3(0, 0.2, 0);

    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // 4K 스튜디오 3점 조명 + 컬러 림 라이트
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(4.5, 7.5, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x38bdf8, 6.5, 14);
    rimCyan.position.set(-3.6, 2.6, -2.8);
    scene.add(rimCyan);

    const rimViolet = new THREE.PointLight(0x818cf8, 5.0, 14);
    rimViolet.position.set(3.8, 2.2, -2.4);
    scene.add(rimViolet);

    // 반사형 스튜디오 실험실 원형 테이블
    const tableGroup = new THREE.Group();
    if (preset !== "astronomy") {
      const tableGeo = new THREE.CylinderGeometry(3.4, 3.6, 0.24, 64);
      const tableMat = new THREE.MeshStandardMaterial({
        color: 0x0b1222,
        metalness: 0.45,
        roughness: 0.25,
      });
      const tableMesh = new THREE.Mesh(tableGeo, tableMat);
      tableMesh.position.y = -1.18;
      tableMesh.receiveShadow = true;
      tableGroup.add(tableMesh);

      const gridRingGeo = new THREE.RingGeometry(1.8, 1.84, 64);
      const gridRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      });
      const gridRing = new THREE.Mesh(gridRingGeo, gridRingMat);
      gridRing.rotation.x = -Math.PI / 2;
      gridRing.position.y = -1.055;
      tableGroup.add(gridRing);
      scene.add(tableGroup);
    }

    // 배경 부유 미세 입자 (4K 시네마 심도감)
    const ambientDustCount = 48;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(ambientDustCount * 3);
    for (let i = 0; i < ambientDustCount; i++) {
      dustPositions[i * 3] = ((i * 73) % 100) / 12.5 - 4;
      dustPositions[i * 3 + 1] = ((i * 41) % 100) / 22 - 0.6;
      dustPositions[i * 3 + 2] = ((i * 89) % 100) / 14 - 3.5;
    }
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustPositions, 3)
    );
    const dustTex = createSoftParticleTexture(
      "rgba(186,230,253,0.9)",
      "rgba(56,189,248,0.25)"
    );
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      map: dustTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 프리셋별 3D 오브젝트 & 동적 업데이트 핸들러
    const apparatus = new THREE.Group();
    scene.add(apparatus);

    let updateSceneDynamic: (time: number, state: Lab3DStateProps) => void =
      () => {};

    const disposableTextures: THREE.Texture[] = [dustTex, envTarget.texture];
    const steamTex = createSoftParticleTexture(
      "rgba(241,245,249,0.8)",
      "rgba(186,230,253,0.28)"
    );
    disposableTextures.push(steamTex);

    if (preset === "dissolution" || preset === "thermal") {
      // 1) 핫플레이트 + 발열 링
      const plateBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.28, 0.2, 48),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.72,
          roughness: 0.28,
        })
      );
      plateBase.position.y = -0.95;
      plateBase.castShadow = true;
      plateBase.receiveShadow = true;
      apparatus.add(plateBase);

      const heaterRingMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: new THREE.Color(0xf97316),
        emissiveIntensity: 0.2,
        roughness: 0.4,
      });
      const heaterRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.045, 16, 48),
        heaterRingMat
      );
      heaterRing.rotation.x = Math.PI / 2;
      heaterRing.position.y = -0.84;
      apparatus.add(heaterRing);

      const heatGlowLight = new THREE.PointLight(0xf97316, 1.5, 4.5);
      heatGlowLight.position.set(0, -0.7, 0);
      apparatus.add(heatGlowLight);

      // 2) 보로실리케이트 유리 비커 (물리 굴절 재질)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transmission: 0.9,
        opacity: 1,
        transparent: true,
        roughness: 0.05,
        ior: 1.5,
        thickness: 0.25,
        clearcoat: 1,
        side: THREE.DoubleSide,
      });
      const beakerWall = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.86, 2.05, 48, 1, true),
        glassMat
      );
      beakerWall.position.y = 0.2;
      apparatus.add(beakerWall);

      const beakerBottom = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.86, 0.06, 48),
        glassMat
      );
      beakerBottom.position.y = -0.8;
      apparatus.add(beakerBottom);

      const beakerRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.032, 16, 48),
        glassMat
      );
      beakerRim.rotation.x = Math.PI / 2;
      beakerRim.position.y = 1.225;
      apparatus.add(beakerRim);

      // 눈금 링 (50mL / 100mL)
      const markMat = new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.7,
      });
      const mark50 = new THREE.Mesh(
        new THREE.TorusGeometry(0.868, 0.008, 8, 48, Math.PI * 0.45),
        markMat
      );
      mark50.rotation.x = Math.PI / 2;
      mark50.rotation.z = -Math.PI * 0.22;
      mark50.position.y = 0.02;
      apparatus.add(mark50);

      const mark100 = new THREE.Mesh(
        new THREE.TorusGeometry(0.868, 0.008, 8, 48, Math.PI * 0.45),
        markMat
      );
      mark100.rotation.x = Math.PI / 2;
      mark100.rotation.z = -Math.PI * 0.22;
      mark100.position.y = 0.78;
      apparatus.add(mark100);

      // 3) 동적 물기둥 (50mL vs 100mL 수위 변화)
      const waterMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transmission: 0.72,
        transparent: true,
        opacity: 0.78,
        roughness: 0.08,
        ior: 1.33,
      });
      const waterMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.81, 0.81, 1.0, 48),
        waterMat
      );
      apparatus.add(waterMesh);

      // 4) 수증기 3D 스프라이트 풀 (온도에 따라 활성 수·속도·불투명도 가변)
      const steamPool: Array<{
        sprite: THREE.Sprite;
        phase: number;
        speed: number;
        rad: number;
        angle: number;
      }> = [];
      for (let i = 0; i < 24; i++) {
        const sMat = new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(sMat);
        sprite.scale.set(0.55, 0.55, 1);
        apparatus.add(sprite);
        steamPool.push({
          sprite,
          phase: (i / 24) * Math.PI * 2,
          speed: 0.65 + (i % 5) * 0.14,
          rad: 0.12 + (i % 4) * 0.14,
          angle: i * 1.37,
        });
      }

      // 5) 녹아서 사라지는 용질 입자 반짝임 풀
      const dissolvePool: Array<{
        mesh: THREE.Mesh;
        phase: number;
        rad: number;
        angle: number;
      }> = [];
      const dissolveGeo = new THREE.OctahedronGeometry(0.032, 0);
      for (let i = 0; i < 16; i++) {
        const dMat = new THREE.MeshStandardMaterial({
          color: 0xfef3c7,
          emissive: new THREE.Color(0xfde68a),
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0,
        });
        const mesh = new THREE.Mesh(dissolveGeo, dMat);
        apparatus.add(mesh);
        dissolvePool.push({
          mesh,
          phase: (i / 16) * 1.0,
          rad: 0.15 + (i % 5) * 0.11,
          angle: i * 2.1,
        });
      }

      // 6) 바닥에 쌓이는 실제 초과 결정 입자 풀 (최대 40개)
      const crystalPool: THREE.Mesh[] = [];
      const crystalGeo = new THREE.BoxGeometry(0.085, 0.085, 0.085);
      const sugarCrystalMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef3c7,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.8,
      });
      const saltCrystalMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 0.9,
      });

      for (let i = 0; i < 40; i++) {
        const mesh = new THREE.Mesh(crystalGeo, sugarCrystalMat);
        const layer = Math.floor(i / 14);
        const idxInLayer = i % 14;
        const ringRadius = idxInLayer === 0 ? 0.0 : idxInLayer < 6 ? 0.24 : 0.48;
        const ringAngle =
          idxInLayer < 6
            ? (idxInLayer / 5) * Math.PI * 2 + layer * 0.4
            : ((idxInLayer - 6) / 8) * Math.PI * 2 + layer * 0.3;
        mesh.position.set(
          Math.cos(ringAngle) * ringRadius,
          -0.73 + layer * 0.082,
          Math.sin(ringAngle) * ringRadius
        );
        mesh.rotation.set(i * 0.4, i * 0.7, i * 0.25);
        mesh.visible = false;
        mesh.castShadow = true;
        apparatus.add(mesh);
        crystalPool.push(mesh);
      }

      updateSceneDynamic = (time, st) => {
        const temp = st.xValue;
        const tempNorm = THREE.MathUtils.clamp((temp - 20) / 60, 0, 1);

        // 핫플레이트 발열 빛
        heaterRingMat.emissiveIntensity = 0.15 + tempNorm * 2.6;
        heatGlowLight.intensity = 0.4 + tempNorm * 5.2;

        // 물의 양 (50mL vs 100mL) 부드러운 수위 보간
        const targetHeight = st.waterVolumeMl === 100 ? 1.54 : 0.82;
        const currentH = waterMesh.scale.y;
        const nextH = THREE.MathUtils.lerp(currentH, targetHeight, 0.12);
        waterMesh.scale.y = nextH;
        waterMesh.position.y = -0.77 + nextH * 0.5;
        waterMat.color.setHex(temp >= 60 ? 0x7dd3fc : 0x38bdf8);

        // 수증기 강도 (온도에 비례)
        const activeSteamCount = Math.round(3 + tempNorm * 21);
        const waterSurfaceY = -0.77 + nextH;
        for (let i = 0; i < steamPool.length; i++) {
          const item = steamPool[i];
          const mat = item.sprite.material as THREE.SpriteMaterial;
          if (i >= activeSteamCount) {
            mat.opacity = 0;
            continue;
          }
          const cycle =
            (time * (0.35 + tempNorm * 0.65) * item.speed + item.phase) % 1;
          item.sprite.position.set(
            Math.cos(item.angle + time * 0.5) * item.rad * (1 + cycle * 0.9),
            waterSurfaceY + 0.12 + cycle * (0.95 + tempNorm * 0.75),
            Math.sin(item.angle + time * 0.5) * item.rad * (1 + cycle * 0.9)
          );
          const scale = 0.36 + cycle * (0.45 + tempNorm * 0.35);
          item.sprite.scale.set(scale, scale, 1);
          mat.opacity =
            Math.sin(cycle * Math.PI) * (0.14 + tempNorm * 0.52);
        }

        // 녹아 투명해지는 반짝임 입자
        const activeDissolve =
          preset === "dissolution"
            ? Math.min(Math.max(st.dissolvedSpoons ?? 0, 0) * 2, 16)
            : Math.round(4 + tempNorm * 12);
        for (let i = 0; i < dissolvePool.length; i++) {
          const item = dissolvePool[i];
          const mat = item.mesh.material as THREE.MeshStandardMaterial;
          if (i >= activeDissolve) {
            mat.opacity = 0;
            item.mesh.visible = false;
            continue;
          }
          item.mesh.visible = true;
          const cycle = (time * 0.45 + item.phase) % 1;
          item.mesh.position.set(
            Math.cos(item.angle + time * 0.9) * item.rad,
            waterSurfaceY - cycle * (nextH * 0.78),
            Math.sin(item.angle + time * 0.9) * item.rad
          );
          item.mesh.rotation.y = time * 2 + i;
          mat.opacity = (1 - cycle) * 0.85;
          mat.color.setHex(
            st.solute === "소금" ? 0xf8fafc : 0xfef3c7
          );
        }

        // 포화 초과 입자 (실제 개수만큼 바닥에 표시)
        const targetParticles =
          preset === "dissolution"
            ? Math.min(Math.max(st.particleCount ?? 0, 0), 40)
            : 0;
        const activeCrystalMat =
          st.solute === "소금" ? saltCrystalMat : sugarCrystalMat;
        for (let i = 0; i < crystalPool.length; i++) {
          const mesh = crystalPool[i];
          mesh.visible = i < targetParticles;
          if (mesh.material !== activeCrystalMat) {
            mesh.material = activeCrystalMat;
          }
        }
      };
    } else if (preset === "spring") {
      // 3D 실험실 스탠드 + 용수철 + 20g 황동 추
      const metalMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.85,
        roughness: 0.22,
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.88,
        roughness: 0.2,
      });

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.14, 1.2),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.6,
          roughness: 0.35,
        })
      );
      base.position.set(-0.45, -0.98, 0);
      base.castShadow = true;
      apparatus.add(base);

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 3.1, 24),
        metalMat
      );
      pole.position.set(-0.95, 0.55, 0);
      pole.castShadow = true;
      apparatus.add(pole);

      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 1.3, 24),
        metalMat
      );
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.35, 2.0, 0);
      apparatus.add(arm);

      // 레이저 눈금자 기둥
      const ruler = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 2.4, 0.04),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: new THREE.Color(0x0284c7),
          emissiveIntensity: 0.25,
        })
      );
      ruler.position.set(0.65, 0.4, 0);
      apparatus.add(ruler);

      let springMesh: THREE.Mesh | null = null;
      let lastWeightCount = -1;

      const weightGroup = new THREE.Group();
      apparatus.add(weightGroup);
      const weights: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const w = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.2, 32),
          brassMat
        );
        w.position.y = -i * 0.23;
        w.castShadow = true;
        w.visible = false;
        weightGroup.add(w);
        weights.push(w);
      }

      const pointer = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.18, 16),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      pointer.rotation.z = -Math.PI / 2;
      apparatus.add(pointer);

      updateSceneDynamic = (time, st) => {
        const cnt = Math.min(Math.max(Math.round(st.xValue), 0), 6);
        const springLen = 0.72 + cnt * 0.28 + Math.sin(time * 2.4) * 0.015;

        if (cnt !== lastWeightCount || !springMesh) {
          lastWeightCount = cnt;
          if (springMesh) {
            apparatus.remove(springMesh);
            springMesh.geometry.dispose();
          }
          const pts: THREE.Vector3[] = [];
          const turns = 9;
          for (let i = 0; i <= 120; i++) {
            const t = i / 120;
            const ang = t * turns * Math.PI * 2;
            pts.push(
              new THREE.Vector3(
                Math.cos(ang) * 0.16,
                1.95 - t * springLen,
                Math.sin(ang) * 0.16
              )
            );
          }
          const curve = new THREE.CatmullRomCurve3(pts);
          const geo = new THREE.TubeGeometry(curve, 120, 0.025, 10, false);
          springMesh = new THREE.Mesh(geo, metalMat);
          springMesh.castShadow = true;
          apparatus.add(springMesh);
        }

        const bottomY = 1.95 - springLen;
        weightGroup.position.set(0, bottomY - 0.12, 0);
        pointer.position.set(0.38, bottomY, 0);
        for (let i = 0; i < weights.length; i++) {
          weights[i].visible = i < cnt;
        }
      };
    } else if (preset === "optics") {
      // 4K 광학 암실 벤치 (손전등 + 빛 원뿔 + 별 물체 + 스크린 그림자)
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.14, 0.8),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.7,
          roughness: 0.3,
        })
      );
      rail.position.y = -0.95;
      apparatus.add(rail);

      const flashlightGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 0.65, 24),
        new THREE.MeshStandardMaterial({
          color: 0x334155,
          metalness: 0.85,
          roughness: 0.25,
        })
      );
      body.rotation.z = Math.PI / 2;
      flashlightGroup.add(body);

      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.08, 24),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: new THREE.Color(0xfacc15),
          emissiveIntensity: 3.0,
        })
      );
      lens.rotation.z = Math.PI / 2;
      lens.position.x = 0.34;
      flashlightGroup.add(lens);

      const beamCone = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 4.4, 32, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      beamCone.rotation.z = Math.PI / 2;
      beamCone.position.x = 2.55;
      flashlightGroup.add(beamCone);

      flashlightGroup.position.y = 0.2;
      apparatus.add(flashlightGroup);

      // 고정 별 물체
      const starGeo = new THREE.ExtrudeGeometry(createStarShape(), {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
      });
      const starTarget = new THREE.Mesh(
        starGeo,
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          metalness: 0.4,
          roughness: 0.25,
        })
      );
      starTarget.position.set(0.75, 0.2, -0.04);
      apparatus.add(starTarget);

      // 스크린 & 그림자 투영
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 2.2, 1.9),
        new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          roughness: 0.6,
        })
      );
      screen.position.set(2.45, 0.2, 0);
      apparatus.add(screen);

      const shadowMesh = new THREE.Mesh(
        starGeo,
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      shadowMesh.rotation.y = Math.PI / 2;
      shadowMesh.position.set(2.38, 0.2, 0);
      apparatus.add(shadowMesh);

      updateSceneDynamic = (_time, st) => {
        const dist = THREE.MathUtils.clamp(st.xValue || 15, 5, 40);
        const norm = (dist - 10) / 20;
        const flashX = -0.35 - norm * 1.75;
        flashlightGroup.position.x = flashX;

        const scaleFactor = THREE.MathUtils.clamp(
          (0.75 - flashX + 1.65) / Math.max(0.75 - flashX, 0.45),
          1.1,
          2.6
        );
        shadowMesh.scale.set(scaleFactor, scaleFactor, 0.2);
      };
    } else if (preset === "electromagnet") {
      // 3D 전자석 실험 보드
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.14, 2.2),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.5,
          roughness: 0.35,
        })
      );
      board.position.y = -0.96;
      apparatus.add(board);

      // 배터리 4개 풀
      const batteries: THREE.Group[] = [];
      for (let i = 0; i < 4; i++) {
        const bGroup = new THREE.Group();
        const cell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 0.56, 24),
          new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            metalness: 0.6,
            roughness: 0.3,
          })
        );
        cell.rotation.z = Math.PI / 2;
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.165, 0.165, 0.16, 24),
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            metalness: 0.85,
            roughness: 0.2,
          })
        );
        cap.rotation.z = Math.PI / 2;
        cap.position.x = 0.2;
        bGroup.add(cell, cap);
        bGroup.position.set(-1.1 + i * 0.72, -0.68, -0.58);
        apparatus.add(bGroup);
        batteries.push(bGroup);
      }

      // 에나멜선 감긴 철심 전자석
      const nail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.09, 1.9, 24),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.9,
          roughness: 0.2,
        })
      );
      nail.rotation.z = Math.PI / 2;
      nail.position.set(0.1, 0.22, 0.28);
      apparatus.add(nail);

      const copperMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.85,
        roughness: 0.22,
      });
      for (let i = 0; i < 14; i++) {
        const coil = new THREE.Mesh(
          new THREE.TorusGeometry(0.145, 0.024, 12, 24),
          copperMat
        );
        coil.rotation.y = Math.PI / 2;
        coil.position.set(-0.45 + i * 0.075, 0.22, 0.28);
        apparatus.add(coil);
      }

      // 자기장 글로우 링
      const fieldRings: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.32 + i * 0.16, 0.015, 12, 48),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.45,
          })
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0.05, 0.22, 0.28);
        apparatus.add(ring);
        fieldRings.push(ring);
      }

      // 달라붙은 클립들
      const clips: THREE.Mesh[] = [];
      const clipMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.92,
        roughness: 0.15,
      });
      for (let i = 0; i < 24; i++) {
        const clip = new THREE.Mesh(
          new THREE.TorusGeometry(0.075, 0.014, 8, 20),
          clipMat
        );
        const col = i % 4;
        const depth = Math.floor(i / 4);
        clip.position.set(
          1.05 + depth * 0.09,
          0.16 - depth * 0.11 + (col - 1.5) * 0.04,
          0.28 + (col - 1.5) * 0.07
        );
        clip.rotation.set(i * 0.3, i * 0.5, i * 0.2);
        apparatus.add(clip);
        clips.push(clip);
      }

      updateSceneDynamic = (time, st) => {
        const batCount = Math.min(Math.max(Math.round(st.xValue), 1), 4);
        const isOn = st.switchClosed !== false;
        for (let i = 0; i < batteries.length; i++) {
          batteries[i].visible = i < batCount;
        }
        for (let i = 0; i < fieldRings.length; i++) {
          const r = fieldRings[i];
          r.visible = isOn;
          const s = 0.88 + Math.sin(time * 3.5 + i) * 0.14 * (batCount * 0.35);
          r.scale.set(s, s, s);
        }
        const attached = isOn ? Math.min(batCount * 6, 24) : 0;
        for (let i = 0; i < clips.length; i++) {
          clips[i].visible = i < attached;
        }
      };
    } else if (preset === "astronomy") {
      // 4K 우주 공간: 태양 + 자전하는 지구 + 위상 변화하는 달 + 별빛
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.78, 48, 48),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      sun.position.set(-2.3, 0.25, 0);
      apparatus.add(sun);

      const sunLight = new THREE.PointLight(0xfef08a, 24, 18);
      sunLight.position.copy(sun.position);
      apparatus.add(sunLight);

      const earthTex = createEarthTexture();
      disposableTextures.push(earthTex);

      const earthPivot = new THREE.Group();
      earthPivot.position.set(0.95, 0.15, 0);
      earthPivot.rotation.z = THREE.MathUtils.degToRad(23.5);
      apparatus.add(earthPivot);

      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 48, 48),
        new THREE.MeshStandardMaterial({
          map: earthTex,
          roughness: 0.55,
          metalness: 0.08,
        })
      );
      earthPivot.add(earth);

      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 48, 48),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.16,
          side: THREE.BackSide,
        })
      );
      earthPivot.add(atmo);

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.85,
        })
      );
      apparatus.add(moon);

      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.008, 8, 64),
        new THREE.MeshBasicMaterial({
          color: 0x64748b,
          transparent: true,
          opacity: 0.45,
        })
      );
      orbitRing.rotation.x = Math.PI / 2;
      orbitRing.position.copy(earthPivot.position);
      apparatus.add(orbitRing);

      updateSceneDynamic = (time, st) => {
        const span = Math.max(maxX - minX, 1);
        const norm = THREE.MathUtils.clamp((st.xValue - minX) / span, 0, 1);
        earth.rotation.y = time * 0.45 + norm * Math.PI * 2;
        const moonAngle = norm * Math.PI * 2 + time * 0.18;
        moon.position.set(
          earthPivot.position.x + Math.cos(moonAngle) * 1.25,
          earthPivot.position.y,
          earthPivot.position.z + Math.sin(moonAngle) * 1.25
        );
      };
    } else {
      // ecology & generic 3D 4K 홀로그램 과학 스캐너 돔 장치 (모든 2022 단원 지원)
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.32, 0.24, 48),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.78,
          roughness: 0.22,
        })
      );
      plinth.position.y = -0.88;
      apparatus.add(plinth);

      const scanRingMat = new THREE.MeshBasicMaterial({
        color: preset === "ecology" ? 0x10b981 : 0x38bdf8,
        transparent: true,
        opacity: 0.85,
      });
      const scanRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.06, 0.022, 12, 64),
        scanRingMat
      );
      scanRing.rotation.x = Math.PI / 2;
      scanRing.position.y = -0.74;
      apparatus.add(scanRing);

      const glassDome = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 1.85, 48),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          transmission: 0.9,
          transparent: true,
          roughness: 0.06,
          ior: 1.48,
          thickness: 0.2,
          side: THREE.DoubleSide,
        })
      );
      glassDome.position.y = 0.18;
      apparatus.add(glassDome);

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: preset === "ecology" ? 0x34d399 : 0x38bdf8,
        emissive: new THREE.Color(preset === "ecology" ? 0x059669 : 0x0284c7),
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.2,
        clearcoat: 1,
      });
      const coreMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.42, 1),
        coreMat
      );
      coreMesh.position.y = 0.18;
      apparatus.add(coreMesh);

      const orbitTorus = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.018, 12, 48),
        new THREE.MeshBasicMaterial({
          color: preset === "ecology" ? 0x6ee7b7 : 0x7dd3fc,
          transparent: true,
          opacity: 0.65,
        })
      );
      orbitTorus.position.y = 0.18;
      apparatus.add(orbitTorus);

      updateSceneDynamic = (time, st) => {
        const span = Math.max(maxX - minX, 1);
        const norm = THREE.MathUtils.clamp((st.xValue - minX) / span, 0, 1);
        const targetScale = 0.72 + norm * 0.62;
        coreMesh.scale.setScalar(
          THREE.MathUtils.lerp(coreMesh.scale.x, targetScale, 0.12)
        );
        coreMesh.rotation.y = time * (0.6 + norm * 1.4);
        coreMesh.rotation.x = Math.sin(time * 0.7) * 0.25;
        coreMat.emissiveIntensity = 0.35 + norm * 1.1;

        orbitTorus.rotation.x = time * 0.9;
        orbitTorus.rotation.y = time * 0.6;
        scanRing.position.y = -0.7 + ((Math.sin(time * 1.8) + 1) * 0.5) * 1.6;
      };
    }

    // 애니메이션 루프
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && preset !== "optics") {
        apparatus.rotation.y = Math.sin(elapsed * 0.25) * 0.24;
      }
      dustPoints.rotation.y = elapsed * 0.03;

      updateSceneDynamic(elapsed, liveStateRef.current);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 반응형 4K 리사이즈
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          obj.material.dispose();
        }
      });

      for (const tex of disposableTextures) {
        tex.dispose();
      }
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [preset, minX, maxX]);

  if (webglError) {
    return (
      <div
        className={`relative flex ${heightClassName} w-full flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 p-6 text-center text-slate-300`}
      >
        <Sparkles className="h-8 w-8 text-sky-400" />
        <p className="mt-2 text-sm font-bold">
          3D WebGL 가속이 제한된 기기입니다. 데이터 측정 및 그래프 기능은 동일하게 사용할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-b from-slate-950 via-[#071024] to-slate-950 shadow-[inset_0_0_60px_rgba(2,132,199,0.16)]">
      {/* 4K 스튜디오 배경 그리드 및 상단 HUD */}
      <div className="studio-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-slate-900/80 px-3 py-1 text-[11px] font-black tracking-wide text-sky-300 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          4K 3D REAL-TIME LAB
        </span>
        {hudTitle && (
          <span className="rounded-full border border-white/10 bg-slate-900/75 px-3 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-md">
            {hudTitle}
          </span>
        )}
      </div>

      {/* 우측 상단 3D 카메라 컨트롤 */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold backdrop-blur-md transition ${
            autoRotate
              ? "border-sky-400/40 bg-sky-500/20 text-sky-200"
              : "border-white/15 bg-slate-900/75 text-slate-300 hover:bg-slate-800"
          }`}
          title="3D 시네마 회전 켜기/끄기"
        >
          <Orbit className="h-3.5 w-3.5" />
          {autoRotate ? "3D 회전 ON" : "고정"}
        </button>
        <button
          type="button"
          onClick={() => resetCamRef.current?.()}
          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900/75 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-200 backdrop-blur-md transition hover:bg-slate-800"
          title="카메라 정면 시점으로 초기화"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          시점 초기화
        </button>
      </div>

      {/* WebGL 캔버스 마운트 영역 */}
      <div
        ref={mountRef}
        className={`${heightClassName} w-full cursor-grab active:cursor-grabbing`}
      />

      {/* 하단 텔레메트리 안내 바 */}
      <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2.5 py-1 text-slate-300 backdrop-blur-md">
          <Maximize2 className="h-3 w-3 text-sky-400" />
          마우스 드래그: 360° 입체 관찰 · 휠: 확대/축소
        </span>
        {hudSubtitle && (
          <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 font-bold text-amber-300 backdrop-blur-md">
            {hudSubtitle}
          </span>
        )}
      </div>
    </div>
  );
}
