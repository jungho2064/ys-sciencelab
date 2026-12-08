"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type AnimalType = 1 | 2 | 3 | 4; // 1:개구리(땅·물가), 2:물고기(물), 3:잠자리(곤충·하늘), 4:매(새·하늘)

interface AnimalHabitat3DCanvasProps {
  selectedAnimal: AnimalType;
  isMoving: boolean;
  resetViewNonce: number;
}

export function AnimalHabitat3DCanvas({
  selectedAnimal,
  isMoving,
  resetViewNonce,
}: AnimalHabitat3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ selectedAnimal, isMoving });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { selectedAnimal, isMoving };
  }, [selectedAnimal, isMoving]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1a2a");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.3, 6.9);
    const defaultTarget = new THREE.Vector3(0, 1.3, 0);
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
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#bae6fd", "#14532d", 0.95));
    const sunLight = new THREE.DirectionalLight("#fef9c3", 1.2);
    sunLight.position.set(5, 8, 5);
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
    // 3-ZONE HABITAT DIORAMA: LAND (Left) + WATER POND (Right) + SKY CLOUDS (Top)
    // =========================================================================
    const landBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.1, 0.95, 3.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.88 }))
    );
    landBlock.position.set(-2.05, 0.48, 0);
    scene.add(landBlock);

    const waterTank = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.1, 0.88, 3.6)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        })
      )
    );
    waterTank.position.set(2.05, 0.44, 0);
    scene.add(waterTank);

    const waterFloor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.1, 0.14, 3.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0369a1", roughness: 0.85 }))
    );
    waterFloor.position.set(2.05, 0.07, 0);
    scene.add(waterFloor);

    // Floating Low-Poly Sky Clouds
    const cloudMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.95, transparent: true, opacity: 0.82 })
    );
    for (const [cx, cy, cz] of [
      [-2.1, 3.1, -1.2],
      [1.8, 3.25, -1.1],
    ]) {
      const c1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 10, 8)), cloudMat);
      c1.position.set(cx, cy, cz);
      const c2 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.34, 10, 8)), cloudMat);
      c2.position.set(cx + 0.42, cy - 0.06, cz);
      scene.add(c1, c2);
    }

    // =========================================================================
    // 1. FROG (개구리: 강한 뒷다리 + 물갈퀴) — Hops on Land/Pond Edge
    // =========================================================================
    const frogGroup = new THREE.Group();
    const frogGreen = trackMat(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.55 }));
    const webMat = trackMat(new THREE.MeshStandardMaterial({ color: "#86efac", roughness: 0.5 }));
    const frogBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 14, 12)), frogGreen);
    frogBody.scale.set(1.2, 0.78, 0.95);
    frogGroup.add(frogBody);

    for (const ez of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.085, 8, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#fef08a", roughness: 0.3 }))
      );
      eye.position.set(0.24, 0.22, ez);
      frogGroup.add(eye);
    }
    const frogLegsPivot = new THREE.Group();
    for (const lz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.11, 0.11)), frogGreen);
      leg.position.set(-0.26, -0.06, lz);
      const webFoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 6)), webMat);
      webFoot.position.set(-0.46, -0.1, lz);
      frogLegsPivot.add(leg, webFoot);
    }
    frogGroup.add(frogLegsPivot);
    frogGroup.position.set(-1.6, 1.15, 0.35);
    scene.add(frogGroup);

    // =========================================================================
    // 2. FISH (물고기: 유선형 몸 + 꼬리지느러미·가슴지느러미) — Swims inside Pond
    // =========================================================================
    const fishGroup = new THREE.Group();
    const fishOrange = trackMat(new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.35 }));
    const finMat = trackMat(new THREE.MeshStandardMaterial({ color: "#fde047", roughness: 0.45 }));
    const fishBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.34, 16, 12)), fishOrange);
    fishBody.scale.set(1.65, 0.82, 0.55);
    fishGroup.add(fishBody);

    const tailFinPivot = new THREE.Group();
    tailFinPivot.position.set(-0.52, 0, 0);
    const tailFin = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 0.42, 4)), finMat);
    tailFin.rotation.z = -Math.PI / 2;
    tailFin.scale.set(1, 1, 0.25);
    tailFin.position.x = -0.18;
    tailFinPivot.add(tailFin);
    fishGroup.add(tailFinPivot);

    const dorsalFin = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.28, 4)), finMat);
    dorsalFin.scale.set(1.4, 1, 0.25);
    dorsalFin.position.set(0, 0.32, 0);
    fishGroup.add(dorsalFin);
    fishGroup.position.set(2.0, 0.52, 0.2);
    scene.add(fishGroup);

    // =========================================================================
    // 3. DRAGONFLY (잠자리·곤충: 머리·가슴·배 + 투명 4개 날개) — Hovers & Flaps Fast
    // =========================================================================
    const insectGroup = new THREE.Group();
    const insectMat = trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.4 }));
    const abdomen = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.04, 1.05, 10)), insectMat);
    abdomen.rotation.z = Math.PI / 2;
    abdomen.position.x = -0.3;
    const thorax = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), insectMat);
    thorax.position.x = 0.24;
    const head = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.12, 10, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.35 }))
    );
    head.position.x = 0.42;
    insectGroup.add(abdomen, thorax, head);

    const bugWingMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    const bugWingsL = new THREE.Group();
    const bugWingsR = new THREE.Group();
    for (const wx of [0.16, 0.3]) {
      const wl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.015, 0.68)), bugWingMat);
      wl.position.set(wx, 0.04, -0.36);
      bugWingsL.add(wl);
      const wr = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.015, 0.68)), bugWingMat);
      wr.position.set(wx, 0.04, 0.36);
      bugWingsR.add(wr);
    }
    insectGroup.add(bugWingsL, bugWingsR);
    insectGroup.position.set(0, 2.05, 0.3);
    scene.add(insectGroup);

    // =========================================================================
    // 4. HAWK / BIRD (매·새: 큰 깃털 날개 2개 + 꼬리깃) — Soars High in Sky
    // =========================================================================
    const birdGroup = new THREE.Group();
    const featherMat = trackMat(new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.65 }));
    const beakMat = trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 }));
    const birdBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 14, 12)), featherMat);
    birdBody.scale.set(1.6, 0.72, 0.78);
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.24, 6)), beakMat);
    beak.rotation.z = -Math.PI / 2;
    beak.position.x = 0.52;
    birdGroup.add(birdBody, beak);

    const birdWingL = new THREE.Group();
    const birdWingR = new THREE.Group();
    const wingGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.045, 1.15));
    const wlMesh = new THREE.Mesh(wingGeo, featherMat);
    wlMesh.position.set(0, 0, -0.62);
    birdWingL.add(wlMesh);
    const wrMesh = new THREE.Mesh(wingGeo, featherMat);
    wrMesh.position.set(0, 0, 0.62);
    birdWingR.add(wrMesh);
    birdGroup.add(birdWingL, birdWingR);
    birdGroup.position.set(0, 2.65, -0.2);
    scene.add(birdGroup);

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

      // Highlight selected animal prominently in center/foreground while keeping full habitat alive
      const move = st.isMoving ? 1 : 0;

      // Frog hops with kicking hind legs & webbed feet
      const hopCycle = Math.abs(Math.sin(t * 3.5)) * move;
      frogGroup.position.set(
        -2.2 + Math.sin(t * 0.9 * move) * 1.1,
        1.14 + hopCycle * 0.68,
        0.35
      );
      frogLegsPivot.rotation.z = hopCycle * 0.7;
      frogGroup.scale.setScalar(st.selectedAnimal === 1 ? 1.32 : 0.82);

      // Fish swims in figure-8 inside water tank wagging its tail fin
      fishGroup.position.set(
        2.0 + Math.cos(t * 1.6 * move) * 1.05,
        0.52 + Math.sin(t * 2.2 * move) * 0.12,
        Math.sin(t * 1.6 * move) * 0.95
      );
      fishGroup.rotation.y = -t * 1.6 * move - Math.PI / 2;
      tailFinPivot.rotation.y = Math.sin(t * 14 * move) * 0.45;
      fishGroup.scale.setScalar(st.selectedAnimal === 2 ? 1.32 : 0.82);

      // Dragonfly hovers & flaps 4 insect wings rapidly
      insectGroup.position.set(
        Math.sin(t * 1.8 * move) * 1.6,
        2.05 + Math.cos(t * 3.2 * move) * 0.22,
        Math.cos(t * 1.4 * move) * 0.8
      );
      const bugFlap = Math.sin(t * 34 * move) * 0.55;
      bugWingsL.rotation.x = bugFlap;
      bugWingsR.rotation.x = -bugFlap;
      insectGroup.scale.setScalar(st.selectedAnimal === 3 ? 1.38 : 0.82);

      // Hawk soars in wide high circle flapping broad wings
      const hawkAng = t * 1.2 * move;
      birdGroup.position.set(
        Math.cos(hawkAng) * 2.4,
        2.75 + Math.sin(t * 2.4 * move) * 0.22,
        Math.sin(hawkAng) * 1.25
      );
      birdGroup.rotation.y = -hawkAng - Math.PI / 2;
      const birdFlap = Math.sin(t * 7.5 * move) * 0.55;
      birdWingL.rotation.x = birdFlap;
      birdWingR.rotation.x = -birdFlap;
      birdGroup.scale.setScalar(st.selectedAnimal === 4 ? 1.35 : 0.82);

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1a2a] sm:h-[410px]"
    />
  );
}
