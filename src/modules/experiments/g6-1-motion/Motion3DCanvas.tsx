"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface SplitMeasurement {
  distanceM: number; // 0.5, 1.0, 1.5, 2.0
  timeSec: number;
  segmentSpeedMs: number;
}

export interface MotionTelemetry {
  elapsedSec: number;
  distanceM: number;
  instantSpeedMs: number;
  splits: SplitMeasurement[];
  finished: boolean;
}

interface Motion3DCanvasProps {
  slopeAngleDeg: number; // 10..40
  cartMassG: number; // 100 | 200 | 300
  isRunning: boolean;
  runNonce: number;
  resetViewNonce: number;
  onTelemetry: (data: MotionTelemetry) => void;
}

function createGateBadgeTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 160, 64);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 154, 58);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 30px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 80, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Motion3DCanvas({
  slopeAngleDeg,
  cartMassG,
  isRunning,
  runNonce,
  resetViewNonce,
  onTelemetry,
}: Motion3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    slopeAngleDeg,
    cartMassG,
    isRunning,
    runNonce,
  });
  const telemetryCbRef = useRef(onTelemetry);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      slopeAngleDeg,
      cartMassG,
      isRunning,
      runNonce,
    };
    telemetryCbRef.current = onTelemetry;
  }, [slopeAngleDeg, cartMassG, isRunning, runNonce, onTelemetry]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1425");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    const defaultCamPos = new THREE.Vector3(0.4, 3.1, 7.6);
    const defaultTarget = new THREE.Vector3(0.2, 0.85, 0);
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
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Crisp workshop lighting
    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.95));
    const dirLight = new THREE.DirectionalLight("#ffffff", 1.2);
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

    // Physics Lab Floor
    const floor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.5, 0.2, 3.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.88 }))
    );
    floor.position.set(0.2, -0.1, 0);
    scene.add(floor);

    // Track geometry:
    // Hinge at x = -0.3, y = 0.14.
    // Ramp length = 3.2 scene units (= 1.0m real scale) extending left from hinge (-0.3).
    // Flat timing rail length = 3.2 scene units (= 1.0m real scale) extending right from hinge (-0.3 to +2.9).
    // Total measured distance = 2.0m (0.0m top of ramp -> 1.0m hinge -> 2.0m end bumper).
    const RAMP_LEN_UNITS = 3.2;
    const FLAT_LEN_UNITS = 3.2;
    const HINGE_X = -0.3;
    const RAIL_Y = 0.14;

    const railMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#cbd5e1",
        roughness: 0.38,
        metalness: 0.55,
      })
    );
    const railEdgeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        roughness: 0.4,
        metalness: 0.3,
      })
    );

    // Horizontal Flat Rail (from HINGE_X to HINGE_X + FLAT_LEN_UNITS)
    const flatRailGroup = new THREE.Group();
    const flatDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(FLAT_LEN_UNITS, 0.1, 0.72)),
      railMat
    );
    flatDeck.position.set(HINGE_X + FLAT_LEN_UNITS / 2, RAIL_Y - 0.05, 0);
    flatRailGroup.add(flatDeck);

    for (const zOff of [-0.36, 0.36]) {
      const curb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(FLAT_LEN_UNITS, 0.09, 0.05)),
        railEdgeMat
      );
      curb.position.set(HINGE_X + FLAT_LEN_UNITS / 2, RAIL_Y + 0.03, zOff);
      flatRailGroup.add(curb);
    }

    // End rubber bumper at x = HINGE_X + FLAT_LEN_UNITS
    const bumper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 0.42, 0.78)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.65 }))
    );
    bumper.position.set(HINGE_X + FLAT_LEN_UNITS + 0.08, RAIL_Y + 0.18, 0);
    flatRailGroup.add(bumper);
    scene.add(flatRailGroup);

    // Hinged Inclined Rail pivoted at (HINGE_X, RAIL_Y, 0)
    const rampPivot = new THREE.Group();
    rampPivot.position.set(HINGE_X, RAIL_Y, 0);

    const rampDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(RAMP_LEN_UNITS, 0.1, 0.72)),
      railMat
    );
    rampDeck.position.set(-RAMP_LEN_UNITS / 2, -0.05, 0);
    rampPivot.add(rampDeck);

    for (const zOff of [-0.36, 0.36]) {
      const curb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(RAMP_LEN_UNITS, 0.09, 0.05)),
        railEdgeMat
      );
      curb.position.set(-RAMP_LEN_UNITS / 2, 0.03, zOff);
      rampPivot.add(curb);
    }

    // Photogate #1 (0.5m) attached halfway down the ramp
    const makeGate = (label: string) => {
      const g = new THREE.Group();
      const pillarMat = trackMat(
        new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6, metalness: 0.35 })
      );
      const leftP = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.74, 0.08)), pillarMat);
      leftP.position.set(0, 0.37, -0.44);
      g.add(leftP);
      const rightP = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.74, 0.08)), pillarMat);
      rightP.position.set(0, 0.37, 0.44);
      g.add(rightP);
      const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.1, 0.96)), pillarMat);
      topBar.position.set(0, 0.76, 0);
      g.add(topBar);

      const ledMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: "#f59e0b",
          emissive: "#d97706",
          emissiveIntensity: 0.45,
        })
      );
      const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 12, 10)), ledMat);
      led.position.set(0, 0.87, 0);
      g.add(led);

      const tex = createGateBadgeTexture(label);
      disposableTexs.push(tex);
      const badge = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.55, 0.22)),
        trackMat(new THREE.MeshBasicMaterial({ map: tex }))
      );
      badge.position.set(0, 0.76, 0.52);
      g.add(badge);

      return { group: g, ledMat };
    };

    const gate05 = makeGate("0.5m");
    gate05.group.position.set(-RAMP_LEN_UNITS * 0.5, 0, 0);
    rampPivot.add(gate05.group);
    scene.add(rampPivot);

    // Photogates on horizontal section: 1.0m (at hinge), 1.5m, 2.0m
    const gate10 = makeGate("1.0m");
    gate10.group.position.set(HINGE_X, RAIL_Y, 0);
    scene.add(gate10.group);

    const gate15 = makeGate("1.5m");
    gate15.group.position.set(HINGE_X + FLAT_LEN_UNITS * 0.5, RAIL_Y, 0);
    scene.add(gate15.group);

    const gate20 = makeGate("2.0m");
    gate20.group.position.set(HINGE_X + FLAT_LEN_UNITS - 0.12, RAIL_Y, 0);
    scene.add(gate20.group);

    const gateLedMats = [gate05.ledMat, gate10.ledMat, gate15.ledMat, gate20.ledMat];

    // Adjustable Vertical Elevation Support Pillar under left end of ramp
    const supportPillar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 1, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.45, metalness: 0.5 }))
    );
    scene.add(supportPillar);

    // 3D Physics Experiment Cart with 4 rotating wheels + stacked brass weights
    const cartGroup = new THREE.Group();
    const chassis = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.18, 0.44)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#2563eb", roughness: 0.35, metalness: 0.25 }))
    );
    chassis.position.y = 0.19;
    cartGroup.add(chassis);

    // Front flag fin for photogate trigger
    const fin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.22, 0.04)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 }))
    );
    fin.position.set(0.28, 0.36, 0);
    cartGroup.add(fin);

    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16));
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.75 })
    );
    const hubMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.3, metalness: 0.5 })
    );
    const wheels: THREE.Group[] = [];
    const wheelOffsets: Array<[number, number]> = [
      [-0.22, -0.24],
      [0.22, -0.24],
      [-0.22, 0.24],
      [0.22, 0.24],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.11, wz);
      wg.add(new THREE.Mesh(wheelGeo, wheelMat));
      const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.03, 0.075)), hubMat);
      wg.add(spoke);
      cartGroup.add(wg);
      wheels.push(wg);
    }

    // 3 Stackable Brass Mass Weights (100g each)
    const weightMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.32, metalness: 0.65 })
    );
    const weights: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const wMesh = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.12, 0.13, 0.12, 16)),
        weightMat
      );
      wMesh.position.set(-0.06, 0.34 + i * 0.125, 0);
      cartGroup.add(wMesh);
      weights.push(wMesh);
    }
    scene.add(cartGroup);

    // Simulation physics variables
    let simDistM = 0; // 0..2.0m
    let simVelMs = 0;
    let simTimeSec = 0;
    let simFinished = false;
    let lastRunNonce = stateRef.current.runNonce;
    let passedGates = [false, false, false, false];
    let recordedSplits: SplitMeasurement[] = [];
    let lastReportTime = 0;

    const resetSimState = () => {
      simDistM = 0;
      simVelMs = 0;
      simTimeSec = 0;
      simFinished = false;
      passedGates = [false, false, false, false];
      recordedSplits = [];
      gateLedMats.forEach((m) => {
        m.color.set("#f59e0b");
        m.emissive.set("#d97706");
        m.emissiveIntensity = 0.45;
      });
    };

    const placeCartOnTrack = (distM: number, angleRad: number) => {
      if (distM <= 1.0) {
        // On inclined ramp: distM 0 -> top (-RAMP_LEN_UNITS), distM 1.0 -> hinge (0)
        const sUnits = (1.0 - distM) * RAMP_LEN_UNITS;
        const cx = HINGE_X - sUnits * Math.cos(angleRad);
        const cy = RAIL_Y + sUnits * Math.sin(angleRad);
        cartGroup.position.set(cx, cy, 0);
        cartGroup.rotation.z = -angleRad;
      } else {
        // On horizontal timing track: distM 1.0 -> 2.0
        const flatUnits = (distM - 1.0) * FLAT_LEN_UNITS;
        cartGroup.position.set(HINGE_X + flatUnits, RAIL_Y, 0);
        cartGroup.rotation.z = 0;
      }
      // Rotate wheels proportionally to distance
      const wheelAngle = -(distM * 3.2) / 0.11;
      wheels.forEach((w) => {
        w.rotation.z = wheelAngle;
      });
    };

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

      const dt = Math.min(clock.getDelta(), 0.04);
      const st = stateRef.current;

      if (st.runNonce !== lastRunNonce) {
        lastRunNonce = st.runNonce;
        resetSimState();
      }

      // Update ramp geometry for realistic classroom desk slope angle (5°..25°)
      const angleRad = (Math.min(Math.max(st.slopeAngleDeg, 5), 25) * Math.PI) / 180;
      rampPivot.rotation.z = -angleRad;

      // Update vertical elevation jack under left ramp tip
      const tipX = HINGE_X - RAMP_LEN_UNITS * 0.88 * Math.cos(angleRad);
      const tipY = RAIL_Y + RAMP_LEN_UNITS * 0.88 * Math.sin(angleRad);
      supportPillar.scale.set(1, Math.max(0.1, tipY), 1);
      supportPillar.position.set(tipX, tipY / 2, 0);

      // Update visible stacked brass mass blocks (100g -> 1, 200g -> 2, 300g -> 3)
      const count = st.cartMassG >= 300 ? 3 : st.cartMassG >= 200 ? 2 : 1;
      weights.forEach((w, idx) => {
        w.visible = idx < count;
      });

      // Step physics if running
      if (st.isRunning && !simFinished) {
        const g = 9.8;
        // Slight rolling resistance (mass has negligible effect per classroom cart track)
        const rollingMu = 0.04 + (count - 1) * 0.002;
        if (simDistM < 1.0) {
          const acc = Math.max(0.42, g * (Math.sin(angleRad) - rollingMu * Math.cos(angleRad)));
          simVelMs += acc * dt;
        } else {
          // Gentle horizontal deceleration
          simVelMs = Math.max(0.3, simVelMs * (1 - 0.06 * dt));
        }

        simTimeSec += dt;
        simDistM = Math.min(2.0, simDistM + simVelMs * dt);

        // Check 4 photogates (0.5m, 1.0m, 1.5m, 2.0m)
        const gateDistances = [0.5, 1.0, 1.5, 2.0];
        gateDistances.forEach((gd, idx) => {
          if (!passedGates[idx] && simDistM >= gd) {
            passedGates[idx] = true;
            gateLedMats[idx].color.set("#10b981");
            gateLedMats[idx].emissive.set("#059669");
            gateLedMats[idx].emissiveIntensity = 1.1;

            const prevTime = idx === 0 ? 0 : recordedSplits[idx - 1]?.timeSec ?? 0;
            const segDt = Math.max(0.02, simTimeSec - prevTime);
            recordedSplits = [
              ...recordedSplits,
              {
                distanceM: gd,
                timeSec: Number(simTimeSec.toFixed(2)),
                segmentSpeedMs: Number((0.5 / segDt).toFixed(2)),
              },
            ];
          }
        });

        if (simDistM >= 2.0) {
          simFinished = true;
          telemetryCbRef.current({
            elapsedSec: Number(simTimeSec.toFixed(2)),
            distanceM: 2.0,
            instantSpeedMs: Number(simVelMs.toFixed(2)),
            splits: recordedSplits,
            finished: true,
          });
        } else if (simTimeSec - lastReportTime >= 0.07) {
          lastReportTime = simTimeSec;
          telemetryCbRef.current({
            elapsedSec: Number(simTimeSec.toFixed(2)),
            distanceM: Number(simDistM.toFixed(2)),
            instantSpeedMs: Number(simVelMs.toFixed(2)),
            splits: recordedSplits,
            finished: false,
          });
        }
      } else if (!st.isRunning && simTimeSec === 0) {
        // Ready at start line
        simDistM = 0;
      }

      placeCartOnTrack(simDistM, angleRad);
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1425] sm:h-[410px]"
    />
  );
}
