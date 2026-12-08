"use client";

import { useState } from "react";
import {
  Fan,
  Lightbulb,
  Magnet,
  Power,
  RotateCcw,
  Save,
  Zap,
} from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  Electricity3DCanvas,
  type CircuitConnectionMode,
  type CircuitLoadType,
} from "./Electricity3DCanvas";

export default function Grade6ElectricityModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [connectionMode, setConnectionMode] =
    useState<CircuitConnectionMode>("series");
  const [batteryCount, setBatteryCount] = useState<number>(2);
  const [switchOn, setSwitchOn] = useState<boolean>(true);
  const [loadType, setLoadType] = useState<CircuitLoadType>("electromagnet");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [notice, setNotice] = useState<string>(
    "직렬연결과 병렬연결을 바꿔 전구 밝기, 전동기 회전 속도, 전자석에 붙는 클립 수의 차이를 직접 비교해 보세요!"
  );

  const effectiveLevel = switchOn
    ? connectionMode === "series"
      ? batteryCount
      : 1
    : 0;
  const bulbBrightnessLabel =
    effectiveLevel === 0
      ? "꺼짐"
      : effectiveLevel === 1
        ? "약함 (1배)"
        : effectiveLevel === 2
          ? "보통 (2배)"
          : "매우 밝음 (3배)";
  const motorSpeedLabel =
    effectiveLevel === 0
      ? "정지"
      : effectiveLevel === 1
        ? "천천히 회전"
        : effectiveLevel === 2
          ? "보통 회전"
          : "빠르게 회전";
  const liftedClips = effectiveLevel * 5;

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === batteryCount ? { ...pt, yValue: liftedClips } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: batteryCount,
          simulatedY: liftedClips,
          recordedAt: nowIso,
          solute: `${connectionMode === "series" ? "직렬" : "병렬"} 전지 ${batteryCount}개 (${loadType})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setNotice(
      `전지 ${batteryCount}개(${connectionMode === "series" ? "직렬" : "병렬"})의 전자석 클립 수(${liftedClips}개)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-500/15 px-3 py-1 text-xs font-extrabold text-yellow-200">
            <Zap className="h-3.5 w-3.5" />
            [6과15] 전기의 이용 전용 3D 직렬·병렬 회로 실험판
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            전지 직렬·병렬연결 전류 흐름과 전구·전동기·전자석 세기 비교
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
            <Electricity3DCanvas
              connectionMode={connectionMode}
              batteryCount={batteryCount}
              switchOn={switchOn}
              loadType={loadType}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                전류 세기: {effectiveLevel === 0 ? "흐르지 않음" : `${effectiveLevel}배`}
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                {connectionMode === "series" ? "직렬연결" : "병렬연결"} · 전지{" "}
                {batteryCount}개
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  switchOn
                    ? "bg-emerald-500/90 text-slate-950"
                    : "bg-slate-800/90 text-slate-300"
                }`}
              >
                스위치 {switchOn ? "ON" : "OFF"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-400/25 bg-yellow-950/30 px-4 py-3 text-sm font-bold text-yellow-100">
            {notice}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Connection Mode Toggle */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 전지 연결 방식 (회로 배선 구조 즉시 변경)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConnectionMode("series")}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  connectionMode === "series"
                    ? "border-yellow-400 bg-yellow-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                직렬연결 (전류 세기 ↑)
              </button>
              <button
                type="button"
                onClick={() => setConnectionMode("parallel")}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  connectionMode === "parallel"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                병렬연결 (밝기 일정·오래 사용)
              </button>
            </div>
          </div>

          {/* Battery Count */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2. 조작변인: 연결할 1.5V 건전지 개수 (초등 안전 실험 1~3개)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[1, 2, 3].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setBatteryCount(cnt)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    batteryCount === cnt
                      ? "border-yellow-400 bg-yellow-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {cnt}개
                </button>
              ))}
            </div>
          </div>

          {/* Switchable 3D Load */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              3. 연결할 전기 부품 (3D 장치 교체)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setLoadType("bulb")}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  loadType === "bulb"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                꼬마전구
              </button>
              <button
                type="button"
                onClick={() => setLoadType("motor")}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  loadType === "motor"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Fan className="h-3.5 w-3.5" />
                전동기
              </button>
              <button
                type="button"
                onClick={() => setLoadType("electromagnet")}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  loadType === "electromagnet"
                    ? "border-rose-400 bg-rose-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Magnet className="h-3.5 w-3.5" />
                전자석
              </button>
            </div>
          </div>

          {/* Knife Switch Button */}
          <button
            type="button"
            onClick={() => setSwitchOn((v) => !v)}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
              switchOn
                ? "bg-rose-500 text-white hover:bg-rose-400"
                : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            }`}
          >
            <Power className="h-4 w-4" />
            {switchOn ? "스위치 열기 (회로 OFF)" : "스위치 닫기 (전류 ON)"}
          </button>

          {/* Live Electrical Observation */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2">
              <div className="text-[11px] font-bold text-slate-400">전구 밝기</div>
              <div className="mt-1 text-xs font-black text-amber-300">
                {bulbBrightnessLabel}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2">
              <div className="text-[11px] font-bold text-slate-400">전동기 회전</div>
              <div className="mt-1 text-xs font-black text-sky-300">
                {motorSpeedLabel}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2">
              <div className="text-[11px] font-bold text-slate-400">전자석 클립</div>
              <div className="telemetry-num mt-1 text-base font-black text-emerald-300">
                {liftedClips}개
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            전지 {batteryCount}개 전자석 클립 수({liftedClips}개) 기록표에 저장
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
