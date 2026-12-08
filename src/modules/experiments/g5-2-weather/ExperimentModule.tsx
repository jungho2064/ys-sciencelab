"use client";

import { useState } from "react";
import { CloudFog, Droplets, Moon, RotateCcw, Save, Sun, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  WeatherBreeze3DCanvas,
  type BreezeTimeMode,
  type PressureMode,
} from "./WeatherBreeze3DCanvas";

function calcCondensationPct(
  tempC: number,
  rhPct: number,
  pressureMode: PressureMode
): number {
  const pressureBonus =
    pressureMode === "low" ? 18 : pressureMode === "high" ? -28 : 0;
  const coolBonus = (25 - tempC) * 1.4;
  return Math.min(
    100,
    Math.max(0, Math.round(rhPct * 0.92 - 12 + pressureBonus + coolBonus))
  );
}

export default function Grade5WeatherModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [airTempC, setAirTempC] = useState<number>(25);
  const [humidityPct, setHumidityPct] = useState<number>(70);
  const [pressureMode, setPressureMode] = useState<PressureMode>("low");
  const [breezeMode, setBreezeMode] = useState<BreezeTimeMode>("day");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "공기의 습도와 기압(고기압·저기압)을 조절해 왼쪽 집기병의 이슬·안개(구름) 응결을 관찰하고, 오른쪽 해안의 낮(해풍)/밤(육풍) 바람 방향을 비교해 보세요!"
  );

  const fogPct = calcCondensationPct(airTempC, humidityPct, pressureMode);
  const fogDensity = Number((fogPct / 100).toFixed(2));
  const baselineCondensationPct = config.simulateValue(humidityPct);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - humidityPct) < Math.abs(best.xValue - humidityPct)
        ? pt
        : best
    );

    const valToSave = fogPct;
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: valToSave } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: humidityPct,
          simulatedY: valToSave,
          recordedAt: nowIso,
          solute: `기온${airTempC}°C, 기압:${pressureMode}, 안개응결:${fogPct}%, ${breezeMode === "day" ? "해풍" : "육풍"}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `습도 ${nearest.xValue}%에서의 안개·구름 응결 정도(${valToSave}%)가 기록표와 교사 대시보드에 저장됐어요! (기준 저기압 모델: ${baselineCondensationPct}%)`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Wind className="h-3.5 w-3.5" />
            [6과06] 날씨와 우리 생활 전용 3D 이슬·안개 응결·해륙풍 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            습도·기압에 따른 이슬·안개(구름) 생성 및 낮·밤 해륙풍 관찰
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
            <WeatherBreeze3DCanvas
              airTempC={airTempC}
              humidityPct={humidityPct}
              pressureMode={pressureMode}
              breezeMode={breezeMode}
              fogDensity={fogDensity}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                습도: {humidityPct}%
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-slate-200">
                안개·구름 응결: {fogPct}%
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                {breezeMode === "day"
                  ? "낮: 해풍 (바다 → 육지)"
                  : "밤: 육풍 (육지 → 바다)"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Humidity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Droplets className="h-3.5 w-3.5 text-sky-400" />
                1. 조작변인: 상대 습도
              </span>
              <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                {humidityPct}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={humidityPct}
              onChange={(e) => setHumidityPct(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-400"
            />
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[30, 50, 70, 90].map((rh) => (
                <button
                  key={rh}
                  type="button"
                  onClick={() => setHumidityPct(rh)}
                  className={`rounded-lg border py-1 text-xs font-extrabold ${
                    humidityPct === rh
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {rh}%
                </button>
              ))}
            </div>
          </div>

          {/* Air Temperature */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">2. 공기 기온 (통제 기준: 25°C)</span>
              <span className="telemetry-num text-amber-200">{airTempC}°C</span>
            </div>
            <input
              type="range"
              min={15}
              max={35}
              step={5}
              value={airTempC}
              onChange={(e) => setAirTempC(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>

          {/* Atmospheric Pressure Weather Mode */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <CloudFog className="h-3.5 w-3.5 text-slate-300" />
              3. 기압 조건 선택 (고기압 맑음 vs 저기압 흐림·구름)
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "high", label: "고기압 (맑음)" },
                  { id: "normal", label: "보통 기압" },
                  { id: "low", label: "저기압 (흐림·구름)" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPressureMode(p.id)}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold transition ${
                    pressureMode === p.id
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Day / Night Sea-Land Breeze Toggle */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              4. 해안 낮·밤 전환 (해륙풍 화살표 방향 비교)
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBreezeMode("day")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                  breezeMode === "day"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                낮 (해풍: 바다→육지)
              </button>
              <button
                type="button"
                onClick={() => setBreezeMode("night")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                  breezeMode === "night"
                    ? "border-indigo-400 bg-indigo-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Moon className="h-3.5 w-3.5 text-indigo-300" />
                밤 (육풍: 육지→바다)
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 현재 기온 / 습도:{" "}
              <strong className="telemetry-num text-white">
                {airTempC}°C
              </strong>{" "}
              /{" "}
              <strong className="telemetry-num text-sky-300">
                {humidityPct}%
              </strong>
            </p>
            <p className="mt-1">
              • 이슬·안개(구름) 관찰 결과:{" "}
              <strong className="text-emerald-300">
                {fogPct >= 70
                  ? "짙은 안개·구름 및 물방울(이슬)이 뚜렷하게 생김!"
                  : fogPct >= 30
                    ? "옅은 안개와 작은 물방울이 맺히기 시작함"
                    : "맑음 (공기가 건조하거나 고기압이라 응결이 적음)"}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            습도 {humidityPct}% 안개 응결({fogPct}%) 기록표에 저장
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
