import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C39';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['C39.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('range: with and without a range in the full case, and both limits of the buyer', () => {
    const [ranges, limits] = [{ yes: 0, no: 0 }, { yes: 0, no: 0 }];
    sweep(unit(1), (s) => {
      const v = values(s);
      const g = (c: number) => line(s, /^Yearly gain/, /^For /, c);
      expect([g(1), g(2)]).toEqual([v.gainIdle, v.gainPart]);
      expect(g(1)).toBeGreaterThan(g(2));
      expect(g(2)).toBeGreaterThan(g(3));
      ranges[g(3) > 0 ? 'yes' : 'no'] += 1;
      limits[/stop making them/.test(all(s)) ? 'yes' : 'no'] += 1;
    });
    for (const k of [ranges, limits]) expect(Math.min(k.yes, k.no), JSON.stringify([ranges, limits])).toBeGreaterThan(40);
  });

  it('hours: the proof table gives the gain, and both plans come up', () => {
    const plans = { all: 0, some: 0 };
    sweep(unit(2), (s) => {
      const v = values(s);
      const net = (c: number) => line(s, /^Proof/, /^Net/, c);
      const parts = (c: number) => [/^Contribution of P/, /^Contribution of Q/, /^Contribution of R/].reduce((t, l) => t + line(s, /^Proof/, l, c), 0) - line(s, /^Proof/, /bought/, c) - line(s, /^Proof/, /made, at/, c);
      expect(net(2) - net(1)).toBe(v.gain);
      expect(net(2)).toBe(v.net);
      expect([parts(1), parts(2)]).toEqual([net(1), net(2)]);
      expect(v.gain).toBeGreaterThan(0);
      plans[/buy none/.test(all(s)) ? 'all' : 'some'] += 1;
    });
    expect(Math.min(plans.all, plans.some)).toBeGreaterThan(30);
  });

  it('abroad: both statements add up, and the change goes both ways', () => {
    const way = { rises: 0, falls: 0 };
    sweep(unit(3), (s) => {
      const v = values(s);
      const [h, a] = [(l: RegExp, c: number) => line(s, /^At home/, l, c), (l: RegExp, c: number) => line(s, /^Abroad/, l, c)];
      for (const c of [1, 2]) {
        expect(h(/^Transfers/, c) - h(/Variable/, c) - h(/Fixed/, c) - h(/Tax/, c)).toBe(h(/^Profit after/, c));
        expect(a(/^Sales/, c) - a(/Transfers/, c) - a(/duty/, c) - a(/Selling/, c) - a(/Fixed/, c) - a(/Tax/, c)).toBe(a(/^Profit after/, c));
        expect(h(/^Profit after/, c) + a(/^Profit after/, c)).toBe(a(/^Group/, c));
      }
      const d = a(/^Group/, 2) - a(/^Group/, 1);
      expect(Math.abs(d)).toBe(v.change);
      expect(all(s)).toContain(d > 0 ? 'group’s profit rises' : 'group’s profit falls');
      way[d > 0 ? 'rises' : 'falls'] += 1;
    });
    expect(Math.min(way.rises, way.falls), JSON.stringify(way)).toBeGreaterThan(40);
  });

  it('the article before a product or a part is right', () => {
    for (const k of [1, 2, 3]) sweep(unit(k), (s) => expect(`${s.prompt.text} ${all(s)}`).not.toMatch(/\b[Aa] [aeio]\w+/));
  });

  it('theory: both forms', () => {
    const asked = new Set<boolean>();
    sweep(unit(4), (s) => asked.add(s.prompt.text.includes('general rule')));
    expect(asked.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('range', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 590', '₹ 440', '₹ 20']);
    expect(s.prompt.text).toMatch(/can make 7,000 lenses .* needs 2,000 .* at ₹ 520 plus freight of ₹ 20 .* sells at ₹ 990, .* spends ₹ 390/);
    expect(s.prompt.text).toMatch(/\(i\) 4,500 units, \(ii\) 5,800 units/);
    // (ii) 1,200 are free, so 800 sales at 130 are lost: 1,04,000 over 2,000 units is 52. Most: 540, below the 600 a projector can bear.
    expect(values(s)).toEqual({ part: 492, full: 570, most: 540, gainIdle: 200_000, gainPart: 96_000 });
  });

  it('hours', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 255 | ₹ 260 | ₹ 235', '₹ 130 | ₹ 80 | ₹ 190', '5 | 6 | 3', '1,800 | 2,000 | 900']);
    expect(s.prompt.text).toMatch(/has 22,800 skilled .* needs 650 special .* cost of ₹ 120 and 4 skilled .* at ₹ 230 each/);
    // Q 12,000 h, P 9,000 h, R 1,800 h at 30, 25 and 15: 3,60,000 + 2,25,000 + 27,000. R frees hours for 450 units.
    expect(values(s)).toEqual({ base: 612_000, low: 180, high: 220, inside: 650, gain: 22_500 + 2000, net: 612_000 - 149_500 + 24_500 });
  });

  it('abroad', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 400 | ₹ 100, for selling', '₹ 3,00,000 | ₹ 2,00,000', 'None | ₹ 1,100']);
    expect(s.prompt.text).toMatch(/sells 12,000 .* price is ₹ 550\. .* suggests ₹ 700\. .* 35% at home and at 40% abroad\. .* duty of 15%/);
    // At 550: 15 lakh less 35% and 42.1 lakh less 40%. At 700: 33 lakh less 35% and 21.4 lakh less 40%. 780 − 40 − 60 = 680.
    expect(values(s)).toEqual({ now: 975_000 + 2_526_000, top: 2_145_000 + 1_284_000, change: 72_000, fair: 680, effect: 62_400 });
  });
});
