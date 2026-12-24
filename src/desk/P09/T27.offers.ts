/** T27.d2: two machines on offer, compared by time between failures, time to repair, availability and yearly result. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const USES = [
  { firm: 'Himsagar Drinks', one: 'filling machine', many: 'filling machines' }, { firm: 'Khanij Stone', one: 'crusher', many: 'crushers' },
  { firm: 'Paridhan Shirts', one: 'cutting machine', many: 'cutting machines' }, { firm: 'Annapurna Rice', one: 'polishing machine', many: 'polishing machines' },
  { firm: 'Lohit Metals', one: 'press', many: 'presses' }, { firm: 'Tarini Port', one: 'loading belt', many: 'loading belts' },
] as const;
const LABEL = { run: 'Mean time between failures (hours of running)', fix: 'Mean time to repair (hours)', bill: 'Bill for each repair (₹)', fixed: 'Fixed costs of a year (₹)' } as const;

function build(rng: Rng): DeskSheet | null {
  const u = rng.pick(USES);
  // A runs longer between failures, B is back sooner.
  let [a, b, x, y, year] = [0, 0, 0, 0, NaN];
  for (let i = 0; i < 300 && !(year >= 2000 && year <= 6000); i++) {
    a = rng.step(80, 200, 5);
    b = rng.step(30, 75, 5);
    x = rng.int(8, 24);
    y = rng.int(1, 5);
    let both = a + x;
    while (both % (b + y) !== 0 && both <= 6000) both += a + x;
    year = both % (b + y) === 0 ? both * Math.max(1, Math.floor(rng.step(2400, 6000, 100) / both)) : NaN;
  }
  if (!(year >= 2000 && year <= 6000)) return null;
  const gain = rng.step(200, 900, 50);
  const [billA, billB] = [rng.step(1500, 6000, 250), rng.step(500, 2000, 250)];
  const [fixedA, fixedB] = [rng.step(150_000, 400_000, 10_000), rng.step(150_000, 400_000, 10_000)];
  const line = (run: number, fix: number, bill: number, fixed: number) => {
    const fails = year / (run + fix);
    const hours = fails * run;
    return { run, fix, bill, fixed, fails, hours, share: (100 * run) / (run + fix), earned: hours * gain, repairs: fails * bill, left: hours * gain - fails * bill - fixed };
  };
  const [p, q] = [line(a, x, billA, fixedA), line(b, y, billB, fixedB)];
  if (Math.abs(p.share - q.share) < 1 || p.left < 50_000 || q.left < 50_000 || Math.abs(p.left - q.left) < 20_000) return null;
  const better = p.left > q.left ? 'A' : 'B';
  const gap = Math.abs(p.left - q.left);
  const pc = (v: number) => `${toDecimals(v, 1)}%`;
  return {
    prompt: {
      text: `${u.firm} needs a ${u.one} for ${num(year)} hours a year. Two makes are on offer. Each hour of running brings a contribution of ${inr(gain)} before the costs in the table.\n\n(a) Which make is more reliable, and which is easier to put right after a failure? Give the reason.\n(b) Find the availability of both.\n(c) How many hours does each run in a year, and how often does it fail?\n(d) Which make leaves the firm better off in a year, and by how much?`,
      tables: [{
        head: ['Item', 'Make A', 'Make B'],
        rows: [
          [LABEL.run, num(p.run), num(q.run)],
          [LABEL.fix, num(p.fix), num(q.fix)],
          [LABEL.bill, num(p.bill), num(q.bill)],
          [LABEL.fixed, num(p.fixed), num(q.fixed)],
        ],
      }],
    },
    conventions: ['All output can be sold. A year consists of rounds of one run and one repair each.', 'Give the availability to one decimal place of a per cent. Work on with exact figures.'],
    checkpoints: [
      plainCheck('hoursA', 'Make A: hours of running in a year', p.hours, 'The share of running in one round, times the hours of the year.', undefined, 3),
      plainCheck('hoursB', 'Make B: hours of running in a year', q.hours, 'The share of running in one round, times the hours of the year.', undefined, 3),
      rupeeCheck('leftA', 'Make A: contribution less repairs and fixed costs', p.left, 'Contribution of the hours run, less the bills for all repairs, less the fixed costs.', (o) => (o.hoursA ?? 0) * gain - ((o.hoursA ?? 0) / p.run) * p.bill - p.fixed, 1),
      rupeeCheck('leftB', 'Make B: contribution less repairs and fixed costs', q.left, 'Contribution of the hours run, less the bills for all repairs, less the fixed costs.', (o) => (o.hoursB ?? 0) * gain - ((o.hoursB ?? 0) / q.run) * q.bill - q.fixed, 1),
      rupeeCheck('gap', 'Advantage of the better make in a year', gap, 'The difference between the two results.', (o) => Math.abs((o.leftA ?? 0) - (o.leftB ?? 0)), 2),
    ],
    answer: [
      { text: `**(a) Reliable, and easy to repair**\nMake A is **more reliable**: it runs ${p.run} hours before a failure, make B only ${q.run}. Make B is **easier to put right**: a repair takes ${q.fix} ${q.fix === 1 ? 'hour' : 'hours'}, against ${p.fix} for make A.` },
      { text: `**(b) Availability**\n- Make A: ${p.run} ÷ (${p.run} + ${p.fix}) = **${pc(p.share)}**\n- Make B: ${q.run} ÷ (${q.run} + ${q.fix}) = **${pc(q.share)}**\nMake ${p.share > q.share ? 'A' : 'B'} can be used for more of the time.${p.share > q.share ? '' : ' It fails more often, but the short repairs make up for that.'}` },
      { text: `**(c) Hours and failures in a year**\n- Make A: ${num(year)} ÷ ${p.run + p.fix} = ${num(p.fails)} rounds, so ${num(p.fails)} failures and ${num(p.fails)} × ${p.run} = **${num(p.hours)} hours**\n- Make B: ${num(year)} ÷ ${q.run + q.fix} = ${num(q.fails)} rounds, so ${num(q.fails)} failures and ${num(q.fails)} × ${q.run} = **${num(q.hours)} hours**` },
      {
        text: '**(d) Result of a year**',
        tables: [{
          caption: 'All figures in ₹',
          head: ['Item', 'Make A', 'Make B'],
          rows: [
            [`Contribution: hours × ${inr(gain)}`, num(p.earned), num(q.earned)],
            ['Less: bills for repairs', num(p.repairs), num(q.repairs)],
            ['Less: fixed costs', num(p.fixed), num(q.fixed)],
            ['**Left**', `**${num(p.left)}**`, `**${num(q.left)}**`],
          ],
        }],
      },
      { text: `The firm should take **make ${better}**. It leaves ${inr(gap)} a year more.` },
    ],
    guide: [
      step(1, 'Make A more reliable, make B easier to repair, each with its reason'),
      step(1, `Availability of ${pc(p.share)} and ${pc(q.share)}`),
      step(1, `Make A runs ${num(p.hours)} hours and fails ${num(p.fails)} times`),
      step(1, `Make B runs ${num(q.hours)} hours and fails ${num(q.fails)} times`),
      step(1, `Make A leaves ${inr(p.left)}`),
      step(1, `Make B leaves ${inr(q.left)}`),
      step(1, `Chooses make ${better}, better by ${inr(gap)}`),
    ],
    watch: [
      'A machine that seldom fails is not always available for more of the time. The length of a repair counts as well.',
      'The number of failures is the hours of the year divided by a whole round of running and repair.',
      'Compare what is left after repairs and fixed costs, not the hours alone.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [year, gain] = [grab(s, /for ([\d,]+) hours a year/), grab(s, /contribution of ₹ ([\d,]+)/)];
  const make = (col: number) => {
    const [run, fix, bill, fixed] = [figure(s, LABEL.run, col), figure(s, LABEL.fix, col), figure(s, LABEL.bill, col), figure(s, LABEL.fixed, col)];
    const hours = Math.round(year / (1 + fix / run));
    // Each hour of running carries its share of a repair bill.
    return { hours, left: Math.round(hours * (gain - bill / run) - fixed) };
  };
  const [a, b] = [make(1), make(2)];
  return (s.answer[4]?.text.includes(`make ${a.left > b.left ? 'A' : 'B'}**`) ?? false)
    && agrees(s, { hoursA: a.hours, hoursB: b.hours, leftA: a.left, leftB: b.left, gap: Math.abs(a.left - b.left) });
}

export const offerUnit = unitsFor('T27')(2, 'Seldom out of order, or soon back?', 'Reliability, ease of repair and availability of two makes, and the better choice for a year', { build, verify });
