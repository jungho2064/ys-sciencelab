"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type TelescopeTarget = "moon" | "saturn" | "jupiter" | "polaris";

interface NightSkyDome3DCanvasProps {
  observeHour: number; // 19..28 (19시..다음날 04시)
  azimuthDeg: number; // 0(북), 90(동), 180(남), 270(서)
  lunarDay: number; // 1..29
  target: TelescopeTarget;
  resetViewNonce: number;
}

function createCardinalTexture(label: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 60);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 32px 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 64, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function NightSkyDome3DCanvas({
  observeHour,
  azimuthDeg,
  lunarDay,
  target,
  resetViewNonce,
}: NightSkyDome3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ observeHour, azimuthDeg, lunarDay, target });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { observeHour, azimuthDeg, lunarDay, target };
  }, [observeHour, azimuthDeg, lunarDay, target]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#040814");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0, 4.8, 8.6);
    const defaultTarget = new THREE.Vector3(0, 1.8, 0);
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
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.AmbientLight("#94a3b8", 0.55));
    const dirLight = new THREE.DirectionalLight("#e2e8f0", 0.85);
    dirLight.position.set(3, 6, 4);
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

    // Circular Observatory Ground Lawn + Cardinal N/E/S/W Markers
    const DOME_R = 5.4;
    const ground = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(DOME_R, DOME_R + 0.15, 0.2, 36)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0f2419", roughness: 0.92 }))
    );
    ground.position.y = -0.1;
    scene.add(ground);

    // Translucent Wireframe Celestial Dome Hemisphere (천구 돔)
    const domeWire = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(DOME_R, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#1e3a8a",
          wireframe: true,
          transparent: true,
          opacity: 0.22,
        })
      )
    );
    scene.add(domeWire);

    // Cardinal Direction Plaques: N(-Z), E(+X), S(+Z), W(-X)
    const cardinals: Array<{ text: string; pos: [number, number, number]; color: string }> = [
      { text: "북 (N)", pos: [0, 0.45, -DOME_R + 0.3], color: "#f43f5e" },
      { text: "동 (E)", pos: [DOME_R - 0.3, 0.45, 0], color: "#38bdf8" },
      { text: "남 (S)", pos: [0, 0.45, DOME_R - 0.3], color: "#facc15" },
      { text: "서 (W)", pos: [-DOME_R + 0.3, 0.45, 0], color: "#a78bfa" },
    ];
    cardinals.forEach((c) => {
      const tex = createCardinalTexture(c.text, c.color);
      disposableTexs.push(tex);
      const mesh = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(1.15, 0.56)),
        trackMat(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }))
      );
      mesh.position.set(c.pos[0], c.pos[1], c.pos[2]);
      mesh.lookAt(0, 0.45, 0);
      scene.add(mesh);
    });

    // =========================================================================
    // CENTER: 3D ASTRONOMICAL TELESCOPE ON TRIPOD (rotates to azimuthDeg!)
    // =========================================================================
    const tripodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.55, metalness: 0.45 })
    );
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 8)), tripodMat);
      leg.position.set(Math.cos(ang) * 0.35, 0.62, Math.sin(ang) * 0.35);
      leg.rotation.z = Math.cos(ang) * 0.25;
      leg.rotation.x = -Math.sin(ang) * 0.25;
      scene.add(leg);
    }

    const telescopeYawPivot = new THREE.Group();
    telescopeYawPivot.position.set(0, 1.25, 0);
    const tubePivot = new THREE.Group();
    const scopeTube = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 1.45, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.35 }))
    );
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.z = -0.3;
    tubePivot.add(scopeTube);

    const sightLaser = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 4.2, 6)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#38bdf8",
          transparent: true,
          opacity: 0.45,
        })
      )
    );
    sightLaser.rotation.x = Math.PI / 2;
    sightLaser.position.z = -2.4;
    tubePivot.add(sightLaser);
    tubePivot.rotation.x = 0.55;
    telescopeYawPivot.add(tubePivot);
    scene.add(telescopeYawPivot);

    // =========================================================================
    // NORTH CELESTIAL POLE (북극성) + ROTATING BIG DIPPER & CASSIOPEIA (북두칠성·카시오페이아)
    // =========================================================================
    const northPolePivot = new THREE.Group();
    // Place Polaris in Northern sky (-Z) at 37° altitude on dome
    const poleAltRad = (37 * Math.PI) / 180;
    northPolePivot.position.set(
      0,
      Math.sin(poleAltRad) * (DOME_R - 0.35),
      -Math.cos(poleAltRad) * (DOME_R - 0.35)
    );
    northPolePivot.lookAt(0, 0, 0);

    // Polaris Star
    const polaris = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.15, 12, 10)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fef08a" }))
    );
    northPolePivot.add(polaris);

    const makeConstellation = (
      pts: Array<[number, number]>,
      edges: Array<[number, number]>,
      color: string
    ) => {
      const g = new THREE.Group();
      const sMat = trackMat(new THREE.MeshBasicMaterial({ color }));
      const sGeo = trackGeo(new THREE.SphereGeometry(0.085, 8, 8));
      pts.forEach(([px, py]) => {
        const s = new THREE.Mesh(sGeo, sMat);
        s.position.set(px, py, 0);
        g.add(s);
      });
      const coords: number[] = [];
      edges.forEach(([a, b]) => {
        coords.push(pts[a][0], pts[a][1], 0, pts[b][0], pts[b][1], 0);
      });
      const lGeo = trackGeo(new THREE.BufferGeometry());
      lGeo.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
      g.add(
        new THREE.LineSegments(
          lGeo,
          trackMat(new THREE.LineBasicMaterial({ color }))
        )
      );
      return g;
    };

    // Big Dipper (북두칠성) on one side of Polaris
    const bigDipper = makeConstellation(
      [
        [-1.8, 0.9],
        [-1.35, 1.05],
        [-0.95, 0.85],
        [-0.55, 0.65],
        [-0.5, 0.25],
        [-0.05, 0.22],
        [-0.02, 0.66],
      ],
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 3],
      ],
      "#38bdf8"
    );
    // Cassiopeia (카시오페이아자리 W-shape) opposite Polaris
    const cassiopeia = makeConstellation(
      [
        [0.65, -0.55],
        [1.0, -0.95],
        [1.35, -0.62],
        [1.68, -0.98],
        [2.0, -0.52],
      ],
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
      ],
      "#f472b6"
    );
    northPolePivot.add(bigDipper, cassiopeia);
    scene.add(northPolePivot);

    // =========================================================================
    // SOUTHERN ECLIPTIC ARC: 3D MOON + SATURN (RINGED) + JUPITER
    // =========================================================================
    const moonMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fef08a",
        emissive: "#ca8a04",
        emissiveIntensity: 0.4,
        roughness: 0.7,
      })
    );
    const moonMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 18, 14)), moonMat);
    scene.add(moonMesh);

    // Saturn with 3D Equatorial Rings in SE-South Sky
    const saturnGroup = new THREE.Group();
    const satBody = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.24, 16, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fcd34d" }))
    );
    const satRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.32, 0.56, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#fde68a",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.82,
        })
      )
    );
    satRing.rotation.x = Math.PI / 2.6;
    saturnGroup.add(satBody, satRing);
    scene.add(saturnGroup);

    // Jupiter in SW-South Sky
    const jupiterMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.28, 16, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: "#fb923c" }))
    );
    scene.add(jupiterMesh);

    // Background Dome Stars
    const starPts = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      const az = i * 2.399;
      const alt = 0.15 + ((i % 13) / 13) * 1.25;
      const r = DOME_R - 0.12;
      starPts[i * 3] = r * Math.cos(alt) * Math.sin(az);
      starPts[i * 3 + 1] = r * Math.sin(alt);
      starPts[i * 3 + 2] = -r * Math.cos(alt) * Math.cos(az);
    }
    const bgStarGeo = trackGeo(new THREE.BufferGeometry());
    bgStarGeo.setAttribute("position", new THREE.BufferAttribute(starPts, 3));
    scene.add(
      new THREE.Points(
        bgStarGeo,
        trackMat(new THREE.PointsMaterial({ color: "#cbd5e1", size: 0.1 }))
      )
    );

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

      // 1. Rotate North Constellations counter-clockwise 15° per hour around Polaris!
      const hourOffset = st.observeHour - 21; // 21:00 baseline
      const targetStarRot = (hourOffset * 15 * Math.PI) / 180;
      northPolePivot.rotation.z +=
        (targetStarRot - northPolePivot.rotation.z) * Math.min(1, dt * 6);

      // 2. Position Moon along East(+X) -> South(+Z) -> West(-X) diurnal arc
      // Shift slightly earlier/later with lunarDay
      const moonHourAngle = ((st.observeHour - 19) / 10) * Math.PI; // 0(East)..PI/2(South)..PI(West)
      const moonR = DOME_R - 0.45;
      const moonAlt = Math.max(0.18, Math.sin(moonHourAngle) * 1.15);
      moonMesh.position.set(
        Math.cos(moonHourAngle) * moonR * Math.cos(moonAlt * 0.45),
        Math.sin(moonAlt) * moonR,
        Math.sin(moonHourAngle) * moonR * 0.72
      );
      const litFrac = (1 - Math.cos(((st.lunarDay - 1) / 29.5) * Math.PI * 2)) / 2;
      moonMat.emissiveIntensity = 0.08 + litFrac * 0.78;
      moonMesh.scale.setScalar(0.8 + litFrac * 0.35);

      // 3. Position Saturn & Jupiter along Southern Ecliptic drifting West with time
      const satAngle = Math.min(Math.PI - 0.25, Math.max(0.25, 0.85 + hourOffset * 0.16));
      saturnGroup.position.set(
        Math.cos(satAngle) * (DOME_R - 0.5),
        1.65 + Math.sin(satAngle) * 2.1,
        Math.sin(satAngle) * (DOME_R - 1.2)
      );
      const jupAngle = Math.min(Math.PI - 0.2, Math.max(0.2, 2.05 + hourOffset * 0.16));
      jupiterMesh.position.set(
        Math.cos(jupAngle) * (DOME_R - 0.5),
        1.45 + Math.sin(jupAngle) * 2.1,
        Math.sin(jupAngle) * (DOME_R - 1.2)
      );

      // 4. Rotate 3D Telescope Tripod smoothly to selected azimuthDeg (0°=N(-Z), 90°=E(+X), 180°=S(+Z), 270°=W(-X))
      const targetYaw = -(st.azimuthDeg * Math.PI) / 180;
      let diff = targetYaw - telescopeYawPivot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      telescopeYawPivot.rotation.y += diff * Math.min(1, dt * 7);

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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#040814] sm:h-[410px]"
    />
  );
}
