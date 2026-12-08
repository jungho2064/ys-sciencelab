"use client";

import { useCallback, useState } from "react";
import { Droplets, Flame, Play, RotateCcw, Save, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  Combustion3DCanvas,
  type CombustionTelemetry,
  type OxygenSupplyMode,
} from "./Combustion3DCanvas";

const INITIAL_COMBUSTION: CombustionTelemetry = {
  elapsedSec: 0,
  oxygenPct: 21.0,
  flameRatio: 1.0,
  limewaterCloudiness: 0,
  condensationPct: 0,
  extinguished: false,
};

export default function Grade6CombustionModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [jarVolumeMl, setJarVolumeMl] = useState<number>(500);
  const [oxygenMode, setOxygenMode] = useState<OxygenSupplyMode>("sealed");
  const [isBurning, setIsBurning] = useState<boolean>(false);
  const [burnNonce, setBurnNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [telemetry, setTelemetry] =
    useState<CombustionTelemetry>(INITIAL_COMBUSTION);
  const [feedback, setFeedback] = useState<string>(
    "집기병 크기와 산소 공급 조건을 선택한 뒤 [집기병 덮고 측정 시작]을 눌러 촛불 연소 시간, 물방울 응결, 석회수 변화를 관찰하세요."
  );

  const handleTelemetry = useCallback((next: CombustionTelemetry) => {
    setTelemetry(next);
    if (next.extinguished) {
      setIsBurning(false);
      setFeedback(
        `촛불이 ${next.elapsedSec}초 만에 꺼졌습니다! 집기병 안쪽의 물방울 응결(물)과 뿌옇게 흐려진 바닥 석회수(이산화탄소)를 확인해 보세요.`
      );
    }
  }, []);

  const handleStartBurn = () => {
    setTelemetry({
      ...INITIAL_COMBUSTION,
      oxygenPct: oxygenMode === "oxygen-injected" ? 40.0 : 21.0,
    });
    setBurnNonce((n) => n + 1);
    setIsBurning(true);
    setFeedback(
      oxygenMode === "open-top"
        ? "위쪽 뚜껑이 열려 있어 공기가 계속 들어오므로 촛불이 꺼지지 않고 계속 탑니다!"
        : `${jarVolumeMl}mL 집기병을 덮었습니다. 산소 농도가 줄어들면서 불꽃, 석회수, 물방울이 어떻게 변하는지 지켜보세요.`
    );
  };

  const handleReset = () => {
    setIsBurning(false);
    setTelemetry({
      ...INITIAL_COMBUSTION,
      oxygenPct: oxygenMode === "oxygen-injected" ? 40.0 : 21.0,
    });
    setBurnNonce((n) => n + 1);
    setFeedback("집기병 안의 공기와 석회수를 새것으로 교체했습니다.");
  };

  const handleVolumeChange = (vol: number) => {
    setJarVolumeMl(vol);
    setIsBurning(false);
    setTelemetry(INITIAL_COMBUSTION);
    setBurnNonce((n) => n + 1);
  };

  const handleModeChange = (mode: OxygenSupplyMode) => {
    setOxygenMode(mode);
    setIsBurning(false);
    setTelemetry({
      ...INITIAL_COMBUSTION,
      oxygenPct: mode === "oxygen-injected" ? 40.0 : 21.0,
    });
    setBurnNonce((n) => n + 1);
  };

  const recordSeconds =
    telemetry.extinguished && telemetry.elapsedSec > 0
      ? Math.round(telemetry.elapsedSec)
      : config.simulateValue(jarVolumeMl);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === jarVolumeMl ? { ...pt, yValue: recordSeconds } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: jarVolumeMl,
          simulatedY: recordSeconds,
          recordedAt: nowIso,
          solute: `조건:${oxygenMode}, 석회수흐림:${telemetry.limewaterCloudiness}%`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${jarVolumeMl}mL 집기병 연소 시간(${recordSeconds}초)을 모둠 기록표와 교사 대시보드에 저장했어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1 text-xs font-extrabold text-orange-200">
            <Flame className="h-3.5 w-3.5" />
            [6과14] 물질의 연소 전용 3D 집기병·촛불·석회수 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            집기병 크기·산소 공급에 따른 연소 시간과 물·이산화탄소 생성 관찰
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
            <Combustion3DCanvas
              jarVolumeMl={jarVolumeMl}
              oxygenMode={oxygenMode}
              isBurning={isBurning}
              burnNonce={burnNonce}
              resetViewNonce={resetViewNonce}
              onTelemetry={handleTelemetry}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-orange-300">
                경과 시간: {telemetry.elapsedSec.toFixed(1)} 초
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                병 속 산소: {telemetry.oxygenPct.toFixed(1)}%
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                {telemetry.extinguished ? "불꽃 꺼짐" : "연소 중 🔥"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-400/25 bg-orange-950/35 px-4 py-3 text-sm font-bold text-orange-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Jar Volume Selector */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 조작변인: 투명 유리 집기병 크기 (공기 부피)
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[250, 500, 750, 1000].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => handleVolumeChange(ml)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    jarVolumeMl === ml
                      ? "border-orange-400 bg-orange-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {ml}mL
                </button>
              ))}
            </div>
          </div>

          {/* Oxygen Supply Condition */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Wind className="h-3.5 w-3.5 text-emerald-400" />
              2. 산소 공급 조건 비교
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "sealed", label: "밀폐 (기본)" },
                  { id: "oxygen-injected", label: "산소 주입" },
                  { id: "open-top", label: "위쪽 개방" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleModeChange(opt.id)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    oxygenMode === opt.id
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleStartBurn}
              disabled={isBurning}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-orange-400 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              집기병 덮고 측정 시작
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              새 공기·석회수 교체
            </button>
          </div>

          {/* Combustion Product Sensors */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
                <Droplets className="h-3.5 w-3.5 text-sky-400" />
                집기병 안쪽 물방울 응결 (물 생성)
              </span>
              <span className="telemetry-num font-extrabold text-sky-300">
                {telemetry.condensationPct}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-sky-400 transition-all"
                style={{ width: `${telemetry.condensationPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="font-bold text-slate-300">
                바닥 석회수 뿌옇게 흐려짐 (CO₂ 생성)
              </span>
              <span className="telemetry-num font-extrabold text-amber-200">
                {telemetry.limewaterCloudiness}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-200 transition-all"
                style={{ width: `${telemetry.limewaterCloudiness}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {jarVolumeMl}mL 연소 시간({recordSeconds}초) 기록표에 저장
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
