"use client";

import { useState } from "react";
import { RotateCcw, Save, Sparkles, Sun } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  OpticsBench3DCanvas,
  type OpticalDeviceType,
} from "./OpticsBench3DCanvas";

const DEVICE_OPTIONS: Array<{
  id: OpticalDeviceType;
  label: string;
  desc: string;
}> = [
  { id: "water-tank", label: "물수조 (굴절)", desc: "공기→물 굴절각 측정" },
  { id: "mirror", label: "평면거울 (반사)", desc: "입사각 = 반사각 확인" },
  { id: "prism", label: "삼각 프리즘", desc: "7가지 무지개 빛 분산" },
  { id: "convex-lens", label: "볼록렌즈", desc: "빛이 초점으로 모임" },
];

export default function Grade5LightOpticsModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [device, setDevice] = useState<OpticalDeviceType>("water-tank");
  const [incidenceAngleDeg, setIncidenceAngleDeg] = useState<number>(45);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "안전 광원 장치의 빛이 들어가는 각도(입사각)를 조절하고 물수조·거울·프리즘·볼록렌즈를 바꿔 빛의 반사와 굴절 경로를 관찰해 보세요."
  );

  const refractedDeg = config.simulateValue(incidenceAngleDeg);
  const reflectedDeg = incidenceAngleDeg;

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - incidenceAngleDeg) <
      Math.abs(best.xValue - incidenceAngleDeg)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: refractedDeg } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: incidenceAngleDeg,
          simulatedY: refractedDeg,
          recordedAt: nowIso,
          solute: `기구:${device}, 반사각:${reflectedDeg}°`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `입사각 ${nearest.xValue}°의 물속 굴절각(${refractedDeg}°)이 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-200">
            <Sun className="h-3.5 w-3.5" />
            [6과02] 빛의 성질 전용 3D 안전 광원 광학 실험대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            안전 LED 광원 · 물수조 · 평면거울 · 프리즘 · 볼록렌즈 반사/굴절 실험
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
            <OpticsBench3DCanvas
              device={device}
              incidenceAngleDeg={incidenceAngleDeg}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                입사각: {incidenceAngleDeg}°
              </span>
              {device === "water-tank" && (
                <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                  물속 굴절각: {refractedDeg}°
                </span>
              )}
              {device === "mirror" && (
                <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                  반사각: {reflectedDeg}°
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-400/25 bg-rose-950/30 px-4 py-3 text-sm font-bold text-rose-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              1. 광학 실험대 중앙 기구 교체
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DEVICE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDevice(opt.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    device === opt.id
                      ? "border-rose-400 bg-rose-500/20 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <div className="text-xs font-extrabold">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">2. 조작변인: 빛이 들어가는 각도 (각도기 기준)</span>
              <span className="telemetry-num rounded-md bg-rose-500/20 px-2 py-0.5 text-rose-200">
                {incidenceAngleDeg}°
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={incidenceAngleDeg}
              onChange={(e) => setIncidenceAngleDeg(Number(e.target.value))}
              className="mt-2 w-full accent-rose-400"
            />
            <div className="mt-2 grid grid-cols-5 gap-1">
              {[15, 30, 45, 60, 75].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setIncidenceAngleDeg(deg)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold transition ${
                    incidenceAngleDeg === deg
                      ? "border-rose-400 bg-rose-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">입사각</div>
              <div className="telemetry-num mt-1 text-base font-black text-rose-300">
                {incidenceAngleDeg}°
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">거울 반사각</div>
              <div className="telemetry-num mt-1 text-base font-black text-sky-300">
                {reflectedDeg}°
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">물속 굴절각</div>
              <div className="telemetry-num mt-1 text-base font-black text-amber-300">
                {refractedDeg}°
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            입사각 {incidenceAngleDeg}° 굴절각({refractedDeg}°) 기록표에 저장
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
