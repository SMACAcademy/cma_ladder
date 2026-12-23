import { MODULES } from './syllabus';

/**
 * Each planned topic's marks out of 100: its module's weight shared evenly by the module's planned topics. Where the
 * syllabus gives one weight to several modules, each is taken as an equal part of it. This is only used to share out
 * questions and progress, never shown as a published weight.
 */
const WEIGHT = new Map(MODULES.flatMap((m) => m.topics.map((t) => [t.id, m.blockWeight / m.sharedBy / m.topics.length] as const)));

/** How many marks of its paper a topic is worth. A topic in no module weighs 0. */
export function examWeight(topicId: string): number {
  return WEIGHT.get(topicId) ?? 0;
}
