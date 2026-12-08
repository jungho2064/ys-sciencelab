"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Flame,
  FlaskConical,
  RefreshCw,
  RotateCcw,
  Save,
  Scale,
} from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  calculateMaxDissolvableSpoons,
  type SoluteType,
  type WaterVolumeMl,
} from "../sample-dissolution/config";
import { Dissolution3DCanvas } from "./Dissolution3DCanvas";

export default function Grade5DissolutionModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [tempC, setTempC] = useState<number>(40);
  const [solute, setSolute] = useState<SoluteType>("설탕");
  const [spoons, setSpoons] = useState<number>(6);
  const [waterVolumeMl, setWaterVolumeMl] = useState<WaterVolumeMl>(50);
  const [isStirring, setIsStirring] = useState<boolean>(true);
  const [showTomato, setShowTomato] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "물의 온도, 용질 종류(설탕·소금·백반), 숟가락 수를 바꾸며 녹은 양과 전자저울 질량, 방울토마토 뜨기를 함께 관찰해 보세요!"
  );

  const maxDissolvable = calculateMaxDissolvableSpoons(
    tempC,
    solute,
    waterVolumeMl
  );
  const dissolvedSpoons = Math.min(spoons, maxDissolvable);
  const excessSpoons = Math.max(0, spoons - maxDissolvable);
  const totalMassG = waterVolumeMl + spoons * 5;
  const concPer50Ml = dissolvedSpoons / (waterVolumeMl === 100 ? 2 : 1);
  const tomatoStatus =
    concPer50Ml >= 5.5
      ? "진한 용액 → 수면 위로 둥둥 뜸"
      : concPer50Ml >= 3
        ? "중간 농도 → 물 중간에 떠 있음"
        : "묽은 용액 → 바닥에 가라앉음";
  const dissolveSpeedLabel = isStirring
    ? tempC >= 60
      ? "매우 빠름 (뜨거운 물 + 젓기)"
      : "빠름 (교반 막대로 젓는 중)"
    : "느림 (젓지 않음)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - tempC) < Math.abs(best.xValue - tempC) ? pt : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: dissolvedSpoons } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: tempC,
          simulatedY: dissolvedSpoons,
          recordedAt: nowIso,
          solute,
          waterVolumeMl,
          spoons,
          excessSpoons,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `${nearest.xValue}°C(${solute}, 물 ${waterVolumeMl}mL)에서 완전히 녹은 양 ${dissolvedSpoons}숟가락이 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <FlaskConical className="h-3.5 w-3.5" />
            [6과03] 용해와 용액 전용 3D 비커·가열판·교반막대·전자저울 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            설탕·소금·백반 용해도 비교 및 용액 진하기(방울토마토 뜨기)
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
            <Dissolution3DCanvas
              tempC={tempC}
              solute={solute}
              spoons={spoons}
              waterVolumeMl={waterVolumeMl}
              dissolvedSpoons={dissolvedSpoons}
              excessSpoons={excessSpoons}
              isStirring={isStirring}
              showTomato={showTomato}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-orange-300">
                온도: {tempC}°C
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                녹은 양: {dissolvedSpoons}숟가락 (남음 {excessSpoons})
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                전자저울: {totalMassG.toFixed(1)} g
              </span>
            </div>
          </div>

          {waterVolumeMl === 100 && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              통제변인 점검! 물의 양이 100mL로 바뀌어 있어 50mL 기준 실험과
              공정하게 비교되지 않을 수 있어요.
            </div>
          )}

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Solute Type */}
          <div>
            <p className="text-xs font-extrabold text-slate-300">
              1. 용질 종류 (소금 · 설탕 · 백반 용해도 차이 비교)
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(["설탕", "소금", "백반"] as SoluteType[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSolute(s)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    solute === s
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Temperature */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                2. 조작변인: 가열 장치 물의 온도
              </span>
              <span className="telemetry-num rounded-md bg-orange-500/20 px-2 py-0.5 text-orange-200">
                {tempC}°C
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="mt-1.5 w-full accent-orange-400"
            />
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[20, 40, 60, 80].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTempC(t)}
                  className={`rounded-lg border py-1 text-xs font-extrabold ${
                    tempC === t
                      ? "border-orange-400 bg-orange-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {t}°C
                </button>
              ))}
            </div>
          </div>

          {/* Spoons & Water Volume */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-300">넣는 숟가락</span>
                <span className="telemetry-num text-emerald-300">
                  {spoons}숟가락
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={spoons}
                onChange={(e) => setSpoons(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-400"
              />
            </div>

            <div>
              <p className="text-xs font-extrabold text-slate-300">
                물의 양 (통제변인)
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {([50, 100] as WaterVolumeMl[]).map((vol) => (
                  <button
                    key={vol}
                    type="button"
                    onClick={() => setWaterVolumeMl(vol)}
                    className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                      waterVolumeMl === vol
                        ? "border-sky-400 bg-sky-500/25 text-white"
                        : "border-white/10 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {vol}mL
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stirring Rod & Cherry Tomato Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsStirring((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                isStirring
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-white/10 bg-slate-900 text-slate-300"
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              교반 막대 {isStirring ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setShowTomato((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                showTomato
                  ? "border-rose-400 bg-rose-500/20 text-rose-100"
                  : "border-white/10 bg-slate-900 text-slate-300"
              }`}
            >
              🍅 방울토마토 {showTomato ? "넣음" : "뺌"}
            </button>
          </div>

          {/* Live Readout */}
          <div className="space-y-1 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs text-slate-300">
            <p className="inline-flex items-center gap-1.5 font-extrabold text-white">
              <Scale className="h-3.5 w-3.5 text-emerald-400" />
              용해 전후 질량 보존: 물 {waterVolumeMl}g + {solute} {spoons * 5}g ={" "}
              <span className="telemetry-num text-emerald-300">
                {totalMassG}g
              </span>
            </p>
            <p>• 용해 속도: {dissolveSpeedLabel}</p>
            <p>
              • 진하기(방울토마토):{" "}
              <strong className="text-rose-300">{tomatoStatus}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            {tempC}°C 녹은 양({dissolvedSpoons}숟가락) 기록표에 저장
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
