import { describe } from 'vitest';
import { pack } from '@/content/A/A80.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A80';
import { cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
const col = (q: McqQuestion, i = 1) => q.prompt.tables![0]!.rows.map((r) => n(r[i]));
/** A percentage with decimals, from the text or the line under the question. */
const pct = (q: McqQuestion, re: RegExp) => Number(re.exec(`${q.prompt.text} ${q.conventions.join(' ')}`)![1]);
const MONTHS_LEFT: Record<string, number> = { 'July 2025': 9, 'August 2025': 8, 'September 2025': 7, 'November 2025': 5, 'December 2025': 4, 'January 2026': 3 };

describe('A80 electricity companies: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A80.security-deposit': (q) => cap(q, /load of (\d+) kW/) * 0.24 * cap(q, /category is (\d+)%/) * (cap(q, /every (\d+) days/) + 45) * sums(q)[0]!,
      'A80.interest-on-a-deposit': (q) => (sums(q)[0]! * cap(q, /interest at (\d+)%/) * MONTHS_LEFT[/on 1 (\w+ \d{4})/.exec(q.prompt.text)![1]!]!) / 1200,
      // Month by month: twelve months of the opening sum, nine of the new, six taken off for the refund.
      'A80.interest-on-changing-deposits': (q) => ((12 * sums(q)[0]! + 9 * sums(q)[1]! - 6 * sums(q)[2]!) * cap(q, /Interest is (\d+)%/)) / 1200,
      'A80.release-of-a-contribution': (q) => sums(q)[1]! / cap(q, /last (\d+) years/),
      'A80.balance-of-the-contribution': (q) => sums(q)[0]! - ((sums(q)[0]! * cap(q, /Depreciation is (\d+)%/)) / 100) * (2026 - cap(q, /1 April (\d{4})/)),
      'A80.depreciable-value': (q) => (sums(q)[0]! - sums(q)[1]!) * 0.9,
      'A80.weighted-average-rate': (q) => {
        const [c, r] = [col(q).slice(1), q.prompt.tables![0]!.rows.slice(1).map((x) => parseFloat(x[2]!))];
        return c.reduce((s, x, i) => s + x * r[i]!, 0) / c.reduce((s, x) => s + x, 0);
      },
      'A80.loan-for-the-tariff': (q) => Math.max(sums(q)[0]! * 0.7, sums(q)[0]! - sums(q)[1]!),
      'A80.return-on-equity': (q) => ((0.3 * sums(q)[0]! + 0.15 * sums(q)[1]!) * pct(q, /return is ([\d.]+)%/)) / 100,
      'A80.interest-on-the-normative-loan': (q) => ((sums(q)[0]! + 0.35 * sums(q)[1]! - 0.5 * sums(q)[2]!) * pct(q, /real loans is ([\d.]+)%/)) / 100,
      'A80.annual-fixed-cost': (q) => col(q).slice(0, 5).reduce((s, x) => s + x, 0),
      'A80.interest-on-working-capital': (q) => ((sums(q)[0]! / 8 + sums(q)[1]! * 0.15 + sums(q)[1]! / 12) * pct(q, /interest of (\d+)%/)) / 100,
      // MW × 8,760 hours × extra percentage, in lakh units, at paise a unit.
      'A80.incentive-for-extra-units': (q) => (((cap(q, /station of ([\d,]+) MW/) * 1000 * 8760) / 100_000) * (cap(q, /reached (\d+)%/) - cap(q, /factor is (\d+)%/)) * cap(q, /incentive is (\d+) paise/)) / 10_000,
      'A80.charge-for-each-unit': (q) => col(q).reduce((s, x) => s + x, 0) / ((cap(q, /makes ([\d,]+) lakh/) * (100 - cap(q, /uses (\d+)%/))) / 100),
      'A80.loss-on-a-replaced-asset': (q) => (sums(q)[0]! / cap(q, /life of (\d+) years/)) * (cap(q, /life of (\d+) years/) - cap(q, /for (\d+) years of/)) - sums(q)[1]!,
    },
  });
  intermediateChecks(templates, pack);
});
