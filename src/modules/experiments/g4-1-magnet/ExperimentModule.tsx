"use client";

import { useState } from "react";
import { Compass, Magnet, RotateCcw, Save, Sparkles } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  MagnetLab3DCanvas,
  type MagnetShape,
  type PoleRelation,
} from "./MagnetLab3DCanvas";

export default function Grade4MagnetModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [magnetShape, setMagnetShape] = useState<MagnetShape>("bar");
  const [poleRelation, setPoleRelation] =
    useState<PoleRelation>("attract-clips");
  const [distanceCm, setDistanceCm] = useState<number>(1);
  const [showFilings, setShowFilings] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "자석 종류(막대·말굽), 극 배치(인력·척력), 거리를 조절하며 클립 이동, 철가루 자기력선, 주변 4개 나침반 바늘의 회전을 관찰해 보세요!"
  );

  const attachedClips = config.simulateValue(distanceCm);

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === distanceCm ? { ...pt, yValue: attachedClips } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: distanceCm,
          simulatedY: attachedClips,
          recordedAt: nowIso,
          solute: `${magnetShape === "bar" ? "막대자석" : "말굽자석"} (${poleRelation})`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `자석 거리 ${distanceCm}cm에서 붙은 클립 수(${attachedClips}개)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Magnet className="h-3.5 w-3.5" />
            [4과09] 자석의 이용 전용 3D 자기력선·나침반·인력/척력 실험대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            막대·말굽자석 극 배치와 거리에 따른 클립·철가루·나침반 변화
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
            <MagnetLab3DCanvas
              magnetShape={magnetShape}
              poleRelation={poleRelation}
              distanceCm={distanceCm}
              showFilings={showFilings}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                자석 거리: {distanceCm} cm
              </span>
              {poleRelation === "attract-clips" ? (
                <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                  붙은 철 클립: {attachedClips} 개
                </span>
              ) : (
                <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                  {poleRelation === "ns-attract"
                    ? "N ↔ S: 서로 끌어당김 (인력)"
                    : "N ↔ N: 서로 밀어냄 (척력)"}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Magnet Shape */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 자석 종류 선택 (3D 모양 및 자기장 분포 변화)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMagnetShape("bar")}
                className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                  magnetShape === "bar"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                막대자석 (N - S)
              </button>
              <button
                type="button"
                onClick={() => setMagnetShape("horseshoe")}
                className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                  magnetShape === "horseshoe"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                말굽자석 (U자형)
              </button>
            </div>
          </div>

          {/* Interaction Mode */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              2. 실험 대상 선택 (클립 인력 vs 자석 극 인력·척력)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "attract-clips", label: "철 클립 당기기" },
                  { id: "ns-attract", label: "N-S 인력" },
                  { id: "nn-repel", label: "N-N 척력" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPoleRelation(m.id)}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold transition ${
                    poleRelation === m.id
                      ? "border-rose-400 bg-rose-500/20 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Distance Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">3. 조작변인: 자석과의 거리</span>
              <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                {distanceCm} cm
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={distanceCm}
              onChange={(e) => setDistanceCm(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
            <div className="mt-1.5 grid grid-cols-5 gap-1">
              {[0, 1, 2, 3, 4].map((cm) => (
                <button
                  key={cm}
                  type="button"
                  onClick={() => setDistanceCm(cm)}
                  className={`rounded-lg border py-1 text-xs font-extrabold ${
                    distanceCm === cm
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {cm}cm
                </button>
              ))}
            </div>
          </div>

          {/* Iron Filings Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              철가루 자기력선 배열 보기
            </span>
            <button
              type="button"
              onClick={() => setShowFilings((v) => !v)}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                showFilings
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              {showFilings ? "철가루 ON" : "OFF"}
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="inline-flex items-center gap-1.5 font-extrabold text-sky-200">
              <Compass className="h-3.5 w-3.5" />
              나침반 바늘 회전 관찰 포인트
            </p>
            <p className="mt-1 leading-relaxed">
              자석을 좌우로 움직이면 주변 4개 나침반의 빨간 바늘(N극)이 자기력선
              방향(자석 N극→S극)을 따라 실시간으로 회전합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            거리 {distanceCm}cm 붙은 클립({attachedClips}개) 기록표에 저장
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
