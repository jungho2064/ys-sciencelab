"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type MagnetShape = "bar" | "horseshoe";
export type PoleRelation = "attract-clips" | "ns-attract" | "nn-repel";

interface MagnetLab3DCanvasProps {
  magnetShape: MagnetShape;
  poleRelation: PoleRelation;
  distanceCm: number; // 0..4
  showFilings: boolean;
  resetViewNonce: number;
}

function createPoleStamp(letter: "N" | "S", bgHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, 64, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function MagnetLab3DCanvas({
  magnetShape,
  poleRelation,
  distanceCm,
  showFilings,
  resetViewNonce,
}: MagnetLab3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    magnetShape,
    poleRelation,
    distanceCm,
    showFilings,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { magnetShape, poleRelation, distanceCm, showFilings };
  }, [magnetShape, poleRelation, distanceCm, showFilings]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0c1322");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 4.7, 5.4);
    const defaultTarget = new THREE.Vector3(0, 0.25, 0);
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
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.92));
    const keyLight = new THREE.DirectionalLight("#ffffff", 1.15);
    keyLight.position.set(4, 7, 5);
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

    // Physics Experiment Table
    const table = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.2, 0.22, 5.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    table.position.y = -0.11;
    scene.add(table);

    // Subtle Center Measurement Ruler Track Strip
    const rulerStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 0.02, 0.52)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.75 }))
    );
    rulerStrip.position.set(0, 0.01, 0);
    scene.add(rulerStrip);

    const nTex = createPoleStamp("N", "#dc2626");
    const sTex = createPoleStamp("S", "#2563eb");
    disposableTexs.push(nTex, sTex);

    const redPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.4 }));
    const bluePoleMat = trackMat(new THREE.MeshStandardMaterial({ color: "#2563eb", roughness: 0.4 }));
    const nStampMat = trackMat(new THREE.MeshBasicMaterial({ map: nTex }));
    const sStampMat = trackMat(new THREE.MeshBasicMaterial({ map: sTex }));

    // =========================================================================
    // PRIMARY MAGNET HOLDER (Left Side, moves cleanly with distanceCm)
    // =========================================================================
    const primaryMagnetGroup = new THREE.Group();
    scene.add(primaryMagnetGroup);

    // (1) Bar Magnet (N on right +X facing test zone, S on left -X)
    const barGroup = new THREE.Group();
    const barS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.34, 0.56)), bluePoleMat);
    barS.position.set(-0.575, 0.18, 0);
    const barN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.34, 0.56)), redPoleMat);
    barN.position.set(0.575, 0.18, 0);
    const stampN = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.32, 0.32)), nStampMat);
    stampN.rotation.x = -Math.PI / 2;
    stampN.position.set(0.75, 0.36, 0);
    const stampS = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.32, 0.32)), sStampMat);
    stampS.rotation.x = -Math.PI / 2;
    stampS.position.set(-0.75, 0.36, 0);
    barGroup.add(barS, barN, stampN, stampS);
    primaryMagnetGroup.add(barGroup);

    // (2) U-Shaped Horseshoe Magnet (Both N and S prongs facing +X test zone!)
    const horseshoeGroup = new THREE.Group();
    const archCurve = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.56, 0.16, 12, 20, Math.PI)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.4, metalness: 0.55 }))
    );
    archCurve.rotation.x = Math.PI / 2;
    archCurve.rotation.z = Math.PI / 2;
    archCurve.position.set(-0.2, 0.18, 0);
    horseshoeGroup.add(archCurve);

    const prongN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.32, 0.32)), redPoleMat);
    prongN.position.set(0.45, 0.18, -0.56);
    const prongS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.32, 0.32)), bluePoleMat);
    prongS.position.set(0.45, 0.18, 0.56);
    const hsStampN = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, 0.28)), nStampMat);
    hsStampN.rotation.x = -Math.PI / 2;
    hsStampN.position.set(0.85, 0.35, -0.56);
    const hsStampS = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, 0.28)), sStampMat);
    hsStampS.rotation.x = -Math.PI / 2;
    hsStampS.position.set(0.85, 0.35, 0.56);
    horseshoeGroup.add(prongN, prongS, hsStampN, hsStampS);
    primaryMagnetGroup.add(horseshoeGroup);

    // =========================================================================
    // SECONDARY MAGNET ON ROLLING CART (For N-S Attraction vs N-N Repulsion)
    // =========================================================================
    const secondMagnetGroup = new THREE.Group();
    const cartBed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.85, 0.1, 0.72)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.6 }))
    );
    cartBed.position.y = 0.08;
    secondMagnetGroup.add(cartBed);

    const secHalfL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.3, 0.5)), bluePoleMat);
    secHalfL.position.set(-0.425, 0.28, 0);
    const secHalfR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.3, 0.5)), redPoleMat);
    secHalfR.position.set(0.425, 0.28, 0);
    const secStampL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, 0.28)), sStampMat);
    secStampL.rotation.x = -Math.PI / 2;
    secStampL.position.set(-0.55, 0.44, 0);
    const secStampR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, 0.28)), nStampMat);
    secStampR.rotation.x = -Math.PI / 2;
    secStampR.position.set(0.55, 0.44, 0);
    secondMagnetGroup.add(secHalfL, secHalfR, secStampL, secStampR);
    secondMagnetGroup.position.set(1.65, 0, 0);
    scene.add(secondMagnetGroup);

    // =========================================================================
    // 20 STEEL PAPERCLIPS ON RIGHT SIDE OF RULER (For Distance Attraction Test)
    // =========================================================================
    const clipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.25, metalness: 0.85 })
    );
    const clipGeo = trackGeo(new THREE.TorusGeometry(0.085, 0.02, 6, 12));
    const clips: Array<{
      mesh: THREE.Mesh;
      restPos: THREE.Vector3;
      stickOffset: THREE.Vector3;
    }> = [];
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(clipGeo, clipMat);
      m.rotation.x = Math.PI / 2;
      const row = Math.floor(i / 5);
      const col = i % 5;
      const restPos = new THREE.Vector3(
        0.55 + col * 0.24,
        0.04 + (i % 2) * 0.02,
        -0.42 + row * 0.28
      );
      const stickOffset = new THREE.Vector3(
        1.18 + Math.floor(i / 6) * 0.14,
        0.1 + ((i % 3) * 0.1),
        ((i % 6) - 2.5) * 0.11
      );
      m.position.copy(restPos);
      scene.add(m);
      clips.push({ mesh: m, restPos, stickOffset });
    }

    // =========================================================================
    // 64 IRON FILINGS (철가루 자기력선 배열) — Physically aligned along Dipole B-Field!
    // =========================================================================
    const filingsGroup = new THREE.Group();
    const filingGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 6));
    filingGeo.rotateZ(Math.PI / 2);
    const filingMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.45, metalness: 0.65 })
    );
    const filings: THREE.Mesh[] = [];
    for (let gx = -3; gx <= 4; gx++) {
      for (let gz = -3; gz <= 3; gz++) {
        if (Math.abs(gz) < 0.8 && gx >= -2 && gx <= 1) continue; // Keep magnet footprint clear
        const f = new THREE.Mesh(filingGeo, filingMat);
        f.position.set(gx * 0.72, 0.035, gz * 0.62);
        filingsGroup.add(f);
        filings.push(f);
      }
    }
    scene.add(filingsGroup);

    // =========================================================================
    // 4 SURROUNDING 3D COMPASSES WHOSE NEEDLES ROTATE ALONG LOCAL B-FIELD!
    // =========================================================================
    const compassCoords: Array<[number, number]> = [
      [-1.1, -1.75],
      [1.2, -1.75],
      [-1.1, 1.75],
      [1.2, 1.75],
    ];
    const compassNeedles: Array<{ pivot: THREE.Group; pos: THREE.Vector2 }> = [];
    const dialMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.6 }));
    const rimMat = trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.35, metalness: 0.6 }));

    compassCoords.forEach(([cx, cz]) => {
      const cg = new THREE.Group();
      cg.position.set(cx, 0.06, cz);
      const caseMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.44, 0.12, 20)), rimMat);
      cg.add(caseMesh);
      const faceMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.13, 20)), dialMat);
      cg.add(faceMesh);

      const needlePivot = new THREE.Group();
      needlePivot.position.y = 0.085;
      // Red N-tip pointing along +X when rotation.y = 0
      const tipN = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065, 0.28, 6)), redPoleMat);
      tipN.rotation.z = -Math.PI / 2;
      tipN.position.x = 0.14;
      const tipS = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065, 0.28, 6)), bluePoleMat);
      tipS.rotation.z = Math.PI / 2;
      tipS.position.x = -0.14;
      needlePivot.add(tipN, tipS);
      cg.add(needlePivot);
      scene.add(cg);

      compassNeedles.push({ pivot: needlePivot, pos: new THREE.Vector2(cx, cz) });
    });

    // Helper: compute 2D magnetic field vector (bx, bz) from N pole (nx, nz) and S pole (sx, sz)
    const calcField = (
      px: number,
      pz: number,
      nx: number,
      nz: number,
      sx: number,
      sz: number
    ) => {
      const dnx = px - nx;
      const dnz = pz - nz;
      const rn3 = Math.pow(dnx * dnx + dnz * dnz + 0.18, 1.5);
      const dsx = px - sx;
      const dsz = pz - sz;
      const rs3 = Math.pow(dsx * dsx + dsz * dsz + 0.18, 1.5);
      return {
        bx: dnx / rn3 - dsx / rs3,
        bz: dnz / rn3 - dsz / rs3,
      };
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
    const goalVec = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !isTabVisible) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      barGroup.visible = st.magnetShape === "bar";
      horseshoeGroup.visible = st.magnetShape === "horseshoe";
      filingsGroup.visible = st.showFilings;

      // Primary magnet x-position shifts smoothly with distanceCm (0cm = right at -0.75, 4cm = pulled back to -2.35)
      const primaryTargetX = -0.75 - st.distanceCm * 0.4;
      primaryMagnetGroup.position.x +=
        (primaryTargetX - primaryMagnetGroup.position.x) * Math.min(1, dt * 8);

      const mx = primaryMagnetGroup.position.x;

      // Mode 1: Clips attraction vs Mode 2/3: Second Magnet N-S Attraction / N-N Repulsion
      const isClipsMode = st.poleRelation === "attract-clips";
      secondMagnetGroup.visible = !isClipsMode;

      const attachedCount = Math.max(0, Math.round(16 - st.distanceCm * 4.2));
      clips.forEach((c, idx) => {
        c.mesh.visible = isClipsMode;
        if (!isClipsMode) return;
        if (idx < attachedCount) {
          const zShift =
            st.magnetShape === "horseshoe"
              ? idx % 2 === 0
                ? -0.56
                : 0.56
              : 0;
          goalVec.set(
            mx + c.stickOffset.x,
            c.stickOffset.y,
            zShift + c.stickOffset.z * 0.45
          );
        } else {
          goalVec.copy(c.restPos);
        }
        c.mesh.position.lerp(goalVec, Math.min(1, dt * 8));
      });

      if (!isClipsMode) {
        // Flip second magnet so S faces primary N (ns-attract) OR N faces primary N (nn-repel)
        const targetFlip = st.poleRelation === "nn-repel" ? Math.PI : 0;
        secondMagnetGroup.rotation.y +=
          (targetFlip - secondMagnetGroup.rotation.y) * Math.min(1, dt * 8);

        // Attraction pulls right up against primary magnet (+2.05 offset), Repulsion pushes far right!
        const secGoalX =
          st.poleRelation === "ns-attract"
            ? mx + 2.08
            : Math.min(2.95, mx + 3.6 + (4 - st.distanceCm) * 0.32);
        secondMagnetGroup.position.x +=
          (secGoalX - secondMagnetGroup.position.x) * Math.min(1, dt * 6);
      }

      // Dipole pole coordinates for accurate B-field lines & compass needle orientation
      const nPoleX = mx + (st.magnetShape === "horseshoe" ? 1.0 : 1.05);
      const nPoleZ = st.magnetShape === "horseshoe" ? -0.56 : 0;
      const sPoleX = mx + (st.magnetShape === "horseshoe" ? 1.0 : -1.05);
      const sPoleZ = st.magnetShape === "horseshoe" ? 0.56 : 0;

      // Rotate iron filings along exact dipole field lines
      if (st.showFilings) {
        filings.forEach((f) => {
          const { bx, bz } = calcField(
            f.position.x,
            f.position.z,
            nPoleX,
            nPoleZ,
            sPoleX,
            sPoleZ
          );
          f.rotation.y = -Math.atan2(bz, bx);
        });
      }

      // Rotate all 4 surrounding compass needles smoothly to align with magnetic field!
      compassNeedles.forEach((cn) => {
        const { bx, bz } = calcField(
          cn.pos.x,
          cn.pos.y,
          nPoleX,
          nPoleZ,
          sPoleX,
          sPoleZ
        );
        const goalAngle = -Math.atan2(bz, bx);
        let diff = goalAngle - cn.pivot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cn.pivot.rotation.y += diff * Math.min(1, dt * 8);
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1322] sm:h-[410px]"
    />
  );
}
