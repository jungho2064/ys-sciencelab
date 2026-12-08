"use client";

import { useState } from "react";
import { Music, RotateCcw, Save, Volume2 } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  SoundWave3DCanvas,
  type SoundInstrument,
} from "./SoundWave3DCanvas";

function playWebAudioTone(freqHz: number, forceLevel: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freqHz;
    const amp = forceLevel === 3 ? 0.28 : forceLevel === 2 ? 0.16 : 0.07;
    gain.gain.setValueAtTime(amp, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
    setTimeout(() => {
      void ctx.close();
    }, 600);
  } catch {
    // Audio playback optional if muted/blocked
  }
}

export default function Grade3SoundModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [instrument, setInstrument] = useState<SoundInstrument>("xylophone");
  const [barLengthCm, setBarLengthCm] = useState<number>(15);
  const [strikeForce, setStrikeForce] = useState<number>(2);
  const [strikeNonce, setStrikeNonce] = useState<number>(0);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "실로폰 음판 길이(높낮이)와 치는 세기(큰 소리·작은 소리)를 바꾸고 [악기 치기]를 눌러 떨림의 변화를 관찰해 보세요!"
  );

  const pitchStep = config.simulateValue(barLengthCm);
  const noteName =
    barLengthCm <= 10
      ? "높은 도 (8단계)"
      : barLengthCm <= 15
        ? "솔 (5단계)"
        : barLengthCm <= 20
          ? "미 (3단계)"
          : "낮은 도 (1단계)";
  const forceLabel =
    strikeForce === 3
      ? "세게 치기 (큰 소리 · 떨림이 큼)"
      : strikeForce === 2
        ? "보통 세기 (보통 소리 · 중간 떨림)"
        : "약하게 치기 (작은 소리 · 떨림이 작음)";

  const handleStrike = (lenOverride?: number, forceOverride?: number) => {
    const len = lenOverride ?? barLengthCm;
    const force = forceOverride ?? strikeForce;
    const hz = len <= 10 ? 523 : len <= 15 ? 392 : len <= 20 ? 330 : 262;
    const step = config.simulateValue(len);
    setStrikeNonce((n) => n + 1);
    playWebAudioTone(hz, force);
    setFeedback(
      `음판 길이 ${len}cm (높낮이 ${step}단계), ${force === 3 ? "세게" : force === 2 ? "보통으로" : "약하게"} 쳤어요! 뒤쪽 물결의 큰 떨림(세기)과 촘촘함(높낮이)을 확인해 보세요.`
    );
  };

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === barLengthCm ? { ...pt, yValue: pitchStep } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: barLengthCm,
          simulatedY: pitchStep,
          recordedAt: nowIso,
          solute: `악기:${instrument}, 음계:${noteName}, 세기:${strikeForce}단계`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `음판 길이 ${barLengthCm}cm의 소리 높낮이(${noteName})가 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Volume2 className="h-3.5 w-3.5" />
            [4과07] 소리의 성질 전용 3D 실로폰·북·소리굽쇠 떨림 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            세게/약하게 치기(소리 세기)와 음판 길이(소리 높낮이) 3D 관찰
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
            <SoundWave3DCanvas
              instrument={instrument}
              barLengthCm={barLengthCm}
              strikeForce={strikeForce}
              strikeNonce={strikeNonce}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                소리 높낮이: {noteName}
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                소리 세기: {strikeForce === 3 ? "큰 소리" : strikeForce === 2 ? "보통 소리" : "작은 소리"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Instrument Selector */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Music className="h-3.5 w-3.5 text-sky-400" />
              1. 3D 소리 실험 악기 선택
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "xylophone", label: "실로폰 (높낮이)" },
                  { id: "drum", label: "북+좁쌀 (세기)" },
                  { id: "tuning-fork", label: "소리굽쇠 (떨림)" },
                ] as const
              ).map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => {
                    setInstrument(inst.id);
                    handleStrike();
                  }}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold ${
                    instrument === inst.id
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {inst.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bar Length (Frequency / Pitch) */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">
                2. 조작변인: 음판 길이 (짧을수록 높은 소리!)
              </span>
              <span className="telemetry-num text-sky-300">
                {barLengthCm} cm
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[10, 15, 20, 25].map((cm) => (
                <button
                  key={cm}
                  type="button"
                  onClick={() => {
                    setBarLengthCm(cm);
                    handleStrike(cm, strikeForce);
                  }}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    barLengthCm === cm
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {cm}cm
                </button>
              ))}
            </div>
          </div>

          {/* Strike Force (Loudness) */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              3. 치는 세기 (세게 칠수록 떨림이 커져 큰 소리!)
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[
                { v: 1, lbl: "약하게 (작은 소리)" },
                { v: 2, lbl: "보통 세기" },
                { v: 3, lbl: "세게 (큰 소리)" },
              ].map((f) => (
                <button
                  key={f.v}
                  type="button"
                  onClick={() => {
                    setStrikeForce(f.v);
                    handleStrike(barLengthCm, f.v);
                  }}
                  className={`rounded-xl border py-2 text-[11px] font-extrabold ${
                    strikeForce === f.v
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {f.lbl}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleStrike()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-sky-400"
          >
            <Volume2 className="h-4 w-4" />
            악기 쳐서 소리·떨림 확인하기 ({noteName})
          </button>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="font-bold text-amber-200">{forceLabel}</p>
            <p className="mt-1 text-[11px] text-slate-400">
              세게 칠수록 물체가 크게 떨려 큰 소리가 나고, 음판이 짧을수록
              높은 소리가 납니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            길이 {barLengthCm}cm 높낮이({pitchStep}단계) 기록표에 저장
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
