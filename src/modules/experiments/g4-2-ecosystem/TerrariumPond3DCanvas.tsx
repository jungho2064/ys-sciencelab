"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type WaterSupplyMode = "dry" | "normal" | "abundant";

interface TerrariumPond3DCanvasProps {
  sunlightHours: number; // 0..8
  waterSupply: WaterSupplyMode;
  tempC: number; // 5..35
  herbivoreLevel: number; // 1..3 (1차 소비자 개체 수)
  producerScore: number; // 1..10
  resetViewNonce: number;
}

export function TerrariumPond3DCanvas({
  sunlightHours,
  waterSupply,
  tempC,
  herbivoreLevel,
  producerScore,
  resetViewNonce,
}: TerrariumPond3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    sunlightHours,
    waterSupply,
    tempC,
    herbivoreLevel,
    producerScore,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      sunlightHours,
      waterSupply,
      tempC,
      herbivoreLevel,
      producerScore,
    };
  }, [sunlightHours, waterSupply, tempC, herbivoreLevel, producerScore]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1815");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 3.6, 6.4);
    const defaultTarget = new THREE.Vector3(0, 1.0, 0);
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
    controls.minDistance = 3.4;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    const hemiLight = new THREE.HemisphereLight("#d1fae5", "#14532d", 0.72);
    scene.add(hemiLight);
    const sunDir = new THREE.DirectionalLight("#fef9c3", 1.1);
    sunDir.position.set(-2.5, 7, 4);
    scene.add(sunDir);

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

    // Terrarium Tank Frame (5.6w x 3.2d x 2.6h)
    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 })
    );
    const tankBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 0.24, 3.4)), frameMat);
    tankBase.position.y = -0.12;
    scene.add(tankBase);

    const tankEdgesSrc = new THREE.BoxGeometry(5.6, 2.55, 3.2);
    const tankEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(tankEdgesSrc)),
      trackMat(new THREE.LineBasicMaterial({ color: "#64748b" }))
    );
    tankEdgesSrc.dispose();
    tankEdges.position.y = 1.275;
    scene.add(tankEdges);

    // Overhead Grow Sun Lamp Orb
    const sunLampMat = trackMat(new THREE.MeshBasicMaterial({ color: "#fde047" }));
    const sunLamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 14, 12)), sunLampMat);
    sunLamp.position.set(-1.3, 2.95, 0);
    scene.add(sunLamp);

    // =========================================================================
    // LEFT HALF (x = -1.4): TERRARIUM SOIL MEADOW (Producers + Decomposer Mushrooms + Rabbits)
    // =========================================================================
    const soilBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.85, 0.56, 3.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.92 }))
    );
    soilBlock.position.set(-1.35, 0.28, 0);
    scene.add(soilBlock);

    const meadowGrassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.85 })
    );
    const meadowTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.85, 0.08, 3.05)),
      meadowGrassMat
    );
    meadowTop.position.set(-1.35, 0.58, 0);
    scene.add(meadowTop);

    // Producers: 9 Growing Terrarium Plants / Trees (scale & color depend on producerScore!)
    const plantLeafMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.72 })
    );
    const stemMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#65a30d", roughness: 0.8 })
    );
    const producers: THREE.Group[] = [];
    const plantCoords: Array<[number, number]> = [
      [-2.35, -0.95],
      [-1.55, -0.85],
      [-0.75, -0.95],
      [-2.25, 0.05],
      [-1.35, 0.15],
      [-0.55, 0.0],
      [-2.2, 0.95],
      [-1.4, 0.88],
      [-0.65, 0.92],
    ];
    plantCoords.forEach(([px, pz], idx) => {
      const pg = new THREE.Group();
      pg.position.set(px, 0.62, pz);
      const stem = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 0.52, 8)),
        stemMat
      );
      stem.position.y = 0.26;
      pg.add(stem);
      const canopy = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.28 + (idx % 2) * 0.07, 0.62, 8)),
        plantLeafMat
      );
      canopy.position.y = 0.65;
      pg.add(canopy);
      scene.add(pg);
      producers.push(pg);
    });

    // Decomposers (분해자: 버섯 군락 on Fallen Log at front-left)
    const logMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 0.95, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#451a03", roughness: 0.9 }))
    );
    logMesh.rotation.z = Math.PI / 2;
    logMesh.position.set(-1.95, 0.68, 1.15);
    scene.add(logMesh);

    const mushCapMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.6 }));
    const mushStemMat = trackMat(new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.7 }));
    const decomposers: THREE.Group[] = [];
    for (let m = 0; m < 4; m++) {
      const mg = new THREE.Group();
      mg.position.set(-2.25 + m * 0.2, 0.76, 1.15);
      const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.035, 0.16, 8)), mushStemMat);
      st.position.y = 0.08;
      const cap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.09, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
        mushCapMat
      );
      cap.position.y = 0.16;
      mg.add(st, cap);
      scene.add(mg);
      decomposers.push(mg);
    }

    // =========================================================================
    // RIGHT HALF (x = +1.4): POND BASIN (Water + 1st Consumers Fish + 2nd Consumers Frogs)
    // =========================================================================
    const pondBed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.75, 0.18, 3.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.9 }))
    );
    pondBed.position.set(1.4, 0.09, 0);
    scene.add(pondBed);

    const pondWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#0ea5e9",
        roughness: 0.25,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    const pondWater = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.72, 0.68, 3.0)),
      pondWaterMat
    );
    pondWater.position.set(1.4, 0.5, 0);
    scene.add(pondWater);

    // 1st Consumers (1차 소비자: Swimming Pond Fish / Tadpoles — up to 6 visible)
    const fishMat = trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 }));
    const fishList: THREE.Group[] = [];
    for (let f = 0; f < 6; f++) {
      const fg = new THREE.Group();
      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), fishMat);
      body.scale.set(1.5, 0.85, 0.65);
      const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.15, 6)), fishMat);
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = -0.18;
      fg.add(body, tail);
      scene.add(fg);
      fishList.push(fg);
    }

    // 2nd Consumers (2차 소비자: Green Pond Frogs sitting on Lily Pads — up to 3 visible)
    const lilyMat = trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.7 }));
    const frogMat = trackMat(new THREE.MeshStandardMaterial({ color: "#84cc16", roughness: 0.5 }));
    const frogs: THREE.Group[] = [];
    const frogCoords: Array<[number, number]> = [
      [0.85, -0.75],
      [1.85, 0.15],
      [1.05, 0.88],
    ];
    frogCoords.forEach(([fx, fz]) => {
      const fg = new THREE.Group();
      fg.position.set(fx, 0.86, fz);
      const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 16)), lilyMat);
      fg.add(pad);
      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), frogMat);
      body.position.y = 0.14;
      fg.add(body);
      scene.add(fg);
      frogs.push(fg);
    });

    const healthyGreen = new THREE.Color("#16a34a");
    const wiltedYellow = new THREE.Color("#ca8a04");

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
      const tNow = clock.elapsedTime;
      const st = stateRef.current;

      // 1. Overhead Sun Lamp brightness scales with sunlightHours
      const lightFrac = st.sunlightHours / 8;
      sunDir.intensity = 0.25 + lightFrac * 1.15;
      sunLamp.scale.setScalar(0.55 + lightFrac * 0.65);

      // 2. Pond water level responds to waterSupply (dry / normal / abundant)
      const waterH =
        st.waterSupply === "dry" ? 0.22 : st.waterSupply === "abundant" ? 0.78 : 0.58;
      pondWater.scale.y = waterH / 0.68;
      pondWater.position.y = 0.18 + waterH / 2;

      // 3. Producer plants scale & shift from wilted yellow -> vibrant green with producerScore (1..10)
      const healthNorm = Math.min(1, Math.max(0.1, st.producerScore / 10));
      plantLeafMat.color.copy(wiltedYellow).lerp(healthyGreen, healthNorm);
      meadowGrassMat.color.copy(wiltedYellow).lerp(healthyGreen, healthNorm);
      producers.forEach((p, idx) => {
        const s = 0.35 + healthNorm * 0.85;
        p.scale.set(s, s * (0.9 + (idx % 3) * 0.12), s);
      });

      // 4. Decomposer mushrooms thrive with moisture & moderate temp
      const decompScale =
        st.waterSupply === "dry" ? 0.45 : st.tempC >= 15 && st.tempC <= 30 ? 1.15 : 0.75;
      decomposers.forEach((d) => d.scale.setScalar(decompScale));

      // 5. 1st Consumers (Swimming Fish) count scales with herbivoreLevel & water availability
      const fishCount =
        st.waterSupply === "dry" ? 1 : Math.min(6, st.herbivoreLevel * 2);
      fishList.forEach((fish, idx) => {
        fish.visible = idx < fishCount;
        if (!fish.visible) return;
        const ang = tNow * (0.8 + (idx % 3) * 0.25) + idx * 1.1;
        const rad = 0.42 + (idx % 2) * 0.45;
        fish.position.set(
          1.4 + Math.cos(ang) * rad,
          0.26 + Math.min(0.45, waterH * 0.55),
          Math.sin(ang) * rad * 1.15
        );
        fish.rotation.y = -ang - Math.PI / 2;
      });

      // 6. 2nd Consumers (Frogs) thrive when both producers and herbivores are balanced
      const frogCount =
        st.producerScore >= 7 && st.herbivoreLevel >= 2
          ? 3
          : st.producerScore >= 4
            ? 2
            : 1;
      frogs.forEach((fr, idx) => {
        fr.visible = idx < frogCount;
        fr.position.y = 0.2 + waterH + Math.abs(Math.sin(tNow * 2.2 + idx * 1.5)) * 0.05;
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1815] sm:h-[410px]"
    />
  );
}
