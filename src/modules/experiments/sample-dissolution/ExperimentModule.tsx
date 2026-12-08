"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  CheckCircle2,
  Droplets,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Lab3DCanvas } from "@/components/lab3d/Lab3DCanvas";
import {
  AiCoachAndConclusionSection,
  AnonymousSurveySection,
  ExperimentHeaderAndSafety,
  VariableControlSection,
} from "@/components/lab/LabSharedSections";
import type {
  ExperimentModuleProps,
  LabProgressStatus,
} from "../types";
import {
  PARTICLES_PER_EXCESS_SPOON,
  calculateMaxDissolvableSpoons,
  type SoluteType,
  type WaterVolumeMl,
} from "./config";

interface VirtualStepRecord {
  value: number;
  solute: SoluteType;
  waterVolumeMl: WaterVolumeMl;
}

const PRESET_TEMPS = [20, 40, 60, 80];

export default function SampleDissolutionModule(props: ExperimentModuleProps) {
  const { config, studentSession, groupRecord, onUpdateRecord } = props;

  // 좌측 컨트롤 패널 상태
  const [tempC, setTempC] = useState<number>(40);
  const [solute, setSolute] = useState<SoluteType>("설탕");
  const [spoons, setSpoons] = useState<number>(5);
  const [waterVolumeMl, setWaterVolumeMl] = useState<WaterVolumeMl>(50);

  // 우측 데이터 패널용 가상 실험 측정 기록 (20, 40, 60, 80°C)
  const [virtualRecords, setVirtualRecords] = useState<
    Record<number, VirtualStepRecord>
  >({});

  const maxCapacity = calculateMaxDissolvableSpoons(
    tempC,
    solute,
    waterVolumeMl
  );
  const dissolvedSpoons = Math.min(spoons, maxCapacity);
  const excessSpoons = Math.max(0, spoons - maxCapacity);
  const particleCount = excessSpoons * PARTICLES_PER_EXCESS_SPOON;

  // 통제변인 오류 실시간 감지 (AI 코치 및 경고 배지용)
  const controlViolations = useMemo(() => {
    const issues: string[] = [];
    if (waterVolumeMl !== 50) {
      issues.push(
        `현재 가상 실험의 물의 양이 기본 기준(50mL)이 아닌 ${waterVolumeMl}mL로 설정되어 있습니다.`
      );
    }
    const recordedList = Object.values(virtualRecords);
    const volumes = new Set(recordedList.map((r) => r.waterVolumeMl));
    if (volumes.size > 1) {
      issues.push(
        "가상 실험 기록 중 물의 양(50mL와 100mL)이 온도 단계마다 다르게 섞여 있습니다."
      );
    }
    const solutes = new Set(recordedList.map((r) => r.solute));
    if (solutes.size > 1) {
      issues.push(
        "가상 실험 기록 중 용질 종류(설탕과 소금)가 서로 다르게 섞여 있습니다."
      );
    }
    return issues;
  }, [waterVolumeMl, virtualRecords]);

  const recordCurrentVirtualStep = (targetTemp: number) => {
    const cap = calculateMaxDissolvableSpoons(targetTemp, solute, waterVolumeMl);
    setVirtualRecords((prev) => ({
      ...prev,
      [targetTemp]: {
        value: cap,
        solute,
        waterVolumeMl,
      },
    }));
    onUpdateRecord({
      simulationLog: [
        ...(groupRecord.simulationLog ?? []),
        {
          xValue: targetTemp,
          simulatedY: cap,
          solute,
          waterVolumeMl,
          spoons,
          excessSpoons,
          recordedAt: new Date().toISOString(),
        },
      ],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status:
        groupRecord.status === "completed" ? "completed" : "measuring",
    });
  };

  const fillAllVirtualSteps = () => {
    const nowIso = new Date().toISOString();
    const nextVirtual: Record<number, VirtualStepRecord> = {};
    const newLogs = PRESET_TEMPS.map((t) => {
      const cap = calculateMaxDissolvableSpoons(t, solute, waterVolumeMl);
      nextVirtual[t] = { value: cap, solute, waterVolumeMl };
      return {
        xValue: t,
        simulatedY: cap,
        solute,
        waterVolumeMl,
        spoons: cap,
        excessSpoons: 0,
        recordedAt: nowIso,
      };
    });
    setVirtualRecords(nextVirtual);
    onUpdateRecord({
      simulationLog: [...(groupRecord.simulationLog ?? []), ...newLogs],
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status:
        groupRecord.status === "completed" ? "completed" : "measuring",
    });
  };

  const handleRealMeasuredChange = (index: number, raw: string) => {
    const trimmed = raw.trim();
    const parsed = trimmed === "" ? null : Number(trimmed);
    if (parsed !== null && Number.isNaN(parsed)) return;

    const nextPoints = groupRecord.dataPoints.map((pt, idx) =>
      idx === index ? { ...pt, yValue: parsed } : pt
    );
    const anyFilled = nextPoints.some((p) => p.yValue !== null);
    const nextStatus: LabProgressStatus =
      groupRecord.status === "completed"
        ? "completed"
        : anyFilled
          ? "measuring"
          : "ready";

    onUpdateRecord({
      dataPoints: nextPoints,
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: nextStatus,
    });
  };

  const handleResetComparison = () => {
    setVirtualRecords({});
    onUpdateRecord({
      dataPoints: groupRecord.dataPoints.map((pt) => ({ ...pt, yValue: null })),
      conclusion: "",
      revisionCount: (groupRecord.revisionCount ?? 0) + 1,
      status: "ready",
    });
  };

  const isPresetTemp = PRESET_TEMPS.includes(tempC);

  const comparisonChartData = groupRecord.dataPoints.map((pt) => ({
    name: pt.stepLabel,
    가상실험값: virtualRecords[pt.xValue]?.value ?? null,
    실제측정값: pt.yValue,
  }));

  const hasChartData = comparisonChartData.some(
    (d) => d.가상실험값 !== null || d.실제측정값 !== null
  );

  return (
    <div className="space-y-6">
      <ExperimentHeaderAndSafety
        config={config}
        studentSession={studentSession}
        groupRecord={groupRecord}
      />

      <VariableControlSection
        config={config}
        groupRecord={groupRecord}
        onUpdateRecord={onUpdateRecord}
      />

      {/* 핵심 3단 4K 3D 가상 실험실 + 오차 비교 패널 */}
      <section className="studio-panel rounded-3xl border border-emerald-400/30 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              2022 개정 5학년 대표 · 4K 3D 실감형 용해 실험실
            </span>
            <h3 className="mt-1.5 text-xl font-black text-white">
              🧪 물의 온도에 따른 용해도 3D 실험 & 오차 비교
            </h3>
          </div>

          {controlViolations.length > 0 ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-extrabold text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>통제변인 주의: {controlViolations[0]}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              통제변인 기준(물 50mL · {solute}) 유지 중
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-12">
          {/* 1) 좌측 3D 컨트롤 패널 */}
          <div className="studio-subpanel flex flex-col justify-between space-y-4 rounded-2xl p-4 xl:col-span-4">
            <div className="space-y-3.5">
              {/* 물의 온도 슬라이더 */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-200">
                    <Flame className="h-4 w-4 text-rose-400" />
                    물의 온도 (조작변인)
                  </span>
                  <span className="telemetry-num rounded-lg border border-rose-400/30 bg-rose-500/20 px-2.5 py-0.5 text-sm font-black text-rose-300">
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
                  className="mt-3 w-full accent-rose-400"
                />
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {PRESET_TEMPS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTempC(t)}
                      className={`rounded-lg py-1.5 text-xs font-extrabold transition ${
                        tempC === t
                          ? "bg-rose-500 text-white shadow-sm"
                          : "border border-white/10 bg-slate-950/70 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {t}°C
                    </button>
                  ))}
                </div>
              </div>

              {/* 용질 선택 (설탕 / 소금) */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-3.5">
                <div className="text-sm font-extrabold text-slate-200">
                  용질 선택
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["설탕", "소금"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setSolute(item);
                        onUpdateRecord({
                          revisionCount: (groupRecord.revisionCount ?? 0) + 1,
                        });
                      }}
                      className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
                        solute === item
                          ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-900/40"
                          : "border border-white/10 bg-slate-950/70 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {item === "설탕" ? "🍬 설탕" : "🧂 소금"}
                    </button>
                  ))}
                </div>
              </div>

              {/* 넣는 숟가락 수 */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-200">
                    넣는 숟가락 수
                  </span>
                  <span className="telemetry-num rounded-lg border border-indigo-400/30 bg-indigo-500/20 px-2.5 py-0.5 text-sm font-black text-indigo-200">
                    {spoons}숟가락
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSpoons((s) => Math.max(1, s - 1))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-950 text-slate-200 hover:bg-slate-800"
                    aria-label="숟가락 줄이기"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={spoons}
                    onChange={(e) => setSpoons(Number(e.target.value))}
                    className="flex-1 accent-indigo-400"
                  />
                  <button
                    type="button"
                    onClick={() => setSpoons((s) => Math.min(8, s + 1))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-950 text-slate-200 hover:bg-slate-800"
                    aria-label="숟가락 늘리기"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 물의 양 (50mL / 100mL) */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-200">
                    <Droplets className="h-4 w-4 text-sky-400" />
                    물의 양 (통제변인)
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    기준: 50mL
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([50, 100] as const).map((vol) => (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => {
                        setWaterVolumeMl(vol);
                        onUpdateRecord({
                          revisionCount: (groupRecord.revisionCount ?? 0) + 1,
                        });
                      }}
                      className={`rounded-xl py-2 text-sm font-extrabold transition ${
                        waterVolumeMl === vol
                          ? vol === 50
                            ? "bg-sky-500 text-slate-950 shadow-sm"
                            : "bg-amber-500 text-slate-950 shadow-sm"
                          : "border border-white/10 bg-slate-950/70 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {vol}mL {vol === 100 ? "(2배)" : ""}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                recordCurrentVirtualStep(
                  isPresetTemp
                    ? tempC
                    : PRESET_TEMPS.reduce((prev, curr) =>
                        Math.abs(curr - tempC) < Math.abs(prev - tempC)
                          ? curr
                          : prev
                      )
                )
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-xs font-black text-slate-950 shadow-lg transition hover:brightness-110"
            >
              <ArrowDownToLine className="h-4 w-4" />
              {isPresetTemp
                ? `${tempC}°C 가상 결과(${maxCapacity}숟가락) 비교표에 기록`
                : `가까운 단계(${PRESET_TEMPS.reduce((p, c) => (Math.abs(c - tempC) < Math.abs(p - tempC) ? c : p))}°C)에 기록`}
            </button>
          </div>

          {/* 2) 중앙 4K 3D WebGL 비커 반응 스테이지 */}
          <div className="flex flex-col justify-between space-y-3 xl:col-span-4">
            <Lab3DCanvas
              preset="dissolution"
              xValue={tempC}
              minX={20}
              maxX={80}
              solute={solute === "소금" ? "소금" : "설탕"}
              waterVolumeMl={waterVolumeMl}
              spoons={spoons}
              dissolvedSpoons={dissolvedSpoons}
              excessSpoons={excessSpoons}
              particleCount={particleCount}
              hudTitle={`${tempC}°C · ${waterVolumeMl}mL · ${solute}`}
              hudSubtitle={
                excessSpoons > 0
                  ? `포화 초과 · 바닥 입자 ${particleCount}개`
                  : "투명하게 모두 용해됨"
              }
              heightClassName="h-[340px] sm:h-[380px]"
            />

            {/* 하단 용해·침전 입자 수치 텔레메트리 */}
            <div className="grid w-full grid-cols-2 gap-2.5 text-center">
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                <div className="text-[11px] font-bold text-emerald-200">
                  투명하게 녹은 양
                </div>
                <div className="telemetry-num mt-0.5 text-lg font-black text-emerald-300">
                  {dissolvedSpoons}숟가락
                </div>
              </div>
              <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-3">
                <div className="text-[11px] font-bold text-rose-200">
                  바닥에 쌓인 3D 알갱이
                </div>
                <div className="telemetry-num mt-0.5 text-lg font-black text-rose-300">
                  {excessSpoons}숟가락 ({particleCount}개)
                </div>
              </div>
            </div>
          </div>

          {/* 3) 우측 데이터 패널: 가상 실험 vs 실제 측정값 오차 비교 폼 */}
          <div className="studio-subpanel flex flex-col justify-between rounded-2xl p-4 xl:col-span-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-black text-white">
                    📊 가상 vs 실제 오차 비교표
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    가상 결과와 실제 과학실 값을 나란히 넣어 오차를 확인해요.
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={fillAllVirtualSteps}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-2 py-1 text-[11px] font-extrabold text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Sparkles className="h-3 w-3" />
                    가상값 채우기
                  </button>
                  <button
                    type="button"
                    onClick={handleResetComparison}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-bold text-slate-300 hover:bg-white/10"
                  >
                    <RotateCcw className="h-3 w-3" />
                    비우기
                  </button>
                </div>
              </div>

              <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950/70">
                <table className="w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className="bg-white/5 font-extrabold text-slate-300">
                      <th className="px-2 py-2.5">온도</th>
                      <th className="px-2 py-2.5">가상 실험</th>
                      <th className="px-2 py-2.5">실제 측정</th>
                      <th className="px-2 py-2.5">오차</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {groupRecord.dataPoints.map((pt, idx) => {
                      const vRec = virtualRecords[pt.xValue];
                      const virtualVal = vRec?.value ?? null;
                      const realVal = pt.yValue;
                      const diff =
                        virtualVal !== null && realVal !== null
                          ? Number(Math.abs(virtualVal - realVal).toFixed(1))
                          : null;

                      return (
                        <tr key={pt.xValue} className="hover:bg-white/[0.03]">
                          <td className="telemetry-num px-2 py-2.5 font-black text-white">
                            {pt.stepLabel}
                          </td>
                          <td className="px-1.5 py-2">
                            {virtualVal !== null ? (
                              <div>
                                <span className="telemetry-num font-black text-emerald-300">
                                  {virtualVal}숟가락
                                </span>
                                <div className="text-[10px] font-semibold text-slate-400">
                                  {vRec.waterVolumeMl}mL·{vRec.solute}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-500">
                                미기록
                              </span>
                            )}
                          </td>
                          <td className="px-1.5 py-2">
                            <input
                              type="number"
                              step="any"
                              inputMode="decimal"
                              placeholder="입력"
                              value={realVal === null ? "" : realVal}
                              onChange={(e) =>
                                handleRealMeasuredChange(idx, e.target.value)
                              }
                              className="telemetry-num w-16 rounded-lg border border-white/15 bg-slate-900 px-1.5 py-1 text-center text-xs font-black text-white placeholder-slate-500 outline-none focus:border-sky-400"
                            />
                          </td>
                          <td className="px-1.5 py-2">
                            {diff !== null ? (
                              <span
                                className={`telemetry-num inline-block rounded-md px-2 py-0.5 text-[11px] font-black ${
                                  diff === 0
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : diff <= 1
                                      ? "bg-sky-500/20 text-sky-300"
                                      : "bg-amber-500/20 text-amber-300"
                                }`}
                              >
                                {diff === 0 ? "0 (일치)" : `±${diff}`}
                              </span>
                            ) : (
                              <span className="text-slate-600">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 가상 vs 실제 비교 그래프 */}
            <div className="mt-4">
              <div className="text-xs font-extrabold text-slate-200">
                📈 가상 실험 vs 실제 측정 비교 그래프
              </div>
              <div className="mt-2 h-48 w-full min-w-0">
                {!hasChartData ? (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/50 px-3 text-center text-xs font-semibold text-slate-400">
                    가상 결과나 실제 측정값을 입력하면 비교 그래프가 그려집니다.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={comparisonChartData}
                      margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fontWeight: 700, fill: "#cbd5e1" }}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fontWeight: 600, fill: "#94a3b8" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid rgba(148,163,184,0.25)",
                          borderRadius: "10px",
                          color: "#f8fafc",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
                      <Line
                        type="monotone"
                        dataKey="가상실험값"
                        stroke="#34d399"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="실제측정값"
                        stroke="#38bdf8"
                        strokeWidth={3}
                        strokeDasharray="5 3"
                        dot={{ r: 4 }}
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AiCoachAndConclusionSection
        config={config}
        studentSession={studentSession}
        groupRecord={groupRecord}
        onUpdateRecord={onUpdateRecord}
        controlViolations={controlViolations}
        activeSimulationSettings={{
          tempC,
          solute,
          spoons,
          waterVolumeMl,
          maxCapacity,
          dissolvedSpoons,
          excessSpoons,
        }}
      />

      <AnonymousSurveySection config={config} studentSession={studentSession} />
    </div>
  );
}
