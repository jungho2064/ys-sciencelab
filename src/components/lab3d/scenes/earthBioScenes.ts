import * as THREE from "three";
import {
  buildBeakerVessel,
  createCleanGlassMaterial,
  createEarthTexture,
  type SceneBuildContext,
  type SceneUpdateFn,
} from "./sceneShared";

export function buildEarthBioScene(
  preset: string,
  ctx: SceneBuildContext
): SceneUpdateFn | null {
  const { apparatus, disposableTextures, minX, maxX } = ctx;

  if (
    preset === "astronomy-moon" ||
    preset === "astronomy-earth" ||
    preset === "astronomy-seasons"
  ) {
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 36, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    sun.position.set(-2.2, 0.25, 0);
    apparatus.add(sun);

    const sunLight = new THREE.PointLight(0xfef08a, 24, 18);
    sunLight.position.copy(sun.position);
    apparatus.add(sunLight);

    if (preset === "astronomy-moon") {
      // 달의 위상 변화 (음력 2~28일)
      const earthTex = createEarthTexture();
      disposableTextures.push(earthTex);

      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 32, 32),
        new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6 })
      );
      earth.position.set(0.85, 0.15, 0);
      apparatus.add(earth);

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
      );
      apparatus.add(moon);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.01, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x64748b })
      );
      orbit.rotation.x = Math.PI / 2;
      orbit.position.copy(earth.position);
      apparatus.add(orbit);

      return (_time, st) => {
        const day = THREE.MathUtils.clamp(st.xValue || 15, 1, 29.5);
        // 초승달->상현달->보름달(태양 반대편)->그믐달
        const angle = ((day - 1) / 29.5) * Math.PI * 2 + Math.PI;
        moon.position.set(
          earth.position.x + Math.cos(angle) * 1.18,
          earth.position.y,
          earth.position.z + Math.sin(angle) * 1.18
        );
      };
    }

    if (preset === "astronomy-earth") {
      // 지구 자전과 태양 고도 (6시~18시)
      const earthTex = createEarthTexture();
      disposableTextures.push(earthTex);

      const pivot = new THREE.Group();
      pivot.position.set(0.95, 0.15, 0);
      pivot.rotation.z = THREE.MathUtils.degToRad(23.5);
      apparatus.add(pivot);

      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 36, 36),
        new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55 })
      );
      pivot.add(earth);

      const pin = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.22, 12),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      pin.rotation.z = -Math.PI / 2;
      pin.position.set(0.72, 0.24, 0);
      earth.add(pin);

      return (_time, st) => {
        const hour = THREE.MathUtils.clamp(st.xValue || 12, 6, 18);
        // 12시일 때 태양을 정면으로 바라봄
        const rot = ((hour - 12) / 24) * Math.PI * 2 + Math.PI;
        earth.rotation.y = THREE.MathUtils.lerp(earth.rotation.y, rot, 0.14);
      };
    }

    // astronomy-seasons: 태양 고도(30°~80°)와 막대 그림자 길이 & 모래 온도
    sun.position.set(-1.5, 1.4, 0);
    const sandPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.45, 0.18, 40),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 })
    );
    sandPlate.position.set(0.5, -0.9, 0);
    apparatus.add(sandPlate);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.9, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    pole.position.set(0.5, -0.36, 0);
    apparatus.add(pole);

    const shadowBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.02, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    apparatus.add(shadowBar);

    return (_time, st) => {
      const altDeg = THREE.MathUtils.clamp(st.xValue || 50, 20, 85);
      const rad = THREE.MathUtils.degToRad(altDeg);
      sun.position.set(
        0.5 - Math.cos(rad) * 2.4,
        -0.8 + Math.sin(rad) * 2.4,
        0
      );
      sunLight.position.copy(sun.position);
      const shadowLen = THREE.MathUtils.clamp(0.9 / Math.tan(rad), 0.15, 1.4);
      shadowBar.scale.x = shadowLen;
      shadowBar.position.set(0.5 + shadowLen * 0.5, -0.8, 0);
    };
  }

  if (preset === "plant-growth" || preset === "smart-career") {
    // 3·4·6학년 식물 생장 / 증산 작용 / 스마트 화분 프로토타입
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.45, 0.78, 32),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
    );
    pot.position.y = -0.62;
    apparatus.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    soil.position.y = -0.25;
    apparatus.add(soil);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.07, 1.0, 16),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 })
    );
    apparatus.add(stem);

    const leaves: THREE.Mesh[] = [];
    const leafGeo = new THREE.SphereGeometry(0.24, 16, 12);
    leafGeo.scale(1.6, 0.25, 0.85);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.5,
    });
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      apparatus.add(leaf);
      leaves.push(leaf);
    }

    const drops: THREE.Mesh[] = [];
    const dropGeo = new THREE.SphereGeometry(0.04, 10, 10);
    const dropMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
    });
    for (let i = 0; i < 6; i++) {
      const d = new THREE.Mesh(dropGeo, dropMat);
      apparatus.add(d);
      drops.push(d);
    }

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      // 온도 극단값 처리(35°C는 살짝 시듦, 중간/높음은 성장)
      const growth =
        st.xValue === 35 && maxX === 35
          ? 0.48
          : Math.max(0.18, 0.25 + norm * 0.85);
      const stemH = 0.25 + growth * 1.15;
      stem.scale.y = THREE.MathUtils.lerp(stem.scale.y, stemH, 0.12);
      stem.position.y = -0.24 + stem.scale.y * 0.5;

      const visibleLeaves = Math.round(growth * 6);
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        lf.visible = i < visibleLeaves;
        const side = i % 2 === 0 ? 1 : -1;
        const levelY = -0.05 + (i / 6) * stem.scale.y;
        lf.position.set(side * 0.28, levelY, (i % 3) * 0.08 - 0.08);
        lf.rotation.z = side * -0.25;
        lf.scale.setScalar(0.65 + growth * 0.45);
      }

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.visible = i < visibleLeaves;
        const cycle = (time * 0.65 + i / 6) % 1;
        d.position.set(
          (i % 2 === 0 ? 0.36 : -0.36) + Math.sin(time + i) * 0.05,
          0.35 + cycle * 0.75,
          0
        );
      }
    };
  }

  if (preset === "strata-sieve" || preset === "mixture-sieve") {
    // 5학년 지층과 화석(알갱이 크기별 가라앉기) & 혼합물 분리(체 구멍 크기)
    buildBeakerVessel(apparatus, 0.85, 2.2, 0.15);
    const layers = [
      { y: -0.72, h: 0.34, color: 0x64748b }, // 큰 자갈/콩
      { y: -0.36, h: 0.34, color: 0xd97706 }, // 모래/팥
      { y: 0.0, h: 0.34, color: 0xfde68a }, // 진흙/좁쌀
    ];
    const layerMeshes: THREE.Mesh[] = [];
    for (const l of layers) {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, l.h, 36),
        new THREE.MeshStandardMaterial({ color: l.color, roughness: 0.75 })
      );
      m.position.y = l.y;
      apparatus.add(m);
      layerMeshes.push(m);
    }

    const fallingDots: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
      );
      apparatus.add(d);
      fallingDots.push(d);
    }

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const speed = 0.25 + norm * 1.1;
      for (let i = 0; i < fallingDots.length; i++) {
        const c = (time * speed + i / 12) % 1;
        fallingDots[i].position.set(
          Math.cos(i * 1.9) * 0.45,
          1.1 - c * 1.4,
          Math.sin(i * 1.9) * 0.45
        );
      }
      layerMeshes[0].scale.y = 0.5 + norm * 0.8;
    };
  }

  if (preset === "land-erosion") {
    // 4학년 땅의 변화: 경사도(10~40°)에 따른 침식 깊이
    const slopeGroup = new THREE.Group();
    slopeGroup.position.set(-0.2, -0.45, 0);
    const sandBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.28, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
    );
    const river = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.06, 0.25),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    river.position.y = 0.14;
    slopeGroup.add(sandBox, river);
    apparatus.add(slopeGroup);

    return (_time, st) => {
      const deg = THREE.MathUtils.clamp(st.xValue || 20, 10, 45);
      slopeGroup.rotation.z = -THREE.MathUtils.degToRad(deg);
      river.scale.z = 0.7 + (deg / 40) * 1.2;
    };
  }

  if (preset === "weather-breeze") {
    // 5학년 날씨: 왼쪽 모래(육지) vs 오른쪽 물(바다) 온도차 & 해풍 화살표
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lamp.position.set(0, 1.35, 0);
    apparatus.add(lamp);

    const sandCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.56, 0.9, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
    );
    sandCup.position.set(-0.95, -0.5, 0);
    apparatus.add(sandCup);

    const waterCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.56, 0.9, 32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
    );
    waterCup.position.set(0.95, -0.5, 0);
    apparatus.add(waterCup);

    const breezeArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    breezeArrow.rotation.z = Math.PI / 2;
    apparatus.add(breezeArrow);

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const speed = 0.4 + norm * 1.4;
      const c = (time * speed) % 1;
      breezeArrow.position.set(0.95 - c * 1.9, 0.35, 0);
      breezeArrow.visible = st.xValue > 0;
    };
  }

  if (preset === "climate-greenhouse") {
    // 4학년 기후 변화: 온실기체 병 내부 온도 상승 및 열기 반사
    buildBeakerVessel(apparatus, 0.9, 1.9, 0.05);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 })
    );
    globe.position.y = -0.35;
    apparatus.add(globe);

    const heatMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.3,
    });
    const heatDome = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.84, 1.75, 36),
      heatMat
    );
    heatDome.position.y = 0.05;
    apparatus.add(heatDome);

    return (_time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      heatMat.opacity = 0.08 + norm * 0.42;
      heatMat.color.setHex(norm > 0.5 ? 0xef4444 : 0xfbbf24);
    };
  }

  if (preset === "microbe-mold") {
    // 4학년 다양한 생물: 식빵 위 온도별 곰팡이 번식 면적
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.14, 40),
      createCleanGlassMaterial(0xe2e8f0, 0.3)
    );
    dish.position.y = -0.75;
    apparatus.add(dish);

    const bread = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.22, 1.45),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 })
    );
    bread.position.y = -0.58;
    apparatus.add(bread);

    const spots: THREE.Mesh[] = [];
    const spotMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.9,
    });
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.05, 16),
        spotMat
      );
      s.position.set(
        ((i % 4) - 1.5) * 0.32,
        -0.45,
        (Math.floor(i / 4) - 1.5) * 0.32
      );
      s.visible = false;
      apparatus.add(s);
      spots.push(s);
    }

    return (_time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const count = st.xValue <= 6 ? 0 : Math.round(norm * 16);
      for (let i = 0; i < spots.length; i++) {
        spots[i].visible = i < count;
      }
    };
  }

  if (preset === "hand-wash") {
    // 3학년 감염병: 손 씻기 시간(0~30초)에 따라 세균 점 사라지기
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.1, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.6 })
    );
    palm.position.y = -0.2;
    apparatus.add(palm);

    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.65, 16),
        new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.6 })
      );
      finger.position.set(-0.33 + i * 0.22, 0.62, 0);
      apparatus.add(finger);
    }

    const germs: THREE.Mesh[] = [];
    const germMat = new THREE.MeshBasicMaterial({ color: 0x84cc16 });
    for (let i = 0; i < 18; i++) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), germMat);
      g.position.set(
        ((i % 3) - 1) * 0.28,
        -0.5 + Math.floor(i / 3) * 0.16,
        0.15
      );
      apparatus.add(g);
      germs.push(g);
    }

    return (_time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const remain = Math.round((1 - norm) * 18);
      for (let i = 0; i < germs.length; i++) {
        germs[i].visible = i < remain;
      }
    };
  }

  if (preset === "heart-pulse") {
    // 5학년 우리 몸의 구조와 기능: 운동 강도(0~3)별 심장 박동 속도 & 혈류 순환
    const heart = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 28, 28),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 })
    );
    heart.scale.set(1, 1.18, 0.9);
    heart.position.y = 0.1;
    apparatus.add(heart);

    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.04, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0x991b1b })
    );
    loop.rotation.x = Math.PI / 2;
    loop.position.y = -0.35;
    apparatus.add(loop);

    const bloodCells: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const cell = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfb7185 })
      );
      apparatus.add(cell);
      bloodCells.push(cell);
    }

    return (time, st) => {
      const level = THREE.MathUtils.clamp(st.xValue, 0, 3);
      const bpmFreq = 4.5 + level * 2.8;
      const pulse = 1 + Math.max(0, Math.sin(time * bpmFreq)) * 0.16;
      heart.scale.set(pulse, pulse * 1.18, pulse * 0.9);

      const flowSpeed = 0.6 + level * 0.85;
      for (let i = 0; i < bloodCells.length; i++) {
        const ang = time * flowSpeed + (i / 10) * Math.PI * 2;
        bloodCells[i].position.set(
          Math.cos(ang) * 1.15,
          -0.35,
          Math.sin(ang) * 1.15
        );
      }
    };
  }

  if (preset === "animal-motion") {
    // 3학년 동물의 생활: 서식 환경·생김새(1~4단계)에 따른 이동 빠르기 트랙
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.1, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.7 })
    );
    track.position.y = -0.9;
    apparatus.add(track);

    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 })
    );
    apparatus.add(runner);

    return (time, st) => {
      const stage = THREE.MathUtils.clamp(Math.round(st.xValue), 1, 4);
      const speed = stage === 1 ? 0.25 : stage === 2 ? 0.55 : stage === 3 ? 1.15 : 1.75;
      const x = -1.9 + ((time * speed) % 3.8);
      const hop = stage === 2 ? Math.abs(Math.sin(time * 6)) * 0.32 : stage === 4 ? 0.65 : 0;
      runner.position.set(x, -0.65 + hop, 0);
    };
  }

  return null;
}
