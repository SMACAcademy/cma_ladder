import { describe, expect, it } from 'vitest';
import { CASE, pack } from '@/content/U/U12.pack';
import { fact } from '@/content/facts';
import { templates } from '@/generators/U/U12';
import { theoryPack } from './U01.suite';

describe('U12 topic pack', () => {
  theoryPack(pack, templates);

  it('the year of the worked example keeps the days of rule 6', () => {
    const gap = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
    expect([gap(CASE.start, CASE.appointBy), gap(CASE.met, CASE.noticeBy)]).toEqual([180, 30]);
    expect([gap(CASE.end, CASE.reportBy), gap(CASE.got, CASE.fileBy)]).toEqual([fact('costAuditReportMaxDays', '2026-12-01'), fact('costAuditFilingMaxDays', '2026-12-01')]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['28 September 2025', '**19 June 2025**', '**27 September 2026**', '**10 October 2026**']) expect(text).toContain(s);
    expect([gap('2026-09-15', '2026-10-15'), gap('2026-04-01', '2026-09-28'), gap('2026-09-15', '2026-09-30'), gap('2026-09-15', '2026-11-14')]).toEqual([30, 180, 15, 60]);
  });
});
