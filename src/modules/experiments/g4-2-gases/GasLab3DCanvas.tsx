"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type GasReactionType = "oxygen" | "co2";

interface GasLab3DCanvasProps {
  gasType: GasReactionType;
  isGenerating: boolean;
  pressureAtm: number; // 1..4
  tempC: number; // 10..70
  volumeMl: number; // ~15..70 mL
  resetNonce: number;
  resetViewNonce: number;
}

export function GasLab3DCanvas({
  gasType,
  isGenerating,
  pressureAtm,
  tempC,
  volumeMl,
  resetNonce,
  resetViewNonce,
}: GasLab3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    gasType,
    isGenerating,
    pressureAtm,
    tempC,
    volumeMl,
    resetNonce,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      gasType,
      isGenerating,
      pressureAtm,
      tempC,
      volumeMl,
      resetNonce,
    };
  }, [gasType, isGenerating, pressureAtm, tempC, volumeMl, resetNonce]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1422");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.0, 6.8);
    const defaultTarget = new THREE.Vector3(0.1, 1.25, 0);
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
    controls.minDistance = 3.5;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.92));
    const keyLight = new THREE.DirectionalLight("#ffffff", 1.15);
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

    // Chemistry Lab Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    const glassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#cbd5e1",
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    // =========================================================================
    // LEFT APPARATUS (x = -1.75): 3D WATER-DISPLACEMENT GAS GENERATOR
    // (삼각플라스크 + 깔때기 + 고무관 + 수조 + 거꾸로 세운 집기병)
    // =========================================================================
    const genGroup = new THREE.Group();
    genGroup.position.set(-1.65, 0, 0);

    // Conical Erlenmeyer Flask (x = -1.45)
    const flaskCone = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.72, 1.25, 22, 1, true)),
      glassMat
    );
    flaskCone.position.set(-1.45, 0.64, 0);
    genGroup.add(flaskCone);

    const flaskNeck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 16, 1, true)),
      glassMat
    );
    flaskNeck.position.set(-1.45, 1.46, 0);
    genGroup.add(flaskNeck);

    // Reagent Liquid inside Flask
    const reagentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        roughness: 0.3,
        transparent: true,
        opacity: 0.65,
      })
    );
    const reagentLiq = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.48, 0.68, 0.48, 20)),
      reagentMat
    );
    reagentLiq.position.set(-1.45, 0.26, 0);
    genGroup.add(reagentLiq);

    // Rubber Stopper + Long-Stem Funnel (깔때기)
    const stopper = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.26, 0.22, 0.22, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 }))
    );
    stopper.position.set(-1.45, 1.66, 0);
    genGroup.add(stopper);

    const funnelStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8)),
      glassMat
    );
    funnelStem.position.set(-1.53, 1.52, 0);
    genGroup.add(funnelStem);

    const funnelTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.05, 0.36, 14, 1, true)),
      glassMat
    );
    funnelTop.position.set(-1.53, 2.46, 0);
    genGroup.add(funnelTop);

    // Curved Rubber Delivery Tube (고무관) from Flask -> Water Trough -> Inverted Bottle
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.36, 1.72, 0),
      new THREE.Vector3(-1.15, 2.15, 0),
      new THREE.Vector3(-0.35, 1.75, 0),
      new THREE.Vector3(0.05, 0.35, 0),
      new THREE.Vector3(0.72, 0.28, 0),
      new THREE.Vector3(0.82, 0.58, 0),
    ]);
    const rubberTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(tubeCurve, 32, 0.042, 8, false)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.72 }))
    );
    genGroup.add(rubberTube);

    // Rectangular Water Trough (수조 at x = +0.75)
    const troughWater = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.05, 0.85, 1.35)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        })
      )
    );
    troughWater.position.set(0.75, 0.44, 0);
    genGroup.add(troughWater);

    const troughEdgesSrc = new THREE.BoxGeometry(2.12, 1.0, 1.42);
    const troughEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(troughEdgesSrc)),
      trackMat(new THREE.LineBasicMaterial({ color: "#64748b" }))
    );
    troughEdgesSrc.dispose();
    troughEdges.position.set(0.75, 0.5, 0);
    genGroup.add(troughEdges);

    // Inverted Gas Collecting Bottle (거꾸로 세운 집기병 at x = +0.85)
    const bottleWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.48, 0.48, 1.65, 20, 1, true)),
      glassMat
    );
    bottleWall.position.set(0.85, 1.35, 0);
    genGroup.add(bottleWall);

    const bottleTopCap = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.48, 20)),
      glassMat
    );
    bottleTopCap.rotation.x = -Math.PI / 2;
    bottleTopCap.position.set(0.85, 2.18, 0);
    genGroup.add(bottleTopCap);

    // Water Column INSIDE Inverted Bottle (falls as gas collects via 수상 치환!)
    const bottleWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        roughness: 0.22,
        transparent: true,
        opacity: 0.55,
      })
    );
    const bottleWater = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.44, 0.44, 1.55, 18)),
      bottleWaterMat
    );
    bottleWater.position.set(0.85, 1.35, 0);
    genGroup.add(bottleWater);

    // Collected Gas Tint Pocket at Top of Inverted Bottle
    const collectedGasMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#34d399",
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      })
    );
    const collectedGas = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.43, 0.43, 1.55, 18)),
      collectedGasMat
    );
    collectedGas.position.set(0.85, 1.35, 0);
    genGroup.add(collectedGas);

    // Rising Bubbles in Flask & Inverted Bottle
    const bubbleMat = trackMat(new THREE.MeshBasicMaterial({ color: "#e0f2fe" }));
    const bubbleGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
    const bottleBubbles: THREE.Mesh[] = [];
    const flaskBubbles: THREE.Mesh[] = [];
    for (let b = 0; b < 12; b++) {
      const bb = new THREE.Mesh(bubbleGeo, bubbleMat);
      bb.position.set(0.85 + Math.sin(b * 2.3) * 0.16, 0.6 + (b / 12) * 1.4, Math.cos(b) * 0.16);
      genGroup.add(bb);
      bottleBubbles.push(bb);

      const fb = new THREE.Mesh(bubbleGeo, bubbleMat);
      fb.position.set(-1.45 + Math.sin(b * 1.9) * 0.28, 0.15 + (b / 12) * 0.4, Math.cos(b * 2) * 0.28);
      genGroup.add(fb);
      flaskBubbles.push(fb);
    }
    scene.add(genGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +2.35): SEALED 3D SYRINGE PISTON (Boyle + Charles Law!)
    // =========================================================================
    const syrGroup = new THREE.Group();
    syrGroup.position.set(2.35, 0, 0);

    const syrBaseStand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.75, 0.82, 0.16, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    syrBaseStand.position.y = 0.08;
    syrGroup.add(syrBaseStand);

    // Red Rubber Seal Cap at Bottom of Syringe
    const redSeal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.5 }))
    );
    redSeal.position.y = 0.25;
    syrGroup.add(redSeal);

    // Transparent Syringe Cylinder Barrel (height = 2.15 units, y = 0.34..2.49)
    const barrel = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 2.15, 22, 1, true)),
      glassMat
    );
    barrel.position.y = 1.42;
    syrGroup.add(barrel);

    // Movable Plunger Group (Piston Rubber Seal + Rod + Top Thumb Pad + Brass Pressure Weights)
    const plungerGroup = new THREE.Group();
    const pistonRubber = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.43, 0.43, 0.18, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.7 }))
    );
    plungerGroup.add(pistonRubber);
    const plungerRod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 1.35, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.35 }))
    );
    plungerRod.position.y = 0.72;
    plungerGroup.add(plungerRod);
    const thumbPad = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.4 }))
    );
    thumbPad.position.y = 1.42;
    plungerGroup.add(thumbPad);

    // Up to 3 Stacked Brass Pressure Weights (for 2, 3, 4 atm!)
    const weightMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.32, metalness: 0.65 })
    );
    const pressureWeights: THREE.Mesh[] = [];
    for (let w = 0; w < 3; w++) {
      const wm = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.16, 16)),
        weightMat
      );
      wm.position.y = 1.56 + w * 0.17;
      plungerGroup.add(wm);
      pressureWeights.push(wm);
    }
    plungerGroup.position.y = 1.95;
    syrGroup.add(plungerGroup);

    // 14 Bouncing Gas Molecules inside Syringe Chamber
    const molMat = trackMat(new THREE.MeshBasicMaterial({ color: "#38bdf8" }));
    const molGeo = trackGeo(new THREE.SphereGeometry(0.052, 8, 8));
    const molecules: Array<{ mesh: THREE.Mesh; phase: number; r: number }> = [];
    for (let m = 0; m < 14; m++) {
      const mesh = new THREE.Mesh(molGeo, molMat);
      syrGroup.add(mesh);
      molecules.push({
        mesh,
        phase: m * 1.37,
        r: 0.08 + ((m % 4) / 4) * 0.26,
      });
    }
    scene.add(syrGroup);

    let gasFillFrac = 0.15; // 0..0.88 inside inverted collecting bottle
    let lastResetNonce = stateRef.current.resetNonce;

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

      if (st.resetNonce !== lastResetNonce) {
        lastResetNonce = st.resetNonce;
        gasFillFrac = 0.05;
      }

      // 1. Water-Displacement Gas Generation (O2 emerald-cyan vs CO2 pale amber-white)
      const isO2 = st.gasType === "oxygen";
      reagentMat.color.set(isO2 ? "#38bdf8" : "#fef08a");
      collectedGasMat.color.set(isO2 ? "#34d399" : "#fde68a");

      if (st.isGenerating && gasFillFrac < 0.85) {
        gasFillFrac = Math.min(0.85, gasFillFrac + dt * 0.14);
      }

      const waterRemaining = Math.max(0.12, 1 - gasFillFrac);
      bottleWater.scale.y = waterRemaining;
      bottleWater.position.y = 0.58 + (1.55 * waterRemaining) / 2;

      collectedGas.scale.y = Math.max(0.02, gasFillFrac);
      collectedGas.position.y = 2.13 - (1.55 * gasFillFrac) / 2;

      bottleBubbles.forEach((b, idx) => {
        b.visible = st.isGenerating && gasFillFrac < 0.85;
        if (b.visible) {
          b.position.y += dt * (0.75 + (idx % 3) * 0.25);
          const waterTopY = 0.58 + 1.55 * waterRemaining;
          if (b.position.y > waterTopY) b.position.y = 0.58;
        }
      });
      flaskBubbles.forEach((b) => {
        b.visible = st.isGenerating;
        if (b.visible) {
          b.position.y += dt * 0.55;
          if (b.position.y > 0.52) b.position.y = 0.12;
        }
      });

      // 2. Sealed Syringe Piston Position (maps volumeMl 12..75mL -> y 0.62..2.22)
      const volFrac = Math.min(1, Math.max(0.12, st.volumeMl / 72));
      const pistonGoalY = 0.48 + volFrac * 1.72;
      plungerGroup.position.y +=
        (pistonGoalY - plungerGroup.position.y) * Math.min(1, dt * 8);

      // Show brass weights for pressureAtm = 2 (1wt), 3 (2wt), 4 (3wt)
      const wtCount = Math.max(0, Math.round(st.pressureAtm) - 1);
      pressureWeights.forEach((wm, idx) => {
        wm.visible = idx < wtCount;
      });

      // Bouncing Gas Particles confined cleanly below piston rubber seal!
      const thermalSpeed = 2.5 + (st.tempC / 50) * 4.5;
      molMat.color.set(st.tempC >= 35 ? "#fb923c" : "#38bdf8");
      const maxMolY = Math.max(0.52, plungerGroup.position.y - 0.14);
      molecules.forEach((mol) => {
        const ang = tNow * thermalSpeed * 0.6 + mol.phase;
        const yFrac = (Math.sin(tNow * thermalSpeed + mol.phase * 2) + 1) / 2;
        mol.mesh.position.set(
          Math.cos(ang) * mol.r,
          0.4 + yFrac * (maxMolY - 0.4),
          Math.sin(ang) * mol.r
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1422] sm:h-[410px]"
    />
  );
}
