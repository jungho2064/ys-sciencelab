"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type OrbitSeason = "spring" | "summer" | "autumn" | "winter";

export const SEASON_ORBIT_META: Record<
  OrbitSeason,
  {
    label: string;
    orbitAngleRad: number;
    constellationName: string;
    constellationColor: string;
    stars: Array<[number, number]>;
    edges: Array<[number, number]>;
  }
> = {
  spring: {
    label: "봄 (사자자리)",
    orbitAngleRad: 0,
    constellationName: "사자자리",
    constellationColor: "#38bdf8",
    stars: [
      [-0.9, 0.3],
      [-0.5, 0.65],
      [-0.1, 0.45],
      [0.2, 0.0],
      [0.85, -0.15],
      [0.65, -0.55],
      [-0.35, -0.45],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  summer: {
    label: "여름 (거문고·백조자리)",
    orbitAngleRad: Math.PI / 2,
    constellationName: "거문고·백조자리",
    constellationColor: "#34d399",
    stars: [
      [0, 0.75],
      [0, 0.15],
      [0, -0.65],
      [-0.75, 0.1],
      [0.75, 0.2],
      [0.55, 0.65],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
      [0, 5],
    ],
  },
  autumn: {
    label: "가을 (페가수스자리)",
    orbitAngleRad: Math.PI,
    constellationName: "페가수스자리",
    constellationColor: "#fbbf24",
    stars: [
      [-0.55, 0.55],
      [0.55, 0.5],
      [0.5, -0.5],
      [-0.5, -0.55],
      [0.95, 0.78],
      [-0.92, -0.78],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [1, 4],
      [3, 5],
    ],
  },
  winter: {
    label: "겨울 (오리온자리)",
    orbitAngleRad: (Math.PI * 3) / 2,
    constellationName: "오리온자리",
    constellationColor: "#c084fc",
    stars: [
      [-0.55, 0.72],
      [0.52, 0.68],
      [-0.24, 0.04],
      [0.0, 0.0],
      [0.24, -0.04],
      [-0.52, -0.72],
      [0.58, -0.66],
    ],
    edges: [
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [0, 1],
      [5, 6],
    ],
  },
};

interface EarthMoon3DCanvasProps {
  season: OrbitSeason;
  earthHour: number; // 0..24
  lunarDay: number; // 1..29
  autoRotate: boolean;
  resetViewNonce: number;
  onHourTick?: (nextHour: number) => void;
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Deep ocean
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, 512, 256);

    // Continents (simplified crisp low-poly globe aesthetic)
    ctx.fillStyle = "#22c55e";
    // Eurasia
    ctx.beginPath();
    ctx.ellipse(330, 82, 92, 42, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Korea peninsula highlight
    ctx.fillStyle = "#facc15";
    ctx.fillRect(392, 84, 10, 16);

    // Africa
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.ellipse(275, 145, 36, 48, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Americas
    ctx.beginPath();
    ctx.ellipse(125, 86, 46, 36, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(156, 168, 28, 46, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Australia
    ctx.beginPath();
    ctx.ellipse(418, 176, 28, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Polar caps
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 240, 512, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConstellationLabel(text: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(10, 16, 34, 0.88)";
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 60);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 26px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function EarthMoon3DCanvas({
  season,
  earthHour,
  lunarDay,
  autoRotate,
  resetViewNonce,
  onHourTick,
}: EarthMoon3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ season, earthHour, lunarDay, autoRotate });
  const hourTickRef = useRef(onHourTick);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { season, earthHour, lunarDay, autoRotate };
    hourTickRef.current = onHourTick;
  }, [season, earthHour, lunarDay, autoRotate, onHourTick]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#050914");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0, 7.6, 10.6);
    const defaultTarget = new THREE.Vector3(0, 0, 0);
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
    controls.minDistance = 4.2;
    controls.maxDistance = 18.0;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Real heliocentric lighting: bright PointLight inside the Sun + faint cosmic ambient
    scene.add(new THREE.AmbientLight("#334155", 0.35));
    const sunLight = new THREE.PointLight("#fff7d6", 46, 40, 1.35);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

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

    // Subtle Starfield Background Points
    const starPositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const r = 14 + (i % 7) * 1.4;
      const theta = i * 2.399;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 260));
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starField = new THREE.Points(
      starGeo,
      trackMat(new THREE.PointsMaterial({ color: "#cbd5e1", size: 0.12 }))
    );
    scene.add(starField);

    // Central 3D Sun
    const sunMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.05, 22, 18)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#fbbf24",
        })
      )
    );
    scene.add(sunMesh);

    const sunHalo = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.26, 18, 14)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#f59e0b",
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        })
      )
    );
    scene.add(sunHalo);

    // Earth Orbit Ring around Sun
    const ORBIT_R = 3.85;
    const orbitRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(ORBIT_R - 0.03, ORBIT_R + 0.03, 48)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#38bdf8",
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide,
        })
      )
    );
    orbitRing.rotation.x = Math.PI / 2;
    scene.add(orbitRing);

    // 4 Seasonal 3D Constellations on Outer Celestial Ring (R = 7.4)
    const constellationGroups: Record<OrbitSeason, { lineMat: THREE.LineBasicMaterial }> =
      {} as Record<OrbitSeason, { lineMat: THREE.LineBasicMaterial }>;

    (Object.keys(SEASON_ORBIT_META) as OrbitSeason[]).forEach((key) => {
      const meta = SEASON_ORBIT_META[key];
      const ang = meta.orbitAngleRad;
      const cGroup = new THREE.Group();
      // Place directly outward along the midnight vector from Sun -> Earth
      cGroup.position.set(Math.cos(ang) * 7.2, 0.35, -Math.sin(ang) * 7.2);
      cGroup.lookAt(0, 0.35, 0);

      const starNodeMat = trackMat(
        new THREE.MeshBasicMaterial({ color: meta.constellationColor })
      );
      const starNodeGeo = trackGeo(new THREE.SphereGeometry(0.09, 8, 8));
      meta.stars.forEach(([sx, sy]) => {
        const sMesh = new THREE.Mesh(starNodeGeo, starNodeMat);
        sMesh.position.set(sx * 1.15, sy * 1.15, 0);
        cGroup.add(sMesh);
      });

      const linePts: number[] = [];
      meta.edges.forEach(([a, b]) => {
        const sa = meta.stars[a];
        const sb = meta.stars[b];
        linePts.push(sa[0] * 1.15, sa[1] * 1.15, 0, sb[0] * 1.15, sb[1] * 1.15, 0);
      });
      const lineGeo = trackGeo(new THREE.BufferGeometry());
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
      const lineMat = trackMat(
        new THREE.LineBasicMaterial({
          color: meta.constellationColor,
          transparent: true,
          opacity: 0.45,
        })
      );
      cGroup.add(new THREE.LineSegments(lineGeo, lineMat));
      constellationGroups[key] = { lineMat };

      const lblTex = createConstellationLabel(
        meta.constellationName,
        meta.constellationColor
      );
      disposableTexs.push(lblTex);
      const lbl = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(2.1, 0.52)),
        trackMat(new THREE.MeshBasicMaterial({ map: lblTex }))
      );
      lbl.position.set(0, -1.25, 0);
      cGroup.add(lbl);

      scene.add(cGroup);
    });

    // Earth-Moon System Pivot placed on Earth's orbit
    const earthSystemGroup = new THREE.Group();
    scene.add(earthSystemGroup);

    // 23.5° Tilted Earth Axis Group
    const earthTiltGroup = new THREE.Group();
    earthTiltGroup.rotation.z = (-23.5 * Math.PI) / 180;
    earthSystemGroup.add(earthTiltGroup);

    // Earth Axis Pole
    const axisRod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.95, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#94a3b8" }))
    );
    earthTiltGroup.add(axisRod);

    // Earth Globe with Continent Texture
    const earthTex = createEarthTexture();
    disposableTexs.push(earthTex);
    const earthMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.68, 24, 18)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: earthTex,
          roughness: 0.72,
          metalness: 0.05,
        })
      )
    );
    earthTiltGroup.add(earthMesh);

    // Red Observer Marker Pin on Korea (mid-northern latitude)
    const koreaPin = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.075, 0.24, 10)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#ef4444",
          emissive: "#b91c1c",
          emissiveIntensity: 0.7,
        })
      )
    );
    // Position on surface facing +X at 37°N
    const latRad = (37 * Math.PI) / 180;
    const pinR = 0.76;
    koreaPin.position.set(
      pinR * Math.cos(latRad),
      pinR * Math.sin(latRad),
      0
    );
    koreaPin.rotation.z = -(Math.PI / 2 - latRad);
    earthMesh.add(koreaPin);

    // Moon Local Orbit Ring around Earth
    const MOON_ORBIT_R = 1.48;
    const moonOrbitRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(MOON_ORBIT_R - 0.018, MOON_ORBIT_R + 0.018, 42)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#e2e8f0",
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        })
      )
    );
    moonOrbitRing.rotation.x = Math.PI / 2;
    earthSystemGroup.add(moonOrbitRing);

    // 3D Moon Sphere (lit directly by Sun PointLight)
    const moonMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.24, 18, 14)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#e2e8f0",
          roughness: 0.88,
          metalness: 0.02,
        })
      )
    );
    earthSystemGroup.add(moonMesh);

    let currentOrbitAngle = SEASON_ORBIT_META[stateRef.current.season].orbitAngleRad;
    let simHourAccum = stateRef.current.earthHour;
    let lastTickEmit = 0;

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
      const targetOrbit = SEASON_ORBIT_META[st.season].orbitAngleRad;

      // Smoothly revolve Earth along shortest angular arc
      let diff = targetOrbit - currentOrbitAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentOrbitAngle += diff * Math.min(1, dt * 4.5);

      const ex = Math.cos(currentOrbitAngle) * ORBIT_R;
      const ez = -Math.sin(currentOrbitAngle) * ORBIT_R;
      earthSystemGroup.position.set(ex, 0, ez);

      // Update Earth rotation (West -> East = counter-clockwise from North Pole)
      if (st.autoRotate) {
        simHourAccum = (simHourAccum + dt * 3.6) % 24;
        lastTickEmit += dt;
        if (lastTickEmit > 0.2) {
          lastTickEmit = 0;
          hourTickRef.current?.(Math.floor(simHourAccum));
        }
      } else {
        simHourAccum = st.earthHour;
      }

      // Align hour 12 (noon) so Korea pin faces directly toward Sun (-ex, -ez)
      const sunDirAngle = Math.atan2(-ez, -ex);
      const hourOffset = ((simHourAccum - 12) / 24) * Math.PI * 2;
      earthMesh.rotation.y = -sunDirAngle + hourOffset;

      // Place Moon relative to Earth-Sun line:
      // Lunar Day 1 (삭): between Earth and Sun (toward Sun)
      // Lunar Day 8 (상현): 90° counter-clockwise
      // Lunar Day 15 (보름): opposite Sun (Earth between Sun and Moon)
      const phaseFrac = ((st.lunarDay - 1) / 29) * Math.PI * 2;
      const moonAngle = Math.atan2(-ez, -ex) - phaseFrac;
      moonMesh.position.set(
        Math.cos(moonAngle) * MOON_ORBIT_R,
        0,
        Math.sin(moonAngle) * MOON_ORBIT_R
      );

      // Highlight active season constellation
      (Object.keys(constellationGroups) as OrbitSeason[]).forEach((k) => {
        constellationGroups[k].lineMat.opacity = k === st.season ? 0.95 : 0.25;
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050914] sm:h-[410px]"
    />
  );
}
