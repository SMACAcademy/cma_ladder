/** A43 figure templates on values: goodwill by each method, revaluation of assets and debts, and capitals in the new ratio. */
import {
  averageProfit, capitalsInRatio, goodwillByAnnuity, goodwillByAverage, goodwillByCapitalising, goodwillBySuperProfit, memorandumRevaluation, ratioAfterAdmission, ratioText,
  revaluationProfit, superProfit, wholeCapital,
} from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';
import type { Template } from '../api';
import { RATIOS2, RUPEES, amounts, err, figureTemplate, grab, money, people, percents, ratiosIn, rupees, sum, twoMarks, val, whole } from './A42.shared';

const f = (a: number, b: number) => new Fraction(a, b);
const ENDS = ['31 March 2023', '31 March 2024', '31 March 2025', '31 March 2026'] as const;
const yearRow = (i: number) => `Year to ${ENDS[i] ?? ''}`;
const plus = (xs: readonly number[]) => xs.map(rupees).join(' + ');

// ---------------------------------------------------------------- c2: goodwill

const byAverage = figureTemplate({
  id: 'A43.goodwill-by-average-profit',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const xs = [0, 1, 2, 3].map(() => rng.step(40_000, 1_20_000, 2000));
    const bad = rng.pick([1, 2]);
    const loss = rng.step(8000, 30_000, 2000);
    xs[bad] = -loss;
    const years = rng.pick([2, 3]);
    const avg = averageProfit(xs);
    const plain = sum(xs.map(Math.abs));
    if (!whole(avg)) return null;
    return {
      text: `Goodwill is to be valued at ${years} years’ purchase of the average profit of the last four years. Find the goodwill.`,
      tables: [money(xs.map((x, i): [string, number] => [`${yearRow(i)}, ${x < 0 ? 'loss' : 'profit'}`, Math.abs(x)]))],
      conventions: ['A simple average is taken.'],
      hints: ['A loss lowers the total, and its year still counts.'],
      working: [
        { title: 'Total', text: `${plus(xs.filter((x) => x > 0))} − ${rupees(loss)} = ${rupees(sum(xs))}` },
        { title: 'Average', text: `${rupees(sum(xs))} ÷ 4 = ${rupees(avg)}` },
        { title: 'Goodwill', text: `${rupees(avg)} × ${years} = ${rupees(avg * years)}` },
      ],
      explanation: `Goodwill is ${rupees(avg * years)}, or ${years} times the average profit of ${rupees(avg)}.`,
      answer: goodwillByAverage(avg, years),
      errors: [
        err((plain / 4) * years, 'Added the loss as if it were a profit.', 'A loss is deducted from the total.', true),
        err(((sum(xs) + loss) / 3) * years, 'Left out the year of loss.', 'All four years belong to the average.'),
        err(avg * (years - 1), 'Used one year of purchase too few.', `The agreement says ${years} years’ purchase.`),
        err((sum(xs) / 3) * years, 'Divided the total by three.', 'The average is over four years, the year of loss included.'),
        err((sum(xs.slice(1)) / 3) * years, 'Took the last three years only.', 'The agreement speaks of four years.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const t = rows.reduce((s, r) => s + val(q, r[0] ?? '') * (r[0]?.includes('loss') ? -1 : 1), 0);
    return (t / rows.length) * grab(q, /at (\d) years/);
  },
});

const weighted = figureTemplate({
  id: 'A43.goodwill-by-weighted-average',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.step(40_000, 90_000, 3000);
    const xs = [start];
    for (let i = 1; i < 4; i++) xs.push((xs[i - 1] ?? 0) + rng.step(-9000, 24_000, 3000));
    const w = [1, 2, 3, 4];
    const years = rng.pick([2, 3]);
    const avg = averageProfit(xs, w);
    if (!whole(avg) || new Set(xs).size < 4) return null;
    const falling = averageProfit(xs, [4, 3, 2, 1]);
    const products = xs.map((x, i) => x * (w[i] ?? 0));
    return {
      text: `Goodwill is to be valued at ${years} years’ purchase of the weighted average profit of the last four years. The weights are 1, 2, 3 and 4, with the largest for the latest year. Find the goodwill.`,
      tables: [money(xs.map((x, i): [string, number] => [`${yearRow(i)}, profit`, x]))],
      conventions: ['Amounts in the options are rounded to the nearest rupee.'],
      hints: ['Multiply each profit by its weight.', 'Divide by the total of the weights, not by the number of years.'],
      working: [
        { title: 'Products', text: `${plus(products)} = ${rupees(sum(products))}` },
        { title: 'Weighted average', text: `${rupees(sum(products))} ÷ 10 = ${rupees(avg)}` },
        { title: 'Goodwill', text: `${rupees(avg)} × ${years} = ${rupees(avg * years)}` },
      ],
      explanation: `The weighted average is ${rupees(avg)}, and the goodwill ${rupees(avg * years)}.`,
      answer: avg * years,
      errors: [
        err(averageProfit(xs) * years, 'Used the simple average.', 'Later years count for more here.', true),
        err(falling * years, 'Gave the largest weight to the oldest year.', 'The latest year has the weight 4.'),
        err((xs[3] ?? 0) * years, 'Used the profit of the last year only.', 'All four years count, each with its weight.'),
        err(avg * (years + 1), 'Used one year of purchase too many.', `The agreement says ${years} years’ purchase.`),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (rows.reduce((s, r, i) => s + val(q, r[0] ?? '') * (i + 1), 0) / 10) * grab(q, /at (\d) years/);
  },
});

const S = { assets: 'Assets, without goodwill', debts: 'Outside liabilities', profit: 'Average profit of a year', pay: 'Fair pay of the partners for a year, not yet deducted' } as const;

const bySuper = figureTemplate({
  id: 'A43.goodwill-by-super-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 12, 15]);
    const debts = rng.step(50_000, 1_50_000, 10_000);
    const assets = rng.step(5_00_000, 9_00_000, 20_000) + debts;
    const net = assets - debts;
    const pay = rng.step(36_000, 72_000, 6000);
    const profit = (net * rate) / 100 + pay + rng.step(16_000, 60_000, 2000);
    const years = rng.pick([2, 3, 4]);
    const extra = superProfit(profit - pay, net, rate);
    return {
      text: `Goodwill is to be valued at ${years} years’ purchase of the super profit. Similar firms earn ${rate}% a year on capital employed. Find the goodwill.`,
      tables: [money([[S.assets, assets], [S.debts, debts], [S.profit, profit], [S.pay, pay]])],
      conventions: ['Capital employed is the assets less the outside liabilities, on the date of valuation.'],
      hints: ['Capital employed first, then the normal profit on it.', 'The partners’ pay is a cost of earning the profit.'],
      working: [
        { title: 'Capital employed', text: `${rupees(assets)} − ${rupees(debts)} = ${rupees(net)}` },
        { title: 'Normal profit', text: `${rupees(net)} × ${rate}% = ${rupees((net * rate) / 100)}` },
        { title: 'Super profit', text: `${rupees(profit)} − ${rupees(pay)} − ${rupees((net * rate) / 100)} = ${rupees(extra)}` },
        { title: 'Goodwill', text: `${rupees(extra)} × ${years} = ${rupees(extra * years)}` },
      ],
      explanation: `The firm earns ${rupees(extra)} a year more than is normal. The goodwill is ${rupees(extra * years)}.`,
      answer: goodwillBySuperProfit(extra, years),
      errors: [
        err((extra + pay) * years, 'Did not deduct the pay of the partners.', 'Without it, a part of the profit is only the price of their work.', true),
        err((extra - (debts * rate) / 100) * years, 'Took normal profit on the total assets.', 'Capital employed is what is left after the outside liabilities.'),
        err((profit - pay) * years, 'Took the whole profit as super profit.', 'Only the part above the normal profit counts.'),
        err(extra * (years - 1), 'Used one year of purchase too few.', `The agreement says ${years} years’ purchase.`),
      ],
    };
  },
  check: (q) => (val(q, S.profit) - val(q, S.pay) - (val(q, S.assets) - val(q, S.debts)) * ((percents(q)[0] ?? NaN) / 100)) * grab(q, /at (\d) years/),
});

const byCapital = figureTemplate({
  id: 'A43.goodwill-by-capitalising-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 10, 12, 15, 20]);
    const debts = rng.step(40_000, 1_60_000, 10_000);
    const net = rng.step(3_00_000, 8_00_000, 20_000);
    const goodwill = rng.step(80_000, 3_00_000, 20_000);
    const profit = ((net + goodwill) * rate) / 100;
    if (!whole(profit)) return null;
    const right = goodwillByCapitalising(profit, net, rate);
    return {
      text: `The average profit of a firm is ${rupees(profit)} a year, and firms of this kind earn ${rate}% on capital. The assets, without goodwill, are worth ${rupees(net + debts)}, and outside liabilities are ${rupees(debts)}. Value the goodwill by capitalising the average profit.`,
      conventions: ['The profit is after fair pay for the partners.'],
      hints: ['What capital would normally earn this profit?', 'Compare it with the capital that the firm really uses.'],
      working: [
        { title: 'Capital for this profit', text: `${rupees(profit)} × 100/${rate} = ${rupees((profit * 100) / rate)}` },
        { title: 'Net assets', text: `${rupees(net + debts)} − ${rupees(debts)} = ${rupees(net)}` },
        { title: 'Goodwill', text: `${rupees((profit * 100) / rate)} − ${rupees(net)} = ${rupees(right)}` },
      ],
      explanation: `The goodwill is ${rupees(right)}. Capitalising the super profit gives the same figure.`,
      answer: right,
      errors: [
        err(right - debts, 'Deducted the total assets.', 'The owners’ capital is what is left after the outside liabilities.', true),
        err(right - 2 * debts, 'Added the outside liabilities to the assets.', 'They are owed to others and lower the capital of the owners.'),
        err((profit * 100) / rate, 'Stopped at the capitalised value.', 'That is the value of the whole business, with its net assets.'),
        err(profit - (net * rate) / 100, 'Stopped at the super profit.', `At ${rate}% this extra profit stands for a larger amount of capital.`),
        err((net * rate) / 100, 'Gave the normal profit on the net assets.', 'It is what this capital earns in a year, and not a value of the firm.'),
      ],
    };
  },
  check: (q) => {
    const [p = NaN, assets = NaN, debts = NaN] = amounts(q);
    // By way of the super profit.
    const r = (percents(q)[0] ?? NaN) / 100;
    return (p - (assets - debts) * r) / r;
  },
});

const FACTORS = [[10, 3, 2.487], [10, 4, 3.17], [10, 5, 3.791], [12, 3, 2.402], [12, 4, 3.037], [12, 5, 3.605]] as const;

const annuity = figureTemplate({
  id: 'A43.goodwill-by-annuity',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [rate, years, factor] = rng.pick(FACTORS);
    const xs = [0, 1, 2].map(() => rng.step(1_10_000, 1_80_000, 3000));
    const fire = rng.step(9000, 24_000, 3000);
    const gain = rng.step(6000, 18_000, 3000);
    const net = rng.step(5_00_000, 9_00_000, 50_000);
    const avg = (sum(xs) + fire - gain) / 3;
    const extra = superProfit(avg, net, rate);
    const right = goodwillByAnnuity(extra, factor);
    if (!whole(avg, right) || extra < 15_000 || fire === gain) return null;
    const raw = superProfit(sum(xs) / 3, net, rate);
    return {
      text: `The profits of a firm were ${rupees(xs[0] ?? 0)}, ${rupees(xs[1] ?? 0)} and ${rupees(xs[2] ?? 0)} in three years. The first is after charging a loss by fire of ${rupees(fire)}, and the last includes a profit of ${rupees(gain)} on the sale of land. Neither will happen again. Capital employed is ${rupees(net)}, and ${rate}% is a normal return. Goodwill is the present value of ${years} years of super profit at ${rate}%. What is it?`,
      conventions: [`The present value of ₹ 1 a year for ${years} years at ${rate}% is ₹ ${factor}.`, 'Amounts in the options are rounded to the nearest rupee.'],
      hints: ['Clear the profits of what will not happen again.', 'Average, then super profit, then the factor in place of the number of years.'],
      working: [
        { title: 'Average of the corrected profits', text: `(${plus(xs)} + ${rupees(fire)} − ${rupees(gain)}) ÷ 3 = ${rupees(avg)}` },
        { title: 'Super profit', text: `${rupees(avg)} − ${rupees(net)} × ${rate}% = ${rupees(extra)}` },
        { title: 'Goodwill', text: `${rupees(extra)} × ${factor} = ${rupees(right)}` },
      ],
      explanation: `The goodwill is ${rupees(right)}. It is less than ${years} times the super profit, because later profits are worth less today.`,
      answer: right,
      errors: [
        err(extra * years, 'Multiplied the super profit by the number of years.', 'The annuity method uses the present value of the yearly sums.', true),
        err(raw * factor, 'Did not correct the profits.', 'The fire and the sale of land say nothing about future profits.'),
        err(superProfit((sum(xs) - fire + gain) / 3, net, rate) * factor, 'Corrected the profits the wrong way round.', 'A loss that will not recur is added back, and such a gain is taken off.'),
        err(superProfit((sum(xs) + fire + gain) / 3, net, rate) * factor, 'Added the gain on the land.', 'It will not recur, so it is taken off.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN, fire = NaN, gain = NaN, net = NaN] = amounts(q);
    const factor = Number(/is ₹ ([\d.]+)\./.exec(q.conventions[0] ?? '')?.[1]);
    return ((a + fire + b + c - gain) / 3 - (net * (percents(q)[0] ?? NaN)) / 100) * factor;
  },
});

const corrected = figureTemplate({
  id: 'A43.goodwill-after-correcting-the-profits',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const xs = [0, 1, 2].map(() => rng.step(90_000, 1_60_000, 1000));
    const machine = rng.step(20_000, 60_000, 4000);
    const half = machine * 0.05;
    const full = (machine - half) * 0.1;
    const stock = rng.step(3000, 12_000, 1000);
    const years = rng.pick([2, 3]);
    const at = (extra: number) => ((sum(xs) + extra) / 3) * years;
    const right = at(machine - half - full - stock);
    if (!whole(right, half, full)) return null;
    return {
      text: `Goodwill is ${years} years’ purchase of the average profit of three years. The books show ${rupees(xs[0] ?? 0)}, ${rupees(xs[1] ?? 0)} and ${rupees(xs[2] ?? 0)} for the years to 31 March 2024, 2025 and 2026. A machine bought for ${rupees(machine)} on 1 October 2024 was charged to repairs. The stock of 31 March 2026 was valued ${rupees(stock)} too high. What is the goodwill?`,
      conventions: ['Machinery is depreciated at 10% a year on the reducing balance, counted by months.', 'Amounts in the options are rounded to the nearest rupee.'],
      hints: ['The machine is an asset, but its depreciation is an expense of two of the years.', 'Closing stock that is too high makes the profit too high.'],
      working: [
        { title: 'Year to 31 March 2025', text: `add ${rupees(machine)}, less depreciation for six months ${rupees(half)}` },
        { title: 'Year to 31 March 2026', text: `less depreciation ${rupees(machine - half)} × 10% = ${rupees(full)}, and less stock ${rupees(stock)}` },
        { title: 'Corrected total', text: `${rupees(sum(xs))} + ${rupees(machine)} − ${rupees(half)} − ${rupees(full)} − ${rupees(stock)} = ${rupees(sum(xs) + machine - half - full - stock)}` },
        { title: 'Goodwill', text: `÷ 3 × ${years} = ${rupees(right)}` },
      ],
      explanation: `The goodwill is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(at(machine - stock), 'Forgot the depreciation on the machine.', 'Once the machine is an asset, it is depreciated in both years.', true),
        err(at(0), 'Used the profits of the books.', 'Both errors change the profit.'),
        err(at(-stock - half - full), 'Did not add back the cost of the machine.', 'The machine is an asset and not a repair.'),
        err(at(machine - half - full + stock), 'Added the excess of the stock.', 'Closing stock that is too high has raised the profit.'),
        err(at(machine - half - full), 'Left out the stock.', 'It made the last profit too high.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN, m = NaN, stock = NaN] = amounts(q);
    // The book value of the machine after 1½ years is what remains added to the three profits.
    return ((a + b + c + m * 0.95 * 0.9 - stock) / 3) * grab(q, /is (\d) years/);
  },
});

// ---------------------------------------------------------------- c5: revaluation

const R = { building: 'Building', stock: 'Stock', furniture: 'Furniture', doubtful: 'Provision for doubtful debts', claim: 'Claim of a worker, not in the books' } as const;

const revalue = figureTemplate({
  id: 'A43.profit-on-revaluation',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const books = { building: rng.step(2_00_000, 5_00_000, 10_000), stock: rng.step(60_000, 1_40_000, 5000), furniture: rng.step(30_000, 80_000, 5000), doubtful: rng.step(2000, 6000, 500) };
    const change = { building: rng.step(30_000, 90_000, 5000), stock: -rng.step(4000, 15_000, 1000), furniture: -rng.step(2000, 9000, 1000), doubtful: rng.step(1000, 6000, 500) };
    const claim = rng.step(2000, 9000, 500);
    const right = revaluationProfit({ assets: [change.building, change.stock, change.furniture], liabilities: [change.doubtful, claim] });
    return {
      text: `${a} and ${b} admit ${c} as a partner on 1 April 2026. On that date the assets and debts are given these values. What is the profit on revaluation?`,
      tables: [{
        head: ['Item', 'In the books', 'Agreed value'],
        rows: [
          [R.building, rupees(books.building), rupees(books.building + change.building)], [R.stock, rupees(books.stock), rupees(books.stock + change.stock)],
          [R.furniture, rupees(books.furniture), rupees(books.furniture + change.furniture)], [R.doubtful, rupees(books.doubtful), rupees(books.doubtful + change.doubtful)], [R.claim, 'None', rupees(claim)],
        ],
      }],
      hints: ['An asset that rises is a gain. A provision or a debt that rises is a loss.'],
      working: [
        { title: 'Gain', text: `Building ${rupees(change.building)}` },
        { title: 'Losses', text: `Stock ${rupees(-change.stock)}, furniture ${rupees(-change.furniture)}, provision ${rupees(change.doubtful)}, claim ${rupees(claim)}` },
        { title: 'Profit', text: `${rupees(change.building)} − ${rupees(change.building - right)} = ${rupees(right)}` },
      ],
      explanation: `The profit is ${rupees(right)}. ${a} and ${b} share it in their old ratio; ${c} has no part in it.`,
      answer: right,
      errors: [
        err(right + 2 * change.doubtful, 'Took the larger provision as a gain.', 'A provision is set against the debtors, so a larger one is a loss.', true),
        err(right + claim, 'Left out the claim that is not in the books.', 'It has to be recorded now, and that is a loss.'),
        err(change.building, 'Counted the building only.', 'The losses are set against its gain.'),
        err(right - 2 * change.furniture, 'Took the fall in the furniture as a gain.', 'An asset that loses value is a loss.'),
        err(right + 2 * claim, 'Took the claim as a gain.', 'It is a debt that the firm has to pay.'),
        err(right - books.doubtful, 'Deducted the whole new provision.', 'A part of it is in the books already, so only the increase is a loss.'),
      ],
    };
  },
  check: (q) => {
    const d = (l: string) => val(q, l, 2) - val(q, l, 1);
    return d(R.building) + d(R.stock) + d(R.furniture) - d(R.doubtful) - val(q, R.claim, 2);
  },
});

const memorandum = figureTemplate({
  id: 'A43.memorandum-revaluation-and-reserve',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const old = rng.pick(RATIOS2) as readonly number[];
    const k = rng.pick([3, 4, 5, 6]);
    const now = ratioAfterAdmission(old, f(1, k));
    const gain = rng.step(20_000, 90_000, 1000);
    const reserve = rng.step(20_000, 1_00_000, 1000);
    const m = memorandumRevaluation(gain + reserve, [...old, 0], now);
    const right = m.net[0] ?? 0;
    const [so, x] = [sum(old), old[0] ?? 0];
    if (!whole(right) || gain === reserve) return null;
    return {
      text: `${a} and ${b} share profits ${ratioText(old)}. They admit ${c} for a 1/${k} share and keep their old ratio between themselves. The revaluation of assets and debts gives a net gain of ${rupees(gain)}, and there is a general reserve of ${rupees(reserve)}. The partners want both the old values and the reserve to stay in the books unchanged. What is the net amount credited to ${a}?`,
      conventions: ['A Memorandum Revaluation Account is used for the gain, and the reserve is treated in the same way.'],
      hints: ['Both amounts are credited in the old ratio and written back in the new one.', `The new share of ${a} is smaller by what ${a} gives up.`],
      working: [
        { title: 'Credited in the old ratio', text: `${rupees(gain + reserve)} × ${x}/${so} = ${rupees(m.credited[0] ?? 0)}` },
        { title: 'Written back in the new ratio', text: `${rupees(gain + reserve)} × ${now[0]}/${sum(now)} = ${rupees(m.writtenBack[0] ?? 0)}` },
        { title: 'Net', text: `${rupees(m.credited[0] ?? 0)} − ${rupees(m.writtenBack[0] ?? 0)} = ${rupees(right)}` },
      ],
      explanation: `${a} is credited with ${rupees(right)}, and ${c} is debited with 1/${k} of ${rupees(gain + reserve)}.`,
      answer: right,
      errors: [
        err((gain * x) / (so * k), 'Left out the reserve.', 'The reserve stays in the books too, so the newcomer has to pay for a share of it.', true),
        err((reserve * x) / (so * k), 'Left out the gain on revaluation.', 'The gain stays hidden in the old values, so the newcomer has to pay for a share of it.'),
        err(((gain + reserve) * (old[1] ?? 0)) / (so * k), `Gave the part of ${b}.`, `${a} has ${x} parts of ${so}.`),
        err(m.credited[0] ?? 0, 'Did not write the amounts back.', 'The books keep the old values, so the credit has to be undone in the new ratio.'),
        err((gain + reserve) / k, 'Gave the amount that the newcomer pays in all.', 'Both old partners receive a part of it.'),
      ],
    };
  },
  check: (q) => {
    const [g = NaN, r = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    return ((g + r) / grab(q, /1\/(\d)/)) * (x / (x + y));
  },
});

// ---------------------------------------------------------------- c6: capitals in the new ratio

const C = { capital: (n: string) => `Capital of ${n}`, reserve: 'General reserve', loss: 'Loss on revaluation', premium: 'Premium credited to the old partners' } as const;

const bring = figureTemplate({
  id: 'A43.capital-the-newcomer-brings',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const k = rng.pick([3, 4, 5, 6]);
    const [ca, cb] = [rng.step(1_50_000, 4_00_000, 5000), rng.step(1_00_000, 3_00_000, 5000)];
    const [reserve, loss, prem] = [rng.step(15_000, 60_000, 5000), rng.step(5000, 25_000, 1000), rng.step(20_000, 60_000, 1000)] as const;
    const all = ca + cb + reserve - loss + prem;
    const right = all / (k - 1);
    if (!whole(right)) return null;
    return {
      text: `${a} and ${b} admit ${c} for a 1/${k} share of the profits. ${c} has to bring capital in proportion to this share, on the basis of the adjusted capitals of ${a} and ${b}. How much capital does ${c} bring, apart from the premium?`,
      tables: [money([[C.capital(a), ca], [C.capital(b), cb], [C.reserve, reserve], [C.loss, loss], [C.premium, prem]])],
      conventions: ['The capitals in the table are before the other three items. None of the premium is withdrawn.', 'Amounts in the options are rounded to the nearest rupee.'],
      hints: ['What part of the profits do the old partners have together?', 'Their adjusted capitals stand for that part.'],
      working: [
        { title: 'Adjusted capitals', text: `${rupees(ca)} + ${rupees(cb)} + ${rupees(reserve)} − ${rupees(loss)} + ${rupees(prem)} = ${rupees(all)}` },
        { title: 'They stand for', text: `1 − 1/${k} = ${k - 1}/${k} of the firm` },
        { title: 'New capital', text: `${rupees(all)} × 1/${k - 1} = ${rupees(right)}` },
      ],
      explanation: `${c} brings ${rupees(right)}, which is 1/${k} of the whole capital of ${rupees(all + right)}.`,
      answer: right,
      errors: [
        err(all / k, `Took 1/${k} of the capitals of the old partners.`, `These capitals are only ${k - 1}/${k} of the new total.`, true),
        err((ca + cb) / (k - 1), 'Used the capitals before the adjustments.', 'The reserve, the loss and the premium belong to the old partners.'),
        err((all + 2 * loss) / (k - 1), 'Added the loss on revaluation.', 'A loss lowers the capitals.'),
        err((all - prem) / (k - 1), 'Left out the premium.', 'It stays in the firm and is a part of the adjusted capitals.'),
        err(all / 2, 'Took the average of the two old capitals.', 'The share of the newcomer decides, not an average.'),
      ],
    };
  },
  check: (q) => {
    const all = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + val(q, r[0] ?? '') * (r[0] === C.loss ? -1 : 1), 0);
    const share = 1 / grab(q, /1\/(\d)/);
    return (all / (1 - share)) * share;
  },
});

const adjust = figureTemplate({
  id: 'A43.cash-to-bring-capitals-into-line',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3) as [string, string, string];
    const [a, b, c] = names;
    const old = rng.pick(RATIOS2) as readonly number[];
    const now = rng.pick([[2, 2, 1], [5, 3, 2], [3, 2, 1], [2, 1, 1], [4, 3, 1], [4, 3, 2], [3, 1, 1]] as const) as readonly number[];
    const unit = rng.step(20_000, 60_000, 1000);
    const capital = unit * (now[2] ?? 0);
    const [ca, cb] = [rng.step(80_000, 3_00_000, 5000), rng.step(60_000, 2_50_000, 5000)];
    const gain = sum(old) * rng.step(2000, 12_000, 500);
    const share = (gain * (old[0] ?? 0)) / sum(old);
    const total = wholeCapital(capital, f(now[2] ?? 0, sum(now)));
    const { wanted, change } = capitalsInRatio(total, now, [ca + share, cb + gain - share, capital]);
    const [want, d] = [wanted[0] ?? 0, change[0] ?? 0];
    const size = Math.abs(d);
    if (size < 5000 || size > 1_20_000 || !whole(d) || cb + gain - share === wanted[1]) return null;
    const oldWay = Math.abs(((total - capital) * (old[0] ?? 0)) / sum(old) - ca - share);
    return {
      text: `${a} and ${b}, who shared profits ${ratioText(old)}, have capitals of ${rupees(ca)} and ${rupees(cb)}. ${c} joins and brings ${rupees(capital)} as capital. The new ratio is ${ratioText(now)}. The revaluation of assets gave a profit of ${rupees(gain)}, not yet in these capitals. The capitals of ${a} and ${b} are now brought into line with that of ${c}, according to the new ratio. How much cash does ${a} ${d > 0 ? 'bring in' : 'take out'}?`,
      hints: ['The new capital stands for the share of the newcomer. What is the whole capital?', 'Compare the capital needed with the capital after the revaluation.'],
      working: [
        { title: 'Whole capital', text: `${rupees(capital)} × ${sum(now)}/${now[2]} = ${rupees(total)}` },
        { title: `${a} needs`, text: `${rupees(total)} × ${now[0]}/${sum(now)} = ${rupees(want)}` },
        { title: `${a} has`, text: `${rupees(ca)} + ${rupees(gain)} × ${old[0]}/${sum(old)} = ${rupees(ca + share)}` },
        { title: 'Difference', text: `${rupees(Math.max(want, ca + share))} − ${rupees(Math.min(want, ca + share))} = ${rupees(size)}` },
      ],
      explanation: `${a} needs ${rupees(want)} and has ${rupees(ca + share)}, so ${rupees(size)} is ${d > 0 ? 'brought in' : 'taken out'}.`,
      answer: size,
      errors: [
        err(Math.abs(want - ca), 'Left out the profit on revaluation.', 'It belongs to the old partners and is credited to them first.', true),
        err(oldWay, 'Divided the rest of the capital in the old ratio.', 'The capitals have to follow the new ratio.'),
        err(Math.abs(want - ca - (gain * (now[0] ?? 0)) / sum(now)), 'Shared the profit on revaluation in the new ratio.', `${c} has no part in it; the old ratio applies.`),
        err(Math.abs((wanted[1] ?? 0) - cb - gain + share), `Gave the amount of ${b}.`, `The question asks about ${a}.`),
        err(Math.abs(want - ca + share), 'Deducted the profit on revaluation from the capital.', 'A profit is credited.'),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, , n = NaN, g = NaN] = amounts(q);
    const [o = [], w = []] = ratiosIn(q);
    return Math.abs((n * (w[0] ?? NaN)) / (w[2] ?? NaN) - ca - (g * (o[0] ?? NaN)) / sum(o));
  },
});

export const valueTemplates: Template[] = [byAverage, weighted, bySuper, byCapital, annuity, corrected, revalue, memorandum, bring, adjust].map((t) => twoMarks(t));
