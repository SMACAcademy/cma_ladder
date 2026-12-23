import type { CourseId } from './types';

/**
 * The papers with entries on the updates page. Kept apart from updates.ts so that a screen which only needs to know
 * whether to show the link does not carry the text of every change. updates.test.ts keeps the two in step.
 */
export const UPDATED_PAPERS: readonly CourseId[] = ['P05', 'P06', 'P07', 'P13', 'P15', 'P17', 'P18', 'P19'];

/** The anchor of a paper on the updates page: "p05". */
export const updateAnchor = (courseId: CourseId): string => courseId.toLowerCase();
