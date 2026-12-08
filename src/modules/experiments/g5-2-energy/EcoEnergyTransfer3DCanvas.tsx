"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type ConversionOutputMode = "kinetic" | "light" | "thermal";

interface EcoEnergyTransfer3DCanvasProps {
  solarInputW: number; // 20..100
  outputMode: ConversionOutputMode;
  usefulOutputW: number;
  lossW: number;
  resetViewNonce: number;
}

function createTierSign(text: string, borderHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 56;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(0, 0, 256, 56);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 52);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 24px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 29);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function EcoEnergyTransfer3DCanvas({
  solarInputW,
  outputMode,
  usefulOutputW,
  lossW,
  resetViewNonce,
}: EcoEnergyTransfer3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    solarInputW,
    outputMode,
    usefulOutputW,
    lossW,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { solarInputW, outputMode, usefulOutputW, lossW };
  }, [solarInputW, outputMode, usefulOutputW, lossW]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b161d");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 3.6, 7.8);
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
    controls.maxDistance = 13.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#d1fae5", "#0f172a", 0.92));
    const dirLight = new THREE.DirectionalLight("#fef9c3", 1.15);
    dirLight.position.set(4, 8, 5);
    scene.add(dirLight);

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

    // Base Science Platform
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.6, 0.22, 4.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    base.position.y = -0.11;
    scene.add(base);

    // =========================================================================
    // LEFT APPARATUS (x = -2.35): 3D ECOLOGICAL ENERGY PYRAMID (10% Trophic Transfer)
    // =========================================================================
    const pyramidGroup = new THREE.Group();
    pyramidGroup.position.set(-2.35, 0, 0);

    const tiers = [
      { label: "생산자 1000", w: 2.3, y: 0.3, h: 0.56, color: "#10b981" },
      { label: "1차 소비자 100", w: 1.72, y: 0.88, h: 0.52, color: "#22c55e" },
      { label: "2차 소비자 10", w: 1.16, y: 1.42, h: 0.48, color: "#f59e0b" },
      { label: "3차 소비자 1", w: 0.62, y: 1.92, h: 0.44, color: "#ef4444" },
    ];

    tiers.forEach((t) => {
      const tierMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(t.w, t.h, t.w * 0.72)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: t.color,
            roughness: 0.55,
            transparent: true,
            opacity: 0.86,
          })
        )
      );
      tierMesh.position.y = t.y;
      pyramidGroup.add(tierMesh);

      const signTex = createTierSign(t.label, t.color);
      disposableTexs.push(signTex);
      const sign = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(1.15, 0.25)),
        trackMat(new THREE.MeshBasicMaterial({ map: signTex }))
      );
      sign.position.set(0, t.y, (t.w * 0.72) / 2 + 0.02);
      pyramidGroup.add(sign);
    });

    // Rising trophic energy orbs + Sideways heat-loss dissipation orbs
    const trophicOrbGeo = trackGeo(new THREE.SphereGeometry(0.065, 8, 8));
    const trophicOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(
        trophicOrbGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }))
      );
      pyramidGroup.add(orb);
      trophicOrbs.push(orb);
    }
    const ecoLossOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const orb = new THREE.Mesh(
        trophicOrbGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: "#fb7185" }))
      );
      pyramidGroup.add(orb);
      ecoLossOrbs.push(orb);
    }
    scene.add(pyramidGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.7): SOLAR -> ELECTRIC -> KINETIC / LIGHT / THERMAL CONVERTER
    // =========================================================================
    const convGroup = new THREE.Group();
    convGroup.position.set(1.7, 0, 0);

    // Stage 1: Sun Emitter Orb + Solar Rays + Photovoltaic Panel
    const sunOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.36, 16, 14)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fde047" }))
    );
    sunOrb.position.set(-1.35, 2.75, 0);
    convGroup.add(sunOrb);

    const solarRayMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#facc15",
        transparent: true,
        opacity: 0.55,
      })
    );
    const solarBeam = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.22, 0.42, 1.85, 14, 1, true)),
      solarRayMat
    );
    solarBeam.position.set(-1.35, 1.78, 0);
    convGroup.add(solarBeam);

    // Photovoltaic Panel Box
    const pvBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.15, 0.14, 1.15)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.5 }))
    );
    pvBase.position.set(-1.35, 0.65, 0);
    pvBase.rotation.z = -0.2;
    convGroup.add(pvBase);

    const pvCell = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.04, 0.16, 1.04)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#1d4ed8",
          emissive: "#1e40af",
          emissiveIntensity: 0.5,
          roughness: 0.3,
        })
      )
    );
    pvCell.position.set(-1.35, 0.66, 0);
    pvCell.rotation.z = -0.2;
    convGroup.add(pvCell);

    // Electrical Cable Conduit connecting PV Panel -> Output Load Station
    const cable = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.65, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.4 }))
    );
    cable.rotation.z = Math.PI / 2;
    cable.position.set(-0.35, 0.45, 0);
    convGroup.add(cable);

    // Flowing Electrical Pulses along Cable
    const elecPulses: THREE.Mesh[] = [];
    for (let p = 0; p < 4; p++) {
      const m = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.085, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: "#38bdf8" }))
      );
      convGroup.add(m);
      elecPulses.push(m);
    }

    // Stage 2: 3 Switchable Output Loads at x = +0.65
    // (A) Kinetic Fan Motor
    const fanGroup = new THREE.Group();
    fanGroup.position.set(0.65, 0.55, 0);
    const fanPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.5 }))
    );
    fanGroup.add(fanPost);
    const fanRotor = new THREE.Group();
    fanRotor.position.set(0, 0.48, 0.14);
    for (let b = 0; b < 3; b++) {
      const holder = new THREE.Group();
      holder.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, 0.48, 0.03)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#10b981", roughness: 0.4 }))
      );
      blade.position.y = 0.28;
      holder.add(blade);
      fanRotor.add(holder);
    }
    fanGroup.add(fanRotor);
    convGroup.add(fanGroup);

    // (B) LED Light Lamp
    const ledGroup = new THREE.Group();
    ledGroup.position.set(0.65, 0.55, 0);
    const ledBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.5 }))
    );
    ledGroup.add(ledBase);
    const ledBulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fef08a",
        emissive: "#facc15",
        emissiveIntensity: 1.2,
      })
    );
    const ledBulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.36, 16, 14)),
      ledBulbMat
    );
    ledBulb.position.y = 0.52;
    ledGroup.add(ledBulb);
    convGroup.add(ledGroup);

    // (C) Electric Thermal Coil Heater
    const heaterGroup = new THREE.Group();
    heaterGroup.position.set(0.65, 0.55, 0);
    const heaterCase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.86, 0.86, 0.32)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    heaterCase.position.y = 0.3;
    heaterGroup.add(heaterCase);
    const coilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fb923c",
        emissive: "#ea580c",
        emissiveIntensity: 1.2,
      })
    );
    for (const cy of [0.1, 0.32, 0.54]) {
      const bar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.68, 10)),
        coilMat
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, cy, 0.18);
      heaterGroup.add(bar);
    }
    convGroup.add(heaterGroup);

    // Stage 3: Live 3D Efficiency Bar (Useful Output vs Heat Loss) at x = +1.78
    const usefulBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 1, 0.32)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#10b981",
          emissive: "#059669",
          emissiveIntensity: 0.45,
        })
      )
    );
    usefulBar.position.set(1.62, 0.5, 0.25);
    convGroup.add(usefulBar);

    const lossBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 1, 0.32)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#f43f5e",
          emissive: "#be123c",
          emissiveIntensity: 0.45,
        })
      )
    );
    lossBar.position.set(2.05, 0.5, 0.25);
    convGroup.add(lossBar);

    scene.add(convGroup);

    let flowPhase = 0;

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
      const st = stateRef.current;
      const inputNorm = Math.min(Math.max(st.solarInputW / 100, 0.15), 1);

      // 1. Ecological Pyramid upward 10% flow & sideways 90% respiration loss orbs
      flowPhase = (flowPhase + dt * 0.45) % 1;
      trophicOrbs.forEach((o, idx) => {
        const u = (flowPhase + idx / trophicOrbs.length) % 1;
        o.position.set(Math.sin(u * Math.PI * 2 + idx) * 0.16, 0.2 + u * 2.1, 0);
      });
      ecoLossOrbs.forEach((o, idx) => {
        const u = (flowPhase + idx / ecoLossOrbs.length) % 1;
        const side = idx % 2 === 0 ? 1 : -1;
        const yTier = 0.4 + (idx % 3) * 0.55;
        o.position.set(side * (0.65 + u * 0.85), yTier + u * 0.3, 0.15);
      });

      // 2. Solar beam intensity & electrical conduit pulse speed
      solarRayMat.opacity = 0.15 + inputNorm * 0.55;
      sunOrb.scale.setScalar(0.75 + inputNorm * 0.45);
      elecPulses.forEach((p, idx) => {
        const u = (flowPhase * (0.7 + inputNorm) + idx / elecPulses.length) % 1;
        p.position.set(-1.15 + u * 1.65, 0.45, 0);
      });

      // 3. Switchable Output Load visual response
      fanGroup.visible = st.outputMode === "kinetic";
      ledGroup.visible = st.outputMode === "light";
      heaterGroup.visible = st.outputMode === "thermal";

      if (st.outputMode === "kinetic") {
        fanRotor.rotation.z -= dt * (2.5 + (st.usefulOutputW / 240) * 12);
      } else if (st.outputMode === "light") {
        ledBulbMat.emissiveIntensity = 0.25 + (st.usefulOutputW / 180) * 1.8;
      } else {
        coilMat.emissiveIntensity = 0.25 + (st.usefulOutputW / 270) * 1.9;
      }

      // 4. Live 3D Bar Heights for Useful Output (green, 0..300mW) vs Energy Loss (red, 0..2000mW)
      const usefulH = Math.max(0.15, (st.usefulOutputW / 300) * 2.1);
      const lossH = Math.max(0.15, (st.lossW / 2000) * 2.5);
      usefulBar.scale.y = usefulH;
      usefulBar.position.y = usefulH / 2;
      lossBar.scale.y = lossH;
      lossBar.position.y = lossH / 2;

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b161d] sm:h-[410px]"
    />
  );
}
