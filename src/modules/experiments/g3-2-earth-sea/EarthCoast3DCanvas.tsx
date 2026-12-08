"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type TideState = "high" | "low";

interface EarthCoast3DCanvasProps {
  tide: TideState;
  showAtmosphere: boolean;
  resetViewNonce: number;
}

function createEarthOceanTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // 71% vibrant blue ocean
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 512, 256);

    // 29% continents
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(330, 88, 86, 40, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(275, 148, 32, 44, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(122, 86, 40, 32, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(154, 168, 24, 42, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(422, 178, 25, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function EarthCoast3DCanvas({
  tide,
  showAtmosphere,
  resetViewNonce,
}: EarthCoast3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ tide, showAtmosphere });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { tide, showAtmosphere };
  }, [tide, showAtmosphere]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#071324");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.2, 7.2);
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
    controls.minDistance = 3.6;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#bae6fd", "#1e293b", 0.92));
    const sunDir = new THREE.DirectionalLight("#fff8dc", 1.2);
    sunDir.position.set(4, 7.5, 5);
    scene.add(sunDir);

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

    // =========================================================================
    // LEFT (x = -2.35): 3D EARTH GLOBE + TRANSLUCENT AIR LAYER (공기층)
    // =========================================================================
    const globeGroup = new THREE.Group();
    globeGroup.position.set(-2.35, 1.55, 0);

    const earthTex = createEarthOceanTexture();
    disposableTexs.push(earthTex);
    const earthSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.22, 24, 18)),
      trackMat(new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.65 }))
    );
    globeGroup.add(earthSphere);

    // Translucent Air Atmosphere Layer surrounding Earth (공기층)
    const airShell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.42, 22, 16)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#7dd3fc",
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    globeGroup.add(airShell);
    scene.add(globeGroup);

    // =========================================================================
    // RIGHT (x = +1.55): 3D COASTAL TERRAIN CROSS-SECTION (해안·갯벌·섬·바다)
    // =========================================================================
    const coastGroup = new THREE.Group();
    coastGroup.position.set(1.55, 0, 0);

    // Deep Seabed Crust Base
    const crustBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 0.55, 3.0)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.92 }))
    );
    crustBase.position.y = 0.28;
    coastGroup.add(crustBase);

    // Left High Land & Coastal Cliff (육지·해안 절벽)
    const cliffLand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.25, 1.45, 2.95)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.85 }))
    );
    cliffLand.position.set(-1.55, 1.0, 0);
    coastGroup.add(cliffLand);

    // Sandy Beach Slope (모래 해변)
    const beachSlope = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.65, 0.88, 2.95)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.9 }))
    );
    beachSlope.position.set(-0.62, 0.72, 0);
    coastGroup.add(beachSlope);

    // Middle Tidal Mudflat (갯벌 — exposed at Low Tide 썰물, submerged at High Tide 밀물!)
    const mudflat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.35, 0.56, 2.95)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#78716c", roughness: 0.95 }))
    );
    mudflat.position.set(0.35, 0.56, 0);
    coastGroup.add(mudflat);

    // Tiny Mudflat Crabs / Clams visible on Mudflat during Low Tide
    const crabMat = trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.5 }));
    const mudLife: THREE.Mesh[] = [];
    for (let c = 0; c < 5; c++) {
      const crab = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 8)), crabMat);
      crab.position.set(0.05 + (c % 3) * 0.35, 0.88, -0.75 + c * 0.36);
      coastGroup.add(crab);
      mudLife.push(crab);
    }

    // Offshore Island (섬 — volcanic rocky island rising above ocean on right!)
    const islandCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.62, 1.35, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.85, flatShading: true }))
    );
    islandCone.position.set(1.55, 1.05, -0.25);
    coastGroup.add(islandCone);

    // Dynamic Ocean Sea Water Plane (rises at High Tide 밀물 / recedes at Low Tide 썰물!)
    const seaWater = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.25, 0.85, 2.92)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
        })
      )
    );
    seaWater.position.set(0.55, 0.65, 0);
    coastGroup.add(seaWater);

    scene.add(coastGroup);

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

      // Spin 3D Earth Globe steadily
      earthSphere.rotation.y += dt * 0.38;
      airShell.visible = st.showAtmosphere;

      // Adjust Sea Water Height between High Tide (밀물: covers mudflat!) and Low Tide (썰물: exposes mudflat!)
      const goalY =
        st.tide === "high"
          ? 0.72 + Math.sin(tNow * 2.4) * 0.025
          : 0.28 + Math.sin(tNow * 2.4) * 0.02;
      seaWater.position.y += (goalY - seaWater.position.y) * Math.min(1, dt * 6);

      // Show tiny mudflat crabs scurrying when mudflat is exposed at low tide
      mudLife.forEach((crab, idx) => {
        crab.visible = st.tide === "low";
        if (crab.visible) {
          crab.position.x = 0.2 + Math.sin(tNow * 1.5 + idx) * 0.22;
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#071324] sm:h-[410px]"
    />
  );
}
