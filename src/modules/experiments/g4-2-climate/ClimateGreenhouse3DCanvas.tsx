"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ClimateGreenhouse3DCanvasProps {
  co2Ppm: number; // 280..700
  glacierPct: number; // 100..30
  seaLevelRiseCm: number; // 0..95
  resetViewNonce: number;
}

function createClimateGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.ellipse(320, 92, 95, 42, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(275, 152, 34, 46, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(125, 90, 44, 34, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(158, 170, 26, 44, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(420, 178, 28, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ClimateGreenhouse3DCanvas({
  co2Ppm,
  glacierPct,
  seaLevelRiseCm,
  resetViewNonce,
}: ClimateGreenhouse3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ co2Ppm, glacierPct, seaLevelRiseCm });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { co2Ppm, glacierPct, seaLevelRiseCm };
  }, [co2Ppm, glacierPct, seaLevelRiseCm]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#050a16");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const defaultCamPos = new THREE.Vector3(0.4, 2.2, 6.8);
    const defaultTarget = new THREE.Vector3(0, 0, 0);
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
    controls.maxDistance = 12.0;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.AmbientLight("#64748b", 0.55));
    const sunDir = new THREE.DirectionalLight("#fff8dc", 1.35);
    sunDir.position.set(-7, 2.5, 4);
    scene.add(sunDir);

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

    // =========================================================================
    // CENTRAL 3D EARTH GLOBE + SHRINKING POLAR ICE CAPS + RISING SEA LEVEL SHELL
    // =========================================================================
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const globeTex = createClimateGlobeTexture();
    disposableTexs.push(globeTex);
    const earthMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: globeTex,
        emissive: "#7c2d12",
        emissiveIntensity: 0,
        roughness: 0.7,
      })
    );
    const earthSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.58, 26, 20)),
      earthMat
    );
    earthGroup.add(earthSphere);

    // Rising Sea-Level Translucent Ocean Shell
    const seaShellMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#0ea5e9",
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const seaShell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.6, 22, 16)),
      seaShellMat
    );
    earthGroup.add(seaShell);

    // North & South Polar Ice Caps (Physically shrink as CO2 warms Earth!)
    const iceMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.45 })
    );
    const northCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.85, 1.05, 0.22, 20)),
      iceMat
    );
    northCap.position.y = 1.48;
    earthGroup.add(northCap);

    const southCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.05, 0.85, 0.22, 20)),
      iceMat
    );
    southCap.position.y = -1.48;
    earthGroup.add(southCap);

    // =========================================================================
    // OUTER CO2 GREENHOUSE GAS ATMOSPHERE SHELL (thickens & turns warm amber with CO2!)
    // =========================================================================
    const atmoMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const atmoShell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(2.35, 24, 18)),
      atmoMat
    );
    scene.add(atmoShell);

    // Subtle Equatorial Greenhouse Ring Marker
    const atmoRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#f59e0b",
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    const atmoRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(2.32, 2.38, 48)),
      atmoRingMat
    );
    atmoRing.rotation.x = Math.PI / 2;
    scene.add(atmoRing);

    // =========================================================================
    // SOLAR INCOMING SHORTWAVE ORBS (Left -> Earth) + INFRARED RE-RADIATION ORBS
    // =========================================================================
    const sunOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.55, 16, 14)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fde047" }))
    );
    sunOrb.position.set(-4.4, 0.4, 0);
    scene.add(sunOrb);

    const solarRayGeo = trackGeo(new THREE.SphereGeometry(0.085, 8, 8));
    const solarRayMat = trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }));
    const solarOrbs: THREE.Mesh[] = [];
    for (let s = 0; s < 6; s++) {
      const m = new THREE.Mesh(solarRayGeo, solarRayMat);
      scene.add(m);
      solarOrbs.push(m);
    }

    // 12 Earth Outgoing Infrared Heat Orbs:
    // Some escape to space, while a growing fraction BOUNCE back off the CO2 atmosphere shell!
    const irMatEscape = trackMat(new THREE.MeshBasicMaterial({ color: "#fb923c" }));
    const irMatTrapped = trackMat(new THREE.MeshBasicMaterial({ color: "#ef4444" }));
    const irOrbs: Array<{ mesh: THREE.Mesh; angle: number; phase: number }> = [];
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(solarRayGeo, irMatEscape);
      scene.add(m);
      irOrbs.push({
        mesh: m,
        angle: -1.1 + (i / 11) * 2.2, // Fan out on the right side
        phase: i / 12,
      });
    }

    const coolAtmo = new THREE.Color("#38bdf8");
    const hotAtmo = new THREE.Color("#f97316");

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

      // Gently spin Earth
      earthGroup.rotation.y += dt * 0.28;

      const co2Norm = Math.min(1, Math.max(0, (st.co2Ppm - 280) / 420));

      // 1. Shrink Polar Ice Caps smoothly as glacierPct drops (100% -> 30%)
      const capScale = Math.max(0.28, st.glacierPct / 100);
      northCap.scale.set(capScale, capScale, capScale);
      southCap.scale.set(capScale, capScale, capScale);

      // 2. Sea-Level Shell expands slightly & Surface warms reddish-amber at high CO2
      const seaScale = 1.0 + (st.seaLevelRiseCm / 100) * 0.055;
      seaShell.scale.setScalar(seaScale);
      seaShellMat.opacity = 0.16 + co2Norm * 0.24;
      earthMat.emissiveIntensity = co2Norm * 0.32;

      // 3. CO2 Atmosphere Layer visibly thickens and shifts from cool blue -> warm greenhouse orange
      atmoMat.color.copy(coolAtmo).lerp(hotAtmo, co2Norm);
      atmoMat.opacity = 0.09 + co2Norm * 0.24;
      atmoRingMat.opacity = 0.2 + co2Norm * 0.55;

      // 4. Incoming Solar Shortwave Energy Orbs travelling from Sun (-4.0) to Earth (-1.6)
      solarOrbs.forEach((orb, idx) => {
        const u = (tNow * 0.55 + idx / solarOrbs.length) % 1;
        const yOff = ((idx % 3) - 1) * 0.52;
        orb.position.set(-4.0 + u * 2.45, 0.35 + yOff * (1 - u * 0.3), 0);
      });

      // 5. Outgoing Infrared Heat Orbs:
      // Trapped fraction scales directly with CO2 (280ppm -> 3 of 12 trapped, 700ppm -> 10 of 12 trapped & bouncing back!)
      const trappedCount = Math.round(3 + co2Norm * 7);
      irOrbs.forEach((item, idx) => {
        const isTrapped = idx < trappedCount;
        item.mesh.material = isTrapped ? irMatTrapped : irMatEscape;
        const u = (tNow * 0.45 + item.phase) % 1;
        let r: number;
        if (isTrapped) {
          // Goes out from Earth surface (1.6) to CO2 shell (2.35) then BOUNCES BACK to Earth (1.6)!
          r = u < 0.5 ? 1.6 + (u * 2) * 0.75 : 2.35 - ((u - 0.5) * 2) * 0.75;
        } else {
          // Escapes freely into outer space (1.6 -> 4.1)
          r = 1.6 + u * 2.5;
        }
        item.mesh.position.set(
          Math.cos(item.angle) * r,
          Math.sin(item.angle) * r,
          Math.sin(idx * 1.4) * 0.35
        );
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050a16] sm:h-[410px]"
    />
  );
}
