import * as THREE from "three";
import {
  createStarShape,
  type SceneBuildContext,
  type SceneUpdateFn,
} from "./sceneShared";

export function buildPhysicsScene(
  preset: string,
  ctx: SceneBuildContext
): SceneUpdateFn | null {
  const { apparatus, minX, maxX } = ctx;

  if (preset === "spring") {
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.5,
      roughness: 0.35,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.55,
      roughness: 0.3,
    });

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.14, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    base.position.set(-0.45, -0.98, 0);
    apparatus.add(base);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 3.1, 24),
      metalMat
    );
    pole.position.set(-0.95, 0.55, 0);
    apparatus.add(pole);

    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.3, 24),
      metalMat
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.35, 2.0, 0);
    apparatus.add(arm);

    const ruler = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.4, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 })
    );
    ruler.position.set(0.65, 0.4, 0);
    apparatus.add(ruler);

    // 눈금 표시선
    for (let i = 0; i <= 5; i++) {
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.015, 0.05),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      tick.position.set(0.62, 1.23 - i * 0.28, 0);
      apparatus.add(tick);
    }

    let springMesh: THREE.Mesh | null = null;
    let lastWeightCount = -1;

    const weightGroup = new THREE.Group();
    apparatus.add(weightGroup);
    const weights: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.2, 32),
        brassMat
      );
      w.position.y = -i * 0.23;
      w.visible = false;
      weightGroup.add(w);
      weights.push(w);
    }

    const pointer = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.18, 16),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    pointer.rotation.z = -Math.PI / 2;
    apparatus.add(pointer);

    return (_time, st) => {
      const cnt = Math.min(Math.max(Math.round(st.xValue), 0), 6);
      const springLen = 0.72 + cnt * 0.28;

      if (cnt !== lastWeightCount || !springMesh) {
        lastWeightCount = cnt;
        if (springMesh) {
          apparatus.remove(springMesh);
          springMesh.geometry.dispose();
        }
        const pts: THREE.Vector3[] = [];
        const turns = 9;
        for (let i = 0; i <= 120; i++) {
          const t = i / 120;
          const ang = t * turns * Math.PI * 2;
          pts.push(
            new THREE.Vector3(
              Math.cos(ang) * 0.16,
              1.95 - t * springLen,
              Math.sin(ang) * 0.16
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, 120, 0.025, 10, false);
        springMesh = new THREE.Mesh(geo, metalMat);
        apparatus.add(springMesh);
      }

      const bottomY = 1.95 - springLen;
      weightGroup.position.set(0, bottomY - 0.12, 0);
      pointer.position.set(0.38, bottomY, 0);
      for (let i = 0; i < weights.length; i++) {
        weights[i].visible = i < cnt;
      }
    };
  }

  if (preset === "optics") {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.14, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    rail.position.y = -0.95;
    apparatus.add(rail);

    const flashlightGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.65, 24),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 })
    );
    body.rotation.z = Math.PI / 2;
    flashlightGroup.add(body);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.08, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lens.rotation.z = Math.PI / 2;
    lens.position.x = 0.34;
    flashlightGroup.add(lens);

    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 4.4, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 2.55;
    flashlightGroup.add(beamCone);

    flashlightGroup.position.y = 0.2;
    apparatus.add(flashlightGroup);

    const starGeo = new THREE.ExtrudeGeometry(createStarShape(), {
      depth: 0.08,
      bevelEnabled: false,
    });
    const starTarget = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
    );
    starTarget.position.set(0.75, 0.2, -0.04);
    apparatus.add(starTarget);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 2.2, 1.9),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 })
    );
    screen.position.set(2.45, 0.2, 0);
    apparatus.add(screen);

    const shadowMesh = new THREE.Mesh(
      starGeo,
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    shadowMesh.rotation.y = Math.PI / 2;
    shadowMesh.position.set(2.38, 0.2, 0);
    apparatus.add(shadowMesh);

    return (_time, st) => {
      const dist = THREE.MathUtils.clamp(st.xValue || 15, 5, 40);
      const norm = (dist - 10) / 20;
      const flashX = -0.35 - norm * 1.75;
      flashlightGroup.position.x = flashX;
      const scaleFactor = THREE.MathUtils.clamp(
        (0.75 - flashX + 1.65) / Math.max(0.75 - flashX, 0.45),
        1.1,
        2.6
      );
      shadowMesh.scale.set(scaleFactor, scaleFactor, 0.2);
    };
  }

  if (preset === "electromagnet" || preset === "bar-magnet") {
    const isElectro = preset === "electromagnet";
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    board.position.y = -0.96;
    apparatus.add(board);

    const batteries: THREE.Group[] = [];
    if (isElectro) {
      for (let i = 0; i < 4; i++) {
        const bGroup = new THREE.Group();
        const cell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 0.56, 24),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
        );
        cell.rotation.z = Math.PI / 2;
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.165, 0.165, 0.16, 24),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
        );
        cap.rotation.z = Math.PI / 2;
        cap.position.x = 0.2;
        bGroup.add(cell, cap);
        bGroup.position.set(-1.1 + i * 0.72, -0.68, -0.58);
        apparatus.add(bGroup);
        batteries.push(bGroup);
      }

      const nail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.09, 1.9, 24),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3 })
      );
      nail.rotation.z = Math.PI / 2;
      nail.position.set(0.1, 0.22, 0.28);
      apparatus.add(nail);

      const copperMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.35,
      });
      for (let i = 0; i < 14; i++) {
        const coil = new THREE.Mesh(
          new THREE.TorusGeometry(0.145, 0.024, 12, 24),
          copperMat
        );
        coil.rotation.y = Math.PI / 2;
        coil.position.set(-0.45 + i * 0.075, 0.22, 0.28);
        apparatus.add(coil);
      }
    } else {
      // 4학년 막대자석 (N극 빨강 / S극 파랑)
      const magnetGroup = new THREE.Group();
      const sHalf = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.32, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 })
      );
      sHalf.position.x = -0.55;
      const nHalf = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.32, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
      );
      nHalf.position.x = 0.55;
      magnetGroup.add(sHalf, nHalf);
      magnetGroup.position.set(-0.2, 0.15, 0.1);
      apparatus.add(magnetGroup);
      batteries.push(magnetGroup);
    }

    // 철 클립 풀 (자석에 붙거나 아래 접시에 떨어지는 실제 물리 이동)
    const clips: THREE.Mesh[] = [];
    const clipMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.5,
      roughness: 0.25,
    });
    for (let i = 0; i < 24; i++) {
      const clip = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.015, 8, 20),
        clipMat
      );
      clip.position.set(1.0 + (i % 4) * 0.1, -0.82, 0.1);
      apparatus.add(clip);
      clips.push(clip);
    }

    return (_time, st) => {
      if (isElectro) {
        const batCount = Math.min(Math.max(Math.round(st.xValue), 1), 4);
        const isOn = st.switchClosed !== false;
        for (let i = 0; i < batteries.length; i++) {
          batteries[i].visible = i < batCount;
        }
        const attached = isOn ? Math.min(batCount * 6, 24) : 0;
        for (let i = 0; i < clips.length; i++) {
          const c = clips[i];
          const col = i % 4;
          const depth = Math.floor(i / 4);
          const targetPos =
            i < attached
              ? new THREE.Vector3(
                  1.05 + depth * 0.09,
                  0.16 - depth * 0.11 + (col - 1.5) * 0.04,
                  0.28 + (col - 1.5) * 0.07
                )
              : new THREE.Vector3(
                  0.8 + (i % 6) * 0.16,
                  -0.82,
                  -0.2 + Math.floor(i / 6) * 0.18
                );
          c.position.lerp(targetPos, 0.18);
        }
      } else {
        // 막대자석 거리 조절 (0~4cm)
        const distNorm = THREE.MathUtils.clamp(
          (st.xValue - minX) / Math.max(maxX - minX, 1),
          0,
          1
        );
        const magnet = batteries[0];
        if (magnet) {
          magnet.position.x = -0.1 - distNorm * 1.1;
        }
        const attached = Math.max(0, Math.round(16 - st.xValue * 4.2));
        for (let i = 0; i < clips.length; i++) {
          const c = clips[i];
          if (i >= 16) {
            c.visible = false;
            continue;
          }
          c.visible = true;
          const targetPos =
            i < attached
              ? new THREE.Vector3(
                  (magnet?.position.x ?? -0.1) + 1.15 + Math.floor(i / 4) * 0.1,
                  0.15 + ((i % 4) - 1.5) * 0.08,
                  0.1 + ((i % 2) - 0.5) * 0.14
                )
              : new THREE.Vector3(
                  0.8 + (i % 4) * 0.18,
                  -0.82,
                  -0.1 + Math.floor(i / 4) * 0.15
                );
          c.position.lerp(targetPos, 0.16);
        }
      }
    };
  }

  if (preset === "ramp-car") {
    // 6학년 물체의 운동: 경사 빗면 높이(10~40cm)에 따른 자동차 속력 주행
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    ground.position.y = -0.98;
    apparatus.add(ground);

    const rampGroup = new THREE.Group();
    const rampPlank = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
    );
    rampPlank.position.set(1.3, 0, 0);
    rampGroup.add(rampPlank);
    rampGroup.position.set(-2.3, -0.9, 0);
    apparatus.add(rampGroup);

    // 3D 장난감 자동차
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.2, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 })
    );
    chassis.position.y = 0.16;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.14, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    cabin.position.set(-0.04, 0.31, 0);
    car.add(chassis, cabin);
    for (const wx of [-0.18, 0.18]) {
      for (const wz of [-0.19, 0.19]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16),
          new THREE.MeshStandardMaterial({ color: 0x0f172a })
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.08, wz);
        car.add(wheel);
      }
    }
    apparatus.add(car);

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      const angle = 0.18 + norm * 0.46;
      // 빗면 끝점이 바닥(-0.9)에 닿도록 회전 피벗 설정
      rampGroup.position.set(-2.4 + Math.cos(angle) * 0, -0.9 + Math.sin(angle) * 2.6, 0);
      rampGroup.rotation.z = -angle;

      const speed = 0.35 + norm * 0.95;
      const t = (time * speed) % 1;
      if (t < 0.45) {
        const f = t / 0.45;
        const along = f * 2.5;
        car.position.set(
          rampGroup.position.x + Math.cos(angle) * along,
          rampGroup.position.y - Math.sin(angle) * along + 0.05,
          0
        );
        car.rotation.z = -angle;
      } else {
        const f = (t - 0.45) / 0.55;
        car.position.set(
          rampGroup.position.x + Math.cos(angle) * 2.5 + f * 2.4,
          -0.9,
          0
        );
        car.rotation.z = 0;
      }
    };
  }

  if (preset === "sound-wave") {
    // 3학년 소리의 성질: 책상 밖으로 나온 자의 길이에 따른 진동 빠르기 + 음파
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.75, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
    );
    desk.position.set(-1.35, -0.65, 0);
    apparatus.add(desk);

    const rulerPivot = new THREE.Group();
    rulerPivot.position.set(-0.42, -0.25, 0);
    const rulerBlade = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.04, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
    );
    rulerBlade.position.x = 0.9;
    rulerPivot.add(rulerBlade);
    apparatus.add(rulerPivot);

    const waves: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.35 + i * 0.25, 0.015, 8, 32, Math.PI * 0.7),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.65,
        })
      );
      arc.rotation.z = -Math.PI * 0.35;
      arc.position.set(1.2, 0.1, 0);
      apparatus.add(arc);
      waves.push(arc);
    }

    return (time, st) => {
      const norm = THREE.MathUtils.clamp(
        (st.xValue - minX) / Math.max(maxX - minX, 1),
        0,
        1
      );
      // 짧을수록(norm=0) 빠르게 떨림, 길수록(norm=1) 느리게 크게 떨림
      const extend = 0.6 + norm * 0.7;
      rulerBlade.scale.x = extend;
      rulerBlade.position.x = 0.9 * extend - 0.15;

      const freq = 26 - norm * 16;
      rulerPivot.rotation.z = Math.sin(time * freq) * (0.04 + norm * 0.08);

      for (let i = 0; i < waves.length; i++) {
        const c = (time * (1.8 - norm * 0.9) + i * 0.25) % 1;
        waves[i].scale.setScalar(0.5 + c * 1.1);
        (waves[i].material as THREE.MeshBasicMaterial).opacity =
          (1 - c) * 0.75;
      }
    };
  }

  if (preset === "solar-tech") {
    // 5학년 자원과 에너지: 태양광 패널 각도에 따른 발전 전압 및 LED 전구 밝기
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lamp.position.set(0, 1.55, 0);
    apparatus.add(lamp);

    const panelGroup = new THREE.Group();
    panelGroup.position.set(-0.4, -0.45, 0);
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.08, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 })
    );
    panelGroup.add(panel);
    apparatus.add(panelGroup);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: new THREE.Color(0xfacc15),
      emissiveIntensity: 1,
    });
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      bulbMat
    );
    bulb.position.set(1.25, -0.3, 0);
    apparatus.add(bulb);

    return (_time, st) => {
      const deg = THREE.MathUtils.clamp(st.xValue || 45, 15, 90);
      // 90도일 때 빛에 수직(수평 배치), 15도일 때 가파르게 기울어짐
      const tilt = THREE.MathUtils.degToRad(90 - deg);
      panelGroup.rotation.z = THREE.MathUtils.lerp(
        panelGroup.rotation.z,
        tilt,
        0.15
      );
      const eff = Math.sin(THREE.MathUtils.degToRad(deg));
      bulbMat.emissiveIntensity = 0.2 + eff * 2.8;
    };
  }

  return null;
}
