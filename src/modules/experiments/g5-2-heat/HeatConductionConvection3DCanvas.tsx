"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface HeatTelemetry {
  elapsedSec: number;
  copperProgress: number; // 0..1
  ironProgress: number; // 0..1
  glassProgress: number; // 0..1
  copperDoneSec: number | null;
  ironDoneSec: number | null;
  glassDoneSec: number | null;
}

interface HeatConductionConvection3DCanvasProps {
  isHeating: boolean;
  heatPower: number; // 1 | 2 (1x standard, 2x fast preview)
  resetNonce: number;
  resetViewNonce: number;
  onTelemetry: (t: HeatTelemetry) => void;
}

function createRodLabelTex(text: string, borderHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 56;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 160, 56);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 156, 52);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 26px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 80, 29);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeatConductionConvection3DCanvas({
  isHeating,
  heatPower,
  resetNonce,
  resetViewNonce,
  onTelemetry,
}: HeatConductionConvection3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ isHeating, heatPower, resetNonce });
  const telemetryCbRef = useRef(onTelemetry);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { isHeating, heatPower, resetNonce };
    telemetryCbRef.current = onTelemetry;
  }, [isHeating, heatPower, resetNonce, onTelemetry]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#111019");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.2, 3.35, 7.2);
    const defaultTarget = new THREE.Vector3(0, 1.1, 0);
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

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.85));
    const dirLight = new THREE.DirectionalLight("#fff7ed", 1.1);
    dirLight.position.set(4, 7, 5);
    scene.add(dirLight);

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

    // Thermal Lab Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.22, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // LEFT APPARATUS (x = -2.0): SOLID CONDUCTION STAND (구리 / 철 / 유리 막대)
    // =========================================================================
    const condGroup = new THREE.Group();
    condGroup.position.set(-1.95, 0, 0);

    // Heated Brass Manifold Block on Left End (x = -1.55)
    const heatBlockMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#64748b",
        emissive: "#ea580c",
        emissiveIntensity: 0.1,
        roughness: 0.45,
      })
    );
    const heatBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.52, 2.05)),
      heatBlockMat
    );
    heatBlock.position.set(-1.55, 1.32, 0);
    condGroup.add(heatBlock);

    // Burner Flame below the left heating block
    const burnerBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.56, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    burnerBody.position.set(-1.55, 0.28, 0);
    condGroup.add(burnerBody);

    const flameMesh = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.18, 0.54, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fb923c" }))
    );
    flameMesh.position.set(-1.55, 0.82, 0);
    condGroup.add(flameMesh);

    // Right Support Stand Pillar
    const rightStand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 1.25, 2.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.65 }))
    );
    rightStand.position.set(1.25, 0.62, 0);
    condGroup.add(rightStand);

    // 3 Parallel Rods: Copper (z=-0.65), Iron (z=0), Glass (z=+0.65)
    // Each rod has 4 Thermochromic Stickers (top) + 4 Wax Drops (bottom)
    const rodDefs = [
      { name: "1. 구리", z: -0.65, color: "#c2410c", border: "#fb923c", finishSec: 18 },
      { name: "2. 철", z: 0.0, color: "#64748b", border: "#94a3b8", finishSec: 45 },
      { name: "3. 유리", z: 0.65, color: "#bae6fd", border: "#38bdf8", finishSec: 95 },
    ];

    const stickerGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.04, 0.16));
    const waxGeo = trackGeo(new THREE.SphereGeometry(0.068, 10, 8));

    interface RodVisual {
      finishSec: number;
      stickers: THREE.MeshStandardMaterial[];
      waxes: Array<{ mesh: THREE.Mesh; startY: number; dropped: boolean }>;
    }
    const rodVisuals: RodVisual[] = [];

    rodDefs.forEach((rd, idx) => {
      const rodMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: rd.color,
          roughness: idx === 2 ? 0.2 : 0.35,
          metalness: idx === 2 ? 0.1 : 0.65,
          transparent: idx === 2,
          opacity: idx === 2 ? 0.55 : 1,
        })
      );
      const rod = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 2.75, 14)),
        rodMat
      );
      rod.rotation.z = Math.PI / 2;
      rod.position.set(-0.08, 1.32, rd.z);
      condGroup.add(rod);

      // Front/Right material label plaque
      const lblTex = createRodLabelTex(rd.name, rd.border);
      disposableTexs.push(lblTex);
      const lbl = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.75, 0.26)),
        trackMat(new THREE.MeshBasicMaterial({ map: lblTex }))
      );
      lbl.position.set(1.38, 1.32, rd.z);
      lbl.rotation.y = Math.PI / 2;
      condGroup.add(lbl);

      const stickers: THREE.MeshStandardMaterial[] = [];
      const waxes: Array<{ mesh: THREE.Mesh; startY: number; dropped: boolean }> = [];
      const xPositions = [-0.95, -0.35, 0.25, 0.85];
      xPositions.forEach((px) => {
        const sMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: "#1d4ed8", // Cold blue thermochromic sticker -> melts to bright yellow-orange!
            emissive: "#1e3a8a",
            emissiveIntensity: 0.2,
            roughness: 0.5,
          })
        );
        const sticker = new THREE.Mesh(stickerGeo, sMat);
        sticker.position.set(px, 1.42, rd.z);
        condGroup.add(sticker);
        stickers.push(sMat);

        const wax = new THREE.Mesh(
          waxGeo,
          trackMat(new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.65 }))
        );
        wax.position.set(px, 1.2, rd.z);
        condGroup.add(wax);
        waxes.push({ mesh: wax, startY: 1.2, dropped: false });
      });

      rodVisuals.push({ finishSec: rd.finishSec, stickers, waxes });
    });
    scene.add(condGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +2.15): WATER CONVECTION TANK (빨간 뜨거운 물 상승 / 파란 찬물 하강)
    // =========================================================================
    const convGroup = new THREE.Group();
    convGroup.position.set(2.15, 0, 0);

    const tankBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.65, 0.16, 1.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }))
    );
    tankBase.position.y = 0.08;
    convGroup.add(tankBase);

    // Localized Heater Coil under Bottom-Left corner of tank
    const heaterCoilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#dc2626",
        emissive: "#ea580c",
        emissiveIntensity: 0.2,
      })
    );
    const heaterCoil = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16)),
      heaterCoilMat
    );
    heaterCoil.position.set(-0.75, 0.18, 0);
    convGroup.add(heaterCoil);

    // Glare-free Aquarium Water Volume
    const waterBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.45, 2.05, 1.35)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#38bdf8",
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
      )
    );
    waterBox.position.y = 1.2;
    convGroup.add(waterBox);

    // Subtle tank frame edges
    const tankEdgesSrc = new THREE.BoxGeometry(2.5, 2.15, 1.4);
    const tankEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(tankEdgesSrc)),
      trackMat(new THREE.LineBasicMaterial({ color: "#64748b" }))
    );
    tankEdgesSrc.dispose();
    tankEdges.position.y = 1.25;
    convGroup.add(tankEdges);

    // 22 Animated Convection Ink Beads cycling smoothly:
    // Bottom-left heater -> rise UP (bright red) -> cross top right -> cool & sink DOWN right (deep blue) -> return left
    const inkGeo = trackGeo(new THREE.SphereGeometry(0.072, 10, 8));
    const inkParticles: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      offset: number;
      zJitter: number;
    }> = [];
    for (let i = 0; i < 22; i++) {
      const mat = trackMat(new THREE.MeshBasicMaterial({ color: "#ef4444" }));
      const mesh = new THREE.Mesh(inkGeo, mat);
      convGroup.add(mesh);
      inkParticles.push({
        mesh,
        mat,
        offset: i / 22,
        zJitter: ((i % 5) - 2) * 0.14,
      });
    }
    scene.add(convGroup);

    const coldStickerColor = new THREE.Color("#1d4ed8");
    const hotStickerColor = new THREE.Color("#facc15");
    const redInkColor = new THREE.Color("#ef4444");
    const blueInkColor = new THREE.Color("#3b82f6");

    let elapsedSec = 0;
    let convPhase = 0;
    let lastResetNonce = stateRef.current.resetNonce;
    let lastReport = 0;
    const doneTimes: Array<number | null> = [null, null, null];

    const resetSim = () => {
      elapsedSec = 0;
      lastReport = 0;
      doneTimes[0] = null;
      doneTimes[1] = null;
      doneTimes[2] = null;
      rodVisuals.forEach((rv) => {
        rv.stickers.forEach((s) => {
          s.color.copy(coldStickerColor);
          s.emissive.set("#1e3a8a");
        });
        rv.waxes.forEach((w) => {
          w.dropped = false;
          w.mesh.position.y = w.startY;
        });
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
      const tNow = clock.elapsedTime;
      const st = stateRef.current;

      if (st.resetNonce !== lastResetNonce) {
        lastResetNonce = st.resetNonce;
        resetSim();
      }

      flameMesh.visible = st.isHeating;
      if (st.isHeating) {
        const flicker = 1 + Math.sin(tNow * 22) * 0.1;
        flameMesh.scale.set(1, flicker, 1);
        heatBlockMat.emissiveIntensity = 0.85;
        heaterCoilMat.emissiveIntensity = 1.25;

        // Advance thermal simulation time
        elapsedSec += dt * (st.heatPower === 2 ? 3.0 : 1.0);
        convPhase = (convPhase + dt * (st.heatPower === 2 ? 0.35 : 0.18)) % 1;

        // Update Conduction Stickers & Melting Wax Drops on Copper / Iron / Glass
        rodVisuals.forEach((rv, rIdx) => {
          const prog = Math.min(1, elapsedSec / rv.finishSec);
          if (prog >= 1 && doneTimes[rIdx] === null) {
            doneTimes[rIdx] = rv.finishSec;
          }
          const thresholds = [0.22, 0.48, 0.74, 0.98];
          thresholds.forEach((th, sIdx) => {
            const localHeat = Math.min(1, Math.max(0, (prog - (th - 0.15)) / 0.18));
            rv.stickers[sIdx].color
              .copy(coldStickerColor)
              .lerp(hotStickerColor, localHeat);
            rv.stickers[sIdx].emissive.set(
              localHeat > 0.5 ? "#ca8a04" : "#1e3a8a"
            );

            const wax = rv.waxes[sIdx];
            if (prog >= th) {
              wax.dropped = true;
              wax.mesh.position.y = Math.max(0.08, wax.mesh.position.y - dt * 2.8);
            }
          });
        });

        if (elapsedSec - lastReport >= 0.25) {
          lastReport = elapsedSec;
          telemetryCbRef.current({
            elapsedSec: Number(elapsedSec.toFixed(1)),
            copperProgress: Math.min(1, elapsedSec / 18),
            ironProgress: Math.min(1, elapsedSec / 45),
            glassProgress: Math.min(1, elapsedSec / 95),
            copperDoneSec: doneTimes[0],
            ironDoneSec: doneTimes[1],
            glassDoneSec: doneTimes[2],
          });
        }
      } else {
        heatBlockMat.emissiveIntensity = 0.08;
        heaterCoilMat.emissiveIntensity = 0.12;
      }

      // Position Convection Ink Particles along rectangular convection loop inside water tank
      // Path: (-0.8, 0.35) -> UP to (-0.8, 2.0) -> RIGHT to (0.8, 2.0) -> DOWN to (0.8, 0.35) -> LEFT to (-0.8, 0.35)
      inkParticles.forEach((p) => {
        const u = (convPhase + p.offset) % 1;
        let x = -0.8;
        let y = 0.35;
        let heatColorFrac = 1;
        if (u < 0.28) {
          // Rising hot plume above heater
          const f = u / 0.28;
          x = -0.8 + Math.sin(f * Math.PI * 2) * 0.08;
          y = 0.35 + f * 1.65;
          heatColorFrac = 1.0 - f * 0.15;
        } else if (u < 0.52) {
          // Spreading across top surface
          const f = (u - 0.28) / 0.24;
          x = -0.8 + f * 1.6;
          y = 2.0;
          heatColorFrac = 0.85 - f * 0.65;
        } else if (u < 0.78) {
          // Cooling & sinking down right wall
          const f = (u - 0.52) / 0.26;
          x = 0.8;
          y = 2.0 - f * 1.65;
          heatColorFrac = 0.2 - f * 0.2;
        } else {
          // Returning along bottom toward heater
          const f = (u - 0.78) / 0.22;
          x = 0.8 - f * 1.6;
          y = 0.35;
          heatColorFrac = f * 0.9;
        }
        p.mesh.position.set(x, y, p.zJitter);
        p.mat.color.copy(blueInkColor).lerp(redInkColor, Math.max(0, Math.min(1, heatColorFrac)));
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111019] sm:h-[410px]"
    />
  );
}
