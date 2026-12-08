"use client";

import { useState } from "react";
import { Flame, RotateCcw, Save, Snowflake, Thermometer } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  WaterState3DCanvas,
  type ThermalProcessMode,
} from "./WaterState3DCanvas";

export default function Grade4WaterStateModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [mode, setMode] = useState<ThermalProcessMode>("heating");
  const [elapsedMin, setElapsedMin] = useState<number>(4);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "안전 가열장치(녹음·끓음) 또는 얼음·소금 냉각 수조(얼음·응결)를 선택하고 경과 시간을 조절하며 온도·부피·상태 변화를 관찰해 보세요!"
  );

  // Classroom heating curve: 0min=-2°C(얼음) -> 2min=0°C(얼음 녹음) -> 4min=32°C -> 6min=68°C -> 8min=99°C -> 10min=100°C(끓음)
  // Classroom cooling curve (room temp water in ice-salt bath): 0min=24°C -> 2min=12°C -> 4min=3°C -> 6min=0°C(얼기 시작) -> 8min=-2°C -> 10min=-4°C(얼음 108mL)
  const tempC =
    mode === "heating"
      ? config.simulateValue(elapsedMin)
      : elapsedMin <= 0
        ? 24
        : elapsedMin <= 2
          ? 12
          : elapsedMin <= 4
            ? 3
            : elapsedMin <= 6
              ? 0
              : elapsedMin <= 8
                ? -2
                : -4;

  const volumeMl =
    tempC < 0
      ? 108
      : tempC === 0
        ? 104
        : tempC >= 100
          ? 90
          : tempC >= 98
            ? 95
            : 100;

  const phaseInfo =
    tempC < 0
      ? {
          state: "고체 (얼음)",
          process:
            mode === "cooling"
              ? "물이 얼어 얼음이 됨 (부피가 약 8% 늘어남!)"
              : "가열 시작 전 얼음 (부피가 물보다 큼)",
        }
      : tempC === 0
        ? {
            state: "고체 + 액체 (얼음과 물)",
            process:
              mode === "heating"
                ? "얼음이 녹아 물이 되는 중 (0°C 유지)"
                : "물이 얼어 얼음이 되는 중 (0°C 유지)",
          }
        : tempC < 98
          ? {
              state: "액체 (물)",
              process:
                tempC <= 12
                  ? "응결 (차가운 비커 바깥에 물방울이 맺힘)"
                  : mode === "heating"
                    ? "물이 따뜻해지며 표면에서 조금씩 증발함"
                    : "얼음·소금 수조에서 물이 차가워지는 중",
            }
          : {
              state: "액체 + 기체 (끓는 물·수증기)",
              process: "물이 끓어 수증기로 변함 (증발로 비커 속 물이 줄어듦)",
            };

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === elapsedMin ? { ...pt, yValue: tempC } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: elapsedMin,
          simulatedY: tempC,
          recordedAt: nowIso,
          solute: `${mode === "heating" ? "가열" : "냉각"} · ${phaseInfo.state} · 부피 ${volumeMl}mL`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${elapsedMin}분 측정 온도(${tempC}°C, ${phaseInfo.state})가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Thermometer className="h-3.5 w-3.5" />
            [4과10] 물의 상태 변화 전용 3D 가열·냉각 비커·온도계 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            얼음이 녹고 물이 얼며 끓고 응결하는 상태 변화와 온도·부피 관찰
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
            <WaterState3DCanvas
              mode={mode}
              tempC={tempC}
              volumeMl={volumeMl}
              phaseLabel={phaseInfo.state}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-orange-300">
                온도계: {tempC}°C
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                상태: {phaseInfo.state}
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                비커 속 부피: {volumeMl} mL {tempC < 0 ? "(+8% 늘어남)" : tempC >= 98 ? "(증발로 줄어듦)" : ""}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Heating vs Cooling Apparatus Toggle */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 3D 실험 장치 선택 (가열 vs 냉각)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("heating")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                  mode === "heating"
                    ? "border-orange-400 bg-orange-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-orange-300" />
                안전 가열장치 가열
              </button>
              <button
                type="button"
                onClick={() => setMode("cooling")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                  mode === "cooling"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                얼음·소금 냉각 수조
              </button>
            </div>
          </div>

          {/* Elapsed Time Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">
                2. 조작변인: {mode === "heating" ? "가열" : "냉각"} 경과 시간
              </span>
              <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                {elapsedMin} 분
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={2}
              value={elapsedMin}
              onChange={(e) => setElapsedMin(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
            <div className="mt-2 grid grid-cols-6 gap-1">
              {[0, 2, 4, 6, 8, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setElapsedMin(m)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    elapsedMin === m
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {m}분
                </button>
              ))}
            </div>
          </div>

          {/* Live State & Volume Readout Card */}
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 현재 물질 상태:{" "}
              <strong className="text-white">{phaseInfo.state}</strong>
            </p>
            <p>
              • 일어나는 상태 변화:{" "}
              <strong className="text-amber-200">{phaseInfo.process}</strong>
            </p>
            <p>
              • 부피 비교 (노란 눈금 100mL 기준):{" "}
              <strong className="telemetry-num text-emerald-300">
                {volumeMl} mL
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {elapsedMin}분 측정 온도({tempC}°C) 기록표에 저장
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
