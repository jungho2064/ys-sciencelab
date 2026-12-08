"use client";

import { useState } from "react";
import {
  Droplets,
  Flame,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Save,
  Waves,
} from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  LandChange3DCanvas,
  type LandSceneMode,
  type WaterFlowLevel,
} from "./LandChange3DCanvas";

export default function Grade4LandChangeModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [sceneMode, setSceneMode] = useState<LandSceneMode>("stream-table");
  const [slopeAngleDeg, setSlopeAngleDeg] = useState<number>(20);
  const [waterFlow, setWaterFlow] = useState<WaterFlowLevel>("normal");
  const [isActive, setIsActive] = useState<boolean>(false);
  const [actionNonce, setActionNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "유수대 경사도와 물의 양을 조절한 뒤 [물 흘려보내기 ▶]를 눌러 상류 침식 골짜기와 하류 퇴적 지형을 관찰하세요. 화산·지진 모형도 전환할 수 있어요!"
  );

  const flowMult =
    waterFlow === "high" ? 1.35 : waterFlow === "low" ? 0.65 : 1.0;
  const erosionDepthMm = Math.round(config.simulateValue(slopeAngleDeg) * flowMult);
  const deltaWidthCm = Number((4.5 + (slopeAngleDeg / 10) * 2.2 * flowMult).toFixed(1));

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === slopeAngleDeg ? { ...pt, yValue: erosionDepthMm } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: slopeAngleDeg,
          simulatedY: erosionDepthMm,
          recordedAt: nowIso,
          solute: `유량:${waterFlow}, 퇴적폭:${deltaWidthCm}cm, 모드:${sceneMode}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `유수대 경사도 ${slopeAngleDeg}°의 침식 깊이(${erosionDepthMm}mm)가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Mountain className="h-3.5 w-3.5" />
            [4과11] 땅의 변화 전용 3D 유수대·화산 분출·지진 단층 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            경사도·물의 양에 따른 침식·운반·퇴적 지형 및 화산·지진 모형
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
            <LandChange3DCanvas
              sceneMode={sceneMode}
              slopeAngleDeg={slopeAngleDeg}
              waterFlow={waterFlow}
              isActive={isActive}
              actionNonce={actionNonce}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              {sceneMode === "stream-table" ? (
                <>
                  <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                    경사도: {slopeAngleDeg}°
                  </span>
                  <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                    상류 침식 깊이: {erosionDepthMm} mm
                  </span>
                  <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                    하류 퇴적 폭: {deltaWidthCm} cm
                  </span>
                </>
              ) : (
                <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-rose-300">
                  {sceneMode === "volcano"
                    ? "화산 활동: 용암·화산재 분출 모형"
                    : "지진 활동: 단층 어긋남·지진파 전파"}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* 3 Geological Models */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 3D 지형 변화 실험 장치 선택
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSceneMode("stream-table");
                  setIsActive(false);
                }}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-extrabold ${
                  sceneMode === "stream-table"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Droplets className="h-3.5 w-3.5 text-sky-300" />
                유수대 (침식·퇴적)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSceneMode("volcano");
                  setIsActive(true);
                  setFeedback("화산 모형이 분출하며 용암과 화산재가 지표면을 덮는 모습을 관찰하세요!");
                }}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-extrabold ${
                  sceneMode === "volcano"
                    ? "border-orange-400 bg-orange-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-orange-300" />
                화산 분출
              </button>
              <button
                type="button"
                onClick={() => {
                  setSceneMode("earthquake");
                  setIsActive(true);
                  setFeedback("지각에 큰 힘이 쌓여 단층이 어긋나며 지진파가 퍼지는 모습을 관찰하세요!");
                }}
                className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-extrabold ${
                  sceneMode === "earthquake"
                    ? "border-rose-400 bg-rose-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                <Waves className="h-3.5 w-3.5 text-rose-300" />
                지진 단층
              </button>
            </div>
          </div>

          {/* Slope Angle Control */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">2. 조작변인: 유수대 경사도</span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {slopeAngleDeg}°
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[10, 20, 30, 40].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => {
                    setSceneMode("stream-table");
                    setSlopeAngleDeg(deg);
                    setIsActive(false);
                    setActionNonce((n) => n + 1);
                  }}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    slopeAngleDeg === deg
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          {/* Water Flow Control */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              3. 흘려보내는 물의 양 (통제 기준: 보통)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "low", label: "적음 (150mL)" },
                  { id: "normal", label: "보통 (300mL)" },
                  { id: "high", label: "많음 (500mL)" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setWaterFlow(f.id);
                    setActionNonce((n) => n + 1);
                  }}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold ${
                    waterFlow === f.id
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Run / Reset */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsActive((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
            >
              {isActive ? (
                <>
                  <Pause className="h-4 w-4" /> 멈춤
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {sceneMode === "stream-table"
                    ? "물 흘려보내기"
                    : sceneMode === "volcano"
                      ? "화산 분출"
                      : "지진 발생"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setActionNonce((n) => n + 1);
                setFeedback("모래 언덕을 평평하게 다시 다졌습니다.");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              모래 다지기
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            경사도 {slopeAngleDeg}° 침식 깊이({erosionDepthMm}mm) 기록표에 저장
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
