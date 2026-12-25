/** F26.d1: Baumol's lot against the present way of drawing cash. F26.d2: the Miller-Orr limits, and six days run by them. */
import type { Rng } from '@/generators/rng';
import { baumolLot, cashPlanCost, millerOrr } from '@/engine/finance/workingCapital';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, num, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F26');

// ---------------------------------------------------------------- d1: Baumol

function buildLot(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const lot = rng.step(40_000, 1_60_000, 20_000);
  const rate = rng.pick([6, 8, 9, 10, 12]);
  const sale = rng.pick([80, 100, 120, 160, 200, 240, 300, 400]);
  const need = (lot * lot * rate) / (200 * sale);
  const times = rng.pick([4, 6, 12]);
  const now = need / times;
  const [c, e, q] = [cashPlanCost(need, sale, rate, now), cashPlanCost(need, sale, rate, lot), cashPlanCost(need, sale / 4, rate, lot / 2)];
  const saved = c.total - e.total;
  if (!clean(need / 12_000, now, c.interest, c.total, e.total, q.total, saved) || need > 60_00_000 || saved < 1500 || need / lot < 4 || (need / lot) % 1 !== 0) return null;
  const every = { 4: 'at the start of each quarter', 6: 'once in two months', 12: 'at the start of each month' }[times] as string;

  return {
    prompt: {
      text: `${firm} pays out ${inr(need / 12)} a month at an even rate. It keeps its spare money in securities that earn ${rate}% a year, and sells securities worth ${inr(now)} ${every}. Each sale costs ${inr(sale)}, whatever its size.\n\n(a) What does the present way cost in a year?\n(b) Find the economic lot by Baumol’s model, and the yearly saving that it brings.\n(c) A bank offers to sell the securities on-line for ${inr(sale / 4)} a sale. Find the new economic lot and its yearly cost.\n(d) State two assumptions of the model that may not hold for a real company.`,
    },
    conventions: ['Count two costs only: the cost of the sales, and the interest given up on cash in hand.', 'A new lot is sold when the last one is used up.'],
    checkpoints: [
      rupeeCheck('now', 'Yearly cost of the present way', c.total, 'Half a lot is in hand on average.'),
      rupeeCheck('lot', 'Economic lot at the present cost of a sale', lot, 'Need and rate must both be for a year.'),
      rupeeCheck('best', 'Yearly cost with the economic lot', e.total, 'The two parts should come out equal.', (x) => (need * sale) / (x.lot || NaN) + ((x.lot ?? 0) * rate) / 200),
      rupeeCheck('saved', 'Yearly saving in part (b)', saved, 'The cost of the present way against the cost with the economic lot.', (x) => (x.now ?? 0) - (x.best ?? 0)),
      rupeeCheck('online', 'Economic lot at the on-line price', lot / 2, 'The cost of a sale stands under a square root.', (x) => (x.lot ?? 0) / 2),
    ],
    answer: [
      { text: `**(a) and (b)**\nYearly need: ${inr(need / 12)} × 12 = ${inr(need)}.\nEconomic lot: √(2 × ${num(need)} × ${sale} ÷ ${rate / 100}) = √${num(lot * lot)} = **${inr(lot)}**.` },
      {
        text: '',
        tables: [
          statement('Yearly cost of holding cash (₹)', [`Lots of ${num(now)}`, `Lots of ${num(lot)}`], [
            ['Sales in a year', String(times), String(need / lot)], ['Cost of the sales', c.selling, e.selling], ['Average cash in hand', now / 2, lot / 2], [`Interest given up at ${rate}%`, c.interest, e.interest], ['**Yearly cost**', c.total, e.total],
          ]),
        ],
      },
      { text: `Saving: ${inr(c.total)} − ${inr(e.total)} = **${inr(saved)}** a year.` },
      { text: `**(c) On-line sales**\nEconomic lot: √(2 × ${num(need)} × ${sale / 4} ÷ ${rate / 100}) = **${inr(lot / 2)}**. A sale costs a quarter of what it did, so the lot is halved.\nYearly cost: ${(2 * need) / lot} × ${inr(sale / 4)} + ${inr(lot / 4)} × ${rate}% = ${inr(q.selling)} + ${inr(q.interest)} = ${inr(q.total)}, which is half of the cost in (b).` },
      { text: '**(d) Assumptions**\n1. Cash is used at an even and known rate. Real payments bunch around wages, taxes and bills, and receipts are uncertain.\n2. The company gets cash only by selling securities. A real company also takes in cash from customers every day.\nOther sound answers: the rate on securities and the cost of a sale stay the same, securities can be sold at once, and the company never runs short, so no safety balance is kept.' },
    ],
    guide: [
      step(1, `Present way: ${times} sales cost ${inr(c.selling)}`),
      step(1, `Interest on half a lot, and a present cost of ${inr(c.total)}`),
      step(1, `Economic lot of ${inr(lot)}, with a yearly need and a yearly rate`),
      step(1, `Cost with it of ${inr(e.total)}, and a saving of ${inr(saved)}`),
      step(1, `New lot of ${inr(lot / 2)} at the lower price`),
      step(1, `Its yearly cost of ${inr(q.total)}`),
      step(1, 'Two assumptions, each with a reason why it may fail'),
    ],
    watch: ['Turn the monthly need into a yearly one before you use a yearly rate.', 'Interest is lost on half a lot, not on a full one.', 'At the economic lot, the two costs are equal. Use that to check your work.'],
  };
}

function verifyLot(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [need, rate, now, sale, online] = [12 * g(/out ₹ ([\d,]+) a month/), g(/earn (\d+)%/), g(/worth ₹ ([\d,]+)/), g(/sale costs ₹ ([\d,]+)/), g(/on-line for ₹ ([\d,]+)/)];
  const cost = (b: number, c: number) => (need / c) * b + (c * rate) / 200;
  const lot = baumolLot(need, sale, rate);
  return agrees(s, { now: cost(sale, now), lot, best: cost(sale, lot), saved: cost(sale, now) - cost(sale, lot), online: baumolLot(need, online, rate) });
}

// ---------------------------------------------------------------- d2: Miller-Orr

/** Daily change of +a, nothing or −a, each with the same chance: variance is two thirds of a². */
const CASES: { a: number; sale: number; daily: number; gap: number }[] = [];
for (const daily of [0.02, 0.03, 0.04]) {
  for (const gap of [20_000, 30_000, 40_000, 50_000, 60_000]) {
    for (let a = 6000; a <= 30_000; a += 3000) {
      const sale = (gap ** 3 * 2 * (daily / 100)) / (a * a);
      if (Math.abs(sale - Math.round(sale)) < 1e-6 && sale >= 40 && sale <= 900 && Math.round(sale) % 10 === 0) CASES.push({ a, sale: Math.round(sale), daily, gap });
    }
  }
}
const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const signed = (x: number) => (x === 0 ? 'Nil' : x < 0 ? `−${inr(-x)}` : inr(x));

function buildBand(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const { a, sale, daily, gap } = rng.pick(CASES);
  const lower = rng.step(20_000, 80_000, 10_000);
  const { back, upper } = millerOrr(sale, (2 * a * a) / 3, daily / 100, lower);
  const [z, h] = [Math.round(back), Math.round(upper)];
  if (Math.abs(z - lower - gap) > 1e-6) return null;
  const run = (flows: number[]) => {
    let now = z;
    return flows.map((f, i) => {
      const before = now + f;
      const deal = before >= h || before <= lower ? before - z : 0;
      now = before - deal;
      return { day: DAY[i]!, f, before, deal, close: now };
    });
  };
  // One purchase, one sale, and a last day without a trade: a few tries find such a week.
  const fits = (week: ReturnType<typeof run>) => {
    const count = (sign: number) => week.filter((x) => x.deal * sign > 0).length;
    return count(1) === 1 && count(-1) === 1 && week.every((x) => x.before > 0 && x.f !== 0) && week[5]!.deal === 0 && week[5]!.close !== z;
  };
  const weeks = Array.from({ length: 30 }, () => run(DAY.map(() => 1000 * rng.int(-Math.round(gap / 1100), Math.round(gap / 700)))));
  const rows = weeks.find(fits);
  if (!rows) return null;
  const cash = rows[5]!.close;
  const [buy, sell] = [rows.find((x) => x.deal > 0)!, rows.find((x) => x.deal < 0)!];
  const cube = gap / 1000;

  return {
    prompt: {
      text: `${firm} manages its cash by the Miller-Orr model. On an ordinary day its cash may rise by ${inr(a)}, fall by ${inr(a)} or stay the same, and each of the three is equally likely. A purchase or sale of securities costs ${inr(sale)}. Securities earn ${daily}% a day. The company never wants less than ${inr(lower)} in cash.\n\n(a) Work out the variance of the daily change, the return point and the upper limit.\n(b) A festival week brings much larger flows than usual. The company begins Monday at the return point, and the table gives the net cash flow of six days. Show the balance of each day, and the securities bought or sold.\n(c) Why does the company do nothing on most days?`,
      tables: [{ head: ['Day', 'Net cash flow'], rows: rows.map((x) => [x.day, signed(x.f)]) }],
    },
    conventions: ['Distance from the lower limit to the return point = cube root of (3 × cost of a transaction × variance ÷ (4 × daily rate)). The upper limit is three times that distance above the lower limit.', `The cube of ${cube} is ${num(cube ** 3)}.`, 'The company looks at its balance at the end of each day. If it is at a limit or beyond, it trades at once and brings the balance to the return point. Leave the cost of trading out of part (b).'],
    checkpoints: [
      rupeeCheck('gap', 'Distance from the lower limit to the return point', gap, 'The average change is nil, so variance is the average of the squares.'),
      rupeeCheck('back', 'Return point', z, 'Start from the lower limit.', (x) => lower + (x.gap ?? 0)),
      rupeeCheck('upper', 'Upper limit', h, 'Three distances up.', (x) => lower + 3 * (x.gap ?? 0)),
      rupeeCheck('buy', 'Securities bought in the six days', buy.deal, 'The balance that reached the upper limit or went above it, less the return point.', (x) => buy.before - (x.back ?? 0)),
      rupeeCheck('close', 'Balance at the end of Saturday', cash, 'Carry each closing balance to the next day.'),
    ],
    answer: [
      { text: `**(a) The limits**\nThe average daily change is nil. Variance: (${num(a)}² + ${num(a)}² + 0) ÷ 3 = ${num((2 * a * a) / 3)}.\nInside the cube root: 3 × ${sale} × ${num((2 * a * a) / 3)} ÷ (4 × ${daily / 100}) = ${num(gap ** 3)}.\nDistance: **${inr(gap)}**.\nReturn point: ${inr(lower)} + ${inr(gap)} = **${inr(z)}**.\nUpper limit: ${inr(lower)} + 3 × ${inr(gap)} = **${inr(h)}**.` },
      {
        text: '**(b) Six days**',
        tables: [
          { caption: 'Cash balance day by day (₹)', head: ['Day', 'Net cash flow', 'Balance before trading', 'Trade in securities', 'Closing balance'], rows: rows.map((x) => [x.day, signed(x.f), inr(x.before), x.deal === 0 ? 'None' : x.deal > 0 ? `Buy ${inr(x.deal)}` : `Sell ${inr(-x.deal)}`, inr(x.close)].map((y) => y.replace('₹ ', ''))) },
        ],
      },
      { text: `On ${buy.day} the balance reaches the upper limit or passes it, so ${inr(buy.deal)} goes into securities. On ${sell.day} it reaches the lower limit or passes it, so securities worth ${inr(-sell.deal)} are sold.` },
      { text: '**(c) Doing nothing**\nEach trade has a fixed cost. While the balance is between the limits, the interest that a small trade would earn is less than its cost. The model lets cash wander, and acts only when a limit shows that the balance is too high or too low.' },
    ],
    guide: [
      step(1, `Variance of ${num((2 * a * a) / 3)}, from three equal chances`),
      step(1, `Distance of ${inr(gap)}, with the daily rate as a fraction`),
      step(1, `Return point of ${inr(z)} and upper limit of ${inr(h)}`),
      step(1, `Purchase of ${inr(buy.deal)} on ${buy.day}`),
      step(1, `Sale of ${inr(-sell.deal)} on ${sell.day}`),
      step(1, `No trade on the other days, and ${inr(cash)} at the end`),
      step(1, 'The fixed cost of a trade set against the interest gained by it'),
    ],
    watch: ['Use the variance, not the standard deviation, and a rate for a day.', `${daily}% is ${daily / 100} as a fraction.`, 'After a trade the balance is at the return point, and not at a limit.'],
  };
}

function verifyBand(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [a, sale, daily, lower] = [g(/rise by ₹ ([\d,]+)/), g(/securities costs ₹ ([\d,]+)/), g(/earn ([\d.]+)% a day/) / 100, g(/less than ₹ ([\d,]+)/)];
  const gap = Math.round(Math.cbrt((sale * a * a) / (2 * daily)));
  const [z, h] = [lower + gap, lower + 3 * gap];
  let [cash, bought] = [z, 0];
  for (const d of DAY) {
    const cell = s.prompt.tables?.[0]?.rows.find((r) => r[0] === d)?.[1] ?? '';
    cash += (cell.startsWith('−') ? -1 : 1) * figure(s, d);
    if (cash >= h) bought += cash - z;
    if (cash >= h || cash <= lower) cash = z;
  }
  return agrees(s, { gap, back: z, upper: h, buy: bought, close: cash });
}

export const lots = unitOf(1, 'Drawing cash in economic lots', 'Baumol’s model against the present way, and the effect of a cheaper sale', { build: buildLot, verify: verifyLot });
export const band = unitOf(2, 'Six days by the Miller-Orr model', 'Variance, return point and upper limit, and what to do each day', { build: buildBand, verify: verifyBand });
