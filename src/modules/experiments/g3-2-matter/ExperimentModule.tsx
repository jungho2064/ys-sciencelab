"use client";

import { useState } from "react";
import { Box, Droplets, Hammer, RotateCcw, Save, Spline } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  MATERIAL_SPECS,
  MaterialProperties3DCanvas,
  type MaterialIndex,
  type MaterialTestMode,
} from "./MaterialProperties3DCanvas";

export default function Grade3MatterModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [materialIdx, setMaterialIdx] = useState<MaterialIndex>(2);
  const [testMode, setTestMode] = useState<MaterialTestMode>("float-sink");
  const [testNonce, setTestNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "고무·나무·플라스틱·유리·금속 블록을 선택하고 [물수조 뜨기 / 긁기 / 구부리기] 시험기를 전환해 성질을 비교해 보세요!"
  );

  const spec = MATERIAL_SPECS[materialIdx];

  const handleSelectMaterial = (id: MaterialIndex) => {
    setMaterialIdx(id);
    setTestNonce((n) => n + 1);
    const s = MATERIAL_SPECS[id];
    setFeedback(
      `[${s.name}] 물: ${s.floats ? "뜸" : "가라앉음"} · 단단함: ${s.hardness}점(${s.scratchDepth}) · 휘어짐: ${s.bendDeg}°`
    );
  };

  const handleSelectMode = (mode: MaterialTestMode) => {
    setTestMode(mode);
    setTestNonce((n) => n + 1);
  };

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      Math.round(pt.xValue) === materialIdx
        ? { ...pt, yValue: spec.hardness }
        : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: materialIdx,
          simulatedY: spec.hardness,
          recordedAt: nowIso,
          solute: `${spec.name} (물:${spec.floats ? "뜸" : "가라앉음"}, 휨:${spec.bendDeg}°)`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${materialIdx}번 ${spec.name}의 단단함 점수(${spec.hardness}점)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Box className="h-3.5 w-3.5" />
            [4과05] 물체와 물질 전용 3D 뜨기·긁기·구부리기 실험대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            나무·플라스틱·고무·유리·금속 블록의 성질 비교 실험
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
            <MaterialProperties3DCanvas
              materialIdx={materialIdx}
              testMode={testMode}
              testNonce={testNonce}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                물질: {spec.name}
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                물수조: {spec.floats ? "위로 뜸" : "바닥에 가라앉음"}
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                단단함: {spec.hardness}점
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* 5 Material Blocks */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 조작변인: 5가지 물질 블록 선택
            </p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {([1, 2, 3, 4, 5] as MaterialIndex[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectMaterial(id)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    materialIdx === id
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {MATERIAL_SPECS[id].name}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Test Stations */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2. 3D 성질 시험 장치 선택 (클릭 시 시험 재실행)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectMode("float-sink")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold ${
                  testMode === "float-sink"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Droplets className="h-4 w-4 text-sky-300" />
                뜨기·가라앉기
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode("scratch")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold ${
                  testMode === "scratch"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Hammer className="h-4 w-4 text-amber-300" />
                긁기(단단함)
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode("bend")}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-xs font-extrabold ${
                  testMode === "bend"
                    ? "border-emerald-400 bg-emerald-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Spline className="h-4 w-4 text-emerald-300" />
                구부리기(휨)
              </button>
            </div>
          </div>

          {/* Properties Summary Card */}
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-white">{spec.name} 성질 요약</p>
            <p>
              • 물에 넣었을 때:{" "}
              <strong className="text-sky-300">
                {spec.floats ? "물 위에 뜸" : "바닥에 가라앉음"}
              </strong>
            </p>
            <p>
              • 단단함(긁기):{" "}
              <strong className="text-amber-300">
                {spec.hardness}점 ({spec.scratchDepth})
              </strong>
            </p>
            <p>
              • 휘어짐(구부리기):{" "}
              <strong className="text-emerald-300">
                {spec.bendDeg > 10
                  ? `잘 휘어짐 (${spec.bendDeg}°)`
                  : spec.bendDeg > 0
                    ? `약간 휘어짐 (${spec.bendDeg}°)`
                    : "거의 휘어지지 않음 (0°)"}
              </strong>
            </p>
            <p className="pt-1 text-[11px] text-slate-400">{spec.usageTip}</p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {materialIdx}번 {spec.name} 단단함({spec.hardness}점) 기록표에 저장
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
