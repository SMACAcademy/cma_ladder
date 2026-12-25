import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V21.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V21';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const two = (x: number) => roundTo(x, 2).toFixed(2);
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const pv = (r: number, t: number) => roundTo((1 + r / 100) ** -t, 3);
const ann = (r: number, t: number) => roundTo(Array.from({ length: t }, (_, i) => (1 + r / 100) ** -(i + 1)).reduce((a, b) => a + b, 0), 3);
/** Every printed factor belongs to its rate and its time. */
function factorsHold(q: McqQuestion) {
  for (const row of table(q).rows) {
    const r = n(row[0]);
    table(q).head.slice(1).forEach((h, i) => {
      const t = Number(/of (\d+) |after (\d+) /.exec(h)!.slice(1).find((x) => x !== undefined));
      expect(Number(row[i + 1]), `${q.id} ${h} ${r}%`).toBe(h.includes('each') ? ann(r, t) : pv(r, t));
    });
  }
}
const redeemed = (q: McqQuestion) => { const m = /repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text); return m ? n(m[1]) : 1000; };

describe('V21 Bond prices and yields: templates', () => {
  templateSuite(templates, {
    atLeast: 29,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V21.price-with-half-yearly-coupons': (q) => {
        factorsHold(q);
        const [c, r] = pc(q) as [number, number];
        const m = 2 * cap(q, /in (\d+) years/);
        return round((c / 200) * 1000 * ann(r / 2, m) + 1000 * pv(r / 2, m));
      },
      'V21.price-of-a-zero-compounded-half-yearly': (q) => {
        factorsHold(q);
        return round(rs(q)[0]! * pv(pc(q)[0]! / 2, 2 * cap(q, /end of (\d+) years/)));
      },
      'V21.price-of-a-bond-with-rising-coupons': (q) => {
        factorsHold(q);
        const [c1, c2, r] = pc(q) as [number, number, number];
        const [a, m] = [cap(q, /first (\d+) years/), cap(q, /after (\d+) years/)];
        const answer = c1 * 10 * ann(r, a) + c2 * 10 * (ann(r, m) - ann(r, a)) + redeemed(q) * pv(r, m);
        // Year by year with exact factors it comes out within a few rupees.
        const exact = Array.from({ length: m }, (_, i) => ((i < a ? c1 : c2) * 10 + (i === m - 1 ? redeemed(q) : 0)) / (1 + r / 100) ** (i + 1)).reduce((x, y) => x + y, 0);
        expect(Math.abs(answer - exact)).toBeLessThan(1.5);
        return round(answer);
      },
      'V21.price-of-a-bond-repaid-in-two-parts': (q) => {
        factorsHold(q);
        const [c, r] = pc(q) as [number, number];
        const m = cap(q, /other half at the end of year (\d+)/);
        // What is owed at the start of each year brings the coupon of that year.
        const flows = Array.from({ length: m }, (_, i) => ((i === m - 1 ? 500 : 1000) * c) / 100 + (i >= m - 2 ? 500 : 0));
        const exact = flows.reduce((x, y, i) => x + y / (1 + r / 100) ** (i + 1), 0);
        const answer = c * 10 * ann(r, m - 1) + 500 * pv(r, m - 1) + (500 + c * 5) * pv(r, m);
        expect(Math.abs(answer - exact)).toBeLessThan(1.5);
        return round(answer);
      },
      'V21.perpetual-bond-with-a-later-step': (q) => {
        factorsHold(q);
        const [c1, c2, r] = pc(q) as [number, number, number];
        const m = cap(q, /a year for (\d+) years/);
        return round(c1 * 10 * ann(r, m) + ((c2 * 1000) / r) * pv(r, m));
      },
      'V21.coupon-that-brings-the-wanted-price': (q) => {
        factorsHold(q);
        const [r, m] = [pc(q)[0]!, cap(q, /for (\d+) years/)];
        return (cap(q, /receive ₹ ([\d,]+\d)/) - redeemed(q) * pv(r, m)) / ann(r, m) / 10;
      },
      'V21.yield-to-maturity-half-yearly-by-trial': (q) => {
        factorsHold(q);
        const [c, low, high] = pc(q) as [number, number, number];
        const m = 2 * cap(q, /in (\d+) years/);
        const price = cap(q, /quoted at ₹ ([\d,]+\d)/);
        const v = (i: number) => c * 5 * ann(i, m) + 1000 * pv(i, m);
        const y = 2 * (low + (v(low) - price) / (v(low) - v(high)));
        // The true yield lies close by.
        const back = Array.from({ length: m }, (_, i) => (c * 5 + (i === m - 1 ? 1000 : 0)) / (1 + y / 200) ** (i + 1)).reduce((a, b) => a + b, 0);
        expect(Math.abs(back - price)).toBeLessThan(6);
        expect((price < 1000) === (y > c)).toBe(true);
        expect(high).toBe(low + 1);
        return y;
      },
      'V21.yield-after-tax-on-coupon-and-gain': (q) => {
        factorsHold(q);
        const [c, t1, t2, low, high] = pc(q) as [number, number, number, number, number];
        const [price, m] = [cap(q, /for ₹ ([\d,]+\d) and/), cap(q, /in (\d+) years/)];
        const v = (i: number) => c * 10 * (1 - t1 / 100) * ann(i, m) + (1000 - ((1000 - price) * t2) / 100) * pv(i, m);
        return low + ((v(low) - price) / (v(low) - v(high))) * (high - low);
      },
      'V21.years-left-from-the-short-formula': (q) => {
        const [c, y] = pc(q) as [number, number];
        const price = cap(q, /sells at ₹ ([\d,]+\d)/);
        return (redeemed(q) - price) / ((y / 100) * ((price + redeemed(q)) / 2) - c * 10);
      },
      'V21.the-lower-of-two-yields': (q) => {
        const c = pc(q)[0]! * 10;
        const [, call, price] = rs(q) as [number, number, number];
        const y = (end: number, t: number) => ((c + (end - price) / t) / ((end + price) / 2)) * 100;
        const [a, b] = [y(call, cap(q, /date, in (\d+) years/)), y(1000, cap(q, /value in (\d+) years/))];
        return a < b ? `${two(a)}%, the yield to call` : `${two(b)}%, the yield to maturity`;
      },
      'V21.realised-yield-with-coupons-placed-elsewhere': (q) => {
        const [c, r] = pc(q) as [number, number];
        const m = cap(q, /in (\d+) years/);
        const end = 1000 + (c * 10 * ((1 + r / 100) ** m - 1)) / (r / 100);
        return (Math.exp(Math.log(end / cap(q, /for ₹ ([\d,]+\d)/)) / m) - 1) * 100;
      },
      'V21.return-for-one-year-on-a-bond-sold': (q) => {
        factorsHold(q);
        const [y0, c, y1] = pc(q) as [number, number, number];
        const [m, paid] = [cap(q, /in (\d+) years from now/), rs(q)[0]!];
        expect(Math.abs(paid - Array.from({ length: m + 1 }, (_, i) => (c * 10 + (i === m ? 1000 : 0)) / (1 + y0 / 100) ** (i + 1)).reduce((a, b) => a + b, 0))).toBeLessThan(0.51);
        return ((c * 10 * ann(y1, m) + 1000 * pv(y1, m) + c * 10 - paid) / paid) * 100;
      },
      'V21.price-one-year-on-at-the-same-yield': (q) => {
        const [c, y] = pc(q) as [number, number];
        const m = cap(q, /in (\d+) years/) - 1;
        const answer = round(cap(q, /sells at ₹ ([\d,]+\d)/) * (1 + y / 100) - c * 10);
        // The same price straight from the payments that are left.
        const straight = Array.from({ length: m }, (_, i) => (c * 10 + (i === m - 1 ? 1000 : 0)) / (1 + y / 100) ** (i + 1)).reduce((a, b) => a + b, 0);
        expect(Math.abs(straight - answer)).toBeLessThan(1.1);
        return answer;
      },
      'V21.which-bond-moves-most': (q) => {
        const y = pc(q)[0]!;
        const worth = (c: number, t: number, r: number) => Array.from({ length: t }, (_, i) => (c + (i === t - 1 ? 100 : 0)) / (1 + r / 100) ** (i + 1)).reduce((a, b) => a + b, 0);
        const left = table(q).rows.map((r) => worth(n(r[2]), n(r[1]), y + 1) / worth(n(r[2]), n(r[1]), y));
        const order = [...left].sort((a, b) => a - b);
        expect(order[1]! - order[0]!).toBeGreaterThan(0.0005);
        return table(q).rows[left.indexOf(q.prompt.text.includes('largest') ? order[0]! : order[3]!)]![0]!;
      },
      'V21.quoted-price-from-the-sum-paid': (q) => {
        const [face, paid] = rs(q) as [number, number];
        const m = /paid (\d+) months?(?: and (\d+) days)? ago/.exec(q.prompt.text)!;
        return ((paid - (face * pc(q)[0]! * (30 * Number(m[1]) + Number(m[2] ?? 0))) / 36_000) / face) * 100;
      },
      'V21.clean-price-between-two-coupons': (q) => {
        const [y, c] = pc(q) as [number, number];
        const part = cap(q, /Now (\d+) days/) / 180;
        const base = rs(q)[0]!;
        return base + base * (y / 200) * part - c * 5 * part;
      },
      'V21.rate-hidden-in-two-spot-rates': (q) => ((100 + pc(q)[1]!) ** 2 / (100 + pc(q)[0]!)) - 100,
      'V21.two-year-rate-that-starts-later': (q) => {
        const [a, b] = pc(q) as [number, number];
        const m = /for (\d) years? is [\d.]+% and that for (\d)/.exec(q.prompt.text)!;
        return (Math.exp((Number(m[2]) * Math.log(1 + b / 100) - Number(m[1]) * Math.log(1 + a / 100)) / 2) - 1) * 100;
      },
      'V21.rate-of-year-two-from-two-bonds': (q) => {
        const [, one, face, price] = rs(q) as [number, number, number, number];
        const c = pc(q)[0]! * 10;
        const d1 = one / 100;
        const d2 = (price - c * d1) / (face + c);
        return (d1 / d2 - 1) * 100;
      },
      'V21.bond-against-its-payments-sold-singly': (q) => {
        const [, c, quote] = rs(q) as [number, number, number];
        const f = table(q).rows.map((r, i) => { expect(Number(r[2])).toBe(pv(n(r[1]), i + 1)); return Number(r[2]); });
        const gain = c * (f[0]! + f[1]!) + (1000 + c) * f[2]! - quote;
        return `${gain > 0 ? 'Buy the bond and sell its payments' : 'Buy the payments and sell the bond'}: ₹ ${two(Math.abs(gain))} a bond`;
      },
      'V21.expected-rate-under-a-liquidity-premium': (q) => (100 + pc(q)[1]!) ** 2 / (100 + pc(q)[0]!) - 100 - cap(q, /premium of ([\d.]+)/),
      'V21.what-the-yield-curve-says': (q) => {
        const y = table(q).rows.map((r) => n(r[1]));
        const up = y.slice(1).map((x, i) => Math.sign(roundTo(x - y[i]!, 1)));
        if (Math.max(...y) - Math.min(...y) < 0.15) return 'Flat: short-term rates should stay as they are';
        if (up[0]! > 0 && up[2]! < 0) return 'Humped: short-term rates should go up first and later down';
        expect(new Set(up).size, q.id).toBe(1);
        return up[0]! > 0 ? 'Rising: short-term rates should go up' : 'Falling: short-term rates should go down';
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the bank on clean and dirty prices holds at least twelve pairs of statements', () => {
    const seen = new Set(Array.from({ length: 400 }, (_, i) => build(templates, 'V21.tf-clean-and-dirty-price', i + 1).prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(24);
  });

  it('verdicts go both ways', () => {
    const kinds: Record<string, (q: McqQuestion) => string> = {
      'V21.the-lower-of-two-yields': (q) => answerOf(q).split('to ')[1]!,
      'V21.bond-against-its-payments-sold-singly': (q) => answerOf(q).slice(0, 12),
      'V21.which-bond-moves-most': (q) => String(q.prompt.text.includes('largest')),
      'V21.rate-hidden-in-two-spot-rates': (q) => String(pc(q)[1]! > pc(q)[0]!),
    };
    for (const [id, of] of Object.entries(kinds)) {
      const seen = Array.from({ length: 200 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const first = seen.filter((x) => x === seen[0]).length;
      expect(new Set(seen).size, id).toBe(2);
      expect(Math.min(first, 200 - first), id).toBeGreaterThan(30);
    }
    const shapes = new Set(Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V21.what-the-yield-curve-says', i + 1)).split(':')[0]));
    expect(shapes.size).toBe(4);
  });
});
