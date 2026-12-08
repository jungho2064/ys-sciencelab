"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Co2Level = "low" | "normal" | "high";

interface PlantStructure3DCanvasProps {
  lightIntensity: number; // 0..100
  co2Level: Co2Level;
  redDyeOn: boolean;
  resetViewNonce: number;
}

function createStageSign(text: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 250, 58);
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

export function PlantStructure3DCanvas({
  lightIntensity,
  co2Level,
  redDyeOn,
  resetViewNonce,
}: PlantStructure3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ lightIntensity, co2Level, redDyeOn });
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { lightIntensity, co2Level, redDyeOn };
  }, [lightIntensity, co2Level, redDyeOn]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetCameraRef.current?.();
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0a1618");

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(0.1, 2.75, 6.9);
    const defaultTarget = new THREE.Vector3(0, 1.55, 0);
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
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    resetCameraRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    const hemiLight = new THREE.HemisphereLight("#d1fae5", "#0f172a", 0.72);
    scene.add(hemiLight);
    const sunDirLight = new THREE.DirectionalLight("#fef08a", 0.9);
    sunDirLight.position.set(2.2, 6.5, 3.5);
    scene.add(sunDirLight);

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

    // Biology Lab Table
    const table = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.6, 0.22, 3.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#1a282c", roughness: 0.85 }))
    );
    table.position.set(0, -0.11, 0);
    scene.add(table);

    // =========================================================================
    // LEFT APPARATUS (x = -1.65): Botanical Cross-Section (Root->Stem->Leaf->Flower)
    // =========================================================================
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-1.65, 0, 0);

    // Beaker with red-dyed water
    const glassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#cbd5e1",
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beakerShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.72, 1.15, 22, 1, true)),
      glassMat
    );
    beakerShell.position.y = 0.58;
    plantGroup.add(beakerShell);

    const beakerRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.76, 0.025, 8, 22)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.35 }))
    );
    beakerRim.rotation.x = Math.PI / 2;
    beakerRim.position.y = 1.15;
    plantGroup.add(beakerRim);

    const dyeWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f43f5e",
        roughness: 0.35,
        transparent: true,
        opacity: 0.62,
      })
    );
    const dyeWater = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.71, 0.68, 0.86, 20)),
      dyeWaterMat
    );
    dyeWater.position.y = 0.44;
    plantGroup.add(dyeWater);

    // Branching 3D Roots submerged in beaker
    const rootMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#d6b88e", roughness: 0.8 })
    );
    const rootAngles = [0, 0.9, 1.9, 2.8, 3.8, 4.9, 5.7];
    rootAngles.forEach((ang, idx) => {
      const rLen = 0.52 + (idx % 3) * 0.16;
      const root = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.012, rLen, 8)),
        rootMat
      );
      root.position.set(Math.cos(ang) * 0.22, 0.55 - rLen * 0.3, Math.sin(ang) * 0.22);
      root.rotation.z = Math.cos(ang) * 0.58;
      root.rotation.x = Math.sin(ang) * 0.58;
      plantGroup.add(root);
    });

    // Cutaway Half-Cylinder Stem showing internal Xylem Vessels
    const stemOuter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 2.15, 18, 1, false, Math.PI * 0.15, Math.PI * 1.35)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#15803d",
          roughness: 0.65,
          side: THREE.DoubleSide,
        })
      )
    );
    stemOuter.position.y = 1.72;
    plantGroup.add(stemOuter);

    // Pale green interior cutaway pith face
    const stemPith = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 2.14, 0.08)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#bbf7d0", roughness: 0.85 }))
    );
    stemPith.position.set(0, 1.72, 0.02);
    plantGroup.add(stemPith);

    // 4 Vertical Xylem Vessels (물관) running up the cutaway face
    const xylemTubeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fb7185",
        roughness: 0.4,
        transparent: true,
        opacity: 0.45,
      })
    );
    const xylemX = [-0.14, -0.05, 0.05, 0.14];
    xylemX.forEach((xx) => {
      const tube = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 2.12, 8)),
        xylemTubeMat
      );
      tube.position.set(xx, 1.72, 0.075);
      plantGroup.add(tube);
    });

    // Animated rising water/red-dye beads inside the xylem vessels
    const xylemBeadMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f43f5e",
        emissive: "#be123c",
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    const xylemBeadGeo = trackGeo(new THREE.SphereGeometry(0.034, 8, 8));
    const xylemBeads: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const bead = new THREE.Mesh(xylemBeadGeo, xylemBeadMat);
      const col = i % 4;
      const row = Math.floor(i / 4);
      bead.position.set(xylemX[col], 0.72 + row * 0.52, 0.085);
      bead.userData = { lane: col };
      plantGroup.add(bead);
      xylemBeads.push(bead);
    }

    // Large Right-Side Leaf Blade with Visible Stomata Guard Cells (기공 증산)
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0.76, 2.28, 0.06);
    leafGroup.rotation.z = -0.18;

    const leafBlade = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.18, 0.06, 0.62)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.65 }))
    );
    leafGroup.add(leafBlade);

    // Vein running down center of leaf (turns pinkish with red dye)
    const leafVeinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#fb7185", roughness: 0.5 })
    );
    const leafVein = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.12, 0.075, 0.06)),
      leafVeinMat
    );
    leafGroup.add(leafVein);

    // 3 Pair of Guard Cells (기공) on upper leaf surface that open/close with light
    const guardCellMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#14532d", roughness: 0.5 })
    );
    const guardPairs: Array<{ left: THREE.Mesh; right: THREE.Mesh; baseX: number }> = [];
    for (const gx of [-0.32, 0.0, 0.32]) {
      const gLeft = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.16, 0.04, 0.055)),
        guardCellMat
      );
      gLeft.position.set(gx, 0.045, -0.15);
      const gRight = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.16, 0.04, 0.055)),
        guardCellMat
      );
      gRight.position.set(gx, 0.045, -0.09);
      leafGroup.add(gLeft, gRight);
      guardPairs.push({ left: gLeft, right: gRight, baseX: gx });
    }
    plantGroup.add(leafGroup);

    // Left-side balance leaf
    const leftLeaf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.86, 0.055, 0.46)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.65 }))
    );
    leftLeaf.position.set(-0.56, 1.95, -0.04);
    leftLeaf.rotation.z = 0.25;
    plantGroup.add(leftLeaf);

    // Transpiration water vapor droplets rising above the stomata leaf
    const mistMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#7dd3fc",
        transparent: true,
        opacity: 0.72,
      })
    );
    const mistGeo = trackGeo(new THREE.SphereGeometry(0.032, 8, 8));
    const mistDrops: THREE.Mesh[] = [];
    for (let m = 0; m < 12; m++) {
      const drop = new THREE.Mesh(mistGeo, mistMat);
      drop.position.set(0.45 + (m % 4) * 0.22, 2.4 + (m / 12) * 0.9, (m % 3 - 1) * 0.14);
      drop.userData = { baseX: drop.position.x, speed: 0.4 + (m % 3) * 0.15 };
      plantGroup.add(drop);
      mistDrops.push(drop);
    }

    // 3D Flower Crown at top of stem
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0, 2.86, 0);
    const pistil = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 14, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.5 }))
    );
    flowerGroup.add(pistil);

    const petalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#fb7185", roughness: 0.55 })
    );
    const petalGeo = trackGeo(new THREE.SphereGeometry(0.16, 10, 10));
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.scale.set(1.2, 0.35, 0.75);
      petal.position.set(Math.cos(ang) * 0.24, 0.02, Math.sin(ang) * 0.24);
      petal.rotation.y = -ang;
      flowerGroup.add(petal);
    }
    plantGroup.add(flowerGroup);

    // Left sign
    const leftSignTex = createStageSign("물관 이동·증산 작용", "#f43f5e");
    disposableTexs.push(leftSignTex);
    const leftSign = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.5, 0.36)),
      trackMat(new THREE.MeshBasicMaterial({ map: leftSignTex }))
    );
    leftSign.position.set(0, 0.19, 1.05);
    leftSign.rotation.x = -0.35;
    plantGroup.add(leftSign);
    scene.add(plantGroup);

    // =========================================================================
    // RIGHT APPARATUS (x = +1.75): Photosynthesis O2 Bubble Chamber + LED Sun Lamp
    // =========================================================================
    const photoGroup = new THREE.Group();
    photoGroup.position.set(1.75, 0, 0);

    // Glass Photosynthesis Tank
    const tankShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.84, 0.84, 2.05, 22, 1, true)),
      glassMat
    );
    tankShell.position.y = 1.03;
    photoGroup.add(tankShell);

    const tankWater = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.79, 0.79, 1.82, 20)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: "#0ea5e9",
          roughness: 0.25,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        })
      )
    );
    tankWater.position.y = 0.92;
    photoGroup.add(tankWater);

    // Submerged Aquatic Plant (검정말 물풀)
    const weedMat = trackMat(
      new THREE.MeshStandardMaterial({ color: "#10b981", roughness: 0.6 })
    );
    const weedStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.15, 10)),
      weedMat
    );
    weedStem.position.set(0, 0.62, 0);
    photoGroup.add(weedStem);

    for (let w = 0; w < 10; w++) {
      const ang = w * 1.15;
      const yPos = 0.25 + w * 0.095;
      const frond = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.38, 0.035, 0.11)),
        weedMat
      );
      frond.position.set(Math.cos(ang) * 0.18, yPos, Math.sin(ang) * 0.18);
      frond.rotation.y = -ang;
      frond.rotation.z = 0.22;
      photoGroup.add(frond);
    }

    // Rising O2 Photosynthesis Bubbles
    const o2BubbleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#e0f2fe",
        emissive: "#38bdf8",
        emissiveIntensity: 0.55,
        roughness: 0.15,
      })
    );
    const o2BubbleGeo = trackGeo(new THREE.SphereGeometry(0.045, 10, 8));
    const o2Bubbles: THREE.Mesh[] = [];
    for (let b = 0; b < 24; b++) {
      const bub = new THREE.Mesh(o2BubbleGeo, o2BubbleMat);
      bub.position.set(
        Math.sin(b * 1.7) * 0.24,
        0.55 + (b / 24) * 1.25,
        Math.cos(b * 2.1) * 0.24
      );
      bub.userData = { speed: 0.55 + (b % 4) * 0.16, idx: b };
      photoGroup.add(bub);
      o2Bubbles.push(bub);
    }

    // Overhead Adjustable LED Sun Lamp + Light Beam Cone
    const lampArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 3.05, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    lampArm.position.set(1.02, 1.52, 0);
    photoGroup.add(lampArm);

    const lampBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.06, 0.07, 0.07)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.5 }))
    );
    lampBar.position.set(0.5, 3.02, 0);
    photoGroup.add(lampBar);

    const lampHead = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.42, 0.34, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.45 }))
    );
    lampHead.position.set(0, 2.86, 0);
    photoGroup.add(lampHead);

    const lampBulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fef08a",
        emissive: "#facc15",
        emissiveIntensity: 1.0,
      })
    );
    const lampBulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18, 14, 12)),
      lampBulbMat
    );
    lampBulb.position.set(0, 2.7, 0);
    photoGroup.add(lampBulb);

    const lightConeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fde047",
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const lightCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.95, 2.1, 18, 1, true)),
      lightConeMat
    );
    lightCone.position.set(0, 1.65, 0);
    photoGroup.add(lightCone);

    // Right sign
    const rightSignTex = createStageSign("광합성 산소 기포", "#10b981");
    disposableTexs.push(rightSignTex);
    const rightSign = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.5, 0.36)),
      trackMat(new THREE.MeshBasicMaterial({ map: rightSignTex }))
    );
    rightSign.position.set(0, 0.19, 1.05);
    rightSign.rotation.x = -0.35;
    photoGroup.add(rightSign);
    scene.add(photoGroup);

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
      const lightFrac = Math.min(Math.max(st.lightIntensity / 100, 0), 1);
      const co2Factor =
        st.co2Level === "high" ? 1.35 : st.co2Level === "low" ? 0.5 : 1.0;

      // Update LED Sun Lamp brightness & beam cone
      sunDirLight.intensity = 0.25 + lightFrac * 1.15;
      lampBulbMat.emissiveIntensity = 0.05 + lightFrac * 1.4;
      lightConeMat.opacity = lightFrac * 0.22;
      lightCone.visible = lightFrac > 0.02;

      // Update red dye vs clear water colors in roots/xylem/leaf vein
      dyeWaterMat.color.set(st.redDyeOn ? "#f43f5e" : "#38bdf8");
      xylemTubeMat.color.set(st.redDyeOn ? "#fb7185" : "#7dd3fc");
      xylemBeadMat.color.set(st.redDyeOn ? "#f43f5e" : "#38bdf8");
      xylemBeadMat.emissive.set(st.redDyeOn ? "#be123c" : "#0284c7");
      leafVeinMat.color.set(st.redDyeOn ? "#fb7185" : "#4ade80");

      // Xylem upward transport speed scales with transpiration (light opens stomata)
      const xylemSpeed = 0.22 + lightFrac * 0.85;
      xylemBeads.forEach((bead) => {
        bead.position.y += dt * xylemSpeed;
        if (bead.position.y > 2.75) {
          bead.position.y = 0.68;
        }
      });

      // Stomata guard cells physically separate (open wider) when light increases
      const poreOpen = lightFrac * 0.055;
      guardPairs.forEach((pair) => {
        pair.left.position.z = -0.12 - poreOpen;
        pair.right.position.z = -0.12 + poreOpen;
      });

      // Transpiration mist droplets visible count & rise speed scale with light
      const activeMist = Math.round(lightFrac * mistDrops.length);
      mistDrops.forEach((drop, idx) => {
        drop.visible = idx < activeMist;
        if (drop.visible) {
          const sp = ((drop.userData.speed as number) || 0.45) * (0.4 + lightFrac);
          drop.position.y += dt * sp;
          if (drop.position.y > 3.35) {
            drop.position.y = 2.38;
          }
        }
      });

      // Photosynthesis O2 bubbles count & rise speed scale causally with Light * CO2
      const activeO2 = Math.min(
        o2Bubbles.length,
        Math.round(lightFrac * co2Factor * 18)
      );
      o2Bubbles.forEach((bub, idx) => {
        bub.visible = idx < activeO2;
        if (bub.visible) {
          const sp =
            ((bub.userData.speed as number) || 0.6) * (0.45 + lightFrac * 0.9);
          bub.position.y += dt * sp;
          if (bub.position.y > 1.82) {
            bub.position.y = 0.52;
          }
        }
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
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0a1618] sm:h-[410px]"
    />
  );
}
