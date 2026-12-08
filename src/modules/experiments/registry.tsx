"use client";

import { createElement, type ComponentType } from "react";
import dynamic from "next/dynamic";
import { getExperimentConfigById } from "./configs";
import type { ExperimentModuleProps } from "./types";

function ExperimentLoadingFallback() {
  return (
    <div className="studio-panel rounded-3xl p-12 text-center">
      <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-sky-500/20 border-t-sky-400" />
      <p className="mt-4 text-base font-extrabold text-white">
        4K 3D 실험실 장치와 기록장을 불러오고 있어요...
      </p>
      <p className="mt-1 text-xs text-slate-400">
        2022 개정 교육과정 단원 플러그인 모듈을 동적으로 준비 중입니다.
      </p>
    </div>
  );
}

const SpecializedModules: Record<string, ComponentType<ExperimentModuleProps>> =
  {
    "g3-1-force": dynamic(
      () => import("./g3-1-force/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-1-animals": dynamic(
      () => import("./g3-1-animals/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-1-plants": dynamic(
      () => import("./g3-1-plants/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-1-lifecycle": dynamic(
      () => import("./g3-1-lifecycle/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-2-matter": dynamic(
      () => import("./g3-2-matter/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-2-earth-sea": dynamic(
      () => import("./g3-2-earth-sea/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-2-sound": dynamic(
      () => import("./g3-2-sound/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-2-infection": dynamic(
      () => import("./g3-2-infection/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-1-magnet": dynamic(
      () => import("./g4-1-magnet/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-1-water-state": dynamic(
      () => import("./g4-1-water-state/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-1-land-change": dynamic(
      () => import("./g4-1-land-change/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-1-microbes": dynamic(
      () => import("./g4-1-microbes/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-2-night-sky": dynamic(
      () => import("./g4-2-night-sky/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-2-ecosystem": dynamic(
      () => import("./g4-2-ecosystem/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-2-gases": dynamic(
      () => import("./g4-2-gases/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g4-2-climate": dynamic(
      () => import("./g4-2-climate/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-1-strata": dynamic(
      () => import("./g5-1-strata/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-1-light": dynamic(
      () => import("./g5-1-light/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "sample-dissolution": dynamic(
      () => import("./g5-1-dissolution/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-1-body": dynamic(
      () => import("./g5-1-body/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-2-mixtures": dynamic(
      () => import("./g5-2-mixtures/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-2-weather": dynamic(
      () => import("./g5-2-weather/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-2-heat": dynamic(
      () => import("./g5-2-heat/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-2-energy": dynamic(
      () => import("./g5-2-energy/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-1-acid-base": dynamic(
      () => import("./g6-1-acid-base/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-1-motion": dynamic(
      () => import("./g6-1-motion/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-1-plant-structure": dynamic(
      () => import("./g6-1-plant-structure/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-1-earth-motion": dynamic(
      () => import("./g6-1-earth-motion/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-2-seasons": dynamic(
      () => import("./g6-2-seasons/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-2-combustion": dynamic(
      () => import("./g6-2-combustion/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-2-electricity": dynamic(
      () => import("./g6-2-electricity/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-2-career": dynamic(
      () => import("./g6-2-career/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
  };

function MissingExperimentFallback({ experimentId }: { experimentId: string }) {
  return (
    <div className="studio-panel rounded-3xl p-10 text-center">
      <p className="text-base font-extrabold text-rose-300">
        등록되지 않은 실험 모듈입니다 ({experimentId})
      </p>
      <p className="mt-1 text-xs text-slate-400">
        메인 화면에서 3~6학년 32개 단원 중 하나를 다시 선택해 주세요.
      </p>
    </div>
  );
}

export function hasDynamicExperimentModule(experimentId: string): boolean {
  const cfg = getExperimentConfigById(experimentId);
  return Boolean(cfg && SpecializedModules[cfg.id]);
}

export function DynamicExperimentHost(
  props: ExperimentModuleProps & { experimentId: string }
) {
  const { experimentId, ...moduleProps } = props;
  const resolvedId = props.config.id || experimentId;
  const target = SpecializedModules[resolvedId];
  if (!target) {
    return <MissingExperimentFallback experimentId={resolvedId} />;
  }
  return createElement(target, moduleProps);
}
