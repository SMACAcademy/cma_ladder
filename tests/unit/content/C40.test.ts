import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C40.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C40';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));

describe('C40 variable overhead variances: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C40.overhead-allowed-for-the-output': (q) => (rs(q)[0]! * cap(q, /made ([\d,]+)/)) / cap(q, /for ([\d,]+) [a-z]/),
      'C40.cost-variance': (q) => {
        // Expenditure and efficiency, added.
        const [rate = NaN, spent = NaN] = rs(q);
        const worked = cap(q, /took ([\d,]+) hours/);
        return say(worked * rate - spent + (cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) hours/) - worked) * rate);
      },
      'C40.expenditure-variance': (q) => {
        const [budget = NaN, spent = NaN] = rs(q);
        return say((budget * cap(q, /month ([\d,]+) hours/)) / cap(q, /for ([\d,]+) hours/) - spent);
      },
      'C40.efficiency-variance': (q) => {
        // The cost variance less the expenditure variance.
        const [rate = NaN, spent = NaN] = rs(q);
        const worked = cap(q, /made in ([\d,]+)/);
        return say(cap(q, /and ([\d,]+) were made/) * cap(q, /take (\d+) hours/) * rate - spent - (worked * rate - spent));
      },
      'C40.expenditure-with-idle-time': (q) => {
        const [rate = NaN, spent = NaN] = rs(q);
        return say(cap(q, /paid for ([\d,]+)/) * rate - cap(q, /For (\d+) of these/) * rate - spent);
      },
      'C40.efficiency-from-the-ratio': (q) => {
        const worked = cap(q, /worked ([\d,]+)/);
        return say(((worked * pc(q)[0]!) / 100 - worked) * rs(q)[0]!);
      },
      'C40.efficiency-of-two-products': (q) => {
        const [[a = NaN, ha = NaN] = [], [b = NaN, hb = NaN] = []] = rows(q);
        return say(a * ha * rs(q)[0]! + b * hb * rs(q)[0]! - cap(q, /worked ([\d,]+)/) * rs(q)[0]!);
      },
      'C40.efficiency-from-labour': (q) => say((directed(q)[0]! * rs(q)[2]!) / rs(q)[1]!),
      'C40.variance-on-units': (q) => {
        const [budget = NaN, spent = NaN] = rs(q);
        return say((budget * cap(q, /made ([\d,]+) units/)) / cap(q, /for ([\d,]+) units/) - spent);
      },
      'C40.expenditure-from-a-flexible-budget': (q) => {
        const [t1 = NaN, t2 = NaN, spent = NaN] = rs(q);
        const [h1 = NaN, h2 = NaN, h = NaN] = [...q.prompt.text.matchAll(/([\d,]+) hours/g)].map((m) => n(m[1]));
        const rate = (t2 - t1) / (h2 - h1);
        const fixed = t2 - rate * h2;
        return say(rate * h - (spent - fixed));
      },
      'C40.expenditure-from-percentages': (q) => {
        const budget = rs(q)[0]!;
        const spent = (budget * pc(q)[0]!) / 100 - directed(q)[0]!;
        return say((budget * pc(q)[1]!) / 100 - spent);
      },
      'C40.efficiency-worked-back': (q) => {
        const [rate = NaN, spent = NaN] = rs(q);
        const worked = (spent + directed(q)[0]!) / rate;
        expect(Number.isInteger(worked)).toBe(true);
        return say((cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) hours/) - worked) * rate);
      },
      'C40.efficiency-on-two-bases': (q) => {
        const units = cap(q, /made ([\d,]+)/);
        return say(rows(q).reduce((s, [, h = NaN, rate = NaN, worked = NaN]) => s + units * h * rate - worked * rate, 0));
      },
      'C40.cost-variance-with-unfinished-work': (q) => {
        const [rate = NaN, spent = NaN] = rs(q);
        const each = rate * cap(q, /is (\d+) hours/);
        return say(cap(q, /completed ([\d,]+)/) * each + (cap(q, /Another ([\d,]+)/) * each * pc(q)[0]!) / 100 - spent);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('hours paid exceed idle hours, and figures stay believable', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C40.expenditure-with-idle-time', seed);
      expect(cap(q, /For (\d+) of/)).toBeLessThan(cap(q, /paid for ([\d,]+)/) / 4);
      expect(answerOf(q)).toMatch(/^₹ [\d,]+ (adverse|favourable)$/);
    }
  });
});
