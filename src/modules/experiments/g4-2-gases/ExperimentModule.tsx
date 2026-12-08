"use client";

import { useState } from "react";
import { FlaskConical, Gauge, Pause, Play, RotateCcw, Save, Thermometer, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { GasLab3DCanvas, type GasReactionType } from "./GasLab3DCanvas";

const PUSH_LEVEL_META: Record<number, { label: string; baseMl: number }> = {
  1: { label: "1단계(안 누름)", baseMl: 60 },
  2: { label: "2단계(약하게)", baseMl: 48 },
  3: { label: "3단계(보통)", baseMl: 38 },
  4: { label: "4단계(힘껏)", baseMl: 30 },
};

export default function Grade4GasesModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [gasType, setGasType] = useState<GasReactionType>("oxygen");
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [pushLevel, setPushLevel] = useState<number>(1);
  const [tempC, setTempC] = useState<number>(20);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "왼쪽 수상 치환 장치로 산소·이산화탄소를 모으고, 오른쪽 60mL 밀봉 주사기 피스톤 누르는 세기(1~4단계)와 물 온도(10~50°C)에 따른 부피 변화를 측정해 보세요!"
  );

  // Realistic elementary 60mL plastic syringe compression (hand force: 60 -> 48 -> 38 -> 30 mL) + safe water bath temp (10~50°C)
  const baseVol = PUSH_LEVEL_META[pushLevel]?.baseMl ?? 60;
  const tempRatio = (273 + tempC) / (273 + 20);
  const volumeMl = Number((baseVol * tempRatio).toFixed(1));

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === pushLevel ? { ...pt, yValue: volumeMl } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: pushLevel,
          simulatedY: volumeMl,
          recordedAt: nowIso,
          solute: `기체:${gasType === "oxygen" ? "산소(O2)" : "이산화탄소(CO2)"}, 누름:${pushLevel}단계, 온도:${tempC}°C`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `피스톤 누르기 ${pushLevel}단계(${tempC}°C)에서 주사기 기체 부피(${volumeMl}mL)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Wind className="h-3.5 w-3.5" />
            [4과15] 여러 가지 기체 전용 3D 수상 치환·주사기 피스톤 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            산소·이산화탄소 수상 치환 발생 및 압력·온도에 따른 기체 부피 변화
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
            <GasLab3DCanvas
              gasType={gasType}
              isGenerating={isGenerating}
              pressureAtm={pushLevel}
              tempC={tempC}
              volumeMl={volumeMl}
              resetNonce={resetNonce}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                수상 치환: {gasType === "oxygen" ? "산소 (O₂)" : "이산화탄소 (CO₂)"}
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                주사기 부피: {volumeMl} mL
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                누르기 {pushLevel}단계 · {tempC}°C
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Gas Generator Controls */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <FlaskConical className="h-3.5 w-3.5 text-emerald-400" />
              1. 왼쪽 수상 치환 장치: 발생시킬 기체 선택
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setGasType("oxygen");
                  setResetNonce((n) => n + 1);
                  setIsGenerating(true);
                  setFeedback(
                    "묽은 과산화수소수 + 이산화망가니즈(또는 감자 조각) 반응으로 산소(O₂)가 발생합니다! 산소는 다른 물질이 잘 타도록 돕는 성질이 있어요."
                  );
                }}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  gasType === "oxygen"
                    ? "border-emerald-400 bg-emerald-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                산소 (O₂) 발생
              </button>
              <button
                type="button"
                onClick={() => {
                  setGasType("co2");
                  setResetNonce((n) => n + 1);
                  setIsGenerating(true);
                  setFeedback(
                    "탄산수소나트륨 + 식초 반응으로 이산화탄소(CO₂)가 발생합니다! 석회수를 뿌옇게 흐리게 하고 촛불을 끄는 성질이 있어요."
                  );
                }}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  gasType === "co2"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                이산화탄소 (CO₂)
              </button>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsGenerating((v) => !v)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                {isGenerating ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> 발생 일시정지
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> 기체 발생 재개
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setResetNonce((n) => n + 1)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 집기병 물 다시 채우기
              </button>
            </div>
          </div>

          {/* Push Force Level (Manipulated Variable) */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Gauge className="h-3.5 w-3.5 text-amber-400" />
                2. 조작변인: 60mL 주사기 피스톤 누르는 세기
              </span>
              <span className="telemetry-num text-amber-200">
                {PUSH_LEVEL_META[pushLevel]?.label}
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPushLevel(lvl)}
                  className={`rounded-xl border py-1.5 text-[11px] font-extrabold ${
                    pushLevel === lvl
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {lvl === 1
                    ? "안 누름"
                    : lvl === 2
                      ? "약하게"
                      : lvl === 3
                        ? "보통"
                        : "힘껏"}
                </button>
              ))}
            </div>
          </div>

          {/* Temperature Control (Safe Classroom Water Bath 10°C..50°C) */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                3. 비교 변인: 담그는 물의 온도 (얼음물 10°C ~ 따뜻한 물 50°C)
              </span>
              <span className="telemetry-num text-orange-200">{tempC}°C</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={10}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="mt-1.5 w-full accent-orange-400"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 현재 주사기 속 기체 부피:{" "}
              <strong className="telemetry-num text-sky-300">
                {volumeMl} mL
              </strong>
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              주사기 피스톤을 세게 누를수록 공기 부피가 60mL에서 약 30mL까지
              줄어들고, 따뜻한 물에 담그면 부피가 조금 늘어납니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            누르기 {pushLevel}단계 기체 부피({volumeMl}mL) 기록표에 저장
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
