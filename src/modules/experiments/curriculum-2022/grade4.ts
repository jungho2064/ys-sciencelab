import type { ExperimentConfig } from "../types";

export const GRADE_4_2022_CONFIGS: ExperimentConfig[] = [
  // 4학년 1학기 (1~4단원)
  {
    id: "g4-1-magnet",
    grade: 4,
    semester: 1,
    unitNumber: 1,
    unitName: "자석의 이용",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "bar-magnet",
    title: "자석의 부위 및 거리에 따라 붙는 클립의 수",
    subtitle: "막대자석에서 클립이 가장 많이 붙는 부분과 거리에 따른 힘의 크기는 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과09-01]",
      relatedCodes: ["[4과09-01]", "[4과09-02]", "[4과09-03]"],
      description:
        "자석과 여러 가지 물체를 가까이했을 때 나타나는 현상을 관찰하고, 자석과 자석에 붙는 물체 사이에 작용하는 힘의 특징을 말할 수 있다.",
    },
    independentVariables: [
      {
        id: "magnet-distance",
        name: "자석과 클립 사이의 거리",
        unit: "cm",
        presetValues: [0, 1, 2, 3, 4],
        min: 0,
        max: 4,
        step: 1,
        description: "자석 끝(극)과 클립 사이의 거리를 0cm부터 4cm까지 띄워 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-magnet",
        name: "사용하는 막대자석의 종류",
        fixedValue: "같은 크기의 막대자석 극 사용",
        checkLabel: "실험 내내 같은 자석의 같은 극(끝부분)으로 측정했나요?",
      },
      {
        id: "same-clips",
        name: "클립의 크기와 재질",
        fixedValue: "작은 철 클립으로 통일",
        checkLabel: "플라스틱 클립을 빼고 모두 같은 철 클립만 사용했나요?",
      },
    ],
    dependentVariable: {
      name: "끌려와 붙은 클립 수",
      unit: "개",
      chartType: "bar",
    },
    safetyNotes: [
      "자석을 떨어뜨리면 깨지거나 자력이 약해지므로 떨어지지 않게 조심해요.",
    ],
    inquiryTip:
      "자석이 물체와 떨어져 있어도 힘이 작용할까요? 거리가 멀어질수록 붙는 클립 수가 어떻게 줄어드는지 확인해 보세요!",
    sampleConclusion:
      "자석과 클립 거리가 0cm일 때 16개 붙었지만, 3cm(2개), 4cm(0개)로 멀어질수록 자석의 힘이 빠르게 약해졌습니다.",
    themeColor: "sky",
    iconName: "Magnet",
    simulateValue: (x) => Math.max(0, Math.round(16 - x * 4.2)),
  },
  {
    id: "g4-1-water-state",
    grade: 4,
    semester: 1,
    unitNumber: 2,
    unitName: "물의 상태 변화",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "boiling-thermal",
    title: "물이 끓을 때 가열 시간에 따른 물의 온도 변화",
    subtitle: "물을 계속 가열하면 온도는 끝없이 올라갈까요, 끓는 동안 일정할까요?",
    achievementStandard: {
      code: "[4과10-02]",
      relatedCodes: ["[4과10-01]", "[4과10-02]", "[4과10-03]"],
      description:
        "물이 얼 때, 얼음이 녹을 때, 물이 증발할 때와 끓을 때, 수증기가 응결할 때의 변화를 관찰할 수 있다.",
    },
    independentVariables: [
      {
        id: "heating-minutes",
        name: "물을 가열한 시간",
        unit: "분",
        presetValues: [0, 2, 4, 6, 8, 10],
        min: 0,
        max: 10,
        step: 2,
        description: "초시계를 보며 2분마다 비커 속 물의 온도를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-vol-100",
        name: "처음 물의 양",
        fixedValue: "비커에 물 100mL로 일정",
        checkLabel: "처음에 넣은 물의 양이 100mL인지 확인했나요?",
      },
      {
        id: "heat-power",
        name: "가열 장치(핫플레이트) 세기",
        fixedValue: "가장 센 눈금으로 고정",
        checkLabel: "실험하는 동안 가열 장치의 세기를 바꾸지 않았나요?",
      },
    ],
    dependentVariable: {
      name: "물의 온도",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "보안경과 내열 장갑을 꼭 착용하고, 뜨거운 수증기에 손을 가까이 대지 않아요.",
    ],
    inquiryTip:
      "물이 100°C 근처에서 보글보글 끓기 시작한 6분, 8분, 10분일 때의 온도를 유심히 관찰해 보세요!",
    sampleConclusion:
      "0분(22°C)부터 6분(100°C)까지는 온도가 계속 올랐지만, 물이 끓기 시작한 6분~10분 동안은 100°C로 온도가 일정하게 유지되었습니다.",
    themeColor: "sky",
    iconName: "Thermometer",
    simulateValue: (x) => Math.min(100, Math.round(22 + x * 13)),
  },
  {
    id: "g4-1-land-change",
    grade: 4,
    semester: 1,
    unitNumber: 3,
    unitName: "땅의 변화",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "land-erosion",
    title: "빗면 경사도에 따라 흐르는 물이 모래를 깎고 쌓는 거리",
    subtitle: "강 상류(가파른 곳)와 하류(완만한 곳)에서는 흐르는 물의 작용이 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과11-01]",
      relatedCodes: ["[4과11-01]", "[4과11-02]", "[4과11-03]", "[4과11-04]"],
      description:
        "흐르는 물의 작용과 강 주변 지형의 특징을 관련지을 수 있다.",
    },
    independentVariables: [
      {
        id: "slope-angle",
        name: "모래판의 기울기 각도",
        unit: "°",
        presetValues: [10, 20, 30, 40],
        min: 10,
        max: 40,
        step: 10,
        description: "모래판 아래 받침대 높이를 높여 경사도를 다르게 해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-flow",
        name: "흘려보내는 물의 양과 높이",
        fixedValue: "물 300mL를 같은 높이에서 천천히 붓기",
        checkLabel: "모든 기울기에서 같은 양의 물을 같은 높이에서 부었나요?",
      },
      {
        id: "sand-shape",
        name: "처음 모래 언덕의 모양과 길이",
        fixedValue: "두께 3cm로 평평하게 다진 모래판",
        checkLabel: "매 실험 전에 모래판을 같은 모양과 두께로 다졌나요?",
      },
    ],
    dependentVariable: {
      name: "모래가 깎여 패인 깊이",
      unit: "mm",
      chartType: "line",
    },
    safetyNotes: [
      "물과 흙이 바닥에 튀어 미끄러지지 않도록 받침 쟁반을 깔고 실험해요.",
    ],
    inquiryTip:
      "경사가 가팔라질수록(40°) 물이 빠르게 흘러 땅을 깎는(침식) 힘이 얼마나 커지는지 비교해 보세요!",
    sampleConclusion:
      "기울기가 10°일 때는 4mm만 깎였지만, 40°로 가파를수록 22mm까지 깊게 깎여 물의 빠르기가 침식 작용을 크게 만든다는 것을 알았습니다.",
    themeColor: "sky",
    iconName: "Mountain",
    simulateValue: (x) => Math.round(x * 0.55 - 1),
  },
  {
    id: "g4-1-microbes",
    grade: 4,
    semester: 1,
    unitNumber: 4,
    unitName: "다양한 생물과 우리 생활",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "microbe-mold",
    title: "온도와 습도 조건에 따른 빵 곰팡이(균류) 번식 면적",
    subtitle: "곰팡이와 세균은 어떤 온도 환경에서 가장 빠르게 자랄까요?",
    achievementStandard: {
      code: "[4과12-01]",
      relatedCodes: ["[4과12-01]", "[4과12-02]", "[4과12-03]"],
      description:
        "균류·원생생물·세균을 관찰하여 특징과 사는 곳을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "storage-temp",
        name: "식빵 보관 온도",
        unit: "°C",
        presetValues: [4, 15, 25, 35],
        min: 4,
        max: 35,
        step: 5,
        description: "냉장 온도(4°C)부터 서늘한 곳(15°C), 따뜻하고 습한 곳(25~35°C)을 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "bread-moisture",
        name: "식빵에 뿌린 물의 양",
        fixedValue: "분무기로 2번씩 동일 분사",
        checkLabel: "모든 식빵 조각에 물의 양을 똑같이 적셔 밀봉했나요?",
      },
      {
        id: "observe-days",
        name: "관찰 기간",
        fixedValue: "5일 뒤 모눈종이로 면적 측정",
        checkLabel: "모두 똑같이 5일 뒤에 지퍼백을 열지 않고 측정했나요?",
      },
    ],
    dependentVariable: {
      name: "곰팡이가 핀 면적",
      unit: "cm²",
      chartType: "bar",
    },
    safetyNotes: [
      "곰팡이가 핀 지퍼백은 절대 열거나 냄새를 맡지 말고 관찰 후 안전하게 폐기해요.",
    ],
    inquiryTip:
      "음식을 냉장고(4°C)에 보관하면 왜 상하지 않고 오래가는지 실험 수치로 설명해 보세요!",
    sampleConclusion:
      "4°C에서는 0cm²로 곰팡이가 생기지 않았으나, 따뜻하고 습한 25°C(14cm²)와 35°C(19cm²)에서 곰팡이가 크게 번식했습니다.",
    themeColor: "sky",
    iconName: "Leaf",
    simulateValue: (x) => {
      if (x <= 6) return 0;
      if (x <= 18) return 4;
      if (x <= 28) return 14;
      return 19;
    },
  },

  // 4학년 2학기 (1~4단원)
  {
    id: "g4-2-night-sky",
    grade: 4,
    semester: 2,
    unitNumber: 1,
    unitName: "밤하늘 관찰",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "astronomy-moon",
    title: "음력 날짜에 따른 달의 밝은 부분(위상) 비율 변화",
    subtitle: "음력 초승(2일)부터 보름(15일), 그믐(27일)까지 달의 모양은 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과13-01]",
      relatedCodes: ["[4과13-01]", "[4과13-02]", "[4과13-03]"],
      description:
        "달의 모양과 표면, 달의 위상변화를 관찰하여 밤하늘 관찰에 흥미를 가질 수 있다.",
    },
    independentVariables: [
      {
        id: "lunar-day",
        name: "음력 날짜",
        unit: "일",
        presetValues: [2, 8, 15, 22, 28],
        min: 1,
        max: 29,
        step: 1,
        description: "음력 2일(초승달)부터 15일(보름달), 28일(그믐달)까지 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "observe-place",
        name: "관측 방향과 기준",
        fixedValue: "남쪽 하늘을 바라보며 관찰",
        checkLabel: "매일 밤 같은 방향(남쪽 하늘 기준)으로 달 모양을 기록했나요?",
      },
    ],
    dependentVariable: {
      name: "밝게 보이는 달 면적 비율",
      unit: "%",
      chartType: "line",
    },
    safetyNotes: [
      "밤하늘을 실제 관측할 때는 반드시 보호자와 함께 안전하고 어두운 공터에서 관찰해요.",
    ],
    inquiryTip:
      "음력 15일을 중심으로 달이 점점 차올랐다가 다시 작아지는 주기적 규칙성을 찾아보세요!",
    sampleConclusion:
      "음력 2일(8%)에서 8일(50% 상현달)을 거쳐 15일(100% 보름달)에 가장 둥글어졌다가 28일(5%)로 다시 줄어드는 규칙성이 있습니다.",
    themeColor: "sky",
    iconName: "Sparkles",
    simulateValue: (x) =>
      Math.round(((1 - Math.cos(((x - 1) / 29.5) * Math.PI * 2)) / 2) * 100),
  },
  {
    id: "g4-2-ecosystem",
    grade: 4,
    semester: 2,
    unitNumber: 2,
    unitName: "생물과 환경",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "plant-growth",
    title: "햇빛(비생물 요소)의 양에 따른 식물 싹의 잎 색과 생장량",
    subtitle: "생물 요소(식물)는 비생물 요소인 햇빛의 양에 따라 얼마나 다르게 자랄까요?",
    achievementStandard: {
      code: "[4과14-01]",
      relatedCodes: ["[4과14-01]", "[4과14-02]", "[4과14-03]"],
      description:
        "생태계의 구성 요소를 조사하여 생물 요소와 비생물 요소로 분류하고 관계를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "sunlight-hours",
        name: "하루 동안 햇빛을 쬐어 준 시간",
        unit: "시간",
        presetValues: [0, 2, 4, 8],
        min: 0,
        max: 8,
        step: 2,
        description: "어둠 상자(0시간)부터 햇빛이 잘 드는 곳(8시간)까지 다르게 해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-soil-water",
        name: "흙의 양과 물 주는 양",
        fixedValue: "모든 화분 같은 흙·매일 물 20mL",
        checkLabel: "햇빛 시간 외에 물과 흙, 온도는 모두 똑같이 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "일주일 후 줄기 굵기·생장 지수",
      unit: "점",
      chartType: "bar",
    },
    safetyNotes: [
      "화분이 창틀에서 떨어지지 않도록 안전한 실내 받침대 위에 올려 두어요.",
    ],
    inquiryTip:
      "햇빛을 받지 못한 식물의 잎 색깔과 굵기가 햇빛을 충분히 받은 식물과 어떻게 다른가요?",
    sampleConclusion:
      "햇빛이 0시간일 때는 노랗고 가늘게(생장지수 2점) 자랐지만, 8시간 햇빛을 받은 식물은 초록빛으로 튼튼하게(9점) 자랐습니다.",
    themeColor: "sky",
    iconName: "Leaf",
    simulateValue: (x) => Math.min(10, Math.round(2 + x * 0.9)),
  },
  {
    id: "g4-2-gases",
    grade: 4,
    semester: 2,
    unitNumber: 3,
    unitName: "여러 가지 기체",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "balloon-gas",
    title: "물의 온도에 따른 풍선(공기)의 부피 변화",
    subtitle: "공기가 담긴 페트병을 차가운 물과 뜨거운 물에 넣으면 기체의 부피는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과15-02]",
      relatedCodes: ["[4과15-01]", "[4과15-02]", "[4과15-03]", "[4과15-04]"],
      description:
        "온도나 압력에 따라 기체의 부피가 달라지는 현상을 관찰하고, 우리 주변에서 예를 찾을 수 있다.",
    },
    independentVariables: [
      {
        id: "bath-temp",
        name: "수조 속 물의 온도",
        unit: "°C",
        presetValues: [10, 30, 50, 70],
        min: 10,
        max: 70,
        step: 10,
        description: "얼음물(10°C)부터 뜨거운 물(70°C)까지 수조 온도를 높여가며 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-bottle",
        name: "페트병 크기와 고무풍선",
        fixedValue: "500mL 페트병 입구에 풍선 1개 밀봉",
        checkLabel: "같은 크기의 페트병과 고무풍선으로 공기가 새지 않게 했나요?",
      },
    ],
    dependentVariable: {
      name: "고무풍선 둘레 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "뜨거운 물 수조에 손을 직접 넣지 말고 장갑이나 집게를 사용해요.",
    ],
    inquiryTip:
      "찌그러진 탁구공을 뜨거운 물에 넣으면 왜 다시 펴지는지 실험 결과와 연결해 보세요!",
    sampleConclusion:
      "수조의 물 온도가 10°C(둘레 14cm)에서 70°C(둘레 23cm)로 높아질수록 병 속 기체의 부피가 커져 풍선이 더 크게 부풀었습니다.",
    themeColor: "sky",
    iconName: "Wind",
    simulateValue: (x) => Number((12.5 + x * 0.15).toFixed(1)),
  },
  {
    id: "g4-2-climate",
    grade: 4,
    semester: 2,
    unitNumber: 4,
    unitName: "기후 변화와 우리 생활",
    domain: "과학과 사회",
    curriculum: "2022개정",
    scenePreset: "climate-greenhouse",
    title: "온실기체(이산화탄소) 유무에 따른 페트병 내부 온도 상승",
    subtitle: "공기만 든 병과 이산화탄소를 채운 병에 햇빛(적외선 등)을 비추면 온도는 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과16-01]",
      relatedCodes: ["[4과16-01]", "[4과16-02]", "[4과16-03]"],
      description:
        "기후 변화 현상을 이해하고, 인간 활동이 지구 기후 변화에 미치는 영향과 대응 방법을 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "lamp-time",
        name: "전등(햇빛 모형)을 비춘 시간",
        unit: "분",
        presetValues: [0, 2, 4, 6, 8],
        min: 0,
        max: 8,
        step: 2,
        description: "탄산음료 기체(이산화탄소)가 든 병의 온도 변화를 2분마다 기록해요.",
      },
    ],
    controlledVariables: [
      {
        id: "lamp-distance",
        name: "전등과 페트병 사이 거리",
        fixedValue: "20cm 거리에서 수직으로 비추기",
        checkLabel: "전등과 두 페트병 사이의 거리를 20cm로 똑같게 맞췄나요?",
      },
    ],
    dependentVariable: {
      name: "이산화탄소 병 내부 온도",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "전등 갓이 매우 뜨거울 수 있으므로 전구를 맨손으로 만지지 않아요.",
    ],
    inquiryTip:
      "일반 공기 병보다 온실기체가 많은 병의 온도가 몇 °C 더 높게 올라가는지 살펴보고 생활 속 탄소 줄이기 방법을 떠올려 보세요!",
    sampleConclusion:
      "이산화탄소가 채워진 병은 0분(23°C)에서 8분(34°C)까지 빠르게 올라, 온실기체가 많아질수록 지구의 온도가 상승함을 확인했습니다.",
    themeColor: "sky",
    iconName: "Globe",
    simulateValue: (x) => Number((23 + x * 1.4).toFixed(1)),
  },
];
