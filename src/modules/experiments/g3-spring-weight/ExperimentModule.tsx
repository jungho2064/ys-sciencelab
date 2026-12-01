"use client";

import { useState } from "react";
import { Plus, Minus, ArrowDownToLine } from "lucide-react";
import { Lab3DCanvas } from "@/components/lab3d/Lab3DCanvas";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "../types";

export default function G3SpringWeightModule(props: ExperimentModuleProps) {
  const { config, groupRecord, onUpdateRecord } = props;
  const [weightCount, setWeightCount] = useState<number>(2);

  const stretchedCm = config.simulateValue(weightCount);

  const applyToTable = () => {
    const idx = groupRecord.dataPoints.findIndex(
      (pt) => pt.xValue === weightCount
    );
    if (idx === -1) return;
    const nextPoints = groupRecord.dataPoints.map((pt, i) =>
      i === idx ? { ...pt, yValue: stretchedCm } : pt
    );
    const nextSimLog = [
      ...(groupRecord.simulationLog ?? []),
      {
        xValue: weightCount,
        simulatedY: stretchedCm,
        recordedAt: new Date().toISOString(),
      },
    ];
    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: nextSimLog,
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status:
        groupRecord.status === "completed" ? "completed" : "measuring",
    });
  };

  const canApplyToTable = groupRecord.dataPoints.some(
    (pt) => pt.xValue === weightCount
  );

  const simulator = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-300">
            4K 3D 용수철 실험대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            🪝 용수철에 추를 걸어 늘어난 길이를 3D로 관찰해 볼까요?
          </h3>
        </div>
        {canApplyToTable && (
          <button
            type="button"
            onClick={applyToTable}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow-md transition hover:brightness-110"
          >
            <ArrowDownToLine className="h-4 w-4" />
            추 {weightCount}개 측정값({stretchedCm}cm) 기록표에 넣기
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-12">
        <div className="studio-subpanel flex flex-col justify-between rounded-2xl p-4 md:col-span-5">
          <div>
            <div className="text-sm font-bold text-amber-200">
              매단 추의 개수 선택 (1개 = 20g 황동 추)
            </div>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setWeightCount((prev) => Math.max(0, prev - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/35 bg-slate-900 text-amber-300 hover:bg-slate-800"
                aria-label="추 줄이기"
              >
                <Minus className="h-5 w-5" />
              </button>
              <div className="flex-1 rounded-xl border border-white/10 bg-slate-950 py-2 text-center">
                <span className="telemetry-num text-2xl font-black text-amber-300">
                  {weightCount}개
                </span>
                <span className="ml-1.5 text-xs font-bold text-slate-400">
                  ({weightCount * 20}g)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWeightCount((prev) => Math.min(5, prev + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/35 bg-slate-900 text-amber-300 hover:bg-slate-800"
                aria-label="추 늘리기"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setWeightCount(cnt)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    weightCount === cnt
                      ? "bg-amber-500 text-slate-950 shadow-sm"
                      : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {cnt === 0 ? "추 없음(0개)" : `${cnt}개`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5">
            <div className="text-xs font-bold text-amber-200">
              처음 길이보다 늘어난 길이
            </div>
            <div className="telemetry-num mt-1 text-2xl font-black text-amber-300">
              {stretchedCm.toFixed(1)} cm
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <Lab3DCanvas
            preset="spring"
            xValue={weightCount}
            minX={0}
            maxX={5}
            yValue={stretchedCm}
            hudTitle={`추 ${weightCount}개 (${weightCount * 20}g)`}
            hudSubtitle={`늘어난 길이: ${stretchedCm.toFixed(1)} cm`}
            heightClassName="h-[310px] sm:h-[340px]"
          />
        </div>
      </div>
    </div>
  );

  return <StandardExperimentWorkspace {...props} simulatorSlot={simulator} />;
}
