import type { ExperimentConfig, GradeLevel } from "./types";
import { GRADE_3_2022_CONFIGS } from "./curriculum-2022/grade3";
import { GRADE_4_2022_CONFIGS } from "./curriculum-2022/grade4";
import { GRADE_5_2022_CONFIGS } from "./curriculum-2022/grade5";
import { GRADE_6_2022_CONFIGS } from "./curriculum-2022/grade6";
import { sampleDissolutionConfig } from "./sample-dissolution/config";

/**
 * 2022 개정 교육과정 초등학교 3~6학년 1·2학기 전 단원(총 32단원) 통합 등록소
 */
export const EXPERIMENT_CONFIGS: ExperimentConfig[] = [
  ...GRADE_3_2022_CONFIGS,
  ...GRADE_4_2022_CONFIGS,
  ...GRADE_5_2022_CONFIGS,
  sampleDissolutionConfig,
  ...GRADE_6_2022_CONFIGS,
].sort(
  (a, b) =>
    a.grade - b.grade || a.semester - b.semester || a.unitNumber - b.unitNumber
);

const LEGACY_EXPERIMENT_ID_ALIASES: Record<string, string> = {
  "g3-spring-weight": "g3-1-force",
  "g4-shadow-size": "g5-1-light",
  "g5-dissolution-temp": "sample-dissolution",
  "g6-electromagnet": "g6-2-electricity",
};

export function getExperimentsByGrade(grade: GradeLevel): ExperimentConfig[] {
  return EXPERIMENT_CONFIGS.filter((cfg) => cfg.grade === grade).sort(
    (a, b) => a.semester - b.semester || a.unitNumber - b.unitNumber
  );
}

export function getExperimentConfigById(
  id: string
): ExperimentConfig | undefined {
  const normalizedId = LEGACY_EXPERIMENT_ID_ALIASES[id] ?? id;
  return EXPERIMENT_CONFIGS.find((cfg) => cfg.id === normalizedId);
}
