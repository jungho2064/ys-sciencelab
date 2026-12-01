import * as THREE from "three";
import {
  buildBeakerVessel,
  createCleanGlassMaterial,
  createSoftParticleTexture,
  type SceneBuildContext,
  type SceneUpdateFn,
} from "./sceneShared";

export function buildChemistryScene(
  preset: string,
  ctx: SceneBuildContext
): SceneUpdateFn | null {
  const { apparatus, disposableTextures, minX, maxX } = ctx;
  const steamTex = createSoftParticleTexture(
    "rgba(241,245,249,0.75)",
    "rgba(186,230,253,0.22)"
  );
  disposableTextures.push(steamTex);

  if (preset === "dissolution" || preset === "boiling-thermal") {
    // 1) 핫플레이트 + 발열 링
    const plateBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.28, 0.2, 48),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.35,
        roughness: 0.55,
      })
    );
    plateBase.position.y = -0.95;
    apparatus.add(plateBase);

    const heaterRingMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      emissive: new THREE.Color(0xf97316),
      emissiveIntensity: 0.15,
      roughness: 0.5,
    });
    const heaterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.045, 16, 48),
      heaterRingMat
    );
    heaterRing.rotation.x = Math.PI / 2;
    heaterRing.position.y = -0.84;
    apparatus.add(heaterRing);

    buildBeakerVessel(apparatus, 0.86, 2.05, 0.2);

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.52,
      roughness: 0.25,
    });
    const waterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.81, 0.81, 1.0, 48),
      waterMat
    );
    apparatus.add(waterMesh);

    // 수증기 스프라이트 풀
    const steamPool: Array<{
      sprite: THREE.Sprite;
      phase: number;
      speed: number;
      rad: number;
      angle: number;
    }> = [];
    for (let i = 0; i < 24; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      apparatus.add(sprite);
      steamPool.push({
        sprite,
        phase: (i / 24) * Math.PI * 2,
        speed: 0.65 + (i % 5) * 0.14,
        rad: 0.12 + (i % 4) * 0.14,
        angle: i * 1.37,
      });
    }

    // 끓는 기포 또는 용해 반짝임 풀
    const bubblePool: Array<{
      mesh: THREE.Mesh;
      phase: number;
      rad: number;
      angle: number;
    }> = [];
    const bubbleGeo = new THREE.SphereGeometry(0.036, 12, 12);
    for (let i = 0; i < 20; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: preset === "boiling-thermal" ? 0xe0f2fe : 0xfef3c7,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(bubbleGeo, mat);
      apparatus.add(mesh);
      bubblePool.push({
        mesh,
        phase: i / 20,
        rad: 0.1 + (i % 5) * 0.13,
        angle: i * 2.1,
      });
    }

    // 바닥에 쌓이는 실제 초과 결정 입자 (dissolution 전용)
    const crystalPool: THREE.Mesh[] = [];
    const crystalGeo = new THREE.BoxGeometry(0.085, 0.085, 0.085);
    const sugarCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.45,
    });
    const saltCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.4,
    });

    for (let i = 0; i < 40; i++) {
      const mesh = new THREE.Mesh(crystalGeo, sugarCrystalMat);
      const layer = Math.floor(i / 14);
      const idxInLayer = i % 14;
      const ringRadius = idxInLayer === 0 ? 0.0 : idxInLayer < 6 ? 0.24 : 0.48;
      const ringAngle =
        idxInLayer < 6
          ? (idxInLayer / 5) * Math.PI * 2 + layer * 0.4
          : ((idxInLayer - 6) / 8) * Math.PI * 2 + layer * 0.3;
      mesh.position.set(
        Math.cos(ringAngle) * ringRadius,
        -0.74 + layer * 0.082,
        Math.sin(ringAngle) * ringRadius
      );
      mesh.rotation.set(i * 0.4, i * 0.7, i * 0.25);
      mesh.visible = false;
      apparatus.add(mesh);
      crystalPool.push(mesh);
    }

    // 끓는 물 온도계 막대 (boiling-thermal 전용)
    const thermoTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.9, 16),
      createCleanGlassMaterial(0xf8fafc, 0.28)
    );
    thermoTube.position.set(1.18, 0.25, 0);
    thermoTube.visible = preset === "boiling-thermal";
    apparatus.add(thermoTube);

    const mercury = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.0, 12),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    mercury.visible = preset === "boiling-thermal";
    apparatus.add(mercury);

    return (time, st) => {
      const norm =
        preset === "boiling-thermal"
          ? THREE.MathUtils.clamp((st.xValue - minX) / Math.max(maxX - minX, 1), 0, 1)
          : THREE.MathUtils.clamp((st.xValue - 20) / 60, 0, 1);

      heaterRingMat.emissiveIntensity =
        preset === "boiling-thermal" ? 0.6 + norm * 2.2 : 0.15 + norm * 2.2;

      const targetH =
        preset === "dissolution" && st.waterVolumeMl === 100 ? 1.54 : 0.92;
      waterMesh.scale.y = THREE.MathUtils.lerp(waterMesh.scale.y, targetH, 0.15);
      waterMesh.position.y = -0.78 + waterMesh.scale.y * 0.5;
      waterMat.color.setHex(norm > 0.6 ? 0x7dd3fc : 0x38bdf8);

      const waterTopY = -0.78 + waterMesh.scale.y;

      // 수증기
      const activeSteam = Math.round(
        preset === "boiling-thermal" ? norm * 24 : 2 + norm * 22
      );
      for (let i = 0; i < steamPool.length; i++) {
        const item = steamPool[i];
        const mat = item.sprite.material as THREE.SpriteMaterial;
        if (i >= activeSteam) {
          mat.opacity = 0;
          continue;
        }
        const cycle = (time * (0.35 + norm * 0.65) * item.speed + item.phase) % 1;
        item.sprite.position.set(
          Math.cos(item.angle + time * 0.5) * item.rad * (1 + cycle * 0.8),
          waterTopY + 0.1 + cycle * (0.9 + norm * 0.7),
          Math.sin(item.angle + time * 0.5) * item.rad * (1 + cycle * 0.8)
        );
        const s = 0.34 + cycle * (0.42 + norm * 0.35);
        item.sprite.scale.set(s, s, 1);
        mat.opacity = Math.sin(cycle * Math.PI) * (0.14 + norm * 0.48);
      }

      // 끓기 기포(아래->위) 또는 용질 용해(위->아래)
      const isBoiling = preset === "boiling-thermal";
      const activeBubbles = isBoiling
        ? norm >= 0.5
          ? Math.round((norm - 0.35) * 30)
          : 2
        : Math.min(Math.max(st.dissolvedSpoons ?? 0, 0) * 2, 16);

      for (let i = 0; i < bubblePool.length; i++) {
        const b = bubblePool[i];
        const mat = b.mesh.material as THREE.MeshBasicMaterial;
        if (i >= activeBubbles) {
          b.mesh.visible = false;
          continue;
        }
        b.mesh.visible = true;
        const cycle = (time * (isBoiling ? 0.9 : 0.45) + b.phase) % 1;
        const yPos = isBoiling
          ? -0.72 + cycle * (waterMesh.scale.y - 0.08)
          : waterTopY - cycle * (waterMesh.scale.y * 0.78);
        b.mesh.position.set(
          Math.cos(b.angle + time * 0.7) * b.rad,
          yPos,
          Math.sin(b.angle + time * 0.7) * b.rad
        );
        mat.opacity = isBoiling ? 0.75 : (1 - cycle) * 0.85;
        mat.color.setHex(
          isBoiling ? 0xe0f2fe : st.solute === "소금" ? 0xf8fafc : 0xfde68a
        );
      }

      if (isBoiling) {
        const tempNorm = Math.min(1, 0.22 + norm * 1.15);
        const h = 0.3 + tempNorm * 1.45;
        mercury.scale.y = h;
        mercury.position.set(1.18, -0.68 + h * 0.5, 0);
      }

      const targetParticles =
        preset === "dissolution"
          ? Math.min(Math.max(st.particleCount ?? 0, 0), 40)
          : 0;
      const activeMat =
        st.solute === "소금" ? saltCrystalMat : sugarCrystalMat;
      for (let i = 0; i < crystalPool.length; i++) {
        const c = crystalPool[i];
        c.visible = i < targetParticles;
        c.material = activeMat;
      }
    };
  }

  if (preset === "buoyancy") {
    // 3학년 지구와 바다: 소금물 진하기에 따른 달걀/방울토마토 뜨기
    buildBeakerVessel(apparatus, 0.92, 2.05, 0.15);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.46,
      roughness: 0.25,
    });
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.87, 0.87, 1.48, 48),
      waterMat
    );
    water.position.y = -0.1;
    apparatus.add(water);

    // 3D 달걀
    const eggGeo = new THREE.SphereGeometry(0.26, 32, 32);
    eggGeo.scale(1, 1.32, 1);
    const egg = new THREE.Mesh(
      eggGeo,
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.45,
      })
    );
    apparatus.add(egg);

    // 소금 알갱이 표현
    const saltDots: THREE.Mesh[] = [];
    const dotGeo = new THREE.BoxGeometry(0.04, 0.04, 0.04);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(dotGeo, dotMat);
      m.position.set(
        Math.cos(i * 1.4) * (0.2 + (i % 4) * 0.15),
        -0.75 + (i % 6) * 0.22,
        Math.sin(i * 1.4) * (0.2 + (i % 4) * 0.15)
      );
      apparatus.add(m);
      saltDots.push(m);
    }

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const targetY =
        norm <= 0.15
          ? -0.52
          : -0.52 + (norm - 0.15) * 1.25 + Math.sin(time * 2.2) * 0.03;
      egg.position.y = THREE.MathUtils.lerp(egg.position.y, targetY, 0.12);
      egg.rotation.z = Math.sin(time * 1.4) * 0.08 * norm;
      waterMat.color.setHex(norm > 0.5 ? 0x7dd3fc : 0x38bdf8);

      const visibleSalt = Math.round(norm * 24);
      for (let i = 0; i < saltDots.length; i++) {
        saltDots[i].visible = i < visibleSalt;
      }
    };
  }

  if (preset === "acid-base") {
    // 6학년 산과 염기: 스포이트 방울 + 양배추 지시약 색 변화 (빨강 -> 보라 -> 청록 -> 노랑연두)
    buildBeakerVessel(apparatus, 0.88, 1.9, 0.1);
    const solutionMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      transparent: true,
      opacity: 0.72,
      roughness: 0.25,
    });
    const solution = new THREE.Mesh(
      new THREE.CylinderGeometry(0.83, 0.83, 1.05, 48),
      solutionMat
    );
    solution.position.y = -0.32;
    apparatus.add(solution);

    // 상단 스포이트(점적병)
    const pipette = new THREE.Group();
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 })
    );
    bulb.position.y = 0.4;
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.02, 0.6, 16),
      createCleanGlassMaterial(0xf8fafc, 0.35)
    );
    pipette.add(bulb, tube);
    pipette.position.set(0, 1.5, 0);
    apparatus.add(pipette);

    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    apparatus.add(drop);

    const palette = [
      new THREE.Color(0xe11d48), // 0방울: 진한 빨강 (산성 pH3)
      new THREE.Color(0xc026d3), // 5방울: 자주/보라
      new THREE.Color(0x6366f1), // 10방울: 중성 보라파랑
      new THREE.Color(0x10b981), // 15방울: 청록/초록 (약염기)
      new THREE.Color(0xa3e635), // 20방울: 노랑연두 (강염기)
    ];

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const scaled = norm * (palette.length - 1);
      const idx = Math.min(Math.floor(scaled), palette.length - 2);
      const frac = scaled - idx;
      const targetColor = palette[idx].clone().lerp(palette[idx + 1], frac);
      solutionMat.color.lerp(targetColor, 0.14);

      const dropCycle = (time * 1.1) % 1;
      drop.visible = st.xValue > 0;
      drop.position.set(0, 1.18 - dropCycle * 0.98, 0);
    };
  }

  if (preset === "insulation") {
    // 5학년 열과 우리 생활: 단열재 겹 수(0~6겹)에 따른 컵 감싸기 & 열 손실 감소
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.46, 1.4, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    cup.position.y = -0.25;
    apparatus.add(cup);

    const hotWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 0.08, 36),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    hotWater.position.y = 0.42;
    apparatus.add(hotWater);

    const jackets: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.6 + i * 0.065,
          0.5 + i * 0.065,
          1.25,
          36,
          1,
          true
        ),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xf59e0b : 0xfbbf24,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          roughness: 0.6,
        })
      );
      wrap.position.y = -0.26;
      wrap.visible = false;
      apparatus.add(wrap);
      jackets.push(wrap);
    }

    const heatWaves: THREE.Sprite[] = [];
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: steamTex,
          color: 0xfb7185,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        })
      );
      apparatus.add(sp);
      heatWaves.push(sp);
    }

    return (time, st) => {
      const layers = Math.min(Math.max(Math.round(st.xValue), 0), 6);
      for (let i = 0; i < jackets.length; i++) {
        jackets[i].visible = i < layers;
      }
      const lossFactor = 1 - layers / 7.5;
      for (let i = 0; i < heatWaves.length; i++) {
        const sp = heatWaves[i];
        const cycle = (time * 0.5 + i / 8) % 1;
        const ang = (i / 8) * Math.PI * 2;
        const dist = 0.75 + cycle * (0.9 * lossFactor);
        sp.position.set(
          Math.cos(ang) * dist,
          -0.2 + cycle * 0.65,
          Math.sin(ang) * dist
        );
        sp.scale.setScalar(0.32);
        (sp.material as THREE.SpriteMaterial).opacity =
          Math.sin(cycle * Math.PI) * 0.55 * lossFactor;
      }
    };
  }

  if (preset === "balloon-gas") {
    // 4학년 여러 가지 기체: 수조 온도(10~70°C)에 따른 고무풍선 부피 변화
    buildBeakerVessel(apparatus, 1.1, 1.35, -0.35);
    const bathMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      roughness: 0.3,
    });
    const bath = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 1.04, 0.9, 40),
      bathMat
    );
    bath.position.y = -0.55;
    apparatus.add(bath);

    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.36, 1.15, 32),
      createCleanGlassMaterial(0xe0f2fe, 0.25)
    );
    bottle.position.y = -0.15;
    apparatus.add(bottle);

    const balloon = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 32, 32),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.35,
      })
    );
    balloon.position.y = 0.78;
    apparatus.add(balloon);

    return (_time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const targetScale = 0.58 + norm * 0.78;
      balloon.scale.lerp(
        new THREE.Vector3(targetScale, targetScale * 1.16, targetScale),
        0.12
      );
      balloon.position.y = 0.56 + targetScale * 0.36;
      bathMat.color.setHex(norm > 0.55 ? 0xfb923c : 0x38bdf8);
    };
  }

  if (preset === "candle-combustion") {
    // 6학년 물질의 연소: 집기병 크기(250~1000mL)에 따라 불꽃 크기/연소 지속 모습 변화
    const candleBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    candleBase.position.y = -0.88;
    apparatus.add(candleBase);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.32, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    flame.position.y = -0.6;
    apparatus.add(flame);

    const flameLight = new THREE.PointLight(0xf59e0b, 3, 5);
    flameLight.position.set(0, -0.5, 0);
    apparatus.add(flameLight);

    const jarMat = createCleanGlassMaterial(0xe0f2fe, 0.16);
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 1.3, 36, 1, true),
      jarMat
    );
    apparatus.add(jar);

    const jarTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      jarMat
    );
    apparatus.add(jarTop);

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const jarScale = 0.68 + norm * 0.72;
      jar.scale.set(jarScale, jarScale, jarScale);
      jar.position.y = -1.0 + 0.65 * jarScale;
      jarTop.scale.set(jarScale, jarScale * 0.6, jarScale);
      jarTop.position.y = -1.0 + 1.3 * jarScale;

      const flicker = 0.85 + Math.sin(time * 14) * 0.15;
      const flameSize = (0.55 + norm * 0.6) * flicker;
      flame.scale.set(flameSize, flameSize * 1.15, flameSize);
      flameLight.intensity = 1.6 + norm * 2.8 * flicker;
    };
  }

  if (preset === "syringe-piston") {
    // 3학년 물체와 물질: 주사기 피스톤 압축과 공기 입자 밀집
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 2.0, 32, 1, true),
      createCleanGlassMaterial(0xdbeafe, 0.2)
    );
    barrel.position.y = 0.1;
    apparatus.add(barrel);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    cap.position.y = -0.96;
    apparatus.add(cap);

    const pistonGroup = new THREE.Group();
    const rubberHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 1.4, 20),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })
    );
    rod.position.y = 0.75;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.1, 32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
    );
    handle.position.y = 1.48;
    pistonGroup.add(rubberHead, rod, handle);
    apparatus.add(pistonGroup);

    const airDots: THREE.Mesh[] = [];
    const dotGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 18; i++) {
      const d = new THREE.Mesh(dotGeo, dotMat);
      apparatus.add(d);
      airDots.push(d);
    }

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const pistonY = 0.75 - norm * 0.72;
      pistonGroup.position.y = THREE.MathUtils.lerp(
        pistonGroup.position.y,
        pistonY,
        0.14
      );
      const spaceH = Math.max(pistonGroup.position.y - -0.82, 0.25);
      for (let i = 0; i < airDots.length; i++) {
        const frac = (i + 0.5) / airDots.length;
        airDots[i].position.set(
          Math.cos(i * 2.1 + time * 1.5) * 0.26,
          -0.8 + frac * (spaceH - 0.12),
          Math.sin(i * 2.1 + time * 1.5) * 0.26
        );
      }
    };
  }

  return null;
}
