"use client";

import { useState } from "react";
import { Fan, Flame, Lightbulb, RotateCcw, Save, Sun, Zap } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  EcoEnergyTransfer3DCanvas,
  type ConversionOutputMode,
} from "./EcoEnergyTransfer3DCanvas";

const LOAD_EFFICIENCY: Record<
  ConversionOutputMode,
  { label: string; eff: number; desc: string }
> = {
  kinetic: {
    label: "운동 에너지 (선풍기)",
    eff: 0.8,
    desc: "전기의 80%가 회전 운동, 20%가 열·소리 손실",
  },
  light: {
    label: "빛 에너지 (LED 전등)",
    eff: 0.6,
    desc: "전기의 60%가 빛, 40%가 발열 손실",
  },
  thermal: {
    label: "열 에너지 (전열기)",
    eff: 0.9,
    desc: "전기의 90%가 열 에너지, 10%가 주변 손실",
  },
};

export default function Grade5EnergyModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [solarLightPct, setSolarLightPct] = useState<number>(75);
  const [outputMode, setOutputMode] = useState<ConversionOutputMode>("kinetic");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "소형 태양전지판에 비추는 빛의 세기(25%~100%)와 연결 장치를 바꿔 전기·운동·빛·열 에너지 전환과 손실을 3D로 비교해 보세요!"
  );

  // Classroom 10cm mini solar kit: 100% sunlight ≈ 2000mW incident -> 15% PV = 300mW electricity
  const incidentMw = solarLightPct * 20;
  const electricMw = Math.round(incidentMw * 0.15);
  const stage1LossMw = incidentMw - electricMw;

  // Stage 2: Mini load converts electricity to useful energy
  const loadSpec = LOAD_EFFICIENCY[outputMode];
  const usefulOutputMw = Math.round(electricMw * loadSpec.eff);
  const stage2LossMw = electricMw - usefulOutputMw;
  const totalLossMw = stage1LossMw + stage2LossMw;
  const overallEffPct = Math.round((usefulOutputMw / incidentMw) * 100);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - solarLightPct) < Math.abs(best.xValue - solarLightPct)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: usefulOutputMw } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: solarLightPct,
          simulatedY: usefulOutputMw,
          recordedAt: nowIso,
          solute: `${loadSpec.label}, 전환:${usefulOutputMw}mW, 효율:${overallEffPct}%`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `빛의 세기 ${nearest.xValue}%에서 소형 태양전지 키트 출력(${usefulOutputMw}mW)이 기록표에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Zap className="h-3.5 w-3.5" />
            [6과08] 자원과 에너지 전용 3D 생태계 피라미드·에너지 전환 장치
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            생태계 에너지 흐름 및 교실 소형 태양전지 키트(빛→전기→운동·빛·열) 전환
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
            <EcoEnergyTransfer3DCanvas
              solarInputW={solarLightPct}
              outputMode={outputMode}
              usefulOutputW={usefulOutputMw}
              lossW={totalLossMw}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                빛의 세기: {solarLightPct}%
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                최종 출력: {usefulOutputMw} mW ({overallEffPct}%)
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                열 손실: {totalLossMw} mW ({100 - overallEffPct}%)
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Solar Input Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                1. 조작변인: 태양전지판에 비추는 빛의 세기
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {solarLightPct}%
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={100}
              step={5}
              value={solarLightPct}
              onChange={(e) => setSolarLightPct(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setSolarLightPct(pct)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold transition ${
                    solarLightPct === pct
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Output Energy Load Selector */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2. 전기 에너지 전환 대상 장치 선택
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setOutputMode("kinetic")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  outputMode === "kinetic"
                    ? "border-emerald-400 bg-emerald-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Fan className="h-4 w-4 text-emerald-300" />
                운동 (80%)
              </button>
              <button
                type="button"
                onClick={() => setOutputMode("light")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  outputMode === "light"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Lightbulb className="h-4 w-4 text-amber-300" />
                빛 (60%)
              </button>
              <button
                type="button"
                onClick={() => setOutputMode("thermal")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  outputMode === "thermal"
                    ? "border-orange-400 bg-orange-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Flame className="h-4 w-4 text-orange-300" />
                열 (90%)
              </button>
            </div>
          </div>

          {/* Stage-by-Stage Efficiency & Loss Breakdown */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <div className="font-extrabold text-white">
              교실 소형 태양전지 키트 전환 분석
            </div>
            <p>
              ① 빛 에너지({incidentMw}mW) → 소형 태양전지 전기:{" "}
              <strong className="telemetry-num text-sky-300">
                {electricMw}mW (15%)
              </strong>{" "}
              <span className="text-rose-300">/ 손실 {stage1LossMw}mW</span>
            </p>
            <p>
              ② 전기({electricMw}mW) → {loadSpec.label}:{" "}
              <strong className="telemetry-num text-emerald-300">
                {usefulOutputMw}mW
              </strong>{" "}
              <span className="text-rose-300">/ 손실 {stage2LossMw}mW</span>
            </p>
            <p className="border-t border-white/10 pt-1.5 text-[11px] text-slate-400">
              • {loadSpec.desc} · 전체 전환 효율{" "}
              <strong className="text-emerald-300">{overallEffPct}%</strong> /
              열 손실{" "}
              <strong className="text-rose-300">{100 - overallEffPct}%</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            빛 세기 {solarLightPct}% 최종 출력({usefulOutputMw}mW) 기록표에 저장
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
