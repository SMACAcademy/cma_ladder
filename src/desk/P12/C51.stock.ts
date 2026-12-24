/** C51.d1 and C51.d2: a daily order from records of demand, and three plans judged by expected profit and by expected regret. */
import { evpi, expected, regrets, stockPayoff, winner, withPerfectInformation } from '@/engine/costing/decisions';
import type { Rng } from '@/generators/rng';
import { THREE } from '@/generators/C/C51.shared';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, unitCheck } from '../P08/C22.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C51');
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const show = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));
/** A figure inside a sum: 1,200 or (−400). */
const term = (x: number) => (x < 0 ? `(−${num(-x)})` : num(x));
const sumOf = (xs: readonly number[], p: readonly number[]) => xs.map((x, j) => `${p[j]} × ${term(x)}`).join(' + ');
const read = (x: string | undefined) => { const t = x ?? ''; return t.startsWith('(') ? -Number(t.replace(/[(),]/g, '')) : t === 'Nil' ? 0 : Number(t.replace(/,/g, '')); };

// ---------------------------------------------------------------- d1

const SHOPS = [
  { who: 'A bakery in Nashik', many: 'plum cakes', one: 'cake', rest: 'a tea stall' },
  { who: 'A florist in Thrissur', many: 'bouquets', one: 'bouquet', rest: 'a maker of perfume' },
  { who: 'A fruit shop in Shimla', many: 'boxes of berries', one: 'box', rest: 'a maker of jam' },
  { who: 'A kitchen in Indore', many: 'dinner packs', one: 'pack', rest: 'a hostel' },
  { who: 'A dairy shop in Karnal', many: 'pots of cream', one: 'pot', rest: 'a sweet maker' },
  { who: 'A fish shop in Kakinada', many: 'baskets of crabs', one: 'basket', rest: 'a soup kitchen' },
] as const;
/** Cost, price, and what a piece left over brings: all with different profit and loss. */
const PRICES = [[60, 100, 40], [80, 140, 50], [90, 120, 50], [70, 110, 20], [120, 200, 80], [100, 150, 80], [50, 90, 30], [150, 210, 60], [40, 70, 10], [110, 150, 80]] as const;

function buildOrder(rng: Rng): DeskSheet | null {
  const x = rng.pick(SHOPS);
  const [cost, price, salvage] = rng.pick(PRICES);
  const p = rng.pick(THREE).map((v) => v / 10);
  const days = rng.pick([100, 150, 200, 250, 300]);
  const gap = rng.pick([10, 20]);
  const start = gap * rng.int(2, 5);
  const d = [start, start + gap, start + 2 * gap];
  const t = d.map((stock) => d.map((demand) => stockPayoff({ price, cost, salvage, stock, demand })));
  const ev = expected(t, p).map(tidy);
  const right = winner(ev);
  const mean = tidy(d.reduce((a, n, i) => a + n * p[i]!, 0));
  const [gain, over] = [price - cost, cost - salvage];
  const known = tidy(mean * gain);
  const worth = tidy(evpi(t, p));
  if (right < 0 || !clean(...p.map((v) => v * days), mean, known, worth, ...ev)) return null;
  const open = rng.pick([240, 300, 320]);
  const cheap = rng.bool();
  const fee = Math.round((worth * (cheap ? 0.7 : 1.3)) / 10) * 10;
  if (fee === worth || fee < 10 || cheap !== fee < worth) return null;
  const limit = Math.round((1000 * over) / (gain + over)) / 10;
  const more = [1, tidy(p[1]! + p[2]!), p[2]!];
  return {
    prompt: {
      text: `${x.who} buys ${x.many} every morning at ${inr(cost)} each and sells them at ${inr(price)}. What is left in the evening goes to ${x.rest} at ${inr(salvage)} each. The demand of the last ${days} days is shown below, and it will go on in the same way. The shop buys the same number every day.\n\n(a) Draw up the table of daily profits, with the probabilities.\n(b) How many ${x.many} should be bought each day?\n(c) An agency can tell each day’s demand in advance and without error. It asks ${inr(fee)} a day. Should the shop accept?\n(d) Confirm your answer to (b) by the chance at which one more ${x.one} is just worth buying.`,
      tables: [{ head: [`Demand (${x.many})`, 'Number of days'], rows: d.map((n, i) => [num(n), num(p[i]! * days)]) }],
    },
    conventions: ['Only these three numbers come into question, for demand and for the order.', 'A sale that is lost costs nothing more than its profit.'],
    checkpoints: [
      rupeeCheck('best', 'Highest expected profit of a day', ev[right]!, 'Weigh the three results of each order by the probabilities.', undefined, 0.4),
      unitCheck('mean', `Expected demand of a day (${x.many})`, mean, 'Weigh the three demands by their probabilities.'),
      rupeeCheck('known', 'Average daily profit if demand were known', known, 'Exactly the number asked for would be bought, and every piece sold.', (own) => (own.mean ?? 0) * gain, 0.4),
      rupeeCheck('worth', 'Worth of knowing the demand, for each day', worth, 'Compare the average profit with and without the knowledge.', (own) => (own.known ?? 0) - (own.best ?? 0), 0.4),
    ],
    answer: [
      {
        text: `**(a) Daily profits**\nA ${x.one} sold brings ${inr(price)} − ${inr(cost)} = ${inr(gain)}. One left over loses ${inr(cost)} − ${inr(salvage)} = ${inr(over)}. The probabilities are the shares of the ${days} days.`,
        tables: [{ caption: 'Profit or (loss) of a day (₹)', head: ['Bought', ...d.map((n, i) => `Demand ${n} (${p[i]})`), 'Expected profit'], rows: d.map((n, i) => [num(n), ...t[i]!.map(show), show(ev[i]!)]) }],
      },
      { text: `**(b) Best order**\nFor ${d[right]} ${x.many}: ${sumOf(t[right]!, p)} = ${num(ev[right]!)}. This is the highest expected profit, so **${d[right]} ${x.many}** should be bought each day.` },
      {
        text: [
          '**(c) Knowing the demand**',
          `- Expected demand: ${sumOf(d, p)} = ${num(mean)}.`,
          `- If each day’s demand were known, exactly that number would be bought, and nothing would be left over. Average profit: ${num(mean)} × ${gain} = ${num(known)}.`,
          `- Worth of the knowledge: ${num(known)} − ${num(ev[right]!)} = **${inr(worth)}** a day.`,
          fee < worth
            ? `The agency asks ${inr(fee)}, which is less. The shop should **accept**, and gains ${inr(worth - fee)} a day on average, or ${inr((worth - fee) * open)} in a year of ${open} days.`
            : `The agency asks ${inr(fee)}, which is more. The shop should **refuse**. It would lose ${inr(fee - worth)} a day on average, or ${inr((fee - worth) * open)} in a year of ${open} days.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Check by the chance of a sale**',
          `One more ${x.one} pays if its chance of being sold is above ${over} ÷ (${gain} + ${over}) = ${limit}%.`,
          ...d.slice(1).map((n, i) => `- Up to ${n}: sold with a chance of ${tidy(more[i + 1]! * 100)}%, so ${more[i + 1]! * 100 > limit ? 'buy them' : 'leave them'}.`),
          `This leads to ${d[right]} ${x.many} as before.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Probabilities of ${p.join(', ')} from the records`),
      step(1, `Table of nine daily profits, with ${inr(gain)} for each ${x.one} sold and a loss of ${inr(over)} for each one left`),
      step(1, 'Expected profit of each of the three orders'),
      step(1, `Choice of ${d[right]} ${x.many}, with ${inr(ev[right]!)}`),
      step(1, `Average profit with known demand: ${inr(known)}`),
      step(1, `Worth of ${inr(worth)} a day, and the advice to ${fee < worth ? 'accept' : 'refuse'}`),
      step(1, `Limit of ${limit}% and the comparison with the chances of a sale`),
    ],
    watch: [
      'Divide by the total number of days to get probabilities. They must add up to 1.',
      'The knowledge is worth only what it **adds** to the profit that is earned without it.',
      'The expected demand is an average. It need not be a number that can be bought or that ever comes.',
    ],
  };
}

function verifyOrder(s: DeskSheet): boolean {
  const [cost, price, rest] = [grab(s, /morning at ₹ ([\d,]+) each/), grab(s, /sells them at ₹ ([\d,]+)\./), grab(s, /at ₹ ([\d,]+) each\. The demand/)];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(read) as [number, number]);
  const days = rows.reduce((a, r) => a + r[1], 0);
  const avg = (f: (n: number) => number) => rows.reduce((a, [n, k]) => a + f(n) * k, 0) / days;
  const mean = avg((n) => n);
  // What is missed on average: a sale lost costs its profit, a piece left over its loss.
  const miss = Math.min(...rows.map(([b]) => avg((n) => (n > b ? (n - b) * (price - cost) : (b - n) * (cost - rest)))));
  const known = mean * (price - cost);
  return days === grab(s, /last (\d+) days/) && agrees(s, { best: known - miss, mean, known, worth: miss });
}

export const orderUnit = unitOf(1, 'A daily order from the records', 'Profits for each demand, the best order, and what it is worth to know the demand', { build: buildOrder, verify: verifyOrder });

// ---------------------------------------------------------------- d2

const SCENES = [
  { firm: 'Tapti Sports', what: 'can bring out only one new article this year', plans: ['Tennis set', 'Yoga mat', 'Cricket kit'], events: ['Weak demand', 'Usual demand', 'Strong demand'] },
  { firm: 'Wainganga Timber', what: 'must choose one use for its new hall', plans: ['Door workshop', 'Paper store', 'Veneer plant'], events: ['Building slump', 'Steady building', 'Building boom'] },
  { firm: 'Lakshadweep Lines', what: 'has one free ship for the coming year', plans: ['Island cargo', 'Coal freight', 'Cruise service'], events: ['Low freight rates', 'Usual freight rates', 'High freight rates'] },
  { firm: 'Doon Valley Seeds', what: 'has land for only one kind of seed', plans: ['Maize seed', 'Pea seed', 'Lily seed'], events: ['Poor prices', 'Fair prices', 'Good prices'] },
  { firm: 'Kaziranga Camps', what: 'can open only one new camp', plans: ['Tent camp', 'Lodge camp', 'River camp'], events: ['Few guests', 'Usual guests', 'Many guests'] },
] as const;

function buildPlans(rng: Rng): DeskSheet | null {
  const x = rng.pick(SCENES);
  const p = rng.pick(THREE).map((v) => v / 10);
  const k = (a: number, b: number) => rng.step(a, b, 10) * 1000;
  const rows = rng.shuffle([[k(50, 90), k(90, 120), k(120, 150)], [k(-100, -40), k(100, 180), k(260, 380)], [k(0, 40), k(120, 170), k(170, 240)]]);
  const ev = expected(rows, p).map(tidy);
  const right = winner(ev);
  const top = [0, 1, 2].map((j) => Math.max(...rows.map((r) => r[j]!)));
  const all = tidy(withPerfectInformation(rows, p));
  const r = regrets(rows);
  const el = expected(r, p).map(tidy);
  const worth = el[right]!;
  if (right < 0 || !clean(...ev, ...el, all) || worth < 10_000) return null;
  // The plan that comes second.
  const second = [0, 1, 2].filter((i) => i !== right).sort((a, b) => ev[b]! - ev[a]!)[0]!;
  if (ev[right]! - ev[second]! < 3000) return null;
  const fee = Math.round((worth * rng.pick([0.8, 0.9])) / 1000) * 1000;
  if (fee >= worth) return null;
  return {
    prompt: {
      text: `${x.firm} ${x.what}. The table shows the profit or (loss) of the year for each plan, and the probabilities of the events.\n\n(a) Which plan has the highest expected profit?\n(b) Draw up the table of regrets and find the expected regret of each plan.\n(c) Show that both measures lead to the same plan, and that expected profit and expected regret of every plan add up to the same amount.\n(d) A research office offers a forecast for ${inr(fee)}. It is right in most cases, but not in all. What do you advise?`,
      tables: [{ caption: 'Profit or (loss) (₹)', head: ['Plan', ...x.events], rows: [...rows.map((v, i) => [x.plans[i]!, ...v.map(show)]), ['Probability', ...p.map(String)]] }],
    },
    conventions: ['Regret (opportunity loss) = highest profit of the event − profit of the plan.', 'The firm is guided by expected values.'],
    checkpoints: [
      rupeeCheck('best', 'Highest expected profit', ev[right]!, 'Weigh each row by the probabilities.'),
      rupeeCheck('all', 'Average profit if the event were always known', all, 'Take the highest profit of each column and weigh these three.'),
      rupeeCheck('worth', 'Smallest expected regret', worth, 'It is also the gap between the two figures before.', (own) => (own.all ?? 0) - (own.best ?? 0), 2),
      rupeeCheck('second', `Expected regret of ${x.plans[second]}`, el[second]!, 'Regrets of its row, weighed by the probabilities.', (own) => (own.all ?? 0) - ev[second]!, 2),
    ],
    answer: [
      {
        text: `**(a) Expected profits**\n${x.plans.map((n, i) => `- ${n}: ${sumOf(rows[i]!, p)} = ${show(ev[i]!)}`).join('\n')}\n**${x.plans[right]}** has the highest expected profit.`,
      },
      {
        text: `**(b) Regrets**\nThe highest profits of the three events are ${top.map(num).join(', ')}.`,
        tables: [{ caption: 'Regrets (₹)', head: ['Plan', ...x.events.map((e, j) => `${e} (${p[j]})`), 'Expected regret'], rows: r.map((v, i) => [x.plans[i]!, ...v.map(show), num(el[i]!)]) }],
      },
      {
        text: `**(c) The two measures together**\nThe average profit with a perfect forecast would be ${sumOf(top, p)} = ${num(all)}. Each plan falls short of it by its expected regret. So the plan that earns most, **${x.plans[right]}**, also misses least.`,
        tables: [{ caption: 'Both measures (₹)', head: ['Plan', 'Expected profit', 'Expected regret', 'Together'], rows: x.plans.map((n, i) => [n, show(ev[i]!), num(el[i]!), num(all)]) }],
      },
      {
        text: [
          '**(d) The forecast**',
          `A forecast without any error would be worth ${inr(all)} − ${inr(ev[right]!)} = **${inr(worth)}**. This one is sometimes wrong, so it is worth less than that.`,
          `The price of ${inr(fee)} lies only ${inr(worth - fee)} below the ceiling. Unless the office can show that it is hardly ever wrong, the firm should decline or ask for a much lower price.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Expected profit of all three plans'),
      step(0.5, `Choice of ${x.plans[right]}, with ${inr(ev[right]!)}`),
      step(1, 'Table of regrets, worked out down each column'),
      step(1, 'Expected regret of all three plans'),
      step(1, `Same plan by both measures, as it has the smallest expected regret, ${inr(worth)}`),
      step(1, `Expected profit + expected regret = ${inr(all)} for every plan`),
      step(1, `Ceiling of ${inr(worth)} for a perfect forecast`),
      step(0.5, 'A forecast with errors is worth less, so decline or bargain'),
    ],
    watch: [
      'Find the regrets first and weigh them afterwards.',
      'A loss in the table makes the regret larger, not smaller.',
      'If the three totals in (c) differ, there is a slip in one of the expected values.',
    ],
  };
}

function verifyPlans(s: DeskSheet): boolean {
  const all = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, r.slice(1).map(read)] as const);
  const p = all.at(-1)![1];
  const rows = all.slice(0, -1);
  const mean = (v: readonly number[]) => (v[0]! * p[0]! * 10 + v[1]! * p[1]! * 10 + v[2]! * p[2]! * 10) / 10;
  const top = mean([0, 1, 2].map((j) => Math.max(...rows.map((r) => r[1][j]!))));
  const best = Math.max(...rows.map((r) => mean(r[1])));
  const box = s.checkpoints.find((c) => c.id === 'second')?.label ?? '';
  const other = rows.find((r) => box.endsWith(` ${r[0]}`));
  return other !== undefined && agrees(s, { best, all: top, worth: top - best, second: top - mean(other[1]) });
}

export const measuresUnit = unitOf(2, 'Expected profit and expected regret', 'Two measures, one choice, and the most that a forecast may cost', { build: buildPlans, verify: verifyPlans });
