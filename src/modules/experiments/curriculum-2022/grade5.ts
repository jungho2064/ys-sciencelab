import type { ExperimentConfig } from "../types";

export const GRADE_5_2022_CONFIGS: ExperimentConfig[] = [
  // 5학년 1학기 ([6과01], [6과02], [6과04] — [6과03] 용해와 용액은 sample-dissolution ID 유지)
  {
    id: "g5-1-strata",
    grade: 5,
    semester: 1,
    unitNumber: 1,
    unitName: "지층과 화석",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "strata-sieve",
    title: "퇴적물 알갱이 크기에 따른 침강 속도·지층 형성 및 화석 생성",
    subtitle:
      "자갈·모래·진흙을 물 수조에 넣으면 입자 크기에 따라 어떤 속도로 가라앉아 지층과 화석이 만들어질까요?",
    achievementStandard: {
      code: "[6과01-01]",
      relatedCodes: ["[6과01-01]", "[6과01-02]", "[6과01-03]"],
      description:
        "지층의 특징과 형성 과정을 모형으로 설명하고, 퇴적암과 화석의 생성 과정을 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "grain-size",
        name: "퇴적물 알갱이 평균 지름 (진흙 0.1 / 모래 1 / 작은자갈 5 / 큰자갈 10)",
        unit: "mm",
        presetValues: [0.1, 1, 5, 10],
        min: 0.1,
        max: 10,
        step: 1,
        description:
          "진흙(0.1mm), 모래(1mm), 작은 자갈(5mm), 큰 자갈(10mm)의 물속 침강 시간과 지층 순서를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-column",
        name: "투명 수조 물의 높이",
        fixedValue: "30cm 높이로 일정하게 채우기",
        checkLabel: "모두 같은 30cm 높이의 수면에서 퇴적물을 투입했나요?",
      },
      {
        id: "sediment-mass",
        name: "투입하는 퇴적물의 양",
        fixedValue: "각 종류별 동일 부피(1컵) 투입",
        checkLabel: "자갈·모래·진흙을 같은 양씩 넣어 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "바닥까지 가라앉는 시간",
      unit: "초",
      chartType: "bar",
    },
    safetyNotes: [
      "자갈을 유리 수조에 세게 떨어뜨리면 깨질 수 있으니 수면 가까이에서 천천히 넣어요.",
    ],
    inquiryTip:
      "알갱이가 크고 무거울수록 가장 먼저 바닥에 가라앉아 아래층을 이루고, 그 사이 생물 유해가 묻혀 다져지면 화석이 만들어져요!",
    sampleConclusion:
      "큰 자갈(10mm: 0.4초)→작은 자갈(5mm: 0.9초)→모래(1mm: 3.2초)→진흙(0.1mm: 18.0초) 순으로 가라앉아 아래부터 크기별 지층이 쌓였습니다.",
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
    title: "안전 광원 입사각에 따른 빛의 반사·굴절 경로와 꺾인 각도 관찰",
    subtitle:
      "안전 LED 빛줄기를 거울, 물수조, 프리즘, 볼록렌즈에 비출 때 빛이 들어가는 각도에 따라 경로는 어떻게 달라질까요?",
    achievementStandard: {
      code: "[6과02-02]",
      relatedCodes: ["[6과02-01]", "[6과02-02]", "[6과02-03]"],
      description:
        "빛이 거울에서 반사되고 물·유리·프리즘·볼록렌즈에서 굴절하는 현상을 관찰하여 빛의 성질을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "incidence-angle",
        name: "빛이 들어가는 각도 (입사각)",
        unit: "°",
        presetValues: [15, 30, 45, 60, 75],
        min: 10,
        max: 80,
        step: 5,
        description:
          "각도기 판 기준 빛이 들어가는 각도를 15°에서 75°까지 조절하며 거울 반사와 물속 굴절 각도를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "optical-medium",
        name: "수조 속 물의 양과 투명도",
        fixedValue: "맑은 물이 담긴 투명 사각 수조 고정",
        checkLabel: "각도를 바꿀 때 수조의 물 높이와 위치를 같게 유지했나요?",
      },
      {
        id: "laser-wavelength",
        name: "안전 광원 장치 종류",
        fixedValue: "교육용 안전 LED 광원 장치 고정",
        checkLabel: "같은 광원 장치로 각도만 조절하며 관찰했나요?",
      },
    ],
    dependentVariable: {
      name: "물속에서 꺾인 각도 (굴절각)",
      unit: "°",
      chartType: "line",
    },
    safetyNotes: [
      "교육용 광원 장치 빛이라도 절대로 친구의 눈이나 거울 반사광을 직접 바라보지 않아요.",
    ],
    inquiryTip:
      "거울에서는 빛이 들어가는 각도와 반사되는 각도가 같고, 공기에서 물로 비스듬히 들어가면 경계면에서 안쪽으로 꺾이는 굴절이 일어나요!",
    sampleConclusion:
      "물수조에서 빛이 들어가는 각도가 15°(11°)→30°(22°)→45°(32°)→60°(41°)→75°(47°)로 커질수록 물속에서 꺾인 각도도 커졌지만 항상 원래 각도보다 작았습니다.",
    themeColor: "emerald",
    iconName: "Sun",
    simulateValue: (x) => {
      const sinI = Math.sin((Math.min(Math.max(x, 0), 85) * Math.PI) / 180);
      const radR = Math.asin(Math.min(1, sinI / 1.333));
      return Math.round((radR * 180) / Math.PI);
    },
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
    title: "운동 강도·호흡 변인에 따른 심장 박동, 폐 팽창과 혈액 순환 변화",
    subtitle:
      "운동 강도가 커지면 우리 몸의 심장(순환), 폐(호흡), 소화·배설·근육 기관은 어떻게 협력하여 반응할까요?",
    achievementStandard: {
      code: "[6과04-02]",
      relatedCodes: ["[6과04-01]", "[6과04-02]", "[6과04-03]"],
      description:
        "뼈와 근육, 소화·순환·호흡·배설 기관의 구조와 기능을 알고, 운동 시 여러 기관이 서로 관련되어 작용함을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "exercise-level",
        name: "운동 강도 (0:휴식 1:걷기 2:제자리뛰기 3:전력달리기)",
        unit: "단계",
        presetValues: [0, 1, 2, 3],
        min: 0,
        max: 3,
        step: 1,
        description:
          "휴식(0단계)부터 전력달리기(3단계)까지 운동 강도에 따른 심장 박동(맥박수)과 폐 팽창·호흡수를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "exercise-duration",
        name: "운동 시간과 측정 기준",
        fixedValue: "1분 활동 직후 1분간 심장 박동 측정",
        checkLabel: "모든 운동 단계에서 같은 시간(1분) 활동 후 맥박을 측정했나요?",
      },
    ],
    dependentVariable: {
      name: "1분간 심장 박동수 (맥박)",
      unit: "회",
      chartType: "line",
    },
    safetyNotes: [
      "실제 체육·과학 활동 중 어지럽거나 숨이 차면 즉시 멈추고 휴식해요.",
    ],
    inquiryTip:
      "운동 강도가 높을수록 근육에 산소와 영양분이 많이 필요해 폐가 더 크고 빠르게 팽창하며 심장이 혈액을 빠르게 펌프질해요!",
    sampleConclusion:
      "휴식(0단계: 72회/분)에서 전력달리기(3단계: 138회/분)로 운동 강도가 커질수록 심장 박동과 호흡수, 혈액 순환 속도가 함께 빨라졌습니다.",
    themeColor: "emerald",
    iconName: "Sparkles",
    simulateValue: (x) => Math.round(72 + x * 22),
  },

  // 5학년 2학기 ([6과05] ~ [6과08])
  {
    id: "g5-2-mixtures",
    grade: 5,
    semester: 2,
    unitNumber: 1,
    unitName: "혼합물의 분리",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "mixture-sieve",
    title: "위쪽 체(거름망) 눈 크기(2mm~10mm)에 따른 고체 혼합물 분리",
    subtitle:
      "좁쌀(1.8mm), 팥(5.5mm), 검은콩(9mm) 혼합물을 구멍 크기가 다른 체로 걸러내면 받침 용기에 얼마나 통과할까요?",
    achievementStandard: {
      code: "[6과05-01]",
      relatedCodes: ["[6과05-01]", "[6과05-02]", "[6과05-03]"],
      description:
        "알갱이의 크기 차이를 이용해 체로 고체 혼합물을 분리하고, 물질의 성질에 따른 분리 원리를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "sieve-mesh-mm",
        name: "위쪽 체 눈(거름망 구멍) 크기",
        unit: "mm",
        presetValues: [2, 4, 7, 10],
        min: 2,
        max: 10,
        step: 1,
        description:
          "체 눈 크기를 2mm에서 10mm까지 바꾸며 아래쪽 받침 용기로 통과하는 알갱이 무게(g)를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "mixture-weight",
        name: "처음 혼합물 구성과 무게",
        fixedValue: "좁쌀 20g + 팥 20g + 검은콩 20g (총 60g)",
        checkLabel: "매번 같은 구성과 전체 무게(60g)의 혼합물을 체 위에 올렸나요?",
      },
      {
        id: "shaking-time",
        name: "체를 흔드는 시간",
        fixedValue: "동일한 세기로 충분히 흔들어 분리",
        checkLabel: "구멍보다 작은 알갱이가 모두 빠질 때까지 충분히 흔들었나요?",
      },
    ],
    dependentVariable: {
      name: "받침 용기로 통과한 무게",
      unit: "g",
      chartType: "bar",
    },
    safetyNotes: [
      "분리한 곡식 알갱이가 바닥에 떨어져 미끄러지지 않게 받침 용기 위에서 체를 흔들어요.",
    ],
    inquiryTip:
      "체 눈보다 작은 알갱이는 아래쪽 받침 용기로 떨어지고, 체 눈보다 큰 알갱이는 위쪽 거름망에 남는 원리를 숫자로 정리해 보세요!",
    sampleConclusion:
      "체 눈 2mm(20g: 좁쌀만 통과)→4mm(20g)→7mm(40g: 좁쌀+팥 통과)→10mm(60g: 모두 통과)로 알갱이 크기 차이를 이용해 분리할 수 있었습니다.",
    themeColor: "emerald",
    iconName: "FlaskConical",
    simulateValue: (x) => {
      if (x < 2) return 0;
      if (x < 6) return 20;
      if (x < 9) return 40;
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
    title: "습도·기압에 따른 이슬·안개(구름) 응결과 낮·밤 해륙풍 관찰",
    subtitle:
      "공기의 습도와 기압(고기압·저기압)이 달라지면 이슬과 안개(구름)는 얼마나 잘 생기고, 낮과 밤의 해륙풍은 어느 방향으로 불까요?",
    achievementStandard: {
      code: "[6과06-02]",
      relatedCodes: ["[6과06-01]", "[6과06-02]", "[6과06-03]"],
      description:
        "습도와 기압 변화에 따른 이슬·안개·구름의 생성 현상을 관찰하고, 낮과 밤에 부는 해륙풍의 방향을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "relative-humidity",
        name: "공기의 습도",
        unit: "%",
        presetValues: [30, 50, 70, 90],
        min: 20,
        max: 100,
        step: 5,
        description:
          "기온 25°C·저기압 조건에서 습도를 30%부터 90%까지 높이며 집기병 속 이슬·안개(구름) 응결 정도를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "air-temp-base",
        name: "처음 공기의 기온",
        fixedValue: "25°C 일정 기준",
        checkLabel: "습도 변화 실험 시 처음 기온을 25°C로 같게 맞추었나요?",
      },
      {
        id: "pressure-drop",
        name: "기압 조건 (저기압 기준)",
        fixedValue: "동일한 저기압(흐림·구름) 조건 적용",
        checkLabel: "안개 발생 비교 시 같은 기압 조건을 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "안개·구름 응결 정도",
      unit: "%",
      chartType: "line",
    },
    safetyNotes: [
      "실제 교실에서 따뜻한 물과 얼음으로 안개 발생 실험을 할 때 뜨거운 물에 데이지 않도록 조심해요.",
    ],
    inquiryTip:
      "공기에 수증기가 많고(습도↑) 저기압이 되어 공기가 식으면 이슬과 안개·구름이 쉽게 생기며, 낮에는 바다→육지(해풍), 밤에는 육지→바다(육풍)로 바람이 불어요!",
    sampleConclusion:
      "습도가 30%(34%)→50%(52%)→70%(70%)→90%(89%)로 높아질수록 집기병 속 안개·구름 응결이 짙어졌고, 낮에는 해풍·밤에는 육풍이 불었습니다.",
    themeColor: "emerald",
    iconName: "Wind",
    simulateValue: (x) =>
      Math.min(100, Math.max(0, Math.round(x * 0.92 + 6))),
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
    title: "구리·철·유리 막대 열전도(시온 스티커·촛농) 및 물수조 대류 흐름",
    subtitle:
      "같은 불꽃으로 가열할 때 구리·철·유리 막대의 열전도 속도는 어떻게 다르고, 물속 열은 어떤 대류 경로로 이동할까요?",
    achievementStandard: {
      code: "[6과07-02]",
      relatedCodes: ["[6과07-01]", "[6과07-02]", "[6과07-03]", "[6과07-04]"],
      description:
        "고체에서의 열의 이동(전도)이 물질의 종류에 따라 다름을 비교하고, 액체에서의 열의 이동(대류)을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "rod-material-idx",
        name: "막대 물질 번호 (1:구리 2:철 3:유리)",
        unit: "번",
        presetValues: [1, 2, 3],
        min: 1,
        max: 3,
        step: 1,
        description:
          "1번 구리, 2번 철, 3번 유리 막대를 동시에 가열해 끝부분 시온 스티커와 촛농이 녹을 때까지의 시간을 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "rod-dimensions",
        name: "막대의 길이와 굵기",
        fixedValue: "길이 20cm · 지름 6mm로 동일",
        checkLabel: "구리·철·유리 막대의 길이와 굵기가 모두 같나요?",
      },
      {
        id: "same-heat-source",
        name: "안전 가열판 세기와 거리",
        fixedValue: "동일한 안전 가열판 세기 유지",
        checkLabel: "세 막대의 시작 끝부분을 같은 열원으로 동시에 가열했나요?",
      },
    ],
    dependentVariable: {
      name: "끝부분 시온 스티커 변색·촛농 녹는 시간",
      unit: "초",
      chartType: "bar",
    },
    safetyNotes: [
      "가열한 금속 막대와 뜨거운 물수조는 매우 뜨거우므로 반드시 면장갑을 착용하고 맨손으로 만지지 않아요.",
    ],
    inquiryTip:
      "구리(약 18초)가 철(약 45초), 유리(약 95초)보다 훨씬 빨리 열을 전달하며, 물수조에서는 데워진 빨간 물이 위로 올라가고 차가운 파란 물이 아래로 내려오는 대류가 일어나요!",
    sampleConclusion:
      "열전도 실험에서 끝부분 시온 스티커 변색·촛농 녹는 시간은 구리(18초) < 철(45초) < 유리(95초) 순으로 구리가 열을 가장 빠르게 전달했습니다.",
    themeColor: "emerald",
    iconName: "Thermometer",
    simulateValue: (x) => {
      const m = Math.round(x);
      if (m <= 1) return 18;
      if (m === 2) return 45;
      return 95;
    },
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
    title: "생태계 에너지 흐름 및 교실 소형 태양전지 키트 에너지 전환",
    subtitle:
      "소형 태양전지판에 비추는 빛의 세기를 바꾸면 전기 에너지와 미니 선풍기·LED·발열판 출력은 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과08-02]",
      relatedCodes: ["[6과08-01]", "[6과08-02]", "[6과08-03]"],
      description:
        "생태계 에너지 흐름과 다양한 에너지 전환 과정을 이해하고, 에너지 손실을 줄이는 지속가능한 이용 방법을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "solar-input-pct",
        name: "소형 태양전지판에 비추는 빛의 세기",
        unit: "%",
        presetValues: [25, 50, 75, 100],
        min: 25,
        max: 100,
        step: 5,
        description:
          "교실 소형 태양전지 키트에 빛의 세기를 25%부터 100%까지 비추며 미니 선풍기·LED·발열판으로 전환되는 출력을 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "conversion-chain",
        name: "에너지 전환 장치 구성",
        fixedValue: "교육용 소형 태양전지판(15%) → 미니 선풍기(80%) 기준",
        checkLabel: "빛의 세기를 바꿀 때 같은 소형 태양전지판과 연결 장치를 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "최종 전환 에너지 출력",
      unit: "mW",
      chartType: "bar",
    },
    safetyNotes: [
      "에너지 전환 중 발열판이나 전등이 따뜻해질 수 있으니 주의하고, 스탠드 불빛을 눈으로 직접 보지 않아요.",
    ],
    inquiryTip:
      "에너지가 다른 형태로 바뀔 때는 일부가 열이나 소리로 빠져나가므로, 꼭 필요한 곳에 알맞게 에너지를 절약해 쓰는 것이 중요해요!",
    sampleConclusion:
      "빛의 세기를 25%(60mW)→50%(120mW)→75%(180mW)→100%(240mW)로 높일수록 소형 태양전지 키트의 최종 전환 출력이 비례해 커졌고, 전환 과정마다 열 손실이 발생했습니다.",
    themeColor: "emerald",
    iconName: "Zap",
    simulateValue: (x) => Math.round(x * 20 * 0.15 * 0.8),
  },
];
