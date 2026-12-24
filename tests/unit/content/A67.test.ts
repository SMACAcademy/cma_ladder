import { describe } from 'vitest';
import { pack } from '@/content/A/A67.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A67';
import { at, cap, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const digits = (s: string | undefined) => Number((s ?? '').replace(/\D/g, ''));
/** Rows of the question's table as numbers, without the first column. */
const grid = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(digits)) as number[][];
/** Options times fair value of each lot. */
const lots = (q: McqQuestion) => grid(q).map(([n, v]) => n! * v!) as [number, number, number];
const perHead = (q: McqQuestion) => cap(q, /grants ([\d,]+) options/) * rs(q)[0]!;

describe('A67 employee stock options: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A67.cost-by-intrinsic-value': (q) => cap(q, /grants ([\d,]+) options/) * at(q, 'Market price on the grant date') - cap(q, /grants ([\d,]+) options/) * at(q, 'Exercise price'),
      'A67.profit-under-the-two-values': (q) => {
        const n = cap(q, /grants ([\d,]+) options/) - cap(q, /expects ([\d,]+) of them/);
        const y = cap(q, /after (\d) years/);
        const intrinsic = at(q, 'Market price on the grant date') - at(q, 'Exercise price');
        return (n * at(q, 'Fair value of an option on the grant date')) / y - (n * intrinsic) / y;
      },
      'A67.yearly-cost-without-changes': (q) => (perHead(q) / cap(q, /after (\d) years/)) * cap(q, /its (\d+) managers/),
      'A67.first-year-cost-of-a-grant-within-the-year': (q) => {
        const [day, month, year] = /On (\d+) (\w+) (\d{4})/.exec(q.prompt.text)!.slice(1) as [string, string, string];
        const from = new Date(`${day} ${month} ${year} UTC`);
        // Whole months from the grant to 1 April of a year.
        const until = (y: number) => (y - from.getUTCFullYear()) * 12 + 3 - from.getUTCMonth();
        return ((cap(q, /grants ([\d,]+) options/) - cap(q, /expects ([\d,]+) of the/)) * rs(q)[0]! * until(2025)) / until(2027);
      },
      'A67.first-year-cost-with-expected-lapses': (q) => ((cap(q, /its (\d+) employees/) - cap(q, /year (\d+) employees leave/) - cap(q, /and (\d+) more/)) * perHead(q)) / 3,
      'A67.second-year-cost-after-a-new-estimate': (q) => {
        const [before, now] = [cap(q, /as (\d+) employees were/), cap(q, /expects (\d+) employees/)];
        // One more year on the new number, and one third taken back for those who will not stay.
        return ((now + (now - before)) * perHead(q)) / 3;
      },
      'A67.last-year-cost-with-actual-numbers': (q) => {
        const g = q.prompt.tables![0]!.rows.map((r) => [Number(r[1]), Number(r[2])]);
        const second = cap(q, /its (\d+) employees/) - g[0]![0]! - g[1]![0]! - g[1]![1]!;
        const end = cap(q, /its (\d+) employees/) - g[0]![0]! - g[1]![0]! - g[2]![0]!;
        return ((end + 2 * (end - second)) * perHead(q)) / 3;
      },
      'A67.premium-on-exercise': (q) => cap(q, /use ([\d,]+) vested/) * (rs(q)[0]! - rs(q)[1]!) + cap(q, /use ([\d,]+) vested/) * rs(q)[2]!,
      'A67.options-that-expire-unused': (q) => cap(q, /had ([\d,]+) vested/) * rs(q)[0]! - cap(q, /used ([\d,]+) options/) * rs(q)[0]!,
      'A67.balance-of-options-outstanding': (q) => (cap(q, /granted ([\d,]+) options/) - cap(q, /([\d,]+) options lapsed/) - cap(q, /that ([\d,]+) options were/)) * rs(q)[0]!,
      'A67.premium-over-the-life-of-a-scheme': (q) => {
        const n = (cap(q, /of (\d+) employees/) - cap(q, /(\d+) employees left/) - cap(q, /others, (\d+) let/)) * cap(q, /granted (\d+) options/);
        return n * rs(q)[0]! + n * rs(q)[1]! - n * rs(q)[2]!;
      },
      'A67.graded-vesting-first-year': (q) => (6 * lots(q)[0] + 3 * lots(q)[1] + 2 * lots(q)[2]) / 6,
      'A67.graded-vesting-after-two-years': (q) => lots(q)[0] + lots(q)[1] + lots(q)[2] - lots(q)[2] / 3,
      'A67.cost-of-a-purchase-scheme': (q) => cap(q, /(\d+) of them accept/) * cap(q, /offers (\d+) shares/) * (rs(q)[2]! - rs(q)[0]!),
      'A67.premium-in-a-purchase-scheme': (q) => cap(q, /buy ([\d,]+) shares/) * rs(q)[2]! - cap(q, /buy ([\d,]+) shares/) * rs(q)[0]!,
    },
  });
  intermediateChecks(templates, pack);
});
