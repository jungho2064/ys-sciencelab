"use client";

import { useState } from "react";
import { Compass, Pause, Play, RotateCcw, Save } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  AnimalHabitat3DCanvas,
  type AnimalType,
} from "./AnimalHabitat3DCanvas";

const ANIMAL_SPECS: Record<
  AnimalType,
  { name: string; habitat: string; organ: string; dist10s: number; tip: string }
> = {
  1: {
    name: "개구리",
    habitat: "땅 · 물가 (양서류)",
    organ: "긴 뒷다리 + 물갈퀴",
    dist10s: 12,
    tip: "땅에서는 긴 뒷다리로 힘차게 뛰고, 물속에서는 발가락 사이 물갈퀴로 헤엄쳐요.",
  },
  2: {
    name: "물고기",
    habitat: "물속 (강·바다)",
    organ: "유선형 몸 + 꼬리지느러미",
    dist10s: 35,
    tip: "물 저항을 줄이는 유선형 몸매와 꼬리지느러미를 좌우로 흔들어 빠르게 헤엄쳐요.",
  },
  3: {
    name: "잠자리 (곤충)",
    habitat: "하늘 · 풀숲",
    organ: "얇고 가벼운 4개 날개",
    dist10s: 85,
    tip: "가슴에 달린 4개의 투명한 날개를 빠르게 퍼덕여 공중에 멈추거나 방향을 꺾어요.",
  },
  4: {
    name: "매 (새)",
    habitat: "높은 하늘",
    organ: "깃털로 덮인 넓은 양날개",
    dist10s: 220,
    tip: "속이 빈 가벼운 뼈와 크고 튼튼한 깃털 날개로 바람을 타고 아주 멀리 빠르게 날아요.",
  },
};

export default function Grade3AnimalsModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalType>(2);
  const [isMoving, setIsMoving] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "개구리·물고기·잠자리·매 중 관찰할 동물을 선택하면 3D 서식지(땅·물·하늘)에서 해당 동물이 크게 강조되며 이동 기관의 움직임을 관찰할 수 있어요!"
  );

  const spec = ANIMAL_SPECS[selectedAnimal];

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      Math.round(pt.xValue) === selectedAnimal
        ? { ...pt, yValue: spec.dist10s }
        : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: selectedAnimal,
          simulatedY: spec.dist10s,
          recordedAt: nowIso,
          solute: `${spec.name} (${spec.organ})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${selectedAnimal}번 ${spec.name}의 10초간 이동 거리(${spec.dist10s}m)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Compass className="h-3.5 w-3.5" />
            [4과02] 동물의 생활 전용 3D 땅·물·하늘 서식지 관찰실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            개구리·물고기·잠자리·매의 생김새(물갈퀴·지느러미·날개)와 이동 방식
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
            <AnimalHabitat3DCanvas
              selectedAnimal={selectedAnimal}
              isMoving={isMoving}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                강조 동물: {spec.name} ({spec.habitat})
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                10초 이동 거리: {spec.dist10s} m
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
              1. 조작변인: 관찰할 서식지 동물 선택 (3D 강조 확대)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {([1, 2, 3, 4] as AnimalType[]).map((id) => {
                const s = ANIMAL_SPECS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedAnimal(id);
                      setFeedback(`[${s.name} - ${s.habitat}] ${s.tip}`);
                    }}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      selectedAnimal === id
                        ? "border-amber-400 bg-amber-500/20 text-white"
                        : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div className="text-xs font-extrabold">
                      {id}. {s.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {s.habitat}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsMoving((v) => !v)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-extrabold text-slate-200 hover:bg-white/10"
          >
            {isMoving ? (
              <>
                <Pause className="h-3.5 w-3.5" /> 동물 움직임 잠시 멈추고 생김새 자세히 보기
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> 동물 이동 모습 다시 재생
              </>
            )}
          </button>

          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-amber-200">
              {spec.name}의 특징적 이동 기관: {spec.organ}
            </p>
            <p className="leading-relaxed">{spec.tip}</p>
            <p className="pt-1">
              • 10초 기준 이동 거리:{" "}
              <strong className="telemetry-num text-emerald-300">
                {spec.dist10s} m
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {selectedAnimal}번 {spec.name} 이동 거리({spec.dist10s}m) 기록표에 저장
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
