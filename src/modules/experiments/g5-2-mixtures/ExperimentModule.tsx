"use client";

import { useCallback, useState } from "react";
import { Filter, Play, RotateCcw, Save } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  SieveSeparator3DCanvas,
  type SieveTelemetry,
} from "./SieveSeparator3DCanvas";

export default function Grade5MixturesSieveModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [meshSizeMm, setMeshSizeMm] = useState<number>(4);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [shakeNonce, setShakeNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [result, setResult] = useState<SieveTelemetry | null>(null);
  const [feedback, setFeedback] = useState<string>(
    "위쪽 체(거름망)의 구멍 크기를 2mm~10mm로 조절한 뒤 [체 흔들기 ▶]를 눌러 아래 받침 용기로 떨어지는 알갱이를 확인하세요."
  );

  const handleTelemetry = useCallback((t: SieveTelemetry) => {
    setResult(t);
    setIsShaking(false);
    const passedNames = [
      t.passedMilletG > 0 ? "좁쌀(20g)" : null,
      t.passedRedBeanG > 0 ? "팥(20g)" : null,
      t.passedBlackBeanG > 0 ? "검은콩(20g)" : null,
    ].filter(Boolean);
    setFeedback(
      passedNames.length > 0
        ? `분리 완료! ${passedNames.join(" + ")} 총 ${t.totalPassedG}g이 아래쪽 받침 용기로 통과했습니다.`
        : "통과한 알갱이가 없습니다."
    );
  }, []);

  const handleStartShake = () => {
    setResult(null);
    setShakeNonce((n) => n + 1);
    setIsShaking(true);
    setFeedback(
      `${meshSizeMm}mm 거름망 체를 흔들고 있습니다! 구멍보다 작은 알갱이가 아래 받침 용기로 떨어지는 모습을 관찰하세요.`
    );
  };

  const handleReset = () => {
    setIsShaking(false);
    setResult(null);
    setShakeNonce((n) => n + 1);
    setFeedback("좁쌀·팥·검은콩(총 60g) 혼합물을 다시 위쪽 체에 올렸습니다.");
  };

  const handleMeshChange = (mm: number) => {
    setMeshSizeMm(mm);
    setIsShaking(false);
    setResult(null);
    setShakeNonce((n) => n + 1);
  };

  const expectedPassedG = config.simulateValue(meshSizeMm);
  const displayPassedG = result ? result.totalPassedG : expectedPassedG;

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - meshSizeMm) < Math.abs(best.xValue - meshSizeMm)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: displayPassedG } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: meshSizeMm,
          simulatedY: displayPassedG,
          recordedAt: nowIso,
          solute: `체 눈 ${meshSizeMm}mm (통과 ${displayPassedG}g / 잔류 ${60 - displayPassedG}g)`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `체 눈 ${nearest.xValue}mm 구간의 통과 무게(${displayPassedG}g)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Filter className="h-3.5 w-3.5" />
            [6과05] 혼합물의 분리 전용 3D 체(거름망)·받침 용기 장치
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            위쪽 거름망 눈 크기(2mm~10mm)에 따른 고체 혼합물 크기 분리 실험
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
            <SieveSeparator3DCanvas
              meshSizeMm={meshSizeMm}
              isShaking={isShaking}
              shakeNonce={shakeNonce}
              resetViewNonce={resetViewNonce}
              onTelemetry={handleTelemetry}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                체 눈 크기: {meshSizeMm} mm
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                받침 용기 통과: {result ? `${result.totalPassedG}g` : "흔들기 대기"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">
                조작변인: 위쪽 체(거름망) 구멍 크기
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {meshSizeMm} mm
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={meshSizeMm}
              onChange={(e) => handleMeshChange(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[2, 4, 7, 10].map((mm) => (
                <button
                  key={mm}
                  type="button"
                  onClick={() => handleMeshChange(mm)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold transition ${
                    meshSizeMm === mm
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {mm}mm
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleStartShake}
              disabled={isShaking}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              체 흔들기
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              다시 혼합
            </button>
          </div>

          {/* Grain Breakdown Table */}
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="font-extrabold text-white">
              혼합물 알갱이 크기와 분리 상태 (총 60g)
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>🟡 좁쌀 (평균 1.8mm · 20g)</span>
              <strong
                className={
                  meshSizeMm >= 2 ? "text-emerald-300" : "text-slate-400"
                }
              >
                {meshSizeMm >= 2 ? "받침 용기 통과" : "위쪽 체 잔류"}
              </strong>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>🔴 팥 (평균 5.5mm · 20g)</span>
              <strong
                className={
                  meshSizeMm >= 6 ? "text-emerald-300" : "text-amber-300"
                }
              >
                {meshSizeMm >= 6 ? "받침 용기 통과" : "위쪽 체 잔류"}
              </strong>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>⚫ 검은콩 (평균 9.0mm · 20g)</span>
              <strong
                className={
                  meshSizeMm >= 9 ? "text-emerald-300" : "text-amber-300"
                }
              >
                {meshSizeMm >= 9 ? "받침 용기 통과" : "위쪽 체 잔류"}
              </strong>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 font-extrabold">
              <span className="text-slate-200">
                아래 받침 용기 통과 / 위쪽 체 잔류
              </span>
              <span className="telemetry-num text-emerald-300">
                {displayPassedG}g / {60 - displayPassedG}g
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            체 눈 {meshSizeMm}mm 통과 무게({displayPassedG}g) 기록표에 저장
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
