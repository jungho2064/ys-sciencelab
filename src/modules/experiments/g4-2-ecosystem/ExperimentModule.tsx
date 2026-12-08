"use client";

import { useState } from "react";
import { Droplets, Leaf, RotateCcw, Save, Sun, Thermometer } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  TerrariumPond3DCanvas,
  type WaterSupplyMode,
} from "./TerrariumPond3DCanvas";

export default function Grade4EcosystemModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [sunlightHours, setSunlightHours] = useState<number>(4);
  const [waterSupply, setWaterSupply] = useState<WaterSupplyMode>("normal");
  const [tempC, setTempC] = useState<number>(22);
  const [herbivoreLevel, setHerbivoreLevel] = useState<number>(2);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "빛(0~8시간), 물, 온도, 1차 소비자 개체 수를 조절해 테라리움·연못 생태계의 생산자·소비자·분해자 평형 변화를 관찰하세요!"
  );

  const baseFromLight = config.simulateValue(sunlightHours);
  const waterPenalty = waterSupply === "dry" ? -3 : 0;
  const tempPenalty = tempC < 12 || tempC > 32 ? -2 : 0;
  const overgrazePenalty = herbivoreLevel === 3 && sunlightHours <= 2 ? -1 : 0;
  const producerScore = Math.min(
    10,
    Math.max(1, baseFromLight + waterPenalty + tempPenalty + overgrazePenalty)
  );

  const balanceLabel =
    producerScore >= 7 && waterSupply !== "dry"
      ? "안정적 생태 평형 (생산자·소비자·분해자 조화)"
      : producerScore >= 4
        ? "약한 생태계 (일부 생물 생장 저하)"
        : "생태계 불균형 위기 (생산자 감소 → 먹이사슬 붕괴)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === sunlightHours ? { ...pt, yValue: producerScore } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: sunlightHours,
          simulatedY: producerScore,
          recordedAt: nowIso,
          solute: `물:${waterSupply}, 온도:${tempC}°C, 소비자:${herbivoreLevel}단계`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `햇빛 ${sunlightHours}시간 조건의 생태 평형 지수(${producerScore}점)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Leaf className="h-3.5 w-3.5" />
            [4과14] 생물과 환경 전용 3D 테라리움·연못 생태계 디오라마
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            빛·물·온도와 먹이사슬 개체 수에 따른 생산자·소비자·분해자 평형 실험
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
            <TerrariumPond3DCanvas
              sunlightHours={sunlightHours}
              waterSupply={waterSupply}
              tempC={tempC}
              herbivoreLevel={herbivoreLevel}
              producerScore={producerScore}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                햇빛: {sunlightHours}시간/일
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                생태 평형 지수: {producerScore} / 10점
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Sunlight Hours */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                1. 조작변인: 하루 햇빛 시간 (비생물 요소)
              </span>
              <span className="telemetry-num text-amber-200">
                {sunlightHours} 시간
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[0, 2, 4, 8].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setSunlightHours(h)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    sunlightHours === h
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {h}시간
                </button>
              ))}
            </div>
          </div>

          {/* Water Supply */}
          <div>
            <p className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-300">
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              2. 연못·토양 수분 공급
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "dry", label: "가뭄 (부족)" },
                  { id: "normal", label: "적당 (기준)" },
                  { id: "abundant", label: "풍부" },
                ] as const
              ).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWaterSupply(w.id)}
                  className={`rounded-xl border py-1.5 text-xs font-extrabold ${
                    waterSupply === w.id
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Temperature & Herbivore Count */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                  온도
                </span>
                <span className="telemetry-num text-orange-200">{tempC}°C</span>
              </div>
              <input
                type="range"
                min={5}
                max={35}
                step={5}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="mt-2 w-full accent-orange-400"
              />
            </div>

            <div>
              <p className="text-xs font-extrabold text-slate-300">
                1차 소비자(물고기) 수
              </p>
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setHerbivoreLevel(lvl)}
                    className={`rounded-lg border py-1 text-xs font-extrabold ${
                      herbivoreLevel === lvl
                        ? "border-emerald-400 bg-emerald-500/25 text-white"
                        : "border-white/10 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {lvl === 1 ? "적음" : lvl === 2 ? "적정" : "과다"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-emerald-300">{balanceLabel}</p>
            <p className="mt-1 text-[11px] leading-relaxed">
              • 생산자(풀·나무) → 1차 소비자(물고기) → 2차 소비자(개구리) →
              분해자(버섯)가 비생물 요소(빛·물·온도)와 서로 영향을 주고받아요.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            햇빛 {sunlightHours}시간 생태 평형({producerScore}점) 기록표에 저장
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
