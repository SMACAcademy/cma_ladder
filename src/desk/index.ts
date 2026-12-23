import type { CourseId } from '@/content/types';
import { catalogue, deskTopics } from '@/generated/catalogue';
import { topicCode } from '@/learning/load';
import type { DeskUnit } from './types';

/** The papers with written questions at the desk. */
export const DESK_PAPERS = Object.keys(deskTopics) as CourseId[];

async function topicUnits(topicId: string): Promise<readonly DeskUnit[]> {
  const load = Object.hasOwn(catalogue, topicId) ? catalogue[topicId]?.desk : undefined;
  return load ? (await topicCode(topicId, load())).units : [];
}

/** A paper's written questions in course order. Each topic's are code of their own, loaded only when asked for. */
export async function deskUnits(paperId: CourseId): Promise<readonly DeskUnit[]> {
  return (await Promise.all((deskTopics[paperId] ?? []).map(topicUnits))).flat();
}

/** One written question, `<topicId>.d<n>`, loading only its own topic's. */
export async function deskUnit(unitId: string): Promise<DeskUnit | undefined> {
  return (await topicUnits(unitId.split('.')[0] ?? '')).find((u) => u.id === unitId);
}
