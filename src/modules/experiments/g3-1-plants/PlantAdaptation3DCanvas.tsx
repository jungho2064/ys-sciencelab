"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type PlantStageId = 1 | 2 | 3 | 4; // 1:사막 선인장, 2:강아지풀(나란히맥), 3:부레옥잠(물), 4:숲속 활엽수(그물맥)

interface PlantAdaptation3DCanvasProps {
  plantStage: PlantStageId;
  resetViewNonce: number;
}

function createVenationLeafTexture(mode: "spine" | "parallel" | "netted"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 256);

    if (mode === "spine") {
      // Cactus thick stem + sharp spines
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(92, 36, 72, 184);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 4;
      for (let y = 56; y <= 200; y += 36) {
        ctx.beginPath();
        ctx.moveTo(92, y);
        ctx.lineTo(54, y - 14);
        ctx.moveTo(164, y);
        ctx.lineTo(202, y - 14);
        ctx.stroke();
      }
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 22px 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("가시 잎 (수분 보호)", 128, 242);
    } else if (mode === "parallel") {
      // Narrow parallel-vein leaf blade
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(128, 118, 42, 95, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 3;
      for (const dx of [-24, -12, 0, 12, 24]) {
        ctx.beginPath();
        ctx.moveTo(128 + dx * 0.4, 28);
        ctx.quadraticCurveTo(128 + dx * 1.1, 118, 128 + dx * 0.4, 208);
        ctx.stroke();
      }
      ctx.fillStyle = "#bbf7d0";
      ctx.font = "bold 22px 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("나란히맥 잎", 128, 242);
    } else {
      // Broad netted-vein leaf blade
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.ellipse(128, 118, 80, 92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#dcfce7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 30);
      ctx.lineTo(128, 208);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      for (let y = 62; y <= 176; y += 28) {
        ctx.beginPath();
        ctx.moveTo(128, y);
        ctx.lineTo(66, y - 20);
        ctx.moveTo(128, y);
        ctx.lineTo(190, y - 20);
        ctx.stroke();
      }
      ctx.fillStyle = "#dcfce7";
      ctx.font = "bold 22px 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("그물맥 넓은 잎", 128, 242);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function PlantAdaptation3DCanvas({
  plantStage,
  resetViewNonce,
}: PlantAdaptation3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ plantStage });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { plantStage };
  }, [plantStage]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1715");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 2.7, 6.4);
    const defaultTarget = new THREE.Vector3(0, 1.35, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(defaultTarget);
    controls.minDistance = 3.2;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#d1fae5", "#1e293b", 0.92));
    const sunLight = new THREE.DirectionalLight("#fef9c3", 1.15);
    sunLight.position.set(4, 7, 5);
    scene.add(sunLight);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTexs: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMats.push(m);
      return m;
    };

    // Base Botanical Desk
    const desk = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.6, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    desk.position.y = -0.11;
    scene.add(desk);

    // =========================================================================
    // LEFT STAGE (x = -2.0): MAGNIFIED LEAF VENATION COMPARISON BOARD
    // =========================================================================
    const spineTex = createVenationLeafTexture("spine");
    const parallelTex = createVenationLeafTexture("parallel");
    const nettedTex = createVenationLeafTexture("netted");
    disposableTexs.push(spineTex, parallelTex, nettedTex);

    const venationStand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.05, 2.05, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    venationStand.position.set(-2.0, 1.35, -0.1);
    scene.add(venationStand);

    const venationFaceMat = trackMat(new THREE.MeshBasicMaterial({ map: spineTex }));
    const venationFace = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.9, 1.9)),
      venationFaceMat
    );
    venationFace.position.set(-2.0, 1.35, -0.02);
    scene.add(venationFace);

    // =========================================================================
    // RIGHT STAGE (x = +1.35): 4 HABITAT-ADAPTED 3D PLANTS + EVAPORATION VAPOR
    // =========================================================================
    const stageGroup = new THREE.Group();
    stageGroup.position.set(1.35, 0, 0);
    scene.add(stageGroup);

    // 1. DESERT CACTUS (사막 선인장: 통통한 물저장 줄기 + 가시 잎 + 얕고 넓은 뿌리)
    const cactusGroup = new THREE.Group();
    const sandPot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.56, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.92 }))
    );
    sandPot.position.y = 0.28;
    cactusGroup.add(sandPot);

    const cactusGreen = trackMat(new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.65 }));
    const mainTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 1.75, 14)), cactusGreen);
    mainTrunk.position.y = 1.42;
    cactusGroup.add(mainTrunk);
    const armL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.85, 12)), cactusGreen);
    armL.position.set(-0.48, 1.68, 0);
    armL.rotation.z = 0.45;
    const armR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 12)), cactusGreen);
    armR.position.set(0.46, 1.48, 0);
    armR.rotation.z = -0.5;
    cactusGroup.add(armL, armR);

    // Sharp White Needles (가시 잎)
    const needleMat = trackMat(new THREE.MeshBasicMaterial({ color: "#fef9c3" }));
    const needleGeo = trackGeo(new THREE.ConeGeometry(0.02, 0.18, 5));
    for (let i = 0; i < 18; i++) {
      const ang = i * 1.4;
      const n = new THREE.Mesh(needleGeo, needleMat);
      n.position.set(Math.cos(ang) * 0.36, 0.85 + (i / 18) * 1.35, Math.sin(ang) * 0.36);
      n.rotation.z = -Math.cos(ang) * 1.3;
      cactusGroup.add(n);
    }
    stageGroup.add(cactusGroup);

    // 2. MEADOW GRASS / FOXTAIL (들판 강아지풀: 나란히맥 긴 잎 + 수염뿌리)
    const grassGroup = new THREE.Group();
    const soilPot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.56, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.9 }))
    );
    soilPot.position.y = 0.28;
    grassGroup.add(soilPot);

    const bladeMat = trackMat(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.6 }));
    for (let b = 0; b < 8; b++) {
      const ang = (b / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.45, 0.03)), bladeMat);
      blade.position.set(Math.cos(ang) * 0.28, 1.18, Math.sin(ang) * 0.28);
      blade.rotation.z = -Math.cos(ang) * 0.42;
      blade.rotation.x = Math.sin(ang) * 0.42;
      grassGroup.add(blade);
    }
    const foxHead = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#bef264", roughness: 0.85 }))
    );
    foxHead.position.set(0.12, 2.15, 0);
    foxHead.rotation.z = -0.25;
    grassGroup.add(foxHead);
    stageGroup.add(grassGroup);

    // 3. WATER HYACINTH (물속 부레옥잠: 공기주머니 잎자루 + 물 위 부유 + 수중 뿌리)
    const hyacinthGroup = new THREE.Group();
    const pondBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 1.05, 2.2)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        })
      )
    );
    pondBox.position.y = 0.52;
    hyacinthGroup.add(pondBox);

    // Floating Hyacinth Assembly with Swollen Spongy Air-Bladders (공기주머니)
    const floatPivot = new THREE.Group();
    floatPivot.position.y = 1.04;
    const bladderMat = trackMat(new THREE.MeshStandardMaterial({ color: "#86efac", roughness: 0.45 }));
    const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.55 }));
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const bladder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 12, 10)), bladderMat);
      bladder.scale.set(1.1, 0.88, 1.1);
      bladder.position.set(Math.cos(ang) * 0.34, 0.08, Math.sin(ang) * 0.34);
      floatPivot.add(bladder);

      const leaf = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.26, 0.04, 14)), leafMat);
      leaf.position.set(Math.cos(ang) * 0.58, 0.42, Math.sin(ang) * 0.58);
      leaf.rotation.z = -Math.cos(ang) * 0.55;
      floatPivot.add(leaf);
    }
    // Purple Hyacinth Flower Spike
    const flower = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.16, 0.45, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#a855f7", roughness: 0.5 }))
    );
    flower.position.y = 0.58;
    floatPivot.add(flower);

    // Dark Hanging Aquatic Roots submerged inside pond
    const aqRootMat = trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85 }));
    for (let r = 0; r < 7; r++) {
      const root = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.01, 0.78, 6)), aqRootMat);
      root.position.set(Math.cos(r * 1.1) * 0.22, -0.42, Math.sin(r * 1.1) * 0.22);
      floatPivot.add(root);
    }
    hyacinthGroup.add(floatPivot);
    stageGroup.add(hyacinthGroup);

    // 4. FOREST BROADLEAF TREE (숲속 활엽수 나무: 넓은 그물맥 잎 + 깊은 곧은뿌리)
    const treeGroup = new THREE.Group();
    const forestSoil = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.65, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#451a03", roughness: 0.92 }))
    );
    forestSoil.position.y = 0.32;
    treeGroup.add(forestSoil);

    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.2, 0.26, 1.35, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.85 }))
    );
    trunk.position.y = 1.25;
    treeGroup.add(trunk);

    const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.72 }));
    for (const [cx, cy, cz, cr] of [
      [0, 2.2, 0, 0.78],
      [-0.55, 1.95, 0.2, 0.54],
      [0.55, 2.0, -0.15, 0.56],
    ]) {
      const ball = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(cr, 1)), canopyMat);
      ball.position.set(cx, cy, cz);
      treeGroup.add(ball);
    }
    stageGroup.add(treeGroup);

    // Rising Transpiration Water Vapor Droplets (scales sharply from Stage 1 Cactus -> Stage 4 Broadleaf!)
    const vaporMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.72 })
    );
    const vaporGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
    const vaporDrops: THREE.Mesh[] = [];
    for (let v = 0; v < 16; v++) {
      const m = new THREE.Mesh(vaporGeo, vaporMat);
      m.position.set(Math.sin(v * 2.1) * 0.65, 1.8 + (v / 16) * 1.4, Math.cos(v * 1.7) * 0.55);
      stageGroup.add(m);
      vaporDrops.push(m);
    }

    let isVisible = true;
    let isTabVisible = document.visibilityState !== "hidden";
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== "hidden";
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 390;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !isTabVisible) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const tNow = clock.elapsedTime;
      const st = stateRef.current.plantStage;

      cactusGroup.visible = st === 1;
      grassGroup.visible = st === 2;
      hyacinthGroup.visible = st === 3;
      treeGroup.visible = st === 4;

      // Update left leaf-venation closeup board texture
      const wantedTex = st === 1 ? spineTex : st === 2 ? parallelTex : nettedTex;
      if (venationFaceMat.map !== wantedTex) {
        venationFaceMat.map = wantedTex;
        venationFaceMat.needsUpdate = true;
      }

      // Gentle buoyant bobbing for floating Water Hyacinth
      if (st === 3) {
        floatPivot.position.y = 1.04 + Math.sin(tNow * 2.2) * 0.04;
      }

      // Evaporation vapor drops scale causally with leaf surface area (1->2 drops, 4->16 drops!)
      const activeDrops = st === 1 ? 2 : st === 2 ? 6 : st === 3 ? 11 : 16;
      vaporDrops.forEach((drop, idx) => {
        drop.visible = idx < activeDrops;
        if (drop.visible) {
          drop.position.y += dt * (0.35 + st * 0.14);
          if (drop.position.y > 3.25) drop.position.y = 1.75;
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1715] sm:h-[410px]"
    />
  );
}
