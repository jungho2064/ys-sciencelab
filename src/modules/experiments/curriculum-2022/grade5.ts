import type { ExperimentConfig } from "../types";

export const GRADE_5_2022_CONFIGS: ExperimentConfig[] = [
  // 5학년 1학기 (1, 2, 4단원 — 3단원 '용해와 용액'은 sample-dissolution 모듈로 제공)
  {
    id: "g5-1-strata",
    grade: 5,
    semester: 1,
    unitNumber: 1,
    unitName: "지층과 화석",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "strata-sieve",
    title: "퇴적물 알갱이 크기에 따른 가라앉는 시간 비교",
    subtitle: "자갈, 모래, 진흙을 물이 담긴 수조에 동시에 넣으면 어떤 순서로 지층이 쌓일까요?",
    achievementStandard: {
      code: "[6과01-01]",
      relatedCodes: ["[6과01-01]", "[6과01-02]", "[6과01-03]"],
      description:
        "지층의 특징을 알고, 지층의 형성 과정을 모형으로 표현하며 퇴적암을 분류할 수 있다.",
    },
    independentVariables: [
      {
        id: "grain-size",
        name: "퇴적물 알갱이 평균 지름",
        unit: "mm",
        presetValues: [0.1, 1, 5, 10],
        min: 0.1,
        max: 10,
        step: 1,
        description: "진흙(0.1mm), 모래(1mm), 작은 자갈(5mm), 큰 자갈(10mm)을 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-column",
        name: "눈금실린더 물의 높이",
        fixedValue: "30cm 높이로 물 채우기",
        checkLabel: "모두 같은 30cm 높이의 물에서 바닥까지 떨어뜨렸나요?",
      },
    ],
    dependentVariable: {
      name: "바닥에 가라앉는 데 걸린 시간",
      unit: "초",
      chartType: "bar",
    },
    safetyNotes: [
      "자갈을 유리 실린더에 세게 떨어뜨리면 바닥이 깨질 수 있으니 물 위에서 살짝 놓아요.",
    ],
    inquiryTip:
      "알갱이가 크고 무거울수록 바닥에 먼저 가라앉아 아래층을 이룬다는 점에 주목해 보세요!",
    sampleConclusion:
      "큰 자갈(10mm: 0.4초)이 가장 빨리 가라앉고 진흙(0.1mm: 18초)이 가장 늦게 가라앉아 알갱이 크기별로 지층이 층층이 쌓였습니다.",
    themeColor: "emerald",
    iconName: "Mountain",
    simulateValue: (x) => {
      if (x <= 0.2) return 18.0;
      if (x <= 1.5) return 3.2;
      if (x <= 6) return 0.9;
      return 0.4;
    },
  },
  {
    id: "g5-1-light",
    grade: 5,
    semester: 1,
    unitNumber: 2,
    unitName: "빛의 성질",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "optics",
    title: "손전등과 물체 사이의 거리에 따른 그림자·상 크기 (빛의 직진)",
    subtitle: "손전등이 물체에 가까워질수록 빛의 직진 때문에 그림자의 크기는 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과02-02]",
      relatedCodes: ["[6과02-01]", "[6과02-02]", "[6과02-03]"],
      description:
        "빛이 나아가는 현상을 관찰하여 빛이 직진, 반사, 굴절하는 성질이 있음을 말할 수 있다.",
    },
    independentVariables: [
      {
        id: "light-object-distance",
        name: "손전등과 물체 사이의 거리",
        unit: "cm",
        presetValues: [10, 15, 20, 25, 30],
        min: 10,
        max: 30,
        step: 5,
        description: "손전등을 물체로부터 10cm에서 30cm까지 5cm씩 멀리 이동해요.",
      },
    ],
    controlledVariables: [
      {
        id: "object-screen-distance",
        name: "물체와 스크린 사이의 거리",
        fixedValue: "15cm로 고정",
        checkLabel: "물체와 스크린 사이의 거리를 15cm로 고정했나요?",
      },
      {
        id: "same-object",
        name: "물체의 크기",
        fixedValue: "가로 6cm 별 모양 판 사용",
        checkLabel: "같은 크기(6cm)의 물체를 바꾸지 않고 사용했나요?",
      },
    ],
    dependentVariable: {
      name: "스크린 그림자의 가로 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "손전등이나 레이저 빛을 친구의 눈에 직접 비추지 않도록 꼭 지켜요.",
    ],
    inquiryTip:
      "빛이 곧게 나아가기(직진) 때문에 손전등이 물체에 가까울수록 그림자가 얼마나 커지는지 숫자로 비교해 보세요!",
    sampleConclusion:
      "손전등과 물체 거리가 10cm일 때 그림자가 15cm로 가장 크고, 30cm일 때 9cm로 줄어들어 거리가 가까울수록 그림자가 커졌습니다.",
    themeColor: "emerald",
    iconName: "Sun",
    simulateValue: (x) => Number(((6 * (x + 15)) / Math.max(x, 5)).toFixed(1)),
  },
  {
    id: "g5-1-body",
    grade: 5,
    semester: 1,
    unitNumber: 4,
    unitName: "우리 몸의 구조와 기능",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "heart-pulse",
    title: "운동 강도에 따른 1분 동안의 맥박수와 호흡수 변화",
    subtitle: "가만히 있을 때, 걸을 때, 제자리달리기를 할 때 심장 박동(맥박수)은 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과04-02]",
      relatedCodes: ["[6과04-01]", "[6과04-02]", "[6과04-03]"],
      description:
        "소화, 순환, 호흡, 배설 기관의 구조와 기능을 알아보고, 우리 몸의 여러 기관이 서로 관련되어 있음을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "exercise-level",
        name: "운동 강도 (0:휴식 1:천천히 걷기 2:제자리 뛰기 3:빠르게 달리기)",
        unit: "단계",
        presetValues: [0, 1, 2, 3],
        min: 0,
        max: 3,
        step: 1,
        description: "휴식(0단계)부터 빠르게 달리기(3단계)까지 운동 직후 맥박을 재요.",
      },
    ],
    controlledVariables: [
      {
        id: "exercise-duration",
        name: "운동 시간과 측정 시간",
        fixedValue: "1분 운동 후 즉시 1분간 맥박 측정",
        checkLabel: "각 단계마다 똑같이 1분간 활동한 뒤 손목 맥박을 쟀나요?",
      },
    ],
    dependentVariable: {
      name: "1분간 맥박수",
      unit: "회",
      chartType: "line",
    },
    safetyNotes: [
      "호흡기 질환이 있거나 컨디션이 안 좋은 친구는 무리해서 뛰지 않고 휴식하며 기록해요.",
    ],
    inquiryTip:
      "운동할 때 우리 몸에 산소와 영양분이 더 많이 필요하기 때문에 심장이 어떻게 반응하는지 설명해 보세요!",
    sampleConclusion:
      "휴식(0단계: 75회)에서 빠르게 달리기(3단계: 138회)로 운동 강도가 커질수록 1분당 맥박수가 크게 증가했습니다.",
    themeColor: "emerald",
    iconName: "Sparkles",
    simulateValue: (x) => Math.round(75 + x * 21),
  },

  // 5학년 2학기 (1~4단원)
  {
    id: "g5-2-mixtures",
    grade: 5,
    semester: 2,
    unitNumber: 1,
    unitName: "혼합물의 분리",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "mixture-sieve",
    title: "체의 구멍 크기에 따라 분리되는 고체 혼합물의 비율",
    subtitle: "좁쌀, 팥, 검은콩이 섞인 혼합물을 구멍 크기가 다른 체로 걸러내면 어떻게 분리될까요?",
    achievementStandard: {
      code: "[6과05-01]",
      relatedCodes: ["[6과05-01]", "[6과05-02]", "[6과05-03]"],
      description:
        "알갱이의 크기가 다른 고체 혼합물과 골고루 섞이지 않는 액체 혼합물을 분리할 수 있다.",
    },
    independentVariables: [
      {
        id: "sieve-mesh-mm",
        name: "체 눈(구멍)의 크기",
        unit: "mm",
        presetValues: [2, 4, 7, 10],
        min: 2,
        max: 10,
        step: 1,
        description: "체 구멍이 2mm(좁쌀 통과)부터 10mm(모두 통과)까지 키워가며 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "mixture-weight",
        name: "처음 혼합물의 전체 무게",
        fixedValue: "좁쌀·팥·콩 각 20g (총 60g)",
        checkLabel: "매번 같은 비율과 무게(총 60g)의 혼합물을 사용했나요?",
      },
    ],
    dependentVariable: {
      name: "체를 빠져나온 알갱이 무게",
      unit: "g",
      chartType: "bar",
    },
    safetyNotes: [
      "분리한 곡식 알갱이가 바닥에 떨어져 밟히지 않도록 쟁반 위에서 체를 흔들어요.",
    ],
    inquiryTip:
      "혼합물을 이루는 물질의 어떤 성질(크기, 자석에 붙는 성질, 물에 녹는 성질 등)을 이용하면 깔끔하게 분리할 수 있을까요?",
    sampleConclusion:
      "체 구멍 2mm에서는 좁쌀 20g만, 7mm에서는 좁쌀과 팥 40g이, 10mm에서는 60g 전체가 빠져나와 알갱이 크기 차이로 분리할 수 있었습니다.",
    themeColor: "emerald",
    iconName: "FlaskConical",
    simulateValue: (x) => {
      if (x <= 2) return 20;
      if (x <= 5) return 25;
      if (x <= 8) return 40;
      return 60;
    },
  },
  {
    id: "g5-2-weather",
    grade: 5,
    semester: 2,
    unitNumber: 2,
    unitName: "날씨와 우리 생활",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "weather-breeze",
    title: "가열 시간에 따른 모래(육지)와 물(바다)의 온도 차이",
    subtitle: "낮에 햇빛을 받을 때 육지와 바다의 온도가 다르게 변하면 바람은 어느 쪽으로 불까요?",
    achievementStandard: {
      code: "[6과06-03]",
      relatedCodes: ["[6과06-01]", "[6과06-02]", "[6과06-03]"],
      description:
        "기상 요소를 조사하고 이슬·안개·구름의 생성 및 고기압과 저기압에 따른 날씨·바람 특징을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "heat-time-min",
        name: "전등으로 비춘 시간",
        unit: "분",
        presetValues: [0, 3, 6, 9, 12],
        min: 0,
        max: 12,
        step: 3,
        description: "모래와 물이 담긴 비커에 동시에 전등을 비추며 3분마다 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-lamp-dist",
        name: "전등 높이와 거리",
        fixedValue: "모래·물 비커에서 똑같이 15cm 위",
        checkLabel: "전등 빛이 모래와 물에 똑같은 거리와 세기로 닿나요?",
      },
    ],
    dependentVariable: {
      name: "모래와 물의 온도 차이",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "적외선 전등이 매우 뜨거우므로 실험 중 전등 갓을 만지지 않아요.",
    ],
    inquiryTip:
      "모래가 물보다 빨리 데워지기 때문에 낮에는 바다에서 육지로 해풍이 부는 원리를 연결해 보세요!",
    sampleConclusion:
      "0분에는 모래와 물의 온도 차가 0°C였으나, 12분 후에는 모래가 훨씬 빨리 데워져 온도 차이가 6.8°C까지 커졌습니다.",
    themeColor: "emerald",
    iconName: "Wind",
    simulateValue: (x) => Number((x * 0.56).toFixed(1)),
  },
  {
    id: "g5-2-heat",
    grade: 5,
    semester: 2,
    unitNumber: 3,
    unitName: "열과 우리 생활",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "insulation",
    title: "단열재의 두께(겹 수)에 따라 30분 후 유지되는 물 온도",
    subtitle: "보온병이나 집을 지을 때 단열재를 두껍게 사용하면 열의 이동을 얼마나 막을 수 있을까요?",
    achievementStandard: {
      code: "[6과07-04]",
      relatedCodes: ["[6과07-01]", "[6과07-02]", "[6과07-03]", "[6과07-04]"],
      description:
        "온도가 다른 두 물체 사이의 열 이동을 이해하고, 단열을 이용해 온도를 오래 유지하는 장치를 만들 수 있다.",
    },
    independentVariables: [
      {
        id: "insulator-layers",
        name: "단열재(에어캡·펠트) 감싼 겹 수",
        unit: "겹",
        presetValues: [0, 1, 2, 4, 6],
        min: 0,
        max: 6,
        step: 1,
        description: "감싸지 않음(0겹)부터 6겹까지 감싼 뒤 뜨거운 물의 온도 유지를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "start-hot-temp",
        name: "처음 물의 온도와 양",
        fixedValue: "80°C 뜨거운 물 150mL",
        checkLabel: "모든 컵에 처음 넣은 물의 온도와 양이 80°C, 150mL로 같나요?",
      },
    ],
    dependentVariable: {
      name: "30분 후 남아 있는 물 온도",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "80°C 뜨거운 물을 컵에 부을 때 화상을 입지 않도록 선생님의 도움을 받아요.",
    ],
    inquiryTip:
      "단열재가 두꺼울수록 열이 바깥으로 빠져나가는 것을 막아 온도가 덜 내려가는지 확인해 보세요!",
    sampleConclusion:
      "단열재가 없을 때(0겹)는 30분 후 41°C로 식었지만, 6겹으로 감쌌을 때는 69°C로 따뜻함이 훨씬 오래 유지되었습니다.",
    themeColor: "emerald",
    iconName: "Thermometer",
    simulateValue: (x) => Math.min(78, Math.round(41 + x * 4.7)),
  },
  {
    id: "g5-2-energy",
    grade: 5,
    semester: 2,
    unitNumber: 4,
    unitName: "자원과 에너지",
    domain: "과학과 사회",
    curriculum: "2022개정",
    scenePreset: "solar-tech",
    title: "태양광 패널이 빛을 받는 각도에 따른 발전 전압",
    subtitle: "지속가능한 재생에너지인 태양광 패널은 빛을 어떤 각도로 받을 때 전기를 가장 많이 만들까요?",
    achievementStandard: {
      code: "[6과08-02]",
      relatedCodes: ["[6과08-01]", "[6과08-02]", "[6과08-03]"],
      description:
        "재생에너지의 종류를 조사하고, 자원과 에너지를 효율적이고 지속가능하게 이용하는 방법을 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "panel-angle",
        name: "빛과 태양광 패널이 이루는 각도",
        unit: "°",
        presetValues: [15, 30, 60, 90],
        min: 15,
        max: 90,
        step: 15,
        description: "비스듬한 각도(15°)부터 빛과 수직인 90°까지 패널 각도를 조절해요.",
      },
    ],
    controlledVariables: [
      {
        id: "light-intensity",
        name: "조명 세기와 패널 거리",
        fixedValue: "30cm 거리에서 같은 밝기로 비추기",
        checkLabel: "전등과의 거리를 30cm로 고정하고 각도만 바꿨나요?",
      },
    ],
    dependentVariable: {
      name: "측정된 발전 전압",
      unit: "V",
      chartType: "bar",
    },
    safetyNotes: [
      "전선 집게가 서로 닿아 합선되지 않도록 정돈한 뒤 측정해요.",
    ],
    inquiryTip:
      "태양광 패널이 햇빛과 수직(90°)에 가까워질수록 전기가 얼마나 더 잘 만들어지나요?",
    sampleConclusion:
      "빛과 패널의 각도가 15°(1.1V)일 때보다 수직인 90°(4.2V)일 때 단위 면적당 빛을 가장 많이 받아 발전 전압이 가장 높았습니다.",
    themeColor: "emerald",
    iconName: "Zap",
    simulateValue: (x) =>
      Number((4.2 * Math.sin(Math.min(Math.max(x, 10), 90) * (Math.PI / 180))).toFixed(1)),
  },
];
