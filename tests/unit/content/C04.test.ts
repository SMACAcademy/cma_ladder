import { describe, expect, it } from 'vitest';
import type { FormatQuestion, McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/C/C04';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const one = (q: McqQuestion, i: number) => rs(q)[i] ?? NaN;
const rate = (q: Question, i: number) => (pc(q)[i] ?? NaN) / 100;
/** Total of the printed rows whose label matches. */
const add = (q: Question, re: RegExp) => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => re.test(r[0] ?? '')).reduce((s, r) => s + n(r[1]), 0);
const OUT = /^(Income tax|Dividend|Interest|Loss on sale)/;
const SOLD = /^(Advertisement|Commission|Delivery|Showroom|Travelling)/;
const cellIn = (q: FormatQuestion, label: string) => q.answer.find((r) => r.label === label)?.cells[0] ?? NaN;

describe('C04 cost sheet, building up the cost: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C04.prime-cost': (q) => add(q, /^Direct/),
      'C04.material-consumed': (q) => at(q, 'Purchases') - (at(q, 'Closing stock') - at(q, 'Opening stock')),
      'C04.material-with-freight-and-returns': (q) => add(q, /^(Opening|Purchases|Freight on raw)/) - add(q, /returned|^Closing/),
      'C04.purchases-from-prime-cost': (q) => {
        const used = at(q, 'Prime cost') - at(q, 'Direct wages');
        const bought = used - at(q, 'Opening stock of raw material') + at(q, 'Closing stock of raw material');
        expect(at(q, 'Opening stock of raw material') + bought - at(q, 'Closing stock of raw material')).toBe(used);
        return bought;
      },
      'C04.works-cost': (q) => add(q, /^(Prime|Factory)/),
      'C04.works-cost-from-a-list': (q) => add(q, /./) - at(q, 'Salaries of the general office') - add(q, SOLD),
      'C04.overhead-as-percent-of-wages': (q) => one(q, 0) + one(q, 1) * (1 + rate(q, 0)),
      'C04.overhead-by-machine-hours': (q) => add(q, /^Direct/) + at(q, 'Machine hours') * (one(q, 0) / cap(q, /for ([\d,]+) machine/)),
      'C04.find-the-overhead-rate': (q) => (100 * at(q, 'Factory overheads')) / at(q, 'Direct wages'),
      'C04.job-cost-from-last-years-rates': (q) => {
        const f = at(q, 'Factory overheads') / at(q, 'Direct wages');
        const works = add(q, /^(Direct|Factory)/);
        return (one(q, 0) + one(q, 1) * (1 + f)) * (1 + at(q, 'Administration overheads') / works);
      },
      'C04.wages-from-works-cost': (q) => (one(q, 0) - one(q, 1)) / (1 + rate(q, 0)),
      'C04.cost-of-production-by-rates': (q) => (one(q, 0) + one(q, 1) * (1 + rate(q, 0))) * (1 + rate(q, 1)),
      'C04.conversion-cost': (q) => add(q, /./) - at(q, 'Direct material used') - at(q, 'Administration overheads'),
      'C04.prime-cost-worked-backwards': (q) => one(q, 0) / (1 + rate(q, 0)) - one(q, 1),
      'C04.cost-of-sales': (q) => add(q, /./) - add(q, OUT),
      'C04.cost-of-sales-from-stocks': (q) => {
        const used = add(q, /^(Opening|Purchases)/) - add(q, /^Closing/);
        return (used + at(q, 'Direct wages') * (1 + rate(q, 0))) * (1 + rate(q, 1));
      },
      'C04.total-of-items-left-out': (q) => add(q, OUT),
      'C04.correct-a-wrong-cost-sheet': (q) => one(q, 0) - one(q, 1) - one(q, 2) + one(q, 3),
    },
  });

  it('the cost sheets agree with the printed figures', () => {
    for (let seed = 1000; seed < 1300; seed++) {
      const a = build<FormatQuestion>(templates, 'C04.sheet-to-works-cost', seed);
      const all = add(a, /./);
      expect(cellIn(a, 'Works cost'), a.id).toBe(all - 2 * at(a, 'Closing stock of raw material'));
      expect(cellIn(a, 'Prime cost'), a.id).toBe(cellIn(a, 'Works cost') - at(a, 'Factory overheads'));

      const b = build<FormatQuestion>(templates, 'C04.sheet-with-overhead-rates', seed);
      const [m = NaN, w = NaN] = rs(b);
      const works = m + w * (1 + rate(b, 0));
      expect(cellIn(b, 'Works cost'), b.id).toBeCloseTo(works, 6);
      expect(cellIn(b, 'Cost of sales'), b.id).toBeCloseTo(works * (1 + rate(b, 1) + rate(b, 2)), 6);

      const c = build<FormatQuestion>(templates, 'C04.full-sheet-from-a-list', seed);
      expect(cellIn(c, 'Cost of sales'), c.id).toBe(add(c, /./) - add(c, OUT));
      expect(cellIn(c, 'Cost of production'), c.id).toBe(add(c, /./) - add(c, OUT) - add(c, SOLD));
      expect(cellIn(c, 'Prime cost'), c.id).toBe(add(c, /^(Direct|Royalty)/));
      expect(c.answer.some((r) => OUT.test(r.label)), c.id).toBe(false);
    }
  });
});
