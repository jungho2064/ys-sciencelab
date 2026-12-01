"use client";

import { useState } from "react";
import { ArrowDownToLine, Zap } from "lucide-react";
import { Lab3DCanvas } from "@/components/lab3d/Lab3DCanvas";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "../types";

export default function G6ElectromagnetModule(props: ExperimentModuleProps) {
  const { config, groupRecord, onUpdateRecord } = props;
  const [batteryCount, setBatteryCount] = useState<number>(2);
  const [switchClosed, setSwitchClosed] = useState<boolean>(true);

  const attachedClips = switchClosed ? config.simulateValue(batteryCount) : 0;

  const applyToTable = () => {
    const idx = groupRecord.dataPoints.findIndex(
      (pt) => pt.xValue === batteryCount
    );
    if (idx === -1) return;
    const val = config.simulateValue(batteryCount);
    const nextPoints = groupRecord.dataPoints.map((pt, i) =>
      i === idx ? { ...pt, yValue: val } : pt
    );
    const nextSimLog = [
      ...(groupRecord.simulationLog ?? []),
      {
        xValue: batteryCount,
        simulatedY: val,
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
          <span className="rounded-lg border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-xs font-extrabold text-violet-300">
            4K 3D 전자석 회로 시뮬레이터
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            🧲 전지 개수를 바꾸고 스위치를 눌러 클립이 몇 개 붙는지 3D로 확인해 보세요!
          </h3>
        </div>
        <button
          type="button"
          onClick={applyToTable}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-3.5 py-2 text-xs font-black text-white shadow-md transition hover:brightness-110"
        >
          <ArrowDownToLine className="h-4 w-4" />
          전지 {batteryCount}개 측정값({config.simulateValue(batteryCount)}개) 기록표에 넣기
        </button>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-12">
        <div className="studio-subpanel flex flex-col justify-between rounded-2xl p-4 md:col-span-5">
          <div>
            <div className="text-sm font-bold text-violet-200">
              직렬로 연결할 전지(1.5V) 개수 선택
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setBatteryCount(cnt)}
                  className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
                    batteryCount === cnt
                      ? "bg-violet-500 text-white shadow-sm"
                      : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {cnt}개
                </button>
              ))}
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setSwitchClosed((prev) => !prev)}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black transition ${
                  switchClosed
                    ? "bg-amber-400 text-slate-950 shadow-md hover:bg-amber-300"
                    : "border border-white/15 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Zap className="h-4 w-4" />
                {switchClosed
                  ? "스위치 ON (전류가 흐르는 중!)"
                  : "스위치 OFF (눌러서 전류 흘리기)"}
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-violet-400/25 bg-violet-500/10 p-3.5">
            <div className="text-xs font-bold text-violet-200">
              쇠못 끝에 붙은 클립의 수
            </div>
            <div className="telemetry-num mt-1 text-2xl font-black text-violet-300">
              {attachedClips} 개
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <Lab3DCanvas
            preset="electromagnet"
            xValue={batteryCount}
            minX={1}
            maxX={4}
            switchClosed={switchClosed}
            yValue={attachedClips}
            hudTitle={`전지 ${batteryCount}개 직렬연결 · ${switchClosed ? "ON" : "OFF"}`}
            hudSubtitle={`붙은 클립: ${attachedClips} 개`}
            heightClassName="h-[310px] sm:h-[340px]"
          />
        </div>
      </div>
    </div>
  );

  return <StandardExperimentWorkspace {...props} simulatorSlot={simulator} />;
}
