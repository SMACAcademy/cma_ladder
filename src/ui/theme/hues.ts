import { paperNumber } from '@/content/exams';
import type { CourseId } from '@/content/types';

/**
 * The class that gives a card (and everything in it) a paper's hue: --hue and --hue-soft. There are four
 * hues, and a group has four papers, so each paper of a group has its own.
 */
export const paperHue = (courseId: CourseId): string => `fl-hue-paper-${((parseInt(paperNumber(courseId), 10) - 1) % 4) + 1}`;
