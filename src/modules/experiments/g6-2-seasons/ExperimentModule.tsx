"use client";

import { useState } from "react";
import { Compass, RotateCcw, Save, Sun } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { Seasons3DCanvas } from "./Seasons3DCanvas";

export default function Grade6SeasonsModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [solarAltitudeDeg, setSolarAltitudeDeg] = useState<number>(53);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "겨울(30°), 봄·가을(53°), 여름(76°)의 태양 남중 고도를 바꾸며 막대 그림자 길이와 빛이 비추는 면적(단위 면적당 에너지)을 비교해 보세요."
  );

  const altRad = (solarAltitudeDeg * Math.PI) / 180;
  const energyPct = Math.round(Math.sin(altRad) * 100);
  const shadowCm = Number((10 / Math.tan(altRad)).toFixed(1));
  const areaSpreadRatio = Number((1 / Math.sin(altRad)).toFixed(2));
  const seasonLabel =
    solarAltitudeDeg <= 38
      ? "겨울 (하지 대비 낮은 고도)"
      : solarAltitudeDeg <= 64
        ? "봄·가을 (춘분·추분)"
        : "여름 (하지 무렵 높은 고도)";

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - solarAltitudeDeg) <
      Math.abs(best.xValue - solarAltitudeDeg)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: energyPct } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: solarAltitudeDeg,
          simulatedY: energyPct,
          recordedAt: nowIso,
          solute: `그림자 ${shadowCm}cm, 빛면적 ${areaSpreadRatio}배`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `태양 고도 ${nearest.xValue}° 구간의 단위 면적당 태양 에너지(${energyPct}%)를 모둠 기록표에 저장했어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Sun className="h-3.5 w-3.5" />
            [6과13] 계절의 변화 전용 3D 23.5° 지구본·태양광 평행 광선 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            태양의 남중 고도에 따른 단위 면적당 태양 에너지와 그림자 길이 측정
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
            <Seasons3DCanvas
              solarAltitudeDeg={solarAltitudeDeg}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                남중 고도: {solarAltitudeDeg}°
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                단위 면적 에너지: {energyPct}%
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                막대 그림자: {shadowCm} cm
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/35 px-4 py-3 text-sm font-bold text-amber-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                조작변인: 태양의 남중 고도
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                {solarAltitudeDeg}°
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={80}
              step={1}
              value={solarAltitudeDeg}
              onChange={(e) => setSolarAltitudeDeg(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
          </div>

          <div>
            <p className="text-xs font-extrabold text-slate-300">
              우리나라 계절별 대표 남중 고도 바로가기
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                { deg: 30, label: "겨울 동지 (30°)" },
                { deg: 45, label: "늦가을·초봄 (45°)" },
                { deg: 60, label: "늦봄·초가을 (60°)" },
                { deg: 76, label: "여름 하지 (76°)" },
              ].map((preset) => (
                <button
                  key={preset.deg}
                  type="button"
                  onClick={() => setSolarAltitudeDeg(preset.deg)}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                    solarAltitudeDeg === preset.deg
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">
                단위 면적 에너지
              </div>
              <div className="telemetry-num mt-1 text-lg font-black text-amber-300">
                {energyPct}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">
                10cm 막대 그림자
              </div>
              <div className="telemetry-num mt-1 text-lg font-black text-sky-300">
                {shadowCm}cm
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-2.5">
              <div className="text-[11px] font-bold text-slate-400">
                빛 퍼짐 넓이
              </div>
              <div className="telemetry-num mt-1 text-lg font-black text-rose-300">
                {areaSpreadRatio}배
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/85 p-3 text-xs text-slate-300">
            <p className="font-extrabold text-amber-200">{seasonLabel}</p>
            <p className="mt-1 leading-relaxed">
              지구 자전축이 <strong>23.5°</strong> 기울어진 채 공전하기 때문에
              태양의 남중 고도가 달라집니다. 고도가 높을수록 같은 태양광이 좁은
              면적에 집중되어 기온이 높아집니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            남중 고도 {solarAltitudeDeg}° 에너지({energyPct}%) 기록표에 저장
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
