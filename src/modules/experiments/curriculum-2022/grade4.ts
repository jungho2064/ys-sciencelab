import type { ExperimentConfig } from "../types";

export const GRADE_4_2022_CONFIGS: ExperimentConfig[] = [
  // 4학년 1학기 (1~4단원: [4과09] ~ [4과12])
  {
    id: "g4-1-magnet",
    grade: 4,
    semester: 1,
    unitNumber: 1,
    unitName: "자석의 이용",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "bar-magnet",
    title: "막대·말굽자석 극 배치와 거리에 따른 클립 인력·척력, 철가루 자기력선, 나침반",
    subtitle:
      "자석의 N극·S극 배치와 거리에 따라 철 클립, 철가루 자기력선, 주변 나침반 바늘은 어떻게 반응할까요?",
    achievementStandard: {
      code: "[4과09-01]",
      relatedCodes: ["[4과09-01]", "[4과09-02]", "[4과09-03]"],
      description:
        "자석과 물체·자석 사이에 작용하는 인력과 척력, 자기력선 및 나침반의 성질을 실험으로 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "magnet-distance",
        name: "자석 극과 클립 사이의 거리",
        unit: "cm",
        presetValues: [0, 1, 2, 3, 4],
        min: 0,
        max: 4,
        step: 1,
        description:
          "자석 끝(극)과 클립 사이의 거리를 0cm에서 4cm까지 띄우며 붙는 클립 수와 자기력선·나침반 바늘을 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-magnet",
        name: "자석 종류와 세기",
        fixedValue: "동일한 막대자석 또는 말굽자석 기준",
        checkLabel: "거리 비교 시 같은 종류와 세기의 자석을 유지했나요?",
      },
      {
        id: "same-clips",
        name: "클립의 크기와 재질",
        fixedValue: "같은 크기의 철 클립 20개 통일",
        checkLabel: "모두 같은 철 클립만 사용해 공정하게 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "자석에 끌려와 붙은 클립 수",
      unit: "개",
      chartType: "bar",
    },
    safetyNotes: [
      "자석을 떨어뜨리거나 강하게 부딪히면 깨지고 자력이 약해지므로 주의해요.",
    ],
    inquiryTip:
      "N극과 S극을 마주하면 끌어당기고(인력), 같은 극끼리는 밀어내며(척력), 나침반의 N극은 항상 자석의 S극 쪽을 가리켜요!",
    sampleConclusion:
      "거리가 0cm(16개)에서 4cm(0개)로 멀어질수록 자석의 힘이 급격히 약해졌고, 철가루와 나침반 바늘이 N극에서 S극 방향 자기력선을 따라 정렬되었습니다.",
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
    title: "가열·냉각 시간에 따른 물의 상태 변화(녹음·얼음·끓음·응결)와 온도·부피 변화",
    subtitle:
      "얼음을 가열하거나 물을 냉각할 때 물의 상태(얼음·물·수증기)와 온도, 부피는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과10-02]",
      relatedCodes: ["[4과10-01]", "[4과10-02]", "[4과10-03]"],
      description:
        "물이 얼거나 얼음이 녹을 때, 물이 증발하거나 끓을 때, 수증기가 응결할 때의 상태·온도·부피 변화를 관찰하여 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "heating-minutes",
        name: "가열(또는 냉각) 경과 시간",
        unit: "분",
        presetValues: [0, 2, 4, 6, 8, 10],
        min: 0,
        max: 10,
        step: 2,
        description:
          "0분(얼음 -2°C)에서 10분(끓는 물·수증기 100°C)까지 상태 변화와 온도·비커 속 부피 변화를 함께 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-vol-100",
        name: "처음 물(얼음)의 양",
        fixedValue: "물 100mL 기준 동일 유지",
        checkLabel: "처음 넣은 얼음·물의 양을 100mL 기준으로 똑같게 맞추었나요?",
      },
      {
        id: "heat-power",
        name: "안전 가열장치 세기",
        fixedValue: "일정한 가열 세기 유지",
        checkLabel: "시간별 측정 동안 가열(또는 냉각) 조건을 일정하게 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "비커 속 물·얼음 온도",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "보안경과 내열 장갑을 착용하고, 안전 가열장치와 뜨거운 비커·수증기에 화상을 입지 않게 조심해요.",
    ],
    inquiryTip:
      "물이 얼면 부피가 약 8% 늘어나고(100mL→108mL), 물이 100°C에서 끓어 수증기로 날아가면 비커 속 물의 부피는 점점 줄어든다는 점을 확인해 보세요!",
    sampleConclusion:
      "가열 시 0분(-2°C 얼음)→2분(0°C 녹음)→6분(68°C 물)→8~10분(99~100°C 끓음)으로 상태가 변했고, 냉각해 얼음이 되면 부피가 늘어났습니다.",
    themeColor: "sky",
    iconName: "Thermometer",
    simulateValue: (x) => {
      if (x <= 0) return -2;
      if (x <= 2) return 0;
      if (x <= 4) return 32;
      if (x <= 6) return 68;
      if (x <= 8) return 99;
      return 100;
    },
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
    title: "유수대 경사도·물의 양에 따른 침식·운반·퇴적 지형 및 화산·지진 분출",
    subtitle:
      "경사 모래 언덕에 흐르는 물의 양과 경사도를 바꾸면 침식·퇴적 지형과 화산·지진 모형은 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과11-01]",
      relatedCodes: ["[4과11-01]", "[4과11-02]", "[4과11-03]", "[4과11-04]"],
      description:
        "흐르는 물에 의한 침식·운반·퇴적 작용과 화산 활동·지진으로 인한 지표면 변화를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "slope-angle",
        name: "유수대 모래 언덕 경사도",
        unit: "°",
        presetValues: [10, 20, 30, 40],
        min: 10,
        max: 40,
        step: 10,
        description:
          "경사도를 10°에서 40°까지 높이며 상류 침식 골짜기 깊이와 하류 퇴적 삼각주를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-flow",
        name: "흘려보내는 물의 양",
        fixedValue: "보통 유량(300mL) 기준 고정",
        checkLabel: "경사도 비교 시 흘려보내는 물의 양을 일정하게 유지했나요?",
      },
      {
        id: "sand-shape",
        name: "처음 모래 언덕 두께",
        fixedValue: "두께 3cm로 평평하게 다진 모래판",
        checkLabel: "매 실험 전 모래 언덕을 같은 모양으로 평평하게 다졌나요?",
      },
    ],
    dependentVariable: {
      name: "상류 모래 침식 골짜기 깊이",
      unit: "mm",
      chartType: "line",
    },
    safetyNotes: [
      "화산 분출 모형 실험 시 보안경을 쓰고 물과 모래가 바닥에 튀지 않게 조심해요.",
    ],
    inquiryTip:
      "상류(가파른 곳)는 침식이 활발해 V자 골짜기가 깊어지고, 하류(완만한 곳)는 운반된 모래가 쌓여 퇴적 지형이 넓어져요!",
    sampleConclusion:
      "경사도가 10°(5mm)에서 40°(22mm)로 가파를수록 유속이 빨라져 상류 침식 깊이가 깊어지고 하류 퇴적층이 크게 넓어졌습니다.",
    themeColor: "sky",
    iconName: "Mountain",
    simulateValue: (x) => Math.round(x * 0.55),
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
    title: "3D 실체(×20)·광학(×40~×400) 현미경 배율·초점 조절로 곰팡이·해캄·짚신벌레 관찰",
    subtitle:
      "실체 현미경(×20~×40)과 광학 현미경(×40·×100·×400)으로 초점을 맞추면 곰팡이·해캄·짚신벌레는 어떤 구조로 보일까요?",
    achievementStandard: {
      code: "[4과12-01]",
      relatedCodes: ["[4과12-01]", "[4과12-02]", "[4과12-03]"],
      description:
        "실체 현미경과 광학 현미경을 이용해 균류(곰팡이), 원생생물(해캄·짚신벌레)의 생김새를 관찰하고 특징을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "magnification",
        name: "현미경 관찰 배율 (실체 ×20 · 광학 ×40/×100/×400)",
        unit: "배",
        presetValues: [20, 40, 100, 400],
        min: 20,
        max: 400,
        step: 20,
        description:
          "초등 과학실 표준 배율인 ×20(실체 현미경)과 ×40·×100·×400(광학 현미경)에서 초점을 맞추어 시야 속 크기를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-specimen",
        name: "관찰하는 미생물 표본 종류",
        fixedValue: "동일한 표본 고정",
        checkLabel: "배율을 바꿔 비교할 때 같은 미생물 표본을 유지했나요?",
      },
      {
        id: "focus-sharpness",
        name: "초점 선명도 맞춤",
        fixedValue: "조동·미동 나사로 선명도 95% 이상 조절",
        checkLabel: "배율을 바꾼 뒤 초점 나사를 돌려 또렷하게 맞춘 후 관찰했나요?",
      },
    ],
    dependentVariable: {
      name: "시야 속 관찰 표본 겉보기 크기",
      unit: "mm",
      chartType: "line",
    },
    safetyNotes: [
      "고배율 대물렌즈로 돌릴 때 표본 유리(프레파라트)에 부딪혀 깨지지 않게 옆에서 보며 조절해요.",
    ],
    inquiryTip:
      "곰팡이는 실체 현미경(×20~×40)으로, 아주 작은 해캄·짚신벌레는 광학 현미경(×100~×400)으로 관찰하면 균사·나선형 엽록체·섬모가 또렷하게 보여요!",
    sampleConclusion:
      "배율을 ×20(0.6mm)→×40(1.2mm)→×100(3.0mm)→×400(12.0mm)으로 높일수록 표본이 크게 확대되어 내부 구조까지 관찰할 수 있었습니다.",
    themeColor: "sky",
    iconName: "Leaf",
    simulateValue: (x) => Number((x * 0.03).toFixed(1)),
  },

  // 4학년 2학기 (1~4단원: [4과13] ~ [4과16])
  {
    id: "g4-2-night-sky",
    grade: 4,
    semester: 2,
    unitNumber: 1,
    unitName: "밤하늘 관찰",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "astronomy-moon",
    title: "3D 천구 돔·천체 망원경으로 달 위상·북두칠성·카시오페이아·행성 관측",
    subtitle:
      "관측 시각과 방위각, 음력 날짜에 따라 밤하늘의 달, 북극성 주변 별자리, 행성(목성·토성)은 어떻게 움직일까요?",
    achievementStandard: {
      code: "[4과13-01]",
      relatedCodes: ["[4과13-01]", "[4과13-02]", "[4과13-03]"],
      description:
        "달의 모양과 위치 변화, 북극성 주변 별자리(북두칠성·카시오페이아자리)의 회전, 행성 관측 특징을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "lunar-day",
        name: "음력 날짜 (달의 위상 관측)",
        unit: "일",
        presetValues: [2, 8, 15, 22, 28],
        min: 1,
        max: 29,
        step: 1,
        description:
          "음력 2일(초승달)부터 15일(보름달), 28일(그믐달)까지 달의 밝은 면적 비율과 하늘 위치 변화를 관측해요.",
      },
    ],
    controlledVariables: [
      {
        id: "observe-place",
        name: "관측 시각과 방향 기준",
        fixedValue: "매일 같은 시각(21시)·남쪽/북쪽 하늘 기준",
        checkLabel: "달 모양 비교 시 같은 관측 시각과 기준 방향에서 기록했나요?",
      },
    ],
    dependentVariable: {
      name: "밝게 보이는 달 면적 비율",
      unit: "%",
      chartType: "line",
    },
    safetyNotes: [
      "야간 천체 관측 시 보호자와 동행하고, 낮에는 절대 천체 망원경으로 태양을 보지 않아요.",
    ],
    inquiryTip:
      "북쪽 하늘의 북두칠성과 카시오페이아자리는 북극성을 중심으로 1시간에 15°씩 반시계 방향으로 회전하며, 행성(목성·토성)은 별과 달리 고리·줄무늬가 보여요!",
    sampleConclusion:
      "음력 2일(3%)→8일(46% 상현달)→15일(100% 보름달)→22일(55% 하현달)→28일(5%)로 달의 위상이 주기적으로 변하고, 북쪽 별자리는 북극성 주위를 반시계 방향으로 회전했습니다.",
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
    title: "3D 테라리움·연못 생태계의 빛·물·온도 및 먹이사슬 생태 평형",
    subtitle:
      "빛·물·온도와 먹이사슬 개체 수를 바꾸면 생산자·소비자·분해자의 생태계 평형은 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과14-01]",
      relatedCodes: ["[4과14-01]", "[4과14-02]", "[4과14-03]"],
      description:
        "생태계의 비생물 요소(빛·물·온도)와 생물 요소(생산자·소비자·분해자)의 먹이 관계 및 생태계 평형을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "sunlight-hours",
        name: "하루 햇빛 비추는 시간 (비생물 요소)",
        unit: "시간",
        presetValues: [0, 2, 4, 8],
        min: 0,
        max: 8,
        step: 2,
        description:
          "테라리움·연못 생태계의 햇빛 시간(0~8시간), 물·온도·소비자 개체 수를 조절해 생태계 평형 지수를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-soil-water",
        name: "물과 온도 조건",
        fixedValue: "적당한 물(보통) · 22°C 기준 유지",
        checkLabel: "햇빛 시간 비교 시 물과 온도 조건을 같게 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "생산자 생장·생태 평형 지수",
      unit: "점",
      chartType: "bar",
    },
    safetyNotes: [
      "관찰한 연못·테라리움 생물은 실험 후 원래의 자연 환경이나 안전 사육장에 돌려보내요.",
    ],
    inquiryTip:
      "햇빛과 물이 충분해야 생산자(식물)가 잘 자라 1차·2차 소비자와 분해자(버섯·세균)까지 생태계 평형이 건강하게 유지돼요!",
    sampleConclusion:
      "햇빛이 0시간(2점)일 때는 식물이 시들어 소비자가 줄었지만, 8시간(9점)과 적당한 물·온도에서는 생산자·소비자·분해자가 평형을 이루었습니다.",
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
    title: "3D 수상 치환 산소·이산화탄소 발생 및 압력·온도에 따른 주사기 기체 부피",
    subtitle:
      "수상 치환 장치로 산소·이산화탄소를 모으고, 주사기 피스톤의 압력과 온도를 바꾸면 기체의 부피는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과15-02]",
      relatedCodes: ["[4과15-01]", "[4과15-02]", "[4과15-03]", "[4과15-04]"],
      description:
        "산소와 이산화탄소를 발생시켜 성질을 확인하고, 압력과 온도에 따른 기체의 부피 변화를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "piston-push-level",
        name: "주사기 피스톤 누르는 세기 (1:안누름 2:약하게 3:보통 4:힘껏)",
        unit: "단계",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description:
          "끝을 막은 60mL 플라스틱 주사기를 손힘 1단계(안 누름)부터 4단계(힘껏 누름)까지 누르며 기체 부피 변화를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-syringe-air",
        name: "주사기 속 처음 공기 양과 밀봉",
        fixedValue: "실온 20°C 기준 60mL 밀봉",
        checkLabel: "주사기 끝을 고무마개로 막아 공기가 새지 않게 고정했나요?",
      },
    ],
    dependentVariable: {
      name: "주사기 속 기체의 부피",
      unit: "mL",
      chartType: "line",
    },
    safetyNotes: [
      "묽은 과산화수소수(산소 발생)나 식초·탄산수소나트륨을 다룰 때 보안경과 장갑을 착용해요.",
    ],
    inquiryTip:
      "주사기 피스톤을 세게 누를수록 공기 부피가 60mL에서 약 30mL까지 줄어들고, 따뜻한 물(40~50°C)에 담그면 부피가 조금 커져요!",
    sampleConclusion:
      "주사기 피스톤을 1단계(60mL)→2단계(48mL)→3단계(38mL)→4단계(30mL)로 세게 누를수록 기체의 부피가 점점 줄어들었습니다.",
    themeColor: "sky",
    iconName: "Wind",
    simulateValue: (x) => {
      const map: Record<number, number> = { 1: 60, 2: 48, 3: 38, 4: 30 };
      return map[Math.round(x)] ?? 60;
    },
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
    title: "3D 지구 대기 온실효과 모형: CO₂ 농도에 따른 빙하 면적·해수면·지면 온도",
    subtitle:
      "지구 대기 중 이산화탄소(CO₂) 농도가 높아지면 적외선 재방출, 빙하 면적, 해수면 높이, 평균 지면 온도는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과16-01]",
      relatedCodes: ["[4과16-01]", "[4과16-02]", "[4과16-03]"],
      description:
        "온실효과와 기후 변화 현상을 이해하고, 이산화탄소 증가가 빙하·해수면·기온에 미치는 영향과 대응 방법을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "co2-ppm",
        name: "대기 중 이산화탄소(CO₂) 농도",
        unit: "ppm",
        presetValues: [280, 420, 560, 700],
        min: 280,
        max: 700,
        step: 20,
        description:
          "산업화 이전(280ppm), 현재(420ppm), 미래 고배출(560~700ppm)에 따른 지구 평균 기온·빙하·해수면 변화를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "solar-constant",
        name: "지구로 들어오는 태양 복사 에너지",
        fixedValue: "일정한 태양광 세기 100% 유지",
        checkLabel: "태양광 세기를 일정하게 두고 대기 CO₂ 농도만 바꿔 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "지구 평균 지면 온도",
      unit: "°C",
      chartType: "line",
    },
    safetyNotes: [
      "기후 위기 대응을 위해 생활 속 에너지 절약과 대중교통·재활용 실천 방안을 함께 토의해요.",
    ],
    inquiryTip:
      "CO₂ 온실가스층이 두꺼워지면 우주로 나가야 할 지구 열(적외선)이 다시 지표로 되돌아와 빙하가 녹고 해수면이 상승해요!",
    sampleConclusion:
      "대기 CO₂ 농도가 280ppm(13.8°C)에서 700ppm(18.0°C)으로 높아질수록 온실효과가 강해져 극지방 빙하가 크게 줄고 해수면이 상승했습니다.",
    themeColor: "sky",
    iconName: "Globe",
    simulateValue: (x) => Number((13.8 + ((x - 280) / 420) * 4.2).toFixed(1)),
  },
];
