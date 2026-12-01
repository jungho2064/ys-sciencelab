import type { ExperimentConfig } from "../types";

export const GRADE_3_2022_CONFIGS: ExperimentConfig[] = [
  // 3학년 1학기 (1~4단원)
  {
    id: "g3-1-force",
    grade: 3,
    semester: 1,
    unitNumber: 1,
    unitName: "힘과 우리 생활",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "spring",
    title: "추의 무게와 용수철이 늘어난 길이 (수평잡기·저울)",
    subtitle: "용수철에 매단 추의 개수를 늘리면 용수철이 늘어난 길이는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과01-02]",
      relatedCodes: ["[4과01-01]", "[4과01-02]", "[4과01-03]", "[4과01-04]"],
      description:
        "수평잡기 활동을 통해 물체의 무게를 비교하고, 저울의 원리를 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "weight-count",
        name: "매단 추의 개수 (20g 단위)",
        unit: "개",
        presetValues: [1, 2, 3, 4, 5],
        min: 0,
        max: 5,
        step: 1,
        description: "무게가 같은 추를 1개부터 5개까지 차례대로 늘려 매달아 보아요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-spring",
        name: "용수철의 종류와 처음 길이",
        fixedValue: "같은 용수철 사용 (처음 길이 일정)",
        checkLabel: "실험하는 동안 처음과 똑같은 용수철을 사용했나요?",
      },
      {
        id: "same-unit-weight",
        name: "추 1개의 무게",
        fixedValue: "20g짜리 추로 통일",
        checkLabel: "매다는 추 1개의 무게가 모두 20g으로 똑같은가요?",
      },
      {
        id: "eye-level",
        name: "눈금 읽는 눈높이",
        fixedValue: "표시선과 수평 맞추기",
        checkLabel: "용수철이 멈춘 뒤 눈높이를 수평으로 맞춰 읽었나요?",
      },
    ],
    dependentVariable: {
      name: "용수철이 늘어난 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "용수철을 탄성 한계 이상으로 너무 세게 잡아당기지 않도록 주의해요.",
      "추가 책상 아래로 떨어지지 않게 고리에 단단히 걸어요.",
    ],
    inquiryTip:
      "추의 개수가 1개씩 늘어날 때마다 용수철의 길이가 몇 cm씩 규칙적으로 커지는지 살펴보세요!",
    sampleConclusion:
      "추의 개수가 1개(2cm)에서 5개(10cm)로 늘어날수록 용수철이 늘어난 길이도 2cm씩 일정하게 길어집니다.",
    themeColor: "amber",
    iconName: "Scale",
    simulateValue: (x) => Number((x * 2.0).toFixed(1)),
  },
  {
    id: "g3-1-animals",
    grade: 3,
    semester: 1,
    unitNumber: 2,
    unitName: "동물의 생활",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "animal-motion",
    title: "동물의 이동 수단과 10초 동안 이동한 거리 비교",
    subtitle: "동물의 다리·지느러미·날개 등 생김새와 이동 방식에 따라 빠르기는 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과02-02]",
      relatedCodes: ["[4과02-01]", "[4과02-02]", "[4과02-03]"],
      description:
        "다양한 환경에 서식하는 동물을 조사하여 동물의 생김새와 생활 방식이 환경과 관련되어 있음을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "animal-limb-stage",
        name: "동물 이동 모델 단계 (1:거북 2:개구리 3:토끼 4:매)",
        unit: "단계",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description: "서식 환경(땅·물가·초원·하늘)에 적응한 동물 단계별로 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "measure-time",
        name: "측정 시간",
        fixedValue: "10초로 동일",
        checkLabel: "모든 동물의 이동 거리를 같은 시간(10초) 기준으로 비교했나요?",
      },
      {
        id: "flat-ground",
        name: "비교 환경 조건",
        fixedValue: "장애물이 없는 표준 경로",
        checkLabel: "각 환경에 방해 요소가 없는 상태에서 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "10초간 이동 거리",
      unit: "m",
      chartType: "bar",
    },
    safetyNotes: [
      "학교 화단이나 연못에서 동물을 관찰할 때는 만지지 않고 눈으로만 조용히 관찰해요.",
    ],
    inquiryTip:
      "동물이 사는 곳(땅, 물, 하늘)에 따라 다리, 물갈퀴, 날개의 모양이 어떻게 달라지는지 연결해 보세요!",
    sampleConclusion:
      "땅을 기는 거북(1단계: 3m)보다 물갈퀴와 뒷다리로 뛰는 개구리(2단계: 12m), 달리는 토끼(3단계: 120m), 날아다니는 매(4단계: 240m) 순으로 생김새에 따라 이동 거리가 크게 달랐습니다.",
    themeColor: "amber",
    iconName: "Compass",
    simulateValue: (x) => {
      const map: Record<number, number> = { 1: 3, 2: 12, 3: 120, 4: 240 };
      return map[Math.round(x)] ?? x * 40;
    },
  },
  {
    id: "g3-1-plants",
    grade: 3,
    semester: 1,
    unitNumber: 3,
    unitName: "식물의 생활",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "plant-growth",
    title: "식물 잎의 넓이에 따른 하루 물 증발량 비교",
    subtitle: "사막 식물(가시 잎)과 물가·들 식물(넓은 잎)은 물이 빠져나가는 양이 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과03-02]",
      relatedCodes: ["[4과03-01]", "[4과03-02]", "[4과03-03]"],
      description:
        "다양한 환경에 서식하는 식물을 조사하여 식물의 생김새와 생활 방식이 환경과 관련되어 있음을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "leaf-area-level",
        name: "잎의 넓이 단계 (1:바늘잎 ~ 4:넓은 잎)",
        unit: "단계",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description: "선인장 가시(1단계)부터 연꽃·넓은 잎(4단계)까지 단계별로 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "initial-water",
        name: "처음 비커의 물 양",
        fixedValue: "100mL로 동일",
        checkLabel: "모든 실험관에 처음 넣은 물의 양이 100mL로 같나요?",
      },
      {
        id: "sunlight-time",
        name: "햇빛과 바람 조건",
        fixedValue: "같은 창가에서 24시간 관찰",
        checkLabel: "모두 같은 햇빛과 바람이 닿는 곳에 나란히 두었나요?",
      },
    ],
    dependentVariable: {
      name: "줄어든 물의 양",
      unit: "mL",
      chartType: "bar",
    },
    safetyNotes: [
      "식물의 잎이나 가시를 만질 때는 찔리지 않게 조심하고 실험 후 손을 깨끗이 씻어요.",
    ],
    inquiryTip:
      "잎이 좁고 뾰족할수록(1단계) 물이 적게 빠져나가 사막에서도 잘 살아남을 수 있어요!",
    sampleConclusion:
      "1단계(바늘잎: 4mL)보다 4단계(넓은 잎: 26mL)로 갈수록 줄어든 물의 양이 많아져, 사막 식물의 작은 잎이 물을 아끼는 데 유리함을 알았습니다.",
    themeColor: "amber",
    iconName: "Leaf",
    simulateValue: (x) => Math.round(x * x * 1.4 + 2),
  },
  {
    id: "g3-1-lifecycle",
    grade: 3,
    semester: 1,
    unitNumber: 4,
    unitName: "생물의 한살이",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "plant-growth",
    title: "온도에 따라 강낭콩이 싹트고 자란 길이",
    subtitle: "강낭콩 씨앗이 싹트고 잘 자라기 위해서는 온도가 어떤 영향을 줄까요?",
    achievementStandard: {
      code: "[4과04-02]",
      relatedCodes: ["[4과04-01]", "[4과04-02]", "[4과04-03]"],
      description:
        "식물이 자라는 데 필요한 조건을 찾는 실험을 설계하여 수행할 수 있다.",
    },
    independentVariables: [
      {
        id: "sprout-temp",
        name: "주변 온도",
        unit: "°C",
        presetValues: [5, 15, 25, 35],
        min: 5,
        max: 35,
        step: 5,
        description: "냉장고(5°C)부터 따뜻한 교실(25°C), 고온(35°C)까지 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-supply",
        name: "탈지면에 주는 물의 양",
        fixedValue: "매일 10mL씩 동일 공급",
        checkLabel: "모든 화분(페트리 접시)에 물을 똑같은 양으로 주었나요?",
      },
      {
        id: "seed-count",
        name: "강낭콩 씨앗 상태와 개수",
        fixedValue: "크기가 비슷한 강낭콩 5개씩",
        checkLabel: "건강하고 크기가 비슷한 강낭콩을 같은 개수만큼 놓았나요?",
      },
    ],
    dependentVariable: {
      name: "7일 후 싹이 자란 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "관찰에 사용한 씨앗은 실험이 끝난 뒤 화단에 소중히 심어 주어요.",
    ],
    inquiryTip:
      "너무 차갑거나(5°C) 너무 뜨거운 곳(35°C)보다 적당한 온도(25°C)에서 싹이 어떻게 자라는지 살펴보세요!",
    sampleConclusion:
      "5°C에서는 0cm로 싹이 트지 않았고, 25°C에서 8.5cm로 가장 잘 자라 식물이 싹트고 자라는 데 알맞은 온도가 필요함을 알게 되었습니다.",
    themeColor: "amber",
    iconName: "Leaf",
    simulateValue: (x) => {
      if (x <= 8) return 0;
      if (x <= 18) return 3.2;
      if (x <= 28) return 8.5;
      return 4.1;
    },
  },

  // 3학년 2학기 (1~4단원)
  {
    id: "g3-2-matter",
    grade: 3,
    semester: 2,
    unitNumber: 1,
    unitName: "물체와 물질",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "syringe-piston",
    title: "고체·액체·기체에 가한 힘에 따른 부피 변화",
    subtitle: "주사기에 물(액체)과 공기(기체)를 넣고 피스톤을 누르면 부피는 어떻게 달라질까요?",
    achievementStandard: {
      code: "[4과05-02]",
      relatedCodes: ["[4과05-01]", "[4과05-02]", "[4과05-03]"],
      description:
        "물질의 세 가지 상태인 고체, 액체, 기체의 성질을 관찰하여 비교할 수 있다.",
    },
    independentVariables: [
      {
        id: "piston-force",
        name: "피스톤을 누르는 추 무게 단계",
        unit: "단계",
        presetValues: [0, 1, 2, 3, 4],
        min: 0,
        max: 4,
        step: 1,
        description: "주사기 끝을 막고 누르는 힘을 0단계부터 4단계까지 늘려요.",
      },
    ],
    controlledVariables: [
      {
        id: "initial-volume",
        name: "주사기 속 처음 공기 부피",
        fixedValue: "30mL 눈금에서 시작",
        checkLabel: "누르기 전 피스톤의 시작 눈금을 30mL에 정확히 맞췄나요?",
      },
      {
        id: "syringe-seal",
        name: "주사기 입구 밀봉",
        fixedValue: "고무마개로 공기가 새지 않게 막기",
        checkLabel: "공기가 새어 나가지 않도록 주사기 끝을 단단히 막았나요?",
      },
    ],
    dependentVariable: {
      name: "줄어든 공기 부피 (눈금 변화)",
      unit: "mL",
      chartType: "line",
    },
    safetyNotes: [
      "주사기 바늘은 절대 사용하지 않고, 플라스틱 주사기가 부러지지 않게 안전하게 눌러요.",
    ],
    inquiryTip:
      "액체(물)는 거의 눌리지 않지만, 기체(공기)는 힘을 줄수록 부피가 어떻게 변하는지 확인해 보세요!",
    sampleConclusion:
      "공기가 든 주사기를 1단계(4mL)에서 4단계(14mL)까지 세게 누를수록 기체의 부피가 더 많이 줄어들었습니다.",
    themeColor: "amber",
    iconName: "FlaskConical",
    simulateValue: (x) => Number((x * 3.5).toFixed(1)),
  },
  {
    id: "g3-2-earth-sea",
    grade: 3,
    semester: 2,
    unitNumber: 2,
    unitName: "지구의 모습 (지구와 바다)",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "buoyancy",
    title: "소금물의 진하기(바닷물 vs 민물)에 따라 달걀이 뜨는 높이",
    subtitle: "육지의 민물보다 소금이 녹아 있는 바닷물에서는 물체가 얼마나 더 잘 뜰까요?",
    achievementStandard: {
      code: "[4과06-02]",
      relatedCodes: ["[4과06-01]", "[4과06-02]", "[4과06-03]"],
      description:
        "바닷물의 특징을 육지의 물과 비교하고, 바닷가에서 볼 수 있는 다양한 지형을 조사할 수 있다.",
    },
    independentVariables: [
      {
        id: "salt-spoons",
        name: "물에 녹인 소금의 양",
        unit: "숟가락",
        presetValues: [0, 2, 4, 6, 8],
        min: 0,
        max: 8,
        step: 2,
        description: "0숟가락(민물)부터 소금을 2숟가락씩 늘려 녹이며 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-amount",
        name: "비커에 담긴 물의 양",
        fixedValue: "200mL로 일정",
        checkLabel: "모든 비커에 담긴 물의 양을 200mL로 똑같게 맞췄나요?",
      },
      {
        id: "same-object",
        name: "띄우는 물체(방울토마토·달걀)",
        fixedValue: "같은 물체 사용",
        checkLabel: "매번 물기를 닦은 똑같은 물체로 실험했나요?",
      },
    ],
    dependentVariable: {
      name: "물 위에 떠오른 높이",
      unit: "mm",
      chartType: "line",
    },
    safetyNotes: [
      "유리 비커가 깨지지 않도록 조심하고 소금물을 맛보지 않아요.",
    ],
    inquiryTip:
      "바닷물처럼 소금이 많이 녹아 있을수록 물체가 더 높이 떠오르는지 숫자로 비교해 보세요!",
    sampleConclusion:
      "소금 0숟가락(민물)에서는 0mm로 가라앉았지만, 8숟가락을 녹였을 때 18mm 높이로 가장 높이 떠올랐습니다.",
    themeColor: "amber",
    iconName: "Droplets",
    simulateValue: (x) => (x <= 1 ? 0 : Number(((x - 1) * 2.6).toFixed(1))),
  },
  {
    id: "g3-2-sound",
    grade: 3,
    semester: 2,
    unitNumber: 3,
    unitName: "소리의 성질",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "sound-wave",
    title: "자(고무줄)의 길이에 따른 소리의 높낮이와 떨림",
    subtitle: "책상 밖으로 나온 자의 길이를 다르게 하여 튕기면 소리의 높낮이는 어떻게 달라질까요?",
    achievementStandard: {
      code: "[4과07-02]",
      relatedCodes: ["[4과07-01]", "[4과07-02]", "[4과07-03]"],
      description:
        "큰 소리와 작은 소리, 높은 소리와 낮은 소리를 구분하고, 세기와 높낮이가 다른 소리를 낼 수 있다.",
    },
    independentVariables: [
      {
        id: "ruler-length",
        name: "책상 밖으로 나온 자의 길이",
        unit: "cm",
        presetValues: [10, 15, 20, 25],
        min: 10,
        max: 25,
        step: 5,
        description: "책상 끝에서 자가 튀어나온 길이를 10cm부터 25cm까지 길게 해요.",
      },
    ],
    controlledVariables: [
      {
        id: "pluck-strength",
        name: "자를 튕기는 세기",
        fixedValue: "항상 같은 세기(1cm 눌렀다 놓기)",
        checkLabel: "자를 아래로 누르는 깊이를 항상 같게 하여 튕겼나요?",
      },
      {
        id: "same-ruler",
        name: "자의 종류와 재질",
        fixedValue: "같은 플라스틱 30cm 자 사용",
        checkLabel: "실험 내내 같은 재질의 자로 측정했나요?",
      },
    ],
    dependentVariable: {
      name: "1초 동안 떨린 횟수 (진동수)",
      unit: "Hz",
      chartType: "line",
    },
    safetyNotes: [
      "자가 부러져 눈이나 손에 튀지 않도록 너무 세게 구부리지 않아요.",
    ],
    inquiryTip:
      "자의 길이가 짧을수록(10cm) 빠르게 떨리면서 높은 소리가 나는지 낮은 소리가 나는지 들어보세요!",
    sampleConclusion:
      "책상 밖으로 나온 자의 길이가 10cm(320Hz)일 때 가장 높은 소리가 나고, 25cm(110Hz)로 길어질수록 진동수가 줄어 낮은 소리가 났습니다.",
    themeColor: "amber",
    iconName: "Volume2",
    simulateValue: (x) => Math.round(3200 / Math.max(x, 5)),
  },
  {
    id: "g3-2-infection",
    grade: 3,
    semester: 2,
    unitNumber: 4,
    unitName: "감염병과 건강한 생활",
    domain: "과학과 사회",
    curriculum: "2022개정",
    scenePreset: "hand-wash",
    title: "올바른 손 씻기 시간에 따른 손 세균(형광 로션) 잔여율",
    subtitle: "비누로 손을 씻는 시간을 늘리면 손에 남은 세균 모형(형광 로션)은 얼마나 줄어들까요?",
    achievementStandard: {
      code: "[4과08-03]",
      relatedCodes: ["[4과08-01]", "[4과08-02]", "[4과08-03]"],
      description:
        "건강한 생활을 위해 필요한 감염병 예방 수칙을 공유하고, 생활 속에서 실천할 수 있다.",
    },
    independentVariables: [
      {
        id: "wash-seconds",
        name: "비누로 손 씻는 시간",
        unit: "초",
        presetValues: [0, 5, 15, 30],
        min: 0,
        max: 30,
        step: 5,
        description: "씻지 않음(0초)부터 올바른 손 씻기 권장 시간인 30초까지 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "soap-amount",
        name: "사용하는 물비누의 양",
        fixedValue: "펌프 1회분으로 동일",
        checkLabel: "매번 똑같은 양의 비누로 손을 씻었나요?",
      },
      {
        id: "lotion-amount",
        name: "처음 바른 형광 로션 양",
        fixedValue: "손바닥에 콩알 크기 1방울",
        checkLabel: "실험 전 형광 로션을 같은 양만큼 고르게 발랐나요?",
      },
    ],
    dependentVariable: {
      name: "제거된 세균 모형 비율",
      unit: "%",
      chartType: "bar",
    },
    safetyNotes: [
      "자외선 손전등(형광 뷰박스) 불빛을 눈에 직접 비추지 않도록 주의해요.",
    ],
    inquiryTip:
      "5초만 대충 씻었을 때와 30초 동안 손가락 사이·손톱까지 씻었을 때의 제거율을 비교해 보세요!",
    sampleConclusion:
      "5초 씻었을 때는 35%만 제거되었으나, 비누로 30초 동안 꼼꼼히 씻으면 98% 이상 세균 모형이 사라졌습니다.",
    themeColor: "amber",
    iconName: "ShieldCheck",
    simulateValue: (x) => {
      if (x <= 0) return 0;
      if (x <= 5) return 35;
      if (x <= 15) return 72;
      return 98;
    },
  },
];
