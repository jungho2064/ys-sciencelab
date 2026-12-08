"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface EcoEnergyHouse3DCanvasProps {
  solarAngleDeg: number; // 15..90
  windSpeedMs: number; // 2..12
  hydrogenLevel: number; // 0..3
  selfSufficiencyPct: number; // 0..100+
  resetViewNonce: number;
}

export function EcoEnergyHouse3DCanvas({
  solarAngleDeg,
  windSpeedMs,
  hydrogenLevel,
  selfSufficiencyPct,
  resetViewNonce,
}: EcoEnergyHouse3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    solarAngleDeg,
    windSpeedMs,
    hydrogenLevel,
    selfSufficiencyPct,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      solarAngleDeg,
      windSpeedMs,
      hydrogenLevel,
      selfSufficiencyPct,
    };
  }, [solarAngleDeg, windSpeedMs, hydrogenLevel, selfSufficiencyPct]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1a2a");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const defaultCamPos = new THREE.Vector3(0.4, 4.4, 8.2);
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
    controls.minDistance = 4.2;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#bae6fd", "#14532d", 0.95));
    const sunKey = new THREE.DirectionalLight("#fef9c3", 1.25);
    sunKey.position.set(5.5, 8.5, 5.0);
    scene.add(sunKey);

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

    // Eco-Park Landscaped Ground Island
    const lawn = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.6, 0.3, 5.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.9 }))
    );
    lawn.position.set(0, -0.15, 0);
    scene.add(lawn);

    const walkway = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.6, 0.04, 1.3)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.8 }))
    );
    walkway.position.set(0, 0.02, 1.65);
    scene.add(walkway);

    // Decorative low-poly Eco Trees
    const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.85 }));
    const foliageMat = trackMat(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.78 }));
    const treeCoords: Array<[number, number]> = [
      [-4.1, -1.7],
      [-3.4, 1.85],
      [4.1, -1.6],
      [3.8, 1.75],
    ];
    for (const [tx, tz] of treeCoords) {
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.45, 8)), trunkMat);
      trunk.position.set(tx, 0.22, tz);
      scene.add(trunk);
      const crown = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.95, 8)), foliageMat);
      crown.position.set(tx, 0.85, tz);
      scene.add(crown);
    }

    // =========================================================================
    // CENTER: SMART ECO SCIENCE LAB HOUSE + TILTING ROOF SOLAR ARRAY
    // =========================================================================
    const houseGroup = new THREE.Group();
    houseGroup.position.set(0, 0, -0.1);

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.68 })
    );
    const houseBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.75, 2.35)), wallMat);
    houseBody.position.y = 0.88;
    houseGroup.add(houseBody);

    // Warm timber accent band
    const woodTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.26, 0.18, 2.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.7 }))
    );
    woodTrim.position.y = 1.74;
    houseGroup.add(woodTrim);

    // Flat Smart Lab Roof Deck
    const roofDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.42, 0.12, 2.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    roofDeck.position.y = 1.88;
    houseGroup.add(roofDeck);

    // Glowing Smart Lab Windows (brighten with energy self-sufficiency!)
    const windowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fde047",
        emissive: "#f59e0b",
        emissiveIntensity: 0.6,
        roughness: 0.25,
      })
    );
    for (const wx of [-0.95, 0, 0.95]) {
      const winFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.72, 0.06)), windowMat);
      winFront.position.set(wx, 0.92, 1.18);
      houseGroup.add(winFront);
    }

    // Roof Status Beacon (turns emerald green when >= 100% self-sufficient)
    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#10b981",
        emissive: "#10b981",
        emissiveIntensity: 0.8,
      })
    );
    const beacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), beaconMat);
    beacon.position.set(1.45, 2.08, 0.95);
    houseGroup.add(beacon);

    // Pivoting Roof Solar Panel Array (15°..90° tilt)
    const solarPivot = new THREE.Group();
    solarPivot.position.set(-0.2, 2.02, -0.1);

    const solarRackMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 })
    );
    const rackPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.14, 0.14)), solarRackMat);
    solarPivot.add(rackPost);

    const panelFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.45, 0.08, 1.38)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.4 }))
    );
    panelFrame.position.set(0, 0.12, 0);
    solarPivot.add(panelFrame);

    const pvCellMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#1d4ed8",
        emissive: "#1e3a8a",
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.35,
      })
    );
    const pvCells = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.32, 0.095, 1.25)), pvCellMat);
    pvCells.position.set(0, 0.13, 0);
    solarPivot.add(pvCells);
    houseGroup.add(solarPivot);

    // Smart ESS Battery Storage Tower mounted on front-right wall
    const essBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 1.15, 0.38)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5 }))
    );
    essBody.position.set(1.88, 0.58, 0.55);
    houseGroup.add(essBody);

    const essBarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#10b981",
        emissive: "#059669",
        emissiveIntensity: 0.75,
      })
    );
    const essBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.9, 0.42)), essBarMat);
    essBar.position.set(1.88, 0.58, 0.55);
    houseGroup.add(essBar);

    scene.add(houseGroup);

    // =========================================================================
    // LEFT: 3-BLADE WIND TURBINE (spins causally with windSpeedMs)
    // =========================================================================
    const windGroup = new THREE.Group();
    windGroup.position.set(-3.15, 0, -0.2);

    const towerMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.45 })
    );
    const turbineTower = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.18, 3.35, 14)),
      towerMat
    );
    turbineTower.position.y = 1.68;
    windGroup.add(turbineTower);

    const nacelle = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.3, 0.62)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.4 }))
    );
    nacelle.position.set(0, 3.38, 0.08);
    windGroup.add(nacelle);

    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(0, 3.38, 0.42);
    const hub = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.28, 12)), towerMat);
    hub.rotation.x = Math.PI / 2;
    rotorPivot.add(hub);

    for (let b = 0; b < 3; b++) {
      const holder = new THREE.Group();
      holder.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.32, 0.04)), towerMat);
      blade.position.y = 0.72;
      blade.rotation.y = 0.2;
      holder.add(blade);
      rotorPivot.add(holder);
    }
    windGroup.add(rotorPivot);
    scene.add(windGroup);

    // =========================================================================
    // RIGHT: HYDROGEN FUEL CELL & PRESSURIZED H2 TANK STATION
    // =========================================================================
    const h2Group = new THREE.Group();
    h2Group.position.set(3.25, 0, -0.2);

    const h2Pad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.55, 0.12, 1.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 }))
    );
    h2Pad.position.y = 0.06;
    h2Group.add(h2Pad);

    const h2TankMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.3, metalness: 0.55 })
    );
    for (const hx of [-0.36, 0.36]) {
      const tank = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 1.35, 16)),
        h2TankMat
      );
      tank.position.set(hx, 0.8, -0.25);
      h2Group.add(tank);
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 10)), h2TankMat);
      cap.position.set(hx, 1.48, -0.25);
      h2Group.add(cap);
    }

    // Hydrogen Fuel Cell Core (glows brighter emerald with hydrogenLevel 0..3)
    const fuelCellMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#10b981",
        emissive: "#059669",
        emissiveIntensity: 0.5,
        roughness: 0.3,
      })
    );
    const fuelCellUnit = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.86, 0.65, 0.45)),
      fuelCellMat
    );
    fuelCellUnit.position.set(0, 0.44, 0.38);
    h2Group.add(fuelCellUnit);
    scene.add(h2Group);

    // =========================================================================
    // ANIMATED ENERGY FLOW PULSES INTO SMART HOUSE ESS
    // =========================================================================
    const makePulseOrb = (color: string) =>
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.09, 10, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color }))
      );

    const windPulses = [makePulseOrb("#38bdf8"), makePulseOrb("#38bdf8"), makePulseOrb("#38bdf8")];
    const h2Pulses = [makePulseOrb("#34d399"), makePulseOrb("#34d399"), makePulseOrb("#34d399")];
    const solarPulses = [makePulseOrb("#facc15"), makePulseOrb("#facc15")];
    [...windPulses, ...h2Pulses, ...solarPulses].forEach((p) => scene.add(p));

    let pulsePhase = 0;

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

      // 1. Tilt roof solar array cleanly (15° = shallow tilt, 90° = optimal perpendicular sun angle)
      // Visually tilt from 0.65 rad (15°) down to 0.0 rad (90° facing zenith sun)
      const tiltTarget = ((90 - st.solarAngleDeg) / 75) * 0.72;
      solarPivot.rotation.x += (tiltTarget - solarPivot.rotation.x) * Math.min(1, dt * 7);
      const solarEff = Math.sin((st.solarAngleDeg * Math.PI) / 180);
      pvCellMat.emissiveIntensity = 0.15 + solarEff * 0.65;

      // 2. Spin Wind Turbine proportionally to windSpeedMs (2..12 m/s)
      rotorPivot.rotation.z -= dt * (st.windSpeedMs * 0.55);

      // 3. Hydrogen Fuel Cell glow proportional to hydrogenLevel (0..3)
      fuelCellMat.emissiveIntensity = st.hydrogenLevel === 0 ? 0.05 : 0.35 + st.hydrogenLevel * 0.45;

      // 4. House interior lighting & ESS charge bar & rooftop status beacon
      const suffNorm = Math.min(1, Math.max(0, st.selfSufficiencyPct / 100));
      windowMat.emissiveIntensity = 0.15 + suffNorm * 1.15;
      essBar.scale.y = Math.max(0.12, suffNorm);
      essBar.position.y = 0.13 + essBar.scale.y * 0.45;
      if (st.selfSufficiencyPct >= 100) {
        beaconMat.color.set("#10b981");
        beaconMat.emissive.set("#10b981");
      } else {
        beaconMat.color.set("#f59e0b");
        beaconMat.emissive.set("#d97706");
      }

      // 5. Energy conduit flow pulses from Wind, Hydrogen, and Solar into the House
      pulsePhase = (pulsePhase + dt * 0.55) % 1;
      windPulses.forEach((p, idx) => {
        const t = (pulsePhase + idx / windPulses.length) % 1;
        p.position.set(-3.15 + t * 2.15, 0.22, 0.35);
        p.visible = st.windSpeedMs > 0;
      });
      h2Pulses.forEach((p, idx) => {
        const t = (pulsePhase + idx / h2Pulses.length) % 1;
        p.position.set(3.25 - t * 1.35, 0.22, 0.42);
        p.visible = st.hydrogenLevel > 0;
      });
      solarPulses.forEach((p, idx) => {
        const t = (pulsePhase + idx / solarPulses.length) % 1;
        p.position.set(0.5 + t * 1.38, 2.0 - t * 1.1, 0.55);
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1a2a] sm:h-[410px]"
    />
  );
}
