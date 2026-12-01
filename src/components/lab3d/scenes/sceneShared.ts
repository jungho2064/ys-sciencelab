import * as THREE from "three";
import type { Lab3DScenePreset } from "@/modules/experiments/types";

export interface Lab3DStateProps {
  preset: Lab3DScenePreset;
  xValue: number;
  minX?: number;
  maxX?: number;
  solute?: "설탕" | "소금";
  waterVolumeMl?: 50 | 100;
  spoons?: number;
  dissolvedSpoons?: number;
  excessSpoons?: number;
  particleCount?: number;
  switchClosed?: boolean;
  yValue?: number;
  hudTitle?: string;
  hudSubtitle?: string;
  heightClassName?: string;
}

export type SceneUpdateFn = (time: number, state: Lab3DStateProps) => void;

export interface SceneBuildContext {
  apparatus: THREE.Group;
  disposableTextures: THREE.Texture[];
  minX: number;
  maxX: number;
}

/**
 * 눈부신 하얀 스튜디오 반사를 없앤 투명 실험실 유리 재질
 * (내부 용액·눈금·침전 입자가 100% 또렷하게 투과되어 보이도록 설계)
 */
export function createCleanGlassMaterial(tint = 0xdbeafe, opacity = 0.14) {
  return new THREE.MeshBasicMaterial({
    color: tint,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export function createSoftParticleTexture(
  innerColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, outerColor);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const ocean = ctx.createLinearGradient(0, 0, 0, 256);
    ocean.addColorStop(0, "#0c4a6e");
    ocean.addColorStop(0.5, "#0284c7");
    ocean.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = "#22c55e";
    const blobs = [
      [110, 95, 48, 36],
      [145, 155, 32, 46],
      [265, 85, 56, 38],
      [290, 140, 36, 42],
      [385, 95, 64, 44],
      [420, 175, 30, 22],
    ];
    for (const [x, y, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 238, 512, 18);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStarShape(): THREE.Shape {
  const shape = new THREE.Shape();
  const outer = 0.44;
  const inner = 0.2;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * 눈부심 없는 깔끔한 비커 + 눈금 링 빌더
 */
export function buildBeakerVessel(
  parent: THREE.Group,
  radius = 0.86,
  height = 2.05,
  yCenter = 0.2
) {
  const glassMat = createCleanGlassMaterial(0xdbeafe, 0.14);
  const rimMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.65,
  });

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 48, 1, true),
    glassMat
  );
  wall.position.y = yCenter;
  parent.add(wall);

  const bottom = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.05, 48),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      transparent: true,
      opacity: 0.55,
    })
  );
  bottom.position.y = yCenter - height / 2;
  parent.add(bottom);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.025, 12, 48),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = yCenter + height / 2;
  parent.add(rim);

  const baseRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.018, 10, 48),
    rimMat
  );
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = yCenter - height / 2 + 0.02;
  parent.add(baseRim);

  // 눈금선 3개
  for (const frac of [0.25, 0.5, 0.78]) {
    const mark = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.008, 0.007, 6, 48, Math.PI * 0.42),
      new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.7,
      })
    );
    mark.rotation.x = Math.PI / 2;
    mark.rotation.z = -Math.PI * 0.21;
    mark.position.y = yCenter - height / 2 + height * frac;
    parent.add(mark);
  }
}
