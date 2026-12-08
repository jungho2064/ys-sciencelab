"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type OrganFocus =
  | "all"
  | "circulatory"
  | "respiratory"
  | "digestive"
  | "excretory"
  | "musculoskeletal";

interface HumanBody3DCanvasProps {
  exerciseLevel: number; // 0..3
  breathDepth: number; // 1 (얕게) | 2 (보통) | 3 (깊게)
  organFocus: OrganFocus;
  resetViewNonce: number;
}

export function HumanBody3DCanvas({
  exerciseLevel,
  breathDepth,
  organFocus,
  resetViewNonce,
}: HumanBody3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ exerciseLevel, breathDepth, organFocus });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { exerciseLevel, breathDepth, organFocus };
  }, [exerciseLevel, breathDepth, organFocus]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1120");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 2.35, 5.4);
    const defaultTarget = new THREE.Vector3(0, 1.9, 0);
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
    controls.minDistance = 2.8;
    controls.maxDistance = 9.5;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.92));
    const keyLight = new THREE.DirectionalLight("#ffffff", 1.15);
    keyLight.position.set(3.5, 6.5, 5.5);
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

    // Medical Stand Pedestal
    const stand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.15, 1.3, 0.2, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.65 }))
    );
    stand.position.y = 0.1;
    scene.add(stand);

    // Translucent Human Body Silhouette Shell (Head + Torso + Pelvis)
    const shellMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#94a3b8",
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      })
    );
    const headShell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 18, 14)), shellMat);
    headShell.position.y = 3.45;
    scene.add(headShell);

    const torsoShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.64, 2.35, 20)),
      shellMat
    );
    torsoShell.scale.set(1.1, 1, 0.68);
    torsoShell.position.y = 1.85;
    scene.add(torsoShell);

    // =========================================================================
    // 1. MUSCULOSKELETAL SYSTEM (Spine, Ribcage, Flexing Arm Bone & Biceps)
    // =========================================================================
    const boneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f1f5f9",
        roughness: 0.55,
        transparent: true,
        opacity: 0.55,
      })
    );
    const spine = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 2.25, 10)), boneMat);
    spine.position.set(0, 1.85, -0.26);
    scene.add(spine);

    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.56 - r * 0.02, 0.025, 8, 22, Math.PI * 1.45)),
        boneMat
      );
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = -Math.PI * 0.225;
      rib.position.set(0, 2.68 - r * 0.16, -0.02);
      scene.add(rib);
    }

    // Flexing Right Arm (Humerus + Forearm Pivot + Contracting Biceps Muscle)
    const armUpper = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.06, 0.82, 10)),
      boneMat
    );
    armUpper.position.set(1.06, 2.38, 0);
    scene.add(armUpper);

    const bicepsMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#e11d48",
        roughness: 0.55,
        transparent: true,
        opacity: 0.85,
      })
    );
    const biceps = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), bicepsMat);
    biceps.scale.set(0.85, 1.85, 0.85);
    biceps.position.set(1.06, 2.38, 0.07);
    scene.add(biceps);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(1.06, 1.98, 0);
    const forearmBone = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.05, 0.72, 10)),
      boneMat
    );
    forearmBone.position.set(0, -0.36, 0);
    forearmPivot.add(forearmBone);
    scene.add(forearmPivot);

    // =========================================================================
    // 2. RESPIRATORY SYSTEM (Trachea + Left & Right Expanding 3D Lungs)
    // =========================================================================
    const trachea = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.65, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.5 }))
    );
    trachea.position.set(0, 2.95, 0.04);
    scene.add(trachea);

    const lungMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f472b6",
        roughness: 0.5,
        transparent: true,
        opacity: 0.78,
      })
    );
    const leftLung = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 14)), lungMat);
    leftLung.scale.set(0.85, 1.45, 0.72);
    leftLung.position.set(-0.34, 2.38, 0.02);
    scene.add(leftLung);

    const rightLung = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 14)), lungMat);
    rightLung.scale.set(0.85, 1.45, 0.72);
    rightLung.position.set(0.34, 2.38, 0.02);
    scene.add(rightLung);

    // =========================================================================
    // 3. CIRCULATORY SYSTEM (Beating 3D Heart + Arterial/Venous Loops + Blood Cells)
    // =========================================================================
    const heartMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#dc2626",
        emissive: "#991b1b",
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    );
    const heartMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.21, 16, 14)), heartMat);
    heartMesh.scale.set(0.95, 1.2, 0.9);
    heartMesh.position.set(0.06, 2.28, 0.16);
    scene.add(heartMesh);

    // Closed Systemic Circulation Path (Heart -> Head -> Body -> Heart)
    const arteryCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.06, 2.32, 0.18),
        new THREE.Vector3(0.18, 3.1, 0.12),
        new THREE.Vector3(0.65, 2.4, 0.12),
        new THREE.Vector3(0.45, 0.95, 0.12),
        new THREE.Vector3(-0.45, 0.95, 0.12),
        new THREE.Vector3(-0.62, 2.35, 0.12),
        new THREE.Vector3(-0.14, 3.05, 0.12),
      ],
      true
    );
    const vesselMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#ef4444",
        roughness: 0.4,
        transparent: true,
        opacity: 0.55,
      })
    );
    const vesselTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(arteryCurve, 44, 0.028, 8, true)),
      vesselMat
    );
    scene.add(vesselTube);

    // 14 Animated Red/Blue Blood Cells circulating along the vessel loop
    const redCellMat = trackMat(new THREE.MeshBasicMaterial({ color: "#ff3b3b" }));
    const blueCellMat = trackMat(new THREE.MeshBasicMaterial({ color: "#38bdf8" }));
    const cellGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8));
    const bloodCells: THREE.Mesh[] = [];
    for (let c = 0; c < 14; c++) {
      const cell = new THREE.Mesh(cellGeo, c < 7 ? redCellMat : blueCellMat);
      scene.add(cell);
      bloodCells.push(cell);
    }

    // =========================================================================
    // 4. DIGESTIVE SYSTEM (Stomach + Coiled Intestine)
    // =========================================================================
    const digestiveMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        roughness: 0.55,
        transparent: true,
        opacity: 0.85,
      })
    );
    const stomach = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 12)), digestiveMat);
    stomach.scale.set(1.2, 0.88, 0.72);
    stomach.position.set(0.16, 1.62, 0.1);
    scene.add(stomach);

    const intestine = new THREE.Mesh(
      trackGeo(new THREE.TorusKnotGeometry(0.24, 0.065, 32, 8, 2, 3)),
      digestiveMat
    );
    intestine.scale.set(1.2, 0.85, 0.55);
    intestine.position.set(0, 1.15, 0.1);
    scene.add(intestine);

    // =========================================================================
    // 5. EXCRETORY SYSTEM (Twin Kidneys + Bladder behind digestive tract)
    // =========================================================================
    const excretoryMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#a855f7",
        roughness: 0.48,
        transparent: true,
        opacity: 0.88,
      })
    );
    const leftKidney = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), excretoryMat);
    leftKidney.scale.set(0.75, 1.35, 0.65);
    leftKidney.position.set(-0.28, 1.52, -0.14);
    scene.add(leftKidney);

    const rightKidney = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), excretoryMat);
    rightKidney.scale.set(0.75, 1.35, 0.65);
    rightKidney.position.set(0.28, 1.52, -0.14);
    scene.add(rightKidney);

    const bladder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), excretoryMat);
    bladder.position.set(0, 0.78, -0.05);
    scene.add(bladder);

    let bloodPhase = 0;
    let heartPhase = 0;
    let breathPhase = 0;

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

      // Heartbeat frequency: 72, 94, 116, 138 BPM
      const bpm = 72 + st.exerciseLevel * 22;
      const beatsPerSec = bpm / 60;
      heartPhase = (heartPhase + dt * beatsPerSec * Math.PI * 2) % (Math.PI * 2);
      const systole = Math.pow(Math.max(0, Math.sin(heartPhase)), 4);
      const hScale = 1 + systole * 0.24;
      heartMesh.scale.set(0.95 * hScale, 1.2 * hScale, 0.9 * hScale);
      heartMat.emissiveIntensity = 0.35 + systole * 0.85;

      // Respiratory rate: 16..40 breaths/min + expansion depth
      const breathsPerMin = 16 + st.exerciseLevel * 8;
      breathPhase =
        (breathPhase + dt * (breathsPerMin / 60) * Math.PI * 2) % (Math.PI * 2);
      const inhale = (Math.sin(breathPhase) + 1) / 2; // 0..1
      const expand = 1 + inhale * (0.09 + st.breathDepth * 0.065);
      leftLung.scale.set(0.85 * expand, 1.45 * (1 + inhale * 0.07), 0.72 * expand);
      rightLung.scale.set(0.85 * expand, 1.45 * (1 + inhale * 0.07), 0.72 * expand);

      // Blood circulation speed scales directly with heart rate
      bloodPhase = (bloodPhase + dt * (0.14 + st.exerciseLevel * 0.09)) % 1;
      bloodCells.forEach((cell, idx) => {
        const u = (bloodPhase + idx / bloodCells.length) % 1;
        cell.position.copy(arteryCurve.getPointAt(u));
        // Red arterial oxygen-rich (0..0.5), Blue venous deoxygenated (0.5..1.0)
        cell.material = u < 0.5 ? redCellMat : blueCellMat;
      });

      // Arm muscle contraction during exercise (level 1..3)
      const flexAmt =
        st.exerciseLevel === 0
          ? 0.05
          : (Math.sin(clock.elapsedTime * (2.5 + st.exerciseLevel * 2.2)) + 1) * 0.55;
      forearmPivot.rotation.x = -flexAmt * 1.45;
      biceps.scale.set(0.85 + flexAmt * 0.35, 1.85 - flexAmt * 0.2, 0.85 + flexAmt * 0.35);

      // Organ highlight opacity filter
      const focus = st.organFocus;
      boneMat.opacity = focus === "all" || focus === "musculoskeletal" ? 0.65 : 0.14;
      bicepsMat.opacity = focus === "all" || focus === "musculoskeletal" ? 0.9 : 0.16;
      lungMat.opacity = focus === "all" || focus === "respiratory" ? 0.82 : 0.14;
      vesselMat.opacity = focus === "all" || focus === "circulatory" ? 0.65 : 0.14;
      digestiveMat.opacity = focus === "all" || focus === "digestive" ? 0.88 : 0.14;
      excretoryMat.opacity = focus === "all" || focus === "excretory" ? 0.92 : 0.14;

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1120] sm:h-[410px]"
    />
  );
}
