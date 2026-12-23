import { describe, expect, it } from 'vitest';
import { DESK_PAPERS, deskUnits } from '@/desk';
import { deskSheet } from '@/desk/desk';
import { allTopicIds, catalogue } from '@/generated/catalogue';
import { buildQuestion } from '@/generators/api';
import { boldRuns } from '@/ui/question/inline';

/** Every string anywhere inside `value`. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.values(value).flatMap(strings);
}

/** Learner text is plain but for `**bold**`, so an asterisk that is left once the bold is read shows on the screen. */
const stray = (value: unknown) =>
  strings(value).flatMap((s) =>
    s.split('\n').filter((line) => boldRuns(line).some((run) => /\*\S|\S\*/.test(run.text))).map((line) => line.slice(0, 160)),
  );

describe('learner text shows no raw asterisks', () => {
  it.each(allTopicIds)('%s', async (id) => {
    const { pack } = await catalogue[id]!.pack();
    const { templates } = await catalogue[id]!.templates();
    const generated = templates.flatMap((t) => [1, 2, 3, 4, 5].map((seed) => buildQuestion(t, seed).question));
    expect(stray([pack, generated])).toEqual([]);
  });

  it.each(DESK_PAPERS)('written questions of %s', async (paperId) => {
    const units = await deskUnits(paperId);
    expect(stray(units.flatMap((u) => [u, ...[1, 2, 3, 4, 5].map((seed) => deskSheet(u, seed))]))).toEqual([]);
  });
});
