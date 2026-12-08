"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type IndicatorType = "cabbage" | "phenolphthalein" | "litmus";

export interface SolutionSpec {
  index: number; // 1..6
  name: string;
  shortLabel: string;
  category: "산성" | "염기성";
  /** 1~3: 붉은색 계열(산성), 4~6: 푸른·청록·초록색 계열(염기성) — 2022 개정 초등 기준 (pH·강염기 노란색 미사용) */
  colorStage: number;
  baseHex: string;
  cabbageHex: string;
  cabbageDesc: string;
  phenolHex: string;
  phenolDesc: string;
  litmusBlueAfter: string;
  litmusRedAfter: string;
  litmusDesc: string;
  isCarbonated?: boolean;
}

export const ACID_BASE_SOLUTIONS: SolutionSpec[] = [
  {
    index: 1,
    name: "레몬즙",
    shortLabel: "1.레몬즙",
    category: "산성",
    colorStage: 1,
    baseHex: "#fef9c3",
    cabbageHex: "#e11d48",
    cabbageDesc: "진한 붉은색 (1단계)",
    phenolHex: "#fef9c3",
    phenolDesc: "변화 없음 (원래 연한 노랑)",
    litmusBlueAfter: "#ef4444",
    litmusRedAfter: "#f43f5e",
    litmusDesc: "푸른 리트머스 → 붉게 변함",
  },
  {
    index: 2,
    name: "식초",
    shortLabel: "2.식초",
    category: "산성",
    colorStage: 2,
    baseHex: "#fef3c7",
    cabbageHex: "#f43f5e",
    cabbageDesc: "붉은 분홍색 (2단계)",
    phenolHex: "#fef3c7",
    phenolDesc: "변화 없음 (원래 연한 미색)",
    litmusBlueAfter: "#ef4444",
    litmusRedAfter: "#f43f5e",
    litmusDesc: "푸른 리트머스 → 붉게 변함",
  },
  {
    index: 3,
    name: "탄산수(사이다)",
    shortLabel: "3.탄산수",
    category: "산성",
    colorStage: 3,
    baseHex: "#e0f7fa",
    cabbageHex: "#c026d3",
    cabbageDesc: "자주·연분홍색 (3단계)",
    phenolHex: "#e0f7fa",
    phenolDesc: "변화 없음 (무색)",
    litmusBlueAfter: "#f43f5e",
    litmusRedAfter: "#f43f5e",
    litmusDesc: "푸른 리트머스 → 붉게 변함",
    isCarbonated: true,
  },
  {
    index: 4,
    name: "빨랫비누 물",
    shortLabel: "4.비눗물",
    category: "염기성",
    colorStage: 4,
    baseHex: "#eef2ff",
    cabbageHex: "#2563eb",
    cabbageDesc: "푸른색 (4단계)",
    phenolHex: "#f472b6",
    phenolDesc: "연한 붉은(분홍)색으로 변함",
    litmusBlueAfter: "#2563eb",
    litmusRedAfter: "#2563eb",
    litmusDesc: "붉은 리트머스 → 푸르게 변함",
  },
  {
    index: 5,
    name: "유리 세정제",
    shortLabel: "5.유리세정",
    category: "염기성",
    colorStage: 5,
    baseHex: "#e0f2fe",
    cabbageHex: "#0d9488",
    cabbageDesc: "청록색 (5단계)",
    phenolHex: "#ec4899",
    phenolDesc: "붉은색으로 변함",
    litmusBlueAfter: "#2563eb",
    litmusRedAfter: "#2563eb",
    litmusDesc: "붉은 리트머스 → 푸르게 변함",
  },
  {
    index: 6,
    name: "석회수",
    shortLabel: "6.석회수",
    category: "염기성",
    colorStage: 6,
    baseHex: "#f1f5f9",
    cabbageHex: "#16a34a",
    cabbageDesc: "초록색 (6단계)",
    phenolHex: "#db2777",
    phenolDesc: "진한 붉은색으로 변함",
    litmusBlueAfter: "#2563eb",
    litmusRedAfter: "#2563eb",
    litmusDesc: "붉은 리트머스 → 푸르게 변함",
  },
];

export interface TubeReactionState {
  cabbage: boolean;
  phenolphthalein: boolean;
  litmus: boolean;
}

interface AcidBase3DCanvasProps {
  selectedTube: number; // 1..6
  indicator: IndicatorType;
  tubeStates: Record<number, TubeReactionState>;
  dropNonce: number;
  resetViewNonce: number;
}

function createLabelTexture(text: string, highlight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 84;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = highlight ? "#1e1b4b" : "#0f172a";
    ctx.fillRect(0, 0, 256, 84);
    ctx.strokeStyle = highlight ? "#a78bfa" : "#475569";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 78);
    ctx.fillStyle = highlight ? "#f5f3ff" : "#e2e8f0";
    ctx.font = "bold 32px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 44);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function AcidBase3DCanvas({
  selectedTube,
  indicator,
  tubeStates,
  dropNonce,
  resetViewNonce,
}: AcidBase3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    selectedTube,
    indicator,
    tubeStates,
    dropNonce,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      selectedTube,
      indicator,
      tubeStates,
      dropNonce,
    };
  }, [selectedTube, indicator, tubeStates, dropNonce]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1324");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(0, 3.3, 6.4);
    const defaultTarget = new THREE.Vector3(0, 1.05, 0.2);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(defaultTarget);
    controls.minDistance = 3.5;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Crisp low-glare laboratory lights
    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.9));
    const keyLight = new THREE.DirectionalLight("#fff8eb", 1.25);
    keyLight.position.set(4.5, 7.5, 5.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#93c5fd", 0.45);
    fillLight.position.set(-5.0, 4.0, -3.0);
    scene.add(fillLight);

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

    // Lab Bench Surface
    const benchMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#1e293b",
        roughness: 0.82,
        metalness: 0.08,
      })
    );
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 0.24, 4.8)), benchMat);
    bench.position.set(0, -0.12, 0.15);
    scene.add(bench);

    // Subtle back lab board
    const backWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 3.8, 0.12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#131e36",
          roughness: 0.9,
          metalness: 0.04,
        })
      )
    );
    backWall.position.set(0, 1.8, -1.6);
    scene.add(backWall);

    // Wooden 6-slot Test Tube Rack
    const rackWoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#9a6b43",
        roughness: 0.72,
        metalness: 0.05,
      })
    );
    const rackBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.1, 0.16, 0.95)),
      rackWoodMat
    );
    rackBase.position.set(0, 0.08, -0.35);
    scene.add(rackBase);

    const rackTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.1, 0.12, 0.85)),
      rackWoodMat
    );
    rackTop.position.set(0, 1.38, -0.35);
    scene.add(rackTop);

    const postGeo = trackGeo(new THREE.BoxGeometry(0.16, 1.32, 0.72));
    for (const px of [-2.94, 2.94]) {
      const post = new THREE.Mesh(postGeo, rackWoodMat);
      post.position.set(px, 0.74, -0.35);
      scene.add(post);
    }

    // 6 Test Tubes + Liquid Columns + Labels + Carbonation bubbles
    const tubeXPositions = [-2.25, -1.35, -0.45, 0.45, 1.35, 2.25];
    const tubeGlassGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 2.15, 20, 1, true));
    const tubeBottomGeo = trackGeo(
      new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
    );
    const tubeRimGeo = trackGeo(new THREE.TorusGeometry(0.245, 0.026, 10, 20));
    const tubeGlassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#cbd5e1",
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const tubeRimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#e2e8f0",
        roughness: 0.3,
        metalness: 0.15,
      })
    );

    const liquidGeo = trackGeo(new THREE.CylinderGeometry(0.205, 0.205, 1.28, 18));
    const liquidBottomGeo = trackGeo(
      new THREE.SphereGeometry(0.205, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
    );
    const meniscusGeo = trackGeo(new THREE.CircleGeometry(0.203, 18));

    const liquidMats: THREE.MeshStandardMaterial[] = [];
    const targetColors: THREE.Color[] = [];
    const highlightRings: THREE.Mesh[] = [];
    const labelMats: THREE.MeshBasicMaterial[] = [];
    const fizzBubbles: THREE.Mesh[] = [];

    const bubbleGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
    const bubbleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#f0f9ff",
        transparent: true,
        opacity: 0.78,
      })
    );

    ACID_BASE_SOLUTIONS.forEach((sol, idx) => {
      const tx = tubeXPositions[idx];
      const tubeGroup = new THREE.Group();
      tubeGroup.position.set(tx, 0.22, -0.35);

      // Glass tube shell
      const glassWall = new THREE.Mesh(tubeGlassGeo, tubeGlassMat);
      glassWall.position.y = 1.28;
      tubeGroup.add(glassWall);

      const glassCap = new THREE.Mesh(tubeBottomGeo, tubeGlassMat);
      glassCap.position.y = 0.21;
      tubeGroup.add(glassCap);

      const rim = new THREE.Mesh(tubeRimGeo, tubeRimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.35;
      tubeGroup.add(rim);

      // Liquid inside tube
      const lMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: sol.baseHex,
          roughness: 0.35,
          metalness: 0.04,
          transparent: true,
          opacity: 0.88,
        })
      );
      liquidMats.push(lMat);
      targetColors.push(new THREE.Color(sol.baseHex));

      const liqCyl = new THREE.Mesh(liquidGeo, lMat);
      liqCyl.position.y = 0.85;
      tubeGroup.add(liqCyl);

      const liqBot = new THREE.Mesh(liquidBottomGeo, lMat);
      liqBot.position.y = 0.21;
      tubeGroup.add(liqBot);

      const meniscus = new THREE.Mesh(meniscusGeo, lMat);
      meniscus.rotation.x = -Math.PI / 2;
      meniscus.position.y = 1.49;
      tubeGroup.add(meniscus);

      // Active selection halo ring on rack top
      const ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: "#a78bfa",
          transparent: true,
          opacity: idx === 0 ? 0.95 : 0.18,
        })
      );
      const ring = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.28, 0.35, 20)),
        ringMat
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 1.23, 0);
      tubeGroup.add(ring);
      highlightRings.push(ring);

      // Front Korean label plaque on rack base
      const tex = createLabelTexture(sol.shortLabel, idx === 0);
      disposableTexs.push(tex);
      const lblMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
      labelMats.push(lblMat);
      const lblMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.82, 0.27)), lblMat);
      lblMesh.position.set(0, 0.03, 0.49);
      tubeGroup.add(lblMesh);

      // Carbonation bubbles for 탄산수 (Tube #3)
      if (sol.isCarbonated) {
        for (let b = 0; b < 8; b++) {
          const bub = new THREE.Mesh(bubbleGeo, bubbleMat);
          bub.position.set(
            (Math.sin(b * 2.1) * 0.12),
            0.25 + (b / 8) * 1.15,
            Math.cos(b * 1.7) * 0.12
          );
          bub.userData = { speed: 0.45 + (b % 3) * 0.18, phase: b * 0.7 };
          tubeGroup.add(bub);
          fizzBubbles.push(bub);
        }
      }

      scene.add(tubeGroup);
    });

    // Movable 3D Dropper Pipette hovering above the tubes
    const dropperGroup = new THREE.Group();
    dropperGroup.position.set(tubeXPositions[0], 3.25, -0.35);

    const bulbMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.55 })
    );
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 16, 14)), bulbMat);
    bulb.scale.set(0.95, 1.45, 0.95);
    bulb.position.y = 0.52;
    dropperGroup.add(bulb);

    const stemGlass = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.025, 0.78, 14)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#e2e8f0",
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
        })
      )
    );
    stemGlass.position.y = 0.0;
    dropperGroup.add(stemGlass);

    const dropperFillMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7c3aed",
        roughness: 0.3,
        emissive: "#4c1d95",
        emissiveIntensity: 0.25,
      })
    );
    const dropperFill = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.048, 0.018, 0.52, 12)),
      dropperFillMat
    );
    dropperFill.position.y = -0.1;
    dropperGroup.add(dropperFill);
    scene.add(dropperGroup);

    // 3 Falling Droplets + Liquid Surface Ripple
    const dropMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7c3aed",
        roughness: 0.2,
        emissive: "#5b21b6",
        emissiveIntensity: 0.35,
      })
    );
    const droplets: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const d = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 10)), dropMat);
      d.scale.set(0.85, 1.3, 0.85);
      d.visible = false;
      scene.add(d);
      droplets.push(d);
    }

    const rippleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    const rippleMesh = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.05, 0.16, 20)), rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.set(tubeXPositions[0], 1.72, -0.35);
    scene.add(rippleMesh);

    // Front White Porcelain Spot Plate with Physical 3D Blue & Red Litmus Paper Strips
    const plateGroup = new THREE.Group();
    plateGroup.position.set(0, 0.05, 1.18);

    const plateMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.45, metalness: 0.05 })
    );
    const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.1, 1.05)), plateMat);
    plateGroup.add(plate);

    // Blue Litmus Strip (dry upper half + reactive dipped half)
    const blueStripBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.12, 0.025, 0.26)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#3b82f6", roughness: 0.85 }))
    );
    blueStripBase.position.set(-0.72, 0.068, -0.18);
    plateGroup.add(blueStripBase);

    const blueStripTipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#3b82f6", roughness: 0.8 })
    );
    const blueStripTip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.028, 0.27)),
      blueStripTipMat
    );
    blueStripTip.position.set(-0.44, 0.07, -0.18);
    plateGroup.add(blueStripTip);

    // Red Litmus Strip (dry upper half + reactive dipped half)
    const redStripBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.12, 0.025, 0.26)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f43f5e", roughness: 0.85 }))
    );
    redStripBase.position.set(0.72, 0.068, -0.18);
    plateGroup.add(redStripBase);

    const redStripTipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f43f5e", roughness: 0.8 })
    );
    const redStripTip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.028, 0.27)),
      redStripTipMat
    );
    redStripTip.position.set(0.44, 0.07, -0.18);
    plateGroup.add(redStripTip);

    // Litmus tray labels
    const blueLblTex = createLabelTexture("푸른 리트머스", false);
    const redLblTex = createLabelTexture("붉은 리트머스", false);
    disposableTexs.push(blueLblTex, redLblTex);
    const blueLbl = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.18, 0.28)),
      trackMat(new THREE.MeshBasicMaterial({ map: blueLblTex }))
    );
    blueLbl.rotation.x = -Math.PI / 2;
    blueLbl.position.set(-0.72, 0.056, 0.25);
    plateGroup.add(blueLbl);

    const redLbl = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.18, 0.28)),
      trackMat(new THREE.MeshBasicMaterial({ map: redLblTex }))
    );
    redLbl.rotation.x = -Math.PI / 2;
    redLbl.position.set(0.72, 0.056, 0.25);
    plateGroup.add(redLbl);

    scene.add(plateGroup);

    // Animation state
    let lastDropNonce = stateRef.current.dropNonce;
    let lastSelectedForLabel = stateRef.current.selectedTube;
    let dropAnimProgress = 1; // 0..1 while drops fall
    let activeDropX = tubeXPositions[0];
    let activeDropZ = -0.35;
    let isVisible = true;
    let isTabVisible = document.visibilityState !== "hidden";

    const updateLabelHighlight = (selected: number) => {
      ACID_BASE_SOLUTIONS.forEach((sol, idx) => {
        const oldMap = labelMats[idx].map;
        const newTex = createLabelTexture(sol.shortLabel, sol.index === selected);
        disposableTexs.push(newTex);
        labelMats[idx].map = newTex;
        labelMats[idx].needsUpdate = true;
        if (oldMap) oldMap.dispose();
        const rMat = highlightRings[idx].material as THREE.MeshBasicMaterial;
        rMat.opacity = sol.index === selected ? 0.95 : 0.15;
      });
    };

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

    const blueTargetColor = new THREE.Color("#3b82f6");
    const redTargetColor = new THREE.Color("#f43f5e");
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
      const selIdx = Math.min(Math.max(st.selectedTube - 1, 0), 5);
      const selSol = ACID_BASE_SOLUTIONS[selIdx];

      if (lastSelectedForLabel !== st.selectedTube) {
        lastSelectedForLabel = st.selectedTube;
        updateLabelHighlight(st.selectedTube);
      }

      // Trigger drop animation when dropNonce changes
      if (st.dropNonce !== lastDropNonce) {
        lastDropNonce = st.dropNonce;
        dropAnimProgress = 0;
        if (st.indicator === "litmus") {
          activeDropX = 0;
          activeDropZ = 1.0;
        } else {
          activeDropX = tubeXPositions[selIdx];
          activeDropZ = -0.35;
        }
      }

      // Dropper color reflects current indicator
      if (st.indicator === "cabbage") {
        dropperFillMat.color.set("#7c3aed");
        dropperFillMat.emissive.set("#4c1d95");
        dropMat.color.set("#8b5cf6");
        dropMat.emissive.set("#5b21b6");
      } else if (st.indicator === "phenolphthalein") {
        dropperFillMat.color.set("#f1f5f9");
        dropperFillMat.emissive.set("#334155");
        dropMat.color.set("#f8fafc");
        dropMat.emissive.set("#64748b");
      } else {
        dropperFillMat.color.set(selSol.baseHex);
        dropperFillMat.emissive.set("#1e293b");
        dropMat.color.set(selSol.baseHex);
        dropMat.emissive.set("#334155");
      }

      // Glide dropper smoothly to target position
      const goalX = st.indicator === "litmus" ? 0 : tubeXPositions[selIdx];
      const goalZ = st.indicator === "litmus" ? 1.0 : -0.35;
      const goalY = st.indicator === "litmus" ? 1.75 : 3.22;
      dropperGroup.position.x += (goalX - dropperGroup.position.x) * Math.min(1, dt * 8);
      dropperGroup.position.z += (goalZ - dropperGroup.position.z) * Math.min(1, dt * 8);
      dropperGroup.position.y += (goalY - dropperGroup.position.y) * Math.min(1, dt * 8);

      // Animate 3 falling droplets + bulb squeeze + ripple
      if (dropAnimProgress < 1) {
        dropAnimProgress = Math.min(1, dropAnimProgress + dt * 1.45);
        const squeeze = Math.sin(dropAnimProgress * Math.PI * 3) * 0.14;
        bulb.scale.set(0.95 - squeeze, 1.45 + squeeze * 0.6, 0.95 - squeeze);

        const startY = dropperGroup.position.y - 0.36;
        const endY = st.indicator === "litmus" ? 0.14 : 1.72;
        droplets.forEach((drop, i) => {
          const localP = dropAnimProgress * 1.5 - i * 0.25;
          if (localP > 0 && localP < 1) {
            drop.visible = true;
            const spreadX = st.indicator === "litmus" ? (i % 2 === 0 ? -0.44 : 0.44) : 0;
            drop.position.set(
              activeDropX + spreadX,
              startY + (endY - startY) * (localP * localP),
              activeDropZ
            );
          } else {
            drop.visible = false;
          }
        });

        // Ripple on liquid surface
        if (st.indicator !== "litmus" && dropAnimProgress > 0.35) {
          const rp = (dropAnimProgress - 0.35) / 0.65;
          rippleMesh.position.set(activeDropX, 1.72, -0.35);
          rippleMesh.scale.setScalar(0.5 + rp * 1.15);
          rippleMat.opacity = (1 - rp) * 0.65;
        } else {
          rippleMat.opacity = 0;
        }
      } else {
        bulb.scale.set(0.95, 1.45, 0.95);
        droplets.forEach((d) => {
          d.visible = false;
        });
        rippleMat.opacity = 0;
      }

      // Smoothly update liquid colors for all 6 tubes based on active indicator & tested state
      ACID_BASE_SOLUTIONS.forEach((sol, idx) => {
        const react = st.tubeStates[sol.index];
        let hex = sol.baseHex;
        if (st.indicator === "cabbage" && react?.cabbage) {
          hex = sol.cabbageHex;
        } else if (st.indicator === "phenolphthalein" && react?.phenolphthalein) {
          hex = sol.phenolHex;
        } else if (st.indicator === "litmus") {
          // Show cabbage/phenol tint lightly if already tested, else clean base
          if (react?.cabbage) hex = sol.cabbageHex;
          else if (react?.phenolphthalein) hex = sol.phenolHex;
        }
        targetColors[idx].set(hex);
        liquidMats[idx].color.lerp(targetColors[idx], Math.min(1, dt * 6));
      });

      // Update litmus strip reaction colors for currently selected tube
      const selReact = st.tubeStates[selSol.index];
      if (selReact?.litmus) {
        blueTargetColor.set(selSol.litmusBlueAfter);
        redTargetColor.set(selSol.litmusRedAfter);
      } else {
        blueTargetColor.set("#3b82f6");
        redTargetColor.set("#f43f5e");
      }
      blueStripTipMat.color.lerp(blueTargetColor, Math.min(1, dt * 7));
      redStripTipMat.color.lerp(redTargetColor, Math.min(1, dt * 7));

      // Gentle carbonated water fizz in tube #3
      fizzBubbles.forEach((bub) => {
        const sp = (bub.userData.speed as number) || 0.5;
        bub.position.y += dt * sp;
        if (bub.position.y > 1.46) {
          bub.position.y = 0.26;
        }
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1324] sm:h-[410px]"
    />
  );
}
