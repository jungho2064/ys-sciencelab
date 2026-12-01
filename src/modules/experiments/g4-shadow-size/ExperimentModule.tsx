"use client";

import { useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { Lab3DCanvas } from "@/components/lab3d/Lab3DCanvas";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "../types";

export default function G4ShadowSizeModule(props: ExperimentModuleProps) {
  const { config, groupRecord, onUpdateRecord } = props;
  const [distanceCm, setDistanceCm] = useState<number>(15);

  const shadowSizeCm = config.simulateValue(distanceCm);

  const applyToTable = () => {
    const idx = groupRecord.dataPoints.findIndex(
      (pt) => pt.xValue === distanceCm
    );
    if (idx === -1) return;
    const nextPoints = groupRecord.dataPoints.map((pt, i) =>
      i === idx ? { ...pt, yValue: shadowSizeCm } : pt
    );
    const nextSimLog = [
      ...(groupRecord.simulationLog ?? []),
      {
        xValue: distanceCm,
        simulatedY: shadowSizeCm,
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

  const simulator = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-xs font-extrabold text-sky-300">
            4K 3D 광학 암실 시뮬레이터
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            🔦 손전등을 앞뒤로 움직여 스크린 위 그림자 크기를 3D로 비교해 보세요!
          </h3>
        </div>
        <button
          type="button"
          onClick={applyToTable}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3.5 py-2 text-xs font-black text-white shadow-md transition hover:brightness-110"
        >
          <ArrowDownToLine className="h-4 w-4" />
          거리 {distanceCm}cm 측정값({shadowSizeCm}cm) 기록표에 넣기
        </button>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-12">
        <div className="studio-subpanel flex flex-col justify-between rounded-2xl p-4 md:col-span-5">
          <div>
            <div className="text-sm font-bold text-sky-200">
              손전등과 물체 사이의 거리 조절
            </div>
            <input
              type="range"
              min={10}
              max={30}
              step={5}
              value={distanceCm}
              onChange={(e) => setDistanceCm(Number(e.target.value))}
              className="mt-4 w-full accent-sky-400"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[10, 15, 20, 25, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistanceCm(d)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    distanceCm === d
                      ? "bg-sky-500 text-slate-950 shadow-sm"
                      : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {d}cm
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-slate-950 p-3">
              <div className="text-[11px] font-bold text-slate-400">
                손전등-물체 거리
              </div>
              <div className="telemetry-num mt-0.5 text-xl font-black text-sky-300">
                {distanceCm} cm
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950 p-3">
              <div className="text-[11px] font-bold text-slate-400">
                스크린 그림자 크기
              </div>
              <div className="telemetry-num mt-0.5 text-xl font-black text-indigo-300">
                {shadowSizeCm} cm
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <Lab3DCanvas
            preset="optics"
            xValue={distanceCm}
            minX={10}
            maxX={30}
            yValue={shadowSizeCm}
            hudTitle={`손전등 거리 ${distanceCm}cm`}
            hudSubtitle={`그림자 크기: ${shadowSizeCm} cm`}
            heightClassName="h-[310px] sm:h-[340px]"
          />
        </div>
      </div>
    </div>
  );

  return <StandardExperimentWorkspace {...props} simulatorSlot={simulator} />;
}
