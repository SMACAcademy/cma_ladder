import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K28.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K28';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `${rupee(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const dollars = (q: McqQuestion) => [...q.prompt.text.matchAll(/\$ (\d+\.\d\d)/g)].map((m) => Number(m[1]));

describe('K28 planning and operating variances: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'K28.price-part-for-the-buyer': (q) => {
        const [plan = NaN, fair = NaN, paid = NaN] = rs(q);
        const used = cap(q, /used ([\d,]+) kg/);
        // The usual variance less the part of the plan.
        return say((plan - paid) * used - (plan - fair) * used);
      },
      'K28.a-new-rate-in-mid-month': (q) => {
        const [old = NaN, , paid = NaN] = rs(q);
        const after = cap(q, /second half ([\d,]+) hours/);
        return say(old * after + (old * pc(q)[0]! * after) / 100 - paid * after);
      },
      'K28.buying-in-dollars': (q) => {
        const [plan = NaN, paid = NaN] = dollars(q);
        const used = cap(q, /and ([\d,]+) kg were/);
        return say(plan * used * cap(q, /dollar cost ₹ (\d+)/) - paid * used * cap(q, /dollar cost ₹ (\d+)/));
      },
      'K28.a-price-that-follows-an-index': (q) => {
        const plan = rs(q)[0]!;
        const move = cap(q, /index stood at (\d+)\. The firm/) / cap(q, /trade stood at (\d+)/) - 1;
        return say(-plan * move * cap(q, /used ([\d,]+) kg/));
      },
      'K28.price-paid-from-the-two-parts': (q) => {
        const [plan = NaN, fair = NaN] = rs(q);
        const [a = NaN, b = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
        const used = Math.abs(a) / Math.abs(plan - fair);
        // The usual variance is the sum of the parts.
        return rupee(plan - (a + b) / used);
      },
      'K28.usage-part-for-the-works': (q) => {
        const made = cap(q, /([\d,]+) cartons took/);
        return say(Math.round(made * cap(q, /needs ([\d.]+) kg/)) * rs(q)[0]! - cap(q, /cartons took ([\d,]+) kg/) * rs(q)[0]!);
      },
      'K28.a-pace-for-new-workers': (q) => {
        const each = cap(q, /take ([\d.]+) hours/) / (pc(q)[0]! / 100);
        return say((each * cap(q, /made ([\d,]+) cartons/) - cap(q, /cartons in ([\d,]+) hours/)) * rs(q)[0]!);
      },
      'K28.two-customs-for-usage': (q) => {
        const [plan = NaN, fair = NaN] = rs(q);
        const gap = Math.round(cap(q, /month ([\d,]+) cartons/) * cap(q, /revised to ([\d.]+) kg/)) - cap(q, /cartons took ([\d,]+) kg/);
        return rupee(Math.abs(Math.abs(gap * fair) - Math.abs(gap * plan)));
      },
      'K28.cost-of-an-outdated-standard': (q) => {
        const [plan = NaN, spent = NaN, fair = NaN] = rs(q);
        const made = cap(q, /made ([\d,]+) units/);
        return say(made * plan - spent - (made * fair - spent));
      },
      'K28.price-part-for-the-sales-office': (q) => {
        const [plan = NaN, market = NaN, got = NaN] = rs(q);
        const sold = cap(q, /firm sold ([\d,]+) units/);
        return say((got - plan) * sold - (market - plan) * sold);
      },
      'K28.share-and-price-of-the-sales-office': (q) => {
        const [plan = NaN, margin = NaN, market = NaN, got = NaN] = rs(q);
        const share = pc(q)[0]! / 100;
        const [first, real, sold] = [cap(q, /market of ([\d,]+) units/), cap(q, /out to be ([\d,]+) units/), cap(q, /firm sold ([\d,]+) units/)];
        // Everything, less the size of the market and its price.
        const all = (sold - first * share) * margin + (got - plan) * sold;
        return say(all - (real - first) * share * margin - (market - plan) * sold);
      },
      'K28.a-bonus-after-the-revision': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)));
        const market = rows.reduce((s, r) => s + r[0]! * r[2]!, 0);
        return rupee(((market - rows.reduce((s, r) => s + r[0]! * r[3]!, 0)) * pc(q)[0]!) / 100);
      },
      'K28.the-part-that-planners-could-avoid': (q) => {
        const [plan = NaN, known = NaN, market = NaN, paid = NaN] = rs(q);
        const used = cap(q, /buyer took ([\d,]+) kg/);
        return say((plan - paid) * used - (known - market) * used - (market - paid) * used);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the revised rate is in force only from the 16th', () => {
    for (let seed = 1; seed <= 60; seed++) expect(build<McqQuestion>(templates, 'K28.a-new-rate-in-mid-month', seed).prompt.text).toMatch(/From the 16th/);
  });
});
