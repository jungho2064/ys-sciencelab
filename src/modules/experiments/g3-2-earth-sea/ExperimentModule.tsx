"use client";

import { useState } from "react";
import { Globe, RotateCcw, Save, Waves, Wind } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import { EarthCoast3DCanvas, type TideState } from "./EarthCoast3DCanvas";

export default function Grade3EarthSeaModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [tide, setTide] = useState<TideState>("low");
  const [showAtmosphere, setShowAtmosphere] = useState<boolean>(true);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "왼쪽 3D 지구 모형에서 육지(29%)·바다(71%)·공기층을 확인하고, 오른쪽 해안 단면에서 밀물과 썰물에 따른 갯벌·해안·섬 지형을 비교해 보세요!"
  );

  const handleSaveAllRatios = () => {
    const nowIso = new Date().toISOString();
    const nextPoints = groupRecord.dataPoints.map((pt) => ({
      ...pt,
      yValue: config.simulateValue(pt.xValue),
    }));

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        { xValue: 1, simulatedY: 29, recordedAt: nowIso, solute: "육지 면적 29%" },
        { xValue: 2, simulatedY: 71, recordedAt: nowIso, solute: "바다 면적 71%" },
        { xValue: 3, simulatedY: 85, recordedAt: nowIso, solute: "썰물 갯벌 드러남 85%" },
        { xValue: 4, simulatedY: 95, recordedAt: nowIso, solute: "밀물 바닷물 덮임 95%" },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      "육지(29%) · 바다(71%) · 썰물 갯벌(85%) · 밀물 바닷물(95%) 관찰 비율이 모둠 기록표와 교사 대시보드에 저장됐어요!"
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-200">
            <Globe className="h-3.5 w-3.5" />
            [4과06] 지구의 모습(지구와 바다) 전용 3D 지구본·해안 단면 실험실
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            육지·바다 면적 비율(29% : 71%), 공기층 및 갯벌·해안·섬 지형 관찰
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
            <EarthCoast3DCanvas
              tide={tide}
              showAtmosphere={showAtmosphere}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-300">
                육지 29% : 바다 71%
              </span>
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-200">
                {tide === "low" ? "썰물: 갯벌·게 드러남" : "밀물: 바닷물이 갯벌 덮음"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-sky-950/35 px-4 py-3 text-sm font-bold text-sky-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Tide Toggle */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Waves className="h-3.5 w-3.5 text-sky-400" />
              1. 오른쪽 해안 단면: 밀물·썰물 전환 (갯벌 변화)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTide("low");
                  setFeedback(
                    "썰물이 되어 바닷물이 빠지자 넓은 갯벌이 드러나고 게·조개 등 갯벌 생물이 활동해요!"
                  );
                }}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  tide === "low"
                    ? "border-amber-400 bg-amber-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                썰물 (갯벌 드러남)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTide("high");
                  setFeedback(
                    "밀물이 되어 바닷물이 차오르면서 갯벌을 덮고 모래 해변과 섬 기슭까지 높아졌어요!"
                  );
                }}
                className={`rounded-xl border py-2 text-xs font-extrabold ${
                  tide === "high"
                    ? "border-sky-400 bg-sky-500/25 text-white"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                밀물 (바닷물 상승)
              </button>
            </div>
          </div>

          {/* Atmosphere Layer Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Wind className="h-4 w-4 text-sky-400" />
              왼쪽 지구본 공기층(대기권) 표시
            </span>
            <button
              type="button"
              onClick={() => setShowAtmosphere((v) => !v)}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                showAtmosphere
                  ? "bg-sky-500 text-slate-950"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              {showAtmosphere ? "공기층 ON" : "OFF"}
            </button>
          </div>

          {/* Land vs Sea Ratio Visual Bar */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-xs">
            <div className="font-extrabold text-white">
              지구 표면 육지 vs 바다 면적 비율 비교
            </div>
            <div className="flex h-4 overflow-hidden rounded-full bg-slate-800">
              <div
                className="flex items-center justify-center bg-emerald-500 text-[10px] font-black text-slate-950"
                style={{ width: "29%" }}
              >
                육지 29%
              </div>
              <div
                className="flex items-center justify-center bg-sky-500 text-[10px] font-black text-slate-950"
                style={{ width: "71%" }}
              >
                바다 71%
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              • 지구는 둥근 공 모양이며, 바다(71%)가 육지(29%)보다 훨씬 넓고
              투명한 공기층이 생물이 숨 쉴 수 있게 감싸고 있어요.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveAllRatios}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            육지(29%)·바다(71%)·썰물·밀물 비율 기록표에 저장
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
