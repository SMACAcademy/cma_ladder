/**
 * F26 figure templates: float and quicker collection, the Baumol and Miller-Orr models with the period of the rate stated,
 * borrowing and repayment in a cash budget, spare cash put to use, and the level of cash with the lowest cost.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { baumolLot, cashPlanCost, millerOrr } from '@/engine/finance/workingCapital';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { DAYS, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickCompany, rupees, twoMarks, whole } from './F23.shared';

const Y360 = 'Take a year of 360 days.';
const L = 1_00_000;
const pos = (x: number) => (x > 0 ? x : NaN);
const cellAt = (q: McqQuestion, row: number, col: number) => Number(/\d[\d,]*(\.\d+)?/.exec(q.prompt.tables?.[0]?.rows[row]?.[col] ?? '')?.[0].replace(/,/g, ''));

// ---------------------------------------------------------------- c2: float and speed

const netFloat = figureTemplate({
  id: 'F26.balance-at-the-bank-with-float',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const book = rng.step(2_00_000, 6_00_000, 10_000);
    const [out, inn] = [rng.step(60_000, 2_00_000, 5000), rng.step(30_000, 1_60_000, 5000)];
    if (out === inn) return null;
    const answer = book + out - inn;
    return {
      text: `The cash book of ${f} shows a bank balance of ${rupees(book)}. Cheques of ${rupees(out)} given to suppliers have not yet reached the bank. Cheques of ${rupees(inn)} paid in from customers have not yet been cleared. What balance does the bank itself show?`,
      hints: ['Which entries has the company made that the bank has not made yet?'],
      working: [
        { title: 'Payment float', text: `The bank has not yet paid out ${rupees(out)}` },
        { title: 'Collection float', text: `The bank has not yet credited ${rupees(inn)}` },
        { title: 'Bank’s balance', text: `${rupees(book)} + ${rupees(out)} − ${rupees(inn)} = ${rupees(answer)}` },
      ],
      explanation: `The net float is ${rupees(Math.abs(out - inn))} ${out > inn ? 'in the company’s favour: the bank shows more than the cash book' : 'against the company: the bank shows less than the cash book'}.`,
      answer,
      errors: [
        err(book - out + inn, 'Took both floats the wrong way.', 'The bank pays later than the company writes cheques, so its balance is higher for them.', true),
        err(book + out, 'Left out the cheques from customers.', 'The company has counted them, but the bank has not.'),
        err(book - inn, 'Left out the cheques to suppliers.', 'They are still in the bank’s balance.'),
        err(book + out + inn, 'Added both.', 'Cheques from customers are not in the bank’s balance yet.'),
      ],
    };
  },
  check: (q) => amounts(q)[0]! + amounts(q)[1]! - amounts(q)[2]!,
});

const faster = figureTemplate({
  id: 'F26.gain-from-faster-collection',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const daily = rng.step(1, 6, 0.5) * L;
    const [d0, d1] = [rng.int(5, 9), rng.int(1, 4)];
    const k = rng.pick([8, 9, 10, 12]);
    const cost = rng.step(20_000, 1_00_000, 10_000);
    const freed = daily * (d0 - d1);
    const answer = (freed * k) / 100 - cost;
    if (!whole((freed * k) / 100) || answer < 10_000) return null;
    return {
      text: `${f} collects ${rupees(daily)} a day from customers. From the day a customer pays to the day the money can be used, ${d0} days pass. A bank offers a collection service that cuts this to ${d1 === 1 ? '1 day' : `${d1} days`} for ${rupees(cost)} a year. The company pays ${k}% a year on its overdraft. What does it gain in a year from the service?`,
      hints: ['How much money is freed, once and for all?', 'What does that sum save each year?'],
      working: [
        { title: 'Cash freed', text: `${rupees(daily)} × (${d0} − ${d1}) = ${rupees(freed)}` },
        { title: 'Interest saved', text: `${rupees(freed)} × ${k}% = ${rupees((freed * k) / 100)}` },
        { title: 'Gain', text: `${rupees((freed * k) / 100)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `Cash of ${rupees(freed)} comes in once and lowers the overdraft for good. The gain each year is the interest on it, less the fee.`,
      answer,
      errors: [
        err((freed * k) / 100, 'Left out the fee.', 'The bank charges for the service every year.', true),
        err((daily * d0 * k) / 100 - cost, 'Took all the days as saved.', `${d1 === 1 ? '1 day' : `${d1} days`} will still pass.`),
        err(pos((daily * d1 * k) / 100 - cost), 'Took the days that remain.', 'The gain comes from the days saved.'),
        err(freed - cost, 'Took the cash freed for a yearly gain.', 'The cash is freed once. What comes every year is the interest on it.'),
        err(pos((daily * k) / 100 - cost), 'Counted the cash of a single day.', `${d0 - d1} days are saved.`),
      ],
    };
  },
  check: (q) => {
    const [d, c] = amounts(q) as [number, number];
    return (d * (grab(q, /used, (\d+) days pass/) - grab(q, /this to (\d+) day/)) * percents(q)[0]!) / 100 - c;
  },
});

const transfer = figureTemplate({
  id: 'F26.sum-worth-a-fast-transfer',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const k = rng.pick([9, 10, 12, 15, 18]);
    const days = rng.pick([1, 2, 3, 4]);
    const [slow, fast] = [rng.pick([5, 10, 20]), rng.pick([50, 60, 80, 100])];
    const extra = fast - slow;
    const answer = (extra * 36_000) / (k * days);
    if (!whole(answer)) return null;
    return {
      text: `The branches of ${f} send their takings to head office. An ordinary transfer costs ₹ ${slow}. A fast one costs ₹ ${fast} and arrives ${days === 1 ? '1 day' : `${days} days`} sooner. Head office saves interest at ${k}% a year on money that arrives early. Above what sum does it pay to send the money by the fast way?`,
      conventions: [Y360],
      hints: ['At the sum you look for, the interest saved just equals the extra charge.'],
      working: [
        { title: 'Extra charge', text: `₹ ${fast} − ₹ ${slow} = ₹ ${extra}` },
        { title: 'Interest saved on each ₹ 1', text: `${k}% × ${days} ÷ 360` },
        { title: 'Sum at which both are equal', text: `₹ ${extra} × 360 ÷ (${k}% × ${days}) = ${rupees(answer)}` },
      ],
      explanation: `On ${rupees(answer)}, ${days === 1 ? 'one day' : `${days} days`} of interest at ${k}% is just ₹ ${extra}. Larger sums save more than that.`,
      answer,
      errors: [
        err((fast * 36_000) / (k * days), 'Used the whole charge of the fast transfer.', 'The ordinary transfer has a charge too. Only the extra counts.', true),
                err((extra * 36_000 * days) / k, 'Multiplied by the days saved.', 'The more days are saved, the smaller the sum for which it pays.'),
        err(((extra + slow * 2) * 36_000) / (k * days), 'Added the two charges.', 'The question is about the difference between them.'),
        err((slow * 36_000) / (k * days), 'Used the charge of the ordinary transfer.', 'It is the extra charge that has to be earned back.'),
        err((extra * 36_000) / (k * (days + 1)), 'Counted one day too many.', `The money arrives ${days === 1 ? '1 day' : `${days} days`} sooner.`),
      ],
    };
  },
  check: (q) => {
    const [a, b] = amounts(q) as [number, number];
    return ((b - a) * 36_000) / (percents(q)[0]! * grab(q, /arrives (\d+) day/));
  },
});

// ---------------------------------------------------------------- c3: Baumol

interface Plan { firm: string; need: number; sale: number; rate: number; lot: number }
function plan(rng: Rng): Plan | null {
  const lot = rng.step(20_000, 1_00_000, 10_000);
  const rate = rng.pick([6, 8, 9, 10, 12]);
  const sale = rng.pick([50, 75, 100, 120, 150, 160, 180, 200, 240, 250, 300]);
  const need = (lot * lot * rate) / (200 * sale);
  if (!whole(need / 12_000) || need < 5 * lot || need > 50 * L) return null;
  return { firm: pickCompany(rng), need, sale, rate, lot };
}
const BAUMOL = 'Cash is used at an even rate, and securities can be sold at any time at a fixed cost for each sale.';
const root = (p: Plan) => `√(2 × ${count(p.need)} × ${p.sale} ÷ ${p.rate / 100})`;

const lotSize = figureTemplate({
  id: 'F26.economic-lot-of-securities',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = plan(rng);
    if (!p) return null;
    return {
      text: `${p.firm} needs ${rupees(p.need)} in cash over the next year. It gets the cash by selling securities that earn ${p.rate}% a year. Each sale costs ₹ ${p.sale}, whatever its size. By Baumol’s model, securities of what value should it sell each time?`,
      conventions: [BAUMOL],
      hints: ['The model is the economic order quantity, with cash in place of stock.', 'Need and rate must be for the same period. Here both are for a year.'],
      working: [
        { title: 'Lot', text: `√(2 × yearly need × cost of a sale ÷ rate) = ${root(p)}` },
        { title: 'Result', text: `√${count(p.lot ** 2)} = ${rupees(p.lot)}` },
      ],
      explanation: `Selling ${rupees(p.lot)} at a time makes the yearly cost of sales equal to the interest given up on an average balance of ${rupees(p.lot / 2)}.`,
      answer: p.lot,
      errors: [
        err(p.lot / Math.SQRT2, 'Left out the 2 in the formula.', 'It comes from the average balance, which is half a lot.', true),
        err(p.lot / 2, 'Gave the average balance.', 'The question asks for the size of each sale.'),
        err(p.need / 12, 'Divided the yearly need by twelve.', 'Nothing says that one sale a month is cheapest.'),
        err(p.lot * Math.SQRT2, 'Took the interest on a full lot.', 'On average only half a lot is in hand.'),
        err(p.lot * 2, 'Doubled the lot.', 'The formula gives the lot itself.'),
      ],
    };
  },
  check: (q) => baumolLot(amounts(q)[0]!, amounts(q)[1]!, percents(q)[0]!),
});

const lotFromMonth = figureTemplate({
  id: 'F26.lot-when-periods-differ',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = plan(rng);
    if (!p) return null;
    const month = p.need / 12;
    return {
      text: `${p.firm} pays out ${rupees(month)} a month at an even rate. It holds its spare money in securities that earn ${p.rate}% a year. Turning securities into cash costs ₹ ${p.sale} each time. What is the most economical sum to turn into cash at a time by Baumol’s model?`,
      conventions: [BAUMOL],
      hints: ['The need is given for a month and the rate for a year. Bring them to the same period.'],
      working: [
        { title: 'Yearly need', text: `${rupees(month)} × 12 = ${rupees(p.need)}` },
        { title: 'Lot', text: `${root(p)} = ${rupees(p.lot)}` },
      ],
      explanation: `The same answer comes from the monthly need with a monthly rate of ${p.rate}% ÷ 12. What must not be done is to mix a month’s need with a year’s rate.`,
      answer: p.lot,
      errors: [
        err(p.lot / Math.sqrt(12), 'Used the need of a month with the rate of a year.', 'Both have to be for the same period.', true),
        err(p.lot * Math.sqrt(12), 'Used the need of a year with the rate of a month.', 'Both have to be for the same period.'),
        err(p.lot / Math.SQRT2, 'Left out the 2 in the formula.', 'It comes from the average balance, which is half a lot.'),
        err(p.lot / 2, 'Gave the average balance.', 'The question asks for the sum turned into cash at a time.'),
        err(month, 'Took one month’s need.', 'The model finds the cheapest sum. It need not last a month.'),
      ],
    };
  },
  check: (q) => baumolLot(12 * amounts(q)[0]!, amounts(q)[1]!, percents(q)[0]!),
});

const planCost = figureTemplate({
  id: 'F26.yearly-cost-of-a-cash-plan',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = plan(rng);
    if (!p) return null;
    const times = rng.pick([4, 6, 8, 10, 12, 15, 20, 24]);
    const now = p.need / times;
    const c = cashPlanCost(p.need, p.sale, p.rate, now);
    if (!whole(now, c.interest, c.total) || Math.abs(now / p.lot - 1) < 0.1) return null;
    return {
      text: `${p.firm} needs ${rupees(p.need)} in cash during a year. It sells securities ${times} times a year, in equal lots, and each sale costs ₹ ${p.sale}. The securities earn ${p.rate}% a year. What does this way of keeping cash cost in a year?`,
      conventions: ['Cash is used at an even rate, and a new lot is sold when the last one is used up. Count the cost of the sales and the interest given up on cash in hand.'],
      hints: ['How large is one lot?', 'How much cash is in hand on average?'],
      working: [
        { title: 'Cost of the sales', text: `${times} × ₹ ${p.sale} = ${rupees(c.selling)}` },
        { title: 'Average cash in hand', text: `${rupees(now)} ÷ 2 = ${rupees(now / 2)}` },
        { title: 'Interest given up', text: `${rupees(now / 2)} × ${p.rate}% = ${rupees(c.interest)}` },
        { title: 'Yearly cost', text: `${rupees(c.selling)} + ${rupees(c.interest)} = ${rupees(c.total)}` },
      ],
      explanation: `The two parts are not equal, so this is not the cheapest plan. Lots of ${rupees(p.lot)} would make them equal and bring the cost to ${rupees((p.lot * p.rate) / 100)}.`,
      answer: c.total,
      errors: [
        err(c.selling + 2 * c.interest, 'Took interest on a full lot.', 'Cash falls evenly from a full lot to nothing, so half a lot is in hand on average.', true),
        err(c.interest, 'Left out the cost of the sales.', 'Each sale has a fixed cost.'),
        err(2 * c.selling + c.interest, 'Charged each sale twice.', 'A lot is sold once, and spent bit by bit.'),
        err(c.selling, 'Left out the interest given up.', 'Cash in hand earns nothing, while securities would.'),
        err(c.selling + (p.need * p.rate) / 100, 'Took interest on the whole need of the year.', 'Most of it stays in securities until it is wanted.'),
      ],
    };
  },
  check: (q) => {
    const [t, b] = amounts(q) as [number, number];
    return cashPlanCost(t, b, percents(q)[0]!, t / grab(q, /securities (\d+) times/)).total;
  },
});

const between = figureTemplate({
  id: 'F26.days-between-sales',
  conceptId: 'c3',
  difficulty: 'easy',
  format: DAYS,
  build(rng) {
    const p = plan(rng);
    if (!p) return null;
    const n = p.need / p.lot;
    if (!whole(360 / n) || 360 / n < 5) return null;
    return {
      text: `${p.firm} needs ${rupees(p.need)} of cash a year, at an even rate. Baumol’s model tells it to sell securities in lots of ${rupees(p.lot)}. How many days pass between two sales?`,
      conventions: [Y360],
      hints: ['How many lots does the year need?'],
      working: [
        { title: 'Sales in a year', text: `${rupees(p.need)} ÷ ${rupees(p.lot)} = ${n}` },
        { title: 'Days between them', text: `360 ÷ ${n} = ${360 / n} days` },
      ],
      explanation: `One lot covers the payments of ${360 / n} days.`,
      answer: 360 / n,
      errors: [
        err(n, 'Gave the number of sales.', 'The question asks for the days between them.', true),
        err(180 / n, 'Used the average balance in place of the lot.', 'A sale is due when the whole lot is used up.'),
        err(720 / n, 'Took two lots.', 'Each lot is sold when the one before is used up.'),
        err(300 / n, 'Took a year of 300 days.', 'The question gives a year of 360 days.'),
      ],
    };
  },
  check: (q) => (360 * amounts(q)[1]!) / amounts(q)[0]!,
});

const planSaving = figureTemplate({
  id: 'F26.saving-from-the-economic-lot',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = plan(rng);
    if (!p) return null;
    const now = p.need / rng.pick([4, 6, 12, 24]);
    const c = cashPlanCost(p.need, p.sale, p.rate, now);
    const best = cashPlanCost(p.need, p.sale, p.rate, p.lot);
    const answer = c.total - best.total;
    if (!whole(now, c.selling, c.interest, best.total, answer) || answer < 500) return null;
    return {
      text: `${p.firm} needs ${rupees(p.need)} of cash in a year. It has been selling securities for ${rupees(now)} at a time. They earn ${p.rate}% a year, and each sale costs ₹ ${p.sale}. How much would it save in a year with the economic lot of Baumol’s model?`,
      conventions: [BAUMOL],
      hints: ['Find the yearly cost of the present way first, and then that of the economic lot.'],
      working: [
        { title: 'Cost now', text: `${rupees(p.need)} ÷ ${rupees(now)} × ₹ ${p.sale} + ${rupees(now / 2)} × ${p.rate}% = ${rupees(c.selling)} + ${rupees(c.interest)} = ${rupees(c.total)}` },
        { title: 'Economic lot', text: `${root(p)} = ${rupees(p.lot)}` },
        { title: 'Cost with it', text: `${rupees(best.selling)} + ${rupees(best.interest)} = ${rupees(best.total)}` },
        { title: 'Saving', text: `${rupees(c.total)} − ${rupees(best.total)} = ${rupees(answer)}` },
      ],
      explanation: now > p.lot ? 'The present lots are too large, so too much cash lies idle.' : 'The present lots are too small, so too much is spent on sales.',
      answer,
      errors: [
        err(Math.abs(c.selling - best.selling), 'Compared the cost of sales only.', 'The interest given up changes too.', true),
        err(Math.abs(c.interest - best.interest), 'Compared the interest only.', 'The cost of sales changes too.'),
        err(best.total, 'Gave the cost with the economic lot.', 'The question asks for the saving.'),
        err(c.total, 'Gave the cost of the present way.', 'Even the best plan has some cost, so not all of it is saved.'),
        err(Math.abs(c.selling + 2 * c.interest - best.selling - 2 * best.interest), 'Took interest on full lots.', 'Half a lot is in hand on average.'),
      ],
    };
  },
  check: (q) => {
    const [t, m, b] = amounts(q) as [number, number, number];
    const i = percents(q)[0]!;
    return cashPlanCost(t, b, i, m).total - Math.sqrt((2 * t * b * i) / 100);
  },
});

// ---------------------------------------------------------------- c4: Miller-Orr

const SETS: { gap: number; sd: number; sale: number; daily: number }[] = [];
for (const daily of [0.02, 0.03, 0.04]) {
  for (const gap of [20_000, 30_000, 40_000, 45_000, 50_000, 60_000]) {
    for (let sd = 3000; sd <= 24_000; sd += 1000) {
      const sale = (4 * (daily / 100) * gap ** 3) / (3 * sd * sd);
      if (Math.abs(sale - Math.round(sale)) < 1e-6 && sale >= 50 && sale <= 800 && Math.round(sale) % 25 === 0) SETS.push({ gap, sd, sale: Math.round(sale), daily });
    }
  }
}

const spread = figureTemplate({
  id: 'F26.return-point-by-miller-orr',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(SETS);
    const f = pickCompany(rng);
    const lower = rng.step(10_000, 60_000, 5000);
    const m = millerOrr(s.sale, s.sd ** 2, s.daily / 100, lower);
    const cube = 1000 * (s.gap / 1000) ** 3;
    return {
      text: `The daily cash flow of ${f} moves up and down with a standard deviation of ₹ ${count(s.sd)}. Each purchase or sale of securities costs ₹ ${s.sale}. Securities earn ${s.daily}% a day. The company never wants less than ${rupees(lower)} in cash. At what balance should it set the return point by the Miller-Orr model?`,
      conventions: ['Distance from the lower limit to the return point = cube root of (3 × cost of a transaction × variance of daily cash flow ÷ (4 × daily rate)).', `The cube of ${count(s.gap / 1000)} is ${count(cube / 1000)}.`],
      hints: ['Variance is the square of the standard deviation.', 'The model gives a distance. From where is it measured?'],
      working: [
        { title: 'Variance', text: `${count(s.sd)}² = ${count(s.sd ** 2)}` },
        { title: 'Inside the cube root', text: `3 × ${s.sale} × ${count(s.sd ** 2)} ÷ (4 × ${s.daily / 100}) = ${count(s.gap ** 3)}` },
        { title: 'Distance', text: `Cube root = ${rupees(s.gap)}` },
        { title: 'Return point', text: `${rupees(lower)} + ${rupees(s.gap)} = ${rupees(m.back)}` },
      ],
      explanation: `The upper limit lies three times as far from the lower limit, at ${rupees(m.upper)}. When cash reaches either limit, it is brought back to ${rupees(m.back)}.`,
      answer: m.back,
      errors: [
        err(s.gap, 'Stopped at the distance.', 'It is measured from the lower limit, which has to be added.', true),
        err(lower + s.gap / Math.cbrt(3), 'Left out the 3 in the formula.', 'The cost of a transaction is multiplied by 3 inside the cube root.'),
        err(pos(s.gap - lower), 'Took off the lower limit.', 'The distance is measured upwards from it.'),
        err(m.upper, 'Gave the upper limit.', 'The return point is one distance above the lower limit, and the upper limit three.'),
        err(m.average, 'Gave the average balance.', 'The average balance is a little above the return point.'),
        err(lower + 2 * s.gap, 'Took the point half way up.', 'The return point is one third of the way from the lower to the upper limit.'),
      ],
    };
  },
  check: (q) => {
    const [sd, sale, low] = amounts(q) as [number, number, number];
    return millerOrr(sale, sd * sd, percents(q)[0]! / 100, low).back;
  },
});

const limits = figureTemplate({
  id: 'F26.upper-limit-by-miller-orr',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const lower = rng.step(20_000, 80_000, 5000);
    const gap = rng.step(15_000, 60_000, 3000);
    const kind = rng.pick(['upper', 'average'] as const);
    const m = { back: lower + gap, upper: lower + 3 * gap, average: lower + (4 * gap) / 3 };
    const answer = m[kind];
    return {
      text: `${f} uses the Miller-Orr model. Its lower limit for cash is ${rupees(lower)}, and its return point works out at ${rupees(m.back)}. ${kind === 'upper' ? 'What is its upper limit?' : 'What balance of cash will it hold on average, by the model?'}`,
      hints: kind === 'upper' ? ['How far is the return point from the lower limit?', 'The upper limit is three times as far.'] : ['The average lies four thirds of the distance above the lower limit.', 'How far is the return point from the lower limit?'],
      working: [
        { title: 'Distance', text: `${rupees(m.back)} − ${rupees(lower)} = ${rupees(gap)}` },
        kind === 'upper' ? { title: 'Upper limit', text: `${rupees(lower)} + 3 × ${rupees(gap)} = ${rupees(answer)}` } : { title: 'Average balance', text: `${rupees(lower)} + 4 ÷ 3 × ${rupees(gap)} = ${rupees(answer)}` },
      ],
      explanation: kind === 'upper' ? 'The return point is nearer to the lower limit. Idle cash costs interest every day, so the model does not let the balance rest half way.' : 'The return point is nearer to the lower limit, but the balance has more room to move above it, so the average is a little higher than the return point.',
      answer,
      errors: [
        err(kind === 'upper' ? 3 * gap : (4 * gap) / 3, 'Left out the lower limit.', 'All distances in the model are measured from it.', true),
        err(kind === 'upper' ? 3 * m.back : (4 * m.back) / 3, kind === 'upper' ? 'Tripled the return point.' : 'Took four thirds of the return point.', 'It is the distance from the lower limit that is multiplied.'),
        err(kind === 'upper' ? m.back + 3 * gap : (lower + m.upper) / 2, kind === 'upper' ? 'Measured the three distances from the return point.' : 'Took the middle of the two limits.', kind === 'upper' ? 'They are measured from the lower limit.' : 'The balance is brought back to a point below the middle.'),
        err(m.back, 'Gave the return point.', 'That is the balance to which cash is brought back.'),
        err(lower + 2 * gap, 'Took twice the distance.', kind === 'upper' ? 'The upper limit is three distances up.' : 'The average is one and a third distances up.'),
      ],
    };
  },
  check: (q) => {
    const [l, z] = amounts(q) as [number, number];
    return /upper limit\?/.test(q.prompt.text) ? 3 * z - 2 * l : (4 * z - l) / 3;
  },
});

const action = computedTextTemplate({
  id: 'F26.what-to-do-today',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const f = pickCompany(rng);
    const lower = rng.step(20_000, 60_000, 10_000);
    const gap = rng.step(20_000, 50_000, 5000);
    const [back, upper] = [lower + gap, lower + 3 * gap];
    const kind = rng.pick(['top', 'bottom', 'inside'] as const);
    const now = kind === 'top' ? upper : kind === 'bottom' ? lower : back + rng.pick([1, 2, 3]) * 5000;
    if (kind === 'inside' && now >= upper) return null;
    const buy = (x: number) => `Buy securities worth ${rupees(x)}`;
    const sell = (x: number) => `Sell securities worth ${rupees(x)}`;
    const none = 'Do nothing today';
    const mid = (lower + upper) / 2;
    const correct = kind === 'top' ? buy(upper - back) : kind === 'bottom' ? sell(back - lower) : none;
    return {
      text: `${f} manages cash by the Miller-Orr model. Its lower limit is ${rupees(lower)}, its return point ${rupees(back)} and its upper limit ${rupees(upper)}. Today the balance is ${rupees(now)}. What does the model tell it to do?`,
      hints: ['Has the balance touched a limit?', 'If it has, to which level is it brought back?'],
      working: [
        { title: 'Where the balance is', text: kind === 'top' ? 'At the upper limit' : kind === 'bottom' ? 'At the lower limit' : 'Between the two limits' },
        { title: 'Action', text: kind === 'top' ? `${rupees(upper)} − ${rupees(back)} = ${rupees(upper - back)} to be put into securities` : kind === 'bottom' ? `${rupees(back)} − ${rupees(lower)} = ${rupees(back - lower)} to be raised` : 'None. The balance may move freely between the limits.' },
      ],
      explanation: kind === 'top' ? 'At the upper limit, spare cash is put into securities until the balance is back at the return point.' : kind === 'bottom' ? 'At the lower limit, securities are sold until the balance is back at the return point.' : 'Each transaction has a cost, so the model acts only when a limit is reached.',
      correct,
      errors: kind === 'top'
        ? [err(buy(upper - mid), 'Went back to the middle of the two limits.', 'The return point lies below the middle.', true), err(buy(upper - lower), 'Went down to the lower limit.', 'The balance goes back to the return point.'), err(none, 'Left the balance at the limit.', 'The upper limit is the signal to act.')]
        : kind === 'bottom'
          ? [err(sell(mid - lower), 'Went back to the middle of the two limits.', 'The return point lies below the middle.', true), err(sell(upper - lower), 'Went up to the upper limit.', 'The balance goes back to the return point.'), err(none, 'Left the balance at the limit.', 'The lower limit is the signal to act.')]
          : [err(buy(now - back), 'Went back to the return point at once.', 'That would cost a transaction. The balance may move freely between the limits.', true), err(sell(upper - now), 'Filled the balance up to the upper limit.', 'The upper limit is a ceiling, not a target.'), err(buy(now - lower), 'Went down to the lower limit.', 'The lower limit is a floor, not a target.')],
    };
  },
  check: (q) => {
    const [l, z, h, x] = amounts(q) as [number, number, number, number];
    return x >= h ? `Buy securities worth ${rupees(x - z)}` : x <= l ? `Sell securities worth ${rupees(z - x)}` : 'Do nothing today';
  },
});

// ---------------------------------------------------------------- c5: the cash budget and its finance

const borrow = figureTemplate({
  id: 'F26.loan-to-keep-a-minimum-balance',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const open = rng.step(20_000, 90_000, 1000);
    const [inn, out] = [rng.step(3_00_000, 9_00_000, 7000), rng.step(3_50_000, 11_00_000, 9000)];
    const min = rng.step(30_000, 80_000, 10_000);
    const lot = rng.pick([10_000, 25_000, 50_000]);
    const gap = min - (open + inn - out);
    if (gap < lot / 2 || gap > 4_00_000 || gap % lot === 0) return null;
    const answer = Math.ceil(gap / lot) * lot;
    return {
      text: `${f} begins a month with ${rupees(open)} in cash. It expects receipts of ${rupees(inn)} and payments of ${rupees(out)}, and must not let its balance at the end fall below ${rupees(min)}. The bank lends in multiples of ${rupees(lot)} only. How much must it borrow?`,
      hints: ['What would the balance be without a loan?', 'Which multiple is just large enough?'],
      working: [
        { title: 'Balance without a loan', text: `${rupees(open)} + ${rupees(inn)} − ${rupees(out)} = ${open + inn - out < 0 ? '−' : ''}${rupees(Math.abs(open + inn - out))}` },
        { title: 'Shortfall against the minimum', text: rupees(gap) },
        { title: 'Loan', text: `The next multiple of ${rupees(lot)}: ${rupees(answer)}` },
      ],
      explanation: `With the loan the month ends with ${rupees(open + inn - out + answer)}, which is not below ${rupees(min)}.`,
      answer,
      errors: [
        err(gap, 'Did not round to a multiple.', `The bank lends only in multiples of ${rupees(lot)}.`, true),
        err(pos(answer - lot), 'Rounded down.', 'The balance would then fall below the minimum.'),
        err(pos(Math.ceil((gap - min) / lot) * lot), 'Left out the minimum balance.', 'The loan has to restore the minimum as well.'),
        err(Math.ceil((gap + open) / lot) * lot, 'Left out the cash at the start.', 'It pays for part of the month’s needs.'),
        err(answer + lot, 'Took one multiple too many.', 'The smaller multiple is already enough.'),
      ],
    };
  },
  check: (q) => {
    const [o, i, p, m, l] = amounts(q) as [number, number, number, number, number];
    return Math.ceil((m - (o + i - p)) / l) * l;
  },
});

const repay = figureTemplate({
  id: 'F26.loan-that-can-be-repaid',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const loan = rng.step(2_00_000, 6_00_000, 50_000);
    const i = rng.pick([12, 15, 18]);
    const n = rng.pick([2, 3, 4]);
    const min = rng.step(30_000, 80_000, 10_000);
    const lot = 10_000;
    const spare = lot * rng.int(9, 40) + rng.step(500, 9000, 500);
    const factor = 1 + (i * n) / 1200;
    const answer = Math.floor(spare / factor / lot + 1e-9) * lot;
    if (answer >= loan || answer < 60_000 || !whole((answer * i * n) / 1200)) return null;
    const interest = (answer * i * n) / 1200;
    return {
      text: `${f} borrowed ${rupees(loan)} at the start of April at ${i}% a year. Loans are repaid in multiples of ${rupees(lot)}, and interest is paid along with each repayment, on the part repaid. After ${n} months, before any repayment, its cash is ${rupees(min + spare)}. It must keep ${rupees(min)}. What is the largest part of the loan that it can repay then?`,
      hints: ['How much cash is there above the minimum?', 'Each ₹ 100 repaid takes more than ₹ 100 of cash.'],
      working: [
        { title: 'Cash above the minimum', text: `${rupees(min + spare)} − ${rupees(min)} = ${rupees(spare)}` },
        { title: 'Cash for each ₹ 100 repaid', text: `₹ 100 + ₹ 100 × ${i}% × ${n} ÷ 12 = ₹ ${toDecimals(factor * 100, 2)}` },
        { title: 'Largest multiple', text: `${rupees(answer)} + interest of ${rupees(interest)} = ${rupees(answer + interest)}, which is within ${rupees(spare)}` },
      ],
      explanation: `One more ${rupees(lot)} would take ${rupees((answer + lot) * factor)}, which is more than the company can spare.`,
      answer,
      errors: [
        err(Math.floor(spare / lot) * lot, 'Forgot the interest.', 'It has to be paid from the same cash.', true),
        err(pos(Math.floor((spare - (loan * i * n) / 1200) / lot) * lot), 'Took interest on the whole loan.', 'Interest is paid on the part repaid.'),
        err(Math.floor((spare + min) / factor / lot) * lot, 'Used the minimum balance too.', `${rupees(min)} has to stay in hand.`),
        err(answer + lot * 2, 'Rounded up.', 'The balance would then fall below the minimum.'),
        err(pos(Math.floor(spare / (1 + i / 100) / lot) * lot), 'Took interest for a whole year.', `The loan has run for ${n} months.`),
      ],
    };
  },
  check: (q) => {
    const [, lot, cash, min] = amounts(q) as [number, number, number, number];
    return Math.floor((cash - min) / (1 + (percents(q)[0]! * grab(q, /After (\d+) months/)) / 1200) / lot + 1e-9) * lot;
  },
});

// ---------------------------------------------------------------- c6: how much, and what to do with the rest

const spareGain = figureTemplate({
  id: 'F26.gain-on-spare-cash',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const x = rng.step(5, 40, 5) * L;
    const [y, days, fee] = [rng.pick([5, 6, 7, 7.5, 8]), rng.pick([15, 18, 20, 24, 30, 36, 45, 60]), rng.step(200, 900, 50)];
    const income = (x * y * days) / 36_000;
    const answer = income - 2 * fee;
    if (!whole(income) || answer < 500) return null;
    return {
      text: `${f} has ${rupees(x)} that it will not need for ${days} days. It can buy short-term securities that yield ${y}% a year. Buying them costs ${rupees(fee)}, and so does selling them. What does the company gain?`,
      conventions: [`${Y360} Interest is simple.`],
      hints: ['For how long does the money earn, and how many times is the fee paid?'],
      working: [
        { title: 'Income', text: `${rupees(x)} × ${y}% × ${days} ÷ 360 = ${rupees(income)}` },
        { title: 'Costs', text: `${rupees(fee)} × 2 = ${rupees(2 * fee)}` },
        { title: 'Gain', text: `${rupees(income)} − ${rupees(2 * fee)} = ${rupees(answer)}` },
      ],
      explanation: 'The fee is the same for any sum and any time. So small sums and very short periods may not be worth the trouble.',
      answer,
      errors: [
        err(income - fee, 'Counted the fee once.', 'It is paid on buying and again on selling.', true),
        err(income, 'Left out the fees.', 'They come out of the income.'),
        err((x * y) / 1200 - 2 * fee, 'Took a month of income.', `The money is free for ${days} days.`),
        err((x * y) / 100 - 2 * fee, 'Took a year of income.', `The money is free for ${days} days.`),
        err(pos(income - 4 * fee), 'Took off the fees twice.', 'There is one purchase and one sale.'),
      ],
    };
  },
  check: (q) => {
    const [x, f] = amounts(q) as [number, number];
    return (x * percents(q)[0]! * grab(q, /for (\d+) days/)) / 36_000 - 2 * f;
  },
});

const shortest = figureTemplate({
  id: 'F26.days-that-cover-the-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const y = rng.pick([6, 7.2, 9]);
    const x = (y === 6 ? 3 * rng.int(1, 6) : rng.int(2, 20)) * L;
    const day = (x * y) / 36_000;
    const answer = rng.pick([8, 10, 12, 16, 18, 20, 24, 30, 36, 40]);
    const both = rng.pick([true, false]);
    const cost = answer * day;
    const fee = both ? cost : cost / 2;
    if (!whole(day, fee)) return null;
    return {
      text: `${f} can put ${rupees(x)} of spare cash into securities that yield ${y}% a year. ${both ? `One purchase and one sale together cost ${rupees(fee)}.` : `Each purchase and each sale costs ${rupees(fee)}.`} For how many days must it hold the securities just to earn back these costs?`,
      conventions: [`${Y360} Interest is simple.`],
      hints: ['What do the securities earn in one day?'],
      working: [
        { title: 'Income of a day', text: `${rupees(x)} × ${y}% ÷ 360 = ${rupees((x * y) / 36_000)}` },
        { title: 'Costs', text: both ? rupees(cost) : `${rupees(fee)} × 2 = ${rupees(cost)}` },
        { title: 'Days', text: `${rupees(cost)} ÷ ${rupees((x * y) / 36_000)} = ${answer}` },
      ],
      explanation: `If the money will be needed within ${answer} days, it is better left in the bank account.`,
      answer,
      errors: [
        both ? err(answer * 2, 'Counted the cost twice.', 'The sum given covers both the purchase and the sale.', true) : err(answer / 2, 'Counted the cost once.', 'There is a cost on buying and another on selling.', true),
        both ? err(answer / 2, 'Took half of the cost.', 'Both the purchase and the sale have to be paid for.') : err(answer * 2, 'Counted each cost twice.', 'There is one purchase and one sale.'),
        both
          ? err(answer * 1.5, 'Added the cost of buying again.', 'To earn back the costs of one holding, one purchase and one sale are enough.')
          : err((answer * 5) / 6, 'Took a year of 300 days.', 'The question gives a year of 360 days.'),
      ],
    };
  },
  check: (q) => {
    const [x, f] = amounts(q) as [number, number];
    return ((/together/.test(q.prompt.text) ? 36_000 : 72_000) * f) / (x * percents(q)[0]!);
  },
});

const bestLevel = figureTemplate({
  id: 'F26.level-of-cash-with-the-lowest-cost',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const unit = rng.pick([50_000, 1_00_000]);
    const first = rng.pick([1, 2]);
    const levels = [0, 1, 2, 3].map((i) => (first + i) * unit);
    const start = rng.pick([30, 40, 50]);
    const chance = [start, start - rng.pick([12, 16, 20]), rng.pick([6, 8, 10]), rng.pick([2, 3, 4])];
    const loss = rng.step(2, 14, 1) * (unit / 100);
    const k = rng.pick([10, 12, 15]);
    const hold = levels.map((x) => (x * k) / 100);
    const short = chance.map((c) => (12 * c * loss) / 100);
    const total = hold.map((h, i) => h + short[i]!);
    const at = (v: number[]) => v.indexOf(Math.min(...v));
    const best = at(total);
    const sorted = [...total].sort((a, b) => a - b);
    if (chance[1]! <= chance[2]! + 2 || sorted[1]! - sorted[0]! < 300) return null;
    const monthly = at(hold.map((h, i) => h + short[i]! / 12));
    const others = [0, 1, 2, 3].filter((i) => i !== best);
    const why = (i: number): [string, string] =>
      i === monthly ? ['Set one month’s cost of shortage against a year’s holding cost.', 'Both have to be for the same period. There are twelve months in which cash may run short.']
        : i === 0 ? ['Looked only at the interest given up.', 'A low balance runs out more often, and that has a cost too.']
          : i === 3 ? ['Looked only at the risk of running short.', 'A high balance is safe, but the interest given up is larger than what it saves.']
            : ['Chose a level near the cheapest.', 'Add both costs for each level and compare.'];
    const key = others.includes(monthly) ? monthly : (others.at(-1) as number);
    return {
      text: `${f} compares four levels of cash. If cash runs short in a month, it costs ${rupees(loss)} in penalties and lost discounts. Money kept in cash could earn ${k}% a year. Which level has the lowest yearly cost?`,
      tables: [table(['Level of cash', 'Chance of running short in a month'], levels.map((x, i) => [rupees(x), `${chance[i]}%`]))],
      conventions: ['Expected cost of shortage in a year = 12 × chance × cost of one shortage.'],
      hints: ['For each level, add the interest given up in a year and the expected cost of shortage in a year.'],
      working: levels.map((x, i) => ({ title: `Level of ${rupees(x)}`, text: `Interest ${rupees(hold[i]!)} + shortage ${rupees(short[i]!)} = ${rupees(total[i]!)}` })),
      explanation: `At ${rupees(levels[best]!)} the two costs together are lowest, at ${rupees(total[best]!)}.`,
      answer: levels[best]!,
      errors: others.map((i) => err(levels[i]!, ...why(i), i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const total = [0, 1, 2, 3].map((i) => (cellAt(q, i, 0) * percents(q)[0]! + 12 * cellAt(q, i, 1) * amounts(q)[0]!) / 100);
    return cellAt(q, total.indexOf(Math.min(...total)), 0);
  },
});

export const figureTemplates: Template[] = [
  netFloat, faster, transfer, lotSize, lotFromMonth, planCost, between, planSaving, spread, limits, action, borrow, repay, spareGain, shortest, bestLevel,
].map((t) => twoMarks(t));
