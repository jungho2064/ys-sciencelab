"use client";

import { useState } from "react";
import { ArrowDownToLine, Sliders, Sparkles } from "lucide-react";
import { Lab3DCanvas } from "@/components/lab3d/Lab3DCanvas";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "../types";

/**
 * 2022 개정 교육과정 전 학년·전 단원용 3D 4K 인터랙티브 실험 모듈
 * 각 단원의 `scenePreset`과 조작변인(`independentVariables[0]`)에 맞춰
 * 실시간 WebGL 3D 장치를 구동하고 측정값을 기록표·교사 칠판과 연동합니다.
 */
export default function GenericCurriculum3DModule(
  props: ExperimentModuleProps
) {
  const { config, groupRecord, onUpdateRecord } = props;
  const indep = config.independentVariables[0];
  const initialVal = indep.presetValues[0] ?? indep.min;
  const [currentX, setCurrentX] = useState<number>(initialVal);

  const simulatedY = config.simulateValue(currentX);

  const applyToTable = () => {
    // 가장 가까운 preset 단계 찾기
    let bestIdx = groupRecord.dataPoints.findIndex(
      (pt) => pt.xValue === currentX
    );
    if (bestIdx === -1 && groupRecord.dataPoints.length > 0) {
      let minDist = Infinity;
      groupRecord.dataPoints.forEach((pt, idx) => {
        const d = Math.abs(pt.xValue - currentX);
        if (d < minDist) {
          minDist = d;
          bestIdx = idx;
        }
      });
    }
    if (bestIdx === -1) return;

    const targetPt = groupRecord.dataPoints[bestIdx];
    const targetY = config.simulateValue(targetPt.xValue);
    const nextPoints = groupRecord.dataPoints.map((pt, i) =>
      i === bestIdx ? { ...pt, yValue: targetY } : pt
    );
    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: targetPt.xValue,
          simulatedY: targetY,
          recordedAt: new Date().toISOString(),
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status:
        groupRecord.status === "completed" ? "completed" : "measuring",
    });
  };

  const simulator = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-xs font-extrabold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            2022 개정 교육과정 · 4K 3D 가상 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-black text-white">
            🔬 {config.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={applyToTable}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-sky-900/40 transition hover:brightness-110"
        >
          <ArrowDownToLine className="h-4 w-4" />
          {currentX}
          {indep.unit} 측정값({simulatedY}
          {config.dependentVariable.unit}) 기록표에 넣기
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* 좌측 3D 장치 제어 패널 */}
        <div className="studio-subpanel flex flex-col justify-between rounded-2xl p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-200">
                <Sliders className="h-4 w-4 text-sky-400" />
                {indep.name} 조절
              </span>
              <span className="telemetry-num rounded-lg bg-sky-500/20 px-2.5 py-0.5 text-sm font-black text-sky-300 border border-sky-400/30">
                {currentX} {indep.unit}
              </span>
            </div>

            <input
              type="range"
              min={indep.min}
              max={indep.max}
              step={indep.step}
              value={currentX}
              onChange={(e) => setCurrentX(Number(e.target.value))}
              className="mt-4 w-full accent-sky-400"
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {indep.presetValues.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCurrentX(val)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    currentX === val
                      ? "bg-sky-500 text-white shadow-md shadow-sky-900/50"
                      : "border border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {val}
                  {indep.unit}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
              <div className="text-[11px] font-bold text-slate-400">
                현재 조작변인
              </div>
              <div className="telemetry-num mt-0.5 text-xl font-black text-sky-300">
                {currentX} {indep.unit}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
              <div className="text-[11px] font-bold text-slate-400">
                {config.dependentVariable.name}
              </div>
              <div className="telemetry-num mt-0.5 text-xl font-black text-emerald-400">
                {simulatedY} {config.dependentVariable.unit}
              </div>
            </div>
          </div>
        </div>

        {/* 우측 4K 3D 실시간 WebGL 뷰포트 */}
        <div className="lg:col-span-7">
          <Lab3DCanvas
            preset={config.scenePreset ?? "dissolution"}
            xValue={currentX}
            minX={indep.min}
            maxX={indep.max}
            yValue={simulatedY}
            hudTitle={`${config.unitName} · ${config.achievementStandard.code}`}
            hudSubtitle={`${indep.name} ${currentX}${indep.unit} → ${simulatedY}${config.dependentVariable.unit}`}
            heightClassName="h-[300px] sm:h-[340px]"
          />
        </div>
      </div>
    </div>
  );

  return <StandardExperimentWorkspace {...props} simulatorSlot={simulator} />;
}
