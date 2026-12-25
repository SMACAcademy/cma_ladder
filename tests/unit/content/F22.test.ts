import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F22.pack';
import type { Question } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/F/F22';
import { at, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rowsOf = (q: Question) => q.prompt.tables![0]!.rows;
/** One day of a yearly figure. */
const day = (q: Question, l: string) => at(q, l) / 360;

describe('F22 policy, operating cycle and cash cycle: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'F22.current-assets-behind-a-ratio': (q) => rs(q)[0]! + rs(q)[0]! / (cap(q, /ratio of ([\d.]+):1/) - 1),
      'F22.temporary-need-at-the-peak': (q) => {
        const v = rowsOf(q).map((r) => n(r[1])).sort((a, b) => b - a);
        return v[0]! - v.at(-1)!;
      },
      'F22.days-in-the-material-store': (q) => at(q, 'Average stock of raw material') / day(q, 'Raw material used'),
      'F22.days-in-one-stage': (q) => (/in production/.test(q.prompt.text) ? at(q, 'Average work in progress') / day(q, 'Cost of production') : at(q, 'Average stock of finished goods') / day(q, 'Cost of goods sold')),
      'F22.operating-cycle-from-balances': (q) => rowsOf(q).slice(0, 4).reduce((s, r) => s + n(r[1]) / (n(r[3]) / 360), 0),
      'F22.cash-cycle-in-days': (q) => rowsOf(q).reduce((s, r) => s + (/received/.test(r[0]!) ? -1 : 1) * n(r[1]), 0),
      'F22.cash-cycles-in-a-year': (q) => {
        const [a, b, c] = [...q.prompt.text.matchAll(/(\d+) days/g)].map((m) => Number(m[1])) as [number, number, number];
        return 360 / (a + b - c);
      },
      'F22.working-capital-from-the-cycle': (q) => {
        const [cost, dep, cash] = rs(q) as [number, number, number];
        const [op, wait] = [...q.prompt.text.matchAll(/(\d+) days/g)].map((m) => Number(m[1])) as [number, number];
        const daily = (cost - dep) / 360;
        return daily * op - daily * wait + cash;
      },
      'F22.cash-freed-by-a-shorter-cycle': (q) => {
        const [a, b, c] = [...q.prompt.text.matchAll(/(\d+) days/g)].map((m) => Number(m[1])) as [number, number, number];
        return ((a + b + (/later than/.test(q.prompt.text) ? c : -c)) * rs(q)[0]!) / 360;
      },
      'F22.supplier-credit-for-a-target': (q) => {
        const [stock, collect, sooner, goal] = [...q.prompt.text.matchAll(/(\d+) days/g)].map((m) => Number(m[1])) as [number, number, number, number];
        return stock + collect - sooner - goal;
      },
      'F22.cash-cycle-of-a-trader': (q) => {
        const [o, c, p] = [at(q, 'Stock at the start'), at(q, 'Stock at the end'), at(q, 'Purchases')];
        const sold = p - (c - o);
        return (180 * (o + c)) / sold + at(q, 'Average debtors') / day(q, 'Sales') - at(q, 'Average creditors') / (p / 360);
      },
      'F22.return-under-a-policy': (q) => {
        const plans = rowsOf(q).map((r) => n(r[1]) + n(r[2])).sort((a, b) => a - b);
        const i = ['aggressive', 'moderate', 'conservative'].findIndex((k) => q.prompt.text.includes(k));
        return (100 * rs(q)[0]!) / plans[i]!;
      },
      'F22.return-after-moving-assets': (q) => {
        const [f, c, x] = rs(q) as [number, number, number];
        const [h, l] = pc(q) as [number, number];
        // Income changes by the difference of the rates on the sum moved.
        return (f * h + c * l + (/to fixed assets/.test(q.prompt.text) ? 1 : -1) * x * (h - l)) / (f + c);
      },
      'F22.owners-return-under-a-policy': (q) => {
        const [f, s] = rs(q) as [number, number];
        const [ca, m, i, t] = pc(q).map((x) => x / 100) as [number, number, number, number];
        const total = f + ca * s;
        // Return on assets twice over, less the loan rate, after tax.
        return 100 * (1 - t) * ((2 * m * s) / total - i);
      },
      'F22.current-ratio-after-new-finance': (q) => {
        const [a, b, x] = rs(q) as [number, number, number];
        if (/debentures/.test(q.prompt.text)) return (a + x) / b;
        return /repay/.test(q.prompt.text) ? a / (b + x) : (a + x) / (b + x);
      },
      'F22.yearly-interest-of-a-matched-plan': (q) => {
        const [f, b, x] = rs(q) as [number, number, number];
        const [l, s] = pc(q) as [number, number];
        return (f * l) / 100 + (b * l) / 100 + (x * s * cap(q, /For (\d+) months/)) / 1200;
      },
      'F22.price-of-a-cautious-plan': (q) => {
        const x = rs(q)[0]!;
        const [s, l, i] = pc(q) as [number, number, number];
        const busy = cap(q, /for (\d+) months/);
        let cost = 0;
        for (let m = 1; m <= 12; m++) cost += (x / 1200) * (l - (m <= busy ? s : i));
        return cost;
      },
      'F22.short-term-loan-in-the-season': (q) => {
        const [f, b, x, t] = rs(q) as [number, number, number, number];
        return f + b + x - t - (f + (b * pc(q)[0]!) / 100);
      },
    },
  });
  financeChecks(templates, pack);

  it('“left out the credit given to customers” is offered only where that slip gives a real figure', () => {
    const t = templates.find((x) => x.id === 'F22.supplier-credit-for-a-target')!;
    for (let seed = 1; seed <= 200; seed++) {
      const { question } = buildQuestion(t, seed);
      const [stock, goal] = [cap(question, /for (\d+) days in all/), cap(question, /cycle of (\d+)/)];
      if (stock <= goal) expect(JSON.stringify(question)).not.toContain('Left out the credit given to customers');
    }
  });
});
