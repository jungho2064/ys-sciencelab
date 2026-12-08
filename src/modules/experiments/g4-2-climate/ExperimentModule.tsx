"use client";

import { useState } from "react";
import { Globe, RotateCcw, Save, Snowflake, Thermometer, Waves } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { ClimateGreenhouse3DCanvas } from "./ClimateGreenhouse3DCanvas";

export default function Grade4ClimateModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [co2Ppm, setCo2Ppm] = useState<number>(420);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "대기 중 이산화탄소(CO₂) 농도를 산업화 이전(280ppm)부터 미래(700ppm)까지 조절하며 빨간 적외선 재방출, 빙하 감소, 해수면 상승을 관찰하세요!"
  );

  const co2Norm = Math.min(1, Math.max(0, (co2Ppm - 280) / 420));
  const avgTempC = config.simulateValue(co2Ppm);
  const glacierPct = Math.round(100 - co2Norm * 68);
  const seaLevelRiseCm = Math.round(co2Norm * 95);
  const scenarioLabel =
    co2Ppm <= 320
      ? "산업화 이전 (안정적 온실효과)"
      : co2Ppm <= 460
        ? "현재 수준 (기후 변화 가속 구간)"
        : co2Ppm <= 600
          ? "고배출 경고 (극지 빙하 급감)"
          : "위험 단계 (극심한 지구 온난화·해안 침수)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - co2Ppm) < Math.abs(best.xValue - co2Ppm) ? pt : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: avgTempC } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: co2Ppm,
          simulatedY: avgTempC,
          recordedAt: nowIso,
          solute: `빙하 ${glacierPct}%, 해수면 +${seaLevelRiseCm}cm`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `CO₂ ${nearest.xValue}ppm의 지구 평균 온도(${avgTempC}°C)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1 text-xs font-extrabold text-orange-200">
            <Globe className="h-3.5 w-3.5" />
            [4과16] 기후 변화와 우리 생활 전용 3D 지구 대기 온실효과 모형
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            이산화탄소(CO₂) 농도에 따른 온실효과, 빙하 면적, 해수면, 지면 온도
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
            <ClimateGreenhouse3DCanvas
              co2Ppm={co2Ppm}
              glacierPct={glacierPct}
              seaLevelRiseCm={seaLevelRiseCm}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-orange-300">
                평균 기온: {avgTempC}°C
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                빙하 면적: {glacierPct}%
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                해수면 상승: +{seaLevelRiseCm} cm
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-400/25 bg-orange-950/30 px-4 py-3 text-sm font-bold text-orange-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">
                조작변인: 대기 중 이산화탄소(CO₂) 농도
              </span>
              <span className="telemetry-num rounded-md bg-orange-500/20 px-2 py-0.5 text-orange-200">
                {co2Ppm} ppm
              </span>
            </div>
            <input
              type="range"
              min={280}
              max={700}
              step={20}
              value={co2Ppm}
              onChange={(e) => setCo2Ppm(Number(e.target.value))}
              className="mt-2 w-full accent-orange-400"
            />
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[
                { ppm: 280, lbl: "280(과거)" },
                { ppm: 420, lbl: "420(현재)" },
                { ppm: 560, lbl: "560(경고)" },
                { ppm: 700, lbl: "700(위험)" },
              ].map((p) => (
                <button
                  key={p.ppm}
                  type="button"
                  onClick={() => setCo2Ppm(p.ppm)}
                  className={`rounded-lg border py-1.5 text-[11px] font-extrabold ${
                    co2Ppm === p.ppm
                      ? "border-orange-400 bg-orange-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {p.lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                <Thermometer className="h-3 w-3 text-orange-400" />
                지면 온도
              </div>
              <div className="telemetry-num mt-1 text-base font-black text-orange-300">
                {avgTempC}°C
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                <Snowflake className="h-3 w-3 text-sky-300" />
                빙하 면적
              </div>
              <div className="telemetry-num mt-1 text-base font-black text-sky-300">
                {glacierPct}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                <Waves className="h-3 w-3 text-rose-400" />
                해수면
              </div>
              <div className="telemetry-num mt-1 text-base font-black text-rose-300">
                +{seaLevelRiseCm}cm
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-amber-200">{scenarioLabel}</p>
            <p className="mt-1 text-[11px] leading-relaxed">
              노란 태양광은 대기를 통과해 지표를 데우고, CO₂가 많아질수록 빨간
              적외선 열이 우주로 빠져나가지 못하고 대기층에서 지표로 다시
              반사됩니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            CO₂ {co2Ppm}ppm 평균 기온({avgTempC}°C) 기록표에 저장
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
