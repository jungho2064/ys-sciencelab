"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Orbit, Sparkles, Maximize2 } from "lucide-react";
import { buildChemistryScene } from "./scenes/chemistryScenes";
import { buildEarthBioScene } from "./scenes/earthBioScenes";
import { buildPhysicsScene } from "./scenes/physicsScenes";
import type { Lab3DStateProps, SceneUpdateFn } from "./scenes/sceneShared";

export type { Lab3DStateProps };

export function Lab3DCanvas(props: Lab3DStateProps) {
  const {
    preset,
    minX = 0,
    maxX = 100,
    hudTitle,
    hudSubtitle,
    heightClassName = "h-[330px] sm:h-[380px]",
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const resetCamRef = useRef<(() => void) | null>(null);

  const liveStateRef = useRef<Lab3DStateProps>(props);
  const autoRotateRef = useRef<boolean>(autoRotate);

  useEffect(() => {
    liveStateRef.current = props;
    autoRotateRef.current = autoRotate;
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      window.requestAnimationFrame(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const isWidePreset =
      preset === "optics" ||
      preset === "ramp-car" ||
      preset === "animal-motion" ||
      preset.startsWith("astronomy");

    const defaultCamPos = isWidePreset
      ? new THREE.Vector3(0, 1.9, 6.2)
      : new THREE.Vector3(0.45, 1.65, 4.9);
    const defaultTarget =
      preset === "spring"
        ? new THREE.Vector3(0, 0.5, 0)
        : new THREE.Vector3(0, 0.15, 0);

    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // 눈부신 반사가 없는 균형 잡힌 중립 3점 조명
    const ambient = new THREE.AmbientLight(0xf1f5f9, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(3.5, 6.5, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.55);
    fillLight.position.set(-4.0, 2.5, 3.0);
    scene.add(fillLight);

    // 무광 실험실 원형 작업대
    if (!preset.startsWith("astronomy")) {
      const tableMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 3.55, 0.2, 64),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.12,
          roughness: 0.88,
        })
      );
      tableMesh.position.y = -1.16;
      scene.add(tableMesh);
    }

    const apparatus = new THREE.Group();
    scene.add(apparatus);

    const disposableTextures: THREE.Texture[] = [];
    const buildCtx = { apparatus, disposableTextures, minX, maxX };

    const updateSceneDynamic: SceneUpdateFn =
      buildChemistryScene(preset, buildCtx) ??
      buildPhysicsScene(preset, buildCtx) ??
      buildEarthBioScene(preset, buildCtx) ??
      (() => {});

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current) {
        apparatus.rotation.y = Math.sin(elapsed * 0.25) * 0.22;
      }

      updateSceneDynamic(elapsed, liveStateRef.current);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w / h === 0 ? 1 : w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          obj.material.dispose();
        }
      });

      for (const tex of disposableTextures) {
        tex.dispose();
      }
      renderer.dispose();
    };
  }, [preset, minX, maxX]);

  if (webglError) {
    return (
      <div
        className={`relative flex ${heightClassName} w-full flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 p-6 text-center text-slate-300`}
      >
        <Sparkles className="h-8 w-8 text-sky-400" />
        <p className="mt-2 text-sm font-bold">
          3D WebGL 가속이 제한된 기기입니다. 데이터 측정 및 그래프 기능은 동일하게 사용할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070c1a]">
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-slate-900/85 px-3 py-1 text-[11px] font-black tracking-wide text-sky-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          3D 실험 장치
        </span>
        {hudTitle && (
          <span className="rounded-full border border-white/10 bg-slate-900/85 px-3 py-1 text-[11px] font-bold text-slate-200">
            {hudTitle}
          </span>
        )}
      </div>

      {/* 우측 상단 3D 카메라 컨트롤 */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
            autoRotate
              ? "border-sky-400/40 bg-sky-500/20 text-sky-200"
              : "border-white/15 bg-slate-900/85 text-slate-300 hover:bg-slate-800"
          }`}
          title="자동 좌우 흔들림 회전 켜기/끄기"
        >
          <Orbit className="h-3.5 w-3.5" />
          {autoRotate ? "회전 중" : "정면 고정"}
        </button>
        <button
          type="button"
          onClick={() => resetCamRef.current?.()}
          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900/85 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-200 transition hover:bg-slate-800"
          title="카메라 정면 시점으로 초기화"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          시점 초기화
        </button>
      </div>

      <div
        ref={mountRef}
        className={`${heightClassName} w-full cursor-grab active:cursor-grabbing`}
      />

      <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-slate-300">
          <Maximize2 className="h-3 w-3 text-sky-400" />
          드래그: 360° 관찰 · 휠: 확대/축소
        </span>
        {hudSubtitle && (
          <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 font-bold text-amber-300">
            {hudSubtitle}
          </span>
        )}
      </div>
    </div>
  );
}
