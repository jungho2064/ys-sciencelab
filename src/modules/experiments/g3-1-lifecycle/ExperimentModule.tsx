"use client";

import { useState } from "react";
import { Droplets, Leaf, RotateCcw, Save, Sparkles, Thermometer } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  LifeCycleBox3DCanvas,
  type LifeCycleStage,
} from "./LifeCycleBox3DCanvas";

const STAGE_META: Record<
  LifeCycleStage,
  { label: string; butterfly: string; bean: string }
> = {
  1: { label: "1단계 (1~5일)", butterfly: "배추흰나비 알", bean: "강낭콩 씨앗" },
  2: { label: "2단계 (6~14일)", butterfly: "애벌레 (먹이 먹기)", bean: "싹트기 (뿌리·떡잎)" },
  3: { label: "3단계 (15~22일)", butterfly: "번데기 (탈바꿈 준비)", bean: "잎·줄기 자람" },
  4: { label: "4단계 (23~30일)", butterfly: "어른벌레 (날개짓)", bean: "꽃 피고 열매(꼬투리)" },
};

export default function Grade3LifeCycleModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [stage, setStage] = useState<LifeCycleStage>(3);
  const [tempC, setTempC] = useState<number>(25);
  const [waterOn, setWaterOn] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "사육 상자의 성장 단계(1~4단계)와 온도(5°C~35°C)·물 공급을 바꾸며 왼쪽 배추흰나비와 오른쪽 강낭콩의 한살이를 함께 관찰해 보세요!"
  );

  const sproutCm = waterOn ? config.simulateValue(tempC) : 0;
  const meta = STAGE_META[stage];

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - tempC) < Math.abs(best.xValue - tempC) ? pt : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: sproutCm } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: tempC,
          simulatedY: sproutCm,
          recordedAt: nowIso,
          solute: `물:${waterOn ? "공급" : "없음"}, 단계:${meta.butterfly}/${meta.bean}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${nearest.xValue}°C(물 ${waterOn ? "있음" : "없음"})에서 자란 강낭콩 싹 길이(${sproutCm}cm)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            [4과04] 생물의 한살이 전용 3D 사육 관찰 상자
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            배추흰나비(알→성충) · 강낭콩(씨앗→열매) 단계 및 물·온도 성장 실험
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
            <LifeCycleBox3DCanvas
              stage={stage}
              tempC={tempC}
              waterOn={waterOn}
              sproutCm={sproutCm}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-200">
                좌: {meta.butterfly}
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                우: {waterOn && sproutCm > 0 ? `${meta.bean} (${sproutCm}cm)` : "싹트지 않음 (0cm)"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Growth Stage Selector */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Leaf className="h-3.5 w-3.5 text-emerald-400" />
              1. 시간 경과에 따른 한살이 4단계 관찰
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {([1, 2, 3, 4] as LifeCycleStage[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStage(s)}
                  className={`rounded-xl border p-2 text-left transition ${
                    stage === s
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  <div className="text-xs font-extrabold">{STAGE_META[s].label}</div>
                  <div className="text-[11px] text-slate-400">
                    {STAGE_META[s].butterfly} / {STAGE_META[s].bean}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Temperature Manipulated Variable */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                2. 조작변인: 사육 상자 주변 온도
              </span>
              <span className="telemetry-num rounded-md bg-orange-500/20 px-2 py-0.5 text-orange-200">
                {tempC}°C
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[5, 15, 25, 35].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTempC(t)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    tempC === t
                      ? "border-orange-400 bg-orange-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {t}°C
                </button>
              ))}
            </div>
          </div>

          {/* Water Supply Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Droplets className="h-4 w-4 text-sky-400" />
              강낭콩 탈지면 물 공급 (싹트기 필수 조건)
            </span>
            <button
              type="button"
              onClick={() => setWaterOn((v) => !v)}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                waterOn
                  ? "bg-sky-500 text-slate-950"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              {waterOn ? "물 공급 ON" : "물 없음"}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {tempC}°C 강낭콩 싹 길이({sproutCm}cm) 기록표에 저장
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
