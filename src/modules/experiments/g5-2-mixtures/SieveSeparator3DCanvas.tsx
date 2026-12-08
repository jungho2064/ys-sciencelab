"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface SieveTelemetry {
  passedMilletG: number; // 0 or 20
  passedRedBeanG: number; // 0 or 20
  passedBlackBeanG: number; // 0 or 20
  totalPassedG: number; // 0, 20, 40, 60
  finished: boolean;
}

interface SieveSeparator3DCanvasProps {
  meshSizeMm: number; // 2..10
  isShaking: boolean;
  shakeNonce: number;
  resetViewNonce: number;
  onTelemetry: (t: SieveTelemetry) => void;
}

interface MixtureParticle {
  mesh: THREE.Mesh;
  diameterMm: number; // 1.8 (좁쌀), 5.5 (팥), 9.0 (검은콩)
  restX: number;
  restZ: number;
  bowlX: number;
  bowlY: number;
  bowlZ: number;
  fallDelay: number;
  hasPassed: boolean;
}

export function SieveSeparator3DCanvas({
  meshSizeMm,
  isShaking,
  shakeNonce,
  resetViewNonce,
  onTelemetry,
}: SieveSeparator3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ meshSizeMm, isShaking, shakeNonce });
  const telemetryCbRef = useRef(onTelemetry);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { meshSizeMm, isShaking, shakeNonce };
    telemetryCbRef.current = onTelemetry;
  }, [meshSizeMm, isShaking, shakeNonce, onTelemetry]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0e1522");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    const defaultCamPos = new THREE.Vector3(0.4, 3.35, 5.5);
    const defaultTarget = new THREE.Vector3(0, 1.25, 0);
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
    controls.maxDistance = 10.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    scene.add(new THREE.HemisphereLight("#e2e8f0", "#1e293b", 0.95));
    const keyLight = new THREE.DirectionalLight("#fff8eb", 1.2);
    keyLight.position.set(4, 7.5, 5);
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

    // Lab Bench Surface
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.6, 0.22, 4.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }))
    );
    bench.position.y = -0.11;
    scene.add(bench);

    // =========================================================================
    // LOWER CATCH BOWL (받침 용기) — Wide open transparent collection basin
    // =========================================================================
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(0, 0.02, 0);

    const bowlBottom = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.52, 1.45, 0.1, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.55 }))
    );
    bowlBottom.position.y = 0.05;
    bowlGroup.add(bowlBottom);

    const bowlGlassWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.68, 1.52, 0.72, 28, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: "#94a3b8",
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    bowlGlassWall.position.y = 0.44;
    bowlGroup.add(bowlGlassWall);

    const bowlTopRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.68, 0.038, 10, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.35, metalness: 0.6 }))
    );
    bowlTopRim.rotation.x = Math.PI / 2;
    bowlTopRim.position.y = 0.8;
    bowlGroup.add(bowlTopRim);
    scene.add(bowlGroup);

    // Support Stand Pillars holding the Upper Sieve Frame above the Catch Bowl
    const standMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.5, metalness: 0.45 })
    );
    for (const sx of [-1.92, 1.92]) {
      const pillar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.065, 0.08, 2.05, 12)),
        standMat
      );
      pillar.position.set(sx, 1.02, 0);
      scene.add(pillar);
    }

    // =========================================================================
    // UPPER SHAKING SIEVE (위쪽 체 / 거름망) at y = 1.95
    // =========================================================================
    const SIEVE_Y = 1.95;
    const SIEVE_R = 1.38;
    const sieveGroup = new THREE.Group();
    sieveGroup.position.set(0, SIEVE_Y, 0);

    const metalRimMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.3, metalness: 0.72 })
    );
    const sieveWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(SIEVE_R, SIEVE_R, 0.48, 28, 1, true)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#94a3b8",
          roughness: 0.35,
          metalness: 0.65,
          side: THREE.DoubleSide,
        })
      )
    );
    sieveWall.position.y = 0.22;
    sieveGroup.add(sieveWall);

    const sieveTopRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(SIEVE_R, 0.04, 10, 28)),
      metalRimMat
    );
    sieveTopRing.rotation.x = Math.PI / 2;
    sieveTopRing.position.y = 0.46;
    sieveGroup.add(sieveTopRing);

    // Ergonomic Sieve Wooden Handle on Right
    const sieveHandle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.075, 0.09, 1.05, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.7 }))
    );
    sieveHandle.rotation.z = Math.PI / 2;
    sieveHandle.position.set(SIEVE_R + 0.52, 0.24, 0);
    sieveGroup.add(sieveHandle);

    // Dynamic Wire Mesh Grid Container inside the Upper Sieve Bottom (y = 0)
    const meshGridGroup = new THREE.Group();
    sieveGroup.add(meshGridGroup);

    const wireMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.35, metalness: 0.75 })
    );
    let currentWireMeshes: THREE.Mesh[] = [];

    const rebuildWireMesh = (mm: number) => {
      currentWireMeshes.forEach((m) => {
        meshGridGroup.remove(m);
        m.geometry.dispose();
      });
      currentWireMeshes = [];

      // Higher mm = wider spacing (fewer wires) so students clearly see larger holes!
      // mm 2 -> 13 lines, mm 4 -> 9 lines, mm 7 -> 6 lines, mm 10 -> 4 lines
      const linesPerAxis = Math.max(4, Math.round(15 - mm * 1.1));
      const wireRadius = mm <= 3 ? 0.012 : 0.016;
      const step = (SIEVE_R * 1.92) / linesPerAxis;

      for (let i = -Math.floor(linesPerAxis / 2); i <= Math.floor(linesPerAxis / 2); i++) {
        const offset = i * step;
        if (Math.abs(offset) >= SIEVE_R - 0.05) continue;
        const chord = 2 * Math.sqrt(Math.max(0.01, SIEVE_R * SIEVE_R - offset * offset));

        const barX = new THREE.Mesh(
          new THREE.CylinderGeometry(wireRadius, wireRadius, chord, 6),
          wireMat
        );
        barX.rotation.z = Math.PI / 2;
        barX.position.set(0, 0, offset);
        meshGridGroup.add(barX);
        currentWireMeshes.push(barX);

        const barZ = new THREE.Mesh(
          new THREE.CylinderGeometry(wireRadius, wireRadius, chord, 6),
          wireMat
        );
        barZ.rotation.x = Math.PI / 2;
        barZ.position.set(offset, 0, 0);
        meshGridGroup.add(barZ);
        currentWireMeshes.push(barZ);
      }
    };

    rebuildWireMesh(stateRef.current.meshSizeMm);
    scene.add(sieveGroup);

    // =========================================================================
    // 3 SOLID MIXTURE GRAINS: 좁쌀(1.8mm), 팥(5.5mm), 검은콩(9.0mm)
    // =========================================================================
    const particles: MixtureParticle[] = [];
    const grainTypes = [
      {
        diameterMm: 1.8, // 좁쌀
        count: 34,
        radius: 0.055,
        scaleY: 1.0,
        color: "#facc15",
      },
      {
        diameterMm: 5.5, // 팥
        count: 22,
        radius: 0.1,
        scaleY: 0.78,
        color: "#b91c1c",
      },
      {
        diameterMm: 9.0, // 검은콩
        count: 14,
        radius: 0.145,
        scaleY: 0.85,
        color: "#1e1b4b",
      },
    ];

    grainTypes.forEach((gt, typeIdx) => {
      const geo = trackGeo(new THREE.SphereGeometry(gt.radius, 12, 10));
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: gt.color,
          roughness: gt.diameterMm === 9.0 ? 0.28 : 0.65,
        })
      );
      for (let i = 0; i < gt.count; i++) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(1, gt.scaleY, 1.12);
        const ang = (i * 2.399) + typeIdx * 1.1;
        const rad = 0.12 + ((i % 7) / 7) * 0.96;
        const rx = Math.cos(ang) * rad;
        const rz = Math.sin(ang) * rad;
        const bx = Math.cos(ang + 0.3) * (0.14 + ((i % 6) / 6) * 1.08);
        const bz = Math.sin(ang + 0.3) * (0.14 + ((i % 6) / 6) * 1.08);
        const by = 0.14 + gt.radius * gt.scaleY + (typeIdx * 0.06) + (i % 2) * 0.04;

        mesh.position.set(rx, SIEVE_Y + gt.radius + (typeIdx * 0.04), rz);
        scene.add(mesh);

        particles.push({
          mesh,
          diameterMm: gt.diameterMm,
          restX: rx,
          restZ: rz,
          bowlX: bx,
          bowlY: by,
          bowlZ: bz,
          fallDelay: 0.15 + (i / gt.count) * 1.55,
          hasPassed: false,
        });
      }
    });

    let lastMeshMm = stateRef.current.meshSizeMm;
    let lastShakeNonce = stateRef.current.shakeNonce;
    let shakeElapsed = 0;
    let shakeDone = false;

    const resetParticlesToSieve = () => {
      shakeElapsed = 0;
      shakeDone = false;
      particles.forEach((p, idx) => {
        p.hasPassed = false;
        const yOff = p.diameterMm > 7 ? 0.17 : p.diameterMm > 4 ? 0.11 : 0.06;
        p.mesh.position.set(p.restX, SIEVE_Y + yOff + (idx % 2) * 0.03, p.restZ);
      });
      sieveGroup.position.x = 0;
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
      const st = stateRef.current;

      if (st.meshSizeMm !== lastMeshMm) {
        lastMeshMm = st.meshSizeMm;
        rebuildWireMesh(st.meshSizeMm);
        resetParticlesToSieve();
      }

      if (st.shakeNonce !== lastShakeNonce) {
        lastShakeNonce = st.shakeNonce;
        resetParticlesToSieve();
      }

      if (st.isShaking && !shakeDone) {
        shakeElapsed += dt;
        const shakeX = Math.sin(shakeElapsed * 28) * 0.16;
        sieveGroup.position.x = shakeX;

        particles.forEach((p, idx) => {
          const canPass = p.diameterMm <= st.meshSizeMm;
          if (canPass && shakeElapsed >= p.fallDelay) {
            // Fall through the upper wire mesh into the lower catch bowl!
            p.mesh.position.y = Math.max(p.bowlY, p.mesh.position.y - dt * 3.8);
            p.mesh.position.x += (p.bowlX - p.mesh.position.x) * Math.min(1, dt * 4);
            p.mesh.position.z += (p.bowlZ - p.mesh.position.z) * Math.min(1, dt * 4);
            if (p.mesh.position.y <= p.bowlY + 0.01) {
              p.hasPassed = true;
            }
          } else {
            // Stay trapped on top of the upper wire mesh and bounce slightly with shaking
            const bounce = Math.abs(Math.sin(shakeElapsed * 22 + idx)) * 0.07;
            const yOff = p.diameterMm > 7 ? 0.16 : p.diameterMm > 4 ? 0.1 : 0.06;
            p.mesh.position.x = p.restX + shakeX;
            p.mesh.position.y = SIEVE_Y + yOff + bounce;
            p.mesh.position.z = p.restZ;
          }
        });

        if (shakeElapsed >= 2.4) {
          shakeDone = true;
          sieveGroup.position.x = 0;
          const passedMilletG = st.meshSizeMm >= 2 ? 20 : 0;
          const passedRedBeanG = st.meshSizeMm >= 6 ? 20 : 0;
          const passedBlackBeanG = st.meshSizeMm >= 9 ? 20 : 0;
          telemetryCbRef.current({
            passedMilletG,
            passedRedBeanG,
            passedBlackBeanG,
            totalPassedG: passedMilletG + passedRedBeanG + passedBlackBeanG,
            finished: true,
          });
        }
      } else if (!st.isShaking) {
        sieveGroup.position.x += (0 - sieveGroup.position.x) * Math.min(1, dt * 8);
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
      currentWireMeshes.forEach((m) => m.geometry.dispose());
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1522] sm:h-[410px]"
    />
  );
}
