"use client";

import { useState } from "react";
import { Compass, Moon, RotateCcw, Save, Sparkles, Telescope } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  NightSkyDome3DCanvas,
  type TelescopeTarget,
} from "./NightSkyDome3DCanvas";

function TelescopeEyepieceCard({
  target,
  lunarDay,
}: {
  target: TelescopeTarget;
  lunarDay: number;
}) {
  const litPct = Math.round(
    ((1 - Math.cos(((lunarDay - 1) / 29.5) * Math.PI * 2)) / 2) * 100
  );

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/90 p-3">
      <svg width={68} height={68} viewBox="0 0 68 68" className="shrink-0">
        <circle cx={34} cy={34} r={31} fill="#020617" stroke="#38bdf8" strokeWidth={2} />
        {target === "moon" && (
          <>
            <circle cx={34} cy={34} r={20} fill="#1e293b" />
            <circle
              cx={34}
              cy={34}
              r={20}
              fill="#fef08a"
              opacity={Math.max(0.15, litPct / 100)}
            />
            <circle cx={28} cy={29} r={4} fill="#ca8a04" opacity={0.45} />
            <circle cx={40} cy={38} r={5} fill="#ca8a04" opacity={0.4} />
          </>
        )}
        {target === "saturn" && (
          <>
            <ellipse
              cx={34}
              cy={34}
              rx={25}
              ry={7}
              fill="none"
              stroke="#fde68a"
              strokeWidth={4}
              transform="rotate(-18 34 34)"
            />
            <circle cx={34} cy={34} r={12} fill="#fcd34d" />
          </>
        )}
        {target === "jupiter" && (
          <>
            <circle cx={34} cy={34} r={17} fill="#fb923c" />
            <rect x={18} y={27} width={32} height={4} fill="#fed7aa" rx={2} />
            <rect x={18} y={37} width={32} height={4} fill="#c2410c" rx={2} />
            <circle cx={40} cy={39} r={3} fill="#dc2626" />
          </>
        )}
        {target === "polaris" && (
          <>
            <circle cx={34} cy={34} r={9} fill="#fef08a" />
            <line x1={34} y1={14} x2={34} y2={54} stroke="#fef08a" strokeWidth={2} />
            <line x1={14} y1={34} x2={54} y2={34} stroke="#fef08a" strokeWidth={2} />
          </>
        )}
      </svg>
      <div className="text-xs">
        <div className="font-extrabold text-sky-200">
          천체 망원경 확대 시야:{" "}
          {target === "moon"
            ? `음력 ${lunarDay}일 달 (밝기 ${litPct}%)`
            : target === "saturn"
              ? "토성 (얼음·암석 고리)"
              : target === "jupiter"
                ? "목성 (줄무늬·대적점)"
                : "북극성 (북쪽 하늘 기준 별)"}
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          {target === "moon"
            ? "달 표면의 어두운 바다와 충돌 구덩이(크레이터)를 관찰할 수 있어요."
            : target === "saturn"
              ? "행성인 토성은 태양 빛을 반사하며 아름다운 고리를 가지고 있어요."
              : target === "jupiter"
                ? "태양계에서 가장 큰 행성인 목성의 가로 줄무늬가 또렷이 보여요."
                : "북두칠성과 카시오페이아자리가 북극성 주위를 반시계 방향으로 돌아요."}
        </p>
      </div>
    </div>
  );
}

export default function Grade4NightSkyModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [observeHour, setObserveHour] = useState<number>(21);
  const [azimuthDeg, setAzimuthDeg] = useState<number>(180);
  const [lunarDay, setLunarDay] = useState<number>(15);
  const [target, setTarget] = useState<TelescopeTarget>("moon");
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>(
    "관측 시각(19시~04시), 방위각(북·동·남·서), 음력 날짜를 조절하며 천구 돔 위 달·북두칠성·카시오페이아자리와 행성을 관측해 보세요!"
  );

  const litPct = config.simulateValue(lunarDay);
  const displayHour = observeHour >= 24 ? `새벽 ${observeHour - 24}시` : `밤 ${observeHour}시`;

  const handleSelectTarget = (next: TelescopeTarget) => {
    setTarget(next);
    if (next === "polaris") setAzimuthDeg(0);
    else if (next === "saturn") setAzimuthDeg(150);
    else if (next === "jupiter") setAzimuthDeg(215);
    else setAzimuthDeg(180);
  };

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - lunarDay) < Math.abs(best.xValue - lunarDay)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: litPct } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: lunarDay,
          simulatedY: litPct,
          recordedAt: nowIso,
          solute: `${displayHour}, 방위각 ${azimuthDeg}°, 대상:${target}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setFeedback(
      `음력 ${nearest.xValue}일 달의 밝은 비율(${litPct}%)이 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-extrabold text-indigo-200">
            <Telescope className="h-3.5 w-3.5" />
            [4과13] 밤하늘 관찰 전용 3D 천구 돔·천체 망원경 관측소
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            관측 시각·방위각에 따른 달·북두칠성·카시오페이아자리 회전 및 행성 관측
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
            <NightSkyDome3DCanvas
              observeHour={observeHour}
              azimuthDeg={azimuthDeg}
              lunarDay={lunarDay}
              target={target}
              resetViewNonce={resetViewNonce}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                관측 시각: {displayHour}
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                망원경 방위각: {azimuthDeg}°
              </span>
              <span className="telemetry-num rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                달 밝기: {litPct}%
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-400/25 bg-indigo-950/35 px-4 py-3 text-sm font-bold text-indigo-100">
            {feedback}
          </div>
        </div>

        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Telescope Target Quick Aim */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              1. 망원경 관측 천체 조준
            </p>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: "moon", label: "달" },
                  { id: "polaris", label: "북극성" },
                  { id: "saturn", label: "토성" },
                  { id: "jupiter", label: "목성" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTarget(t.id)}
                  className={`rounded-xl border py-1.5 text-xs font-extrabold ${
                    target === t.id
                      ? "border-sky-400 bg-sky-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Observation Hour (Constellation rotation & Moon arc) */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">2. 관측 시각 (별자리 회전·달 이동)</span>
              <span className="telemetry-num text-sky-300">{displayHour}</span>
            </div>
            <input
              type="range"
              min={19}
              max={28}
              step={1}
              value={observeHour}
              onChange={(e) => setObserveHour(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-400"
            />
          </div>

          {/* Azimuth Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                3. 망원경 방위각 (0°북 · 90°동 · 180°남 · 270°서)
              </span>
              <span className="telemetry-num text-amber-200">{azimuthDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={azimuthDeg}
              onChange={(e) => setAzimuthDeg(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>

          {/* Lunar Day */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Moon className="h-3.5 w-3.5 text-amber-300" />
                4. 조작변인: 음력 날짜 (달의 모양)
              </span>
              <span className="telemetry-num text-emerald-300">
                음력 {lunarDay}일
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-5 gap-1">
              {[2, 8, 15, 22, 28].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setLunarDay(d)}
                  className={`rounded-lg border py-1 text-xs font-extrabold ${
                    lunarDay === d
                      ? "border-amber-400 bg-amber-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  {d}일
                </button>
              ))}
            </div>
          </div>

          <TelescopeEyepieceCard target={target} lunarDay={lunarDay} />

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            음력 {lunarDay}일 달 밝기({litPct}%) 기록표에 저장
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
