import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R20';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R20.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/^[A-Z$€£₹ ]+(?=\d)/, '').replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const column = (s: DeskSheet, t: number) => s.prompt.tables![t]!.rows.map((r) => read(r[1]!));

describe('worked by hand from the printed figures', () => {
  it('whole question: both sides of each translated sheet agree, and the limit decides', () => {
    const [advice, signs] = [[] as boolean[], new Set<string>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const [cash, debtors, stock, plant, creditors, loan] = column(s, 0) as [number, number, number, number, number, number];
      const [old, now, low, high] = [/ stood at ₹ ([\d.]+\d)/, /Now it stands at ₹ ([\d.]+\d)/, /will fall to ₹ ([\d.]+\d)/, /rises to ₹ ([\d.]+\d)/].map((x) => pick(s, x)) as [number, number, number, number];
      const move = now - old;
      const want = [cash + debtors + stock + plant - creditors - loan, cash + debtors + stock - creditors, cash + debtors - creditors - loan, cash + debtors + stock - creditors - loan].map((x) => x * move);
      const rows = s.answer[0]!.tables![0]!.rows.map((r) => r.slice(1).map(read));
      for (const j of [0, 1, 2, 3]) {
        const at = (i: number) => rows[i]![j]!;
        expect(at(0) + at(1) + at(2) + at(3)).toBe(at(4));
        expect(at(4) - at(5) - at(6) - at(7)).toBe(at(8));
        expect(at(8)).toBeCloseTo(want[j]!, 6);
      }
      expect([v.closing, v.current, v.monetary]).toEqual(want.slice(0, 3).map((x) => Math.round(Math.abs(x) * 1000)));
      const net = (cash + debtors + stock + plant - creditors - loan) * 1000;
      const [rf, rh, funds, limit] = [/one year at (\d+)%/, /rupee loan at (\d+)%/, /group are ₹ ([\d,]*\d)/, /fall below ₹ ([\d,]*\d)/].map((x) => pick(s, x)) as [number, number, number, number];
      expect(v.fall).toBeCloseTo(net * (now - low), 4);
      const plan = (rate: number) => net * (now + (now * rh) / 100 - rate - (rate * rf) / 100);
      expect(Math.abs(v.down! - plan(low))).toBeLessThan(1.1);
      expect(Math.abs(v.up! + plan(high))).toBeLessThan(1.1);
      const yes = s.answer[4]!.text.includes('Advice: carry out');
      expect(yes).toBe(funds - v.fall! < limit);
      advice.push(yes); signs.add(`${now > old}${want[2]! > 0}`);
    });
    expect(advice.filter(Boolean).length).toBeGreaterThan(50);
    expect(advice.filter((x) => !x).length).toBeGreaterThan(50);
    expect(signs.size).toBeGreaterThanOrEqual(3);
  });

  it('three prices: each policy wins at times, for a dearer and for a cheaper currency', () => {
    const wins = new Map<string, number>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const [n, p, m, k, f] = column(s, 0) as [number, number, number, number, number];
      const [a, b] = [pick(s, /from ₹ ([\d.]+\d) to/), pick(s, /to ₹ ([\d.]+\d), and/)];
      const year = (rate: number, price: number, units: number) => units * price * rate - units * m * rate - units * k - f;
      expect(v.before).toBeCloseTo(year(a, p, n), 4);
      const all = s.prompt.tables![1]!.rows.map((r) => {
        const pct = /(\d+)% (more|fewer)/.exec(r[2]!);
        return year(b, read(r[1]!), n * (1 + (pct ? Number(pct[1]) * (pct[2] === 'more' ? 1 : -1) : 0) / 100));
      });
      [v.k, v.l, v.m].forEach((x, i) => expect(Math.abs(x! - all[i]!)).toBeLessThan(0.51));
      expect(v.open! * (b - a)).toBeCloseTo(all[0]! - v.before!, 3);
      const best = all.indexOf(Math.max(...all));
      expect(s.answer[2]!.text).toContain(`Advice: policy ${'KLM'[best]},`);
      wins.set(`${b > a}${best}`, (wins.get(`${b > a}${best}`) ?? 0) + 1);
    });
    expect(wins.size, JSON.stringify([...wins])).toBeGreaterThanOrEqual(5);
    for (const i of [0, 1, 2]) expect((wins.get(`true${i}`) ?? 0) + (wins.get(`false${i}`) ?? 0), JSON.stringify([...wins])).toBeGreaterThan(10);
  });

  it('three prices: a sum per unit is printed with its paise, and leads to the printed profit', () => {
    const halves = new Set<boolean>();
    sweep(unit(2), (s) => {
      const lines = s.answer[0]!.text.split('\n').filter((l) => /^- \*\*[KLM]:/.test(l));
      expect(lines.length).toBe(3);
      for (const l of lines) {
        const [p, m, r, k, one, again, n, f, profit] = /\((\S+) − (\S+)\) × (\S+) − (\S+) = ₹ (\S+) for each unit\. (\S+) × (\S+) − (\S+) = \*\*₹ (\S+)\*\*/.exec(l)!.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number, number, number, number, number, number, number];
        expect((p - m) * r - k).toBeCloseTo(one, 6);
        expect(again).toBe(one);
        expect(one * n - f).toBeCloseTo(profit, 4);
        halves.add(Number.isInteger(one));
      }
    });
    expect(halves.size).toBe(2);
  });

  it('imports: price against units, and material from abroad as a cover', () => {
    const [ways, change] = [[] as boolean[], [] as boolean[]];
    sweep(unit(3), (s) => {
      const v = values(s);
      const [n, price, material, other, fixed] = column(s, 0) as [number, number, number, number, number];
      const [w, duty, a, b, lost, buy, most] = [/goods in for \D*([\d,]*\d) each/, /pays (\d+)% import/, /from ₹ ([\d.]+\d) to/, /to ₹ ([\d.]+\d), and the rival/, /lose (\d+)% of its units/, /abroad for \D*([\d,]*\d) per unit/, /up to ₹ ([\d,]*\d) a year/].map((x) => pick(s, x)) as [number, number, number, number, number, number, number];
      const landed = (r: number) => w * r + (w * r * duty) / 100;
      const year = (q: number, units: number, mat: number) => units * q - units * (mat + other) - fixed;
      expect(v.saved).toBeCloseTo(landed(a) - landed(b), 6);
      const before = year(price, n, material);
      expect(v.follow).toBeCloseTo(year(price - v.saved!, n, material), 4);
      expect(v.hold).toBeCloseTo(year(price, n * (1 - lost / 100), material), 4);
      expect(v.fallNow).toBeCloseTo(before - v.follow!, 4);
      expect(v.fallThen).toBeCloseTo(year(price, n, buy * a) - year(price - v.saved!, n, buy * b), 4);
      const extra = year(price, n, material) - year(price, n, buy * b);
      expect(v.extra).toBeCloseTo(Math.abs(extra), 4);
      const [lower, go] = [s.answer[1]!.text.includes('**lower the price**'), s.answer[3]!.text.includes('Advice: change')];
      expect(lower).toBe(v.follow! > v.hold!);
      expect(go).toBe(extra <= most);
      ways.push(lower); change.push(go);
    });
    for (const x of [ways, change]) {
      expect(x.filter(Boolean).length).toBeGreaterThan(40);
      expect(x.filter((y) => !y).length).toBeGreaterThan(40);
    }
  });

  it('board: every voice comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});
