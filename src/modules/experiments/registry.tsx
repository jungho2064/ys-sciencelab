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
    "sample-dissolution": dynamic(
      () => import("./sample-dissolution/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g3-1-force": dynamic(
      () => import("./g3-spring-weight/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g5-1-light": dynamic(
      () => import("./g4-shadow-size/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
    "g6-2-electricity": dynamic(
      () => import("./g6-electromagnet/ExperimentModule"),
      { loading: () => <ExperimentLoadingFallback /> }
    ),
  };

const Generic3DModule = dynamic(
  () => import("./curriculum-2022/GenericCurriculum3DModule"),
  { loading: () => <ExperimentLoadingFallback /> }
);

export function hasDynamicExperimentModule(experimentId: string): boolean {
  return Boolean(getExperimentConfigById(experimentId));
}

export function DynamicExperimentHost(
  props: ExperimentModuleProps & { experimentId: string }
) {
  const { experimentId, ...moduleProps } = props;
  const resolvedId = props.config.id || experimentId;
  const target = SpecializedModules[resolvedId] ?? Generic3DModule;
  return createElement(target, moduleProps);
}
