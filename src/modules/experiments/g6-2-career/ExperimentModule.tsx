"use client";

import { useState } from "react";
import {
  BatteryCharging,
  Flame,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { EcoEnergyHouse3DCanvas } from "./EcoEnergyHouse3DCanvas";

export default function Grade6CareerEcoHouseModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [solarAngleDeg, setSolarAngleDeg] = useState<number>(60);
  const [windSpeedMs, setWindSpeedMs] = useState<number>(6);
  const [hydrogenLevel, setHydrogenLevel] = useState<number>(2);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "미래 친환경 에너지 엔지니어가 되어 태양광·풍력·수소 발전 변인을 조합해 에너지 자립률 100% 스마트 과학실을 설계해 보세요!"
  );

  const solarKw = Number(
    (5.0 * Math.sin((solarAngleDeg * Math.PI) / 180)).toFixed(1)
  );
  const windKw = Number((windSpeedMs * 0.3).toFixed(1));
  const hydrogenKw = Number((hydrogenLevel * 1.0).toFixed(1));
  const totalKw = Number((solarKw + windKw + hydrogenKw).toFixed(1));
  const selfSufficiencyPct = Math.round((totalKw / 10.0) * 100);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - solarAngleDeg) < Math.abs(best.xValue - solarAngleDeg)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: totalKw } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: solarAngleDeg,
          simulatedY: totalKw,
          recordedAt: nowIso,
          solute: `태양${solarKw}+풍력${windKw}+수소${hydrogenKw}kW (자립${selfSufficiencyPct}%)`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `태양광 각도 ${nearest.xValue}° 설계의 총 신재생 발전량(${totalKw} kW, 자립률 ${selfSufficiencyPct}%)을 기록표에 저장했어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" />
            [6과16] 과학과 나의 진로 전용 3D 친환경 스마트 에너지 하우스
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            태양광·풍력·수소 연료전지 발전 효율 최적화 설계 시뮬레이션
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
            <EcoEnergyHouse3DCanvas
              solarAngleDeg={solarAngleDeg}
              windSpeedMs={windSpeedMs}
              hydrogenLevel={hydrogenLevel}
              selfSufficiencyPct={selfSufficiencyPct}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                총 발전량: {totalKw.toFixed(1)} kW
              </span>
              <span
                className={`telemetry-num rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  selfSufficiencyPct >= 100
                    ? "bg-emerald-500/90 text-slate-950"
                    : "bg-amber-500/90 text-slate-950"
                }`}
              >
                에너지 자립률: {selfSufficiencyPct}%
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Solar Angle Control */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                1. 조작변인: 지붕 태양광 패널 각도
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {solarAngleDeg}° ({solarKw} kW)
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={90}
              step={15}
              value={solarAngleDeg}
              onChange={(e) => setSolarAngleDeg(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[15, 30, 60, 90].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setSolarAngleDeg(deg)}
                  className={`rounded-lg border py-1 text-xs font-extrabold transition ${
                    solarAngleDeg === deg
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          {/* Wind Turbine Speed */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Wind className="h-3.5 w-3.5 text-sky-400" />
                2. 풍력 발전기 풍속 조절
              </span>
              <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                {windSpeedMs} m/s ({windKw} kW)
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              step={2}
              value={windSpeedMs}
              onChange={(e) => setWindSpeedMs(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
          </div>

          {/* Hydrogen Fuel Cell Output */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Flame className="h-3.5 w-3.5 text-emerald-400" />
                3. 수소 연료전지 발전 단계
              </span>
              <span className="telemetry-num rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                {hydrogenLevel}단계 ({hydrogenKw} kW)
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setHydrogenLevel(lvl)}
                  className={`rounded-xl border py-1.5 text-xs font-extrabold transition ${
                    hydrogenLevel === lvl
                      ? "border-emerald-400 bg-emerald-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {lvl === 0 ? "정지" : `${lvl}단계`}
                </button>
              ))}
            </div>
          </div>

          {/* Energy Breakdown Card */}
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="flex items-center justify-between font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <BatteryCharging className="h-4 w-4 text-emerald-400" />
                스마트 에너지 하우스 자립률 (목표 10.0 kW)
              </span>
              <span className="telemetry-num text-emerald-300">
                {totalKw} / 10.0 kW
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all ${
                  selfSufficiencyPct >= 100 ? "bg-emerald-400" : "bg-amber-400"
                }`}
                style={{ width: `${Math.min(100, selfSufficiencyPct)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              관련 과학 진로: 신재생 에너지 공학자 · 스마트 그리드 연구원 · 수소
              연료전지 과학자
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            태양광 {solarAngleDeg}° 총 발전량({totalKw} kW) 기록표에 저장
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
