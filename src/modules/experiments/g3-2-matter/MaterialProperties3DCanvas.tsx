"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type MaterialIndex = 1 | 2 | 3 | 4 | 5; // 1:고무, 2:나무, 3:플라스틱, 4:유리, 5:금속
export type MaterialTestMode = "float-sink" | "scratch" | "bend";

export const MATERIAL_SPECS: Record<
  MaterialIndex,
  {
    name: string;
    color: string;
    metalness: number;
    roughness: number;
    transparent?: boolean;
    opacity?: number;
    floats: boolean;
    hardness: number; // 1..10
    bendDeg: number; // 0..35
    scratchDepth: string;
    usageTip: string;
  }
> = {
  1: {
    name: "고무",
    color: "#334155",
    metalness: 0.02,
    roughness: 0.92,
    floats: false,
    hardness: 2,
    bendDeg: 34,
    scratchDepth: "깊게 긁힘 (무름)",
    usageTip: "매우 잘 휘어지고 미끄러지지 않아 고무장갑·지우개·타이어에 쓰여요.",
  },
  2: {
    name: "나무",
    color: "#b45309",
    metalness: 0.04,
    roughness: 0.82,
    floats: true,
    hardness: 4,
    bendDeg: 3,
    scratchDepth: "약간 긁힘",
    usageTip: "물에 잘 뜨고 가벼우며 따뜻한 느낌이 있어 가구·연필·배에 쓰여요.",
  },
  3: {
    name: "플라스틱",
    color: "#0ea5e9",
    metalness: 0.08,
    roughness: 0.35,
    floats: true,
    hardness: 5,
    bendDeg: 15,
    scratchDepth: "얕게 긁힘",
    usageTip: "가볍고 물에 뜨며 여러 모양으로 만들기 쉬워 물통·장난감에 쓰여요.",
  },
  4: {
    name: "유리",
    color: "#bae6fd",
    metalness: 0.1,
    roughness: 0.15,
    transparent: true,
    opacity: 0.55,
    floats: false,
    hardness: 8,
    bendDeg: 0,
    scratchDepth: "거의 안 긁힘 (단단)",
    usageTip: "투명하고 단단하지만 충격을 받으면 깨지기 쉬워 창문·거울에 쓰여요.",
  },
  5: {
    name: "금속(철)",
    color: "#94a3b8",
    metalness: 0.85,
    roughness: 0.25,
    floats: false,
    hardness: 9,
    bendDeg: 0,
    scratchDepth: "전혀 안 긁힘 (매우 단단)",
    usageTip: "매우 단단하고 광택이 나며 튼튼해 냄비·가위·다리에 쓰여요.",
  },
};

interface MaterialProperties3DCanvasProps {
  materialIdx: MaterialIndex;
  testMode: MaterialTestMode;
  testNonce: number;
  resetViewNonce: number;
}

export function MaterialProperties3DCanvas({
  materialIdx,
  testMode,
  testNonce,
  resetViewNonce,
}: MaterialProperties3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ materialIdx, testMode, testNonce });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { materialIdx, testMode, testNonce };
  }, [materialIdx, testMode, testNonce]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0d1522");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 2.8, 5.8);
    const defaultTarget = new THREE.Vector3(0, 1.05, 0);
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
    controls.minDistance = 3.0;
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
      trackGeo(new THREE.BoxGeometry(7.8, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // Dynamic Shared Material for the Active Test Specimen
    const activeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: MATERIAL_SPECS[1].color,
        roughness: 0.5,
        metalness: 0.1,
      })
    );

    // =========================================================================
    // STATION 1: FLOAT / SINK WATER TANK (물수조 뜨고 가라앉기)
    // =========================================================================
    const floatGroup = new THREE.Group();
    const tankEdgesSrc = new THREE.BoxGeometry(3.4, 2.2, 2.0);
    const tankEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(tankEdgesSrc)),
      trackMat(new THREE.LineBasicMaterial({ color: "#64748b" }))
    );
    tankEdgesSrc.dispose();
    tankEdges.position.y = 1.1;
    floatGroup.add(tankEdges);

    const waterVol = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.32, 1.68, 1.92)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.22,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        })
      )
    );
    waterVol.position.y = 0.86;
    floatGroup.add(waterVol);

    const floatBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.52, 0.72)),
      activeMat
    );
    floatBlock.position.set(0, 1.65, 0);
    floatGroup.add(floatBlock);
    scene.add(floatGroup);

    // =========================================================================
    // STATION 2: HARDNESS SCRATCH TESTER (단단함 긁기 시험기)
    // =========================================================================
    const scratchGroup = new THREE.Group();
    const anvilBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.28, 1.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    anvilBase.position.y = 0.14;
    scratchGroup.add(anvilBase);

    const scratchBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.9, 0.65, 1.1)),
      activeMat
    );
    scratchBlock.position.y = 0.6;
    scratchGroup.add(scratchBlock);

    // Visible Scratch Groove Mark on top of block
    const grooveMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#0f172a", transparent: true, opacity: 0 })
    );
    const grooveLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.04, 0.09)), grooveMat);
    grooveLine.position.set(0, 0.935, 0);
    scratchGroup.add(grooveLine);

    // Steel Scratching Stylus Arm
    const stylusPivot = new THREE.Group();
    const stylusRod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.02, 1.05, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.25, metalness: 0.85 }))
    );
    stylusRod.position.y = 0.52;
    stylusPivot.add(stylusRod);
    stylusPivot.position.set(-0.65, 0.95, 0);
    scratchGroup.add(stylusPivot);
    scene.add(scratchGroup);

    // =========================================================================
    // STATION 3: FLEXIBILITY BEND TESTER (휘어짐 구부리기 시험기)
    // =========================================================================
    const bendGroup = new THREE.Group();
    const supportMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.55, metalness: 0.45 })
    );
    for (const sx of [-1.4, 1.4]) {
      const sup = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.95, 0.95)), supportMat);
      sup.position.set(sx, 0.48, 0);
      bendGroup.add(sup);
    }

    // Articulated 2-Half Bending Bar so it physically flexes into a V-arch under press!
    const leftHalfPivot = new THREE.Group();
    leftHalfPivot.position.set(-1.35, 1.02, 0);
    const leftBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.16, 0.62)), activeMat);
    leftBar.position.x = 0.68;
    leftHalfPivot.add(leftBar);

    const rightHalfPivot = new THREE.Group();
    rightHalfPivot.position.set(1.35, 1.02, 0);
    const rightBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.16, 0.62)), activeMat);
    rightBar.position.x = -0.68;
    rightHalfPivot.add(rightBar);
    bendGroup.add(leftHalfPivot, rightHalfPivot);

    // Center Descending Hydraulic Press Ram
    const pressRam = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 1.15, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.35, metalness: 0.5 }))
    );
    pressRam.position.set(0, 1.95, 0);
    bendGroup.add(pressRam);
    scene.add(bendGroup);

    let animP = 0; // 0..1 animation progress for test action
    let lastNonce = stateRef.current.testNonce;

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
      const spec = MATERIAL_SPECS[st.materialIdx];

      if (st.testNonce !== lastNonce) {
        lastNonce = st.testNonce;
        animP = 0;
      }
      animP = Math.min(1, animP + dt * 1.15);

      // Sync Active Material Appearance
      activeMat.color.set(spec.color);
      activeMat.roughness = spec.roughness;
      activeMat.metalness = spec.metalness;
      activeMat.transparent = Boolean(spec.transparent);
      activeMat.opacity = spec.opacity ?? 1;

      floatGroup.visible = st.testMode === "float-sink";
      scratchGroup.visible = st.testMode === "scratch";
      bendGroup.visible = st.testMode === "bend";

      if (st.testMode === "float-sink") {
        // Drop from top (y=2.3) -> float at surface (y=1.62) OR sink to bottom (y=0.32)
        const targetY = spec.floats
          ? 1.62 + Math.sin(tNow * 3) * 0.045
          : 0.32;
        const startY = 2.35;
        const ease = 1 - Math.pow(1 - animP, 3);
        floatBlock.position.y = startY + (targetY - startY) * ease;
      } else if (st.testMode === "scratch") {
        // Move stylus across top surface (-0.65 -> +0.65)
        stylusPivot.position.x = -0.65 + animP * 1.3;
        const grooveVis =
          spec.hardness <= 3 ? 0.9 : spec.hardness <= 5 ? 0.45 : 0.0;
        grooveMat.opacity = grooveVis * animP;
        grooveLine.scale.x = Math.max(0.05, animP);
      } else {
        // Bend bar based on bendDeg (0° rigid vs 34° deep rubber flex!)
        const bendRad = ((spec.bendDeg * Math.PI) / 180) * animP;
        leftHalfPivot.rotation.z = -bendRad;
        rightHalfPivot.rotation.z = bendRad;
        const drop = Math.sin(bendRad) * 1.35;
        pressRam.position.y = 1.68 - drop;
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d1522] sm:h-[410px]"
    />
  );
}
