import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C18';
import { answerOf, at, build, cap, cellOf, has, n, pc, rs, templateSuite } from './C01.suite';

describe('C18 job and batch costing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C18.works-cost-with-machine-hours': (q) => {
        const [taken = NaN, back = NaN] = rs(q);
        return taken - back + cap(q, /used (\d+) labour hours/) * cap(q, /labour hours at ₹ ([\d,]+)/) + cap(q, /and (\d+) machine/) * cap(q, /charged at ₹ ([\d,]+) a machine/);
      },
      'C18.job-cost-by-department': (q) => {
        const row = (label: string) => [1, 2].map((c) => n(cellOf(q, label, c)));
        const [h, w, o] = [row('Labour hours'), row('Wage rate an hour'), row('Works overhead rate a labour hour')] as [number[], number[], number[]];
        const works = h.reduce((t, x, i) => t + x * w[i]! + x * o[i]!, rs(q)[0]!);
        return works + (works * pc(q)[0]!) / 100;
      },
      'C18.price-with-profit-on-price': (q) => (100 * (rs(q)[0]! + rs(q)[1]!)) / (100 - pc(q)[0]!),
      'C18.prime-cost-from-price': (q) => (10_000 * rs(q)[0]!) / ((100 + pc(q)[0]!) * (100 + pc(q)[1]!)),
      'C18.quotation-from-last-year': (q) => {
        const [m, w] = [cap(q, /material of ₹ ([\d,]+)/), cap(q, /wages of ₹ ([\d,]+)/)];
        const works = m + w + (w * at(q, 'Works overheads')) / at(q, 'Direct wages');
        const lastWorks = at(q, 'Direct material') + at(q, 'Direct wages') + at(q, 'Works overheads');
        const total = works + (works * at(q, 'Office overheads')) / lastWorks;
        return (total * 100) / (100 - cap(q, /profit of (\d+)%/));
      },
      'C18.unit-cost-with-normal-spoilage': (q) => {
        const started = cap(q, /started ([\d,]+)/);
        const spoiled = started * (pc(q)[0]! / 100);
        return (rs(q)[0]! - spoiled * rs(q)[1]!) / (started - spoiled);
      },
      'C18.abnormal-spoilage-written-off': (q) => {
        const started = cap(q, /started ([\d,]+)/);
        const normal = started * (pc(q)[0]! / 100);
        const each = (rs(q)[0]! - normal * rs(q)[1]!) / (started - normal);
        const extra = cap(q, /but ([\d,]+) units were spoiled/) - normal;
        return extra * each - extra * rs(q)[1]!;
      },
      'C18.job-cost-with-rework': (q) => {
        const faulty = cap(q, /The other (\d+) were/);
        return (rs(q)[0]! + (cap(q, /Then (\d+) units/) - faulty) * rs(q)[1]!) / cap(q, /made ([\d,]+)/);
      },
      'C18.unit-cost-in-a-batch': (q) => {
        const units = cap(q, /batches of ([\d,]+)/);
        const [setUp, m, w, o] = rs(q) as [number, number, number, number];
        return (setUp + units * (m + w + o)) / units;
      },
      'C18.batch-cost-after-rejects': (q) => {
        const [m, s, wage, oh] = rs(q) as [number, number, number, number];
        const hours = cap(q, /took (\d+) labour hours/);
        const units = cap(q, /was for ([\d,]+)/);
        return (m + s + hours * wage + hours * oh) / (units - (units * pc(q)[0]!) / 100);
      },
      'C18.unit-cost-in-a-bigger-batch': (q) => {
        const [one, setUp] = rs(q) as [number, number];
        const [small, big] = [cap(q, /^In batches of ([\d,]+)/), cap(q, /in batches of ([\d,]+)\?/)];
        return (big * (one - setUp / small) + setUp) / big;
      },
      'C18.set-up-cost-of-a-year': (q) => {
        const each = cap(q, /takes (\d+) hours/) * rs(q)[0]! + rs(q)[1]!;
        return (each * cap(q, /needs ([\d,]+)/)) / cap(q, /batches of ([\d,]+)/);
      },
      'C18.set-up-and-carrying-cost': (q) => {
        const [size, need] = [cap(q, /batches of ([\d,]+)/), cap(q, /need of ([\d,]+)/)];
        const month = has(q, '50 paise') || q.prompt.text.includes('50 paise') ? 0.5 : Number(/stock costs ₹ ([\d.]+) a month/.exec(q.prompt.text)?.[1]);
        return (need / size) * cap(q, /set-up costs ₹ ([\d,]+)/) + (size / 2) * month * 12;
      },
      'C18.economic-batch-quantity': (q) => Math.sqrt((2 * cap(q, /needs ([\d,]+)/) * rs(q)[0]!) / ((rs(q)[1]! * pc(q)[0]!) / 100)),
      'C18.extra-cost-of-another-batch-size': (q) => {
        const need = cap(q, /needs ([\d,]+)/);
        const [setUp, hold] = rs(q) as [number, number];
        const year = (size: number) => (need / size) * setUp + (size / 2) * hold;
        const best = Math.sqrt((2 * need * setUp) / hold);
        expect(best).toBeCloseTo(Math.round(best), 6);
        return Math.round(year(cap(q, /batches of ([\d,]+)/)) - year(best));
      },
      'C18.work-in-progress-of-jobs': (q) => {
        const head = q.prompt.tables![0]!.head;
        const sentence = /((?:Only Job|Jobs) [\d and]+) (?:was|were) finished/.exec(q.prompt.text)![1]!;
        let total = 0;
        for (const c of [1, 2, 3]) {
          if (sentence.includes(head[c]!.replace('Job ', ''))) continue;
          const brought = cellOf(q, 'Cost brought forward', c);
          const wages = n(cellOf(q, 'Direct wages in the month', c));
          total += (brought === 'Nil' ? 0 : n(brought)) + n(cellOf(q, 'Material in the month', c)) + wages + (wages * pc(q)[0]!) / 100;
        }
        return total;
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,]+$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, and true/false questions give both verdicts', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
    const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, 'C18.tf-jobs-and-batches', i + 1).answer).filter(Boolean).length;
    expect(yes).toBeGreaterThan(30);
    expect(yes).toBeLessThan(70);
  });

  it('every question on carrying cost says how stock is taken to move', () => {
    for (const id of ['C18.set-up-and-carrying-cost', 'C18.economic-batch-quantity', 'C18.extra-cost-of-another-batch-size']) {
      for (let seed = 1; seed <= 50; seed++) expect(build<McqQuestion>(templates, id, seed).conventions.join(' '), id).toMatch(/average stock is half a batch/);
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const loss = build<McqQuestion>(templates, 'C18.treatment-of-spoilage-and-rework', seed);
      const t = loss.prompt.text;
      const want = /money received|sale value/.test(t)
        ? 'Credit it to this job'
        : /this customer|this buyer/.test(t)
          ? 'Charge it to this job'
          : /every month|all kinds of work|any job/.test(t)
            ? 'Charge it to works overheads'
            : 'Charge it to the Costing Profit and Loss Account';
      expect(answerOf(loss), t).toBe(want);

      const kind = build<McqQuestion>(templates, 'C18.set-up-carrying-or-neither', seed);
      const k = kind.prompt.text;
      const cost = /before each run|before a run|before the next lot/.test(k)
        ? 'Set-up cost'
        : /waiting to be used|value of the stock|lie in the store/.test(k)
          ? 'Carrying cost'
          : /each/.test(k)
            ? 'Cost of making a unit'
            : 'Fixed cost of the works';
      expect(answerOf(kind), k).toBe(cost);
    }
  });
});
