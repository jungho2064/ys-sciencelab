"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type MicrobeSpecimen = "mold" | "spirogyra" | "paramecium";

interface Microscope3DCanvasProps {
  specimen: MicrobeSpecimen;
  magnification: number; // 40 | 100 | 200 | 400
  focusValue: number; // 0..100 (optimal focus = 60)
  resetViewNonce: number;
}

export function Microscope3DCanvas({
  specimen,
  magnification,
  focusValue,
  resetViewNonce,
}: Microscope3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ specimen, magnification, focusValue });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { specimen, magnification, focusValue };
  }, [specimen, magnification, focusValue]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#09131c");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 2.35, 6.4);
    const defaultTarget = new THREE.Vector3(0, 1.45, 0);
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
    controls.maxDistance = 11.0;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#0f172a", 0.92));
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

    // Biology Microscope Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.8, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // LEFT (x = -2.15): 3D LABORATORY STEREO/COMPOUND MICROSCOPE
    // =========================================================================
    const scopeGroup = new THREE.Group();
    scopeGroup.position.set(-2.15, 0, 0);

    const bodyWhiteMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.42, metalness: 0.15 })
    );
    const darkMetalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.45, metalness: 0.65 })
    );

    const scopeBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.24, 1.9)), bodyWhiteMat);
    scopeBase.position.y = 0.12;
    scopeGroup.add(scopeBase);

    // Bottom LED Illuminator Light Disk
    const illuminator = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }))
    );
    illuminator.position.set(0, 0.28, 0.25);
    scopeGroup.add(illuminator);

    // Curved Microscope Arm
    const armVert = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 2.25, 0.36)), bodyWhiteMat);
    armVert.position.set(0, 1.32, -0.58);
    scopeGroup.add(armVert);

    const armTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.34, 1.05)), bodyWhiteMat);
    armTop.position.set(0, 2.42, -0.15);
    scopeGroup.add(armTop);

    // Tilted Eyepiece Tube (접안렌즈)
    const eyepiece = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.15, 0.17, 0.85, 14)),
      darkMetalMat
    );
    eyepiece.position.set(0, 2.86, 0.08);
    eyepiece.rotation.x = 0.42;
    scopeGroup.add(eyepiece);

    // Focus Knobs (조동·미동 나사) rotating smoothly with focusValue
    const focusKnob = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.56, 16)),
      darkMetalMat
    );
    focusKnob.rotation.z = Math.PI / 2;
    focusKnob.position.set(0, 1.02, -0.52);
    scopeGroup.add(focusKnob);

    // Movable Specimen Stage (재물대) + Glass Slide (프레파라트) shifting vertically with focus!
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 1.15, 0.18);
    const stagePlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.09, 1.05)), darkMetalMat);
    stageGroup.add(stagePlate);
    const glassSlide = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.03, 0.3)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.65 }))
    );
    glassSlide.position.y = 0.06;
    stageGroup.add(glassSlide);
    scopeGroup.add(stageGroup);

    // Revolving Objective Nosepiece (회전판 + 4색 대물렌즈 ×40, ×100, ×200, ×400)
    const nosepiecePivot = new THREE.Group();
    nosepiecePivot.position.set(0, 2.18, 0.22);
    const turret = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.14, 16)), darkMetalMat);
    nosepiecePivot.add(turret);

    const objColors = ["#ef4444", "#facc15", "#38bdf8", "#a855f7"];
    const objLensHeights = [0.28, 0.36, 0.44, 0.54];
    objColors.forEach((hex, idx) => {
      const ang = (idx / 4) * Math.PI * 2;
      const lens = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.065, 0.055, objLensHeights[idx], 10)),
        trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35, metalness: 0.5 }))
      );
      lens.position.set(Math.sin(ang) * 0.18, -0.1 - objLensHeights[idx] / 2, Math.cos(ang) * 0.18);
      nosepiecePivot.add(lens);
    });
    scopeGroup.add(nosepiecePivot);
    scene.add(scopeGroup);

    // =========================================================================
    // RIGHT (x = +1.35, y = 1.65): LARGE CIRCULAR 3D EYEPIECE VIEWPORT SPECIMEN STAGE
    // =========================================================================
    const viewportGroup = new THREE.Group();
    viewportGroup.position.set(1.35, 1.65, 0);

    const outerBezel = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.52, 0.1, 12, 36)),
      darkMetalMat
    );
    viewportGroup.add(outerBezel);

    const backLitDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.48, 32)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#ecfeff" }))
    );
    backLitDisc.position.z = -0.25;
    viewportGroup.add(backLitDisc);

    // Focus-blur translucent frosted haze disc in front of specimen when out of focus!
    const blurOverlayMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#e2e8f0",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const blurOverlay = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.47, 28)),
      blurOverlayMat
    );
    blurOverlay.position.z = 0.52;
    viewportGroup.add(blurOverlay);

    // Specimen Root Container (scales cleanly with magnification ×40..×400)
    const specimenRoot = new THREE.Group();
    viewportGroup.add(specimenRoot);

    // --- SPECIMEN 1: MOLD (곰팡이: 균사 + 포자낭 + 포자) ---
    const moldGroup = new THREE.Group();
    const hyphaeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.6 })
    );
    const sporangiumMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5 })
    );
    const sporeMat = trackMat(new THREE.MeshBasicMaterial({ color: "#0f172a" }));

    const stalkPositions: Array<[number, number, number]> = [
      [-0.55, -0.45, 0.15],
      [0.0, -0.5, 0.0],
      [0.52, -0.4, -0.18],
      [-0.25, -0.35, 0.25],
      [0.28, -0.32, -0.22],
    ];
    stalkPositions.forEach(([sx, sy, tilt]) => {
      const stalk = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 0.92, 10)),
        hyphaeMat
      );
      stalk.position.set(sx, sy + 0.42, 0.05);
      stalk.rotation.z = tilt;
      moldGroup.add(stalk);

      const head = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.145, 14, 12)),
        sporangiumMat
      );
      head.position.set(sx - Math.sin(tilt) * 0.45, sy + 0.88, 0.05);
      moldGroup.add(head);

      // Tiny spores dispersing around sporangium
      for (let sp = 0; sp < 5; sp++) {
        const ang = (sp / 5) * Math.PI * 2;
        const dot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.025, 6, 6)), sporeMat);
        dot.position.set(
          head.position.x + Math.cos(ang) * 0.22,
          head.position.y + Math.sin(ang) * 0.22,
          0.1
        );
        moldGroup.add(dot);
      }
    });
    // Horizontal tangled hyphae mat at bottom
    const matBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8)),
      hyphaeMat
    );
    matBase.rotation.z = Math.PI / 2;
    matBase.position.set(0, -0.45, 0.04);
    moldGroup.add(matBase);
    specimenRoot.add(moldGroup);

    // --- SPECIMEN 2: SPIROGYRA (해캄: 원통형 세포마디 + 초록 나선형 엽록체) ---
    const spiroGroup = new THREE.Group();
    const cellWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#bbf7d0",
        roughness: 0.35,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    const chloroMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.45 })
    );
    const septumMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#166534", roughness: 0.6 })
    );

    for (const rowY of [-0.36, 0.32]) {
      const filament = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 1.85, 16)),
        cellWallMat
      );
      filament.rotation.z = Math.PI / 2;
      filament.position.set(0, rowY, 0.05);
      spiroGroup.add(filament);

      // Cell dividing walls (격벽)
      for (const sx of [-0.6, 0, 0.6]) {
        const wall = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.222, 0.222, 0.025, 16)),
          septumMat
        );
        wall.rotation.z = Math.PI / 2;
        wall.position.set(sx, rowY, 0.05);
        spiroGroup.add(wall);
      }

      // Helical Green Chloroplast Ribbon (나선형 엽록체)
      const helixPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 36; k++) {
        const t = k / 36;
        const x = -0.88 + t * 1.76;
        const ang = t * Math.PI * 8;
        helixPts.push(new THREE.Vector3(x, rowY + Math.sin(ang) * 0.14, 0.06 + Math.cos(ang) * 0.14));
      }
      const helixCurve = new THREE.CatmullRomCurve3(helixPts);
      const ribbon = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(helixCurve, 48, 0.036, 6, false)),
        chloroMat
      );
      spiroGroup.add(ribbon);
    }
    specimenRoot.add(spiroGroup);

    // --- SPECIMEN 3: PARAMECIUM (짚신벌레: 짚신 몸체 + 움직이는 섬모 + 수축포 + 핵) ---
    const paraGroup = new THREE.Group();
    const paraBody = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.45, 20, 14)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#a7f3d0",
          roughness: 0.35,
          transparent: true,
          opacity: 0.68,
        })
      )
    );
    paraBody.scale.set(1.65, 0.72, 0.55);
    paraGroup.add(paraBody);

    // Macronucleus (대핵)
    const nucleus = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 12, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#7c3aed", roughness: 0.5 }))
    );
    nucleus.scale.set(1.3, 0.9, 0.8);
    nucleus.position.set(0.05, 0.02, 0.12);
    paraGroup.add(nucleus);

    // Twin Pulsing Contractile Vacuoles (수축포 2개)
    const vacMat = trackMat(new THREE.MeshBasicMaterial({ color: "#0ea5e9" }));
    const vacL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 8)), vacMat);
    vacL.position.set(-0.42, 0.04, 0.14);
    const vacR = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 8)), vacMat);
    vacR.position.set(0.44, -0.04, 0.14);
    paraGroup.add(vacL, vacR);

    // Beating Cilia hairs around perimeter (섬모)
    const ciliaMat = trackMat(new THREE.MeshBasicMaterial({ color: "#0f766e" }));
    const ciliaGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 5));
    const ciliaList: THREE.Mesh[] = [];
    for (let c = 0; c < 24; c++) {
      const ang = (c / 24) * Math.PI * 2;
      const cil = new THREE.Mesh(ciliaGeo, ciliaMat);
      cil.position.set(Math.cos(ang) * 0.77, Math.sin(ang) * 0.35, 0.05);
      cil.rotation.z = ang - Math.PI / 2;
      paraGroup.add(cil);
      ciliaList.push(cil);
    }
    specimenRoot.add(paraGroup);

    scene.add(viewportGroup);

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

      // 1. Rotate microscope nosepiece turret based on elementary magnification (20, 40, 100, 400)
      const magIdx =
        st.magnification <= 20
          ? 0
          : st.magnification <= 40
            ? 1
            : st.magnification <= 100
              ? 2
              : 3;
      const targetTurretY = -(magIdx / 4) * Math.PI * 2;
      nosepiecePivot.rotation.y +=
        (targetTurretY - nosepiecePivot.rotation.y) * Math.min(1, dt * 7);

      // 2. Move physical microscope stage & focus knob based on focusValue (0..100)
      const stageGoalY = 0.88 + (st.focusValue / 100) * 0.56;
      stageGroup.position.y += (stageGoalY - stageGroup.position.y) * Math.min(1, dt * 8);
      focusKnob.rotation.x = (st.focusValue / 100) * Math.PI * 4;

      // 3. Scale 3D Specimen inside Eyepiece Viewport proportionally to magnification
      // Keep cleanly framed inside the circular eyepiece bezel
      const visualScale =
        st.magnification <= 20
          ? 0.36
          : st.magnification <= 40
            ? 0.56
            : st.magnification <= 100
              ? 0.86
              : 1.18;
      const curScale = specimenRoot.scale.x + (visualScale - specimenRoot.scale.x) * Math.min(1, dt * 8);
      specimenRoot.scale.setScalar(curScale);

      // 4. Focus Sharpness Overlay (optimal focus = 60; farther away -> frosted blur haze!)
      const focusErr = Math.min(1, Math.abs(st.focusValue - 60) / 45);
      blurOverlayMat.opacity = focusErr * 0.82;

      // 5. Show Active Microorganism & Live Biological Motion
      moldGroup.visible = st.specimen === "mold";
      spiroGroup.visible = st.specimen === "spirogyra";
      paraGroup.visible = st.specimen === "paramecium";

      if (st.specimen === "paramecium") {
        // Gentle swimming oscillation & pulsing contractile vacuoles + beating cilia
        paraGroup.position.set(
          Math.sin(tNow * 1.1) * 0.16,
          Math.cos(tNow * 0.85) * 0.12,
          0.08
        );
        paraGroup.rotation.z = Math.sin(tNow * 0.9) * 0.18;
        const vacPulse = 0.7 + ((Math.sin(tNow * 3.2) + 1) / 2) * 0.65;
        vacL.scale.setScalar(vacPulse);
        vacR.scale.setScalar(1.35 - (vacPulse - 0.7));
        ciliaList.forEach((c, idx) => {
          c.scale.y = 0.8 + Math.sin(tNow * 16 + idx * 0.6) * 0.25;
        });
      } else if (st.specimen === "spirogyra") {
        spiroGroup.rotation.z = Math.sin(tNow * 0.4) * 0.05;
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#09131c] sm:h-[410px]"
    />
  );
}
