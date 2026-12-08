"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface Seasons3DCanvasProps {
  solarAltitudeDeg: number; // 25..80
  resetViewNonce: number;
}

function createRulerBoardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, 512, 256);

    // Grid lines
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Center shadow ruler axis
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(490, 128);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("0cm", 118, 154);
    ctx.fillText("5cm", 206, 154);
    ctx.fillText("10cm", 292, 154);
    ctx.fillText("15cm", 382, 154);
    ctx.fillText("20cm", 464, 154);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlobeMiniTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(160, 42, 46, 22, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(68, 44, 24, 18, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(138, 76, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Equator dashed line
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(256, 64);
    ctx.stroke();
    // Polar snow
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 118, 256, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Seasons3DCanvas({
  solarAltitudeDeg,
  resetViewNonce,
}: Seasons3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ solarAltitudeDeg });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { solarAltitudeDeg };
  }, [solarAltitudeDeg]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1220");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.6, 7.6);
    const defaultTarget = new THREE.Vector3(0.1, 1.15, 0);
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
    controls.minDistance = 4.0;
    controls.maxDistance = 13.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.85));
    const keyLight = new THREE.DirectionalLight("#fff8dc", 1.15);
    keyLight.position.set(-4, 6, 4);
    scene.add(keyLight);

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

    // Base Studio Desk
    const desk = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.4, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    desk.position.set(0.1, -0.11, 0);
    scene.add(desk);

    // =========================================================================
    // LEFT APPARATUS (x = -2.35): 23.5° Tilted Earth Globe + Parallel Solar Rays
    // =========================================================================
    const globeStandGroup = new THREE.Group();
    globeStandGroup.position.set(-2.35, 0, 0);

    const standMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.35, metalness: 0.65 })
    );
    const standBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.55, 0.65, 0.14, 18)),
      standMat
    );
    standBase.position.y = 0.07;
    globeStandGroup.add(standBase);

    const standPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 12)),
      standMat
    );
    standPost.position.y = 0.52;
    globeStandGroup.add(standPost);

    // 23.5° Tilted Globe Axis
    const tiltPivot = new THREE.Group();
    tiltPivot.position.set(0, 1.72, 0);
    tiltPivot.rotation.z = (-23.5 * Math.PI) / 180; // Tilted 23.5° to the right (+X)

    const axisPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 2.35, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#fbbf24", roughness: 0.35 }))
    );
    tiltPivot.add(axisPole);

    const globeTex = createGlobeMiniTexture();
    disposableTexs.push(globeTex);
    const globeSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.92, 22, 18)),
      trackMat(new THREE.MeshStandardMaterial({ map: globeTex, roughness: 0.68 }))
    );
    tiltPivot.add(globeSphere);

    // Northern Hemisphere (Korea 37°N) glowing latitude ring
    const koreaLatRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.93 * Math.cos((37 * Math.PI) / 180), 0.025, 8, 24)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#f43f5e" }))
    );
    koreaLatRing.rotation.x = Math.PI / 2;
    koreaLatRing.position.y = 0.93 * Math.sin((37 * Math.PI) / 180);
    tiltPivot.add(koreaLatRing);

    globeStandGroup.add(tiltPivot);

    // Parallel Sunlight Ray Assembly orbiting Left/Right around Globe according to season
    const globeRayPivot = new THREE.Group();
    globeRayPivot.position.set(0, 1.72, 0);
    const rayBeamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fde047",
        transparent: true,
        opacity: 0.78,
      })
    );
    const rayShaftGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 1.15, 8));
    rayShaftGeo.rotateZ(Math.PI / 2);
    for (const ry of [-0.55, 0, 0.55]) {
      const ray = new THREE.Mesh(rayShaftGeo, rayBeamMat);
      ray.position.set(1.55, ry, 0);
      globeRayPivot.add(ray);
      const tip = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.065, 0.16, 8)),
        rayBeamMat
      );
      tip.rotation.z = Math.PI / 2;
      tip.position.set(0.96, ry, 0);
      globeRayPivot.add(tip);
    }
    globeStandGroup.add(globeRayPivot);
    scene.add(globeStandGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.55): Solar Altitude Sandbox + Parallel Rays + Shadow Stick
    // =========================================================================
    const sandboxGroup = new THREE.Group();
    sandboxGroup.position.set(1.55, 0.02, 0);

    // Calibrated Ground Plate (4.0 x 2.0)
    const rulerTex = createRulerBoardTexture();
    disposableTexs.push(rulerTex);
    const groundPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.0, 0.12, 2.0)),
      trackMat(new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.78 }))
    );
    groundPlate.position.set(0.2, 0.06, 0);
    sandboxGroup.add(groundPlate);

    // Semicircular Protractor Arch Guide
    const archMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.05, 0.035, 8, 32, Math.PI)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    archMesh.position.set(-0.8, 0.12, -0.78);
    sandboxGroup.add(archMesh);

    // Vertical 10cm Gnomon Stick (height = 0.85 scene units = 10cm) at x = -0.8
    const STICK_X = -0.8;
    const STICK_H = 0.85;
    const gnomonStick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.038, 0.045, STICK_H, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.45 }))
    );
    gnomonStick.position.set(STICK_X, 0.12 + STICK_H / 2, 0);
    sandboxGroup.add(gnomonStick);

    // Geometrically Exact Shadow Bar extending +X from STICK_X
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#0f172a",
        transparent: true,
        opacity: 0.82,
      })
    );
    const shadowBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1, 0.014, 0.16)), shadowMat);
    shadowBar.position.set(STICK_X + 0.5, 0.128, 0);
    sandboxGroup.add(shadowBar);

    // Solar Energy Footprint Oval on ground (Area = A0 / sin(theta))
    const footprintMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#facc15",
        transparent: true,
        opacity: 0.55,
      })
    );
    const footprintDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.38, 24)),
      footprintMat
    );
    footprintDisc.rotation.x = -Math.PI / 2;
    footprintDisc.position.set(STICK_X, 0.124, 0.42);
    sandboxGroup.add(footprintDisc);

    // Sun Lamp Emitter & 5 Parallel Sunlight Shafts pivoting around (STICK_X, 0.12, 0)
    const sunEmitterPivot = new THREE.Group();
    sunEmitterPivot.position.set(STICK_X, 0.12, 0);

    const lampHousing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.42, 0.24, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.35 }))
    );
    lampHousing.rotation.z = Math.PI / 2;
    lampHousing.position.set(-2.25, 0, 0);
    sunEmitterPivot.add(lampHousing);

    const lampFace = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.34, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }))
    );
    lampFace.rotation.y = Math.PI / 2;
    lampFace.position.set(-2.12, 0, 0);
    sunEmitterPivot.add(lampFace);

    const parallelRayMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fde047",
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    const beamGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 8));
    beamGeo.rotateZ(Math.PI / 2);
    const beamOffsets: Array<[number, number]> = [
      [0, 0],
      [0.24, 0],
      [-0.24, 0],
      [0, 0.32],
      [0, 0.52],
    ];
    for (const [by, bz] of beamOffsets) {
      const b = new THREE.Mesh(beamGeo, parallelRayMat);
      b.position.set(-1.05, by, bz);
      sunEmitterPivot.add(b);
    }
    sandboxGroup.add(sunEmitterPivot);
    scene.add(sandboxGroup);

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
      const altDeg = Math.min(Math.max(stateRef.current.solarAltitudeDeg, 25), 80);
      const altRad = (altDeg * Math.PI) / 180;

      // Gently spin globe to show diurnal rotation around 23.5° tilted axis
      globeSphere.rotation.y += dt * 0.45;

      // Rotate parallel solar rays around globe to reflect Winter(30° -> rays from -X hitting South)
      // vs Summer(76° -> rays from +X hitting tilted North directly)
      const seasonFrac = (altDeg - 30) / (76 - 30); // 0=winter, 1=summer
      const clampedSeason = Math.min(Math.max(seasonFrac, 0), 1);
      globeRayPivot.rotation.y = (1 - clampedSeason) * Math.PI;

      // Elevate right-side parallel solar ray arm to exact altitude angle
      sunEmitterPivot.rotation.z = -altRad;

      // Exact geometric shadow length: L_scene = STICK_H / tan(altRad), clamped cleanly to board
      const shadowLen = Math.min(2.65, STICK_H / Math.tan(altRad));
      shadowBar.scale.set(shadowLen, 1, 1);
      shadowBar.position.set(STICK_X + shadowLen / 2, 0.128, 0);

      // Exact unit-area light spread oval: width stretches by 1 / sin(altRad), brightness scales with sin(altRad)
      const sinA = Math.sin(altRad);
      const spreadRatio = Math.min(2.4, 1 / sinA);
      footprintDisc.scale.set(spreadRatio, 1, 1);
      footprintDisc.position.set(STICK_X + (spreadRatio - 1) * 0.25, 0.124, 0.45);
      footprintMat.opacity = 0.24 + sinA * 0.56;
      footprintMat.color.setHSL(0.12 + sinA * 0.02, 0.95, 0.46 + sinA * 0.16);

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220] sm:h-[410px]"
    />
  );
}
