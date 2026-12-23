import type { MarathonRun } from '@/learning/marathon';

/** "20 right of 24 answered". */
export const runText = (run: MarathonRun): string => `${run.correct} right of ${run.answered} answered`;
