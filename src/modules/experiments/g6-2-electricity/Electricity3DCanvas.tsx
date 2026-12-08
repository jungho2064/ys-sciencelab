"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type CircuitConnectionMode = "series" | "parallel";
export type CircuitLoadType = "bulb" | "motor" | "electromagnet";

interface Electricity3DCanvasProps {
  connectionMode: CircuitConnectionMode;
  batteryCount: number; // 1..4
  switchOn: boolean;
  loadType: CircuitLoadType;
  resetViewNonce: number;
}

export function Electricity3DCanvas({
  connectionMode,
  batteryCount,
  switchOn,
  loadType,
  resetViewNonce,
}: Electricity3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    connectionMode,
    batteryCount,
    switchOn,
    loadType,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { connectionMode, batteryCount, switchOn, loadType };
  }, [connectionMode, batteryCount, switchOn, loadType]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1220");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 4.4, 6.2);
    const defaultTarget = new THREE.Vector3(0, 0.45, 0);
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
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.85));
    const keyLight = new THREE.DirectionalLight("#ffffff", 1.1);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const bulbPointLight = new THREE.PointLight("#fef08a", 0, 8, 1.5);
    bulbPointLight.position.set(1.85, 1.45, -0.35);
    scene.add(bulbPointLight);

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

    // 3D Circuit Experiment Wooden/Bakelite Workbench Board
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 0.24, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.78 }))
    );
    board.position.set(0, -0.12, 0);
    scene.add(board);

    const boardFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.95, 0.16, 4.35)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    boardFrame.position.set(0, -0.17, 0);
    scene.add(boardFrame);

    // =========================================================================
    // BATTERY BANK (4 Dry Cells supporting both Series & Parallel geometry)
    // =========================================================================
    const makeBatteryMesh = () => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.74, 16)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#2563eb", roughness: 0.45 }))
      );
      body.rotation.z = Math.PI / 2;
      g.add(body);

      const goldBand = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.184, 0.184, 0.18, 16)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.35 }))
      );
      goldBand.rotation.z = Math.PI / 2;
      goldBand.position.x = 0.22;
      g.add(goldBand);

      const posCap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.35 }))
      );
      posCap.rotation.z = Math.PI / 2;
      posCap.position.x = 0.4;
      g.add(posCap);

      const negCap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.35 }))
      );
      negCap.rotation.z = Math.PI / 2;
      negCap.position.x = -0.38;
      g.add(negCap);

      return g;
    };

    const batteryMeshes: THREE.Group[] = [];
    for (let i = 0; i < 4; i++) {
      const bm = makeBatteryMesh();
      scene.add(bm);
      batteryMeshes.push(bm);
    }

    // Parallel Copper Busbars (only visible in Parallel mode)
    const busbarMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.35, metalness: 0.7 })
    );
    const parallelBusLeft = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.08, 0.08, 1.95)),
      busbarMat
    );
    parallelBusLeft.position.set(-2.22, 0.22, 0.3);
    scene.add(parallelBusLeft);

    const parallelBusRight = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.08, 0.08, 1.95)),
      busbarMat
    );
    parallelBusRight.position.set(-1.38, 0.22, 0.3);
    scene.add(parallelBusRight);

    // =========================================================================
    // HINGED 3D KNIFE SWITCH (Front Center x = -0.1, z = 1.45)
    // =========================================================================
    const switchGroup = new THREE.Group();
    switchGroup.position.set(0.1, 0, 1.45);

    const swBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.05, 0.14, 0.56)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.7 }))
    );
    swBase.position.y = 0.07;
    switchGroup.add(swBase);

    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.3, metalness: 0.75 })
    );
    const swPostL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.16)), brassMat);
    swPostL.position.set(-0.34, 0.22, 0);
    switchGroup.add(swPostL);

    const swPostR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.16)), brassMat);
    swPostR.position.set(0.34, 0.22, 0);
    switchGroup.add(swPostR);

    const swLeverPivot = new THREE.Group();
    swLeverPivot.position.set(-0.34, 0.28, 0);
    const swBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.06, 0.09)), brassMat);
    swBlade.position.set(0.36, 0, 0);
    swLeverPivot.add(swBlade);
    const swHandle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.5 }))
    );
    swHandle.rotation.z = Math.PI / 2;
    swHandle.position.set(0.76, 0.04, 0);
    swLeverPivot.add(swHandle);
    switchGroup.add(swLeverPivot);
    scene.add(switchGroup);

    // =========================================================================
    // CLOSED CIRCUIT WIRE PATH + ANIMATED CURRENT FLOW BEADS
    // =========================================================================
    const loopPts = [
      new THREE.Vector3(-2.65, 0.14, 1.45),
      new THREE.Vector3(2.45, 0.14, 1.45),
      new THREE.Vector3(2.45, 0.14, -1.35),
      new THREE.Vector3(-2.65, 0.14, -1.35),
      new THREE.Vector3(-2.65, 0.14, 1.45),
    ];

    const wireMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.45 })
    );
    for (let i = 0; i < loopPts.length - 1; i++) {
      const a = loopPts[i];
      const b = loopPts[i + 1];
      const len = a.distanceTo(b);
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const seg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, len, 10)), wireMat);
      seg.position.copy(mid);
      seg.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3().subVectors(b, a).normalize()
      );
      scene.add(seg);
    }

    // 16 Current Flow Electron Pulse Beads travelling around the loop
    const beadMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#38bdf8" })
    );
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.072, 10, 8));
    const currentBeads: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const bead = new THREE.Mesh(beadGeo, beadMat);
      scene.add(bead);
      currentBeads.push(bead);
    }

    const segLengths = [5.1, 2.8, 5.1, 2.8];
    const totalPerim = segLengths.reduce((acc, v) => acc + v, 0);
    const sampleLoopPoint = (t01: number, out: THREE.Vector3) => {
      let d = ((t01 % 1) + 1) % 1 * totalPerim;
      for (let i = 0; i < 4; i++) {
        if (d <= segLengths[i]) {
          out.lerpVectors(loopPts[i], loopPts[i + 1], d / segLengths[i]);
          return;
        }
        d -= segLengths[i];
      }
      out.copy(loopPts[0]);
    };

    // =========================================================================
    // 3 SWITCHABLE 3D LOADS at right station (x = 1.75, z = -0.3)
    // =========================================================================
    // LOAD 1: INCANDESCENT LIGHT BULB
    const bulbGroup = new THREE.Group();
    bulbGroup.position.set(1.75, 0, -0.3);

    const socketBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.45, 0.5, 0.22, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    socketBase.position.y = 0.11;
    bulbGroup.add(socketBase);

    const screwCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 16)),
      brassMat
    );
    screwCollar.position.y = 0.36;
    bulbGroup.add(screwCollar);

    const filamentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#78350f",
        emissive: "#facc15",
        emissiveIntensity: 0,
      })
    );
    const filament = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.14, 0.028, 8, 16, Math.PI)),
      filamentMat
    );
    filament.position.y = 0.85;
    bulbGroup.add(filament);

    const bulbGlassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fef9c3",
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const bulbGlobe = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.46, 20, 16)),
      bulbGlassMat
    );
    bulbGlobe.position.y = 0.96;
    bulbGroup.add(bulbGlobe);

    const bulbGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fde047",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const bulbGlow = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.74, 16, 12)),
      bulbGlowMat
    );
    bulbGlow.position.y = 0.96;
    bulbGroup.add(bulbGlow);
    scene.add(bulbGroup);

    // LOAD 2: DC ELECTRIC MOTOR + 3-BLADE PROPELLER
    const motorGroup = new THREE.Group();
    motorGroup.position.set(1.75, 0, -0.3);

    const motorMount = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.82, 0.22, 0.72)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    motorMount.position.y = 0.11;
    motorGroup.add(motorMount);

    const motorBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.4, metalness: 0.4 }))
    );
    motorBody.rotation.x = Math.PI / 2;
    motorBody.position.set(0, 0.56, -0.1);
    motorGroup.add(motorBody);

    const propellerPivot = new THREE.Group();
    propellerPivot.position.set(0, 0.56, 0.44);
    const propHub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 12)),
      brassMat
    );
    propHub.rotation.x = Math.PI / 2;
    propellerPivot.add(propHub);

    const bladeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 })
    );
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2;
      const bladeHolder = new THREE.Group();
      bladeHolder.rotation.z = ang;
      const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.56, 0.03)), bladeMat);
      blade.position.y = 0.32;
      blade.rotation.y = 0.25;
      bladeHolder.add(blade);
      propellerPivot.add(bladeHolder);
    }
    motorGroup.add(propellerPivot);
    scene.add(motorGroup);

    // LOAD 3: ELECTROMAGNET COIL + 24 STEEL PAPERCLIPS
    const magnetGroup = new THREE.Group();
    magnetGroup.position.set(1.75, 0, -0.3);

    // Stand arch holding iron nail electromagnet vertically over clip dish
    const standPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    standPole.position.set(-0.55, 0.92, 0);
    magnetGroup.add(standPole);

    const standArm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.66, 0.08, 0.12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    standArm.position.set(-0.22, 1.8, 0);
    magnetGroup.add(standArm);

    // Iron Core Bolt + Copper Wire Coil
    const ironNail = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.075, 1.15, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.35, metalness: 0.75 }))
    );
    ironNail.position.set(0.05, 1.25, 0);
    magnetGroup.add(ironNail);

    const coilWrap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.72, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#c2410c", roughness: 0.38, metalness: 0.55 }))
    );
    coilWrap.position.set(0.05, 1.32, 0);
    magnetGroup.add(coilWrap);

    // Paperclip Tray Dish
    const clipTray = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.62, 0.58, 0.1, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    clipTray.position.set(0.05, 0.05, 0);
    magnetGroup.add(clipTray);

    // 24 Steel Paperclips (rest in tray vs leap onto electromagnet tip!)
    const clipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.25, metalness: 0.85 })
    );
    const clipGeo = trackGeo(new THREE.TorusGeometry(0.065, 0.016, 6, 12));
    const clips: Array<{
      mesh: THREE.Mesh;
      restPos: THREE.Vector3;
      liftedPos: THREE.Vector3;
    }> = [];
    for (let c = 0; c < 24; c++) {
      const mesh = new THREE.Mesh(clipGeo, clipMat);
      const ang = (c / 24) * Math.PI * 2 * 3;
      const rad = 0.12 + (c % 4) * 0.11;
      const restPos = new THREE.Vector3(
        0.05 + Math.cos(ang) * rad,
        0.13 + (c % 2) * 0.025,
        Math.sin(ang) * rad
      );
      const tier = Math.floor(c / 6); // 0..3
      const subAng = ((c % 6) / 6) * Math.PI * 2 + tier * 0.4;
      const liftedPos = new THREE.Vector3(
        0.05 + Math.cos(subAng) * (0.09 + tier * 0.045),
        0.65 - tier * 0.11,
        Math.sin(subAng) * (0.09 + tier * 0.045)
      );
      mesh.position.copy(restPos);
      mesh.rotation.x = Math.PI / 2;
      magnetGroup.add(mesh);
      clips.push({ mesh, restPos, liftedPos });
    }
    scene.add(magnetGroup);

    let flowPhase = 0;
    const tmpVec = new THREE.Vector3();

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
      const n = Math.min(Math.max(st.batteryCount, 1), 3);
      const effectiveLevel = st.switchOn
        ? st.connectionMode === "series"
          ? n
          : 1
        : 0; // 0..3 (elementary safe 1..3 batteries)

      // Arrange 1..4 batteries physically in Series (inline chain) vs Parallel (stacked rows)
      const isParallel = st.connectionMode === "parallel";
      parallelBusLeft.visible = isParallel;
      parallelBusRight.visible = isParallel;

      batteryMeshes.forEach((bm, idx) => {
        bm.visible = idx < n;
        if (!bm.visible) return;
        if (isParallel) {
          const zStart = -((n - 1) * 0.52) / 2 + 0.25;
          bm.position.set(-1.8, 0.22, zStart + idx * 0.52);
        } else {
          const xStart = -2.28 + idx * 0.82;
          bm.position.set(xStart, 0.22, -0.55);
        }
      });

      // Animate knife switch blade closing (0 rad) vs opening (0.68 rad)
      const swTargetRot = st.switchOn ? 0 : 0.68;
      swLeverPivot.rotation.z += (swTargetRot - swLeverPivot.rotation.z) * Math.min(1, dt * 10);

      // Animate current flow pulse beads around loop
      if (effectiveLevel > 0) {
        flowPhase = (flowPhase + dt * (0.14 * effectiveLevel)) % 1;
        beadMat.color.set(effectiveLevel >= 3 ? "#fde047" : "#38bdf8");
      } else {
        beadMat.color.set("#475569");
      }
      currentBeads.forEach((bead, idx) => {
        sampleLoopPoint(flowPhase + idx / currentBeads.length, tmpVec);
        bead.position.copy(tmpVec);
        bead.visible = st.switchOn;
      });

      // Toggle active 3D load
      bulbGroup.visible = st.loadType === "bulb";
      motorGroup.visible = st.loadType === "motor";
      magnetGroup.visible = st.loadType === "electromagnet";

      // Update Load 1: Light Bulb brightness (scaled for safe 1..3 batteries)
      if (st.loadType === "bulb" && effectiveLevel > 0) {
        const bNorm = effectiveLevel / 3;
        filamentMat.emissiveIntensity = 0.5 + bNorm * 2.3;
        bulbGlowMat.opacity = 0.12 + bNorm * 0.4;
        bulbGlow.scale.setScalar(0.75 + bNorm * 0.5);
        bulbPointLight.intensity = 2.5 + bNorm * 9.5;
      } else {
        filamentMat.emissiveIntensity = 0;
        bulbGlowMat.opacity = 0;
        bulbPointLight.intensity = 0;
      }

      // Update Load 2: DC Motor Propeller angular velocity
      if (st.loadType === "motor" && effectiveLevel > 0) {
        propellerPivot.rotation.z -= dt * (4.5 * effectiveLevel);
      }

      // Update Load 3: Electromagnet lifting 5 * effectiveLevel clips (5, 10, 15)
      if (st.loadType === "electromagnet") {
        const targetLiftedCount = effectiveLevel * 5;
        clips.forEach((c, idx) => {
          const target = idx < targetLiftedCount ? c.liftedPos : c.restPos;
          c.mesh.position.lerp(target, Math.min(1, dt * 8));
        });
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1220] sm:h-[410px]"
    />
  );
}
