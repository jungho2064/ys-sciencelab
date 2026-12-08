"use client";

import { useState } from "react";
import { Droplets, RotateCcw, Save, ShieldCheck, Sparkles, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  HandWashUV3DCanvas,
  type CoughShieldMode,
} from "./HandWashUV3DCanvas";

export default function Grade3InfectionModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [washSeconds, setWashSeconds] = useState<number>(5);
  const [uvLightOn, setUvLightOn] = useState<boolean>(true);
  const [shieldMode, setShieldMode] = useState<CoughShieldMode>("none");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "손 씻기 시간(0~30초)을 늘려 왼쪽 UV 검사기 속 형광 세균 감소를 확인하고, 오른쪽 마스크·옷소매 기침 예절로 비말 차단 거리를 비교해 보세요!"
  );

  const removedPct = config.simulateValue(washSeconds);
  const remainingPct = 100 - removedPct;
  const dropletDistLabel =
    shieldMode === "none"
      ? "약 2.0m 멀리 퍼짐 (감염 위험 높음!)"
      : shieldMode === "sleeve"
        ? "약 0.5m로 크게 줄어듦"
        : "0.15m 이내 완벽 차단 (가장 안전!)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - washSeconds) < Math.abs(best.xValue - washSeconds)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: removedPct } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: washSeconds,
          simulatedY: removedPct,
          recordedAt: nowIso,
          solute: `잔여세균 ${remainingPct}%, 비말차단:${shieldMode}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `손 씻기 ${nearest.xValue}초의 형광 세균 제거율(${removedPct}%)이 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-violet-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            [4과08] 감염병과 건강한 생활 전용 3D UV 형광 손 씻기·비말 차단 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            UV 라이트 형광 세균 잔여량 감소 및 마스크·옷소매 비말 전파 차단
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
            <HandWashUV3DCanvas
              washSeconds={washSeconds}
              uvLightOn={uvLightOn}
              shieldMode={shieldMode}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                형광 세균 제거: {removedPct}% (잔여 {remainingPct}%)
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                비말 차단:{" "}
                {shieldMode === "mask"
                  ? "마스크 착용"
                  : shieldMode === "sleeve"
                    ? "옷소매 가리기"
                    : "노마스크"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-400/25 bg-violet-950/35 px-4 py-3 text-sm font-bold text-violet-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Hand Wash Duration */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Droplets className="h-3.5 w-3.5 text-sky-400" />
                1. 조작변인: 비누로 6단계 손 씻기 시간
              </span>
              <span className="telemetry-num rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                {washSeconds} 초
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[
                { s: 0, lbl: "0초(씻기전)" },
                { s: 5, lbl: "5초(대충)" },
                { s: 15, lbl: "15초(보통)" },
                { s: 30, lbl: "30초(6단계)" },
              ].map((w) => (
                <button
                  key={w.s}
                  type="button"
                  onClick={() => setWashSeconds(w.s)}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold ${
                    washSeconds === w.s
                      ? "border-emerald-400 bg-emerald-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {w.lbl}
                </button>
              ))}
            </div>
          </div>

          {/* UV Light Switch */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Sparkles className="h-4 w-4 text-violet-400" />
              UV 자외선 형광 검사기 램프
            </span>
            <button
              type="button"
              onClick={() => setUvLightOn((v) => !v)}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                uvLightOn
                  ? "bg-violet-500 text-white"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              {uvLightOn ? "UV 라이트 ON" : "일반 조명"}
            </button>
          </div>

          {/* Cough Droplet Barrier Mode */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Wind className="h-3.5 w-3.5 text-rose-400" />
              2. 오른쪽 기침 비말 전파 차단 방법 비교
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "none", label: "노마스크" },
                  { id: "sleeve", label: "옷소매 가리기" },
                  { id: "mask", label: "마스크 착용" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setShieldMode(m.id)}
                  className={`rounded-xl border py-2 text-xs font-extrabold ${
                    shieldMode === m.id
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 형광 세균 제거율:{" "}
              <strong className="telemetry-num text-emerald-300">
                {removedPct}%
              </strong>{" "}
              (손톱·손가락 사이 잔여 {remainingPct}%)
            </p>
            <p>
              • 기침 비말 전파 거리:{" "}
              <strong className="text-rose-300">{dropletDistLabel}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            손 씻기 {washSeconds}초 제거율({removedPct}%) 기록표에 저장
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
