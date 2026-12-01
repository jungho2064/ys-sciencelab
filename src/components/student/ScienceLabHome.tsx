"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  Box,
  CheckCircle2,
  Compass,
  Droplets,
  Flame,
  FlaskConical,
  Globe,
  Leaf,
  Magnet,
  MonitorPlay,
  Mountain,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Thermometer,
  Users,
  Volume2,
  Wind,
  Zap,
} from "lucide-react";
import { AppHeader } from "@/components/common/AppHeader";
import {
  EXPERIMENT_CONFIGS,
  getExperimentConfigById,
  getExperimentsByGrade,
} from "@/modules/experiments/configs";
import {
  DynamicExperimentHost,
  hasDynamicExperimentModule,
} from "@/modules/experiments/registry";
import type {
  CurriculumDomain,
  ExperimentConfig,
  GradeLevel,
  GroupLabRecord,
  GroupLabRecordPatch,
  Semester,
  StudentSession,
} from "@/modules/experiments/types";
import {
  LAB_BROADCAST_CHANNEL,
  buildRecordKey,
  createInitialGroupRecord,
  fetchClassLabRecords,
  saveStudentSession,
  subscribeToClassRealtimeLogs,
  upsertGroupLabRecord,
} from "@/lib/lab-client";

const SESSION_STORAGE_EVENT = "ys-student-session-change";
const STUDENT_SESSION_STORAGE_KEY = "ys_sciencelab_student_session_v1";

function subscribeStudentSession(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SESSION_STORAGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SESSION_STORAGE_EVENT, onStoreChange);
  };
}

function getStudentSessionRawSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STUDENT_SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerNullSnapshot(): null {
  return null;
}

const GRADES: GradeLevel[] = [3, 4, 5, 6];
const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8];
const GROUPS = [1, 2, 3, 4, 5, 6];
const DOMAINS: Array<"전체" | CurriculumDomain> = [
  "전체",
  "운동과 에너지",
  "물질",
  "생명",
  "지구와 우주",
  "과학과 사회",
];

const GRADE_STYLE: Record<
  GradeLevel,
  {
    label: string;
    desc: string;
    activeTab: string;
    cardBorder: string;
    badge: string;
    glow: string;
  }
> = {
  3: {
    label: "3학년",
    desc: "기초 탐구와 호기심 출발! (4과01~08)",
    activeTab:
      "bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 shadow-[0_0_28px_rgba(245,158,11,0.4)]",
    cardBorder: "hover:border-amber-400/50",
    badge: "border border-amber-400/35 bg-amber-500/15 text-amber-300",
    glow: "group-hover:bg-amber-500 group-hover:text-slate-950",
  },
  4: {
    label: "4학년",
    desc: "관찰과 측정으로 규칙 찾기! (4과09~16)",
    activeTab:
      "bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-[0_0_28px_rgba(56,189,248,0.4)]",
    cardBorder: "hover:border-sky-400/50",
    badge: "border border-sky-400/35 bg-sky-500/15 text-sky-300",
    glow: "group-hover:bg-sky-500 group-hover:text-slate-950",
  },
  5: {
    label: "5학년",
    desc: "변인 통제와 공정한 실험! (6과01~08)",
    activeTab:
      "bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.4)]",
    cardBorder: "hover:border-emerald-400/50",
    badge: "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
    glow: "group-hover:bg-emerald-500 group-hover:text-slate-950",
  },
  6: {
    label: "6학년",
    desc: "자료 해석과 과학적 결론! (6과09~16)",
    activeTab:
      "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_0_28px_rgba(139,92,246,0.45)]",
    cardBorder: "hover:border-violet-400/50",
    badge: "border border-violet-400/35 bg-violet-500/15 text-violet-300",
    glow: "group-hover:bg-violet-500 group-hover:text-white",
  },
};

function UnitIcon({ name }: { name: ExperimentConfig["iconName"] }) {
  switch (name) {
    case "Scale":
      return <Scale className="h-6 w-6" />;
    case "Sun":
      return <Sun className="h-6 w-6" />;
    case "Flame":
      return <Flame className="h-6 w-6" />;
    case "Magnet":
      return <Magnet className="h-6 w-6" />;
    case "FlaskConical":
      return <FlaskConical className="h-6 w-6" />;
    case "Globe":
      return <Globe className="h-6 w-6" />;
    case "Leaf":
      return <Leaf className="h-6 w-6" />;
    case "Volume2":
      return <Volume2 className="h-6 w-6" />;
    case "Thermometer":
      return <Thermometer className="h-6 w-6" />;
    case "Zap":
      return <Zap className="h-6 w-6" />;
    case "Droplets":
      return <Droplets className="h-6 w-6" />;
    case "Mountain":
      return <Mountain className="h-6 w-6" />;
    case "ShieldCheck":
      return <ShieldCheck className="h-6 w-6" />;
    case "Wind":
      return <Wind className="h-6 w-6" />;
    case "Compass":
      return <Compass className="h-6 w-6" />;
    default:
      return <Sparkles className="h-6 w-6" />;
  }
}

export function ScienceLabHome() {
  const rawSession = useSyncExternalStore(
    subscribeStudentSession,
    getStudentSessionRawSnapshot,
    getServerNullSnapshot
  );

  const studentSession = useMemo<StudentSession | null>(() => {
    if (!rawSession) return null;
    try {
      return JSON.parse(rawSession) as StudentSession;
    } catch {
      return null;
    }
  }, [rawSession]);

  const [showEntryModal, setShowEntryModal] = useState<boolean>(false);

  // 빠른 모둠 입장 선택 상태
  const [draftGrade, setDraftGrade] = useState<GradeLevel>(5);
  const [draftClass, setDraftClass] = useState<number>(1);
  const [draftGroup, setDraftGroup] = useState<number>(1);

  // 2022 개정 교육과정 탐색 필터 상태
  const [manualGradeTab, setManualGradeTab] = useState<GradeLevel | null>(null);
  const selectedGradeTab: GradeLevel =
    manualGradeTab ?? studentSession?.grade ?? 5;
  const [semesterFilter, setSemesterFilter] = useState<"all" | Semester>("all");
  const [domainFilter, setDomainFilter] = useState<"전체" | CurriculumDomain>(
    "전체"
  );
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [activeExperimentId, setActiveExperimentId] = useState<string | null>(
    null
  );
  const [pendingExperimentId, setPendingExperimentId] = useState<string | null>(
    null
  );
  const [groupRecord, setGroupRecord] = useState<GroupLabRecord | null>(null);

  useEffect(() => {
    if (!activeExperimentId || !studentSession) return;
    const cfg = getExperimentConfigById(activeExperimentId);
    if (!cfg) return;

    let cancelled = false;
    const targetKey = buildRecordKey(
      activeExperimentId,
      studentSession.grade,
      studentSession.classNum,
      studentSession.groupNum
    );

    const loadLatest = () => {
      void fetchClassLabRecords(
        activeExperimentId,
        studentSession.grade,
        studentSession.classNum
      ).then((records) => {
        if (cancelled) return;
        const found = records.find((r) => r.recordKey === targetKey);
        setGroupRecord(found ?? createInitialGroupRecord(cfg, studentSession));
      });
    };

    loadLatest();

    let unsubscribeRealtime: (() => void) | null = null;
    void subscribeToClassRealtimeLogs({
      experimentId: activeExperimentId,
      grade: studentSession.grade,
      classNum: studentSession.classNum,
      onRecordUpsert: (incoming) => {
        if (!cancelled && incoming.groupNum === studentSession.groupNum) {
          setGroupRecord(incoming);
        }
      },
      onRecordDelete: () => {
        if (!cancelled) {
          setGroupRecord(createInitialGroupRecord(cfg, studentSession));
        }
      },
    }).then((cleanup) => {
      if (cancelled) {
        cleanup();
      } else {
        unsubscribeRealtime = cleanup;
      }
    });

    let ch: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      ch = new BroadcastChannel(LAB_BROADCAST_CHANNEL);
      ch.onmessage = () => {
        loadLatest();
      };
    }

    return () => {
      cancelled = true;
      unsubscribeRealtime?.();
      ch?.close();
    };
  }, [activeExperimentId, studentSession]);

  const handleConfirmEntry = () => {
    const nextSession: StudentSession = {
      grade: draftGrade,
      classNum: draftClass,
      groupNum: draftGroup,
    };
    saveStudentSession(nextSession);
    window.dispatchEvent(new Event(SESSION_STORAGE_EVENT));
    setManualGradeTab(draftGrade);
    setShowEntryModal(false);

    if (pendingExperimentId) {
      setActiveExperimentId(pendingExperimentId);
      setPendingExperimentId(null);
    }
  };

  const handleSelectExperiment = (cfg: ExperimentConfig) => {
    if (!studentSession) {
      setDraftGrade(cfg.grade);
      setPendingExperimentId(cfg.id);
      setShowEntryModal(true);
      return;
    }
    const initial = createInitialGroupRecord(cfg, studentSession);
    setGroupRecord(initial);
    setActiveExperimentId(cfg.id);
  };

  const handleUpdateRecord = useCallback((patch: GroupLabRecordPatch) => {
    setGroupRecord((prev) => {
      if (!prev) return prev;
      const updated: GroupLabRecord = {
        ...prev,
        ...patch,
      };
      void upsertGroupLabRecord(updated);
      return updated;
    });
  }, []);

  const activeConfig = activeExperimentId
    ? getExperimentConfigById(activeExperimentId)
    : undefined;
  const canRenderModule =
    Boolean(activeExperimentId) &&
    hasDynamicExperimentModule(activeExperimentId ?? "");

  const filteredGradeExperiments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return getExperimentsByGrade(selectedGradeTab).filter((cfg) => {
      if (semesterFilter !== "all" && cfg.semester !== semesterFilter) {
        return false;
      }
      if (domainFilter !== "전체" && cfg.domain !== domainFilter) {
        return false;
      }
      if (q) {
        const hay = [
          cfg.unitName,
          cfg.title,
          cfg.achievementStandard.code,
          ...(cfg.achievementStandard.relatedCodes ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedGradeTab, semesterFilter, domainFilter, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        mode="student"
        studentSession={studentSession}
        onEditStudentSession={() => {
          if (studentSession) {
            setDraftGrade(studentSession.grade);
            setDraftClass(studentSession.classNum);
            setDraftGroup(studentSession.groupNum);
          }
          setShowEntryModal(true);
        }}
        onGoHomeUnitList={() => setActiveExperimentId(null)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* 활성 실험 단원이 선택된 경우: 동적 3D 플러그인 모듈 렌더링 */}
        {activeConfig &&
        activeExperimentId &&
        canRenderModule &&
        studentSession &&
        groupRecord ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveExperimentId(null)}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-2 text-sm font-extrabold text-slate-200 backdrop-blur-md transition hover:border-sky-400/40 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                2022 개정 단원 선택 화면으로 돌아가기
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1 text-xs font-bold text-sky-300">
                <Blocks className="h-3.5 w-3.5" />
                4K 3D 플러그인 로드됨: <code>{activeConfig.id}</code>
              </span>
            </div>

            <DynamicExperimentHost
              experimentId={activeExperimentId}
              config={activeConfig}
              studentSession={studentSession}
              groupRecord={groupRecord}
              onUpdateRecord={handleUpdateRecord}
            />
          </div>
        ) : (
          /* 메인 4K 스튜디오 허브 화면 */
          <div className="space-y-8">
            <section className="grid gap-5 lg:grid-cols-12">
              {/* 학생 빠른 입장 카드 */}
              <div className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-indigo-900/80 via-[#0f1d45]/95 to-sky-900/80 p-6 text-white shadow-[0_30px_70px_-15px_rgba(2,132,199,0.35)] backdrop-blur-xl sm:p-8 lg:col-span-8">
                <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

                <div className="relative inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-sky-500/20 px-3.5 py-1 text-xs font-extrabold text-sky-200">
                  <Rocket className="h-3.5 w-3.5" />
                  회원가입·비밀번호 없이 3초 만에 4K 3D 실험실 입장!
                </div>

                <h1 className="relative mt-3 text-2xl font-black tracking-tight sm:text-4xl">
                  실감나는 3D 과학실에 오신 걸 환영해요!
                </h1>
                <p className="relative mt-2 text-sm font-medium text-slate-300 sm:text-base">
                  2022 개정 교육과정 3~6학년 32개 전 단원을 4K 3D 장치로 직접 조작하고, 측정 결과와 그래프를 선생님 전자칠판에 실시간으로 연결해 보세요.
                </p>

                {studentSession ? (
                  <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950 shadow-md">
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-sky-200">
                          현재 입장한 우리 모둠
                        </div>
                        <div className="text-xl font-black text-white">
                          {studentSession.grade}학년 {studentSession.classNum}반{" "}
                          {studentSession.groupNum}모둠
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftGrade(studentSession.grade);
                        setDraftClass(studentSession.classNum);
                        setDraftGroup(studentSession.groupNum);
                        setShowEntryModal(true);
                      }}
                      className="rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-sky-100"
                    >
                      학년·반·모둠 다시 고르기
                    </button>
                  </div>
                ) : (
                  <div className="studio-panel relative mt-6 rounded-2xl p-4 sm:p-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-extrabold text-slate-300">
                          1. 학년 선택
                        </label>
                        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                          {GRADES.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => {
                                setDraftGrade(g);
                                setManualGradeTab(g);
                              }}
                              className={`rounded-xl py-2 text-sm font-extrabold transition ${
                                draftGrade === g
                                  ? "bg-sky-500 text-slate-950 shadow-md"
                                  : "border border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800"
                              }`}
                            >
                              {g}학년
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-300">
                          2. 반 선택
                        </label>
                        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                          {CLASSES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setDraftClass(c)}
                              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                                draftClass === c
                                  ? "bg-indigo-500 text-white shadow-md"
                                  : "border border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800"
                              }`}
                            >
                              {c}반
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-300">
                          3. 모둠 선택 (1~6모둠)
                        </label>
                        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                          {GROUPS.map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setDraftGroup(m)}
                              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                                draftGroup === m
                                  ? "bg-emerald-500 text-slate-950 shadow-md"
                                  : "border border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800"
                              }`}
                            >
                              {m}모둠
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmEntry}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 py-3.5 text-base font-black text-slate-950 shadow-[0_0_28px_rgba(56,189,248,0.4)] transition hover:brightness-110 active:scale-[0.99]"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      {draftGrade}학년 {draftClass}반 {draftGroup}모둠으로 즉시 입장하기!
                    </button>
                  </div>
                )}
              </div>

              {/* 교사(전자칠판) 모드 & 2022 교육과정 요약 카드 */}
              <div className="studio-panel flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
                    <MonitorPlay className="h-3.5 w-3.5" />
                    선생님 전용 · 4K 전자칠판 대시보드
                  </span>
                  <h2 className="mt-3 text-xl font-black text-white sm:text-2xl">
                    우리 반 1~6모둠 실시간 그래프 비교
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    관리자 PIN으로 입장해 3~6학년 32개 단원 중 오늘 수업할 단원을 고르고, 모둠별 실시간 실험 결과와 연구대회 CSV 로그를 관리하세요.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="studio-subpanel rounded-2xl p-3.5 text-xs text-slate-300">
                    <div className="flex items-center justify-between font-extrabold text-sky-300">
                      <span>2022 개정 교육과정 탑재 현황</span>
                      <span className="telemetry-num rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                        총 {EXPERIMENT_CONFIGS.length}단원
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-400">
                      3·4·5·6학년 각 1·2학기 전 단원(영역별 성취기준 `[4과01]`~`[6과16]`) 모두 동적 3D 플러그인으로 선택 가능합니다.
                    </p>
                  </div>

                  <Link
                    href="/teacher"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3.5 text-sm font-black text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] transition hover:brightness-110"
                  >
                    <MonitorPlay className="h-4 w-4" />
                    교사(전자칠판) 대시보드 열기
                  </Link>
                </div>
              </div>
            </section>

            {/* 2022 개정 교육과정 학년 · 학기 · 영역별 단원 선택기 */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white sm:text-2xl">
                    🔬 2022 개정 초등 과학 전 학년 단원 선택 (32단원)
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    학년과 학기, 영역을 골라 원하는 단원의 4K 3D 실험실로 바로 입장하세요.
                  </p>
                </div>

                {/* 단원 키워드 검색 */}
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="단원명 또는 성취코드(예: 6과03) 검색"
                    className="w-full rounded-2xl border border-white/15 bg-slate-900/80 py-2.5 pr-4 pl-10 text-xs font-bold text-white placeholder-slate-500 outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              {/* 3~6학년 3D 탭 버튼 */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {GRADES.map((g) => {
                  const style = GRADE_STYLE[g];
                  const count = getExperimentsByGrade(g).length;
                  const isSelected = selectedGradeTab === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setManualGradeTab(g);
                        setSemesterFilter("all");
                        setDomainFilter("전체");
                      }}
                      className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? `${style.activeTab} border-transparent`
                          : "studio-panel border-white/10 text-slate-200 hover:border-white/25"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-lg font-black">{style.label}</span>
                        <span
                          className={`telemetry-num rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            isSelected
                              ? "bg-black/25 text-white"
                              : "bg-white/10 text-slate-300"
                          }`}
                        >
                          {count}단원
                        </span>
                      </div>
                      <span
                        className={`mt-1 text-xs font-semibold ${
                          isSelected ? "opacity-90" : "text-slate-400"
                        }`}
                      >
                        {style.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 학기 + 5대 영역 필터 바 */}
              <div className="studio-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { key: "all", label: "전체 학기 (8단원)" },
                      { key: 1, label: "1학기 (4단원)" },
                      { key: 2, label: "2학기 (4단원)" },
                    ] as const
                  ).map((sem) => (
                    <button
                      key={String(sem.key)}
                      type="button"
                      onClick={() => setSemesterFilter(sem.key)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                        semesterFilter === sem.key
                          ? "bg-sky-500 text-slate-950 shadow-sm"
                          : "border border-white/10 bg-slate-900/70 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {sem.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {DOMAINS.map((dom) => (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setDomainFilter(dom)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        domainFilter === dom
                          ? "bg-indigo-500 text-white shadow-sm"
                          : "border border-white/10 bg-slate-950/60 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {dom}
                    </button>
                  ))}
                </div>
              </div>

              {/* 단원 카드 그리드 */}
              {filteredGradeExperiments.length === 0 ? (
                <div className="studio-panel rounded-3xl p-10 text-center text-slate-400">
                  선택한 조건에 맞는 단원이 없습니다. 학기나 영역 필터를 초기화해 보세요.
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredGradeExperiments.map((cfg) => {
                    const gStyle = GRADE_STYLE[cfg.grade];
                    return (
                      <div
                        key={cfg.id}
                        className={`studio-card-3d group flex flex-col justify-between rounded-3xl p-6 ${gStyle.cardBorder}`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-xl px-3 py-1 text-xs font-extrabold ${gStyle.badge}`}
                              >
                                {cfg.grade}학년 {cfg.semester}학기 ·{" "}
                                {cfg.unitNumber}단원 {cfg.unitName}
                              </span>
                              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-slate-300">
                                {cfg.achievementStandard.code}
                              </span>
                              {cfg.domain && (
                                <span className="rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1 text-[11px] font-bold text-slate-400">
                                  {cfg.domain}
                                </span>
                              )}
                            </div>

                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${gStyle.badge}`}
                            >
                              <UnitIcon name={cfg.iconName} />
                            </div>
                          </div>

                          <h3 className="mt-4 text-xl font-black text-white">
                            {cfg.title}
                          </h3>
                          <p className="mt-1.5 text-sm font-medium text-slate-300">
                            {cfg.subtitle}
                          </p>

                          <div className="studio-subpanel mt-4 space-y-2 rounded-2xl p-3.5 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-extrabold text-indigo-300">
                                조작변인
                              </span>
                              <span className="font-bold text-slate-200">
                                {cfg.independentVariables
                                  .map((v) => `${v.name}(${v.unit})`)
                                  .join(", ")}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-extrabold text-emerald-300">
                                통제변인
                              </span>
                              <span className="font-medium text-slate-400">
                                {cfg.controlledVariables
                                  .map((v) => v.name)
                                  .join(" · ")}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectExperiment(cfg)}
                          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 py-3.5 text-sm font-black text-white transition ${gStyle.glow}`}
                        >
                          <Box className="h-4 w-4" />
                          4K 3D 실험실 입장하기
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* 모둠 선택/변경 모달 */}
      {showEntryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="studio-panel w-full max-w-lg rounded-3xl p-6 shadow-2xl sm:p-7">
            <h3 className="text-xl font-black text-white">
              🎒 우리 학년 · 반 · 모둠 선택
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              비밀번호 없이 내 모둠만 고르면 바로 3D 실험을 시작할 수 있어요!
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-300">
                  학년 선택
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setDraftGrade(g)}
                      className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
                        draftGrade === g
                          ? "bg-sky-500 text-slate-950"
                          : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {g}학년
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-300">
                  반 선택
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {CLASSES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDraftClass(c)}
                      className={`rounded-xl py-2 text-sm font-extrabold transition ${
                        draftClass === c
                          ? "bg-indigo-500 text-white"
                          : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {c}반
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-300">
                  모둠 선택 (1~6모둠)
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {GROUPS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraftGroup(m)}
                      className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
                        draftGroup === m
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {m}모둠
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowEntryModal(false);
                  setPendingExperimentId(null);
                }}
                className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/10"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmEntry}
                className="rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 px-6 py-2.5 text-sm font-black text-slate-950 hover:brightness-110"
              >
                {draftGrade}학년 {draftClass}반 {draftGroup}모둠으로 입장
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
