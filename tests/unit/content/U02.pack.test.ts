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

  it('says which standard on quality applies now, and what is to come', () => {
    const text = JSON.stringify(pack.lesson);
    for (const s of ['SQM 1', 'SQM 2', 'SQC 1 still applies', 'SA 600', 'SA 220', 'put off until further notice', 'answer by the revised text']) expect(text).toContain(s);
    // The table of standards keeps the titles that are in force.
    expect(JSON.stringify(STANDARDS.find((s) => s.no === 600))).toMatch(/another auditor/i);
  });
});
