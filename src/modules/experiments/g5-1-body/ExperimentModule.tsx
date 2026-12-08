"use client";

import { useState } from "react";
import { Activity, Heart, RotateCcw, Save, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { HumanBody3DCanvas, type OrganFocus } from "./HumanBody3DCanvas";

const EXERCISE_LABELS = [
  "0단계: 의자에 앉아 휴식",
  "1단계: 천천히 걷기",
  "2단계: 제자리 뛰기",
  "3단계: 빠르게 전력달리기",
];

const ORGAN_TABS: Array<{ id: OrganFocus; label: string; desc: string }> = [
  { id: "all", label: "전체 기관", desc: "6대 기관계 통합 연동" },
  { id: "circulatory", label: "순환(심장)", desc: "혈액을 온몸으로 펌프질" },
  { id: "respiratory", label: "호흡(폐)", desc: "산소 흡수·이산화탄소 배출" },
  { id: "digestive", label: "소화(위·장)", desc: "음식물 영양소 분해·흡수" },
  { id: "excretory", label: "배설(콩팥)", desc: "혈액 노폐물 걸러 오줌 배출" },
  { id: "musculoskeletal", label: "뼈·근육", desc: "근육 수축·이완으로 운동" },
];

export default function Grade5HumanBodyModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [exerciseLevel, setExerciseLevel] = useState<number>(1);
  const [breathDepth, setBreathDepth] = useState<number>(2);
  const [organFocus, setOrganFocus] = useState<OrganFocus>("all");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "운동 강도와 호흡 깊이를 바꾸며 심장 박동(빨강/파랑 혈액 순환), 폐 팽창, 팔 근육 수축이 어떻게 함께 변하는지 관찰해 보세요!"
  );

  const heartRateBpm = config.simulateValue(exerciseLevel);
  const breathRate = 16 + exerciseLevel * 8;
  const oxygenDeliveryPct = Math.min(
    100,
    Math.round(45 + exerciseLevel * 15 + breathDepth * 5)
  );

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === exerciseLevel ? { ...pt, yValue: heartRateBpm } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: exerciseLevel,
          simulatedY: heartRateBpm,
          recordedAt: nowIso,
          solute: `호흡수:${breathRate}회/분, 호흡깊이:${breathDepth}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `운동 ${exerciseLevel}단계의 심장 박동수(${heartRateBpm}회/분)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-200">
            <Heart className="h-3.5 w-3.5" />
            [6과04] 우리 몸의 구조와 기능 전용 3D 인체 기관계 시뮬레이터
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            운동 강도·호흡에 따른 심장 박동, 폐 팽창, 혈액 순환 흐름 관찰
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setResetViewNonce((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          시점 초기화
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="relative">
            <HumanBody3DCanvas
              exerciseLevel={exerciseLevel}
              breathDepth={breathDepth}
              organFocus={organFocus}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                심장 박동: {heartRateBpm} 회/분
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-pink-300">
                호흡수: {breathRate} 회/분
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                산소 공급: {oxygenDeliveryPct}%
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-400/25 bg-rose-950/30 px-4 py-3 text-sm font-bold text-rose-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Activity className="h-3.5 w-3.5 text-rose-400" />
              1. 조작변인: 운동 강도 선택
            </p>
            <div className="mt-2 space-y-1.5">
              {EXERCISE_LABELS.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setExerciseLevel(idx)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${
                    exerciseLevel === idx
                      ? "border-rose-400 bg-rose-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Wind className="h-3.5 w-3.5 text-pink-400" />
              2. 호흡 깊이 조절 (폐 팽창 크기 변화)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[
                { v: 1, label: "얕은 호흡" },
                { v: 2, label: "보통 호흡" },
                { v: 3, label: "깊은 심호흡" },
              ].map((b) => (
                <button
                  key={b.v}
                  type="button"
                  onClick={() => setBreathDepth(b.v)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    breathDepth === b.v
                      ? "border-pink-400 bg-pink-500/20 text-pink-100"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-slate-300">
              3. 관찰할 인체 기관 강조 보기
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {ORGAN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setOrganFocus(tab.id);
                    setFeedback(`[${tab.label}] ${tab.desc}`);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-extrabold transition ${
                    organFocus === tab.id
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            운동 {exerciseLevel}단계 맥박수({heartRateBpm}회) 기록표에 저장
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <StandardExperimentWorkspace
      config={config}
      studentSession={studentSession}
      groupRecord={groupRecord}
      onUpdateRecord={onUpdateRecord}
      simulatorSlot={simulatorSlot}
    />
  );
}
