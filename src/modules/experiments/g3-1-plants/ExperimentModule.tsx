"use client";

import { useState } from "react";
import { Droplets, Leaf, RotateCcw, Save } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  PlantAdaptation3DCanvas,
  type PlantStageId,
} from "./PlantAdaptation3DCanvas";

const PLANT_INFO: Record<
  PlantStageId,
  {
    name: string;
    habitat: string;
    venation: string;
    rootAndStem: string;
    tip: string;
  }
> = {
  1: {
    name: "사막 선인장",
    habitat: "건조한 사막",
    venation: "가시 잎 (잎 넓이 최소)",
    rootAndStem: "통통한 물저장 줄기 · 얕고 넓은 뿌리",
    tip: "잎이 뾰족한 가시로 변해 물이 빠져나가는 양(증발량)을 극도로 줄여 사막에서 살아남아요.",
  },
  2: {
    name: "강아지풀",
    habitat: "햇빛 잘 드는 들판",
    venation: "나란히맥 (길쭉한 잎)",
    rootAndStem: "가늘고 유연한 줄기 · 수염뿌리",
    tip: "잎맥이 끝까지 나란히 뻗은 나란히맥이며, 수염뿌리가 흙을 촘촘히 잡아 바람을 견뎌요.",
  },
  3: {
    name: "부레옥잠",
    habitat: "물 위 (연못·강)",
    venation: "둥근 잎 · 공기주머니 잎자루",
    rootAndStem: "부풀어 오른 공기주머니 · 물속 수염뿌리",
    tip: "볼록한 잎자루 속 공기주머니 덕분에 물 위에 둥둥 떠서 햇빛을 받을 수 있어요.",
  },
  4: {
    name: "숲속 활엽수 나무",
    habitat: "비옥한 산·숲",
    venation: "그물맥 (넓은 잎)",
    rootAndStem: "단단한 나무 줄기 · 깊고 굵은 곧은뿌리",
    tip: "넓은 그물맥 잎으로 햇빛을 많이 받아 광합성을 활발히 하며 수분 증발량도 가장 많아요.",
  },
};

export default function Grade3PlantsModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [plantStage, setPlantStage] = useState<PlantStageId>(1);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "사막 선인장·강아지풀·부레옥잠·숲속 나무를 선택해 왼쪽 잎맥 확대판과 오른쪽 서식지별 3D 적응 구조, 하루 물 증발량을 비교해 보세요!"
  );

  const info = PLANT_INFO[plantStage];
  const waterLossMl = config.simulateValue(plantStage);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      Math.round(pt.xValue) === plantStage
        ? { ...pt, yValue: waterLossMl }
        : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: plantStage,
          simulatedY: waterLossMl,
          recordedAt: nowIso,
          solute: `${info.name} (${info.venation})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${plantStage}단계 ${info.name}의 하루 물 증발량(${waterLossMl}mL)이 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Leaf className="h-3.5 w-3.5" />
            [4과03] 식물의 생활 전용 3D 잎맥·서식지 적응 관찰실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            나란히맥·그물맥 잎맥 비교 및 선인장·부레옥잠·숲속 나무 적응 특징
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
            <PlantAdaptation3DCanvas
              plantStage={plantStage}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                {info.name} ({info.habitat})
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                하루 물 증발량: {waterLossMl} mL
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 조작변인: 잎 넓이 및 서식 환경별 식물 선택
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {([1, 2, 3, 4] as PlantStageId[]).map((id) => {
                const p = PLANT_INFO[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPlantStage(id);
                      setFeedback(`[${p.name} - ${p.habitat}] ${p.tip}`);
                    }}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      plantStage === id
                        ? "border-emerald-400 bg-emerald-500/25 text-white"
                        : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div className="text-xs font-extrabold">
                      {id}단계. {p.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {p.habitat}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p>
              • 잎과 잎맥 특징:{" "}
              <strong className="text-emerald-300">{info.venation}</strong>
            </p>
            <p>
              • 줄기·뿌리 특징:{" "}
              <strong className="text-amber-200">{info.rootAndStem}</strong>
            </p>
            <p className="inline-flex items-center gap-1 pt-1">
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              24시간 물 증발량:{" "}
              <strong className="telemetry-num text-sky-300">
                {waterLossMl} mL
              </strong>
            </p>
            <p className="pt-1 text-[11px] leading-relaxed text-slate-400">
              {info.tip}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {plantStage}단계 {info.name} 물 증발량({waterLossMl}mL) 기록표에 저장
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
