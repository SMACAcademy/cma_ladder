import { describe } from 'vitest';
import { pack } from '@/content/F/F27.pack';
import type { Question } from '@/content/types';
import { templates } from '@/generators/F/F27';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const column = (q: Question, c = 1) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
/** Assets and liabilities by position: three assets, two other liabilities, bank borrowing. */
const sides = (q: Question) => {
  const v = column(q);
  return { assets: v[0]! + v[1]! + v[2]!, others: v[3]! + v[4]!, bank: v[5]! };
};
const conv = (q: Question, re: RegExp) => Number(re.exec(('conventions' in q ? q.conventions : []).join(' '))![1]);
const lakhs = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
/** Simple interest, day by day. */
const interest = (sum: number, pct: number, days: number) => ((sum * pct) / 100 / 360) * days;

describe('F27 financing working capital: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F27.cash-credit-against-a-loan': (q) => {
        const [hi, lo] = [lakhs(q, /needs ₹ ([\d.]+) lakh/), lakhs(q, /only ₹ ([\d.]+) lakh/)];
        let saved = 0;
        for (let m = 1; m <= 12; m++) saved += (hi * pc(q)[0]! - (m <= cap(q, /for (\d+) months/) ? hi : lo) * pc(q)[1]!) * (1000 / 12);
        return saved;
      },
      'F27.drawing-power': (q) => {
        const [stock, unpaid, debtors, old] = column(q) as [number, number, number, number];
        const paid = stock - unpaid;
        const good = debtors - old;
        return paid - (paid * conv(q, /margin of (\d+)%/)) / 100 + good - (good * conv(q, /and (\d+)% on debtors/)) / 100;
      },
      'F27.working-capital-gap': (q) => sides(q).assets - sides(q).others,
      'F27.part-above-the-core': (q) => {
        const v = column(q).sort((a, b) => a - b);
        return v.at(-1)! - v[0]!;
      },
      'F27.own-money-for-growth': (q) => {
        const [ca, ocl] = [lakhs(q, /assets of ₹ ([\d.]+) lakh/), lakhs(q, /liabilities of ₹ ([\d.]+) lakh/)];
        const own = (k: number) => k * ca - k * ocl - (0.75 * k * ca - k * ocl);
        return own(1 + pc(q)[0]! / 100) - own(1);
      },
      'F27.first-tandon-method': (q) => {
        const quarter = (sides(q).assets - sides(q).others) / 4;
        return /what is the most/.test(q.prompt.text) ? 3 * quarter : quarter;
      },
      'F27.second-tandon-method': (q) => sides(q).assets - sides(q).others - sides(q).assets / 4,
      'F27.third-tandon-method': (q) => {
        const { assets, others } = sides(q);
        const c = lakhs(q, /₹ ([\d.]+) lakh are core/);
        return assets - others - (c + (assets - c) / 4);
      },
      'F27.borrowing-above-the-ceiling': (q) => {
        const { assets, others, bank } = sides(q);
        const own = (/the first Tandon/.test(q.prompt.text) ? assets - others : assets) / 4;
        return own - (assets - others - bank);
      },
      'F27.finance-by-turnover': (q) => {
        const next = lakhs(q, /for ₹ ([\d.]+) lakh/) * (1 + pc(q)[0]! / 100);
        return next / 4 - next / 20;
      },
      'F27.turnover-method-with-own-funds': (q) => {
        const [s, own] = [lakhs(q, /sales of ₹ ([\d.]+) lakh/), lakhs(q, /funds of ₹ ([\d.]+) lakh/)];
        return s / 4 - (own > s / 20 ? own : s / 20);
      },
      'F27.interest-with-a-loan-part': (q) => {
        const [part, k, c, use] = pc(q) as [number, number, number, number];
        const limit = lakhs(q, /limit of ₹ ([\d.]+) lakh/);
        const loan = limit * (part / 100);
        return loan * (k / 100) + (limit - loan) * (use / 100) * (c / 100);
      },
      'F27.discount-on-commercial-paper': (q) => {
        // Search for the price that grows to the face value.
        const [face, i] = [rs(q)[0]!, (pc(q)[0]! / 100) * (cap(q, /after (\d+) days/) / 365)];
        let [a, b] = [0, face];
        for (let k = 0; k < 100; k++) {
          const m = (a + b) / 2;
          if (m * (1 + i) < face) a = m;
          else b = m;
        }
        return face - Math.round(a);
      },
      'F27.yearly-cost-of-paper': (q) => ((rs(q)[1]! - rs(q)[0]!) / rs(q)[0]! / cap(q, /after (\d+) days/)) * 36_000,
      'F27.cost-of-paper-with-issue-costs': (q) => {
        const [face, per100, , rating, agent] = rs(q) as [number, number, number, number, number];
        const net = (face / 100) * per100 - rating - agent;
        return ((face - net) / net / cap(q, /after (\d+) days/)) * 36_000;
      },
      'F27.paper-against-bank-credit': (q) => {
        const [face, per100, , costs] = rs(q) as [number, number, number, number];
        const net = (face / 100) * per100 - costs;
        return net + interest(net, pc(q)[0]!, cap(q, /for (\d+) days/)) - face;
      },
      'F27.interest-on-packing-credit': (q) => interest(rs(q)[0]! * (pc(q)[0]! / 100), pc(q)[1]!, cap(q, /after (\d+) days/)),
      'F27.rupees-from-an-export-bill': (q) => {
        const bill = cap(q, /\$ ([\d,]+)/) * cap(q, /₹ ([\d.]+) a dollar/);
        return bill - interest(bill, pc(q)[0]!, cap(q, /after (\d+) days/)) - cap(q, /fee of ₹ ([\d,]+)/);
      },
      'F27.what-is-left-at-shipment': (q) => {
        const [loan, bill] = rs(q) as [number, number];
        return bill - interest(bill, pc(q)[1]!, cap(q, /due after (\d+) days/)) - loan - interest(loan, pc(q)[0]!, cap(q, /goods (\d+) days/));
      },
    },
  });
  financeChecks(templates, pack);
});
