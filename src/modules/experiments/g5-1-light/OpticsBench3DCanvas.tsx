"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type OpticalDeviceType = "water-tank" | "mirror" | "prism" | "convex-lens";

interface OpticsBench3DCanvasProps {
  device: OpticalDeviceType;
  incidenceAngleDeg: number; // 10..80
  resetViewNonce: number;
}

function createProtractorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;
    const r = 228;

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Degree tick marks every 15 degrees
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? r - 24 : r - 14;
      ctx.strokeStyle = deg % 90 === 0 ? "#38bdf8" : "#64748b";
      ctx.lineWidth = deg % 90 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r);
      ctx.stroke();
    }

    // Horizontal boundary line (surface) and vertical Normal line (법선)
    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, 24);
    ctx.lineTo(cx, 488);
    ctx.stroke();

    ctx.strokeStyle = "#facc15";
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(24, cy);
    ctx.lineTo(488, cy);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("법선 0°", cx, 48);
    ctx.fillText("0°", cx, 480);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function OpticsBench3DCanvas({
  device,
  incidenceAngleDeg,
  resetViewNonce,
}: OpticsBench3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ device, incidenceAngleDeg });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { device, incidenceAngleDeg };
  }, [device, incidenceAngleDeg]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0, 5.4, 4.9);
    const defaultTarget = new THREE.Vector3(0, 0.35, 0);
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
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#cbd5e1", "#0f172a", 0.75));
    const keyLight = new THREE.DirectionalLight("#f8fafc", 0.85);
    keyLight.position.set(3, 8, 4);
    scene.add(keyLight);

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

    // Optical Lab Table + Protractor Dial Disc
    const opticalBench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 0.2, 5.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.88 }))
    );
    opticalBench.position.y = -0.1;
    scene.add(opticalBench);

    const protractorTex = createProtractorTexture();
    disposableTexs.push(protractorTex);
    const protractorDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.55, 2.55, 0.04, 36)),
      trackMat(new THREE.MeshStandardMaterial({ map: protractorTex, roughness: 0.75 }))
    );
    protractorDisc.position.y = 0.02;
    scene.add(protractorDisc);

    // =========================================================================
    // PIVOTING 3D LASER EMITTER (Top-Left Quadrant aiming at Origin (0, 0.42, 0))
    // =========================================================================
    const laserEmitter = new THREE.Group();
    const laserBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.85, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.4, metalness: 0.6 }))
    );
    laserBody.rotation.x = Math.PI / 2;
    laserEmitter.add(laserBody);

    const laserTip = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.16, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#dc2626", emissiveIntensity: 0.8 }))
    );
    laserTip.rotation.x = Math.PI / 2;
    laserTip.position.z = 0.48;
    laserEmitter.add(laserTip);
    scene.add(laserEmitter);

    // Helper to position a laser beam cylinder from point A to B (zero per-frame Vector3 allocations!)
    const unitBeamGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1, 10));
    const upAxis = new THREE.Vector3(0, 1, 0);
    const beamDir = new THREE.Vector3();
    const positionBeam = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      const dist = a.distanceTo(b);
      if (dist < 0.01) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      mesh.position.addVectors(a, b).multiplyScalar(0.5);
      mesh.scale.set(1, dist, 1);
      beamDir.subVectors(b, a).normalize();
      mesh.quaternion.setFromUnitVectors(upAxis, beamDir);
    };

    const redBeamMat = trackMat(new THREE.MeshBasicMaterial({ color: "#ff2a2a" }));
    const faintReflectMat = trackMat(
      new THREE.MeshBasicMaterial({ color: "#fb7185", transparent: true, opacity: 0.45 })
    );
    const refractBeamMat = trackMat(new THREE.MeshBasicMaterial({ color: "#f97316" }));

    const incidentBeam = new THREE.Mesh(unitBeamGeo, redBeamMat);
    const reflectedBeam = new THREE.Mesh(unitBeamGeo, redBeamMat);
    const refractedBeam = new THREE.Mesh(unitBeamGeo, refractBeamMat);
    const extraBeams: THREE.Mesh[] = [];
    scene.add(incidentBeam, reflectedBeam, refractedBeam);

    // 7 Rainbow Dispersion Beams for Prism + Parallel Lens Rays
    const rainbowColors = [
      "#ef4444",
      "#f97316",
      "#facc15",
      "#22c55e",
      "#06b6d4",
      "#3b82f6",
      "#a855f7",
    ];
    rainbowColors.forEach((hex) => {
      const m = new THREE.Mesh(
        unitBeamGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: hex }))
      );
      m.visible = false;
      scene.add(m);
      extraBeams.push(m);
    });

    // =========================================================================
    // 4 SWITCHABLE 3D OPTICAL DEVICES AT ORIGIN (0, 0, 0)
    // =========================================================================
    const opticalGlassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7dd3fc",
        roughness: 0.2,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );

    // 1. Semicircular Water Tank (z >= 0 half)
    const waterTankGroup = new THREE.Group();
    const semiWater = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.75, 1.75, 0.72, 24, 1, false, -Math.PI / 2, Math.PI)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        })
      )
    );
    semiWater.position.y = 0.4;
    waterTankGroup.add(semiWater);
    const tankFlatWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.52, 0.76, 0.04)),
      opticalGlassMat
    );
    tankFlatWall.position.set(0, 0.41, 0);
    waterTankGroup.add(tankFlatWall);
    scene.add(waterTankGroup);

    // 2. Plane Mirror Block along X axis (z = 0)
    const mirrorGroup = new THREE.Group();
    const mirrorBack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.8, 0.9, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    mirrorBack.position.set(0, 0.48, 0.08);
    mirrorGroup.add(mirrorBack);
    const mirrorFace = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.72, 0.84, 0.04)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.15, metalness: 0.9 }))
    );
    mirrorFace.position.set(0, 0.48, 0.0);
    mirrorGroup.add(mirrorFace);
    scene.add(mirrorGroup);

    // 3. Equilateral Triangular Glass Prism
    const prismGroup = new THREE.Group();
    const prismGeo = trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.82, 3));
    const prismMesh = new THREE.Mesh(prismGeo, opticalGlassMat);
    prismMesh.position.set(0, 0.45, 0.15);
    prismGroup.add(prismMesh);
    const prismEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(prismGeo)),
      trackMat(new THREE.LineBasicMaterial({ color: "#bae6fd" }))
    );
    prismEdges.position.copy(prismMesh.position);
    prismGroup.add(prismEdges);
    scene.add(prismGroup);

    // 4. Double-Convex Optical Lens + Focal Point Marker
    const lensGroup = new THREE.Group();
    const lensMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.1, 20, 14)),
      opticalGlassMat
    );
    lensMesh.scale.set(1.15, 0.72, 0.28);
    lensMesh.position.set(0, 0.45, 0);
    lensGroup.add(lensMesh);

    const focalMarker = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.11, 12, 10)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#facc15" }))
    );
    focalMarker.position.set(0, 0.42, 1.75);
    lensGroup.add(focalMarker);
    scene.add(lensGroup);

    // Scratch vectors (reused every frame for zero GC pressure)
    const originPt = new THREE.Vector3(0, 0.42, 0);
    const srcPt = new THREE.Vector3();
    const reflPt = new THREE.Vector3();
    const refrPt = new THREE.Vector3();
    const tmpPtA = new THREE.Vector3();
    const tmpPtB = new THREE.Vector3();
    const tmpPtC = new THREE.Vector3();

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

    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !isTabVisible) return;

      const st = stateRef.current;
      const incRad = (Math.min(Math.max(st.incidenceAngleDeg, 10), 80) * Math.PI) / 180;

      // Toggle optical device visibility
      waterTankGroup.visible = st.device === "water-tank";
      mirrorGroup.visible = st.device === "mirror";
      prismGroup.visible = st.device === "prism";
      lensGroup.visible = st.device === "convex-lens";

      // Reset extra beams
      extraBeams.forEach((b) => {
        b.visible = false;
      });

      const beamLen = 2.45;
      // Place laser emitter in top-left quadrant (negative X, negative Z) at angle incRad from Normal (-Z)
      srcPt.set(-Math.sin(incRad) * beamLen, 0.42, -Math.cos(incRad) * beamLen);
      laserEmitter.position.copy(srcPt);
      laserEmitter.lookAt(originPt);

      if (st.device === "water-tank") {
        // Incident ray -> origin
        positionBeam(incidentBeam, srcPt, originPt);
        // Partial surface reflection
        reflectedBeam.material = faintReflectMat;
        reflPt.set(Math.sin(incRad) * beamLen, 0.42, -Math.cos(incRad) * beamLen);
        positionBeam(reflectedBeam, originPt, reflPt);
        // Snell's Law refraction into water (n1=1.0 -> n2=1.333)
        const refrRad = Math.asin(Math.min(1, Math.sin(incRad) / 1.333));
        refrPt.set(Math.sin(refrRad) * beamLen, 0.42, Math.cos(refrRad) * beamLen);
        positionBeam(refractedBeam, originPt, refrPt);
      } else if (st.device === "mirror") {
        positionBeam(incidentBeam, srcPt, originPt);
        reflectedBeam.material = redBeamMat;
        reflPt.set(Math.sin(incRad) * beamLen, 0.42, -Math.cos(incRad) * beamLen);
        positionBeam(reflectedBeam, originPt, reflPt);
        refractedBeam.visible = false;
      } else if (st.device === "prism") {
        positionBeam(incidentBeam, srcPt, originPt);
        reflectedBeam.visible = false;
        refractedBeam.visible = false;
        // 7-color spectrum fanning out with increasing dispersion angle (red least, violet most)
        extraBeams.forEach((beam, idx) => {
          const nGlass = 1.48 + idx * 0.032;
          const bendRad = Math.asin(Math.min(0.98, Math.sin(incRad) / nGlass)) + idx * 0.055;
          tmpPtA.set(Math.sin(bendRad) * 2.55, 0.42, Math.cos(bendRad) * 2.55);
          positionBeam(beam, originPt, tmpPtA);
        });
      } else {
        // Convex Lens: 3 parallel incoming rays converging at focal point shifted by angle
        incidentBeam.visible = false;
        reflectedBeam.visible = false;
        refractedBeam.visible = false;

        const focalShiftX = Math.tan(incRad * 0.45) * 1.45;
        focalMarker.position.set(focalShiftX, 0.42, 1.75);

        const offsets = [-0.65, 0, 0.65];
        offsets.forEach((ox, idx) => {
          tmpPtA.set(ox - Math.sin(incRad * 0.45) * 2.1, 0.42, -2.1);
          tmpPtB.set(ox, 0.42, 0);
          tmpPtC.set(focalShiftX + (focalShiftX - ox) * 0.45, 0.42, 2.5);
          positionBeam(extraBeams[idx], tmpPtA, tmpPtB);
          positionBeam(extraBeams[idx + 3], tmpPtB, tmpPtC);
        });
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#070b14] sm:h-[410px]"
    />
  );
}
