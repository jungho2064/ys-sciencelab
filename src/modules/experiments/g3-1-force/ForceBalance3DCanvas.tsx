"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ForceBalance3DCanvasProps {
  springWeights: number; // 0..5 (20g each)
  leftWeight: number; // 1..4 (on seesaw left)
  leftDist: number; // 1..4
  rightWeight: number; // 1..4 (on seesaw right)
  rightDist: number; // 1..4
  resetViewNonce: number;
}

export function ForceBalance3DCanvas({
  springWeights,
  leftWeight,
  leftDist,
  rightWeight,
  rightDist,
  resetViewNonce,
}: ForceBalance3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    springWeights,
    leftWeight,
    leftDist,
    rightWeight,
    rightDist,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      springWeights,
      leftWeight,
      leftDist,
      rightWeight,
      rightDist,
    };
  }, [springWeights, leftWeight, leftDist, rightWeight, rightDist]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0e1422");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 2.95, 7.2);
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

    // Physics Lab Desk
    const desk = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    desk.position.y = -0.11;
    scene.add(desk);

    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.42, metalness: 0.6 })
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.32, metalness: 0.65 })
    );

    // =========================================================================
    // LEFT APPARATUS (x = -2.35): 3D SPRING SCALE WITH CALIBRATED RULER & HANGING WEIGHTS
    // =========================================================================
    const springStand = new THREE.Group();
    springStand.position.set(-2.35, 0, 0);

    const standBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.14, 1.3)), steelMat);
    standBase.position.y = 0.07;
    springStand.add(standBase);

    const standPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.06, 3.35, 10)), steelMat);
    standPole.position.set(-0.52, 1.72, 0);
    springStand.add(standPole);

    const topArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.09, 0.12)), steelMat);
    topArm.position.set(-0.12, 3.32, 0);
    springStand.add(topArm);

    // Calibrated Vertical cm Scale Board behind spring
    const rulerBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 2.65, 0.06)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.65 }))
    );
    rulerBoard.position.set(0.38, 1.85, -0.18);
    springStand.add(rulerBoard);

    for (let cm = 0; cm <= 10; cm += 2) {
      const tick = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 0.025, 0.07)),
        trackMat(new THREE.MeshBasicMaterial({ color: "#0f172a" }))
      );
      tick.position.set(0.32, 2.52 - cm * 0.14, -0.17);
      springStand.add(tick);
    }

    // Dynamic 3D Helical Coil Spring (built from 12 torus rings stretching smoothly!)
    const coilRings: THREE.Mesh[] = [];
    const coilGeo = trackGeo(new THREE.TorusGeometry(0.12, 0.024, 8, 16));
    const coilMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.3, metalness: 0.8 })
    );
    for (let r = 0; r < 12; r++) {
      const ring = new THREE.Mesh(coilGeo, coilMat);
      ring.rotation.x = Math.PI / 2 + 0.15;
      ring.position.set(0.18, 3.18 - r * 0.06, 0);
      springStand.add(ring);
      coilRings.push(ring);
    }

    // Red Pointer Needle & Hanging Brass Weights Stack (0..5 weights)
    const hookGroup = new THREE.Group();
    const pointerNeedle = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.055, 0.24, 6)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#ef4444" }))
    );
    pointerNeedle.rotation.z = -Math.PI / 2;
    pointerNeedle.position.set(0.16, 0, -0.08);
    hookGroup.add(pointerNeedle);

    const hangingWeights: THREE.Mesh[] = [];
    const wtGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.17, 0.18, 16));
    for (let w = 0; w < 5; w++) {
      const wm = new THREE.Mesh(wtGeo, brassMat);
      wm.position.set(0, -0.14 - w * 0.2, 0);
      hookGroup.add(wm);
      hangingWeights.push(wm);
    }
    hookGroup.position.set(0.18, 2.5, 0);
    springStand.add(hookGroup);
    scene.add(springStand);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.55): 3D SEESAW / BEAM BALANCE (수평 잡기)
    // =========================================================================
    const balanceGroup = new THREE.Group();
    balanceGroup.position.set(1.55, 0, 0);

    // Triangular Fulcrum Pedestal (받침점)
    const fulcrum = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.42, 1.05, 3)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.55 }))
    );
    fulcrum.position.y = 0.52;
    balanceGroup.add(fulcrum);

    // Green Balance Indicator Lamp at Base (glows emerald when torqueL === torqueR!)
    const levelLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#10b981",
        emissive: "#059669",
        emissiveIntensity: 0.8,
      })
    );
    const levelLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), levelLedMat);
    levelLed.position.set(0, 0.28, 0.34);
    balanceGroup.add(levelLed);

    // Tilting Seesaw Lever Beam pivoted at fulcrum apex (y = 1.05)
    const beamPivot = new THREE.Group();
    beamPivot.position.set(0, 1.05, 0);

    const plank = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.3, 0.12, 0.52)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.65 }))
    );
    beamPivot.add(plank);

    // Distance notch markers (-4..-1, +1..+4)
    for (let d = -4; d <= 4; d++) {
      if (d === 0) continue;
      const notch = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.04, 0.14, 0.54)),
        trackMat(new THREE.MeshBasicMaterial({ color: "#0f172a" }))
      );
      notch.position.set(d * 0.48, 0.01, 0);
      beamPivot.add(notch);
    }

    // Left & Right Sliding Weight Stacks on Beam
    const leftStack = new THREE.Group();
    const rightStack = new THREE.Group();
    const leftBlocks: THREE.Mesh[] = [];
    const rightBlocks: THREE.Mesh[] = [];
    const blockGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.2, 0.32));
    const leftBlockMat = trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.4 }));
    const rightBlockMat = trackMat(new THREE.MeshStandardMaterial({ color: "#fb7185", roughness: 0.4 }));

    for (let i = 0; i < 4; i++) {
      const lb = new THREE.Mesh(blockGeo, leftBlockMat);
      lb.position.y = 0.16 + i * 0.21;
      leftStack.add(lb);
      leftBlocks.push(lb);

      const rb = new THREE.Mesh(blockGeo, rightBlockMat);
      rb.position.y = 0.16 + i * 0.21;
      rightStack.add(rb);
      rightBlocks.push(rb);
    }
    beamPivot.add(leftStack, rightStack);
    balanceGroup.add(beamPivot);
    scene.add(balanceGroup);

    let currentSpringLen = 0.72;
    let currentBeamRot = 0;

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

      // 1. Stretch 3D Helical Spring proportionally to springWeights (0..5 -> 0..10 cm)
      const targetLen = 0.68 + st.springWeights * 0.28;
      currentSpringLen += (targetLen - currentSpringLen) * Math.min(1, dt * 8);
      const springTopY = 3.24;
      coilRings.forEach((ring, idx) => {
        const frac = idx / (coilRings.length - 1);
        ring.position.y = springTopY - frac * currentSpringLen;
      });
      hookGroup.position.y = springTopY - currentSpringLen - 0.05;
      hangingWeights.forEach((wm, idx) => {
        wm.visible = idx < st.springWeights;
      });

      // 2. Seesaw / Beam Balance Torque Physics: torque = (rightW*rightD) - (leftW*leftD)
      leftStack.position.x = -st.leftDist * 0.48;
      rightStack.position.x = st.rightDist * 0.48;
      leftBlocks.forEach((b, idx) => {
        b.visible = idx < st.leftWeight;
      });
      rightBlocks.forEach((b, idx) => {
        b.visible = idx < st.rightWeight;
      });

      const leftTorque = st.leftWeight * st.leftDist;
      const rightTorque = st.rightWeight * st.rightDist;
      const diff = rightTorque - leftTorque;
      const goalRot = Math.max(-0.34, Math.min(0.34, -diff * 0.055));
      currentBeamRot += (goalRot - currentBeamRot) * Math.min(1, dt * 7);
      beamPivot.rotation.z = currentBeamRot;

      if (diff === 0) {
        levelLedMat.color.set("#10b981");
        levelLedMat.emissive.set("#059669");
      } else {
        levelLedMat.color.set("#f59e0b");
        levelLedMat.emissive.set("#b45309");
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1422] sm:h-[410px]"
    />
  );
}
