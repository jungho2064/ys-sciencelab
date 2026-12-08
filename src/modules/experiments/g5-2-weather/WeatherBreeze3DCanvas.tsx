"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type BreezeTimeMode = "day" | "night";
export type PressureMode = "high" | "normal" | "low";

interface WeatherBreeze3DCanvasProps {
  airTempC: number; // 10..35
  humidityPct: number; // 20..100
  pressureMode: PressureMode;
  breezeMode: BreezeTimeMode;
  fogDensity: number; // 0..1
  resetViewNonce: number;
}

export function WeatherBreeze3DCanvas({
  airTempC,
  humidityPct,
  pressureMode,
  breezeMode,
  fogDensity,
  resetViewNonce,
}: WeatherBreeze3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    airTempC,
    humidityPct,
    pressureMode,
    breezeMode,
    fogDensity,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      airTempC,
      humidityPct,
      pressureMode,
      breezeMode,
      fogDensity,
    };
  }, [airTempC, humidityPct, pressureMode, breezeMode, fogDensity]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1526");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 3.2, 7.2);
    const defaultTarget = new THREE.Vector3(0, 1.25, 0);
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
    controls.minDistance = 3.8;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    const hemiLight = new THREE.HemisphereLight("#bae6fd", "#1e293b", 0.9);
    scene.add(hemiLight);
    const skyLight = new THREE.DirectionalLight("#fff7ed", 1.15);
    skyLight.position.set(4, 7, 5);
    scene.add(skyLight);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMats.push(m);
      return m;
    };

    // Weather Lab Platform
    const baseDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    baseDeck.position.y = -0.11;
    scene.add(baseDeck);

    // =========================================================================
    // LEFT APPARATUS (x = -2.2): ADIABATIC CLOUD / FOG & DEW CONDENSATION CHAMBER
    // =========================================================================
    const cloudChamber = new THREE.Group();
    cloudChamber.position.set(-2.2, 0, 0);

    const chamberPedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.05, 1.12, 0.2, 22)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    chamberPedestal.position.y = 0.1;
    cloudChamber.add(chamberPedestal);

    // Glare-free Pressurized Acrylic Cylinder
    const chamberGlass = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.92, 0.92, 2.25, 22, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#cbd5e1",
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    chamberGlass.position.y = 1.32;
    cloudChamber.add(chamberGlass);

    // Movable Top Adiabatic Pressure Piston (moves DOWN on High Pressure, UP on Low Pressure Expansion)
    const pistonGroup = new THREE.Group();
    const pistonDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 22)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.4, metalness: 0.5 }))
    );
    pistonGroup.add(pistonDisc);
    const pistonRod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.72, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.35, metalness: 0.6 }))
    );
    pistonRod.position.y = 0.4;
    pistonGroup.add(pistonRod);
    const pistonHandle = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.75, 0.12, 0.18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0ea5e9", roughness: 0.4 }))
    );
    pistonHandle.position.y = 0.78;
    pistonGroup.add(pistonHandle);
    pistonGroup.position.y = 2.22;
    cloudChamber.add(pistonGroup);

    // Volumetric 3D Fog / Cloud Puffs inside Chamber
    const fogMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f1f5f9",
        roughness: 0.95,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const fogGeo = trackGeo(new THREE.SphereGeometry(0.36, 12, 10));
    const fogPuffs: THREE.Mesh[] = [];
    for (let f = 0; f < 14; f++) {
      const puff = new THREE.Mesh(fogGeo, fogMat);
      const ang = f * 1.6;
      const rad = (f % 3) * 0.22;
      puff.position.set(
        Math.cos(ang) * rad,
        0.75 + (f / 14) * 1.15,
        Math.sin(ang) * rad
      );
      cloudChamber.add(puff);
      fogPuffs.push(puff);
    }

    // Glistening Dew Condensation Beads on Chamber Wall
    const dewMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7dd3fc",
        roughness: 0.15,
        transparent: true,
        opacity: 0.0,
      })
    );
    const dewGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
    for (let d = 0; d < 22; d++) {
      const ang = (d / 22) * Math.PI * 2 * 2;
      const bead = new THREE.Mesh(dewGeo, dewMat);
      bead.position.set(
        Math.cos(ang) * 0.89,
        0.55 + (d % 4) * 0.35,
        Math.sin(ang) * 0.89
      );
      cloudChamber.add(bead);
    }
    scene.add(cloudChamber);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.75): COASTAL LAND vs SEA TERRAIN + 3D SEA/LAND BREEZE ARROWS
    // =========================================================================
    const coastGroup = new THREE.Group();
    coastGroup.position.set(1.75, 0, 0);

    // Left Half: Land (Sand & Green Coastal Hill)
    const landMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#d97706",
        emissive: "#7c2d12",
        emissiveIntensity: 0.15,
        roughness: 0.85,
      })
    );
    const landBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.42, 2.65)), landMat);
    landBlock.position.set(-1.05, 0.21, 0);
    coastGroup.add(landBlock);

    // Coastal Weather Observatory Hut on Land
    const hut = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.45, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.6 }))
    );
    hut.position.set(-1.45, 0.64, -0.45);
    coastGroup.add(hut);
    const hutRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.46, 0.28, 4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.6 }))
    );
    hutRoof.rotation.y = Math.PI / 4;
    hutRoof.position.set(-1.45, 1.0, -0.45);
    coastGroup.add(hutRoof);

    // Right Half: Ocean (Sea)
    const seaMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#0284c7",
        emissive: "#0c4a6e",
        emissiveIntensity: 0.2,
        roughness: 0.35,
      })
    );
    const seaBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.34, 2.65)), seaMat);
    seaBlock.position.set(1.05, 0.17, 0);
    coastGroup.add(seaBlock);

    // Overhead Celestial Orb (Bright Sun in Day Mode / Pale Moon in Night Mode)
    const skyOrbMat = trackMat(new THREE.MeshBasicMaterial({ color: "#fde047" }));
    const skyOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 14)), skyOrbMat);
    skyOrb.position.set(0, 3.1, -0.5);
    coastGroup.add(skyOrb);

    // 8 Animated 3D Breeze Circulation Arrows moving around an elliptical coastal loop
    const makeArrow = () => {
      const g = new THREE.Group();
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: "#38bdf8",
          emissive: "#0284c7",
          emissiveIntensity: 0.5,
        })
      );
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8)), mat);
      shaft.rotation.z = -Math.PI / 2;
      shaft.position.x = -0.15;
      g.add(shaft);
      const head = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.24, 10)), mat);
      head.rotation.z = -Math.PI / 2;
      head.position.x = 0.08;
      g.add(head);
      return { group: g, mat };
    };

    const breezeArrows: Array<{ group: THREE.Group; mat: THREE.MeshStandardMaterial }> = [];
    for (let a = 0; a < 8; a++) {
      const arr = makeArrow();
      coastGroup.add(arr.group);
      breezeArrows.push(arr);
    }
    scene.add(coastGroup);

    let flowT = 0;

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
      const st = stateRef.current;

      // 1. Move Adiabatic Pressure Piston (High = compressed down, Low = expanded up)
      const pistonGoalY =
        st.pressureMode === "high"
          ? 1.55
          : st.pressureMode === "low"
            ? 2.42
            : 2.02;
      pistonGroup.position.y += (pistonGoalY - pistonGroup.position.y) * Math.min(1, dt * 6);

      // 2. Fog/Cloud condensation density & dew drops inside chamber
      fogMat.opacity = st.fogDensity * 0.68;
      dewMat.opacity = Math.min(0.85, st.fogDensity * 0.95);
      fogPuffs.forEach((p, idx) => {
        p.visible = st.fogDensity > 0.04;
        if (p.visible) {
          p.scale.setScalar(0.65 + st.fogDensity * 0.72 + Math.sin(tNow * 1.8 + idx) * 0.06);
        }
      });

      // 3. Day (Sea Breeze) vs Night (Land Breeze) Sky, Thermal Surface & Air Circulation Loop
      const isDay = st.breezeMode === "day";
      skyOrbMat.color.set(isDay ? "#fde047" : "#e2e8f0");
      skyLight.intensity = isDay ? 1.25 : 0.45;
      landMat.emissive.set(isDay ? "#dc2626" : "#1d4ed8");
      landMat.emissiveIntensity = isDay ? 0.35 : 0.15;
      seaMat.emissive.set(isDay ? "#0284c7" : "#f97316");
      seaMat.emissiveIntensity = isDay ? 0.15 : 0.25;

      // Elliptical wind circulation loop: x in [-1.35, +1.35], y in [0.75, 2.35]
      // Day (Sea Breeze): bottom flows Sea(+X) -> Land(-X) => clockwise (angle decreases)
      // Night (Land Breeze): bottom flows Land(-X) -> Sea(+X) => counter-clockwise (angle increases)
      flowT = (flowT + dt * 0.45) % 1;
      breezeArrows.forEach((arr, idx) => {
        const u = (flowT + idx / breezeArrows.length) % 1;
        const theta = isDay ? -u * Math.PI * 2 : u * Math.PI * 2;
        const rx = 1.38;
        const ry = 0.78;
        const cx = Math.cos(theta) * rx;
        const cy = 1.58 + Math.sin(theta) * ry;
        arr.group.position.set(cx, cy, 0.25);

        // Tangent direction vector
        const dirSign = isDay ? -1 : 1;
        const tx = -Math.sin(theta) * rx * dirSign;
        const ty = Math.cos(theta) * ry * dirSign;
        arr.group.rotation.z = Math.atan2(ty, tx);

        // Warm rising air colored orange-red, cool sinking/surface air colored sky-blue
        const isWarm = ty > 0.18;
        arr.mat.color.set(isWarm ? "#fb923c" : "#38bdf8");
        arr.mat.emissive.set(isWarm ? "#ea580c" : "#0284c7");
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1526] sm:h-[410px]"
    />
  );
}
