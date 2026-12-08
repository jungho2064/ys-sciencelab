"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type LandSceneMode = "stream-table" | "volcano" | "earthquake";
export type WaterFlowLevel = "low" | "normal" | "high";

interface LandChange3DCanvasProps {
  sceneMode: LandSceneMode;
  slopeAngleDeg: number; // 10..40
  waterFlow: WaterFlowLevel;
  isActive: boolean;
  actionNonce: number;
  resetViewNonce: number;
}

export function LandChange3DCanvas({
  sceneMode,
  slopeAngleDeg,
  waterFlow,
  isActive,
  actionNonce,
  resetViewNonce,
}: LandChange3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    sceneMode,
    slopeAngleDeg,
    waterFlow,
    isActive,
    actionNonce,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      sceneMode,
      slopeAngleDeg,
      waterFlow,
      isActive,
      actionNonce,
    };
  }, [sceneMode, slopeAngleDeg, waterFlow, isActive, actionNonce]);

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
    const defaultCamPos = new THREE.Vector3(0.5, 3.6, 6.4);
    const defaultTarget = new THREE.Vector3(0, 0.85, 0);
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
    keyLight.position.set(4, 7.5, 5);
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

    // Base Table
    const table = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.6, 0.22, 4.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    table.position.y = -0.11;
    scene.add(table);

    // =========================================================================
    // MODE 1: 3D STREAM TABLE (유수대 — 경사 모래 언덕 침식·운반·퇴적)
    // =========================================================================
    const streamGroup = new THREE.Group();
    scene.add(streamGroup);

    // Hinged Trough pivoted on right end (x = +1.8, y = 0.25)
    const troughPivot = new THREE.Group();
    troughPivot.position.set(1.85, 0.25, 0);

    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.7 })
    );
    const trayBottom = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 0.14, 2.35)),
      woodMat
    );
    trayBottom.position.set(-2.2, -0.07, 0);
    troughPivot.add(trayBottom);

    for (const tz of [-1.15, 1.15]) {
      const sideWall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.4, 0.42, 0.08)),
        woodMat
      );
      sideWall.position.set(-2.2, 0.18, tz);
      troughPivot.add(sideWall);
    }

    // Deformable Sand Hill Terrain Mesh (24x12 low-poly grid)
    const sandGeo = trackGeo(new THREE.PlaneGeometry(4.2, 2.15, 22, 12));
    sandGeo.rotateX(-Math.PI / 2);
    const basePositions = new Float32Array(sandGeo.attributes.position.array);
    const sandMesh = new THREE.Mesh(
      sandGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#d97706",
          roughness: 0.92,
          flatShading: true,
        })
      )
    );
    sandMesh.position.set(-2.2, 0.24, 0);
    troughPivot.add(sandMesh);

    // Water Spout Pipe at Top-Left of Stream Table
    const spout = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.4 }))
    );
    spout.rotation.z = Math.PI / 2;
    spout.position.set(-4.15, 0.48, 0);
    troughPivot.add(spout);

    // Flowing Water & Transported Sand Beads running down center channel
    const streamBeads: THREE.Mesh[] = [];
    const waterBeadMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.82 })
    );
    const sandBeadMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.8 })
    );
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.068, 8, 8));
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(beadGeo, i % 3 === 0 ? sandBeadMat : waterBeadMat);
      troughPivot.add(m);
      streamBeads.push(m);
    }
    streamGroup.add(troughPivot);

    // Adjustable Elevation Jack under Left End of Stream Table
    const liftJack = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 1, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    streamGroup.add(liftJack);

    // Lower Catch Basin for Delta Water
    const catchPool = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.5, 0.24, 2.35)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.35, transparent: true, opacity: 0.72 }))
    );
    catchPool.position.set(2.55, 0.14, 0);
    streamGroup.add(catchPool);

    // =========================================================================
    // MODE 2: 3D VOLCANO ERUPTION MODEL (화산 분출 모형)
    // =========================================================================
    const volcanoGroup = new THREE.Group();
    const volcCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(2.15, 2.1, 20, 1, true)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#57534e",
          roughness: 0.92,
          flatShading: true,
          side: THREE.DoubleSide,
        })
      )
    );
    volcCone.position.y = 1.05;
    volcanoGroup.add(volcCone);

    const craterLavaMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#f97316" })
    );
    const craterLava = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.48, 0.45, 14)),
      craterLavaMat
    );
    craterLava.position.y = 1.88;
    volcanoGroup.add(craterLava);

    // Erupting Lava Bombs & Rising Ash Plumes
    const lavaBombs: Array<{ mesh: THREE.Mesh; angle: number; speed: number; phase: number }> = [];
    const lavaMat = trackMat(new THREE.MeshBasicMaterial({ color: "#ef4444" }));
    const lavaGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(lavaGeo, lavaMat);
      volcanoGroup.add(m);
      lavaBombs.push({
        mesh: m,
        angle: (i / 18) * Math.PI * 2,
        speed: 0.75 + (i % 4) * 0.2,
        phase: i / 18,
      });
    }

    const ashPuffs: THREE.Mesh[] = [];
    const ashMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.95, transparent: true, opacity: 0.65 })
    );
    const ashGeo = trackGeo(new THREE.SphereGeometry(0.26, 10, 8));
    for (let a = 0; a < 10; a++) {
      const p = new THREE.Mesh(ashGeo, ashMat);
      volcanoGroup.add(p);
      ashPuffs.push(p);
    }
    scene.add(volcanoGroup);

    // =========================================================================
    // MODE 3: 3D EARTHQUAKE FAULT BLOCK MODEL (지진 단층 모형)
    // =========================================================================
    const quakeGroup = new THREE.Group();
    const leftPlate = new THREE.Group();
    const rightPlate = new THREE.Group();

    const crustMatL = trackMat(new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.88 }));
    const crustMatR = trackMat(new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.88 }));
    const grassMat = trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.85 }));

    const blockL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 1.1, 2.6)), crustMatL);
    blockL.position.set(-1.22, 0.55, 0);
    const grassL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.14, 2.6)), grassMat);
    grassL.position.set(-1.22, 1.16, 0);
    const houseL = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.65, 0.82, 0.65)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.55 }))
    );
    houseL.position.set(-1.2, 1.62, 0);
    leftPlate.add(blockL, grassL, houseL);

    const blockR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 1.1, 2.6)), crustMatR);
    blockR.position.set(1.22, 0.55, 0);
    const grassR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.14, 2.6)), grassMat);
    grassR.position.set(1.22, 1.16, 0);
    const houseR = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 1.15, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.5 }))
    );
    houseR.position.set(1.2, 1.78, 0.25);
    rightPlate.add(blockR, grassR, houseR);

    // Expanding Seismic Shockwave Rings at Fault Center
    const waveMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#f43f5e",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    const waveRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.35, 0.48, 24)), waveMat);
    waveRing.rotation.x = -Math.PI / 2;
    waveRing.position.set(0, 1.26, 0);

    quakeGroup.add(leftPlate, rightPlate, waveRing);
    scene.add(quakeGroup);

    // Terrain deformation progress (0..1)
    let erosionProgress = 0;
    let lastActionNonce = stateRef.current.actionNonce;
    let streamPhase = 0;

    const updateSandTerrain = (prog: number, slopeDeg: number, flow: WaterFlowLevel) => {
      const flowMult = flow === "high" ? 1.3 : flow === "low" ? 0.65 : 1.0;
      const depthScale = ((slopeDeg / 40) * 0.28 + 0.05) * flowMult * prog;
      const posAttr = sandGeo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePositions[i * 3]; // -2.1 (upper) .. +2.1 (lower)
        const bz = basePositions[i * 3 + 2]; // -1.07 .. +1.07
        const centerDist = Math.abs(bz);

        let yOffset = 0;
        if (bx < 0.7) {
          // Upper & Middle Valley: V-shaped erosion carving along center channel
          const valleyMask = Math.max(0, 1 - centerDist / (0.48 + (bx + 2.1) * 0.08));
          yOffset = -depthScale * valleyMask * (1.15 - (bx + 2.1) * 0.22);
        } else {
          // Lower Delta Zone: wide alluvial fan deposition mound!
          const deltaMask = Math.max(0, 1 - centerDist / 0.92);
          yOffset = depthScale * 0.78 * deltaMask * ((bx - 0.7) / 1.4);
        }
        posAttr.setY(i, yOffset);
      }
      posAttr.needsUpdate = true;
      sandGeo.computeVertexNormals();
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
      const tNow = clock.elapsedTime;
      const st = stateRef.current;

      if (st.actionNonce !== lastActionNonce) {
        lastActionNonce = st.actionNonce;
        erosionProgress = 0;
        updateSandTerrain(0, st.slopeAngleDeg, st.waterFlow);
      }

      streamGroup.visible = st.sceneMode === "stream-table";
      volcanoGroup.visible = st.sceneMode === "volcano";
      quakeGroup.visible = st.sceneMode === "earthquake";

      if (st.sceneMode === "stream-table") {
        const slopeRad = (Math.min(Math.max(st.slopeAngleDeg, 10), 40) * Math.PI) / 180;
        troughPivot.rotation.z = -slopeRad;

        const jackX = 1.85 - 3.9 * Math.cos(slopeRad);
        const jackH = 0.25 + 3.9 * Math.sin(slopeRad);
        liftJack.scale.set(1, Math.max(0.15, jackH), 1);
        liftJack.position.set(jackX, jackH / 2, 0);

        const speed =
          (st.waterFlow === "high" ? 0.95 : st.waterFlow === "low" ? 0.35 : 0.62) *
          (0.6 + st.slopeAngleDeg / 35);

        if (st.isActive) {
          streamPhase = (streamPhase + dt * speed) % 1;
          if (erosionProgress < 1) {
            erosionProgress = Math.min(1, erosionProgress + dt * 0.28);
            updateSandTerrain(erosionProgress, st.slopeAngleDeg, st.waterFlow);
          }
        }

        const activeCount =
          st.waterFlow === "high" ? 26 : st.waterFlow === "low" ? 12 : 18;
        streamBeads.forEach((b, idx) => {
          b.visible = st.isActive && idx < activeCount;
          if (!b.visible) return;
          const u = (streamPhase + idx / activeCount) % 1;
          const spread = u > 0.72 ? (u - 0.72) * 2.2 : 0.14;
          b.position.set(
            -4.1 + u * 4.2,
            0.3 - erosionProgress * 0.12,
            Math.sin(idx * 2.7) * spread
          );
        });
      } else if (st.sceneMode === "volcano") {
        lavaBombs.forEach((lb) => {
          lb.mesh.visible = st.isActive;
          if (!st.isActive) return;
          const u = (tNow * lb.speed + lb.phase) % 1;
          const rad = 0.22 + u * 1.95;
          const yArc = 2.05 + Math.sin(u * Math.PI) * 1.25 - u * 1.95;
          lb.mesh.position.set(Math.cos(lb.angle) * rad, Math.max(0.12, yArc), Math.sin(lb.angle) * rad);
        });
        ashPuffs.forEach((p, idx) => {
          p.visible = st.isActive;
          if (!st.isActive) return;
          const u = (tNow * 0.45 + idx / ashPuffs.length) % 1;
          p.position.set(Math.sin(tNow + idx) * (0.2 + u * 0.7), 2.1 + u * 1.75, Math.cos(idx * 2) * (0.2 + u * 0.7));
          p.scale.setScalar(0.55 + u * 1.45);
        });
      } else {
        // Earthquake tectonic fault slip & shaking buildings
        if (st.isActive) {
          const shake = Math.sin(tNow * 38) * 0.085;
          leftPlate.position.set(shake, 0, -0.32 + Math.cos(tNow * 24) * 0.04);
          rightPlate.position.set(-shake, 0.24, 0.32 - Math.cos(tNow * 24) * 0.04);
          const waveP = (tNow * 1.1) % 1;
          waveRing.scale.setScalar(0.5 + waveP * 4.5);
          waveMat.opacity = (1 - waveP) * 0.85;
        } else {
          leftPlate.position.set(0, 0, 0);
          rightPlate.position.set(0, 0, 0);
          waveMat.opacity = 0;
        }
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
