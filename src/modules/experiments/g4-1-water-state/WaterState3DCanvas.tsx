"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type ThermalProcessMode = "heating" | "cooling";

interface WaterState3DCanvasProps {
  mode: ThermalProcessMode;
  tempC: number; // -10..100
  volumeMl: number; // ~100 (liquid), ~109 (ice), expanding dome for steam
  phaseLabel: string;
  resetViewNonce: number;
}

export function WaterState3DCanvas({
  mode,
  tempC,
  volumeMl,
  phaseLabel,
  resetViewNonce,
}: WaterState3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ mode, tempC, volumeMl, phaseLabel });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { mode, tempC, volumeMl, phaseLabel };
  }, [mode, tempC, volumeMl, phaseLabel]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1522");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 2.75, 5.9);
    const defaultTarget = new THREE.Vector3(0, 1.55, 0);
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
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMats.push(m);
      return m;
    };

    // Lab Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.6, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // TRIPOD + ALCOHOL LAMP (Heating Mode) vs BLUE ICE-SALT COOLING BATH (Cooling Mode)
    // =========================================================================
    const metalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.45, metalness: 0.55 })
    );
    const tripodGroup = new THREE.Group();
    const tripodRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.045, 8, 22)), metalMat);
    tripodRing.rotation.x = Math.PI / 2;
    tripodRing.position.y = 1.05;
    tripodGroup.add(tripodRing);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 1.08, 8)), metalMat);
      leg.position.set(Math.cos(ang) * 0.92, 0.52, Math.sin(ang) * 0.92);
      tripodGroup.add(leg);
    }

    // Alcohol Lamp under Tripod
    const lampBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.48, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.3, transparent: true, opacity: 0.72 }))
    );
    lampBody.position.y = 0.24;
    tripodGroup.add(lampBody);
    const lampCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 12)), metalMat);
    lampCap.position.y = 0.54;
    tripodGroup.add(lampCap);

    const flameMesh = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.13, 0.42, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fb923c" }))
    );
    flameMesh.position.y = 0.8;
    tripodGroup.add(flameMesh);
    scene.add(tripodGroup);

    // Ice-Salt Cooling Bath Basin (Visible in Cooling Mode)
    const coolingBathGroup = new THREE.Group();
    const bathShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.42, 1.32, 1.25, 24)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.35,
          transparent: true,
          opacity: 0.42,
        })
      )
    );
    bathShell.position.y = 1.62;
    coolingBathGroup.add(bathShell);
    scene.add(coolingBathGroup);

    // =========================================================================
    // CENTRAL GRADUATED GLASS BEAKER + ICE BLOCKS + LIQUID + BOILING BUBBLES + STEAM
    // =========================================================================
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, 1.08, 0);

    const beakerWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.84, 0.8, 1.92, 24, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#cbd5e1",
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    beakerWall.position.y = 0.96;
    beakerGroup.add(beakerWall);

    // Reference 100mL white graduation band ring so students see Ice (+9% volume expansion!) clearly!
    const mark100Ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.825, 0.015, 6, 24)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#facc15" }))
    );
    mark100Ring.rotation.x = Math.PI / 2;
    mark100Ring.position.y = 1.05;
    beakerGroup.add(mark100Ring);

    // Liquid Water Column
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        roughness: 0.22,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    const waterCyl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.77, 0.75, 1.0, 22)),
      waterMat
    );
    waterCyl.position.y = 0.52;
    beakerGroup.add(waterCyl);

    // Solid Ice Layer + Floating Ice Cubes (visible <= 10°C, expands ABOVE the 100mL yellow ring at <= 0°C!)
    const iceMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#e0f2fe",
        roughness: 0.28,
        transparent: true,
        opacity: 0.85,
      })
    );
    const solidIceCore = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.74, 1.18, 20)),
      iceMat
    );
    solidIceCore.position.y = 0.6;
    beakerGroup.add(solidIceCore);

    const iceCubes: THREE.Mesh[] = [];
    const cubeGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.24, 0.28));
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const cube = new THREE.Mesh(cubeGeo, iceMat);
      cube.position.set(Math.cos(ang) * 0.36, 0.88, Math.sin(ang) * 0.36);
      cube.rotation.set(i * 0.4, i * 0.7, 0.2);
      beakerGroup.add(cube);
      iceCubes.push(cube);
    }

    // Boiling Bubbles inside Beaker (active at >= 85°C)
    const boilBubbleMat = trackMat(new THREE.MeshBasicMaterial({ color: "#f0f9ff" }));
    const boilBubbleGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8));
    const boilBubbles: THREE.Mesh[] = [];
    for (let b = 0; b < 18; b++) {
      const bub = new THREE.Mesh(boilBubbleGeo, boilBubbleMat);
      bub.position.set(
        Math.sin(b * 2.1) * 0.48,
        0.1 + (b / 18) * 0.9,
        Math.cos(b * 1.7) * 0.48
      );
      beakerGroup.add(bub);
      boilBubbles.push(bub);
    }

    // Condensation Cool Watch Glass Lid hovering above Beaker (shows condensation droplets when cooling/boiling)
    const condDropletMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7dd3fc",
        roughness: 0.15,
        transparent: true,
        opacity: 0,
      })
    );
    const condDroplets: THREE.Mesh[] = [];
    const dropGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
    for (let d = 0; d < 18; d++) {
      const ang = (d / 18) * Math.PI * 2 * 2;
      const drop = new THREE.Mesh(dropGeo, condDropletMat);
      drop.position.set(Math.cos(ang) * 0.85, 0.4 + (d % 4) * 0.32, Math.sin(ang) * 0.85);
      beakerGroup.add(drop);
      condDroplets.push(drop);
    }

    // Rising Steam Cloud Puffs (active when boiling / hot)
    const steamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#f8fafc",
        transparent: true,
        opacity: 0.45,
      })
    );
    const steamGeo = trackGeo(new THREE.SphereGeometry(0.16, 10, 8));
    const steamPuffs: THREE.Mesh[] = [];
    for (let s = 0; s < 12; s++) {
      const puff = new THREE.Mesh(steamGeo, steamMat);
      puff.position.set(
        Math.sin(s * 1.6) * 0.38,
        1.95 + (s / 12) * 1.35,
        Math.cos(s * 1.9) * 0.38
      );
      beakerGroup.add(puff);
      steamPuffs.push(puff);
    }
    scene.add(beakerGroup);

    // =========================================================================
    // CLAMP STAND + 3D RED ALCOHOL THERMOMETER (-10°C .. 100°C)
    // =========================================================================
    const standPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 10)),
      metalMat
    );
    standPole.position.set(-1.55, 1.8, 0);
    scene.add(standPole);

    const clampArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.08, 0.1)), metalMat);
    clampArm.position.set(-0.98, 3.25, 0);
    scene.add(clampArm);

    const thermoGlass = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 2.25, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#f8fafc", transparent: true, opacity: 0.45 }))
    );
    thermoGlass.position.set(-0.42, 2.52, 0);
    scene.add(thermoGlass);

    const thermoBulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.095, 12, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.3 }))
    );
    thermoBulb.position.set(-0.42, 1.4, 0);
    scene.add(thermoBulb);

    const thermoMercury = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 1.8, 10)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#ef4444" }))
    );
    thermoMercury.position.set(-0.42, 1.8, 0);
    scene.add(thermoMercury);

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

      // Toggle Heating Flame vs Cooling Ice-Salt Bath
      const isHeating = st.mode === "heating";
      flameMesh.visible = isHeating;
      coolingBathGroup.visible = !isHeating;
      if (isHeating) {
        flameMesh.scale.set(1, 1 + Math.sin(tNow * 22) * 0.1, 1);
      }

      // Thermometer red column height maps -5°C..100°C cleanly for classroom experiments
      const tNorm = Math.min(Math.max((st.tempC + 5) / 105, 0.05), 1);
      const colH = 0.2 + tNorm * 1.75;
      thermoMercury.scale.y = colH / 1.8;
      thermoMercury.position.y = 1.44 + colH / 2;

      // Solid Ice vs Melting/Liquid vs Boiling State Visuals
      const isFrozen = st.tempC < 0;
      const isMeltingZone = st.tempC >= 0 && st.tempC <= 10;
      const isBoiling = st.tempC >= 98;

      // Ice expansion visibly rises ABOVE the yellow 100mL ring; boiling slightly drops level via evaporation
      solidIceCore.visible = isFrozen;
      const liquidHeight =
        isFrozen
          ? 0.01
          : isBoiling
            ? 0.92
            : 1.05; // Matches yellow 100mL ring
      waterCyl.visible = !isFrozen;
      waterCyl.scale.y = liquidHeight;
      waterCyl.position.y = 0.02 + liquidHeight / 2;

      // Ice cubes float and shrink smoothly between 0°C and 12°C
      const cubeScale = isMeltingZone ? Math.max(0.15, 1 - st.tempC / 14) : 0;
      iceCubes.forEach((c, idx) => {
        c.visible = isMeltingZone;
        if (c.visible) {
          c.scale.setScalar(cubeScale);
          c.position.y = liquidHeight - 0.12 + Math.sin(tNow * 2.5 + idx) * 0.02;
        }
      });

      // Boiling Bubbles inside water
      const activeBoil =
        st.tempC < 75 ? 0 : Math.round(((st.tempC - 75) / 25) * boilBubbles.length);
      boilBubbles.forEach((b, idx) => {
        b.visible = idx < activeBoil;
        if (b.visible) {
          b.position.y += dt * (0.9 + (idx % 3) * 0.35);
          if (b.position.y > liquidHeight) b.position.y = 0.08;
        }
      });

      // Rising Steam Puffs (Vaporization)
      const activeSteam =
        st.tempC < 55 ? 0 : Math.round(((st.tempC - 55) / 45) * steamPuffs.length);
      steamMat.opacity = st.tempC >= 95 ? 0.56 : 0.26;
      steamPuffs.forEach((p, idx) => {
        p.visible = idx < activeSteam;
        if (p.visible) {
          p.position.y += dt * (0.65 + (st.tempC / 100) * 0.65);
          if (p.position.y > 3.35) p.position.y = 1.75;
        }
      });

      // Outer Wall Condensation Droplets (액화: visible when beaker is cold <= 15°C)
      condDropletMat.opacity = st.tempC <= 15 ? 0.78 : 0;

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1522] sm:h-[410px]"
    />
  );
}
