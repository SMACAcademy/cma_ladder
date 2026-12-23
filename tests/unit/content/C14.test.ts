import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C14';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, i = 1) => rows(q).map((r) => n(r[i]));
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const at = (xs: number[], i: number) => xs[i] ?? NaN;

describe('C14 Cost Accounting Standards 13 to 24: templates', () => {
  templateSuite(templates, {
    atLeast: 30,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C14.rate-of-a-service-centre': (q) => (total(col(q).slice(0, 4)) - total(col(q).slice(6))) / cap(q, /gave ([\d,]+) hours/),
      'C14.service-given-beyond-the-unit': (q) => {
        const lines = q.prompt.text.includes('another unit') ? 2 : q.prompt.text.includes('separate company') ? 3 : 4;
        return total(col(q).slice(0, lines).map((x) => x * cap(q, /gives ([\d,]+) hours/)));
      },
      'C14.effluent-cost-of-a-product': (q) => {
        const grams = rows(q).map((r) => n(r[1]) * n(r[2]));
        return at(grams, 0) * (at(rs(q), 0) / total(grams));
      },
      // All lines, less the later years of the campaign, detention, fitting, and freight recovered (which is in the sum once).
      'C14.selling-and-distribution-of-the-year': (q) => {
        const x = col(q);
        const years = cap(q, /for (\d) years/);
        return total(x) - (at(x, 1) * (years - 1)) / years - at(x, 4) - at(x, 6) - 2 * at(x, 7);
      },
      'C14.profit-as-per-cost-accounts': (q) => {
        const x = col(q);
        return at(x, 0) + at(x, 3) - (at(x, 1) + at(x, 2) + at(x, 6));
      },
      'C14.depreciation-by-output': (q) => {
        const [cost = NaN, residual = NaN] = rs(q);
        return (cap(q, /it made ([\d,]+)/) / cap(q, /to make ([\d,]+)/)) * (cost - residual);
      },
      'C14.depreciation-charged-to-output': (q) => {
        const x = col(q);
        return ((at(x, 0) - at(x, 1)) * (12 - at(x, 4))) / (at(x, 2) * 12);
      },
      'C14.amortisation-of-a-right': (q) => (at(rs(q), 0) / cap(q, /only (\d) years/)) * (cap(q, /for (\d) months of/) / 12),
      'C14.interest-charges-of-the-year': (q) => {
        const x = col(q);
        return at(x, 0) + at(x, 1) + at(x, 4) - at(x, 7);
      },
      'C14.interest-shared-by-funds-used': (q) => {
        const [term = NaN, working = NaN] = rs(q);
        return (term / total(col(q, 1))) * at(col(q, 1), 0) + (working / total(col(q, 2))) * at(col(q, 2), 0);
      },
      'C14.development-cost-for-a-year': (q) => {
        const x = col(q);
        return (total(x.slice(0, 3)) - at(x, 4) - at(x, 5)) / cap(q, /expected (\d) years/);
      },
      'C14.royalty-in-cost-of-production': (q) => {
        const [fee = NaN, per = NaN] = rs(q);
        const made = cap(q, /it made ([\d,]+) units/);
        return (fee * made) / cap(q, /about ([\d,]+) units/) + per * made;
      },
      'C14.joint-cost-by-net-value': (q) => {
        const [cost = NaN, scrap = NaN, disposal = NaN] = rs(q);
        const value = rows(q).map((r) => n(r[1]) * n(r[2]) - n(r[3]));
        return (at(value, 0) / total(value)) * (cost - (scrap - disposal));
      },
      'C14.quality-control-cost-of-a-product': (q) => {
        const [a, b] = [cap(q, /were ([\d,]+) tests/), cap(q, /and ([\d,]+) tests/)];
        return (total(col(q).slice(0, 4)) / (a + b)) * a;
      },
      'C14.manufacturing-cost': (q) => {
        const x = col(q);
        return total(x.slice(0, 3)) + at(x, 5) - at(x, 6) - at(x, 7);
      },
      'C14.overburden-cost-of-the-year': (q) => {
        const [ore = NaN, rock = NaN, raised = NaN, removed = NaN, cost = NaN] = col(q);
        return ((cost / removed) * rock * raised) / ore;
      },
      'C14.overburden-difference-from-the-books': (q) => {
        const [ore = NaN, rock = NaN, raised = NaN, removed = NaN, cost = NaN] = col(q);
        return Math.abs((cost * ((rock / ore) * raised)) / removed - cost);
      },
      'C14.current-stripping-ratio': (q) => {
        const [removed = NaN, open = NaN, close = NaN, ore = NaN] = col(q);
        return (removed + open - close) / ore;
      },
    },
  });
  levelSuite(templates, pack);

  it('two ways of leaving a cost out are never both true of one item', () => {
    const options = (id: string) => Array.from({ length: 60 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).flatMap((q) => q.options.map((o) => o.text));
    // Damages are also kept out of a cost statement, interest on a new plant is also left out of the charge,
    // and rework is also left out of quality control cost. So each label names its reason.
    expect(options('C14.pollution-cost-now-or-later')).not.toContain('Not included in any cost');
    expect(options('C14.pollution-cost-now-or-later')).toContain('Left out, as a fine or as damages paid');
    expect(options('C14.treat-the-interest')).not.toContain('Left out of interest and financing charges');
    expect(options('C14.kind-of-quality-cost')).not.toContain('Left out of quality control cost altogether');
  });

  it('the three kinds of user of a service all come up', () => {
    const texts = Array.from({ length: 40 }, (_, i) => build<McqQuestion>(templates, 'C14.service-given-beyond-the-unit', i + 1).prompt.text).join(' ');
    for (const who of ['another unit', 'separate company', 'outside party']) expect(texts).toContain(who);
  });
});
