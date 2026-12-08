"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type OxygenSupplyMode = "sealed" | "oxygen-injected" | "open-top";

export interface CombustionTelemetry {
  elapsedSec: number;
  oxygenPct: number;
  flameRatio: number; // 0..1
  limewaterCloudiness: number; // 0..100%
  condensationPct: number; // 0..100%
  extinguished: boolean;
}

interface Combustion3DCanvasProps {
  jarVolumeMl: number; // 250 | 500 | 750 | 1000
  oxygenMode: OxygenSupplyMode;
  isBurning: boolean;
  burnNonce: number;
  resetViewNonce: number;
  onTelemetry: (data: CombustionTelemetry) => void;
}

export function Combustion3DCanvas({
  jarVolumeMl,
  oxygenMode,
  isBurning,
  burnNonce,
  resetViewNonce,
  onTelemetry,
}: Combustion3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    jarVolumeMl,
    oxygenMode,
    isBurning,
    burnNonce,
  });
  const telemetryCbRef = useRef(onTelemetry);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { jarVolumeMl, oxygenMode, isBurning, burnNonce };
    telemetryCbRef.current = onTelemetry;
  }, [jarVolumeMl, oxygenMode, isBurning, burnNonce, onTelemetry]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#111018");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(0.4, 2.75, 5.4);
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
    controls.minDistance = 3.0;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e1b2e", 0.65));
    const roomLight = new THREE.DirectionalLight("#f1f5f9", 0.8);
    roomLight.position.set(3.5, 6.0, 4.0);
    scene.add(roomLight);

    const flamePointLight = new THREE.PointLight("#fb923c", 6.5, 8.0, 1.5);
    flamePointLight.position.set(0, 1.25, 0);
    scene.add(flamePointLight);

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

    // Heat-Resistant Lab Table
    const table = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 0.22, 4.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.86 }))
    );
    table.position.set(0, -0.11, 0);
    scene.add(table);

    // Ceramic Base Dish with Recessed Limewater (석회수) Trough
    const dishBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.55, 1.62, 0.16, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.55 }))
    );
    dishBase.position.y = 0.08;
    scene.add(dishBase);

    const dishOuterLip = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.08, 10, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.5 }))
    );
    dishOuterLip.rotation.x = Math.PI / 2;
    dishOuterLip.position.y = 0.17;
    scene.add(dishOuterLip);

    // Limewater Ring Liquid (transitions from clear blue-tinted to milky cloudy white!)
    const limewaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#7dd3fc",
        roughness: 0.25,
        transparent: true,
        opacity: 0.42,
      })
    );
    const limewaterRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.42, 1.44, 28)),
      limewaterMat
    );
    limewaterRing.rotation.x = -Math.PI / 2;
    limewaterRing.position.y = 0.168;
    scene.add(limewaterRing);

    // Central Candle Stand + Wax Candle + Wick
    const pedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.4, 0.44, 0.22, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    pedestal.position.y = 0.22;
    scene.add(pedestal);

    const candleWax = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.25, 0.62, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.65 }))
    );
    candleWax.position.y = 0.62;
    scene.add(candleWax);

    const wick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.02, 0.12, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1c1917", roughness: 0.9 }))
    );
    wick.position.y = 0.98;
    scene.add(wick);

    // Multi-Layer 3D Candle Flame Group
    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.04, 0);

    const outerFlameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fb923c",
        transparent: true,
        opacity: 0.92,
      })
    );
    const outerFlame = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.11, 0.42, 14)),
      outerFlameMat
    );
    outerFlame.position.y = 0.2;
    flameGroup.add(outerFlame);

    const innerFlame = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.06, 0.24, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }))
    );
    innerFlame.position.y = 0.13;
    flameGroup.add(innerFlame);

    const blueCore = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.052, 10, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#38bdf8" }))
    );
    blueCore.position.y = 0.04;
    flameGroup.add(blueCore);
    scene.add(flameGroup);

    // Smoke Wisps rising when candle goes out
    const smokeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#cbd5e1",
        transparent: true,
        opacity: 0,
      })
    );
    const smokePuffs: THREE.Mesh[] = [];
    const smokeGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 8));
    for (let s = 0; s < 5; s++) {
      const puff = new THREE.Mesh(smokeGeo, smokeMat);
      puff.position.set(0, 1.08 + s * 0.2, 0);
      scene.add(puff);
      smokePuffs.push(puff);
    }

    // Scalable Glass Bell Jar Group (scales smoothly for 250 / 500 / 750 / 1000 mL)
    const jarGroup = new THREE.Group();
    jarGroup.position.set(0, 0.16, 0);

    const jarGlassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#e2e8f0",
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const jarWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.88, 0.92, 1.95, 24, 1, true)),
      jarGlassMat
    );
    jarWall.position.y = 0.975;
    jarGroup.add(jarWall);

    const jarShoulder = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.45, 0.88, 0.34, 24, 1, true)),
      jarGlassMat
    );
    jarShoulder.position.y = 2.12;
    jarGroup.add(jarShoulder);

    const jarNeckRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.035, 10, 22)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.35 }))
    );
    jarNeckRim.rotation.x = Math.PI / 2;
    jarNeckRim.position.y = 2.3;
    jarGroup.add(jarNeckRim);

    // Removable Top Glass Lid (lifts away when oxygenMode === 'open-top')
    const jarLid = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.48, 0.44, 0.12, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.35 }))
    );
    jarLid.position.y = 2.34;
    jarGroup.add(jarLid);

    // 28 3D Water Condensation Droplets lining the inner upper jar wall
    const dropletMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#bae6fd",
        roughness: 0.18,
        transparent: true,
        opacity: 0.0,
      })
    );
    const dropletGeo = trackGeo(new THREE.SphereGeometry(0.038, 8, 8));
    const droplets: THREE.Mesh[] = [];
    for (let d = 0; d < 28; d++) {
      const ang = (d / 28) * Math.PI * 2 * 3;
      const yPos = 1.25 + (d % 4) * 0.22;
      const drop = new THREE.Mesh(dropletGeo, dropletMat);
      drop.position.set(Math.cos(ang) * 0.85, yPos, Math.sin(ang) * 0.85);
      drop.scale.set(0.7, 1.2, 0.7);
      jarGroup.add(drop);
      droplets.push(drop);
    }
    scene.add(jarGroup);

    // Optional O2 Supply Hose Nozzle (visible when oxygenMode === 'oxygen-injected')
    const o2HoseGroup = new THREE.Group();
    const o2Pipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#10b981", roughness: 0.45 }))
    );
    o2Pipe.rotation.z = Math.PI / 2;
    o2Pipe.position.set(1.75, 0.25, 0);
    o2HoseGroup.add(o2Pipe);

    const o2Tank = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 1.15, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#059669", roughness: 0.4, metalness: 0.35 }))
    );
    o2Tank.position.set(2.45, 0.58, 0);
    o2HoseGroup.add(o2Tank);
    scene.add(o2HoseGroup);

    // Simulation state
    let elapsedSec = 0;
    let extinguished = false;
    let lastBurnNonce = stateRef.current.burnNonce;
    let lastReportAt = 0;

    const clearColor = new THREE.Color("#7dd3fc");
    const milkyColor = new THREE.Color("#f8fafc");
    const jarScaleGoal = new THREE.Vector3(1, 1, 1);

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

      if (st.burnNonce !== lastBurnNonce) {
        lastBurnNonce = st.burnNonce;
        elapsedSec = 0;
        extinguished = false;
        lastReportAt = 0;
      }

      // Physical bell jar scale matches 250 / 500 / 750 / 1000 mL
      const scaleTarget =
        st.jarVolumeMl <= 250
          ? 0.78
          : st.jarVolumeMl <= 500
            ? 0.94
            : st.jarVolumeMl <= 750
              ? 1.08
              : 1.22;
      jarScaleGoal.setScalar(scaleTarget);
      jarGroup.scale.lerp(jarScaleGoal, Math.min(1, dt * 6));

      // Lid opens up in 'open-top' mode
      const lidTargetY = st.oxygenMode === "open-top" ? 2.92 : 2.34;
      jarLid.position.y += (lidTargetY - jarLid.position.y) * Math.min(1, dt * 6);
      jarLid.rotation.z = st.oxygenMode === "open-top" ? 0.35 : 0;
      o2HoseGroup.visible = st.oxygenMode === "oxygen-injected";

      // Compute expected max burn duration (matches grade6.ts: 250->6s, 500->12s, 750->18s, 1000->24s)
      const baseMaxSec = st.jarVolumeMl * 0.024;
      const maxBurnSec =
        st.oxygenMode === "oxygen-injected"
          ? baseMaxSec * 1.85
          : st.oxygenMode === "open-top"
            ? 999
            : baseMaxSec;

      if (st.isBurning && !extinguished) {
        elapsedSec += dt;
        if (st.oxygenMode !== "open-top" && elapsedSec >= maxBurnSec) {
          elapsedSec = maxBurnSec;
          extinguished = true;
        }
      }

      const burnProgress =
        st.oxygenMode === "open-top"
          ? Math.min(1, elapsedSec / 18)
          : Math.min(1, elapsedSec / Math.max(1, maxBurnSec));

      // Oxygen % drops from 21% -> 16% (or 40% -> 16% when O2 injected), stays 21% when open-top
      const startO2 = st.oxygenMode === "oxygen-injected" ? 40 : 21;
      const currentO2 =
        st.oxygenMode === "open-top"
          ? 20.8
          : Number((startO2 - (startO2 - 16) * burnProgress).toFixed(1));

      // Flame ratio: bright & steady while burning, shrinks rapidly in final 25% before extinguishing
      let flameRatio = 1.0;
      if (!st.isBurning && elapsedSec === 0) {
        flameRatio = 1.0;
      } else if (extinguished) {
        flameRatio = 0;
      } else if (st.oxygenMode === "open-top") {
        flameRatio = 1.0;
      } else if (burnProgress > 0.72) {
        flameRatio = Math.max(0.08, 1 - (burnProgress - 0.72) / 0.28);
      }

      const o2Boost = st.oxygenMode === "oxygen-injected" ? 1.25 : 1.0;
      const flicker = 1 + Math.sin(tNow * 19) * 0.07 + Math.cos(tNow * 13) * 0.04;

      if (flameRatio > 0.01) {
        flameGroup.visible = true;
        flameGroup.scale.set(
          flameRatio * o2Boost,
          flameRatio * o2Boost * flicker,
          flameRatio * o2Boost
        );
        flamePointLight.intensity = 6.5 * flameRatio * o2Boost * flicker;
        outerFlameMat.color.set(
          st.oxygenMode === "oxygen-injected" ? "#fef08a" : "#fb923c"
        );
        smokeMat.opacity = 0;
      } else {
        flameGroup.visible = false;
        flamePointLight.intensity = 0;
        smokeMat.opacity = 0.45;
        smokePuffs.forEach((p, idx) => {
          p.position.y = 1.08 + ((tNow * 0.55 + idx * 0.28) % 1.35);
          p.position.x = Math.sin(tNow * 2 + idx) * 0.08;
        });
      }

      // Limewater turns milky white as CO2 accumulates from combustion
      const cloudiness =
        st.isBurning || elapsedSec > 0 ? Math.min(1, burnProgress * 1.15) : 0;
      limewaterMat.color.copy(clearColor).lerp(milkyColor, cloudiness);
      limewaterMat.opacity = 0.42 + cloudiness * 0.54;

      // Water condensation droplets bead on upper inner glass wall
      const condensation =
        st.isBurning || elapsedSec > 0 ? Math.min(1, burnProgress * 1.1) : 0;
      dropletMat.opacity = condensation * 0.82;
      const dropScale = 0.35 + condensation * 0.85;
      droplets.forEach((d) => {
        d.scale.set(0.7 * dropScale, 1.2 * dropScale, 0.7 * dropScale);
      });

      if (st.isBurning && (elapsedSec - lastReportAt >= 0.12 || extinguished)) {
        lastReportAt = elapsedSec;
        telemetryCbRef.current({
          elapsedSec: Number(elapsedSec.toFixed(1)),
          oxygenPct: currentO2,
          flameRatio: Number(flameRatio.toFixed(2)),
          limewaterCloudiness: Math.round(cloudiness * 100),
          condensationPct: Math.round(condensation * 100),
          extinguished,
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111018] sm:h-[410px]"
    />
  );
}
