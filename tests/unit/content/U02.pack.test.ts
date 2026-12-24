import { describe, expect, it } from 'vitest';
import { pack } from '@/content/U/U02.pack';
import { templates } from '@/generators/U/U02';
import { STANDARDS } from '@/generators/U/U02.standards';
import { theoryPack } from './U01.suite';

describe('U02 topic pack', () => {
  theoryPack(pack, templates);

  it('the lesson lists every standard once, in order', () => {
    const rows = pack.lesson.flatMap((b) => (b.type === 'table' && b.table.head[0] === 'SA' ? b.table.rows.map((r) => Number(r[0])) : []));
    expect(rows).toEqual(STANDARDS.map((s) => s.no));
    expect(rows).toEqual([...rows].sort((a, b) => a - b));
    expect(JSON.stringify(pack.lesson)).toContain(`learn ${rows.length} numbers`);
  });
});
