"use client";

import { useCallback, useState } from "react";
import { Layers, Mountain, Play, RotateCcw, Save, Sparkles } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  StrataFossil3DCanvas,
  type FossilStage,
  type GrainSelection,
  type StrataTelemetry,
} from "./StrataFossil3DCanvas";

const GRAIN_SPECS: Array<{
  id: GrainSelection;
  label: string;
  mm: number | null;
  sinkTimeSec: number | null;
}> = [
  { id: "all", label: "모두 동시 투입", mm: null, sinkTimeSec: null },
  { id: "10", label: "큰 자갈 (10mm)", mm: 10, sinkTimeSec: 0.4 },
  { id: "5", label: "작은 자갈 (5mm)", mm: 5, sinkTimeSec: 0.9 },
  { id: "1", label: "모래 (1mm)", mm: 1, sinkTimeSec: 3.2 },
  { id: "0.1", label: "진흙 (0.1mm)", mm: 0.1, sinkTimeSec: 18.0 },
];

const FOSSIL_STAGE_LABELS: Record<FossilStage, { title: string; desc: string }> = {
  0: {
    title: "퇴적 관찰 모드",
    desc: "자갈·모래·진흙 알갱이를 물속에 투입해 침강 속도와 지층 순서를 관찰해요.",
  },
  1: {
    title: "1단계: 생물 유해 매몰",
    desc: "바다 생물(암모나이트)이 모래층 위에 가라앉아 퇴적물에 덮이기 시작해요.",
  },
  2: {
    title: "2단계: 퇴적·압축·화석화",
    desc: "위에 진흙층이 두껍게 쌓여 눌리면서 지층이 단단해지고 껍데기가 화석으로 굳어요.",
  },
  3: {
    title: "3단계: 지층 융기·침식·발견",
    desc: "지층이 물 위로 솟아오르고 위쪽이 깎이면서 지층 속 화석이 드러나요!",
  },
};

export default function Grade5StrataModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [selectedGrain, setSelectedGrain] = useState<GrainSelection>("all");
  const [isPouring, setIsPouring] = useState<boolean>(false);
  const [pourNonce, setPourNonce] = useState<number>(0);
  const [fossilStage, setFossilStage] = useState<FossilStage>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<StrataTelemetry>({
    elapsedSec: 0,
    settledGravel10: false,
    settledGravel5: false,
    settledSand1: false,
    settledMud01: false,
  });
  const [notice, setNotice] = useState<string>(
    "퇴적물을 선택한 뒤 [수조에 투입 ▶]을 눌러 알갱이 크기별 침강 속도와 지층이 쌓이는 순서를 확인해 보세요."
  );

  const handleTelemetry = useCallback((t: StrataTelemetry) => {
    setTelemetry(t);
  }, []);

  const handlePour = () => {
    setFossilStage(0);
    setPourNonce((n) => n + 1);
    setIsPouring(true);
    setNotice(
      "퇴적물을 수조에 투입했습니다! 큰 자갈(10mm)→작은 자갈(5mm)→모래(1mm)→진흙(0.1mm) 순으로 가라앉는 모습을 관찰하세요."
    );
  };

  const handleReset = () => {
    setIsPouring(false);
    setFossilStage(0);
    setPourNonce((n) => n + 1);
    setTelemetry({
      elapsedSec: 0,
      settledGravel10: false,
      settledGravel5: false,
      settledSand1: false,
      settledMud01: false,
    });
    setNotice("수조를 깨끗하게 비우고 새 물을 채웠습니다.");
  };

  const handleSaveMeasurements = () => {
    const nowIso = new Date().toISOString();
    const targets =
      selectedGrain === "all"
        ? [10, 5, 1, 0.1]
        : [Number(selectedGrain)];

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      targets.includes(pt.xValue)
        ? { ...pt, yValue: config.simulateValue(pt.xValue) }
        : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        ...targets.map((mm) => ({
          xValue: mm,
          simulatedY: config.simulateValue(mm),
          recordedAt: nowIso,
          solute: `퇴적물 ${mm}mm (화석단계:${fossilStage})`,
        })),
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setNotice(
      selectedGrain === "all"
        ? "4종류 퇴적물(0.1/1/5/10mm)의 침강 시간을 모둠 기록표와 교사 대시보드에 저장했어요!"
        : `${selectedGrain}mm 퇴적물의 침강 시간(${config.simulateValue(Number(selectedGrain))}초)을 기록표에 저장했어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Mountain className="h-3.5 w-3.5" />
            [6과01] 지층과 화석 전용 3D 퇴적 수조·화석 생성 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            입자 크기별 침강 속도, 지층 형성 및 암모나이트 화석 생성 과정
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
            <StrataFossil3DCanvas
              selectedGrain={selectedGrain}
              pourNonce={pourNonce}
              isPouring={isPouring}
              fossilStage={fossilStage}
              resetViewNonce={resetViewNonce}
              onTelemetry={handleTelemetry}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                경과 시간: {telemetry.elapsedSec.toFixed(1)} 초
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-200">
                {FOSSIL_STAGE_LABELS[fossilStage].title}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {notice}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 조작변인: 투입할 퇴적물 알갱이 선택
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {GRAIN_SPECS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGrain(g.id)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold transition ${
                    g.id === "all" ? "col-span-2" : ""
                  } ${
                    selectedGrain === g.id
                      ? "border-emerald-400 bg-emerald-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePour}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Play className="h-4 w-4" />
              수조에 투입
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              수조 비우기
            </button>
          </div>

          {/* Real-time Settling Status */}
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-200">
              <Layers className="h-3.5 w-3.5 text-amber-400" />
              입자 크기별 침강 순서 (30cm 수조 기준)
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="rounded-lg bg-slate-800/80 px-2.5 py-1.5">
                큰 자갈(10mm):{" "}
                <strong className="text-emerald-300">
                  {telemetry.settledGravel10 ? "바닥 침강 (0.4초)" : "0.4초"}
                </strong>
              </div>
              <div className="rounded-lg bg-slate-800/80 px-2.5 py-1.5">
                작은 자갈(5mm):{" "}
                <strong className="text-emerald-300">
                  {telemetry.settledGravel5 ? "바닥 침강 (0.9초)" : "0.9초"}
                </strong>
              </div>
              <div className="rounded-lg bg-slate-800/80 px-2.5 py-1.5">
                모래(1mm):{" "}
                <strong className="text-amber-300">
                  {telemetry.settledSand1 ? "침강 완료 (3.2초)" : "3.2초"}
                </strong>
              </div>
              <div className="rounded-lg bg-slate-800/80 px-2.5 py-1.5">
                진흙(0.1mm):{" "}
                <strong className="text-orange-300">
                  {telemetry.settledMud01 ? "최상층 퇴적 (18초)" : "18.0초"}
                </strong>
              </div>
            </div>
          </div>

          {/* Fossil Formation Interactive Stage Selector */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              2. 지층 속 화석 생성 과정 3단계 관찰
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as FossilStage[]).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => {
                    setFossilStage(stage);
                    setNotice(FOSSIL_STAGE_LABELS[stage].desc);
                  }}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold transition ${
                    fossilStage === stage
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {stage === 1
                    ? "① 생물 매몰"
                    : stage === 2
                      ? "② 압축·화석화"
                      : "③ 융기·발견"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveMeasurements}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
          >
            <Save className="h-4 w-4" />
            퇴적물 침강 시간 기록표에 저장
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
