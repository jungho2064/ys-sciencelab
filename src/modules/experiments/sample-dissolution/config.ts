import type { ExperimentConfig } from "../types";

export type SoluteType = "설탕" | "소금" | "백반";
export type WaterVolumeMl = 50 | 100;

export const PARTICLES_PER_EXCESS_SPOON = 5;

/**
 * 초등 5학년 [6과03] '용해와 용액' 교육과정 기반 용해도 공식 (약숟가락 단위)
 * - 설탕: 물의 온도가 높아질수록 녹는 양이 크게 증가 (50mL 기준 20°C=2, 40°C=4, 60°C=6, 80°C=8)
 * - 백반: 20°C에서는 적게 녹다가 60~80°C 뜨거운 물에서 급격히 많이 녹음 (50mL 기준 20°C=1, 40°C=2, 60°C=5, 80°C=9)
 * - 소금: 물의 온도가 변해도 녹는 양의 변화가 거의 없음 (50mL 기준 20~50°C=2, 60~80°C=3)
 * - 물의 양이 100mL(2배)가 되면 최대로 녹을 수 있는 양도 2배가 됨
 */
export function calculateMaxDissolvableSpoons(
  tempC: number,
  solute: SoluteType,
  waterVolumeMl: WaterVolumeMl
): number {
  let base50Ml = 2;
  if (solute === "설탕") {
    base50Ml = Math.max(1, Math.round(tempC / 10));
  } else if (solute === "백반") {
    if (tempC < 35) base50Ml = 1;
    else if (tempC < 50) base50Ml = 2;
    else if (tempC < 65) base50Ml = 5;
    else if (tempC < 75) base50Ml = 7;
    else base50Ml = 9;
  } else {
    base50Ml = tempC >= 60 ? 3 : 2;
  }

  return waterVolumeMl === 100 ? base50Ml * 2 : base50Ml;
}

export const sampleDissolutionConfig: ExperimentConfig = {
  id: "sample-dissolution",
  grade: 5,
  semester: 1,
  unitNumber: 3,
  unitName: "용해와 용액",
  domain: "물질",
  curriculum: "2022개정",
  scenePreset: "dissolution",
  title: "물의 온도·용질(소금·설탕·백반)에 따른 용해도와 용액 진하기(방울토마토)",
  subtitle:
    "가열 장치, 전자저울, 교반 막대로 소금·설탕·백반의 용해도를 비교하고, 용액이 진해질 때 방울토마토가 뜨는 현상을 관찰해요!",
  achievementStandard: {
    code: "[6과03-01]",
    relatedCodes: ["[6과03-01]", "[6과03-02]", "[6과03-03]"],
    description:
      "용질의 종류와 물의 온도에 따른 용해도 차이를 실험으로 비교하고, 용액의 진하기를 물체가 뜨는 정도로 판단할 수 있다.",
  },
  independentVariables: [
    {
      id: "water-temperature",
      name: "물의 온도",
      unit: "°C",
      presetValues: [20, 40, 60, 80],
      min: 20,
      max: 80,
      step: 5,
      description:
        "가열 장치로 물의 온도를 20°C부터 80°C까지 조절하며 설탕·소금·백반의 용해도를 비교해요.",
    },
  ],
  controlledVariables: [
    {
      id: "water-volume",
      name: "물의 양",
      fixedValue: "50mL로 똑같게 유지",
      checkLabel: "모든 온도 단계에서 비커의 물의 양을 50mL로 똑같게 맞추었나요?",
    },
    {
      id: "solute-type",
      name: "용질의 종류",
      fixedValue: "소금·설탕·백반 중 한 가지로 통일",
      checkLabel: "온도별로 비교할 때 같은 종류의 용질만 사용했나요?",
    },
    {
      id: "spoon-amount",
      name: "약숟가락 한 스푼의 양",
      fixedValue: "전자저울로 일정량(5g/숟가락) 계량",
      checkLabel: "매번 같은 무게(5g)의 숟가락으로 일정하게 넣었나요?",
    },
  ],
  dependentVariable: {
    name: "완전히 녹은 양",
    unit: "숟가락",
    chartType: "line",
  },
  safetyNotes: [
    "가열 장치 위의 뜨거운 비커를 다룰 때는 반드시 면장갑과 비커 집게를 사용해요.",
    "백반과 소금 용액은 절대 맛보지 않고 실험 후 손을 깨끗이 씻어요.",
  ],
  inquiryTip:
    "설탕과 백반은 온도가 오를수록 녹는 양이 크게 늘지만 소금은 거의 비슷해요. 또 용액이 진해질수록 방울토마토가 어떻게 뜨는지도 확인해 보세요!",
  sampleConclusion:
    "물 50mL에서 설탕은 20°C(2숟가락)→80°C(8숟가락), 백반은 1→9숟가락으로 크게 늘었지만 소금은 2→3숟가락으로 변화가 적었고, 진한 용액에서 방울토마토가 위로 떠올랐습니다.",
  themeColor: "emerald",
  iconName: "FlaskConical",
  simulateValue: (xValue: number) =>
    calculateMaxDissolvableSpoons(xValue, "설탕", 50),
};
