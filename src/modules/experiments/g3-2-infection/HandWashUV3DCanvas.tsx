"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type CoughShieldMode = "none" | "sleeve" | "mask";

interface HandWashUV3DCanvasProps {
  washSeconds: number; // 0 | 5 | 15 | 30
  uvLightOn: boolean;
  shieldMode: CoughShieldMode;
  resetViewNonce: number;
}

export function HandWashUV3DCanvas({
  washSeconds,
  uvLightOn,
  shieldMode,
  resetViewNonce,
}: HandWashUV3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ washSeconds, uvLightOn, shieldMode });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { washSeconds, uvLightOn, shieldMode };
  }, [washSeconds, uvLightOn, shieldMode]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#090b18");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.1, 6.8);
    const defaultTarget = new THREE.Vector3(0.1, 1.15, 0);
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
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    const hemiLight = new THREE.HemisphereLight("#c4b5fd", "#0f172a", 0.72);
    scene.add(hemiLight);
    const roomDir = new THREE.DirectionalLight("#e2e8f0", 0.85);
    roomDir.position.set(4, 7, 5);
    scene.add(roomDir);

    const uvPointLight = new THREE.PointLight("#8b5cf6", 9.0, 7.0, 1.4);
    uvPointLight.position.set(-1.95, 2.25, 0.4);
    scene.add(uvPointLight);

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

    // Hygiene Lab Table
    const table = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    table.position.y = -0.11;
    scene.add(table);

    // =========================================================================
    // LEFT APPARATUS (x = -1.95): 3D UV HAND-WASH VIEWBOX + FLUORESCENT GERM SPOTS
    // =========================================================================
    const uvBoxGroup = new THREE.Group();
    uvBoxGroup.position.set(-1.95, 0, 0);

    const boxMat = trackMat(new THREE.MeshStandardMaterial({ color: "#1e1b4b", roughness: 0.75 }));
    const uvFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.9, 0.16, 2.3)), boxMat);
    uvFloor.position.y = 0.08;
    uvBoxGroup.add(uvFloor);

    const uvRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.9, 0.14, 2.3)), boxMat);
    uvRoof.position.y = 2.48;
    uvBoxGroup.add(uvRoof);

    const uvBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.9, 2.4, 0.12)), boxMat);
    uvBack.position.set(0, 1.28, -1.1);
    uvBoxGroup.add(uvBack);

    // Overhead Glowing UV Blacklight Tube
    const uvTubeMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#a855f7" })
    );
    const uvTube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 12)), uvTubeMat);
    uvTube.rotation.z = Math.PI / 2;
    uvTube.position.set(0, 2.32, 0);
    uvBoxGroup.add(uvTube);

    // Sculpted 3D Hand Model resting palm-up inside UV Inspection Box
    const handGroup = new THREE.Group();
    handGroup.position.set(0, 0.36, 0.1);
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f5cba7", roughness: 0.72 }));

    const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.24, 1.12)), skinMat);
    handGroup.add(palm);

    // 4 Fingers + Thumb
    const fingerSpecs = [
      { x: -0.44, z: -0.82, len: 0.72, r: 0.11 }, // Pinky
      { x: -0.15, z: -0.94, len: 0.92, r: 0.115 }, // Ring
      { x: 0.15, z: -0.98, len: 0.98, r: 0.12 }, // Middle
      { x: 0.44, z: -0.88, len: 0.86, r: 0.115 }, // Index
    ];
    fingerSpecs.forEach((f) => {
      const fin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(f.r, f.r * 1.05, f.len, 10)), skinMat);
      fin.rotation.x = Math.PI / 2;
      fin.position.set(f.x, 0, f.z);
      handGroup.add(fin);
    });
    const thumb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.13, 0.72, 10)), skinMat);
    thumb.rotation.z = Math.PI / 2.6;
    thumb.rotation.y = -0.45;
    thumb.position.set(0.76, 0, -0.05);
    handGroup.add(thumb);

    // 40 Glowing Fluorescent Germ Spots (priority: 0..19 palm washes off fast; 20..32 fingers; 33..39 fingertips/nails last!)
    const germMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#39ff14" })
    );
    const germGeo = trackGeo(new THREE.SphereGeometry(0.052, 8, 8));
    const germSpots: THREE.Mesh[] = [];
    for (let g = 0; g < 40; g++) {
      const m = new THREE.Mesh(germGeo, germMat);
      if (g < 20) {
        // Palm center spots (wash away first at 5s)
        const col = g % 5;
        const row = Math.floor(g / 5);
        m.position.set(-0.42 + col * 0.21, 0.14, -0.35 + row * 0.24);
      } else if (g < 33) {
        // Finger joints & interdigital creases (wash away by 15s)
        const fIdx = g % 4;
        const fx = fingerSpecs[fIdx].x;
        m.position.set(fx + (g % 2 === 0 ? 0.06 : -0.06), 0.12, -0.68 - (g % 3) * 0.14);
      } else {
        // Fingertips & thumb nail crease (only vanish with thorough 30s 6-step handwash!)
        const fIdx = g % 4;
        m.position.set(
          g === 39 ? 0.92 : fingerSpecs[fIdx].x,
          0.11,
          g === 39 ? -0.18 : fingerSpecs[fIdx].z - fingerSpecs[fIdx].len * 0.44
        );
      }
      handGroup.add(m);
      germSpots.push(m);
    }
    uvBoxGroup.add(handGroup);
    scene.add(uvBoxGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.85): COUGH DROPLET SPREAD & MASK BARRIER SIMULATOR
    // =========================================================================
    const coughGroup = new THREE.Group();
    coughGroup.position.set(1.85, 0, 0);

    // Distance Track Strip (0m -> 2.0m)
    const trackStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.4, 0.08, 1.45)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 }))
    );
    trackStrip.position.set(0.35, 0.04, 0);
    coughGroup.add(trackStrip);

    // 3D Person Head Profile on Left (-1.05) facing Right (+X)
    const headMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.42, 16, 14)),
      skinMat
    );
    headMesh.position.set(-1.05, 1.35, 0);
    coughGroup.add(headMesh);

    const torsoMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.95, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.65 }))
    );
    torsoMesh.position.set(-1.05, 0.55, 0);
    coughGroup.add(torsoMesh);

    // Surgical Face Mask (visible when shieldMode === 'mask')
    const maskMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.28, 0.52)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.55 }))
    );
    maskMesh.position.set(-0.63, 1.24, 0);
    coughGroup.add(maskMesh);

    // Raised Sleeve Arm Barrier (visible when shieldMode === 'sleeve')
    const sleeveArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0369a1", roughness: 0.7 }))
    );
    sleeveArm.rotation.x = Math.PI / 2;
    sleeveArm.position.set(-0.52, 1.24, 0);
    coughGroup.add(sleeveArm);

    // 22 Animated Fluorescent Respiratory Droplets spraying along +X
    const dropMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#f43f5e", transparent: true, opacity: 0.85 })
    );
    const dropGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8));
    const droplets: Array<{ mesh: THREE.Mesh; spreadY: number; spreadZ: number; phase: number }> = [];
    for (let d = 0; d < 22; d++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      coughGroup.add(m);
      droplets.push({
        mesh: m,
        spreadY: ((d % 5) - 2) * 0.16,
        spreadZ: ((d % 7) - 3) * 0.14,
        phase: d / 22,
      });
    }
    scene.add(coughGroup);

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

      // 1. UV Light Toggle & Fluorescent Germ Spots Remaining
      uvPointLight.intensity = st.uvLightOn ? 10.0 : 0.0;
      uvTubeMat.color.set(st.uvLightOn ? "#a855f7" : "#475569");
      germMat.color.set(st.uvLightOn ? "#39ff14" : "#94a3b8");

      // Remaining spots by washSeconds: 0s -> 40, 5s -> 26, 15s -> 11, 30s -> 1
      const removedRatio =
        st.washSeconds <= 0
          ? 0
          : st.washSeconds <= 5
            ? 0.35
            : st.washSeconds <= 15
              ? 0.72
              : 0.98;
      const startVisibleIdx = Math.floor(germSpots.length * removedRatio);
      germSpots.forEach((spot, idx) => {
        spot.visible = idx >= startVisibleIdx;
      });

      // 2. Cough Droplet Spread Distance controlled by Mask / Sleeve / None
      maskMesh.visible = st.shieldMode === "mask";
      sleeveArm.visible = st.shieldMode === "sleeve";

      const maxTravelX =
        st.shieldMode === "none" ? 2.85 : st.shieldMode === "sleeve" ? 0.65 : 0.16;
      const visibleDrops =
        st.shieldMode === "none" ? 22 : st.shieldMode === "sleeve" ? 8 : 3;

      droplets.forEach((dr, idx) => {
        dr.mesh.visible = idx < visibleDrops;
        if (!dr.mesh.visible) return;
        const u = (t * 0.85 + dr.phase) % 1;
        dr.mesh.position.set(
          -0.62 + u * maxTravelX,
          1.22 + dr.spreadY * u - u * u * 0.45,
          dr.spreadZ * u
        );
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#090b18] sm:h-[410px]"
    />
  );
}
