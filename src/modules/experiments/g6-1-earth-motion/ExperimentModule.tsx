"use client";

import { useCallback, useState } from "react";
import { Globe, Moon, Pause, Play, RotateCcw, Save, Sparkles } from "lucide-react";
import { StandardExperimentWorkspace } from "@/components/lab/StandardExperimentWorkspace";
import type { ExperimentModuleProps } from "@/modules/experiments/types";
import {
  EarthMoon3DCanvas,
  SEASON_ORBIT_META,
  type OrbitSeason,
} from "./EarthMoon3DCanvas";

function getLunarPhaseName(day: number): string {
  if (day <= 2 || day >= 29) return "삭 (보이지 않음)";
  if (day <= 6) return "초승달 (오른쪽 얇게)";
  if (day <= 9) return "상현달 (오른쪽 반달)";
  if (day <= 13) return "차오르는 달";
  if (day <= 16) return "보름달 (둥근 달)";
  if (day <= 20) return "기우는 달";
  if (day <= 23) return "하현달 (왼쪽 반달)";
  return "그믐달 (왼쪽 얇게)";
}

/** Crisp 2D viewfinder showing how the Moon looks from Earth on given lunar day */
function MoonPhaseViewfinder({ lunarDay }: { lunarDay: number }) {
  const phase = ((lunarDay - 1) / 29) * Math.PI * 2; // 0=new, PI=full
  const litPct = Math.round(((1 - Math.cos(phase)) / 2) * 100);
  const r = 28;
  const cx = 36;
  const cy = 36;

  // Approximate lit crescent/gibbous path
  const isWaxing = phase <= Math.PI;
  const rx = Math.abs(Math.cos(phase)) * r;
  const sweepOuter = isWaxing ? 1 : 0;
  const sweepInner =
    isWaxing ? (phase < Math.PI / 2 ? 0 : 1) : phase < (Math.PI * 3) / 2 ? 0 : 1;

  const pathD =
    litPct <= 2
      ? ""
      : litPct >= 98
        ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`
        : `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepInner} ${cx} ${cy - r}`;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/90 p-3">
      <svg width={72} height={72} viewBox="0 0 72 72" className="shrink-0">
        <circle cx={cx} cy={cy} r={r} fill="#1e293b" stroke="#475569" strokeWidth={1.5} />
        {pathD && <path d={pathD} fill="#fef08a" />}
      </svg>
      <div className="text-xs">
        <div className="font-extrabold text-amber-200">
          음력 {lunarDay}일 · {getLunarPhaseName(lunarDay)}
        </div>
        <div className="mt-1 text-slate-300">
          지구에서 보이는 밝은 면적:{" "}
          <strong className="telemetry-num text-white">{litPct}%</strong>
        </div>
        <div className="mt-0.5 text-[11px] text-slate-400">
          달이 지구 주위를 서→동으로 공전해 모양이 변해요.
        </div>
      </div>
    </div>
  );
}

export default function Grade6EarthMotionModule({
  config,
  studentSession,
  groupRecord,
  onUpdateRecord,
}: ExperimentModuleProps) {
  const [season, setSeason] = useState<OrbitSeason>("spring");
  const [earthHour, setEarthHour] = useState<number>(12);
  const [lunarDay, setLunarDay] = useState<number>(15);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string>(
    "계절 공전 위치, 지구 자전 시각(낮/밤), 음력 날짜(달의 위상)를 바꿔 우주에서의 움직임을 관찰해 보세요."
  );

  const handleHourTick = useCallback((h: number) => {
    setEarthHour(h);
  }, []);

  const litPercent = config.simulateValue(lunarDay);
  const isKoreaDay = earthHour >= 6 && earthHour < 18;
  const seasonMeta = SEASON_ORBIT_META[season];

  const handleSaveToRecord = () => {
    const nowIso = new Date().toISOString();
    const nearest = groupRecord.dataPoints.reduce((best, pt) =>
      Math.abs(pt.xValue - lunarDay) < Math.abs(best.xValue - lunarDay)
        ? pt
        : best
    );

    const nextPoints = groupRecord.dataPoints.map((pt) =>
      pt.xValue === nearest.xValue ? { ...pt, yValue: litPercent } : pt
    );

    onUpdateRecord({
      dataPoints: nextPoints,
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: lunarDay,
          simulatedY: litPercent,
          recordedAt: nowIso,
          solute: `${seasonMeta.constellationName}, ${getLunarPhaseName(lunarDay)}`,
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: groupRecord.status === "completed" ? "completed" : "measuring",
    });

    setStatusMsg(
      `음력 ${nearest.xValue}일의 달 밝은 비율(${litPercent}%)이 모둠 기록표와 교사 대시보드에 저장됐어요!`
    );
  };

  const simulatorSlot = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-extrabold text-indigo-200">
            <Globe className="h-3.5 w-3.5" />
            [6과12] 지구와 달의 운동 전용 3D 태양계 공전·자전 천문대
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-white">
            태양-지구-달 3D 궤도와 낮·밤 / 계절 별자리 / 달의 위상 변화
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
            <EarthMoon3DCanvas
              season={season}
              earthHour={earthHour}
              lunarDay={lunarDay}
              autoRotate={autoRotate}
              resetViewNonce={resetViewNonce}
              onHourTick={handleHourTick}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-sky-200">
                한밤중 남쪽 별자리: {seasonMeta.constellationName}
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  isKoreaDay
                    ? "bg-amber-500/90 text-slate-950"
                    : "bg-indigo-950/90 text-indigo-200"
                }`}
              >
                우리나라 {earthHour}시 ({isKoreaDay ? "낮 ☀️" : "밤 🌙"})
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-400/25 bg-indigo-950/35 px-4 py-3 text-sm font-bold text-indigo-100">
            {statusMsg}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4 lg:col-span-5">
          {/* Season / Revolution */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              1. 지구의 공전 위치 (계절별 대표 별자리)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {(["spring", "summer", "autumn", "winter"] as OrbitSeason[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSeason(key)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold transition ${
                      season === key
                        ? "border-sky-400 bg-sky-500/20 text-white"
                        : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {SEASON_ORBIT_META[key].label}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Earth Rotation (Day & Night) */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-300">2. 지구 자전 (낮과 밤 · 빨간 핀: 우리나라)</span>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-amber-200 hover:bg-white/10"
              >
                {autoRotate ? (
                  <>
                    <Pause className="h-3 w-3" /> 정지
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> 자전 재생
                  </>
                )}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={23}
              step={1}
              value={earthHour}
              onChange={(e) => {
                setAutoRotate(false);
                setEarthHour(Number(e.target.value));
              }}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>0시(한밤중)</span>
              <span>6시(아침)</span>
              <span>12시(정오)</span>
              <span>18시(저녁)</span>
            </div>
          </div>

          {/* Lunar Day / Moon Phase */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Moon className="h-3.5 w-3.5 text-amber-300" />
                3. 조작변인: 음력 날짜 (달의 공전 위치)
              </span>
              <span className="telemetry-num rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200">
                음력 {lunarDay}일
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={29}
              step={1}
              value={lunarDay}
              onChange={(e) => setLunarDay(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-400"
            />
            <div className="mt-2 grid grid-cols-5 gap-1">
              {[
                { d: 1, lbl: "1일 삭" },
                { d: 8, lbl: "8일 상현" },
                { d: 15, lbl: "15일 보름" },
                { d: 22, lbl: "22일 하현" },
                { d: 29, lbl: "29일 그믐" },
              ].map((p) => (
                <button
                  key={p.d}
                  type="button"
                  onClick={() => setLunarDay(p.d)}
                  className={`rounded-lg border py-1.5 text-[11px] font-extrabold transition ${
                    lunarDay === p.d
                      ? "border-indigo-400 bg-indigo-500/25 text-white"
                      : "border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {p.lbl}
                </button>
              ))}
            </div>
          </div>

          <MoonPhaseViewfinder lunarDay={lunarDay} />

          <button
            type="button"
            onClick={handleSaveToRecord}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-4 w-4" />
            음력 {lunarDay}일 밝은 비율({litPercent}%) 기록표에 저장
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
