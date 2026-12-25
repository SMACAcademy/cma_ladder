import { describe } from 'vitest';
import { pack } from '@/content/F/F04.pack';
import { templates } from '@/generators/F/F04';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const row = (q: { prompt: { tables?: { rows: string[][] }[] } }, i: number, c = 1) => n(q.prompt.tables![0]!.rows[i]![c]);

describe('F04 Reserve Bank, banks, NBFCs, insurers and pension funds: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F04.what-a-lender-keeps': (q) => {
        const [taken, costs] = rs(q) as [number, number];
        const [d, out, l] = pc(q) as [number, number, number];
        return Math.round(taken * (out / 100) * (l / 100) - taken * (d / 100) - costs);
      },
      'F04.premium-from-shared-losses': (q) => {
        const yearly = cap(q, /expects (\d+) homes/) * rs(q)[0]!;
        return Math.round((yearly * (100 + pc(q)[0]!)) / 100 / cap(q, /covers ([\d,]+) homes/));
      },
      'F04.pension-tied-to-last-pay': (q) => Math.round((rs(q)[0]! / cap(q, /1\/(\d+)/)) * Math.min(cap(q, /At most (\d+)/), cap(q, /after (\d+) years/))),
      'F04.a-few-nights-at-the-standing-facility': (q) => {
        const [repo, gap] = pc(q) as [number, number];
        const rate = /borrows/.test(q.prompt.text) ? repo + gap : repo - gap;
        return Math.round(((cap(q, /₹ (\d+) crore/) * 1e7 * rate) / 100) * (cap(q, /for (\d+) nights/) / 365));
      },
      'F04.is-it-an-nbfc-by-the-two-tests': (q) => {
        const a = Math.round((row(q, 2) / (row(q, 0) - row(q, 1))) * 100);
        const i = Math.round((row(q, 4) / row(q, 3)) * 100);
        return `${Math.min(a, i) > 50 ? 'Yes' : 'No'}: ${a}% of assets, ${i}% of income`;
      },
      'F04.deposits-covered-by-insurance': (q) => Math.min(500_000, row(q, 0) + row(q, 1) + row(q, 2)) + row(q, 0, 2) + row(q, 1, 2),
      'F04.pension-from-a-saved-fund': (q) => {
        const [r, share, pays] = pc(q) as [number, number, number];
        const years = cap(q, /for (\d+) years/);
        let fund = 0;
        for (let y = 0; y < years; y++) fund = fund * (1 + r / 100) + rs(q)[0]!;
        // The printed factor has three decimals, so the fund is rebuilt from it once it is seen to agree.
        const factor = Number(/a year is ([\d.]+\d)/.exec(q.prompt.text)![1]);
        if (Math.abs(fund / rs(q)[0]! - factor) > 0.001) return NaN;
        return Math.round((rs(q)[0]! * factor * share * pays) / 120_000);
      },
    },
  });
  financeChecks(templates, pack);
});
