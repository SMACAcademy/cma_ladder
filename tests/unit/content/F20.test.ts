import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F20.pack';
import { templates } from '@/generators/F/F20';
import { answerOf, cap, n, pc, rs, templateSuite } from './C01.suite';
import { add, col, financeChecks, times, yearsToRecover } from './finance.kit';

const say = (x: number) => `${x > 0 ? 'Accept' : 'Reject'}, as NPV is ${x < 0 ? '−' : ''}₹ ${Math.abs(x).toLocaleString('en-IN')}`;

describe('F20 NPV, IRR and index: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F20.npv-of-uneven-flows': (q) => {
        const [rate] = pc(q) as [number];
        const [flows, f] = [col(q, 'Cash inflow'), col(q, 'Factor')];
        f.forEach((x, i) => expect(Math.abs(x * (1 + rate / 100) ** (i + 1) - 1)).toBeLessThan(0.002));
        return times(flows, f) - rs(q)[0]!;
      },
      'F20.npv-of-level-flows-and-end-value': (q) => {
        const [out, yearly, end] = rs(q) as [number, number, number];
        const rate = cap(q, /return is (\d+)%/);
        const [a, f] = [cap(q, /years is (\d\.\d{3})/), cap(q, /alone is (\d\.\d{3})/)];
        // The annuity factor and the single factor belong to the same rate and life: a = (1 − f) ÷ i.
        expect(Math.abs((1 - f) / (rate / 100) - a)).toBeLessThan(0.008);
        return say(Math.round(yearly * a + end * f - out));
      },
      'F20.yearly-cash-that-just-pays': (q) => {
        const [out, end] = rs(q) as [number, number];
        const [a, f] = [cap(q, /years is (\d\.\d{3})/), cap(q, /alone is (\d\.\d{3})/)];
        const x = n(answerOf(q));
        expect(Math.abs(x * a + end * f - out)).toBeLessThan(5);
        return x;
      },
      'F20.npv-when-the-rate-changes': (q) => {
        const r = pc(q);
        const f = col(q, 'Cash inflow');
        const owed = f.reduce((o, x, i) => o * (1 + r[i]! / 100) - x, rs(q)[0]!);
        return -owed / r.reduce((g, x) => g * (1 + x / 100), 1);
      },
      'F20.index-from-npv': (q) => 1 + rs(q)[1]! / rs(q)[0]!,
      'F20.outlay-from-index-and-npv': (q) => {
        const x = n(answerOf(q));
        expect(x * cap(q, /index of (\d\.\d\d)/) - x).toBeCloseTo(rs(q)[0]!, 4);
        return x;
      },
      'F20.index-with-a-later-outlay': (q) => {
        const f = col(q, 'Factor');
        const flows = col(q, 'Cash inflow').map((x) => (Number.isNaN(x) ? 0 : x));
        expect(flows[0]).toBe(0);
        return times(flows, f) / (rs(q)[0]! + rs(q)[1]! * f[0]!);
      },
      'F20.irr-from-the-annuity-factor': (q) => {
        const years = cap(q, /for (\d+) years\. The/);
        const pct = n(answerOf(q));
        let owed = rs(q)[0]!;
        for (let i = 0; i < years; i += 1) owed = owed * (1 + pct / 100) - rs(q)[1]!;
        // Nothing is left to pay, but for the rounding of the factor.
        expect(Math.abs(owed) / rs(q)[0]!).toBeLessThan(0.002);
        return `${pct}%`;
      },
      'F20.irr-between-two-trial-rates': (q) => {
        const [low, high] = pc(q) as [number, number];
        const [up, down] = rs(q) as [number, number];
        return high - (down * (high - low)) / (up + down);
      },
      'F20.irr-from-cash-flows': (q) => {
        const [low, high] = pc(q) as [number, number];
        const [out, yearly, end] = rs(q) as [number, number, number];
        const rows = q.prompt.tables![0]!.rows;
        const value = (c: number) => yearly * n(rows[0]![c]) + end * n(rows[1]![c]);
        return high - ((out - value(2)) * (high - low)) / (value(1) - value(2));
      },
      'F20.outlay-recovered-in-present-values': (q) => {
        const k = cap(q, /exactly (\d)/);
        return add(col(q, 'Cash inflow').map((x, i) => (i < k ? x * col(q, 'Factor')[i]! : 0)));
      },
      'F20.discounted-payback-in-years': (q) => yearsToRecover(rs(q)[0]!, col(q, 'Cash inflow').map((x, i) => x * col(q, 'Factor')[i]!)),
      'F20.modified-npv': (q) => {
        const [r, k] = [cap(q, /inflows at (\d+)%/) / 100, cap(q, /capital is (\d+)%/) / 100];
        const f = cap(q, /that rate is (\d\.\d{3})/);
        expect(f * (1 + k) ** 3).toBeCloseTo(1, 2);
        const [a, b, c] = col(q, 'Cash inflow') as [number, number, number];
        return (a * (1 + r) ** 2 + b * (1 + r) + c) * f - rs(q)[0]!;
      },
      'F20.modified-irr': (q) => {
        const r = cap(q, /reinvested at (\d+)%/) / 100;
        const flows = col(q, 'Cash inflow');
        const end = add(flows.map((x, i) => x * (1 + r) ** (flows.length - 1 - i)));
        return (Math.exp(Math.log(end / rs(q)[0]!) / flows.length) - 1) * 100;
      },
      'F20.modified-irr-with-a-later-outlay': (q) => {
        const [fund, invest] = pc(q) as [number, number];
        const flows = col(q, 'Cash inflow');
        const end = flows[0]! * (1 + invest / 100) ** 2 + flows[1]! * (1 + invest / 100) + flows[2]!;
        const start = rs(q)[0]! + rs(q)[1]! / (1 + fund / 100);
        return (Math.exp(Math.log(end / start) / 4) - 1) * 100;
      },
    },
  });
  financeChecks(templates, pack);
});
