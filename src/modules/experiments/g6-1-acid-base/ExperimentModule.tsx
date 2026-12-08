"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Droplets,
  FlaskConical,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps, LabProgressStatus } from "@/modules/experiments/types";
import {
  ACID_BASE_SOLUTIONS,
  AcidBase3DCanvas,
  type IndicatorType,
  type TubeReactionState,
} from "./AcidBase3DCanvas";

function createInitialTubeStates(): Record<number, TubeReactionState> {
  return {
    1: { cabbage: false, phenolphthalein: false, litmus: false },
    2: { cabbage: false, phenolphthalein: false, litmus: false },
    3: { cabbage: false, phenolphthalein: false, litmus: false },
    4: { cabbage: false, phenolphthalein: false, litmus: false },
    5: { cabbage: false, phenolphthalein: false, litmus: false },
    6: { cabbage: false, phenolphthalein: false, litmus: false },
  };
}

const INDICATOR_OPTIONS: Array<{
  id: IndicatorType;
  label: string;
  desc: string;
}> = [
  {
    id: "cabbage",
    label: "붉은 양배추 지시약",
    desc: "산성(붉은·분홍·자주) / 염기성(푸른·청록·초록)",
  },
  {
    id: "phenolphthalein",
    label: "페놀프탈레인 용액",
    desc: "산성(무색) / 염기성(붉은색)",
  },
  {
    id: "litmus",
    label: "리트머스 종이",
    desc: "푸른→붉음(산성) / 붉은→푸름(염기성)",
  },
];

export default function Grade6AcidBaseModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [selectedTube, setSelectedTube] = useState<number>(1);
  const [indicator, setIndicator] = useState<IndicatorType>("cabbage");
  const [tubeStates, setTubeStates] = useState<Record<number, TubeReactionState>>(
    createInitialTubeStates
  );
  const [dropNonce, setDropNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    "시험관과 지시약을 고른 뒤 [지시약 떨어뜨리기]를 눌러 색 변화를 관찰해 보세요."
  );

  const activeSolution =
    ACID_BASE_SOLUTIONS.find((s) => s.index === selectedTube) ??
    ACID_BASE_SOLUTIONS[0];
  const activeState = tubeStates[selectedTube];

  const handleDropIndicator = () => {
    setTubeStates((prev) => ({
      ...prev,
      [selectedTube]: {
        ...prev[selectedTube],
        [indicator]: true,
      },
    }));
    setDropNonce((n) => n + 1);

    const effectText =
      indicator === "cabbage"
        ? `붉은 양배추 지시약 → ${activeSolution.cabbageDesc}`
        : indicator === "phenolphthalein"
          ? `페놀프탈레인 → ${activeSolution.phenolDesc}`
          : `리트머스 종이 → ${activeSolution.litmusDesc}`;
    setStatusMessage(
      `[${activeSolution.index}번 ${activeSolution.name}] ${effectText} (${activeSolution.category} 용액)`
    );
  };

  const handleDropAllCurrentIndicator = () => {
    setTubeStates((prev) => {
      const next = { ...prev };
      for (let i = 1; i <= 6; i++) {
        next[i] = { ...next[i], [indicator]: true };
      }
      return next;
    });
    setDropNonce((n) => n + 1);
    setStatusMessage(
      `6개 시험관 모두에 선택한 지시약을 떨어뜨렸어요! 붉은 계열(산성)과 푸른·초록 계열(염기성)을 한눈에 비교해 보세요.`
    );
  };

  const handleWashAll = () => {
    setTubeStates(createInitialTubeStates());
    setStatusMessage("모든 시험관과 리트머스 종이를 깨끗하게 씻어 새 실험을 준비했어요.");
  };

  const handleSaveCurrentToLog = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      Math.round(pt.xValue) === activeSolution.index
        ? { ...pt, yValue: activeSolution.colorStage }
        : pt
    );
    const nextStatus: LabProgressStatus =
      groupRecord.status === "completed" ? "completed" : "measuring";

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: activeSolution.index,
          simulatedY: activeSolution.colorStage,
          recordedAt: nowIso,
          solute: `${activeSolution.name}(${activeSolution.category}, ${activeSolution.cabbageDesc})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: nextStatus,
    });
    setStatusMessage(
      `${activeSolution.index}번 ${activeSolution.name}(${activeSolution.category} · ${activeSolution.colorStage}단계) 관찰 결과가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const handleSaveAllTestedToLog = () => {
    const testedIndices = ACID_BASE_SOLUTIONS.filter((s) => {
      const st = tubeStates[s.index];
      return st.cabbage || st.phenolphthalein || st.litmus;
    }).map((s) => s.index);

    if (testedIndices.length === 0) {
      setStatusMessage("먼저 시험관에 지시약을 떨어뜨려 색 변화를 관찰한 뒤 저장해 주세요.");
      return;
    }

    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) => {
      const sol = ACID_BASE_SOLUTIONS.find((s) => s.index === Math.round(pt.xValue));
      if (sol && testedIndices.includes(sol.index)) {
        return { ...pt, yValue: sol.colorStage };
      }
      return pt;
    });

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        ...testedIndices.map((idx) => {
          const sol = ACID_BASE_SOLUTIONS[idx - 1];
          return {
            xValue: sol.index,
            simulatedY: sol.colorStage,
            recordedAt: nowIso,
            solute: `${sol.name}(${sol.category}, ${sol.cabbageDesc})`,
          };
        }),
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });
    setStatusMessage(
      `관찰을 마친 ${testedIndices.length}가지 용액의 산성·염기성 색 변화 단계를 기록표에 모두 저장했어요!`
    );
  };

  const testedCount = ACID_BASE_SOLUTIONS.filter((s) => {
    const st = tubeStates[s.index];
    return st.cabbage || st.phenolphthalein || st.litmus;
  }).length;

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-violet-200">
            <FlaskConical className="h-3.5 w-3.5" />
            [6과09] 산과 염기 전용 3D 시험관·지시약 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            6가지 용액에 스포이트로 지시약 떨어뜨리기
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
        {/* 3D Interactive Stage */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative">
            <AcidBase3DCanvas
              selectedTube={selectedTube}
              indicator={indicator}
              tubeStates={tubeStates}
              dropNonce={dropNonce}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-violet-200 backdrop-blur">
                선택 시험관: {activeSolution.index}번 {activeSolution.name}
              </span>
              <span className="rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-sky-200 backdrop-blur">
                지시약:{" "}
                {INDICATOR_OPTIONS.find((o) => o.id === indicator)?.label}
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
              드래그: 시점 회전 · 휠: 확대/축소 · 앞쪽 흰색 판: 리트머스 종이
            </div>
          </div>

          <div className="rounded-2xl border border-violet-400/25 bg-violet-950/35 px-4 py-3 text-sm font-bold text-violet-100">
            {statusMessage}
          </div>
        </div>

        {/* Dedicated Acid-Base Control Deck */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1단계. 시험관 용액 선택 (관찰 완료 {testedCount}/6)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ACID_BASE_SOLUTIONS.map((sol) => {
                const st = tubeStates[sol.index];
                const isDone = st.cabbage || st.phenolphthalein || st.litmus;
                const isSelected = selectedTube === sol.index;
                return (
                  <button
                    key={sol.index}
                    type="button"
                    onClick={() => setSelectedTube(sol.index)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${
                      isSelected
                        ? "border-violet-400 bg-violet-500/25 text-white"
                        : "border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <span>
                      {sol.index}. {sol.name}
                    </span>
                    {isDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2단계. 사용할 지시약 선택
            </p>
            <div className="mt-2 space-y-1.5">
              {INDICATOR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIndicator(opt.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                    indicator === opt.id
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-white/10 bg-slate-900/70 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <div className="text-xs font-extrabold">{opt.label}</div>
                  <div className="text-[11px] text-slate-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDropIndicator}
              className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-violet-500/20 hover:bg-violet-400"
            >
              <Droplets className="h-4 w-4" />
              스포이트로 지시약 3방울 떨어뜨리기
            </button>
            <button
              type="button"
              onClick={handleDropAllCurrentIndicator}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-2 text-xs font-extrabold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              6개 모두 점적
            </button>
            <button
              type="button"
              onClick={handleWashAll}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-extrabold text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              시험관 씻기
            </button>
          </div>

          {/* Live Chemistry Readout Card */}
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-white">
                {activeSolution.index}번 {activeSolution.name} 관찰 결과
              </span>
              {activeState.cabbage ||
              activeState.phenolphthalein ||
              activeState.litmus ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                    activeSolution.category === "산성"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-sky-500/20 text-sky-300"
                  }`}
                >
                  {activeSolution.category} · {activeSolution.colorStage}단계
                </span>
              ) : (
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-400">
                  지시약 투입 전
                </span>
              )}
            </div>
            <div className="mt-2 space-y-1 text-[11px] text-slate-300">
              <p>
                • 양배추 지시약:{" "}
                <strong className="text-white">
                  {activeState.cabbage ? activeSolution.cabbageDesc : "미측정"}
                </strong>
              </p>
              <p>
                • 페놀프탈레인:{" "}
                <strong className="text-white">
                  {activeState.phenolphthalein
                    ? activeSolution.phenolDesc
                    : "미측정"}
                </strong>
              </p>
              <p>
                • 리트머스 종이:{" "}
                <strong className="text-white">
                  {activeState.litmus ? activeSolution.litmusDesc : "미측정"}
                </strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveCurrentToLog}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Save className="h-3.5 w-3.5" />
              현재 용액 저장
            </button>
            <button
              type="button"
              onClick={handleSaveAllTestedToLog}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Save className="h-3.5 w-3.5" />
              관찰 용액 일괄 저장
            </button>
          </div>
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
