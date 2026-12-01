import type { ExperimentConfig } from "../types";

export const GRADE_6_2022_CONFIGS: ExperimentConfig[] = [
  // 6학년 1학기 (1~4단원)
  {
    id: "g6-1-acid-base",
    grade: 6,
    semester: 1,
    unitNumber: 1,
    unitName: "산과 염기",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "acid-base",
    title: "산성 용액(식초)에 묽은 수산화 나트륨 용액을 넣은 횟수별 pH 변화",
    subtitle: "산성 용액에 염기성 용액을 조금씩 떨어뜨리면 용액의 성질(pH)은 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과09-02]",
      relatedCodes: ["[6과09-01]", "[6과09-02]", "[6과09-03]"],
      description:
        "지시약을 이용해 용액을 산성과 염기성으로 분류하고, 산성과 염기성 용액을 섞었을 때의 성질 변화를 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "base-drops",
        name: "넣은 염기성 용액(방울 수)",
        unit: "방울",
        presetValues: [0, 5, 10, 15, 20],
        min: 0,
        max: 20,
        step: 5,
        description: "식초 10mL에 염기성 용액을 5방울씩 떨어뜨리며 pH(산성도)를 재요.",
      },
    ],
    controlledVariables: [
      {
        id: "acid-volume",
        name: "처음 산성 용액의 양",
        fixedValue: "비커에 식초 10mL 고정",
        checkLabel: "처음 식초의 양을 눈금실린더로 10mL 정확히 넣었나요?",
      },
      {
        id: "indicator-drops",
        name: "지시약(양배추/BTB) 방울 수",
        fixedValue: "5방울로 동일",
        checkLabel: "지시약의 양과 점적병을 똑같이 사용했나요?",
      },
    ],
    dependentVariable: {
      name: "용액의 pH 수치 (7=중성)",
      unit: "pH",
      chartType: "line",
    },
    safetyNotes: [
      "보안경과 실험 장갑을 착용하고, 용액이 손이나 피부에 묻으면 즉시 흐르는 물로 씻어요.",
    ],
    inquiryTip:
      "산성(pH 3)에서 출발해 몇 방울을 넣었을 때 중성(pH 7)을 지나 염기성(pH 10 이상)으로 바뀌는지 관찰해 보세요!",
    sampleConclusion:
      "0방울(pH 3.0 산성)에서 10방울을 넣었을 때 pH 7.0 중성이 되었고, 20방울에서는 pH 10.6 염기성으로 성질이 변했습니다.",
    themeColor: "violet",
    iconName: "FlaskConical",
    simulateValue: (x) => Number((3.0 + x * 0.38).toFixed(1)),
  },
  {
    id: "g6-1-motion",
    grade: 6,
    semester: 1,
    unitNumber: 2,
    unitName: "물체의 운동",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "ramp-car",
    title: "빗면 높이(경사)에 따른 장난감 자동차의 속력 비교",
    subtitle: "장난감 자동차가 일정한 거리(2m)를 이동할 때 경사를 높이면 속력은 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과10-02]",
      relatedCodes: ["[6과10-01]", "[6과10-02]", "[6과10-03]"],
      description:
        "물체의 이동 거리와 걸린 시간을 측정하여 속력을 구하고 빠르기를 비교할 수 있다.",
    },
    independentVariables: [
      {
        id: "ramp-height",
        name: "빗면 출발점 높이",
        unit: "cm",
        presetValues: [10, 20, 30, 40],
        min: 10,
        max: 40,
        step: 10,
        description: "책상 위 출발점 높이를 10cm부터 40cm까지 높이며 2m 구간 속력을 계산해요.",
      },
    ],
    controlledVariables: [
      {
        id: "track-distance",
        name: "측정 구간 이동 거리",
        fixedValue: "2m (200cm) 트랙으로 고정",
        checkLabel: "출발선부터 도착선까지의 이동 거리를 2m로 고정했나요?",
      },
      {
        id: "same-car",
        name: "자동차의 종류와 출발 방법",
        fixedValue: "같은 모형 자동차, 밀지 않고 가만히 놓기",
        checkLabel: "손으로 밀지 않고 출발선에서 가만히 놓았나요?",
      },
    ],
    dependentVariable: {
      name: "자동차의 평균 속력",
      unit: "m/s",
      chartType: "line",
    },
    safetyNotes: [
      "도착 지점에 부드러운 쿠션이나 상자를 두어 자동차가 부딪혀 파손되지 않게 해요.",
    ],
    inquiryTip:
      "속력 = 이동 거리 ÷ 걸린 시간 공식을 이용해 높이가 높아질수록 속력이 어떻게 변하는지 계산해 보세요!",
    sampleConclusion:
      "출발점 높이가 10cm일 때는 0.8m/s였지만, 40cm로 높이자 2.4m/s로 걸린 시간이 짧아지고 속력이 3배 빨라졌습니다.",
    themeColor: "violet",
    iconName: "Zap",
    simulateValue: (x) => Number((0.25 + x * 0.054).toFixed(1)),
  },
  {
    id: "g6-1-plant-structure",
    grade: 6,
    semester: 1,
    unitNumber: 3,
    unitName: "식물의 구조와 기능",
    domain: "생명",
    curriculum: "2022개정",
    scenePreset: "plant-growth",
    title: "식물 잎의 개수에 따른 증산 작용(물 줄어든 양) 비교",
    subtitle: "식물의 잎을 모두 뗀 줄기와 잎이 많은 줄기는 하루 동안 물이 얼마나 다르게 줄어들까요?",
    achievementStandard: {
      code: "[6과11-02]",
      relatedCodes: ["[6과11-01]", "[6과11-02]", "[6과11-03]"],
      description:
        "세포를 관찰하고, 뿌리·줄기·잎·꽃·열매 등 식물 각 기관의 구조와 기능을 실험으로 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "leaf-count",
        name: "줄기에 달린 잎의 개수",
        unit: "장",
        presetValues: [0, 4, 8, 12],
        min: 0,
        max: 12,
        step: 4,
        description: "잎을 0장부터 12장까지 다르게 남긴 줄기를 물이 담긴 눈금실린더에 꽂아요.",
      },
    ],
    controlledVariables: [
      {
        id: "oil-seal",
        name: "수면 위 식용유 막",
        fixedValue: "자연 증발 방지를 위해 식용유 3방울",
        checkLabel: "물이 공기 중으로 그냥 증발하지 않도록 수면에 식용유를 떨어뜨렸나요?",
      },
      {
        id: "same-light",
        name: "빛과 바람 조건",
        fixedValue: "같은 창가에서 6시간 관찰",
        checkLabel: "모두 같은 장소에 나란히 두고 6시간 뒤 눈금을 읽었나요?",
      },
    ],
    dependentVariable: {
      name: "잎을 통해 빠져나간 물의 양",
      unit: "mL",
      chartType: "bar",
    },
    safetyNotes: [
      "가위로 식물 줄기를 다듬을 때 손가락이 다치지 않도록 조심해요.",
    ],
    inquiryTip:
      "잎이 없는(0장) 줄기에서는 물이 거의 줄지 않는 이유를 잎의 '기공'과 연결해 생각해 보세요!",
    sampleConclusion:
      "잎이 0장일 때는 1mL만 줄었지만, 잎이 12장일 때는 25mL가 줄어들어 물이 주로 잎을 통해 증산 작용으로 빠져나감을 확인했습니다.",
    themeColor: "violet",
    iconName: "Leaf",
    simulateValue: (x) => Math.round(1 + x * 2.0),
  },
  {
    id: "g6-1-earth-motion",
    grade: 6,
    semester: 1,
    unitNumber: 4,
    unitName: "지구와 달의 운동",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "astronomy-earth",
    title: "지구의 자전 각도에 따른 우리나라의 태양 고도 변화",
    subtitle: "지구가 서쪽에서 동쪽으로 하루에 한 바퀴 자전할 때 낮과 밤, 태양 위치는 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과12-02]",
      relatedCodes: ["[6과12-01]", "[6과12-02]", "[6과12-03]"],
      description:
        "하루 동안 태양과 별의 위치 변화와 지구의 자전, 계절별 별자리와 지구의 공전을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "earth-hour",
        name: "시각 (지구 자전 위치)",
        unit: "시",
        presetValues: [6, 9, 12, 15, 18],
        min: 6,
        max: 18,
        step: 3,
        description: "아침 6시부터 정오 12시, 저녁 18시까지 지구를 자전시키며 고도를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "observer-pin",
        name: "지구본 위 관측 위치",
        fixedValue: "우리나라(북위 37°) 고정 위치",
        checkLabel: "지구본의 우리나라 위치에 관측 인형을 단단히 고정했나요?",
      },
    ],
    dependentVariable: {
      name: "태양 고도",
      unit: "°",
      chartType: "line",
    },
    safetyNotes: [
      "어두운 교실에서 전등(태양 모형)을 사용할 때 발에 걸리지 않게 주의해요.",
    ],
    inquiryTip:
      "태양은 정지해 있고 지구가 서에서 동으로 자전하기 때문에 태양이 동쪽에서 서쪽으로 움직이는 것처럼 보입니다!",
    sampleConclusion:
      "아침 6시(5°)에서 낮 12시(62°)에 태양이 가장 높이 떠올랐다가 저녁 18시(4°)에 다시 지며 낮과 밤이 반복됩니다.",
    themeColor: "violet",
    iconName: "Globe",
    simulateValue: (x) => {
      const dist = Math.abs(12.5 - x);
      return Math.max(0, Math.round(64 - dist * 9.5));
    },
  },

  // 6학년 2학기 (1~4단원)
  {
    id: "g6-2-seasons",
    grade: 6,
    semester: 2,
    unitNumber: 1,
    unitName: "계절의 변화",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "astronomy-seasons",
    title: "태양의 남중 고도에 따른 지표면(모래) 온도 변화",
    subtitle: "여름처럼 태양 고도가 높을 때와 겨울처럼 낮을 때 땅이 데워지는 온도는 어떻게 다를까요?",
    achievementStandard: {
      code: "[6과13-02]",
      relatedCodes: ["[6과13-01]", "[6과13-02]", "[6과13-03]"],
      description:
        "계절에 따른 태양의 남중 고도와 낮의 길이, 기온 사이의 관계를 자료와 모형으로 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "solar-altitude",
        name: "전등(태양)의 남중 고도 각도",
        unit: "°",
        presetValues: [30, 50, 70, 80],
        min: 30,
        max: 80,
        step: 10,
        description: "겨울 남중 고도(30°)부터 여름 남중 고도(76~80°)까지 전등 각도를 높여요.",
      },
    ],
    controlledVariables: [
      {
        id: "heat-duration",
        name: "전등을 비춘 시간과 거리",
        fixedValue: "20cm 거리에서 5분 동안 비추기",
        checkLabel: "각도만 바꾸고 거리(20cm)와 시간(5분)은 똑같이 지켰나요?",
      },
    ],
    dependentVariable: {
      name: "5분 후 모래 온도 상승량",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "뜨거워진 전등을 잡을 때는 전원을 끄고 면장갑을 낀 뒤 각도를 조절해요.",
    ],
    inquiryTip:
      "태양 고도가 높을수록 같은 넓이의 땅에 모이는 태양 에너지의 양이 어떻게 달라지는지 확인해 보세요!",
    sampleConclusion:
      "태양 고도가 30°(겨울)일 때는 모래 온도가 2.8°C 올랐지만, 80°(여름)일 때는 6.5°C 올라 고도가 높을수록 기온이 높아집니다.",
    themeColor: "violet",
    iconName: "Sun",
    simulateValue: (x) => Number((0.6 + x * 0.074).toFixed(1)),
  },
  {
    id: "g6-2-combustion",
    grade: 6,
    semester: 2,
    unitNumber: 2,
    unitName: "물질의 연소",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "candle-combustion",
    title: "집기병의 크기(산소 양)에 따라 촛불이 타는 시간",
    subtitle: "불이 붙은 초를 크기가 다른 집기병으로 덮으면 촛불은 각각 몇 초 동안 탈까요?",
    achievementStandard: {
      code: "[6과14-02]",
      relatedCodes: ["[6과14-01]", "[6과14-02]", "[6과14-03]", "[6과14-04]"],
      description:
        "물질이 연소할 때 나타나는 현상을 관찰하고 연소의 조건과 연소 전후 물질 변화를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "jar-volume",
        name: "집기병의 부피",
        unit: "mL",
        presetValues: [250, 500, 750, 1000],
        min: 250,
        max: 1000,
        step: 250,
        description: "250mL 작은 병부터 1000mL 큰 병까지 순서대로 덮어 시간을 재요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-candle",
        name: "양초 크기와 바닥 밀봉",
        fixedValue: "같은 티라이트 초 1개, 점토판에 밀착",
        checkLabel: "집기병 아래 틈새로 바깥 공기가 들어오지 않게 밀착했나요?",
      },
    ],
    dependentVariable: {
      name: "촛불이 꺼질 때까지 걸린 시간",
      unit: "초",
      chartType: "line",
    },
    safetyNotes: [
      "불을 사용할 때는 반드시 젖은 걸레와 보안경을 준비하고 머리카락과 옷소매가 닿지 않게 주의해요.",
    ],
    inquiryTip:
      "집기병의 크기가 2배(250mL→500mL→1000mL)가 되면 안에 들어 있는 '산소'의 양도 어떻게 변할지 생각해 보세요!",
    sampleConclusion:
      "250mL 병에서는 6초 만에 꺼졌지만, 500mL(12초), 1000mL(25초)로 집기병이 클수록 산소가 많아 촛불이 더 오래 탔습니다.",
    themeColor: "violet",
    iconName: "Flame",
    simulateValue: (x) => Math.round(x * 0.025),
  },
  {
    id: "g6-2-electricity",
    grade: 6,
    semester: 2,
    unitNumber: 3,
    unitName: "전기의 이용",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "electromagnet",
    title: "전지 직렬연결 개수에 따른 전자석의 세기",
    subtitle: "직렬로 연결한 전지의 수를 늘리면 전자석에 클립이 몇 개나 붙을까요?",
    achievementStandard: {
      code: "[6과15-03]",
      relatedCodes: ["[6과15-01]", "[6과15-02]", "[6과15-03]", "[6과15-04]"],
      description:
        "전지 연결 방식에 따른 회로의 특징을 비교하고, 전자석을 만들어 성질과 쓰임새를 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "battery-count",
        name: "직렬 연결한 전지의 수",
        unit: "개",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description: "1.5V 건전지를 1개부터 4개까지 직렬로 연결하며 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "coil-turns",
        name: "에나멜선 감은 수",
        fixedValue: "쇠못에 80회 감기로 고정",
        checkLabel: "에나멜선을 감은 횟수(80회)를 바꾸지 않고 똑같은 전자석을 썼나요?",
      },
      {
        id: "iron-nail",
        name: "쇠못의 크기와 종류",
        fixedValue: "같은 길이의 둥근 머리 쇠못",
        checkLabel: "같은 크기와 재질의 쇠못 전자석으로 실험했나요?",
      },
      {
        id: "clip-size",
        name: "클립 크기와 접촉 위치",
        fixedValue: "작은 철 클립, 쇠못 끝부분만 접촉",
        checkLabel: "모두 같은 크기의 클립을 사용하고 쇠못 머리 끝에만 댔나요?",
      },
    ],
    dependentVariable: {
      name: "붙은 클립의 수",
      unit: "개",
      chartType: "bar",
    },
    safetyNotes: [
      "스위치를 오래 누르면 전선과 전지가 뜨거워지므로 측정할 때만 잠깐씩 눌러요.",
    ],
    inquiryTip:
      "직렬로 연결한 전지 개수가 늘어날수록 전자석에 붙는 클립 수가 몇 개씩 증가하는지 비교해 보세요!",
    sampleConclusion:
      "전지를 1개(6개)에서 4개(24개)까지 직렬로 늘려 연결할수록 전류가 세져서 전자석의 세기가 강해졌습니다.",
    themeColor: "violet",
    iconName: "Magnet",
    simulateValue: (x) => Math.round(x * 6),
  },
  {
    id: "g6-2-career",
    grade: 6,
    semester: 2,
    unitNumber: 4,
    unitName: "과학과 나의 진로",
    domain: "과학과 사회",
    curriculum: "2022개정",
    scenePreset: "smart-career",
    title: "미래 사회 문제 해결(자동 물 주기·친환경 설계) 효율 테스트",
    subtitle: "내가 설계한 미래 과학 기술 장치는 반복 테스트에서 얼마나 정확하게 작동할까요?",
    achievementStandard: {
      code: "[6과16-01]",
      relatedCodes: ["[6과16-01]", "[6과16-02]"],
      description:
        "미래 사회에 일어날 수 있는 문제를 조사하고, 문제를 해결하는 데 과학이 기여할 수 있는 방법과 관련 진로를 탐색할 수 있다.",
    },
    independentVariables: [
      {
        id: "prototype-version",
        name: "장치 개선(프로토타입) 단계",
        unit: "차",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description: "1차 설계부터 4차 개선까지 문제점을 보완하며 성능 점수를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "eval-criteria",
        name: "성능 평가 기준표",
        fixedValue: "정확도·안전성·친환경 100점 척도",
        checkLabel: "매 개선 단계마다 똑같은 기준표로 성능을 평가했나요?",
      },
    ],
    dependentVariable: {
      name: "문제 해결 성공률",
      unit: "%",
      chartType: "bar",
    },
    safetyNotes: [
      "모형 제작 시 칼·글루건 등 공구 사용에 주의하고, 친구의 아이디어를 존중하며 토의해요.",
    ],
    inquiryTip:
      "1차 설계에서 발견한 부족한 점을 과학 원리로 보완했을 때 성공률이 어떻게 올라갔는지 정리해 보세요!",
    sampleConclusion:
      "1차 설계(55%)의 오류를 센서 보정으로 개선하여 4차 설계(96%)에서는 미래 사회 문제 해결 성공률을 크게 높였습니다.",
    themeColor: "violet",
    iconName: "Sparkles",
    simulateValue: (x) => Math.min(98, Math.round(42 + x * 13.5)),
  },
];
