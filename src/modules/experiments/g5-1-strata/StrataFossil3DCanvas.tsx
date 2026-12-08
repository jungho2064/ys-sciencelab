"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type GrainSelection = "all" | "10" | "5" | "1" | "0.1";
export type FossilStage = 0 | 1 | 2 | 3; // 0:퇴적 전, 1:생물 매몰, 2:지층 압축·화석화, 3:융기·침식 발견

export interface StrataTelemetry {
  elapsedSec: number;
  settledGravel10: boolean;
  settledGravel5: boolean;
  settledSand1: boolean;
  settledMud01: boolean;
}

interface StrataFossil3DCanvasProps {
  selectedGrain: GrainSelection;
  pourNonce: number;
  isPouring: boolean;
  fossilStage: FossilStage;
  resetViewNonce: number;
  onTelemetry: (t: StrataTelemetry) => void;
}

interface FallingGrain {
  mesh: THREE.Mesh;
  sizeMm: number;
  fallSpeed: number; // scene units/sec
  targetY: number;
  startY: number;
  startX: number;
  startZ: number;
  settled: boolean;
}

export function StrataFossil3DCanvas({
  selectedGrain,
  pourNonce,
  isPouring,
  fossilStage,
  resetViewNonce,
  onTelemetry,
}: StrataFossil3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ selectedGrain, pourNonce, isPouring, fossilStage });
  const telemetryCbRef = useRef(onTelemetry);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { selectedGrain, pourNonce, isPouring, fossilStage };
    telemetryCbRef.current = onTelemetry;
  }, [selectedGrain, pourNonce, isPouring, fossilStage, onTelemetry]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1522");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 2.55, 6.1);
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
    controls.minDistance = 3.2;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.9));
    const dirLight = new THREE.DirectionalLight("#fff7ed", 1.15);
    dirLight.position.set(4, 7, 5);
    scene.add(dirLight);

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

    // Geology Lab Desk
    const desk = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.8, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    desk.position.set(0, -0.11, 0);
    scene.add(desk);

    // Wide Rectangular Glass Sedimentary Aquarium Tank (3.4w x 2.7h x 1.6d)
    const TANK_W = 3.4;
    const TANK_H = 2.75;
    const TANK_D = 1.55;

    const tankBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(TANK_W + 0.16, 0.14, TANK_D + 0.16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    tankBase.position.y = 0.07;
    scene.add(tankBase);

    // Thin metal corner frame posts for crystal-clear aquarium readability
    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.4, metalness: 0.5 })
    );
    const postGeo = trackGeo(new THREE.BoxGeometry(0.055, TANK_H, 0.055));
    for (const px of [-TANK_W / 2, TANK_W / 2]) {
      for (const pz of [-TANK_D / 2, TANK_D / 2]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(px, 0.14 + TANK_H / 2, pz);
        scene.add(post);
      }
    }

    // Glare-free aquarium water volume
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#0ea5e9",
        roughness: 0.3,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const waterMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(TANK_W - 0.08, 2.38, TANK_D - 0.08)),
      waterMat
    );
    waterMesh.position.y = 0.14 + 1.19;
    scene.add(waterMesh);

    // Overhead Sediment Funnel Chute
    const hopper = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.55, 0.22, 0.45, 16, 1, true)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#94a3b8",
          roughness: 0.4,
          metalness: 0.5,
          side: THREE.DoubleSide,
        })
      )
    );
    hopper.position.set(0, 3.18, 0);
    scene.add(hopper);

    // =========================================================================
    // 4 ACCUMULATING STRATA BEDS AT BOTTOM OF AQUARIUM
    // =========================================================================
    const bedW = TANK_W - 0.14;
    const bedD = TANK_D - 0.14;
    const bedGeo = trackGeo(new THREE.BoxGeometry(bedW, 1, bedD));

    const layer10Bed = new THREE.Mesh(
      bedGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.92 }))
    );
    const layer5Bed = new THREE.Mesh(
      bedGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: "#78716c", roughness: 0.88 }))
    );
    const layer1Bed = new THREE.Mesh(
      bedGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.85 }))
    );
    const layer01Bed = new THREE.Mesh(
      bedGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.9 }))
    );
    [layer10Bed, layer5Bed, layer1Bed, layer01Bed].forEach((b) => {
      b.scale.y = 0.001;
      b.visible = false;
      scene.add(b);
    });

    // =========================================================================
    // 3D AMMONITE SHELL FOSSIL MODEL (Embedded in Sand/Mud Strata during Fossil Stages)
    // =========================================================================
    const fossilGroup = new THREE.Group();
    const fossilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f8fafc",
        roughness: 0.55,
        metalness: 0.1,
      })
    );
    // Spiral ammonite shell built from stepped torus rings
    for (let k = 0; k < 3; k++) {
      const r = 0.24 - k * 0.065;
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(r, 0.048 - k * 0.01, 10, 18)),
        fossilMat
      );
      ring.position.set(k * 0.03, 0, k * 0.012);
      fossilGroup.add(ring);
    }
    fossilGroup.position.set(0.35, 0.95, 0.42);
    fossilGroup.visible = false;
    scene.add(fossilGroup);

    // =========================================================================
    // FALLING SEDIMENT PARTICLES (4 distinct sizes & physical sinking speeds)
    // =========================================================================
    const grains: FallingGrain[] = [];
    const specs = [
      { sizeMm: 10, count: 14, r: 0.13, color: "#64748b", speed: 3.1, targetY: 0.25 },
      { sizeMm: 5, count: 18, r: 0.085, color: "#a8a29e", speed: 1.85, targetY: 0.52 },
      { sizeMm: 1, count: 24, r: 0.052, color: "#f59e0b", speed: 0.72, targetY: 0.78 },
      { sizeMm: 0.1, count: 28, r: 0.036, color: "#b45309", speed: 0.24, targetY: 1.02 },
    ];

    specs.forEach((sp) => {
      const geo = trackGeo(new THREE.DodecahedronGeometry(sp.r, 0));
      const mat = trackMat(
        new THREE.MeshStandardMaterial({ color: sp.color, roughness: 0.85 })
      );
      for (let i = 0; i < sp.count; i++) {
        const mesh = new THREE.Mesh(geo, mat);
        const sx = ((i % 7) - 3) * 0.44 + Math.sin(i * 1.9) * 0.12;
        const sz = (Math.floor(i / 7) % 3 - 1) * 0.36;
        const sy = 2.45 + (i % 4) * 0.12;
        mesh.position.set(sx, sy, sz);
        mesh.visible = false;
        scene.add(mesh);
        grains.push({
          mesh,
          sizeMm: sp.sizeMm,
          fallSpeed: sp.speed * (0.9 + (i % 3) * 0.1),
          targetY: sp.targetY + (i % 2) * 0.04,
          startY: sy,
          startX: sx,
          startZ: sz,
          settled: false,
        });
      }
    });

    let elapsedSec = 0;
    let lastPourNonce = stateRef.current.pourNonce;
    let lastReport = 0;
    const bedProgress = { g10: 0, g5: 0, s1: 0, m01: 0 };

    const resetPour = (sel: GrainSelection) => {
      elapsedSec = 0;
      lastReport = 0;
      bedProgress.g10 = 0;
      bedProgress.g5 = 0;
      bedProgress.s1 = 0;
      bedProgress.m01 = 0;
      grains.forEach((g) => {
        const active =
          sel === "all" || String(g.sizeMm) === sel;
        g.mesh.visible = active;
        g.mesh.position.set(g.startX, g.startY, g.startZ);
        g.settled = false;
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

      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      if (st.pourNonce !== lastPourNonce) {
        lastPourNonce = st.pourNonce;
        resetPour(st.selectedGrain);
      }

      if (st.isPouring) {
        elapsedSec += dt;
        let settled10 = 0,
          total10 = 0;
        let settled5 = 0,
          total5 = 0;
        let settled1 = 0,
          total1 = 0;
        let settled01 = 0,
          total01 = 0;

        grains.forEach((g) => {
          if (!g.mesh.visible) return;
          if (!g.settled) {
            g.mesh.position.y -= g.fallSpeed * dt;
            // Subtle water-drag drift for fine mud/sand
            if (g.sizeMm <= 1) {
              g.mesh.position.x += Math.sin(elapsedSec * 4 + g.startX) * dt * 0.14;
            }
            if (g.mesh.position.y <= g.targetY) {
              g.mesh.position.y = g.targetY;
              g.settled = true;
            }
          }
          if (g.sizeMm === 10) {
            total10++;
            if (g.settled) settled10++;
          } else if (g.sizeMm === 5) {
            total5++;
            if (g.settled) settled5++;
          } else if (g.sizeMm === 1) {
            total1++;
            if (g.settled) settled1++;
          } else {
            total01++;
            if (g.settled) settled01++;
          }
        });

        bedProgress.g10 = total10 > 0 ? settled10 / total10 : 0;
        bedProgress.g5 = total5 > 0 ? settled5 / total5 : 0;
        bedProgress.s1 = total1 > 0 ? settled1 / total1 : 0;
        bedProgress.m01 = total01 > 0 ? settled01 / total01 : 0;

        if (elapsedSec - lastReport >= 0.15) {
          lastReport = elapsedSec;
          telemetryCbRef.current({
            elapsedSec: Number(elapsedSec.toFixed(1)),
            settledGravel10: total10 > 0 && settled10 === total10,
            settledGravel5: total5 > 0 && settled5 === total5,
            settledSand1: total1 > 0 && settled1 === total1,
            settledMud01: total01 > 0 && settled01 === total01,
          });
        }
      }

      // Override full strata visibility during fossil stages (1..3)
      const fStage = st.fossilStage;
      const h10 = fStage >= 1 ? 0.3 : bedProgress.g10 * 0.3;
      const h5 = fStage >= 1 ? 0.28 : bedProgress.g5 * 0.28;
      const h1 = fStage >= 1 ? 0.3 : bedProgress.s1 * 0.3;
      const h01 =
        fStage === 3
          ? 0.12 // Eroded top layer exposing fossil!
          : fStage >= 2
            ? 0.34
            : bedProgress.m01 * 0.3;

      const compression = fStage >= 2 ? 0.86 : 1.0;
      const upliftY = fStage === 3 ? 0.38 : 0;

      let cursorY = 0.14 + upliftY;
      const placeLayer = (mesh: THREE.Mesh, h: number) => {
        const effH = h * compression;
        if (effH > 0.005) {
          mesh.visible = true;
          mesh.scale.y = effH;
          mesh.position.y = cursorY + effH / 2;
          cursorY += effH;
        } else {
          mesh.visible = false;
        }
      };

      placeLayer(layer10Bed, h10);
      placeLayer(layer5Bed, h5);
      placeLayer(layer1Bed, h1);
      placeLayer(layer01Bed, h01);

      // Water recedes during uplift & erosion stage (stage 3)
      waterMesh.visible = fStage < 3;
      waterMat.opacity = fStage === 2 ? 0.14 : 0.24;

      // Fossil visibility, burial & mineralization color transition
      if (fStage === 0) {
        fossilGroup.visible = false;
      } else {
        fossilGroup.visible = true;
        const fossilY = 0.14 + upliftY + (h10 + h5 + h1 * 0.85) * compression;
        fossilGroup.position.set(0.15, fossilY, fStage === 3 ? 0.78 : 0.56);
        fossilMat.color.set(
          fStage === 1 ? "#f8fafc" : fStage === 2 ? "#fcd34d" : "#f59e0b"
        );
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1522] sm:h-[410px]"
    />
  );
}
