"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type LifeCycleStage = 1 | 2 | 3 | 4; // 1:알/씨앗, 2:애벌레/싹트기, 3:번데기/잎줄기, 4:어른벌레/꽃열매

interface LifeCycleBox3DCanvasProps {
  stage: LifeCycleStage;
  tempC: number; // 5..35
  waterOn: boolean;
  sproutCm: number; // 0..8.5
  resetViewNonce: number;
}

export function LifeCycleBox3DCanvas({
  stage,
  tempC,
  waterOn,
  sproutCm,
  resetViewNonce,
}: LifeCycleBox3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ stage, tempC, waterOn, sproutCm });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { stage, tempC, waterOn, sproutCm };
  }, [stage, tempC, waterOn, sproutCm]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0e1718");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.1, 6.4);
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
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#ecfdf5", "#1e293b", 0.92));
    const sunLight = new THREE.DirectionalLight("#fef9c3", 1.15);
    sunLight.position.set(4, 7, 5);
    scene.add(sunLight);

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

    // =========================================================================
    // 3D GLASS BREEDING TERRARIUM BOX (사육 관찰 상자)
    // =========================================================================
    const boxBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.4, 0.24, 3.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 }))
    );
    boxBase.position.y = -0.12;
    scene.add(boxBase);

    const boxFrameSrc = new THREE.BoxGeometry(6.2, 2.75, 3.0);
    const boxFrame = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(boxFrameSrc)),
      trackMat(new THREE.LineBasicMaterial({ color: "#64748b" }))
    );
    boxFrameSrc.dispose();
    boxFrame.position.y = 1.375;
    scene.add(boxFrame);

    // Divider Strip between Left (배추흰나비) & Right (강낭콩)
    const divider = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.35, 2.9)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.7 }))
    );
    divider.position.set(0, 0.17, 0);
    scene.add(divider);

    // =========================================================================
    // LEFT CHAMBER (x = -1.55): CABBAGE WHITE BUTTERFLY (알 → 애벌레 → 번데기 → 어른벌레)
    // =========================================================================
    const bugChamber = new THREE.Group();
    bugChamber.position.set(-1.55, 0, 0);

    // Potted Cabbage Host Plant Leaf + Wooden Twig for Chrysalis
    const cabbagePot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.65, 0.55, 0.42, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.8 }))
    );
    cabbagePot.position.y = 0.21;
    bugChamber.add(cabbagePot);

    const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.65 }));
    for (let l = 0; l < 4; l++) {
      const ang = (l / 4) * Math.PI * 2 + 0.4;
      const cLeaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.55, 12, 10)), leafMat);
      cLeaf.scale.set(1.25, 0.14, 0.85);
      cLeaf.position.set(Math.cos(ang) * 0.42, 0.55, Math.sin(ang) * 0.42);
      cLeaf.rotation.z = -Math.cos(ang) * 0.22;
      bugChamber.add(cLeaf);
    }

    const twig = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.75, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.85 }))
    );
    twig.position.set(-0.65, 0.92, -0.35);
    twig.rotation.z = -0.25;
    bugChamber.add(twig);

    // Stage 1: Tiny Yellow Oval Eggs on Cabbage Leaf
    const eggsGroup = new THREE.Group();
    const eggMat = trackMat(new THREE.MeshStandardMaterial({ color: "#fde047", roughness: 0.4 }));
    for (let e = 0; e < 5; e++) {
      const egg = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), eggMat);
      egg.scale.set(0.75, 1.45, 0.75);
      egg.position.set(0.2 + (e - 2) * 0.16, 0.68, 0.25 + (e % 2) * 0.16);
      eggsGroup.add(egg);
    }
    bugChamber.add(eggsGroup);

    // Stage 2: Segmented Green Caterpillar (애벌레)
    const larvaGroup = new THREE.Group();
    const larvaMat = trackMat(new THREE.MeshStandardMaterial({ color: "#84cc16", roughness: 0.55 }));
    const larvaSegs: THREE.Mesh[] = [];
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(s === 5 ? 0.13 : 0.11, 10, 8)),
        larvaMat
      );
      seg.position.set(-0.35 + s * 0.16, 0.72, 0.28);
      larvaGroup.add(seg);
      larvaSegs.push(seg);
    }
    bugChamber.add(larvaGroup);

    // Stage 3: Hanging Pale-Green Chrysalis (번데기) attached to twig
    const pupaGroup = new THREE.Group();
    const pupa = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.14, 0.56, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#a7f3d0", roughness: 0.5 }))
    );
    pupa.rotation.z = Math.PI - 0.15;
    pupa.position.set(-0.46, 1.38, -0.32);
    pupaGroup.add(pupa);
    bugChamber.add(pupaGroup);

    // Stage 4: Flying 3D Cabbage White Butterfly (어른벌레)
    const butterflyGroup = new THREE.Group();
    const bBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.035, 0.48, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.6 }))
    );
    bBody.rotation.x = Math.PI / 2;
    butterflyGroup.add(bBody);

    const wingMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.45, side: THREE.DoubleSide })
    );
    const spotMat = trackMat(new THREE.MeshBasicMaterial({ color: "#0f172a" }));
    const bWingL = new THREE.Group();
    const bWingR = new THREE.Group();

    const makeWing = (side: -1 | 1) => {
      const g = new THREE.Group();
      const fore = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.32, 14)), wingMat);
      fore.rotation.x = -Math.PI / 2;
      fore.position.set(side * 0.32, 0, -0.06);
      const hind = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.24, 14)), wingMat);
      hind.rotation.x = -Math.PI / 2;
      hind.position.set(side * 0.24, 0, 0.2);
      const spot = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.06, 10)), spotMat);
      spot.rotation.x = -Math.PI / 2;
      spot.position.set(side * 0.36, 0.01, -0.06);
      g.add(fore, hind, spot);
      return g;
    };
    bWingL.add(makeWing(-1));
    bWingR.add(makeWing(1));
    butterflyGroup.add(bWingL, bWingR);
    butterflyGroup.position.set(0, 1.75, 0.1);
    bugChamber.add(butterflyGroup);
    scene.add(bugChamber);

    // =========================================================================
    // RIGHT CHAMBER (x = +1.55): KIDNEY BEAN PLANT (씨앗 → 싹트기 → 잎·줄기 → 꽃·열매)
    // =========================================================================
    const beanChamber = new THREE.Group();
    beanChamber.position.set(1.55, 0, 0);

    const cottonDish = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.95, 0.88, 0.32, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.5 }))
    );
    cottonDish.position.y = 0.16;
    beanChamber.add(cottonDish);

    const cottonPadMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#bae6fd", roughness: 0.9 })
    );
    const cottonPad = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 20)),
      cottonPadMat
    );
    cottonPad.position.y = 0.34;
    beanChamber.add(cottonPad);

    // Stage 1: Kidney Bean Seed (강낭콩 씨앗)
    const beanSeed = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.16, 12, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#9f1239", roughness: 0.45 }))
    );
    beanSeed.scale.set(1.35, 0.82, 0.78);
    beanSeed.position.set(0, 0.44, 0);
    beanChamber.add(beanSeed);

    // Stage 2..4: Growing Bean Plant Group (stem + cotyledons + leaves + flowers + bean pods)
    const beanPlantGroup = new THREE.Group();
    beanPlantGroup.position.set(0, 0.38, 0);

    const beanStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 1.0, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#4ade80", roughness: 0.6 }))
    );
    beanStem.position.y = 0.5;
    beanPlantGroup.add(beanStem);

    // Pair of Green Leaves at top of stem
    const beanLeavesGroup = new THREE.Group();
    for (const side of [-1, 1]) {
      const lf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 12, 10)), leafMat);
      lf.scale.set(1.2, 0.14, 0.8);
      lf.position.set(side * 0.34, 0, 0);
      lf.rotation.z = side * 0.25;
      beanLeavesGroup.add(lf);
    }
    beanPlantGroup.add(beanLeavesGroup);

    // Stage 4: White-Pink Blossoms & Hanging Green Bean Pods (꽃·열매)
    const flowerPodGroup = new THREE.Group();
    const blossomMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f9a8d4", roughness: 0.5 }));
    for (const [fx, fy, fz] of [
      [-0.22, 0.18, 0.15],
      [0.24, 0.22, -0.12],
    ]) {
      const fl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 10, 8)), blossomMat);
      fl.position.set(fx, fy, fz);
      flowerPodGroup.add(fl);
    }
    const podMat = trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.55 }));
    for (const px of [-0.26, 0.26]) {
      const pod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.04, 0.55, 10)), podMat);
      pod.position.set(px, -0.25, 0.12);
      pod.rotation.z = px < 0 ? 0.2 : -0.2;
      flowerPodGroup.add(pod);
    }
    beanPlantGroup.add(flowerPodGroup);
    beanChamber.add(beanPlantGroup);
    scene.add(beanChamber);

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

      clock.getDelta();
      const t = clock.elapsedTime;
      const st = stateRef.current;

      // 1. Left Chamber: Cabbage White Butterfly 4 Stages
      eggsGroup.visible = st.stage === 1;
      larvaGroup.visible = st.stage === 2;
      pupaGroup.visible = st.stage === 3;
      butterflyGroup.visible = st.stage === 4;

      if (st.stage === 2) {
        larvaSegs.forEach((seg, idx) => {
          seg.position.y = 0.72 + Math.abs(Math.sin(t * 4.5 - idx * 0.6)) * 0.07;
        });
      } else if (st.stage === 4) {
        butterflyGroup.position.set(
          Math.sin(t * 1.4) * 0.55,
          1.72 + Math.cos(t * 2.5) * 0.22,
          Math.cos(t * 1.1) * 0.35
        );
        const flap = Math.sin(t * 12) * 0.75;
        bWingL.rotation.z = flap;
        bWingR.rotation.z = -flap;
      }

      // 2. Right Chamber: Kidney Bean Growth causally gated by waterOn & tempC (sproutCm)
      cottonPadMat.color.set(st.waterOn ? "#bae6fd" : "#f1f5f9");
      const canGrow = st.waterOn && st.sproutCm > 0.2 && st.stage >= 2;
      beanPlantGroup.visible = canGrow;

      if (canGrow) {
        const stageFactor = st.stage === 2 ? 0.38 : st.stage === 3 ? 0.78 : 1.0;
        const stemH = Math.max(0.28, (st.sproutCm / 8.5) * 1.75 * stageFactor);
        beanStem.scale.y = stemH;
        beanStem.position.y = stemH / 2;
        beanLeavesGroup.position.y = stemH;
        beanLeavesGroup.scale.setScalar(st.stage === 2 ? 0.55 : 1.0);
        flowerPodGroup.visible = st.stage === 4 && st.sproutCm >= 4.0;
        flowerPodGroup.position.y = stemH;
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1718] sm:h-[410px]"
    />
  );
}
