"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type SoundInstrument = "xylophone" | "drum" | "tuning-fork";

interface SoundWave3DCanvasProps {
  instrument: SoundInstrument;
  barLengthCm: number; // 10 | 15 | 20 | 25
  strikeForce: number; // 1 (약함) | 2 (보통) | 3 (강함)
  strikeNonce: number;
  resetViewNonce: number;
}

export function SoundWave3DCanvas({
  instrument,
  barLengthCm,
  strikeForce,
  strikeNonce,
  resetViewNonce,
}: SoundWave3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    instrument,
    barLengthCm,
    strikeForce,
    strikeNonce,
  });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { instrument, barLengthCm, strikeForce, strikeNonce };
  }, [instrument, barLengthCm, strikeForce, strikeNonce]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1120");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.3, 3.0, 6.2);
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
    controls.minDistance = 3.2;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.92));
    const keyLight = new THREE.DirectionalLight("#fff7ed", 1.15);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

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

    // Acoustic Lab Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.2, 0.22, 4.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // LIVE 3D OSCILLOSCOPE SINE WAVE DISPLAY BOARD (Back Wall z = -1.35)
    // =========================================================================
    const scopeBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 1.9, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.7 }))
    );
    scopeBoard.position.set(0, 2.25, -1.4);
    scene.add(scopeBoard);

    const WAVE_PTS = 48;
    const wavePositions = new Float32Array(WAVE_PTS * 3);
    const waveGeo = trackGeo(new THREE.BufferGeometry());
    waveGeo.setAttribute("position", new THREE.BufferAttribute(wavePositions, 3));
    const waveLine = new THREE.Line(
      waveGeo,
      trackMat(new THREE.LineBasicMaterial({ color: "#38bdf8" }))
    );
    waveLine.position.set(0, 2.25, -1.32);
    scene.add(waveLine);

    // 3D Wave Bead Nodes along Oscilloscope for vivid visibility on low-res screens
    const waveBeads: THREE.Mesh[] = [];
    const wBeadGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8));
    const wBeadMat = trackMat(new THREE.MeshBasicMaterial({ color: "#facc15" }));
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(wBeadGeo, wBeadMat);
      m.position.set(0, 2.25, -1.31);
      scene.add(m);
      waveBeads.push(m);
    }

    // =========================================================================
    // INSTRUMENT 1: 3D XYLOPHONE (4 Bars: 25cm, 20cm, 15cm, 10cm + Mallet)
    // =========================================================================
    const xyloGroup = new THREE.Group();
    const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.78 }));
    for (const rz of [-0.55, 0.55]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.22, 0.14)), woodMat);
      rail.position.set(0, 0.16, rz);
      xyloGroup.add(rail);
    }

    const barSpecs = [
      { cm: 25, x: -1.35, len: 2.0, color: "#ef4444" },
      { cm: 20, x: -0.45, len: 1.65, color: "#f59e0b" },
      { cm: 15, x: 0.45, len: 1.32, color: "#22c55e" },
      { cm: 10, x: 1.35, len: 0.98, color: "#38bdf8" },
    ];
    const xyloBars: Array<{ mesh: THREE.Mesh; cm: number; baseY: number }> = [];
    barSpecs.forEach((bs) => {
      const m = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.56, 0.12, bs.len)),
        trackMat(new THREE.MeshStandardMaterial({ color: bs.color, roughness: 0.35, metalness: 0.55 }))
      );
      m.position.set(bs.x, 0.36, 0);
      xyloGroup.add(m);
      xyloBars.push({ mesh: m, cm: bs.cm, baseY: 0.36 });
    });

    // Pivoting Wooden Mallet Striking Active Xylophone Bar
    const malletPivot = new THREE.Group();
    malletPivot.position.set(0, 0.95, 1.35);
    const malletStick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 8)),
      woodMat
    );
    malletStick.rotation.x = Math.PI / 2;
    malletStick.position.z = -0.68;
    const malletHead = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 12, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.45 }))
    );
    malletHead.position.z = -1.32;
    malletPivot.add(malletStick, malletHead);
    xyloGroup.add(malletPivot);
    scene.add(xyloGroup);

    // =========================================================================
    // INSTRUMENT 2: 3D DRUM WITH BOUNCING MILLET BEADS (북 + 좁쌀 떨림)
    // =========================================================================
    const drumGroup = new THREE.Group();
    const drumShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.18, 1.18, 0.92, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.55 }))
    );
    drumShell.position.y = 0.46;
    drumGroup.add(drumShell);

    const drumSkin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.72 }))
    );
    drumSkin.position.y = 0.93;
    drumGroup.add(drumSkin);

    const drumBeads: Array<{ mesh: THREE.Mesh; rx: number; rz: number; phase: number }> = [];
    const milletGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8));
    const milletMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.6 }));
    for (let i = 0; i < 16; i++) {
      const ang = i * 2.399;
      const rad = 0.15 + ((i % 5) / 5) * 0.72;
      const rx = Math.cos(ang) * rad;
      const rz = Math.sin(ang) * rad;
      const m = new THREE.Mesh(milletGeo, milletMat);
      m.position.set(rx, 0.99, rz);
      drumGroup.add(m);
      drumBeads.push({ mesh: m, rx, rz, phase: i * 0.8 });
    }
    scene.add(drumGroup);

    // =========================================================================
    // INSTRUMENT 3: 3D TUNING FORK ON RESONANCE BOX (소리굽쇠 + 음파 링)
    // =========================================================================
    const forkGroup = new THREE.Group();
    const resBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.48, 0.86)),
      woodMat
    );
    resBox.position.y = 0.24;
    forkGroup.add(resBox);

    const chromeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.2, metalness: 0.88 })
    );
    const forkStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.45, 12)), chromeMat);
    forkStem.position.y = 0.7;
    const forkBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.12, 0.12)), chromeMat);
    forkBase.position.y = 0.95;
    const prongL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 1.35, 0.12)), chromeMat);
    prongL.position.set(-0.29, 1.62, 0);
    const prongR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 1.35, 0.12)), chromeMat);
    prongR.position.set(0.29, 1.62, 0);
    forkGroup.add(forkStem, forkBase, prongL, prongR);

    // Concentric Sound Pressure Rings radiating outward
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    const soundRings: THREE.Mesh[] = [];
    for (let r = 0; r < 3; r++) {
      const rm = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.45, 0.52, 24)), ringMat);
      rm.position.set(0, 1.65, 0);
      forkGroup.add(rm);
      soundRings.push(rm);
    }
    scene.add(forkGroup);

    let strikeEnergy = 1.0; // Decays smoothly from 1 -> 0.18 so wave stays gently visible
    let lastStrikeNonce = stateRef.current.strikeNonce;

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
      const t = clock.elapsedTime;
      const st = stateRef.current;

      if (st.strikeNonce !== lastStrikeNonce) {
        lastStrikeNonce = st.strikeNonce;
        strikeEnergy = 1.0;
      } else {
        strikeEnergy = Math.max(0.28, strikeEnergy - dt * 0.35);
      }

      xyloGroup.visible = st.instrument === "xylophone";
      drumGroup.visible = st.instrument === "drum";
      forkGroup.visible = st.instrument === "tuning-fork";

      // Frequency factor: 10cm (523Hz -> dense high cycles) vs 25cm (262Hz -> wide low cycles)
      const waveCycles =
        st.barLengthCm <= 10
          ? 6.0
          : st.barLengthCm <= 15
            ? 4.5
            : st.barLengthCm <= 20
              ? 3.2
              : 2.2;
      const amplitude = (0.18 + st.strikeForce * 0.2) * strikeEnergy;

      // Update Live 3D Oscilloscope Sine Wave
      const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < WAVE_PTS; i++) {
        const u = i / (WAVE_PTS - 1);
        const x = -2.55 + u * 5.1;
        const y = Math.sin(u * Math.PI * 2 * waveCycles - t * (6 + waveCycles * 2)) * amplitude;
        posAttr.setXYZ(i, x, y, 0);
      }
      posAttr.needsUpdate = true;

      waveBeads.forEach((b, idx) => {
        const u = idx / (waveBeads.length - 1);
        const x = -2.55 + u * 5.1;
        const y =
          2.25 +
          Math.sin(u * Math.PI * 2 * waveCycles - t * (6 + waveCycles * 2)) *
            amplitude;
        b.position.set(x, y, -1.3);
      });

      // Animate Active Instrument
      if (st.instrument === "xylophone") {
        const activeBar =
          barSpecs.find((b) => b.cm === st.barLengthCm) ?? barSpecs[1];
        malletPivot.position.x += (activeBar.x - malletPivot.position.x) * Math.min(1, dt * 10);
        malletPivot.rotation.x = strikeEnergy > 0.72 ? (1 - strikeEnergy) * 1.4 - 0.32 : 0.25;

        xyloBars.forEach((xb) => {
          if (xb.cm === st.barLengthCm) {
            xb.mesh.position.y =
              xb.baseY + Math.sin(t * 48) * 0.035 * st.strikeForce * strikeEnergy;
          } else {
            xb.mesh.position.y = xb.baseY;
          }
        });
      } else if (st.instrument === "drum") {
        drumSkin.position.y = 0.93 + Math.sin(t * 42) * 0.025 * st.strikeForce * strikeEnergy;
        drumBeads.forEach((db) => {
          const hop = Math.abs(Math.sin(t * 14 + db.phase)) * (0.14 * st.strikeForce * strikeEnergy);
          db.mesh.position.set(db.rx, 0.99 + hop, db.rz);
        });
      } else {
        // Tuning fork prong vibration + expanding concentric sound rings
        const vib = Math.sin(t * 58) * 0.045 * st.strikeForce * strikeEnergy;
        prongL.position.x = -0.29 - vib;
        prongR.position.x = 0.29 + vib;
        ringMat.opacity = strikeEnergy * 0.55;
        soundRings.forEach((rm, idx) => {
          const rp = (t * 0.95 + idx / 3) % 1;
          rm.scale.setScalar(0.6 + rp * (1.2 + st.strikeForce * 0.55));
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1120] sm:h-[410px]"
    />
  );
}
