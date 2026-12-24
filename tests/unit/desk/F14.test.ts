import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F14';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['F14.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('F14 written questions over many seeds', () => {
  it('the indirect statement adds up line by line, and both balance sheets balance', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = /^Cash Flow/;
      const t = s.answer[1]!.tables![0]!.rows;
      const read = (x: string) => (x === '' ? 0 : x === 'Nil' ? 0 : (x.includes('(') ? -1 : 1) * Number(x.replace(/[*(),]/g, '')));
      let run = 0;
      for (const [label, a, b] of t) {
        if (/^\*\*[ABC]\./.test(label!)) { expect(run).toBe(read(b!)); run = 0; } else if (label!.startsWith('**')) { if (a !== '') expect(run).toBe(read(a!)); } else if (a !== '') run += read(a!);
      }
      expect(line(s, c, /^A\./, 2) + line(s, c, /^B\./, 2) + line(s, c, /^C\./, 2)).toBe(line(s, c, /^Net (rise|fall)/, 2));
      expect(line(s, c, /^Bank on 31 March 2026/, 2) + line(s, c, /^Net (rise|fall)/, 2)).toBe(line(s, c, /^Bank on 31 March 2027/, 2));
      const rows = s.prompt.tables![0]!.rows;
      const totals = rows.filter((r) => r[0] === '**Total**');
      expect(totals[0]!.slice(1)).toEqual(totals[1]!.slice(1));
      seen.add(/Profit on sale/.test(JSON.stringify(t)) ? 'profit' : 'loss');
      seen.add(String(line(s, c, /^Net (rise|fall)/, 2) > 0));
    }, 300);
    expect(seen.size).toBe(4);
  });

  it('both methods reach one figure through their own lines', () => sweep(unit(2), (s) => {
    for (const c of [/direct method/, /indirect method/]) {
      const t = s.answer.flatMap((p) => p.tables ?? []).find((x) => (c.source === 'direct method' ? /, direct/ : /, indirect/).test(x.caption ?? ''))!;
      const sum = t.rows.filter((r) => !r[0]!.startsWith('**')).reduce((n, r) => n + (r[1]!.startsWith('(') ? -1 : 1) * Number(r[1]!.replace(/[(),]/g, '')), 0);
      expect(sum).toBe(values(s).operating);
    }
  }, 300));

  it('the year read in d3: free cash flow fell, and the gap is real', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    expect(v.now!).toBeLessThan(v.old!);
    expect(line(s, /^Where the cash/, /^Change in the cash/, 1)).toBe(-v.fall!);
    expect(line(s, /^Where the cash/, /^Change in the cash/, 2)).toBeGreaterThan(0);
    const rows = s.prompt.tables![0]!.rows;
    const grown = rows.find((r) => /^Closing (stock|debtors)/.test(r[0]!))!.slice(1).map((x) => Number(x.replace(/,/g, '')));
    expect(grown[0]!).toBeGreaterThan(grown[1]!);
  }));

  it('theory: a maker and a lender always differ on two of the four deals', () => sweep(unit(4), (s) => {
    const rows = s.answer[0]!.tables![0]!.rows;
    expect(rows.filter((r) => r[1] !== r[2])).toHaveLength(2);
  }));

  it('what the chairman says in d3 is true: more profit, a higher dividend and more spent on plant', () => sweep(unit(3), (s) => {
    const rows = s.prompt.tables![0]!.rows;
    for (const label of ['Profit after tax', 'Dividend paid', 'Paid for plant']) {
      const [now, before] = rows.find((r) => r[0] === label)!.slice(1).map((x) => Number(x.replace(/,/g, '')));
      expect(now!, label).toBeGreaterThan(before!);
    }
  }, 300));

  it('the whole statement from two balance sheets is a question of 14 marks', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]));
});
