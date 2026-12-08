"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type {
  SoluteType,
  WaterVolumeMl,
} from "../sample-dissolution/config";

interface Dissolution3DCanvasProps {
  tempC: number; // 20..80
  solute: SoluteType;
  spoons: number; // 0..10
  waterVolumeMl: WaterVolumeMl; // 50 | 100
  dissolvedSpoons: number;
  excessSpoons: number;
  isStirring: boolean;
  showTomato: boolean;
  resetViewNonce: number;
}

function createScaleLcdTexture(grams: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#064e3b";
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 90);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 46px monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(`${grams.toFixed(1)} g`, 236, 52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Dissolution3DCanvas({
  tempC,
  solute,
  spoons,
  waterVolumeMl,
  dissolvedSpoons,
  excessSpoons,
  isStirring,
  showTomato,
  resetViewNonce,
}: Dissolution3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    tempC,
    solute,
    spoons,
    waterVolumeMl,
    dissolvedSpoons,
    excessSpoons,
    isStirring,
    showTomato,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      tempC,
      solute,
      spoons,
      waterVolumeMl,
      dissolvedSpoons,
      excessSpoons,
      isStirring,
      showTomato,
    };
  }, [
    tempC,
    solute,
    spoons,
    waterVolumeMl,
    dissolvedSpoons,
    excessSpoons,
    isStirring,
    showTomato,
  ]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1520");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 2.7, 6.2);
    const defaultTarget = new THREE.Vector3(0, 1.15, 0);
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
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.92));
    const keyLight = new THREE.DirectionalLight("#fff7ed", 1.15);
    keyLight.position.set(4, 7, 5);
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

    // Chemistry Lab Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.4, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // CENTER: HOTPLATE HEATER + GLASS BEAKER + STIRRING ROD + CHERRY TOMATO
    // =========================================================================
    const centerGroup = new THREE.Group();
    centerGroup.position.set(-0.35, 0, 0);

    // Electric Hotplate Heater Base
    const heaterBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.15, 0.36, 2.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.55 }))
    );
    heaterBody.position.y = 0.18;
    centerGroup.add(heaterBody);

    const heaterRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#475569",
        emissive: "#ea580c",
        emissiveIntensity: 0.1,
        roughness: 0.4,
      })
    );
    const heaterPlate = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.86, 0.88, 0.06, 24)),
      heaterRingMat
    );
    heaterPlate.position.y = 0.39;
    centerGroup.add(heaterPlate);

    // Glare-free Glass Beaker on Hotplate
    const glassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#cbd5e1",
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beakerWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.72, 1.85, 24, 1, true)),
      glassMat
    );
    beakerWall.position.y = 1.35;
    centerGroup.add(beakerWall);

    const beakerRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.76, 0.025, 8, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.35 }))
    );
    beakerRim.rotation.x = Math.PI / 2;
    beakerRim.position.y = 2.27;
    centerGroup.add(beakerRim);

    // Water Column (scales cleanly for 50mL vs 100mL)
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        roughness: 0.25,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    const waterCyl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.71, 0.69, 1.0, 22)),
      waterMat
    );
    waterCyl.position.y = 0.92;
    centerGroup.add(waterCyl);

    // 45 Undissolved Solute Grains sitting on beaker bottom (5 per excess spoon)
    const grainMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.45 })
    );
    const grainGeo = trackGeo(new THREE.OctahedronGeometry(0.055, 0));
    const excessGrains: THREE.Mesh[] = [];
    for (let i = 0; i < 45; i++) {
      const m = new THREE.Mesh(grainGeo, grainMat);
      const ang = i * 2.399;
      const rad = 0.1 + ((i % 7) / 7) * 0.48;
      const layer = Math.floor(i / 15);
      m.position.set(
        Math.cos(ang) * rad,
        0.48 + layer * 0.065,
        Math.sin(ang) * rad
      );
      m.visible = false;
      centerGroup.add(m);
      excessGrains.push(m);
    }

    // 3D Glass Stirring Rod (revolves inside beaker when isStirring is true)
    const stirPivot = new THREE.Group();
    stirPivot.position.set(0, 1.35, 0);
    const stirRod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 2.25, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.2, metalness: 0.15 }))
    );
    stirRod.position.set(0.32, 0.2, 0);
    stirRod.rotation.z = -0.14;
    stirPivot.add(stirRod);
    centerGroup.add(stirPivot);

    // 3D Cherry Tomato for Concentration Buoyancy Test (방울토마토 뜨기)
    const tomatoGroup = new THREE.Group();
    const tomatoBody = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.21, 16, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.32 }))
    );
    tomatoBody.scale.set(1.0, 0.92, 1.0);
    tomatoGroup.add(tomatoBody);
    const calyx = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.09, 0.09, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.65 }))
    );
    calyx.position.y = 0.21;
    tomatoGroup.add(calyx);
    tomatoGroup.position.set(-0.2, 0.68, 0.18);
    tomatoGroup.visible = false;
    centerGroup.add(tomatoGroup);

    // Rising Steam Puffs above beaker scaled by temperature
    const steamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#f1f5f9",
        transparent: true,
        opacity: 0.32,
      })
    );
    const steamGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 8));
    const steamPuffs: THREE.Mesh[] = [];
    for (let s = 0; s < 10; s++) {
      const p = new THREE.Mesh(steamGeo, steamMat);
      p.position.set(
        Math.sin(s * 1.9) * 0.34,
        2.3 + (s / 10) * 1.1,
        Math.cos(s * 1.5) * 0.34
      );
      centerGroup.add(p);
      steamPuffs.push(p);
    }
    scene.add(centerGroup);

    // =========================================================================
    // RIGHT: 3D ELECTRONIC DIGITAL SCALE WITH LIVE MASS CONSERVATION DISPLAY
    // =========================================================================
    const scaleGroup = new THREE.Group();
    scaleGroup.position.set(2.2, 0, 0.15);

    const scaleBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.34, 1.65)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.45 }))
    );
    scaleBase.position.y = 0.17;
    scaleGroup.add(scaleBase);

    const scalePan = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.3, metalness: 0.6 }))
    );
    scalePan.position.set(0, 0.38, -0.1);
    scaleGroup.add(scalePan);

    // Solute weighing boat dish sitting on scale showing current solute crystals
    const weighDish = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.45, 0.36, 0.14, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.5 }))
    );
    weighDish.position.set(0, 0.48, -0.1);
    scaleGroup.add(weighDish);

    const solutePileMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#fef9c3", roughness: 0.6 })
    );
    const solutePile = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.32, 0.22, 14)),
      solutePileMat
    );
    solutePile.position.set(0, 0.58, -0.1);
    scaleGroup.add(solutePile);

    const initialLcdTex = createScaleLcdTexture(50);
    disposableTexs.push(initialLcdTex);
    const lcdMat = trackMat(new THREE.MeshBasicMaterial({ map: initialLcdTex }));
    const lcdScreen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.25, 0.42)),
      lcdMat
    );
    lcdScreen.position.set(0, 0.2, 0.84);
    lcdScreen.rotation.x = -0.25;
    scaleGroup.add(lcdScreen);
    scene.add(scaleGroup);

    let lastMassShown = -1;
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

      // 1. Hotplate heating glow based on tempC (20..80)
      const heatNorm = Math.min(Math.max((st.tempC - 20) / 60, 0), 1);
      heaterRingMat.emissiveIntensity = 0.05 + heatNorm * 1.45;

      // 2. Water level height (50mL = 0.78 units, 100mL = 1.42 units)
      const waterH = st.waterVolumeMl === 100 ? 1.42 : 0.82;
      waterCyl.scale.y = waterH;
      waterCyl.position.y = 0.43 + waterH / 2;

      // Slightly tint water clarity/density with solute concentration
      const conc = st.dissolvedSpoons / (st.waterVolumeMl === 100 ? 2 : 1); // spoons per 50mL
      waterMat.opacity = 0.36 + Math.min(0.28, conc * 0.032);

      // 3. Solute crystal color (설탕: warm ivory, 소금: pure white, 백반: translucent ice-cyan)
      const solHex =
        st.solute === "설탕"
          ? "#fef3c7"
          : st.solute === "백반"
            ? "#cffafe"
            : "#f8fafc";
      grainMat.color.set(solHex);
      solutePileMat.color.set(solHex);
      solutePile.scale.setScalar(0.35 + Math.min(1, st.spoons / 8) * 0.85);

      // Show exact excess particles (5 per excess spoon)
      const visibleGrains = Math.min(excessGrains.length, st.excessSpoons * 5);
      excessGrains.forEach((g, idx) => {
        g.visible = idx < visibleGrains;
      });

      // 4. Glass Stirring Rod rotation
      if (st.isStirring) {
        stirPivot.rotation.y += dt * 4.2;
      }

      // 5. Cherry Tomato Buoyancy (floats higher as concentration increases!)
      tomatoGroup.visible = st.showTomato;
      if (st.showTomato) {
        // Concentration threshold: >= 5 spoons/50mL floats near top surface
        const floatFrac = Math.min(1, Math.max(0, (conc - 1.5) / 4.5));
        const bottomY = 0.66;
        const surfaceY = 0.43 + waterH - 0.12;
        const goalY =
          bottomY + (surfaceY - bottomY) * floatFrac + Math.sin(tNow * 3) * 0.025;
        tomatoGroup.position.y += (goalY - tomatoGroup.position.y) * Math.min(1, dt * 5);
      }

      // 6. Steam puffs intensity scales with tempC
      const activeSteam = heatNorm < 0.15 ? 0 : Math.round(heatNorm * steamPuffs.length);
      steamMat.opacity = 0.1 + heatNorm * 0.34;
      steamPuffs.forEach((p, idx) => {
        p.visible = idx < activeSteam;
        if (p.visible) {
          p.position.y += dt * (0.45 + heatNorm * 0.75);
          if (p.position.y > 3.45) {
            p.position.y = 2.25;
          }
        }
      });

      // 7. Update Digital Scale LCD texture only when total mass changes
      const totalMassG = st.waterVolumeMl + st.spoons * 5;
      if (totalMassG !== lastMassShown) {
        lastMassShown = totalMassG;
        const oldTex = lcdMat.map;
        const newTex = createScaleLcdTexture(totalMassG);
        disposableTexs.push(newTex);
        lcdMat.map = newTex;
        lcdMat.needsUpdate = true;
        if (oldTex) oldTex.dispose();
      }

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1520] sm:h-[410px]"
    />
  );
}
