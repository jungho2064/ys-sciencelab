"use client";

import { useCallback, useState } from "react";
import { Gauge, Play, RotateCcw, Save, Timer } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  Motion3DCanvas,
  type MotionTelemetry,
  type SplitMeasurement,
} from "./Motion3DCanvas";

const INITIAL_TELEMETRY: MotionTelemetry = {
  elapsedSec: 0,
  distanceM: 0,
  instantSpeedMs: 0,
  splits: [],
  finished: false,
};

export default function Grade6MotionModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [slopeAngleDeg, setSlopeAngleDeg] = useState<number>(10);
  const [cartMassG, setCartMassG] = useState<number>(100);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [runNonce, setRunNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<MotionTelemetry>(INITIAL_TELEMETRY);
  const [feedback, setFeedback] = useState<string>(
    "교실 책상 위 빗면 각도(5°~20°)와 수레 무게를 정한 뒤 [수레 출발 ▶]을 눌러 0.5m 간격 구간 기록을 측정해 보세요."
  );

  const handleTelemetry = useCallback((next: MotionTelemetry) => {
    setTelemetry(next);
    if (next.finished) {
      setIsRunning(false);
      const avg = next.elapsedSec > 0 ? Number((2.0 / next.elapsedSec).toFixed(2)) : 0;
      setFeedback(
        `측정 완료! 2.0m 이동에 ${next.elapsedSec}초 걸려 평균 속력은 ${avg} m/s입니다.`
      );
    }
  }, []);

  const handleStart = () => {
    setTelemetry(INITIAL_TELEMETRY);
    setRunNonce((n) => n + 1);
    setIsRunning(true);
    setFeedback(
      `경사각 ${slopeAngleDeg}°, 무게 ${cartMassG}g 수레가 출발했습니다! 0.5m 간격 구간 표시등이 켜지는 순서를 관찰하세요.`
    );
  };

  const handleReset = () => {
    setIsRunning(false);
    setTelemetry(INITIAL_TELEMETRY);
    setRunNonce((n) => n + 1);
    setFeedback("수레를 출발선(0.0m)으로 되돌렸습니다.");
  };

  const handleAngleChange = (angle: number) => {
    setSlopeAngleDeg(angle);
    setIsRunning(false);
    setTelemetry(INITIAL_TELEMETRY);
    setRunNonce((n) => n + 1);
  };

  const computedAvgSpeed =
    telemetry.finished && telemetry.elapsedSec > 0
      ? Number((2.0 / telemetry.elapsedSec).toFixed(2))
      : config.simulateValue(slopeAngleDeg);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    // Match exact preset angle (10, 20, 30, 40) or closest
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - slopeAngleDeg) < Math.abs(best.xValue - slopeAngleDeg)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: computedAvgSpeed } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: slopeAngleDeg,
          simulatedY: computedAvgSpeed,
          recordedAt: nowIso,
          solute: `질량 ${cartMassG}g`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `경사각 ${nearest.xValue}° 구간의 평균 속력(${computedAvgSpeed} m/s)이 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const splitRows: Array<{ label: string; split?: SplitMeasurement }> = [
    0.5, 1.0, 1.5, 2.0,
  ].map((d) => ({
    label: `${d.toFixed(1)}m`,
    split: telemetry.splits.find((s) => s.distanceM === d),
  }));

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Gauge className="h-3.5 w-3.5" />
            [6과10] 물체의 운동 전용 3D 빗면 트랙·구간 측정 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            빗면 각도·무게에 따른 2.0m 트랙 구간 기록 및 속력 측정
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
            <Motion3DCanvas
              slopeAngleDeg={slopeAngleDeg}
              cartMassG={cartMassG}
              isRunning={isRunning}
              runNonce={runNonce}
              resetViewNonce={resetViewNonce}
              onTelemetry={handleTelemetry}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                이동 거리: {telemetry.distanceM.toFixed(2)} m
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                시간: {telemetry.elapsedSec.toFixed(2)} 초
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                순간 속력: {telemetry.instantSpeedMs.toFixed(2)} m/s
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Slope Angle Control */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">조작변인: 경사면 레일 각도</span>
              <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                {slopeAngleDeg}°
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={25}
              step={5}
              value={slopeAngleDeg}
              onChange={(e) => handleAngleChange(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[5, 10, 15, 20].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => handleAngleChange(deg)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold transition ${
                    slopeAngleDeg === deg
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          {/* Cart Mass Control */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              비교 변인: 수레 추 질량 (3D 황동 추 개수 변화)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[100, 200, 300].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setCartMassG(g);
                    handleReset();
                  }}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    cartMassG === g
                      ? "border-amber-400 bg-amber-500/20 text-amber-100"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {g}g ({g / 100}개)
                </button>
              ))}
            </div>
          </div>

          {/* Launch / Reset */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleStart}
              disabled={isRunning}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              수레 출발
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              출발선 초기화
            </button>
          </div>

          {/* 4-Gate Split Timing Table */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/90">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-3 py-2 text-xs font-extrabold text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5 text-sky-400" />
                0.5m 간격 구간 측정 기록표
              </span>
              <span className="telemetry-num text-emerald-300">
                평균 {computedAvgSpeed} m/s
              </span>
            </div>
            <table className="w-full text-center text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-1.5">통과 지점</th>
                  <th className="py-1.5">누적 시간</th>
                  <th className="py-1.5">구간 속력</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {splitRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-1.5 font-bold text-slate-200">
                      {row.label}
                    </td>
                    <td className="telemetry-num py-1.5 text-amber-200">
                      {row.split ? `${row.split.timeSec.toFixed(2)} 초` : "-"}
                    </td>
                    <td className="telemetry-num py-1.5 text-emerald-300">
                      {row.split
                        ? `${row.split.segmentSpeedMs.toFixed(2)} m/s`
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            경사각 {slopeAngleDeg}° 평균 속력({computedAvgSpeed} m/s) 기록표에 저장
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
