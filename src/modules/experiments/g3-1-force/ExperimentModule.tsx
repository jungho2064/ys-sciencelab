"use client";

import { useState } from "react";
import { RotateCcw, Save, Scale } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { ForceBalance3DCanvas } from "./ForceBalance3DCanvas";

export default function Grade3ForceBalanceModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [springWeights, setSpringWeights] = useState<number>(2);
  const [leftWeight, setLeftWeight] = useState<number>(2);
  const [leftDist, setLeftDist] = useState<number>(3);
  const [rightWeight, setRightWeight] = useState<number>(3);
  const [rightDist, setRightDist] = useState<number>(2);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "왼쪽 용수철 저울의 추 개수(1~5개)를 늘려 늘어난 길이를 재고, 오른쪽 시소(양팔저울)의 무게와 받침점 거리로 수평을 맞춰 보세요!"
  );

  const stretchedCm = config.simulateValue(springWeights);
  const leftMoment = leftWeight * leftDist;
  const rightMoment = rightWeight * rightDist;
  const balanceText =
    leftMoment === rightMoment
      ? "완벽한 수평 균형! (왼쪽 = 오른쪽)"
      : leftMoment > rightMoment
        ? "왼쪽으로 기울어짐 (왼쪽이 더 무거움)"
        : "오른쪽으로 기울어짐 (오른쪽이 더 무거움)";

  const handleSaveToRecord = () => {
    if (springWeights <= 0) {
      setFeedback("기록표에 저장하려면 용수철에 추를 1개 이상 매달아 주세요!");
      return;
    }
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === springWeights ? { ...pt, yValue: stretchedCm } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: springWeights,
          simulatedY: stretchedCm,
          recordedAt: nowIso,
          solute: `시소 좌(${leftWeight}×${leftDist}) vs 우(${rightWeight}×${rightDist})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `추 ${springWeights}개(${springWeights * 20}g)의 용수철 늘어난 길이(${stretchedCm}cm)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Scale className="h-3.5 w-3.5" />
            [4과01] 힘과 우리 생활 전용 3D 용수철 저울·수평 잡기 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            용수철 저울 늘어난 길이 측정 및 양팔저울·시소 수평 균형 맞추기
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
            <ForceBalance3DCanvas
              springWeights={springWeights}
              leftWeight={leftWeight}
              leftDist={leftDist}
              rightWeight={rightWeight}
              rightDist={rightDist}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                용수철 추: {springWeights}개 ({springWeights * 20}g) → {stretchedCm}cm
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  leftMoment === rightMoment
                    ? "bg-emerald-500/90 text-slate-950"
                    : "bg-slate-950/85 text-sky-200"
                }`}
              >
                {balanceText}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Spring Scale Weights */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">
                1. 조작변인: 왼쪽 용수철 저울 추 개수 (20g씩)
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {springWeights}개 ({stretchedCm} cm)
              </span>
            </div>
            <div className="mt-2 grid grid-cols-6 gap-1">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSpringWeights(n)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    springWeights === n
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {n}개
                </button>
              ))}
            </div>
          </div>

          {/* Seesaw / Beam Balance Controls */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-slate-900/85 p-3">
            <div className="text-xs font-extrabold text-white">
              2. 오른쪽 수평 잡기 (양팔저울 · 시소)
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="font-bold text-sky-300">
                  파랑 추(왼쪽): {leftWeight}개 · {leftDist}칸
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={leftWeight}
                  onChange={(e) => setLeftWeight(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={leftDist}
                  onChange={(e) => setLeftDist(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-rose-300">
                  분홍 추(오른쪽): {rightWeight}개 · {rightDist}칸
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={rightWeight}
                  onChange={(e) => setRightWeight(Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={rightDist}
                  onChange={(e) => setRightDist(Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-bold">
              <span className="text-sky-200">
                왼쪽: 추 {leftWeight}개 · {leftDist}칸
              </span>
              <span
                className={
                  leftMoment === rightMoment
                    ? "text-emerald-300"
                    : "text-amber-300"
                }
              >
                {leftMoment === rightMoment ? "수평 일치!" : "기울어짐"}
              </span>
              <span className="text-rose-200">
                오른쪽: 추 {rightWeight}개 · {rightDist}칸
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            추 {springWeights}개 늘어난 길이({stretchedCm}cm) 기록표에 저장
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
