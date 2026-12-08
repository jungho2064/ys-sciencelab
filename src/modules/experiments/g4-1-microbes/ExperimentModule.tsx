"use client";

import { useState } from "react";
import { Eye, Focus, Microscope, RotateCcw, Save } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  Microscope3DCanvas,
  type MicrobeSpecimen,
} from "./Microscope3DCanvas";

const SPECIMEN_META: Record<
  MicrobeSpecimen,
  { name: string; kingdom: string; structureTip: string }
> = {
  mold: {
    name: "곰팡이",
    kingdom: "균류 · 실체(×20~×40) 권장",
    structureTip: "실체 현미경 저배율(×20~×40)로 입체적인 실 모양 균사와 둥근 포자낭을 관찰하기 좋아요.",
  },
  spirogyra: {
    name: "해캄",
    kingdom: "원생생물 · 광학(×40~×400)",
    structureTip:
      "광학 현미경(×100~×400)으로 마디가 있는 원통형 세포 속 초록색 나선형 엽록체를 관찰할 수 있어요.",
  },
  paramecium: {
    name: "짚신벌레",
    kingdom: "원생생물 · 광학(×40~×400)",
    structureTip:
      "광학 현미경(×100~×400)으로 짚신 모양 몸 가장자리의 섬모, 가운데 핵, 수축포를 관찰할 수 있어요.",
  },
};

export default function Grade4MicrobesModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [specimen, setSpecimen] = useState<MicrobeSpecimen>("spirogyra");
  const [magnification, setMagnification] = useState<number>(100);
  const [focusValue, setFocusValue] = useState<number>(40);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "곰팡이(실체 현미경 ×20~×40)와 해캄·짚신벌레(광학 현미경 ×40~×400) 표본을 고르고 배율과 초점을 맞춰 관찰하세요!"
  );

  const sharpnessPct = Math.max(
    0,
    Math.round(100 - Math.abs(focusValue - 60) * 2.4)
  );
  const apparentSizeMm = config.simulateValue(magnification);
  const meta = SPECIMEN_META[specimen];

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === magnification ? { ...pt, yValue: apparentSizeMm } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: magnification,
          simulatedY: apparentSizeMm,
          recordedAt: nowIso,
          solute: `${meta.name}(${meta.kingdom}), 선명도:${sharpnessPct}%`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `×${magnification} 배율에서 관찰한 ${meta.name}의 겉보기 크기(${apparentSizeMm}mm)가 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-200">
            <Microscope className="h-3.5 w-3.5" />
            [4과12] 다양한 생물과 우리 생활 전용 3D 현미경 관찰대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            실체(×20)·광학(×40~×400) 현미경으로 곰팡이·해캄·짚신벌레 관찰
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
            <Microscope3DCanvas
              specimen={specimen}
              magnification={magnification}
              focusValue={focusValue}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                표본: {meta.name} ({meta.kingdom})
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                배율: ×{magnification}
              </span>
              <span
                className={`telemetry-num rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  sharpnessPct >= 90
                    ? "bg-emerald-500/90 text-slate-950"
                    : "bg-amber-500/90 text-slate-950"
                }`}
              >
                초점 선명도: {sharpnessPct}%
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3 text-sm font-bold text-emerald-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Specimen Selector */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Eye className="h-3.5 w-3.5 text-emerald-400" />
              1. 관찰할 미생물 프레파라트 표본 선택
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(["mold", "spirogyra", "paramecium"] as MicrobeSpecimen[]).map(
                (id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSpecimen(id);
                      setFeedback(
                        `[${SPECIMEN_META[id].name}(${SPECIMEN_META[id].kingdom})] ${SPECIMEN_META[id].structureTip}`
                      );
                    }}
                    className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                      specimen === id
                        ? "border-emerald-400 bg-emerald-500/25 text-white"
                        : "border-white/10 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {SPECIMEN_META[id].name}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Magnification Objective Selector */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2. 조작변인: 초등 현미경 표준 배율 (실체 ×20 · 광학 ×40/×100/×400)
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[20, 40, 100, 400].map((mag) => (
                <button
                  key={mag}
                  type="button"
                  onClick={() => setMagnification(mag)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    magnification === mag
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  ×{mag}
                </button>
              ))}
            </div>
          </div>

          {/* Coarse / Fine Focus Knob Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Focus className="h-3.5 w-3.5 text-amber-400" />
                3. 조동·미동 나사 (재물대 높이·초점 맞추기)
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                선명도 {sharpnessPct}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={2}
              value={focusValue}
              onChange={(e) => setFocusValue(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>재물대 낮음 (흐림)</span>
              <span className="font-bold text-emerald-300">최적 초점 부근</span>
              <span>재물대 높음 (흐림)</span>
            </div>
          </div>

          {/* Biological Observation Guide */}
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-white">
              {meta.name} ({meta.kingdom}) 3D 구조 관찰 포인트
            </p>
            <p className="leading-relaxed">{meta.structureTip}</p>
            <p className="pt-1">
              • 현재 시야 속 겉보기 크기:{" "}
              <strong className="telemetry-num text-sky-300">
                {apparentSizeMm} mm
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            ×{magnification} 배율 겉보기 크기({apparentSizeMm}mm) 기록표에 저장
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
