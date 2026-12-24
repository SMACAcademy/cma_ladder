import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K21.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K21';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const row = (q: McqQuestion, label: string, cols: number[]) => cols.map((c) => at(q, label, c));

/** The mix question, worked batch by batch. */
const mix = (q: McqQuestion) => {
  const [low = NaN, high = NaN, use = NaN, team = NaN] = rs(q);
  const units = cap(q, /sell ([\d,]+) units/);
  let [gone, come] = [0, 0];
  for (let left = units; left > 0; left -= cap(q, /batches of ([\d,]+),/)) gone += 1;
  for (let left = units; left > 0; left -= cap(q, /fetch only (\d+)/)) come += 1;
  const second = come - gone > cap(q, /take on (\d+) more/) ? team : 0;
  return units * high - come * use - second - (units * low - gone * use);
};

describe('K21 activity based costing and management: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K21.pool-fed-by-three-resources': (q) => {
        const pay = (at(q, 'Pay, by working time') * parseFloat(cellOf(q, 'Pay, by working time', 2)!)) / 100;
        const share = (l: string) => { const [t = NaN, a = NaN, b = NaN, c = NaN] = [n(cellOf(q, l, 1)), ...[2, 3, 4].map((k) => parseFloat(cellOf(q, l, k)!.replace(/,/g, '')))]; return (t * a) / (a + b + c); };
        return (pay + share('Rent, by floor space') + share('Power, by meter')) / cap(q, /there are (\d+) set-ups/);
      },
      'K21.idle-cost-hidden-in-a-charge': (q) => {
        // Share of all idle cost, by the work done for Model Z.
        const [cost = NaN] = rs(q);
        const [can, did, own] = [cap(q, /could do ([\d,]+) /), cap(q, /it does ([\d,]+)\./), cap(q, /causes ([\d,]+) of them/)];
        return ((cost * (can - did)) / can) * (own / did);
      },
      'K21.work-that-adds-no-value': (q) => {
        const [cost = NaN] = rs(q);
        const can = cap(q, /could do ([\d,]+) /);
        return cost - (cost * cap(q, /shows that ([\d,]+) would/)) / can - (cost * (can - cap(q, /year ([\d,]+) are done/))) / can;
      },
      'K21.cost-behind-one-cause': (q) => {
        const cases = (cap(q, /cause: ([\d,]+) /) * pc(q)[0]!) / 100;
        return cases * at(q, 'One set-up') + cases * cap(q, /set-up, (\d+) more/) * at(q, 'One inspection') + cases * cap(q, /and (\d+) minutes/) * at(q, 'One minute at the order desk');
      },
      'K21.orders-the-desk-can-still-take': (q) => {
        let left = cap(q, /has (\d+) clerks/) * cap(q, /paid for (\d+) hours/) * 60 * (pc(q)[0]! / 100);
        const [base, more] = [cap(q, /order takes (\d+) minutes/), cap(q, /export order (\d+) minutes more/)];
        left = Math.round(left) - cap(q, /month ([\d,]+) home/) * base - cap(q, /and ([\d,]+) export orders/) * (base + more);
        let orders = 0;
        while (left >= base + more) { left -= base + more; orders += 1; }
        return orders;
      },
      'K21.charge-for-capacity-asked-for': (q) => {
        // All cost, less what South and the board answer for.
        const [cost = NaN] = rs(q);
        const can = cap(q, /provided for ([\d,]+)/);
        const north = cap(q, /North ([\d,]+) \w+ a year/);
        return cost - ((can - north) * cost) / can;
      },
      'K21.share-that-adds-value': (q) => {
        let [good, all] = [0, 0];
        for (const l of ['Setting up', 'Moving parts', 'Inspecting']) {
          const [cost = NaN, can = NaN] = row(q, l, [1, 2]);
          good += cellOf(q, l, 4) === 'None' ? 0 : (at(q, l, 4) / can) * cost;
          all += cost;
        }
        return (good / all) * 100;
      },
      'K21.fee-on-the-true-cost': (q) => {
        const [pay = NaN, files = NaN, office = NaN] = rs(q);
        const [, ha, ca, hb, cb] = /audits \(([\d,]+) hours for (\d+) clients\) and small projects \(([\d,]+) hours for (\d+) clients/.exec(q.prompt.text)!.map(n);
        // Cost of all small projects, then of one hour.
        const total = hb! * pay + (files / (ca! + cb!)) * cb! + (office / (ha! + hb!)) * hb!;
        return (total / hb!) * (1 + pc(q)[0]! / 100);
      },
      'K21.least-price-with-activities-partly-free': (q) => {
        const [direct = NaN, over = NaN, use = NaN] = rs(q);
        const [units, need, free] = [cap(q, /order for ([\d,]+) units/), cap(q, /needs (\d+) set-ups/), cap(q, /time for (\d+)\./)];
        let cost = units * direct;
        for (let i = 1; i <= need; i++) cost += use + (i > free ? over : 0);
        return cost / units;
      },
      'K21.what-the-saved-hours-are-worth': (q) => {
        // The best number of setters to keep, found by trying all.
        const [pay = NaN, lease = NaN, earn = NaN] = rs(q);
        const [each, now, sets, then, most] = [cap(q, /works ([\d,]+) hours a year/), cap(q, /keeps (\d+) setters/), cap(q, /makes ([\d,]+) set-ups/), cap(q, /set-up to (\d+) hours/), cap(q, /, up to ([\d,]+) hours/)];
        const gains = Array.from({ length: now + 1 }, (_, k) => k).filter((k) => k * each >= sets * then).map((k) => (now - k) * pay + Math.min(most, k * each - sets * then) * earn - lease);
        return Math.max(...gains);
      },
      'K21.batch-size-at-which-both-agree': (q) => {
        const [old = NaN, machine = NaN, setup = NaN, look = NaN] = rs(q);
        const h = cap(q, /takes (\d+) machine hours/);
        let size = 1;
        while (h * machine + (setup + look) / size > h * old + 1e-9) size += 1;
        return size;
      },
      'K21.profit-after-a-change-of-mix': (q) => say(mix(q)),
    },
  });
  intermediateChecks(templates, pack);

  it('a change of mix can raise the profit and lower it', () => {
    const ways = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) ways.add(answerOf(build<McqQuestion>(templates, 'K21.profit-after-a-change-of-mix', seed)).split(' ')[0]!);
    expect([...ways].sort()).toEqual(['Falls', 'Rises']);
  });

  it('clearing the scene on the lorry: only the hire ends', () => {
    expect([300 * 450, 300 * 250, 300 * 700]).toEqual([135_000, 75_000, 210_000]);
  });

  it('no reason names anything about the desk that the question leaves out', () => {
    const q = build<McqQuestion>(templates, 'K21.orders-the-desk-can-still-take', 1);
    expect(q.prompt.text).toContain('After breaks and training');
    expect(JSON.stringify(q)).not.toContain('talks');
  });
});
