import type { CourseId } from '@/content/types';
import type { DeskUnit } from './types';

/** The papers with written questions at the desk, and the code that holds them (loaded only when opened). */
const UNITS: Partial<Record<CourseId, () => Promise<{ units: readonly DeskUnit[] }>>> = {
  P08: () => import('./P08'),
};

export const DESK_PAPERS = Object.keys(UNITS) as CourseId[];

export async function deskUnits(paperId: CourseId): Promise<readonly DeskUnit[]> {
  return (await UNITS[paperId]?.())?.units ?? [];
}
