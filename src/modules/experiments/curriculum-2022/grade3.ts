import type { ExperimentConfig } from "../types";

export const GRADE_3_2022_CONFIGS: ExperimentConfig[] = [
  // 3학년 1학기 (1~4단원: [4과01] ~ [4과04])
  {
    id: "g3-1-force",
    grade: 3,
    semester: 1,
    unitNumber: 1,
    unitName: "힘과 우리 생활",
    domain: "운동과 에너지",
    curriculum: "2022개정",
    scenePreset: "spring",
    title: "3D 용수철 저울 늘어난 길이 및 수평 잡기(양팔저울·시소) 균형 실험",
    subtitle:
      "추의 무게와 받침점으로부터의 거리를 조절하면 용수철 늘어난 길이와 시소(양팔저울) 수평 기울기는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과01-02]",
      relatedCodes: ["[4과01-01]", "[4과01-02]", "[4과01-03]", "[4과01-04]"],
      description:
        "용수철에 매단 무게에 따른 늘어난 길이와 받침점 거리·무게에 따른 수평잡기 원리를 실험으로 설명할 수 있다.",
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
        description:
          "20g 추를 1개부터 5개까지 매달아 용수철 늘어난 길이(cm)를 재고, 시소 수평 균형도 맞춰 보아요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-spring",
        name: "용수철의 종류와 처음 길이",
        fixedValue: "같은 탄성 용수철 사용",
        checkLabel: "실험하는 동안 처음과 똑같은 용수철을 사용했나요?",
      },
      {
        id: "same-unit-weight",
        name: "추 1개의 무게",
        fixedValue: "20g짜리 추로 통일",
        checkLabel: "매다는 추 1개의 무게가 모두 20g으로 똑같은가요?",
      },
    ],
    dependentVariable: {
      name: "용수철이 늘어난 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "용수철이 망가지지 않도록 너무 세게 잡아당기지 않고, 추가 떨어지지 않게 고리에 단단히 걸어요.",
    ],
    inquiryTip:
      "용수철은 추 1개마다 2cm씩 일정하게 늘어나고, 수평 잡기에서는 무거운 물체를 받침점에 가까이, 가벼운 물체를 멀리 놓을 때 수평이 맞아요!",
    sampleConclusion:
      "추가 1개(2cm)에서 5개(10cm)로 늘수록 용수철이 2cm씩 규칙적으로 늘어나고, 양팔저울은 무거운 물체를 받침점에 가까이 놓을 때 수평이 맞았습니다.",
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
    title: "3D 땅·물·하늘 서식지 동물의 생김새(지느러미·물갈퀴·날개)와 이동 방식",
    subtitle:
      "개구리, 물고기, 곤충(잠자리), 새(매)는 사는 곳(땅·물·하늘)에 따라 어떤 생김새와 이동 방식을 가질까요?",
    achievementStandard: {
      code: "[4과02-02]",
      relatedCodes: ["[4과02-01]", "[4과02-02]", "[4과02-03]"],
      description:
        "땅·물·하늘에 사는 동물의 생김새(지느러미·물갈퀴·날개)와 이동 방식이 서식 환경과 관련되어 있음을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "animal-limb-stage",
        name: "동물 관찰 번호 (1:개구리 2:물고기 3:잠자리 4:매)",
        unit: "번",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description:
          "1번 개구리(물갈퀴·뒷다리), 2번 물고기(지느러미), 3번 잠자리(곤충 날개), 4번 매(큰 날개)의 이동 거리를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "measure-time",
        name: "이동 거리 측정 시간",
        fixedValue: "10초 기준 동일 측정",
        checkLabel: "4종류 동물의 이동 거리를 모두 10초 기준으로 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "10초간 이동 거리",
      unit: "m",
      chartType: "bar",
    },
    safetyNotes: [
      "자연에서 동물을 관찰할 때는 서식지를 훼손하지 않고 눈으로 조용히 관찰해요.",
    ],
    inquiryTip:
      "물속 동물은 유선형 몸과 지느러미, 물가 동물은 물갈퀴와 긴 뒷다리, 하늘 동물은 가벼운 몸과 넓은 날개로 환경에 적응했어요!",
    sampleConclusion:
      "10초간 개구리(12m·물갈퀴), 물고기(35m·지느러미), 잠자리(85m·4개 날개), 매(220m·큰 날개) 순으로 서식지에 알맞은 이동 기관이 발달해 있었습니다.",
    themeColor: "amber",
    iconName: "Compass",
    simulateValue: (x) => {
      const map: Record<number, number> = { 1: 12, 2: 35, 3: 85, 4: 220 };
      return map[Math.round(x)] ?? 35;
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
    title: "3D 잎맥(나란히맥·그물맥) 및 서식지별(선인장·부레옥잠·숲속 나무) 적응 비교",
    subtitle:
      "사막(선인장), 물속(부레옥잠), 숲속(활엽수) 식물은 잎맥·줄기·뿌리가 환경에 맞게 어떻게 달라졌을까요?",
    achievementStandard: {
      code: "[4과03-02]",
      relatedCodes: ["[4과03-01]", "[4과03-02]", "[4과03-03]"],
      description:
        "식물의 잎맥(나란히맥·그물맥) 특징과 사막·물·숲 환경에 적응한 식물의 생김새를 비교해 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "leaf-area-level",
        name: "식물 잎 넓이 단계 (1:선인장 가시 2:강아지풀 3:부레옥잠 4:숲속 활엽수)",
        unit: "단계",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description:
          "선인장 가시(1단계)부터 강아지풀(나란히맥), 부레옥잠(공기주머니), 숲속 나무(그물맥 넓은 잎)까지 물 증발량을 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "initial-water",
        name: "처음 공급한 물의 양과 빛",
        fixedValue: "물 100mL · 같은 햇빛 24시간",
        checkLabel: "모든 식물 비교 시 처음 물의 양과 햇빛 조건을 똑같이 맞추었나요?",
      },
    ],
    dependentVariable: {
      name: "하루 동안 줄어든 물의 양",
      unit: "mL",
      chartType: "bar",
    },
    safetyNotes: [
      "선인장 가시에 찔리지 않게 조심하고 관찰 후 손을 깨끗이 씻어요.",
    ],
    inquiryTip:
      "선인장은 가시 잎으로 물 증발을 막고, 부레옥잠은 공기주머니 잎자루로 물 위에 뜨며, 숲속 나무는 넓은 그물맥 잎과 깊은 뿌리를 가져요!",
    sampleConclusion:
      "선인장(1단계: 3mL)보다 넓은 그물맥 잎의 숲속 나무(4단계: 24mL)가 물 증발량이 많아, 사막 식물의 가시 잎이 수분 보존에 유리함을 확인했습니다.",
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
    title: "3D 사육 상자 배추흰나비(알→성충) 및 강낭콩(씨앗→열매) 한살이 성장 실험",
    subtitle:
      "시간이 지나고 물과 온도가 알맞게 주어지면 배추흰나비와 강낭콩은 어떤 단계로 자랄까요?",
    achievementStandard: {
      code: "[4과04-02]",
      relatedCodes: ["[4과04-01]", "[4과04-02]", "[4과04-03]"],
      description:
        "배추흰나비와 강낭콩의 한살이 단계를 관찰하고, 식물이 싹트고 자라는 데 필요한 물과 온도 조건을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "sprout-temp",
        name: "사육 상자 주변 온도",
        unit: "°C",
        presetValues: [5, 15, 25, 35],
        min: 5,
        max: 35,
        step: 5,
        description:
          "5°C(저온)부터 25°C(최적 온도), 35°C(고온)까지 온도와 물 조건에 따른 강낭콩 싹 성장 길이와 배추흰나비 한살이를 관찰해요.",
      },
    ],
    controlledVariables: [
      {
        id: "water-supply",
        name: "탈지면에 주는 물 공급 조건",
        fixedValue: "매일 적당량의 물 공급 유지",
        checkLabel: "온도 비교 실험 시 물 공급 조건을 똑같이 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "7일 후 강낭콩 싹 자란 길이",
      unit: "cm",
      chartType: "line",
    },
    safetyNotes: [
      "배추흰나비 어른벌레는 관찰이 끝난 뒤 꽃이 있는 자연으로 안전하게 날려 보내요.",
    ],
    inquiryTip:
      "배추흰나비는 알→애벌레→번데기→어른벌레(완전탈바꿈), 강낭콩은 씨앗→싹트기→잎·줄기→꽃·열매 순서로 한살이를 거쳐요!",
    sampleConclusion:
      "5°C(0cm)에서는 싹이 트지 않았고 알맞은 물과 25°C(8.5cm)에서 가장 잘 자라, 생물의 한살이에는 적절한 물과 온도가 꼭 필요함을 알았습니다.",
    themeColor: "amber",
    iconName: "Leaf",
    simulateValue: (x) => {
      if (x <= 8) return 0;
      if (x <= 18) return 3.2;
      if (x <= 28) return 8.5;
      return 4.1;
    },
  },

  // 3학년 2학기 (1~4단원: [4과05] ~ [4과08])
  {
    id: "g3-2-matter",
    grade: 3,
    semester: 2,
    unitNumber: 1,
    unitName: "물체와 물질",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "syringe-piston",
    title: "3D 나무·플라스틱·고무·금속·유리 블록의 뜨기·단단함(긁기)·휘어짐 비교",
    subtitle:
      "나무, 플라스틱, 고무, 금속, 유리는 물에 뜨는 성질, 단단함(긁기), 휘어짐(구부리기)이 어떻게 다를까요?",
    achievementStandard: {
      code: "[4과05-02]",
      relatedCodes: ["[4과05-01]", "[4과05-02]", "[4과05-03]"],
      description:
        "나무·플라스틱·고무·금속·유리 등 여러 가지 물질의 성질을 실험으로 비교하고, 물체의 기능과 물질의 성질을 관련지을 수 있다.",
    },
    independentVariables: [
      {
        id: "material-index",
        name: "물질 블록 번호 (1:고무 2:나무 3:플라스틱 4:유리 5:금속)",
        unit: "번",
        presetValues: [1, 2, 3, 4, 5],
        min: 1,
        max: 5,
        step: 1,
        description:
          "1번 고무, 2번 나무, 3번 플라스틱, 4번 유리, 5번 금속 블록을 물수조·긁기·구부리기 시험기에 올려 단단함 지수를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-block-size",
        name: "실험 블록의 크기와 모양",
        fixedValue: "가로·세로·높이가 같은 직육면체 블록",
        checkLabel: "5가지 물질을 모두 같은 크기와 모양의 블록으로 비교했나요?",
      },
      {
        id: "same-test-force",
        name: "긁기·구부리기 누르는 힘",
        fixedValue: "동일한 세기의 시험기 압력 유지",
        checkLabel: "긁기와 구부리기 시험 시 똑같은 세기로 눌렀나요?",
      },
    ],
    dependentVariable: {
      name: "물질 단단함(경도) 점수",
      unit: "점",
      chartType: "bar",
    },
    safetyNotes: [
      "유리 블록을 떨어뜨리거나 세게 구부리면 깨져 다칠 수 있으니 주의해요.",
    ],
    inquiryTip:
      "나무와 플라스틱은 물에 뜨고, 고무는 가장 잘 휘어지며, 금속과 유리는 매우 단단해 긁히지 않는 각 물질의 성질을 정리해 보세요!",
    sampleConclusion:
      "단단함은 고무(2점)<나무(4점)<플라스틱(5점)<유리(8점)<금속(9점) 순으로 높았고, 물에는 나무와 플라스틱이 떠올랐습니다.",
    themeColor: "amber",
    iconName: "FlaskConical",
    simulateValue: (x) => {
      const map: Record<number, number> = { 1: 2, 2: 4, 3: 5, 4: 8, 5: 9 };
      return map[Math.round(x)] ?? 5;
    },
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
    title: "3D 지구 모형·공기층 및 육지·바다 면적 비율과 갯벌·해안·섬 지형 관찰",
    subtitle:
      "지구 표면에서 육지와 바다는 어떤 비율을 차지하고, 밀물·썰물과 해안·갯벌·섬 지형 및 공기층은 어떤 특징이 있을까요?",
    achievementStandard: {
      code: "[4과06-02]",
      relatedCodes: ["[4과06-01]", "[4과06-02]", "[4과06-03]"],
      description:
        "지구의 모양과 표면의 육지·바다 비율, 갯벌·해안·섬 지형 및 지구를 둘러싼 공기의 역할을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "earth-region-idx",
        name: "지구 표면·해안 구역 (1:육지 2:바다 3:썰물갯벌드러남 4:밀물바닷물덮임)",
        unit: "번",
        presetValues: [1, 2, 3, 4],
        min: 1,
        max: 4,
        step: 1,
        description:
          "1번 육지(29%), 2번 바다(71%), 3번 썰물 때 갯벌이 드러나는 비율(85%), 4번 밀물 때 바닷물이 덮는 비율(95%)을 3D 모형으로 확인해요.",
      },
    ],
    controlledVariables: [
      {
        id: "earth-model-scale",
        name: "지구 표면 관찰 기준",
        fixedValue: "지구 전체 표면적 100% 기준 비교",
        checkLabel: "지구 전체 표면(100%)을 기준으로 육지와 바다의 비율을 비교했나요?",
      },
    ],
    dependentVariable: {
      name: "차지하는 비율",
      unit: "%",
      chartType: "bar",
    },
    safetyNotes: [
      "실제 갯벌 체험 시에는 반드시 밀물·썰물 시각을 확인하고 안전 장화를 신어요.",
    ],
    inquiryTip:
      "지구는 육지(약 29%)보다 바다(약 71%)가 약 2.4배 넓어 우주에서 푸르게 보이며, 썰물 때 드러나는 갯벌은 다양한 생물의 보금자리예요!",
    sampleConclusion:
      "지구 표면은 육지 29%보다 바다 71%가 훨씬 넓고, 해안가에서는 밀물과 썰물에 따라 갯벌 지형이 드러나며 공기층이 지구를 감싸고 있습니다.",
    themeColor: "amber",
    iconName: "Droplets",
    simulateValue: (x) => {
      const map: Record<number, number> = { 1: 29, 2: 71, 3: 85, 4: 95 };
      return map[Math.round(x)] ?? 50;
    },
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
    title: "3D 실로폰·북·소리굽쇠 세기(큰·작은 소리)와 음판 길이(높은·낮은 소리) 실험",
    subtitle:
      "실로폰 음판의 길이를 다르게 하거나 북·소리굽쇠를 세게/약하게 칠 때 물체의 떨림과 소리의 세기·높낮이는 어떻게 변할까요?",
    achievementStandard: {
      code: "[4과07-02]",
      relatedCodes: ["[4과07-01]", "[4과07-02]", "[4과07-03]"],
      description:
        "소리가 나는 물체의 떨림을 관찰하고, 세게/약하게 치거나 길이를 다르게 할 때 소리의 세기와 높낮이 변화를 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "bar-length-cm",
        name: "실로폰 음판(또는 진동판) 길이",
        unit: "cm",
        presetValues: [10, 15, 20, 25],
        min: 10,
        max: 25,
        step: 5,
        description:
          "실로폰 음판 길이를 10cm(짧음·높은 소리)에서 25cm(긺·낮은 소리)까지 바꾸고, 치는 세기(약하게/보통/세게)를 조절해요.",
      },
    ],
    controlledVariables: [
      {
        id: "pluck-strength",
        name: "악기 치는 세기 (높낮이 비교 시)",
        fixedValue: "보통 세기(2단계)로 일정하게 치기",
        checkLabel: "음판 길이에 따른 높낮이를 비교할 때 치는 세기를 일정하게 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "소리 높낮이 단계 (1:낮은 도 ~ 8:높은 도)",
      unit: "단계",
      chartType: "line",
    },
    safetyNotes: [
      "소리굽쇠나 북을 귀 바로 옆에서 너무 세게 치지 않도록 주의해요.",
    ],
    inquiryTip:
      "세게 칠수록 물체가 크게 떨려 큰 소리가 나고, 음판 길이가 짧을수록 높은 소리(높은 도), 길수록 낮은 소리(낮은 도)가 나요!",
    sampleConclusion:
      "음판 길이가 10cm(8단계 높은 도)일 때 가장 높은 소리가 나고 25cm(1단계 낮은 도)로 길어질수록 낮은 소리가 났으며, 세게 칠수록 물체가 크게 떨려 큰 소리가 났습니다.",
    themeColor: "amber",
    iconName: "Volume2",
    simulateValue: (x) => {
      const map: Record<number, number> = { 10: 8, 15: 5, 20: 3, 25: 1 };
      return map[Math.round(x)] ?? 4;
    },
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
    title: "3D UV 형광 로션 손 씻기 검사기 및 기침 비말 전파 차단 시뮬레이션",
    subtitle:
      "손 씻기 단계와 시간에 따라 UV 라이트 아래 형광 세균 잔여량은 얼마나 줄고, 마스크·기침 예절은 비말을 얼마나 막아 줄까요?",
    achievementStandard: {
      code: "[4과08-03]",
      relatedCodes: ["[4과08-01]", "[4과08-02]", "[4과08-03]"],
      description:
        "감염병의 전파 경로를 이해하고, 올바른 6단계 손 씻기와 마스크·기침 예절 등 감염병 예방 수칙을 실천할 수 있다.",
    },
    independentVariables: [
      {
        id: "wash-seconds",
        name: "비누로 6단계 손 씻기 시간",
        unit: "초",
        presetValues: [0, 5, 15, 30],
        min: 0,
        max: 30,
        step: 5,
        description:
          "씻지 않음(0초)부터 올바른 6단계 손 씻기(30초)까지 UV 검사기 속 형광 세균 제거율(%)을 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "soap-amount",
        name: "사용하는 비누의 양과 물 온도",
        fixedValue: "물비누 펌프 1회분 · 미지근한 물",
        checkLabel: "매번 같은 양의 비누로 형광 로션을 바른 손을 씻었나요?",
      },
    ],
    dependentVariable: {
      name: "제거된 형광 세균 비율",
      unit: "%",
      chartType: "bar",
    },
    safetyNotes: [
      "자외선(UV) 손 씻기 뷰박스 불빛을 맨눈으로 직접 들여다보지 않아요.",
    ],
    inquiryTip:
      "비누 없이 물로만 5초 씻으면 손톱·손가락 사이에 형광 세균이 많이 남지만, 30초 6단계 손 씻기와 마스크 착용으로 감염병을 98% 이상 예방할 수 있어요!",
    sampleConclusion:
      "0초(0%)→5초(35%)→15초(72%)→30초 6단계 손 씻기(98%)로 시간이 길고 꼼꼼할수록 형광 세균이 거의 사라졌고, 마스크가 비말 전파를 차단했습니다.",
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
