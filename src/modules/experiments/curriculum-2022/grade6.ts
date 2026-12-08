import type { ExperimentConfig } from "../types";

export const GRADE_6_2022_CONFIGS: ExperimentConfig[] = [
  // 6학년 1학기 (1~4단원: [6과09] ~ [6과12])
  {
    id: "g6-1-acid-base",
    grade: 6,
    semester: 1,
    unitNumber: 1,
    unitName: "산과 염기",
    domain: "물질",
    curriculum: "2022개정",
    scenePreset: "acid-base",
    title: "6가지 일상 용액의 지시약 색 변화와 산성·염기성 분류",
    subtitle:
      "레몬즙, 식초, 탄산수, 빨랫비누 물, 유리 세정제, 석회수에 지시약을 떨어뜨리면 색깔이 어떻게 달라질까요?",
    achievementStandard: {
      code: "[6과09-01]",
      relatedCodes: ["[6과09-01]", "[6과09-02]", "[6과09-03]"],
      description:
        "여러 가지 용액에 지시약을 넣었을 때의 변화를 관찰하여 용액을 산성 용액과 염기성 용액으로 분류할 수 있다.",
    },
    independentVariables: [
      {
        id: "solution-index",
        name: "시험관 용액 번호 (1:레몬즙 2:식초 3:탄산수 4:빨랫비누물 5:유리세정제 6:석회수)",
        unit: "번",
        presetValues: [1, 2, 3, 4, 5, 6],
        min: 1,
        max: 6,
        step: 1,
        description:
          "초등 실험용 안전 용액 6가지에 리트머스 종이·페놀프탈레인·붉은 양배추 지시약을 차례로 떨어뜨려 색 변화를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "solution-volume",
        name: "시험관 속 용액의 양",
        fixedValue: "각 시험관에 10mL씩 동일하게 담기",
        checkLabel: "6개 시험관에 담긴 용액의 양이 모두 10mL로 일정한가요?",
      },
      {
        id: "indicator-drops",
        name: "떨어뜨리는 지시약의 양",
        fixedValue: "스포이트로 3방울씩 동일하게 점적",
        checkLabel: "모든 시험관에 같은 스포이트로 똑같은 양의 지시약을 넣었나요?",
      },
      {
        id: "clean-dropper",
        name: "스포이트 오염 방지",
        fixedValue: "지시약 전용 스포이트 구분 사용",
        checkLabel: "용액끼리 섞이지 않도록 스포이트 끝이 시험관에 닿지 않게 했나요?",
      },
    ],
    dependentVariable: {
      name: "붉은 양배추 지시약 색 변화 단계 (1~3:붉은 계열 산성 / 4~6:푸른·초록 계열 염기성)",
      unit: "단계",
      chartType: "bar",
    },
    safetyNotes: [
      "여러 가지 용액을 다룰 때는 보안경과 실험용 장갑을 착용하고 절대 맛보지 않아요.",
      "유리 세정제나 석회수가 손에 묻었을 때는 즉시 흐르는 물로 깨끗이 씻어요.",
    ],
    inquiryTip:
      "초등학교 실험에서는 위험한 강염기를 쓰지 않아 붉은 양배추 지시약이 노란색 대신 푸른색·청록색·초록색 계열(4~6단계)로 변해요! 붉은 계열(1~3단계) 산성과 비교해 분류해 보세요.",
    sampleConclusion:
      "레몬즙(1단계 진한 붉음), 식초(2단계 붉은 분홍), 탄산수(3단계 자주·분홍)는 산성 용액이고, 빨랫비누 물(4단계 푸른색), 유리 세정제(5단계 청록색), 석회수(6단계 초록색)는 염기성 용액으로 분류되었습니다.",
    themeColor: "violet",
    iconName: "FlaskConical",
    simulateValue: (x) => Math.min(6, Math.max(1, Math.round(x))),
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
    title: "경사면 각도·질량에 따른 수레의 이동 거리와 구간 속력 측정",
    subtitle:
      "경사면 레일의 각도를 높이면 수레가 2m 트랙을 통과하는 시간과 속력은 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과10-02]",
      relatedCodes: ["[6과10-01]", "[6과10-02]", "[6과10-03]"],
      description:
        "물체의 이동 거리와 걸린 시간을 측정하여 속력을 구하고 빠르기를 비교할 수 있다.",
    },
    independentVariables: [
      {
        id: "ramp-angle",
        name: "빗면 레일 각도 (교실 책상 기준)",
        unit: "°",
        presetValues: [5, 10, 15, 20],
        min: 5,
        max: 25,
        step: 5,
        description:
          "교실 책상 위 빗면 각도를 5°부터 20°까지 완만하게 조절하며 2.0m 구간의 도달 시간과 속력을 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "track-distance",
        name: "전체 측정 이동 거리",
        fixedValue: "2.0m (0.5m 간격 4구간 표시선)",
        checkLabel: "출발선부터 도착선까지의 측정 구간을 2.0m로 고정했나요?",
      },
      {
        id: "release-method",
        name: "수레 출발 방법",
        fixedValue: "손으로 밀지 않고 출발선에서 가만히 놓기",
        checkLabel: "수레를 밀지 않고 같은 출발선에서 정지 상태로 놓았나요?",
      },
      {
        id: "rail-surface",
        name: "레일 표면 상태",
        fixedValue: "같은 알루미늄 직선 레일 사용",
        checkLabel: "실험하는 동안 같은 레일과 같은 수레 바퀴 상태를 유지했나요?",
      },
    ],
    dependentVariable: {
      name: "수레의 평균 속력",
      unit: "m/s",
      chartType: "line",
    },
    safetyNotes: [
      "경사각이 클수록 수레의 속력이 빨라지므로 레일 끝에 충격 흡수 멈춤 장치를 꼭 놓아요.",
    ],
    inquiryTip:
      "속력 = 이동 거리(2.0m) ÷ 걸린 시간(초)입니다. 경사각이 5°에서 20°로 커질수록 구간 통과 시간과 평균 속력이 어떻게 변하는지 확인해 보세요!",
    sampleConclusion:
      "경사각이 5°일 때 평균 속력은 0.72m/s였지만 20°로 높이자 1.54m/s로 빨라져, 빗면이 가파를수록 걸린 시간이 짧아지고 속력이 커졌습니다.",
    themeColor: "violet",
    iconName: "Zap",
    simulateValue: (x) => {
      const rad = (Math.min(Math.max(x, 5), 25) * Math.PI) / 180;
      const g = 9.8;
      const effAcc = Math.max(0.42, g * (Math.sin(rad) - 0.04 * Math.cos(rad)));
      const rampDist = 1.0;
      const exitV = Math.sqrt(2 * effAcc * rampDist);
      const tRamp = (2 * rampDist) / exitV;
      const tFlat = 1.0 / Math.max(exitV * 0.94, 0.3);
      return Number((2.0 / (tRamp + tFlat)).toFixed(2));
    },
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
    title: "빛의 세기에 따른 식물의 물관 이동·증산 작용 및 광합성 기포 발생",
    subtitle:
      "뿌리에서 흡수한 물은 줄기 물관을 지나 잎에서 어떻게 증산되고, 빛의 세기에 따라 광합성 기포는 얼마나 달라질까요?",
    achievementStandard: {
      code: "[6과11-02]",
      relatedCodes: ["[6과11-01]", "[6과11-02]", "[6과11-03]"],
      description:
        "식물의 뿌리·줄기·잎·꽃의 구조를 관찰하고, 물의 이동·증산 작용·광합성 기능을 실험으로 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "light-intensity",
        name: "빛의 세기",
        unit: "%",
        presetValues: [0, 25, 50, 75, 100],
        min: 0,
        max: 100,
        step: 25,
        description:
          "어두운 상태(0%)부터 강한 햇빛(100%)까지 빛의 세기를 다르게 하며 1분간 발생하는 산소 기포 수를 세어요.",
      },
    ],
    controlledVariables: [
      {
        id: "co2-level",
        name: "물속 이산화탄소 조건",
        fixedValue: "보통(일반 맑은 물 기준)",
        checkLabel: "빛의 세기를 비교할 때 같은 물(이산화탄소 조건)을 유지했나요?",
      },
      {
        id: "water-temp",
        name: "물의 온도와 식물 크기",
        fixedValue: "실온(약 22°C) 물, 잎 크기가 비슷한 검정말",
        checkLabel: "물의 온도와 물풀의 크기를 동일하게 맞추었나요?",
      },
    ],
    dependentVariable: {
      name: "1분간 광합성 기포 수",
      unit: "개",
      chartType: "line",
    },
    safetyNotes: [
      "줄기 단면을 자를 때 가위나 칼에 베이지 않도록 주의하고, 식용 색소가 옷에 묻지 않게 해요.",
    ],
    inquiryTip:
      "빛의 세기가 0%일 때와 100%일 때 잎의 기공 증산량과 물풀(검정말)에서 올라오는 산소 기포 수가 어떻게 달라지는지 비교해 보세요!",
    sampleConclusion:
      "빛이 0%일 때는 기포가 0개였지만, 빛의 세기를 25%(4개)→50%(8개)→100%(16개)로 높일수록 광합성이 활발해져 기포 수가 늘었습니다.",
    themeColor: "violet",
    iconName: "Leaf",
    simulateValue: (x) => Math.round(x * 0.16),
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
    title: "지구 자전·공전과 음력 날짜에 따른 달의 위상 및 별자리 변화",
    subtitle:
      "지구의 자전(낮과 밤), 공전(계절별 별자리), 달의 공전(달의 위상)은 어떤 규칙으로 움직일까요?",
    achievementStandard: {
      code: "[6과12-02]",
      relatedCodes: ["[6과12-01]", "[6과12-02]", "[6과12-03]"],
      description:
        "지구의 자전으로 낮과 밤이 생기고, 지구의 공전으로 계절별 별자리가 달라지며, 달의 공전으로 위상이 변함을 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "lunar-day",
        name: "음력 날짜 (달의 공전 위치)",
        unit: "일",
        presetValues: [1, 8, 15, 22, 29],
        min: 1,
        max: 29,
        step: 1,
        description:
          "음력 1일(삭)→8일(상현달)→15일(보름달)→22일(하현달)→29일(그믐) 순으로 달의 밝은 면적 비율을 관측해요.",
      },
    ],
    controlledVariables: [
      {
        id: "earth-observer",
        name: "지구 관측 위치 기준",
        fixedValue: "우리나라(북반구 중위도) 기준 관측",
        checkLabel: "지구본 위 같은 관측 위치에서 달의 위상과 별자리를 확인했나요?",
      },
      {
        id: "orbit-direction",
        name: "자전·공전 방향",
        fixedValue: "서쪽에서 동쪽(북극 위에서 볼 때 반시계 방향)",
        checkLabel: "지구의 자전과 공전 방향을 모두 서→동(반시계)으로 맞추었나요?",
      },
    ],
    dependentVariable: {
      name: "지구에서 보이는 달의 밝은 비율",
      unit: "%",
      chartType: "line",
    },
    safetyNotes: [
      "어두운 교실에서 전등(태양 모형)을 사용할 때 전선에 걸리지 않도록 이동에 주의해요.",
    ],
    inquiryTip:
      "음력 15일(보름달)에 태양-지구-달이 어떤 순서로 일직선에 놓이는지, 그리고 계절별로 한밤중 남쪽 하늘 별자리가 왜 바뀌는지 함께 확인해 보세요!",
    sampleConclusion:
      "달이 지구 주위를 서에서 동으로 공전하면서 음력 1일(0%)→8일(50% 상현달)→15일(100% 보름달)→22일(50% 하현달)로 위상이 주기적으로 변합니다.",
    themeColor: "violet",
    iconName: "Globe",
    simulateValue: (x) =>
      Math.round(((1 - Math.cos(((x - 1) / 29) * Math.PI * 2)) / 2) * 100),
  },

  // 6학년 2학기 (1~4단원: [6과13] ~ [6과16])
  {
    id: "g6-2-seasons",
    grade: 6,
    semester: 2,
    unitNumber: 1,
    unitName: "계절의 변화",
    domain: "지구와 우주",
    curriculum: "2022개정",
    scenePreset: "astronomy-seasons",
    title: "23.5° 지구 자전축과 태양 남중 고도에 따른 단위 면적당 태양 에너지·그림자 길이",
    subtitle:
      "태양의 남중 고도가 높아질수록 지표면 단위 면적에 도달하는 태양 에너지와 막대 그림자 길이는 어떻게 변할까요?",
    achievementStandard: {
      code: "[6과13-02]",
      relatedCodes: ["[6과13-01]", "[6과13-02]", "[6과13-03]"],
      description:
        "계절에 따른 태양의 남중 고도, 그림자 길이, 지표면이 받는 태양 에너지의 관계를 자전축 기울기와 연결해 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "solar-altitude",
        name: "태양의 남중 고도",
        unit: "°",
        presetValues: [30, 45, 60, 76],
        min: 25,
        max: 80,
        step: 1,
        description:
          "겨울(30°), 봄·가을(53°), 여름(76°)의 태양 남중 고도에 따른 단위 면적당 상대 태양 에너지(%)를 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "parallel-rays",
        name: "태양광 평행 광선 세기",
        fixedValue: "동일한 밝기의 평행 광선 다발 100% 유지",
        checkLabel: "태양광의 처음 세기를 일정하게 유지하고 고도(각도)만 바꾸었나요?",
      },
      {
        id: "stick-height",
        name: "그림자 측정 막대 길이",
        fixedValue: "수직 10cm 막대 고정",
        checkLabel: "그림자 길이를 잴 때 같은 길이(10cm)의 막대를 수직으로 세웠나요?",
      },
    ],
    dependentVariable: {
      name: "단위 면적당 태양 에너지",
      unit: "%",
      chartType: "line",
    },
    safetyNotes: [
      "실제 야외에서 태양 고도를 측정할 때는 절대로 맨눈이나 기구로 태양을 직접 바라보지 않아요.",
    ],
    inquiryTip:
      "고도가 30°(겨울)일 때는 빛이 비스듬히 넓게 퍼져 단위 면적당 에너지가 50%로 줄어들고, 76°(여름)일 때는 좁은 면적에 97%가 집중됩니다!",
    sampleConclusion:
      "태양 남중 고도가 30°(겨울)일 때는 단위 면적당 에너지가 50%·그림자가 17.3cm였지만, 76°(여름)일 때는 에너지가 97%로 높아지고 그림자는 2.5cm로 짧아졌습니다.",
    themeColor: "violet",
    iconName: "Sun",
    simulateValue: (x) =>
      Math.round(Math.sin((Math.min(Math.max(x, 15), 90) * Math.PI) / 180) * 100),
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
    title: "집기병 크기(산소량)에 따른 촛불 연소 시간과 연소 생성물(물·이산화탄소) 확인",
    subtitle:
      "크기가 다른 집기병으로 촛불을 덮으면 불꽃이 꺼지는 시간과 집기병 안쪽 물방울·석회수 변화는 어떻게 나타날까요?",
    achievementStandard: {
      code: "[6과14-02]",
      relatedCodes: ["[6과14-01]", "[6과14-02]", "[6과14-03]", "[6과14-04]"],
      description:
        "물질이 연소할 때의 조건(산소·탈 물질·발화점)과 연소 후 생기는 물질(물·이산화탄소)을 실험으로 설명할 수 있다.",
    },
    independentVariables: [
      {
        id: "jar-volume",
        name: "집기병의 크기 (공기 부피)",
        unit: "mL",
        presetValues: [250, 500, 750, 1000],
        min: 250,
        max: 1000,
        step: 250,
        description:
          "250mL부터 1000mL까지 집기병 크기를 다르게 덮어 촛불이 유지되는 시간을 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "same-candle",
        name: "양초의 크기와 심지 길이",
        fixedValue: "동일한 티라이트 초 1개 사용",
        checkLabel: "모든 실험에서 같은 크기와 심지 길이의 양초를 사용했나요?",
      },
      {
        id: "seal-bottom",
        name: "집기병 아래 밀봉 상태",
        fixedValue: "외부 공기가 들어오지 않게 바닥판에 밀착",
        checkLabel: "밀폐 조건 실험 시 집기병 아래 틈으로 공기가 새지 않게 닫았나요?",
      },
    ],
    dependentVariable: {
      name: "촛불이 꺼질 때까지의 연소 시간",
      unit: "초",
      chartType: "line",
    },
    safetyNotes: [
      "불을 다룰 때는 보안경과 젖은 걸레를 준비하고, 연소 직후 뜨거워진 유리 집기병을 맨손으로 잡지 않아요.",
    ],
    inquiryTip:
      "촛불이 꺼진 뒤 집기병 안쪽에 맺힌 물방울(물)과 뿌옇게 흐려진 석회수(이산화탄소)가 무엇을 뜻하는지도 함께 기록해 보세요!",
    sampleConclusion:
      "집기병이 250mL(6초)→500mL(12초)→750mL(18초)→1000mL(24초)로 커질수록 산소가 많아 촛불이 오래 탔으며, 연소 후 물방울과 이산화탄소(석회수 흐려짐)가 생겼습니다.",
    themeColor: "violet",
    iconName: "Flame",
    simulateValue: (x) => Math.round(x * 0.024),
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
    title: "전지 직렬·병렬연결 개수에 따른 전구 밝기·전동기 속도·전자석 세기",
    subtitle:
      "전지를 직렬 또는 병렬로 연결할 때 전류의 흐름과 전구 밝기·전동기 회전·전자석에 붙는 클립 수는 어떻게 달라질까요?",
    achievementStandard: {
      code: "[6과15-02]",
      relatedCodes: ["[6과15-01]", "[6과15-02]", "[6과15-03]", "[6과15-04]"],
      description:
        "전지의 직렬·병렬연결 특징을 비교하고, 전구·전동기·전자석의 세기에 영향을 주는 요인을 탐구할 수 있다.",
    },
    independentVariables: [
      {
        id: "battery-count",
        name: "연결한 전지(1.5V)의 개수 (초등 안전 실험 1~3개)",
        unit: "개",
        presetValues: [1, 2, 3],
        min: 1,
        max: 3,
        step: 1,
        description:
          "전지를 1개에서 3개까지 직렬 또는 병렬로 연결해 전자석에 붙는 클립 수(및 전구 밝기·전동기 회전)를 비교해요.",
      },
    ],
    controlledVariables: [
      {
        id: "coil-turns",
        name: "에나멜선 감은 수와 부하 종류",
        fixedValue: "코일 80회 감기 · 동일 전구/전동기 사용",
        checkLabel: "에나멜선 감은 수와 사용하는 부품(전구/전동기/전자석)을 같게 유지했나요?",
      },
      {
        id: "battery-voltage",
        name: "전지 1개의 종류",
        fixedValue: "새 1.5V 건전지 사용",
        checkLabel: "모두 같은 새 1.5V 건전지를 사용했나요?",
      },
    ],
    dependentVariable: {
      name: "전자석에 붙은 클립 수 (직렬 기준)",
      unit: "개",
      chartType: "bar",
    },
    safetyNotes: [
      "전지를 4개 이상 직렬로 연결하면 꼬마전구가 끊어지거나 에나멜선이 과열될 수 있어 최대 3개까지만 안전하게 실험해요.",
      "스위치를 오래 닫아 두면 전지와 에나멜선이 뜨거워지므로 측정이 끝나면 즉시 스위치를 OFF 해요.",
    ],
    inquiryTip:
      "직렬연결에서는 전지 수가 늘수록 전구가 더 밝아지고 전자석에 클립이 많이 붙지만, 병렬연결에서는 전지 1개일 때와 세기가 비슷하고 더 오래 쓸 수 있어요!",
    sampleConclusion:
      "전지를 직렬로 1개(5개)→2개(10개)→3개(15개) 연결할수록 전구가 밝아지고 클립이 많이 붙었지만, 병렬연결에서는 1개일 때와 세기가 같았습니다.",
    themeColor: "violet",
    iconName: "Magnet",
    simulateValue: (x) => Math.round(x * 5),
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
    title: "미래 친환경 스마트 에너지 하우스 신재생 발전(태양광·풍력·수소) 효율 설계",
    subtitle:
      "태양광 패널 각도, 풍속, 수소 연료전지 출력을 조절해 우리 미래 과학실의 친환경 발전량을 최적화해 볼까요?",
    achievementStandard: {
      code: "[6과16-01]",
      relatedCodes: ["[6과16-01]", "[6과16-02]"],
      description:
        "미래 사회의 에너지·환경 문제를 조사하고, 신재생 에너지 과학 기술로 해결하는 방법을 설계하며 관련 진로를 탐색할 수 있다.",
    },
    independentVariables: [
      {
        id: "solar-panel-tilt",
        name: "지붕 태양광 패널 수광 각도",
        unit: "°",
        presetValues: [15, 30, 60, 90],
        min: 15,
        max: 90,
        step: 15,
        description:
          "미래 친환경 하우스의 태양광 각도(15°~90°)와 풍력·수소 연료전지 출력을 조절해 총 발전 효율을 측정해요.",
      },
    ],
    controlledVariables: [
      {
        id: "house-demand",
        name: "스마트 과학실 목표 소비 전력",
        fixedValue: "10.0 kW 기준 자립률(%) 평가",
        checkLabel: "목표 소비 전력(10.0 kW)을 고정하고 신재생 발전 효율을 비교했나요?",
      },
      {
        id: "wind-hydrogen-baseline",
        name: "풍력·수소 비교 기준 설정",
        fixedValue: "풍속 6m/s · 수소 연료전지 2단계 기준",
        checkLabel: "태양광 각도 실험 시 풍속과 수소 출력을 일정하게 고정했나요?",
      },
    ],
    dependentVariable: {
      name: "총 신재생 발전 전력",
      unit: "kW",
      chartType: "bar",
    },
    safetyNotes: [
      "미래 과학 기술 설계 시 효율성뿐만 아니라 안전성과 생태계 보전 가치도 함께 점검해요.",
    ],
    inquiryTip:
      "태양광(각도), 풍력(풍속), 수소 연료전지(저장·발열) 3가지 친환경 에너지를 조합해 에너지 자립률 100%를 달성하는 최적 설계를 찾아보세요!",
    sampleConclusion:
      "태양광 패널 각도를 15°(5.1kW)에서 90°(8.8kW)로 높이고 풍력·수소 연료전지를 함께 가동했을 때 에너지 자립률이 100%에 도달했습니다.",
    themeColor: "violet",
    iconName: "Sparkles",
    simulateValue: (x) => {
      const solar = 5.0 * Math.sin((Math.min(Math.max(x, 10), 90) * Math.PI) / 180);
      const windBase = 1.8; // 6 m/s baseline
      const hydrogenBase = 2.0; // level 2 baseline
      return Number((solar + windBase + hydrogenBase).toFixed(1));
    },
  },
];
