"use client";

import { useCallback, useState } from "react";
import { Flame, Pause, Play, RotateCcw, Save, Thermometer } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  HeatConductionConvection3DCanvas,
  type HeatTelemetry,
} from "./HeatConductionConvection3DCanvas";

const INITIAL_HEAT: HeatTelemetry = {
  elapsedSec: 0,
  copperProgress: 0,
  ironProgress: 0,
  glassProgress: 0,
  copperDoneSec: null,
  ironDoneSec: null,
  glassDoneSec: null,
};

export default function Grade5HeatModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [heatPower, setHeatPower] = useState<number>(2);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<HeatTelemetry>(INITIAL_HEAT);
  const [feedback, setFeedback] = useState<string>(
    "[가열 시작 ▶]을 누르면 왼쪽 구리·철·유리 막대의 시온 스티커 변색 및 촛농 낙하 순서와, 오른쪽 물수조의 대류 순환을 동시에 관찰할 수 있어요!"
  );

  const handleTelemetry = useCallback((t: HeatTelemetry) => {
    setTelemetry(t);
  }, []);

  const handleReset = () => {
    setIsHeating(false);
    setTelemetry(INITIAL_HEAT);
    setResetNonce((n) => n + 1);
    setFeedback("세 막대의 시온 스티커와 촛농을 처음 상태로 되돌렸습니다.");
  };

  const handleSaveAllRods = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) => ({
      ...pt,
      yValue: config.simulateValue(pt.xValue),
    }));

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        { xValue: 1, simulatedY: 18, recordedAt: nowIso, solute: "구리 막대" },
        { xValue: 2, simulatedY: 45, recordedAt: nowIso, solute: "철 막대" },
        { xValue: 3, simulatedY: 95, recordedAt: nowIso, solute: "유리 막대" },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      "구리(18초) · 철(45초) · 유리(95초) 막대의 열전도 시간이 모둠 기록표와 교사 대시보드에 저장됐어요!"
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1 text-xs font-extrabold text-orange-200">
            <Thermometer className="h-3.5 w-3.5" />
            [6과07] 열과 우리 생활 전용 3D 고체 열전도·액체 대류 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            구리·철·유리 막대 시온 스티커·촛농 열전도 및 물수조 잉크 대류 흐름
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
            <HeatConductionConvection3DCanvas
              isHeating={isHeating}
              heatPower={heatPower}
              resetNonce={resetNonce}
              resetViewNonce={resetViewNonce}
              onTelemetry={handleTelemetry}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-orange-300">
                가열 시간: {telemetry.elapsedSec.toFixed(1)} 초
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                오른쪽 수조: 빨간 물 상승 ↑ · 파란 물 하강 ↓
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-400/25 bg-orange-950/30 px-4 py-3 text-sm font-bold text-orange-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsHeating((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                isHeating
                  ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                  : "bg-orange-500 text-slate-950 hover:bg-orange-400"
              }`}
            >
              {isHeating ? (
                <>
                  <Pause className="h-4 w-4" /> 가열 일시정지
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> 가열 시작
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              초기화
            </button>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              관찰 배속 선택
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHeatPower(1)}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  heatPower === 1
                    ? "border-orange-400 bg-orange-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-400"
                }`}
              >
                1배속 (실제 시간)
              </button>
              <button
                type="button"
                onClick={() => setHeatPower(2)}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  heatPower === 2
                    ? "border-orange-400 bg-orange-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-400"
                }`}
              >
                3배속 (빠른 비교)
              </button>
            </div>
          </div>

          {/* Per-Material Real-Time Conduction Progress Bars */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-slate-900/90 p-3.5 text-xs">
            <div className="font-extrabold text-white">
              물질별 열전도 진행률 (시온 스티커 변색 · 끝 촛농 낙하)
            </div>
            {[
              {
                name: "1번 구리 막대 (가장 빠름)",
                pct: Math.round(telemetry.copperProgress * 100),
                done: telemetry.copperDoneSec,
                bar: "bg-orange-400",
              },
              {
                name: "2번 철 막대 (보통)",
                pct: Math.round(telemetry.ironProgress * 100),
                done: telemetry.ironDoneSec,
                bar: "bg-slate-400",
              },
              {
                name: "3번 유리 막대 (가장 느림)",
                pct: Math.round(telemetry.glassProgress * 100),
                done: telemetry.glassDoneSec,
                bar: "bg-sky-400",
              },
            ].map((row) => (
              <div key={row.name}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-200">{row.name}</span>
                  <span className="telemetry-num font-extrabold text-amber-200">
                    {row.done !== null ? `완료 (${row.done}초)` : `${row.pct}%`}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all ${row.bar}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveAllRods}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            구리(18초)·철(45초)·유리(95초) 열전도 시간 기록표에 저장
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
