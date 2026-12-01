"use client";

import Link from "next/link";
import {
  FlaskConical,
  MonitorPlay,
  UserCheck,
  RefreshCw,
  Box,
} from "lucide-react";
import type { StudentSession } from "@/modules/experiments/types";

interface AppHeaderProps {
  mode: "student" | "teacher";
  studentSession?: StudentSession | null;
  onEditStudentSession?: () => void;
  onGoHomeUnitList?: () => void;
}

export function AppHeader({
  mode,
  studentSession,
  onEditStudentSession,
  onGoHomeUnitList,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050a18]/85 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* 4K 3D 브랜드 로고 */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            onClick={onGoHomeUnitList}
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-indigo-500 to-violet-600 text-white shadow-[0_0_24px_rgba(56,189,248,0.45)] transition group-hover:scale-105">
              <FlaskConical className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[8px] font-black text-slate-950 shadow-sm">
                3D
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-white sm:text-xl">
                  Science Lab
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-300">
                  <Box className="h-3 w-3" />
                  4K 3D
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                  2022 개정 전 단원
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400">
                초등 3~6학년 1·2학기 32개 단원 실감형 3D 탐구 플랫폼
              </p>
            </div>
          </Link>
        </div>

        {/* 우측 모드 전환 및 학생 모둠 표시 */}
        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "student" && studentSession && (
            <button
              type="button"
              onClick={onEditStudentSession}
              className="inline-flex items-center gap-2 rounded-2xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-extrabold text-indigo-100 shadow-inner transition hover:bg-indigo-500/25 sm:text-sm"
            >
              <UserCheck className="h-4 w-4 text-sky-300" />
              <span>
                {studentSession.grade}학년 {studentSession.classNum}반 ·{" "}
                {studentSession.groupNum}모둠
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold text-sky-200">
                <RefreshCw className="h-3 w-3" />
                변경
              </span>
            </button>
          )}

          {mode === "student" ? (
            <Link
              href="/teacher"
              className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] transition hover:brightness-110 sm:text-sm"
            >
              <MonitorPlay className="h-4 w-4" />
              교사(전자칠판) 모드
            </Link>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-extrabold text-white backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
            >
              <FlaskConical className="h-4 w-4 text-sky-300" />
              학생 실험실 화면으로
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
