import { describe, expect, it } from 'vitest';
import { pack } from '@/content/U/U19.pack';
import { templates } from '@/generators/U/U19';
import { COVER, FINES } from '@/generators/U/U19.nfra';
import { theoryPack } from './U01.suite';

describe('U19 topic pack', () => {
  theoryPack(pack, templates);

  it('the lesson prints the limits that the templates use', () => {
    const lesson = JSON.stringify(pack.lesson);
    for (const t of [`capital of ₹ ${COVER.capital} crore`, `turnover of ₹ ${COVER.turnover.toLocaleString('en-IN')} crore`, `more than ${COVER.foreignShare}%`, `at most ${FINES.person.times} times`, `at most ${FINES.firm.times} times`]) expect(lesson).toContain(t);
  });
});
