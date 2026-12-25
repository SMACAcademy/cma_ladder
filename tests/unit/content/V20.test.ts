import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V20.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V20';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const cellNo = (s: string) => Number(s.replace(/[^\d.−]/g, '').replace('−', '-'));
/** Cells of one column, by label or by number. */
const pick = (q: McqQuestion, label: string, i = 1) => cellNo(rows(q).find((r) => r[0] === label)![i]!);
const cro = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) crore/g)].map((m) => n(m[1]));
const factors = (q: McqQuestion) => q.conventions!.flatMap((c: string) => (c.startsWith('Present value') ? [...c.matchAll(/0\.\d+/g)].map((m) => Number(m[0])) : []));
const long = (next: number, g: number, k: number) => {
  let v = 0;
  for (let y = 1; y <= 1500; y++) v += (next * (1 + g / 100) ** (y - 1)) / (1 + k / 100) ** y;
  return v;
};
const WORDS = ['', 'one', 'two', 'three', 'four', 'five'];
/** Old and new shares of an offer. */
const terms = (q: McqQuestion) => {
  const m = /(\w+) new shares? for every (?:(\w+) shares|share) held/.exec(q.prompt.text)!;
  return [m[2] ? WORDS.indexOf(m[2]) : 1, WORDS.indexOf(m[1]!)] as const;
};

describe('V20 valuing shares by free cash flow and multiples: templates', () => {
  templateSuite(templates, {
    atLeast: 30,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V20.free-cash-flow-to-the-firm': (q) => {
        // From profit after interest and tax back to the flow of all who finance the firm.
        const [ebit, i] = [pick(q, 'Profit before interest and tax'), pick(q, 'Interest')];
        return (ebit - i) * 0.75 + i * 0.75 + pick(q, 'Depreciation') - pick(q, 'New fixed assets') - pick(q, 'Rise in working capital');
      },
      'V20.free-cash-flow-to-equity': (q) => {
        const [ebit, i] = [pick(q, 'Profit before interest and tax'), pick(q, 'Interest')];
        const firm = ebit * 0.75 + pick(q, 'Depreciation') - pick(q, 'New fixed assets') - pick(q, 'Rise in working capital');
        return firm - i * 0.75 + pick(q, 'New loans taken') - pick(q, 'Old loans repaid');
      },
      'V20.value-when-growth-costs-capital': (q) => {
        const [g, back, k] = pc(q) as [number, number, number];
        // Year by year: this year's profit pays for the capital that lets the next one grow.
        let [p, v] = [cro(q)[0]!, 0];
        for (let y = 1; y <= 1500; y++) {
          const more = (p * g) / 100;
          v += (p - more / (back / 100)) / (1 + k / 100) ** y;
          p += more;
        }
        return v;
      },
      'V20.terminal-value-of-the-firm': (q) => long(cro(q)[0]! * (1 + pc(q)[0]! / 100), pc(q)[0]!, pc(q)[1]!),
      'V20.value-of-three-flows-and-the-rest': (q) => {
        const [flows, f, [g, k]] = [rows(q).map((r) => cellNo(r[1]!)), factors(q), pc(q) as [number, number]];
        const end = Math.round(long(flows[2]! * (1 + g / 100), g, k));
        return flows.reduce((s, x, i) => s + x * f[i]!, 0) + end * f[2]!;
      },
      'V20.terminal-value-by-a-multiple': (q) => {
        const f = factors(q);
        return [1, 2, 3].reduce((s, i) => s + pick(q, 'Free cash flow to the firm', i) * f[i - 1]!, 0) + pick(q, 'EBITDA', 3) * cap(q, /for (\d+) times/) * f[2]!;
      },
      'V20.value-of-a-share-from-the-firm': (q) => (cro(q)[0]! - (cro(q)[1]! - cro(q)[2]!)) / cap(q, /and (\d+) crore shares/),
      'V20.share-value-after-all-claims': (q) => {
        const own = pick(q, 'Spare cash') + pick(q, 'Empty land, at market price');
        const others = pick(q, 'Loans') + pick(q, 'Preference shares') + pick(q, 'Share of outside owners in a subsidiary');
        return (cro(q)[0]! + own - others) / (pick(q, 'Shares today') + pick(q, 'New shares for debentures'));
      },
      'V20.price-to-earnings-that-growth-justifies': (q) => {
        const [kept, r, k] = pc(q) as [number, number, number];
        return long(1 - kept / 100, (kept * r) / 100, k);
      },
      'V20.required-return-inside-the-ratio': (q) => {
        const [payout, g] = pc(q) as [number, number];
        return (payout / 100 / cap(q, /at (\d+) times/)) * 100 + g;
      },
      'V20.multiple-for-each-point-of-growth': (q) => [...rows(q)].sort((a, b) => cellNo(a[1]!) / cellNo(a[2]!) / cellNo(a[3]!) - cellNo(b[1]!) / cellNo(b[2]!) / cellNo(b[3]!))[0]![0]!,
      'V20.price-to-book-that-returns-justify': (q) => {
        // Next dividend: earnings less what book value needs to grow.
        const [r, g, k] = pc(q) as [number, number, number];
        const b = rs(q)[0]!;
        return long((b * r) / 100 - (b * g) / 100, g, k);
      },
      'V20.net-assets-for-each-share': (q) => {
        const owed = pick(q, 'Loans and trade creditors') + pick(q, 'Preference share capital');
        return (pick(q, 'All assets, as in the books') - owed) / pick(q, 'Equity shares') + pick(q, 'Rise in the value of the land, not in the books') / pick(q, 'Equity shares');
      },
      'V20.net-assets-with-shares-partly-paid': (q) => {
        // The values of all shares together have to make up the net assets, with a gap of the unpaid amount between the two kinds.
        const [full, part, paid, worth] = [cap(q, /has (\d+) lakh/), cap(q, /and (\d+) lakh/), cap(q, /only ₹ ([\d.]+) has/), cap(q, /worth ₹ ([\d,]+) lakh/)];
        const v = (worth - full * (10 - paid)) / (full + part);
        expect(v).toBeGreaterThan(paid);
        return v;
      },
      'V20.average-of-net-assets-and-yield': (q) => {
        const [own, eps] = rs(q) as [number, number];
        const y = eps / (pc(q)[0]! / 100);
        return own + (y - own) / 2;
      },
      'V20.price-to-sales-that-margins-justify': (q) => {
        const [m, p, g, k] = pc(q) as [number, number, number, number];
        return long((m / 100) * (p / 100), g, k);
      },
      'V20.firm-value-to-its-profit': (q) => {
        const [debt, cash, ebit, dep] = cro(q) as [number, number, number, number];
        return (cap(q, /has (\d+) crore/) * cap(q, /trade at ₹ (\d+)/) + debt - cash) / (ebit + dep);
      },
      'V20.share-value-from-a-firm-multiple': (q) => {
        const [e, debt, cash] = cro(q) as [number, number, number];
        return (Number(/at ([\d.]+) times/.exec(q.prompt.text)![1]) * e - debt + cash) / cap(q, /and (\d+) crore shares/);
      },
      'V20.weighted-value-from-three-multiples': (q) => rows(q).reduce((s, r) => s + (cellNo(r[1]!) * cellNo(r[2]!) * cellNo(r[3]!)) / 100, 0),
      'V20.average-multiple-without-the-odd-firm': (q) => {
        const fit = rows(q).filter((r) => r[3]!.startsWith('Same'));
        expect(fit).toHaveLength(3);
        return rs(q)[0]! * (fit.reduce((s, r) => s + cellNo(r[1]!) / cellNo(r[2]!), 0) / 3);
      },
      'V20.price-after-a-rights-issue': (q) => {
        const [h, f] = terms(q);
        const [issue, p] = rs(q) as [number, number];
        return (h * p + f * issue) / (h + f);
      },
      'V20.value-of-a-right': (q) => {
        const [h] = terms(q);
        const [issue, p] = rs(q) as [number, number];
        const after = (h * p + issue) / (h + 1);
        expect((after - issue) / h).toBeCloseTo(p - after, 9);
        return p - after;
      },
      'V20.loss-if-the-rights-lapse': (q) => {
        // Wealth of one who acts in the best way less that of this holder.
        const [h] = terms(q);
        const [issue, p] = rs(q) as [number, number];
        const lot = cap(q, /owns ([\d,]+) shares/);
        const used = lot * (q.prompt.text.includes('half') ? 0.5 : 0.25);
        const after = (h * p + issue) / (h + 1);
        return lot * p - ((lot + used / h) * after - (used / h) * issue);
      },
      'V20.issue-price-for-a-wanted-price': (q) => {
        const [h, f] = terms(q);
        const p = rs(q)[0]!;
        const issue = n(answerOf(q));
        expect((h * p + f * issue) / (h + f)).toBeCloseTo(p * (1 - pc(q)[0]! / 100), 1);
        return issue;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('growth adds value in some firms and takes it away in others', () => {
    const notes = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'V20.value-when-growth-costs-capital', i + 1).explanation);
    const adds = notes.filter((x) => x.includes('adds value')).length;
    expect(adds).toBeGreaterThan(50);
    expect(adds).toBeLessThan(180);
  });
});
