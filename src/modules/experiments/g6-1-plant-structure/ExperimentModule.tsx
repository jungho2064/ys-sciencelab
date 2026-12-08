"use client";

import { useState } from "react";
import { Droplets, Leaf, RotateCcw, Save, Sun } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  PlantStructure3DCanvas,
  type Co2Level,
} from "./PlantStructure3DCanvas";

export default function Grade6PlantStructureModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [lightIntensity, setLightIntensity] = useState<number>(75);
  const [co2Level, setCo2Level] = useState<Co2Level>("normal");
  const [redDyeOn, setRedDyeOn] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [notice, setNotice] = useState<string>(
    "빛의 세기를 0%에서 100%까지 바꾸며 잎의 기공 열림(증산 작용)과 물풀의 산소 기포 발생 수를 관찰해 보세요."
  );

  const co2Multiplier =
    co2Level === "high" ? 1.25 : co2Level === "low" ? 0.5 : 1.0;
  const bubblesPerMin = Math.round(lightIntensity * 0.16 * co2Multiplier);
  const transpirationMlHr = Number(((lightIntensity / 100) * 3.2 + 0.2).toFixed(1));
  const stomataStatus =
    lightIntensity === 0
      ? "닫힘 (증산 거의 없음)"
      : lightIntensity <= 50
        ? "절반 열림 (보통 증산)"
        : "활짝 열림 (활발한 증산)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - lightIntensity) < Math.abs(best.xValue - lightIntensity)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: bubblesPerMin } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: lightIntensity,
          simulatedY: bubblesPerMin,
          recordedAt: nowIso,
          solute: `CO2:${co2Level}, 증산:${transpirationMlHr}mL/h`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setNotice(
      `빛의 세기 ${nearest.xValue}%의 광합성 기포 수(${bubblesPerMin}개/분)를 기록표와 교사 대시보드에 저장했어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Leaf className="h-3.5 w-3.5" />
            [6과11] 식물의 구조와 기능 전용 3D 단면·광합성 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            뿌리·줄기 물관 상승, 잎 기공 증산 작용 및 광합성 산소 기포 실험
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
            <PlantStructure3DCanvas
              lightIntensity={lightIntensity}
              co2Level={co2Level}
              redDyeOn={redDyeOn}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                빛의 세기: {lightIntensity}%
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                광합성 기포: {bubblesPerMin}개/분
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                증산량: {transpirationMlHr} mL/h
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {notice}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Light Intensity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                조작변인: 빛의 세기 (LED 태양등)
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {lightIntensity}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={25}
              value={lightIntensity}
              onChange={(e) => setLightIntensity(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-2 grid grid-cols-5 gap-1">
              {[0, 25, 50, 75, 100].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setLightIntensity(v)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold transition ${
                    lightIntensity === v
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>

          {/* CO2 Condition Toggle */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              비교 조건: 이산화탄소(CO₂) 공급량 (통제변인 확인용)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "low", label: "적음 (0.5배)" },
                  { id: "normal", label: "보통 (기준)" },
                  { id: "high", label: "풍부 (1.3배)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCo2Level(opt.id)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    co2Level === opt.id
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Red Dye Xylem Trace Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Droplets className="h-4 w-4 text-rose-400" />
              붉은 식용 색소 물 (줄기 물관 이동 관찰)
            </div>
            <button
              type="button"
              onClick={() => setRedDyeOn((prev) => !prev)}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                redDyeOn
                  ? "bg-rose-500 text-white"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              {redDyeOn ? "붉은 색소 ON" : "일반 물"}
            </button>
          </div>

          {/* Live Botanical Status Readout */}
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 뿌리→줄기 물관 이동:{" "}
              <strong className="text-rose-300">
                {redDyeOn ? "붉은 색소 물이 물관을 따라 잎맥까지 상승 중" : "맑은 물이 물관으로 상승 중"}
              </strong>
            </p>
            <p>
              • 잎의 기공 상태:{" "}
              <strong className="text-sky-300">{stomataStatus}</strong>
            </p>
            <p>
              • 1분간 산소(O₂) 기포 수:{" "}
              <strong className="telemetry-num text-emerald-300">
                {bubblesPerMin} 개/분
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            빛 {lightIntensity}% 기포 수({bubblesPerMin}개) 기록표에 저장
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
