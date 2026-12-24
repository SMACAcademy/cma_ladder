/** C48.d1 to C48.d4: a quotation for a repeat order, a learning rate from past months, a contract that rests on a rate, and two orders costed with the index. */
import { toDecimals } from '@/engine/math/round';
import { averageTime, learningFactor, learningIndex, totalTime } from '@/engine/costing/learning';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { grab, percentCheck as percentBox, rupeeCheck, statement, unitCheck } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C48');
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const MODEL = 'Use the cumulative average time model: whenever the total number made doubles, the average time for each unit made so far falls to the given percentage.';
const THINGS = [['patrol boat', 'patrol boats'], ['ropeway cabin', 'ropeway cabins'], ['radar mast', 'radar masts'], ['mobile clinic', 'mobile clinics'], ['stage organ', 'stage organs'], ['training aircraft', 'training aircraft']] as const;
const FIRMS = ['Dhruva Fabricators', 'Sagarika Engineering', 'Meru Assemblies', 'Tarang Works', 'Kalinga Craft Works', 'Agnishikha Engineering'] as const;
/** Hours and people take the plain box: the screen adds “(units)” to the other one. */
const plainCheck = (...args: Parameters<typeof unitCheck>): Checkpoint => ({ ...unitCheck(...args), unit: 'plain' });
const hoursCheck = (...args: Parameters<typeof unitCheck>): Checkpoint => ({ ...plainCheck(...args), tolerance: 0.5 });
const percentCheck = (...args: Parameters<typeof percentBox>) => ({ ...percentBox(...args), tolerance: args[4] ? 0.05 : 0 });

// ---------------------------------------------------------------- d1: quotation

function buildQuote(rng: Rng): DeskSheet | null {
  const [one, many] = rng.pick(THINGS);
  const rate = rng.pick([75, 80, 85, 90]);
  const first = rng.pick([800, 1600, 2400, 3200, 4000]);
  const [made, all] = rng.pick([[2, 4], [2, 8], [4, 8]] as const);
  const more = all - made;
  const [wage, voh] = [rng.pick([150, 180, 200, 250]), rng.pick([40, 50, 60])];
  const material = rng.step(1_00_000, 4_00_000, 20_000);
  const fixed = rng.step(1_00_000, 5_00_000, 50_000);
  const profit = rng.pick([20, 25]);
  const row = (x: number) => ({ avg: tidy(averageTime(first, x, rate)), total: tidy(totalTime(first, x, rate)) });
  const points = [1, 2, 4, 8].filter((x) => x <= all);
  const table = points.map((x) => ({ x, ...row(x) }));
  const hours = row(all).total - row(made).total;
  const cost = more * material + hours * (wage + voh) + fixed;
  const price = (cost * (100 + profit)) / 100;
  if (!clean(...table.flatMap((t) => [t.avg, t.total]), cost, price, (cost * profit) / 100)) return null;
  const wrongHours = more * row(all).avg;
  const firm = rng.pick(FIRMS);
  return {
    prompt: {
      text: `${firm} has built ${made} ${many} of a new type for a customer. The first one took ${num(first)} labour hours. The customer now asks for a price for ${more} more, to be built by the same workers without a break. A learning curve of ${rate}% holds.\n\n(a) Show the average time and the total time for 1, 2${all === 8 ? ', 4 and 8' : ' and 4'} units.\n(b) Find the cost of the new order and the price to be quoted, with a profit of ${profit}% on cost.\n(c) The sales head wants to cost the ${more} new units at the average time of all ${all}. Why would that be a mistake here?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [['Material for each unit', inr(material)], ['Wages for each labour hour', inr(wage)], ['Variable overhead for each labour hour', inr(voh)], ['Fixed cost caused by the new order', inr(fixed)]] }],
    },
    conventions: [MODEL],
    checkpoints: [
      hoursCheck('avg', `Average time for ${all} units (hours)`, row(all).avg, `Multiply the first time by ${rate}% once for each doubling.`),
      hoursCheck('total', `Total time for ${all} units (hours)`, row(all).total, 'Average × number of units.', (own) => (own.avg ?? 0) * all),
      hoursCheck('hours', 'Hours for the new order', hours, `Take off the hours already spent on the first ${made}.`, (own) => (own.total ?? 0) - row(made).total),
      rupeeCheck('cost', 'Cost of the new order', cost, 'Material by the unit, wages and variable overhead by the hour, fixed cost once.', (own) => more * material + (own.hours ?? 0) * (wage + voh) + fixed),
      rupeeCheck('price', 'Price to be quoted', price, `Add ${profit}% of the cost.`, (own) => ((own.cost ?? 0) * (100 + profit)) / 100, 2),
    ],
    answer: [
      {
        text: '**(a) Times on the curve**',
        tables: [{ caption: `Learning curve of ${rate}% (labour hours)`, head: ['Units so far', 'Average for each unit', 'Total'], rows: table.map((t, i) => [String(t.x), i === 0 ? num(t.avg) : `${num(table[i - 1]!.avg)} × ${rate}% = ${num(t.avg)}`, num(t.total)]) }],
      },
      { text: `**Hours for the new order:** ${num(row(all).total)} − ${num(row(made).total)} = ${num(hours)} hours.` },
      {
        text: '**(b) Cost and price**',
        tables: [statement(`Quotation for ${more} ${many} (₹)`, ['Amount'], [
          [`Material: ${more} × ${num(material)}`, more * material],
          [`Wages: ${num(hours)} × ${wage}`, hours * wage],
          [`Variable overhead: ${num(hours)} × ${voh}`, hours * voh],
          ['Fixed cost of the order', fixed],
          ['**Total cost**', cost],
          [`Profit at ${profit}% of cost`, price - cost],
          ['**Price**', price],
        ])],
      },
      {
        text: [
          '**(c) Why not the average?**',
          `The average of ${num(row(all).avg)} hours contains the slow first units, and above all the ${num(first)} hours of the first ${one}. Those hours have been worked and paid for. At the average the new order would be planned at ${more} × ${num(row(all).avg)} = ${num(wrongHours)} hours, which is ${num(wrongHours - hours)} hours too many.`,
          'The price would be too high, and the order might go to a firm that calculates better.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Averages on the curve, down to ${num(row(all).avg)} hours for ${all} units`),
      step(1, `Totals, with ${num(row(all).total)} hours for ${all} units`),
      step(1, `Hours of the new order: ${num(hours)}`),
      step(1, `Material of ${inr(more * material)}, not lowered by learning`),
      step(1, `Wages of ${inr(hours * wage)} and variable overhead of ${inr(hours * voh)}`),
      step(1, `Total cost of ${inr(cost)} and price of ${inr(price)}`),
      step(1, 'Says that the average contains the slow first units, already paid for, so the price would be too high'),
    ],
    watch: [
      'Lower the average once for each **doubling**, not once for each unit.',
      'The new order takes the difference of two totals. Never multiply the new units by the average of all.',
      'Material does not learn. Only costs that follow the labour hours fall.',
    ],
  };
}

function verifyQuote(s: DeskSheet): boolean {
  const [made, first, more, rate, profit] = [grab(s, /has built (\d+)/), grab(s, /took ([\d,]+) labour/), grab(s, /price for (\d+) more/), grab(s, /curve of (\d+)%/), grab(s, /profit of (\d+)% on cost/)];
  const all = made + more;
  const growth = (2 * rate) / 100;
  const total = first * growth ** Math.log2(all);
  const hours = total - first * growth ** Math.log2(made);
  const cost = more * figure(s, 'Material for each unit') + hours * (figure(s, 'Wages for each labour hour') + figure(s, 'Variable overhead for each labour hour')) + figure(s, 'Fixed cost caused by the new order');
  return agrees(s, { avg: total / all, total, hours, cost, price: cost + (cost * profit) / 100 });
}

export const quoteUnit = unitOf(1, 'Quotation for a repeat order', 'Times on the curve, cost and price of more units, and why the average misleads', { build: buildQuote, verify: verifyQuote });

// ---------------------------------------------------------------- d2: the rate from past months

function buildHistory(rng: Rng): DeskSheet | null {
  const [, many] = rng.pick(THINGS);
  const rate = rng.pick([70, 75, 80, 85, 90]);
  const lot = rng.pick([4, 5, 10]);
  const a1 = rng.pick([160, 200, 240, 320, 400]);
  const [a2, a4] = [tidy((a1 * rate) / 100), tidy((a1 * rate * rate) / 10_000)];
  const [t1, t2, t4] = [a1 * lot, a2 * 2 * lot, a4 * 4 * lot];
  const may = t2 - t1;
  const july = t4 - t2;
  const month = rng.pick([160, 180, 200]);
  const wage = rng.pick([180, 200, 250]);
  if (!clean(a2, a4, t2, t4, may, july)) return null;
  const workers = Math.ceil(july / month - 1e-9);
  const naive = Math.ceil((2 * may) / month - 1e-9);
  if (workers < 3 || naive <= workers || Math.abs(july % month) < 1e-6) return null;
  const firm = rng.pick(FIRMS);
  return {
    prompt: {
      text: `${firm} began to make ${many} by hand in May 2026. The records show ${lot} units in ${num(t1)} labour hours in May, and ${lot} more in ${num(may)} hours in June. In July ${2 * lot} are to be made. Each fitter works ${month} hours a month.\n\n(a) Find the learning rate.\n(b) Find the hours needed in July, and the wages at ${inr(wage)} an hour.\n(c) How many fitters must work on this product in July? How many would be planned if June’s speed were taken as fixed?\n(d) Name two things that could make the hours of July higher than the curve says.`,
    },
    conventions: [MODEL, 'Assume that the same curve goes on in July. Enough fitters who have built these units since May are at hand.', 'Round the number of fitters up to a whole person.'],
    checkpoints: [
      percentCheck('rate', 'Learning rate', rate, 'Compare the average of both months together with the average of May.'),
      hoursCheck('total', `Total hours for the first ${4 * lot} units`, t4, 'At the end of July the number made has doubled once more.', (own) => (4 * lot * a2 * (own.rate ?? 0)) / 100),
      hoursCheck('july', 'Hours needed in July', july, 'Take off the hours of May and June.', (own) => (own.total ?? 0) - t2),
      rupeeCheck('wages', 'Wages in July', july * wage, 'Hours × wage for each hour.', (own) => (own.july ?? 0) * wage),
      plainCheck('men', 'Fitters needed in July', workers, 'Divide by the hours of one fitter and round up.'),
      plainCheck('plain', 'Fitters planned at the speed of June', naive, 'Twice as many units as in June, at the same hours for each.'),
    ],
    answer: [
      {
        text: '**(a) Learning rate**',
        tables: [{ caption: 'Hours so far', head: ['At the end of', 'Units so far', 'Total hours', 'Average for each unit'], rows: [['May', String(lot), num(t1), num(a1)], ['June', String(2 * lot), num(t2), num(a2)]] }],
      },
      { text: `The number made doubled in June. The average fell from ${num(a1)} to ${num(a2)} hours: ${num(a2)} ÷ ${num(a1)} = **${rate}%**.` },
      {
        text: [
          '**(b) Hours and wages of July**',
          `- At the end of July: ${4 * lot} units, average ${num(a2)} × ${rate}% = ${num(a4)} hours, total ${4 * lot} × ${num(a4)} = ${num(t4)} hours.`,
          `- July alone: ${num(t4)} − ${num(t2)} = **${num(july)} hours**.`,
          `- Wages: ${num(july)} × ${inr(wage)} = **${inr(july * wage)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Fitters**',
          `- With learning: ${num(july)} ÷ ${month} = ${toDecimals(Math.round((july / month) * 100) / 100, 2)}, so ${workers} fitters.`,
          `- At the speed of June: 2 × ${num(may)} = ${num(2 * may)} hours, and ${num(2 * may)} ÷ ${month} = ${toDecimals(Math.round(((2 * may) / month) * 100) / 100, 2)}, so ${naive} fitters.`,
          `The plan without learning would ask for ${naive - workers} too many.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Why July may need more hours**',
          '1. Fitters leave, or new ones join the team. They start near the beginning of the curve.',
          '2. The work is broken off for some time, so that skill is lost, or the design is changed.',
          'Other sound points: the learning slows down after the first months, or material and parts arrive late.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Averages of ${num(a1)} and ${num(a2)} hours`),
      step(1, `Learning rate: ${rate}%`),
      step(1, `Total of ${num(t4)} hours for ${4 * lot} units`),
      step(1, `July: ${num(july)} hours`),
      step(0.5, `Wages: ${inr(july * wage)}`),
      step(0.5, `${workers} fitters with learning`),
      step(1, `${naive} fitters at the speed of June, and the difference`),
      step(1, 'Two sound reasons, half a mark each'),
    ],
    watch: [
      'The rate compares **averages of all units so far**. Hours of June ÷ hours of May is not the learning rate.',
      `In July the number made goes from ${2 * lot} to ${4 * lot}. That is one doubling.`,
      'Round people up, not to the nearest number: a part of a fitter cannot be hired.',
    ],
  };
}

function verifyHistory(s: DeskSheet): boolean {
  const [t1, may, month, wage] = [grab(s, /units in ([\d,]+) labour/), grab(s, /more in ([\d,]+) hours/), grab(s, /works (\d+) hours/), grab(s, /at ₹ ([\d,]+) an hour/)];
  // Each doubling multiplies the total by the same number.
  const g = (t1 + may) / t1;
  const july = (t1 + may) * (g - 1);
  return agrees(s, { rate: 50 * g, total: (t1 + may) * g, july, wages: july * wage, men: Math.ceil(july / month - 1e-6), plain: Math.ceil((2 * may) / month - 1e-6) });
}

export const historyUnit = unitOf(2, 'Learning rate from past months', 'The rate from two months, then hours, wages and workers for the third', { build: buildHistory, verify: verifyHistory });

// ---------------------------------------------------------------- d3: a contract that rests on a rate

function buildContract(rng: Rng): DeskSheet | null {
  const [, many] = rng.pick(THINGS);
  const [plan, real] = rng.pick([[75, 85], [80, 90], [70, 80], [75, 90]] as const);
  const x = rng.pick([4, 8]);
  const first = rng.pick([800, 1000, 1600, 2000, 2400]);
  const wage = rng.pick([200, 240, 250, 300]);
  const material = rng.step(60_000, 2_40_000, 20_000);
  const fixed = rng.step(1_00_000, 4_00_000, 50_000);
  const [hp, hr] = [tidy(totalTime(first, x, plan)), tidy(totalTime(first, x, real))];
  const cost = (h: number) => x * material + fixed + h * wage;
  const price = tidy(cost(hp) * 1.25);
  const [profit, actual] = [price - cost(hp), price - cost(hr)];
  if (!clean(hp, hr, averageTime(first, x, plan), averageTime(first, x, real), price) || actual === 0 || Math.abs(actual) < 10_000 || price % 100 !== 0) return null;
  const loss = actual < 0;
  const firm = rng.pick(FIRMS);
  const doublings = x === 4 ? 2 : 3;
  const chain = (r: number) => ` × ${r}%`.repeat(doublings);
  return {
    prompt: {
      text: `${firm} took a contract for ${x} ${many}, a product new to it. In its quotation it planned ${num(first)} labour hours for the first unit and a learning curve of ${plan}%. Material is ${inr(material)} for each unit, labour with variable overhead ${inr(wage)} an hour, and the fixed cost of the contract ${inr(fixed)}. The price was set at cost plus 25%.\n\n(a) Find the planned cost and the contract price.\n(b) The first unit took the planned time, but the workers in fact learnt on a curve of ${real}%. All other costs were as planned. Find the actual profit or loss.\n(c) State two ways in which the firm could protect itself in the next contract of this kind.`,
    },
    conventions: [MODEL],
    checkpoints: [
      hoursCheck('plan', 'Planned hours for the contract', hp, `Average on the ${plan}% curve × ${x} units.`),
      rupeeCheck('cost', 'Planned cost', cost(hp), 'Material, labour hours and the fixed cost.', (own) => x * material + fixed + (own.plan ?? 0) * wage),
      rupeeCheck('price', 'Contract price', price, 'Add a quarter of the cost.', (own) => (own.cost ?? 0) * 1.25),
      hoursCheck('real', 'Actual hours for the contract', hr, `Average on the ${real}% curve × ${x} units.`),
      rupeeCheck('result', loss ? 'Actual loss' : 'Actual profit', Math.abs(actual), 'Compare the price with the cost at the actual hours.', (own) => (loss ? -1 : 1) * ((own.price ?? 0) - x * material - fixed - (own.real ?? 0) * wage)),
    ],
    answer: [
      {
        text: [
          '**Working notes: hours**',
          `- Planned: average ${num(first)}${chain(plan)} = ${num(hp / x)}; total ${x} × ${num(hp / x)} = ${num(hp)} hours`,
          `- Actual: average ${num(first)}${chain(real)} = ${num(hr / x)}; total ${x} × ${num(hr / x)} = ${num(hr)} hours`,
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Contract as planned and as it turned out**',
        tables: [statement(`Contract for ${x} ${many} (₹)`, ['Planned', 'Actual'], [
          ['Material', x * material, x * material],
          ['Labour and variable overhead', hp * wage, hr * wage],
          ['Fixed cost', fixed, fixed],
          ['**Total cost**', cost(hp), cost(hr)],
          ['Contract price', price, price],
          ['**Profit or (loss)**', num(profit), loss ? `(${num(-actual)})` : num(actual)],
        ])],
      },
      { text: `The slower curve cost ${num(hr - hp)} more hours, or ${inr((hr - hp) * wage)}. The planned profit of ${inr(profit)} ${loss ? `turned into a loss of ${inr(-actual)}` : `shrank to ${inr(actual)}`}.` },
      {
        text: [
          '**(c) Protection in the next contract**',
          '1. **Test the rate first.** Build one or two units, find the rate from their hours, and fix the price only then, or agree on a separate price for the first units.',
          '2. **Share or limit the risk.** Quote with a careful, slower rate, or agree with the customer that labour hours beyond the plan are paid in part.',
          'Another sound point: keep the same workers on the job and avoid breaks, so that nothing learnt is lost.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Planned hours: ${num(hp)}`),
      step(1, `Planned cost: ${inr(cost(hp))}`),
      step(1, `Contract price: ${inr(price)}`),
      step(1, `Actual hours: ${num(hr)}`),
      step(1, `Actual ${loss ? 'loss' : 'profit'}: ${inr(Math.abs(actual))}`),
      step(1, 'First way of protection, with a word on how it helps'),
      step(1, 'Second way of protection, with a word on how it helps'),
    ],
    watch: [
      'The higher percentage is the **slower** curve. If your actual hours are fewer than planned, look again.',
      'The price is fixed by the contract. It does not rise with the actual cost.',
      'Material and the fixed cost are the same in both columns.',
    ],
  };
}

function verifyContract(s: DeskSheet): boolean {
  const [x, first, plan, material, wage, fixed, real] = [grab(s, /contract for (\d+)/), grab(s, /planned ([\d,]+) labour/), grab(s, /unit and a learning curve of (\d+)%/), grab(s, /Material is ₹ ([\d,]+)/), grab(s, /overhead ₹ ([\d,]+) an hour/), grab(s, /the contract ₹ ([\d,]+)/), grab(s, /learnt on a curve of (\d+)%/)];
  const total = (r: number) => first * ((2 * r) / 100) ** Math.log2(x);
  const cost = x * material + fixed + total(plan) * wage;
  // A quarter of the cost, less the extra hours.
  const result = cost / 4 - (total(real) - total(plan)) * wage;
  const box = s.checkpoints.find((c) => c.id === 'result');
  return box?.label === (result < 0 ? 'Actual loss' : 'Actual profit') && agrees(s, { plan: total(plan), cost, price: cost * 1.25, real: total(real), result: Math.abs(result) });
}

export const contractUnit = unitOf(3, 'A contract priced on the wrong curve', 'Planned price, the result when learning is slower, and how to guard against it', { build: buildContract, verify: verifyContract });

// ---------------------------------------------------------------- d4: two orders with the index

/** Four-figure logs. 85% is left out: its index from these logs differs in the third decimal from the true one. */
const LOGS: Record<number, number> = { 70: -0.1549, 75: -0.1249, 80: -0.0969, 90: -0.0458 };
const DEVICES = [['survey drone', 'survey drones'], ['dental scanner', 'dental scanners'], ['motor wheelchair', 'motor wheelchairs'], ['telescope', 'telescopes'], ['carved temple door', 'carved temple doors']] as const;
/** An average of hours, such as 73.2. */
const hrs = (x: number) => x.toLocaleString('en-IN', { maximumFractionDigits: 1 });
const minus = (x: number, dp: number) => `−${toDecimals(Math.abs(x), dp)}`;

function buildOrders(rng: Rng): DeskSheet | null {
  const [one, many] = rng.pick(DEVICES);
  const rate = rng.pick([70, 75, 80, 90]);
  const first = rng.pick([100, 200, 300, 400, 500]);
  const [x1, x2] = rng.pick([[10, 30], [20, 30], [20, 50], [30, 40], [30, 50], [40, 60]] as const);
  const more = x2 - x1;
  const [wage, voh, foh] = [rng.pick([150, 180, 200, 250]), rng.pick([40, 50, 60]), rng.pick([60, 80, 100, 120])];
  const material = rng.step(12_000, 60_000, 4_000);
  const b = Math.round(learningIndex(rate) * 1000) / 1000;
  const [f1, f2] = [x1, x2].map((x) => Math.round(learningFactor(x, rate) * 1000) / 1000) as [number, number];
  // The factor must be the same from the rounded index as from the exact one.
  if (Math.round((LOGS[rate]! / 0.301) * 1000) / 1000 !== b || [x1, x2].some((x, i) => Math.round(x ** b * 1000) / 1000 !== [f1, f2][i])) return null;
  const [a1, a2] = [tidy(first * f1), tidy(first * f2)];
  const [t1, t2] = [tidy(a1 * x1), tidy(a2 * x2)];
  const hours = t2 - t1;
  const [c1, c2, low] = [(t1 * (wage + voh + foh)) / x1 + material, (hours * (wage + voh + foh)) / more + material, (hours * (wage + voh)) / more + material];
  if (!clean(t1, t2, c1, c2, low)) return null;
  const firm = rng.pick(FIRMS);
  const each = (label: string, h: number, n: number, x: number): [string, number] => [`${label}: ${num(h)} × ${x} ÷ ${n}`, tidy((h * x) / n)];
  const parts1 = [each('Wages', t1, x1, wage), each('Variable overhead', t1, x1, voh), each('Fixed overhead', t1, x1, foh)] as const;
  const parts2 = [each('Wages', hours, more, wage), each('Variable overhead', hours, more, voh), each('Fixed overhead', hours, more, foh)] as const;
  if (!clean(...parts1.map((p) => p[1]), ...parts2.map((p) => p[1]))) return null;
  const [w1, w2] = [parts1, parts2].map((p) => p.map((q) => Math.round(q[1]))) as [number[], number[]];
  return {
    prompt: {
      text: `${firm} received a first order for ${x1} ${many}, a new product, and has just finished it. The first ${one} took ${num(first)} labour hours. The customer now orders ${more} more, to be made by the same workers at once. A learning curve of ${rate}% holds for all ${x2}.\n\nLog of ${rate / 100} = ${minus(LOGS[rate]!, 4)}; log of 2 = 0.3010.\n\n(a) Find the index of the learning curve.\n(b) Find the labour hours of the first order and of the repeat order.\n(c) Find the full cost of one unit in each of the two orders.\n(d) The workers and the works have time to spare, and fixed overhead does not change with the repeat order. What is the lowest price for one unit of this order at which the firm loses nothing? Why is it below the full cost?`,
      tables: [
        { caption: 'Costs', head: ['Particulars', 'Amount'], rows: [['Material for each unit', inr(material)], ['Wages for each labour hour', inr(wage)], ['Variable overhead for each labour hour', inr(voh)], ['Fixed overhead absorbed for each labour hour', inr(foh)]] },
        { caption: 'Number of units to the power of the index', head: ['Units', 'Factor'], rows: [[String(x1), toDecimals(f1, 3)], [String(x2), toDecimals(f2, 3)]] },
      ],
    },
    conventions: [MODEL, 'Average time = time of the first unit × (number of units) to the power of the index.', 'Round the index to three decimals and use the factors as printed. Wages are paid only for the hours worked.'],
    checkpoints: [
      hoursCheck('one', 'Hours of the first order', t1, `Average time for ${x1} units × ${x1}.`),
      hoursCheck('all', `Hours for all ${x2} units`, t2, `Average time for ${x2} units × ${x2}.`),
      hoursCheck('repeat', 'Hours of the repeat order', hours, 'The difference of the two totals.', (own) => (own.all ?? 0) - (own.one ?? 0)),
      rupeeCheck('full1', 'Full cost of one unit, first order', c1, 'Material, and all three rates for the hours of one unit.', (own) => ((own.one ?? 0) * (wage + voh + foh)) / x1 + material),
      rupeeCheck('full2', 'Full cost of one unit, repeat order', c2, 'The same material, but only the hours of the repeat order.', (own) => ((own.repeat ?? 0) * (wage + voh + foh)) / more + material),
      rupeeCheck('low', 'Lowest price for one unit of the repeat order', low, 'Which costs arise only because of this order?', (own) => ((own.repeat ?? 0) * (wage + voh)) / more + material),
    ],
    answer: [
      { text: `**(a) Index**\n${minus(LOGS[rate]!, 4)} ÷ 0.3010 = **${minus(b, 3)}**` },
      {
        text: '**(b) Labour hours**',
        tables: [{ caption: 'Hours on the curve', head: ['Units', 'Average for each unit', 'Total'], rows: [[`First ${x1}`, `${num(first)} × ${toDecimals(f1, 3)} = ${hrs(a1)}`, num(t1)], [`First ${x2}`, `${num(first)} × ${toDecimals(f2, 3)} = ${hrs(a2)}`, num(t2)], [`**Repeat order of ${more}**`, '', `**${num(hours)}**`]] }],
      },
      {
        text: '**(c) Full cost of one unit**',
        tables: [
          statement('First order (₹)', ['Amount'], [['Material', material], ...parts1.map((p, i) => [p[0], w1[i]!] as [string, number]), ['**Full cost**', c1]]),
          statement('Repeat order (₹)', ['Amount'], [['Material', material], ...parts2.map((p, i) => [p[0], w2[i]!] as [string, number]), ['**Full cost**', c2]]),
        ],
      },
      {
        text: [
          '**(d) Lowest price**',
          `Material ${num(material)} + wages ${num(w2[0]!)} + variable overhead ${num(w2[1]!)} = **${inr(low)}**.`,
          `The fixed overhead of ${inr(w2[2]!)} in the full cost is there with or without the order. A price above ${inr(low)} leaves something towards it. This holds for a single order while there is time to spare. In the long run prices have to cover fixed overhead too.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Index: ${minus(b, 3)}`),
      step(1, `First order: ${num(t1)} hours`),
      step(0.5, `All ${x2} units: ${num(t2)} hours`),
      step(0.5, `Repeat order: ${num(hours)} hours`),
      step(1, `Full cost of one unit in the first order: ${inr(c1)}`),
      step(1, `Full cost of one unit in the repeat order: ${inr(c2)}`),
      step(1, `Lowest price: ${inr(low)}`),
      step(1, 'Says that fixed overhead does not change with the order, so any price above variable cost helps'),
    ],
    watch: [
      `The formula gives the **average** for all units from the first one on. Multiply by ${x1} and by ${x2} before you subtract.`,
      'Material for one unit is the same in both orders. Overhead absorbed by the hour falls with the hours.',
      'Fixed overhead belongs in the full cost, but not in the lowest price for one extra order.',
    ],
  };
}

function verifyOrders(s: DeskSheet): boolean {
  const [x1, first, more] = [grab(s, /first order for (\d+)/), grab(s, /took ([\d,]+) labour/), grab(s, /now orders (\d+) more/)];
  const [f1, f2] = s.prompt.tables![1]!.rows.map((r) => Number(r[1])) as [number, number];
  const repeat = first * ((x1 + more) * f2 - x1 * f1);
  const material = figure(s, 'Material for each unit');
  const variable = figure(s, 'Wages for each labour hour') + figure(s, 'Variable overhead for each labour hour');
  const full = variable + figure(s, 'Fixed overhead absorbed for each labour hour');
  return agrees(s, { one: first * x1 * f1, all: first * (x1 + more) * f2, repeat, full1: material + first * f1 * full, full2: material + (repeat / more) * full, low: material + (repeat / more) * variable });
}

export const ordersUnit = unitOf(4, 'Two orders costed with the index', 'The index from logs, hours and full cost of a first and a repeat order, and the lowest price', { build: buildOrders, verify: verifyOrders });
