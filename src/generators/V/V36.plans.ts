/** V36 templates: revision and its costs (c5), constant rupee value (c6), constant and variable ratio (c7), rupee cost averaging (c8). */
import { returnToSwitch } from '@/engine/investment/attribution';
import { averaging, constantRupee, partFor, unitsToAverage, variableRatio } from '@/engine/investment/formulaPlans';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { NO_TAX, PAISE, PERCENT, RUPEES, amounts, at, dec, err, figures, grab, keyed, p2, paise, percents, pickHolder, readSigned, rupees, sumOf, twoMarks, unitsText, type OptionFormat } from './V25.shared';

const UNITS: OptionFormat = { dp: 0, text: (n) => `${Math.round(n).toLocaleString('en-IN')} units`, roundingNote: 'Units are whole numbers.' };
const MONTHS: OptionFormat = { dp: 1, text: (n) => `${dec(n, 1)} months`, roundingNote: 'Months are rounded to one decimal place.' };
const IDLE = 'The safe part earns nothing in between. Ignore tax and dealing costs.';
const half = (x: number) => Math.abs((Math.abs(x) % 1) - 0.5) < 0.05;
const prices = (q: { prompt: { tables?: { rows: string[][] }[] } }, i = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readSigned(r[i]));

// ---------------------------------------------------------------- c5

const months = figures({
  id: 'V36.months-until-a-switch-pays',
  conceptId: 'c5',
  difficulty: 'medium',
  format: MONTHS,
  build(rng) {
    const sum = rng.int(4, 30) * 50_000;
    const [sell, buy] = [rng.pick([0.3, 0.4, 0.5, 0.6]), rng.pick([0.3, 0.4, 0.5, 0.7])];
    const tax = rng.int(5, 25) / 1000 * sum;
    const paid = Math.round(tax / 100) * 100;
    const [old, fresh] = [rng.int(80, 110) / 10, rng.int(125, 170) / 10];
    const cost = (sum * (sell + buy)) / 100 + paid;
    const more = (sum * (fresh - old)) / 100;
    const answer = (cost / more) * 12;
    return {
      text: `${pickHolder(rng)} thinks of moving ${rupees(sum)} from shares that should return ${dec(old, 1)}% a year into others that should return ${dec(fresh, 1)}%. Selling costs ${dec(sell, 1)}% and buying ${dec(buy, 1)}% of this sum. The sale brings forward ${rupees(paid)} of tax. After how many months has the better return paid for the switch?`,
      conventions: ['Reckon both costs and both returns on the sum named, in simple proportion to time.'],
      hints: ['Costs once, more return each month.'],
      working: [
        { title: 'Costs', text: `${rupees(sum)} × (${dec(sell, 1)}% + ${dec(buy, 1)}%) + ${rupees(paid)} = ${rupees(cost)}` },
        { title: 'More in a year', text: `${rupees(sum)} × (${dec(fresh, 1)}% − ${dec(old, 1)}%) = ${rupees(more)}` },
        { title: 'Months', text: `${rupees(cost)} ÷ ${rupees(more)} × 12 = ${dec(answer, 1)}` },
      ],
      explanation: 'The costs are certain, the better return is a forecast. If the forecast holds for a shorter time than this, the switch loses money.',
      answer,
      errors: keyed(rng, [
        err((((sum * (sell + buy)) / 100) / more) * 12, 'Left the tax out.', 'It is paid now because of the sale.'),
        err(((cost - (sum * sell) / 100) / more) * 12, 'Counted one of the two deals only.', 'A switch is a sale and a purchase.'),
        err((cost / ((sum * fresh) / 100)) * 12, 'Counted the whole return of the new shares.', 'The old ones would have earned something too.'),
        err((cost / ((sum * old) / 100)) * 12, 'Set the costs against the return of the old shares.', 'Only the difference between the two returns pays for the switch.'),
        err(((cost + (sum * sell) / 100) / more) * 12, 'Counted the sale twice.', 'Each deal is made once.'),
      ], 2),
    };
  },
  check(q) {
    const [sum, tax] = amounts(q) as [number, number];
    const [old, fresh, sell, buy] = percents(q) as [number, number, number, number];
    return (12 * ((sell + buy) * sum + 100 * tax)) / ((fresh - old) * sum);
  },
});

const hurdle = figures({
  id: 'V36.return-that-justifies-a-switch',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const worth = rng.int(6, 40) * 25_000;
    const paid = Math.round((worth * rng.int(40, 80)) / 100 / 5000) * 5000;
    const tax = rng.pick([10, 12.5, 15, 20]);
    const [sell, buy] = [rng.pick([0.4, 0.5, 0.8, 1]), rng.pick([0.4, 0.5, 0.8, 1])];
    const keep = rng.int(6, 12);
    const answer = returnToSwitch({ worth, paid, tax, sell, buy, keep });
    const cash = worth * (1 - sell / 100);
    const due = ((cash - paid) * tax) / 100;
    const inNew = (cash - due) / (1 + buy / 100);
    const end = worth * (1 + keep / 100);
    return {
      text: `${pickHolder(rng)} holds shares worth ${rupees(worth)}, bought for ${rupees(paid)}. They should return ${keep}% in the next year. A sale costs ${dec(sell, 1)}% of the proceeds, and the gain is taxed at ${dec(tax, 1)}%. Buying new shares costs ${dec(buy, 1)}% of what is put into them. Which return must the new shares bring in the year so that the holder is no worse off at its end?`,
      conventions: ['The gain is what the sale leaves after its cost, less the price once paid. Do not count any tax or cost at the end of the year.'],
      hints: ['How much really gets into the new shares?', 'It has to grow to what the old shares would be worth.'],
      working: [
        { title: 'Sale', text: `${rupees(worth)} − ${dec(sell, 1)}% = ${rupees(cash)}; tax ${dec(tax, 1)}% × ${rupees(cash - paid)} = ${rupees(due)}` },
        { title: 'Into new shares', text: `(${rupees(cash)} − ${rupees(due)}) ÷ ${dec(1 + buy / 100, 3)} = ${rupees(inNew)}` },
        { title: 'To be reached', text: `${rupees(worth)} × ${dec(1 + keep / 100)} = ${rupees(end)}` },
        { title: 'Return needed', text: `${rupees(end)} ÷ ${rupees(inNew)} − 1 = ${p2(answer)}` },
      ],
      explanation: 'The tax would fall due one day anyway, so the true hurdle for a long holding is lower. For one year this is the figure to beat.',
      answer,
      errors: keyed(rng, [
        err((end / (cash / (1 + buy / 100)) - 1) * 100, 'Left the tax out.', 'It leaves less money to put into the new shares.'),
        err((end / (worth - due) - 1) * 100, 'Left the costs of dealing out.', 'Both the sale and the purchase take something.'),
        err((end / ((cash - (cash * tax) / 100) / (1 + buy / 100)) - 1) * 100, 'Taxed the whole proceeds.', 'Only the gain is taxed.'),
        err(keep + sell + buy, 'Added both costs to the old return.', 'The tax is missing, and it is the larger part here.'),
        err(keep + ((cash - paid) * tax) / worth, 'Added only the tax to the old return.', 'Dealing costs count too, and less money has to earn the whole.'),
      ], 2),
    };
  },
  check(q) {
    const [worth, paid] = amounts(q) as [number, number];
    const [keep, sell, tax, buy] = percents(q) as [number, number, number, number];
    const got = worth - (worth * sell) / 100;
    const inNew = (got - ((got - paid) * tax) / 100) / (1 + buy / 100);
    return ((worth + (worth * keep) / 100 - inNew) / inNew) * 100;
  },
});

// ---------------------------------------------------------------- c6

const trade = figures({
  id: 'V36.units-traded-under-constant-rupee-value',
  conceptId: 'c6',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const [old, now] = rng.pick([[50, 40], [50, 62.5], [40, 50], [40, 32], [80, 100], [80, 64], [25, 20], [20, 25], [60, 75], [60, 48], [100, 80], [100, 125], [64, 80]] as const);
    const worth = rng.int(2, 15) * 20_000;
    const have = worth / old;
    const want = worth / now;
    const answer = Math.abs(want - have);
    if (!Number.isInteger(have) || !Number.isInteger(want)) return null;
    const up = now > old;
    return {
      text: `${pickHolder(rng)} always wants to have ${rupees(worth)} in the units of an equity fund, and keeps the rest of the money in a bank. At a price of ${paise(old)} the holding was just right. Now a unit costs ${paise(now)}. How many units have to be ${up ? 'sold' : 'bought'}?`,
      conventions: [IDLE],
      hints: ['How many units make up the fixed sum at the new price?'],
      working: [
        { title: 'Units held', text: `${rupees(worth)} ÷ ${dec(old)} = ${unitsText(have, 0)}` },
        { title: 'Units wanted', text: `${rupees(worth)} ÷ ${dec(now)} = ${unitsText(want, 0)}` },
        { title: up ? 'Sell' : 'Buy', text: `${unitsText(answer, 0)} units` },
      ],
      explanation: up ? 'The plan sells after a rise, without asking whether the rise will go on.' : 'The plan buys after a fall. The bank account must be large enough for a long fall.',
      answer,
      errors: keyed(rng, [
        err(want, 'Gave the units wanted.', 'The holder has units already.'),
        err((answer * now) / old, 'Divided the change in worth by the old price.', 'Units are dealt at the price of today.'),
        err((have * Math.abs(now - old)) / 100, 'Took the change in price for a rate in per cent.', 'The change has to be set against a price first.'),
        err(have, 'Gave the units held.', 'Only the difference is dealt.'),
        err(answer / 2, 'Moved half of the difference.', 'This would be right for half in shares and half in the bank. Here a fixed sum is wanted.'),
      ].map((e) => ({ ...e, value: roundTo(e.value, 0) })), 2),
    };
  },
  check(q) {
    const [worth, old, now] = amounts(q) as [number, number, number];
    return Math.round((worth * Math.abs(now - old)) / (old * now));
  },
});

const rupeeRun = figures({
  id: 'V36.worth-after-a-run-of-constant-rupee-value',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const base = rng.int(4, 20) * 10;
    const run = rng.pick([[1, 1.25, 1, 1.2], [1, 0.8, 1, 1.25], [1, 1.25, 1.5, 1.2], [1, 0.75, 0.6, 0.9], [1, 0.8, 1.2, 0.9], [1, 1.5, 1.2, 0.9], [1, 0.75, 0.9, 1.2], [1, 0.8, 0.6, 0.75], [1, 1.25, 1, 0.8]] as const);
    const ps = run.map((x) => roundTo(base * x, 2));
    const shares = rng.int(2, 12) * 25_000;
    const total = shares * rng.pick([2, 2.5, 1.8]);
    const stages = constantRupee(ps, total, shares);
    const answer = at(stages, 3).total;
    const hold = total - shares + (shares * at(ps, 3)) / at(ps, 0);
    if (Math.abs(answer - hold) < 0.012 * total || half(answer) || stages.some((s) => s.safe < 0.1 * total)) return null;
    return {
      text: `${pickHolder(rng)} starts with ${rupees(total)}: ${rupees(shares)} in units of an equity fund, the rest in a bank. After each date in the table the units are brought back to a worth of ${rupees(shares)}. What are units and bank money worth together on date 4?`,
      tables: [{ head: ['Date', 'Price of a unit'], rows: ps.map((x, i) => [String(i + 1), paise(x)]) }],
      conventions: [IDLE, 'Parts of a unit can be dealt.'],
      hints: ['Before each trade the units are worth the fixed sum × new price ÷ old price.', 'What lies above the fixed sum goes to the bank, what is missing comes from it.'],
      working: [
        ...stages.slice(1).map((s, i) => ({ title: `Date ${i + 2}`, text: `units ${rupees(shares)} × ${dec(s.price)} ÷ ${dec(at(ps, i))} = ${rupees(s.before)}; ${i === 2 ? `together with the bank ${rupees(at(stages, i).safe)}: ${rupees(s.total)}` : `${s.trade < 0 ? 'to' : 'from'} the bank ${rupees(Math.abs(s.trade))}`}` })),
        { title: 'Test', text: `${rupees(total)} + the three gains or losses on ${rupees(shares)} = ${rupees(answer)}` },
      ],
      explanation: `Somebody who had never traded would have ${rupees(hold)}. The plan gains by turns of the price and falls behind when one direction lasts.`,
      answer: roundTo(answer, 0),
      errors: keyed(rng, [
        err(hold, 'Left the units alone.', 'The plan trades on each date.'),
        err(total, 'Took the fixed worth of the units for a fixed total.', 'Gains go to the bank, and losses are made good from it. The total moves.'),
        err((total * at(ps, 3)) / at(ps, 0), 'Let the bank money move with the price.', 'Only the units do.'),
        err(at(stages, 2).total, 'Stopped at date 3.', 'The last move of the price counts as well.'),
        err(shares * (at(ps, 3) / at(ps, 2)) + total - shares, 'Forgot the money that went to and from the bank.', 'The bank account changes with each trade.'),
        err(2 * total - answer, 'Took gains for losses.', 'After a rise money goes from the units into the bank.'),
      ].map((e) => ({ ...e, value: roundTo(e.value, 0) })), 2),
    };
  },
  check(q) {
    const [total, shares] = amounts(q) as [number, number];
    const p = prices(q);
    // The same sum works in each stretch.
    return Math.round(total + shares * sumOf(p.slice(1).map((x, i) => x / at(p, i) - 1)));
  },
});

// ---------------------------------------------------------------- c7

const twoPlans = figures({
  id: 'V36.sale-by-fixed-sum-and-by-fixed-part',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const shares = rng.int(3, 20) * 20_000;
    const part = rng.pick([40, 50, 60, 75]);
    const total = roundTo((shares * 100) / part, 0);
    const move = rng.pick([15, 20, 25, 30, 35, 40]);
    const gain = (shares * move) / 100;
    const answer = gain - (gain * (100 - part)) / 100;
    if (half(answer) || total % 1000 !== 0) return null;
    return {
      text: `Two friends each have ${rupees(total)}, of which ${rupees(shares)} are in shares. One keeps the shares at ${rupees(shares)}, the other at ${part}% of the whole. Now share prices rise by ${move}%. How many rupees more does the first friend sell than the second?`,
      conventions: [IDLE],
      hints: ['The first sells the whole gain. The second lets the shares grow along with the total.'],
      working: [
        { title: 'Fixed sum', text: `sells the gain: ${rupees(gain)}` },
        { title: 'Fixed part', text: `shares may be ${part}% × ${rupees(total + gain)} = ${rupees(((total + gain) * part) / 100)}; sells ${rupees(shares + gain)} − ${rupees(((total + gain) * part) / 100)} = ${rupees((gain * (100 - part)) / 100)}` },
        { title: 'More', text: `${rupees(gain)} − ${rupees((gain * (100 - part)) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'In a long rise the fixed sum becomes an ever smaller part of the wealth. The fixed part grows along, so it stays closer to the market.',
      answer,
      errors: keyed(rng, [
        err((gain * (100 - part)) / 100, 'Gave what the second friend sells.', 'The question asks for the difference between the two sales.'),
        err(gain, 'Let the second friend sell nothing.', `After the rise the shares are more than ${part}% of the whole.`),
        err((gain * part * part) / 10_000, 'Took the part twice.', 'It is applied to the new total once.'),
        err(gain + (gain * (100 - part)) / 100, 'Added the two sales.', 'The question asks how much more the first friend sells.'),
      ], 2),
    };
  },
  check(q) {
    const [total, shares] = amounts(q) as [number, number];
    const [part, move] = percents(q) as [number, number];
    const now = shares * (1 + move / 100);
    const second = now - ((total - shares + now) * part) / 100;
    return Math.round(now - shares - second);
  },
});

const drawZones = (rng: Parameters<typeof pickHolder>[0]) => {
  const mid = rng.pick([80, 100, 120, 150, 200, 250]);
  const [low, high] = [roundTo(mid * 0.85, 1), roundTo(mid * 1.15, 1)];
  const parts = rng.pick([[70, 50, 30], [75, 50, 25], [80, 60, 40], [65, 50, 35]] as const);
  return { mid, low, high, parts, zones: [{ upTo: low, part: parts[0] }, { upTo: high, part: parts[1] }, { upTo: Infinity, part: parts[2] }] };
};
const zoneTable = (z: ReturnType<typeof drawZones>) => ({ head: ['Price of a unit', 'Part in the equity fund'], rows: [[`up to ${paise(z.low)}`, `${z.parts[0]}%`], [`above ${paise(z.low)}, up to ${paise(z.high)}`, `${z.parts[1]}%`], [`above ${paise(z.high)}`, `${z.parts[2]}%`]] });

const zoneTrade = figures({
  id: 'V36.trade-under-a-variable-ratio-plan',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const z = drawZones(rng);
    const up = rng.bool();
    const now = roundTo(z.mid * (up ? rng.pick([1.2, 1.25, 1.3, 1.4]) : rng.pick([0.7, 0.75, 0.8])), 2);
    const total = rng.int(4, 24) * 50_000;
    const shares = (total * z.parts[1]) / 100;
    const before = (shares * now) / z.mid;
    const sum = total - shares + before;
    const part = partFor(now, z.zones);
    const want = (sum * part) / 100;
    const answer = Math.abs(want - before);
    if (half(answer)) return null;
    const usual = Math.abs((sum * z.parts[1]) / 100 - before);
    return {
      text: `${pickHolder(rng)} follows the plan in the table. At a price of ${paise(z.mid)} the money of ${rupees(total)} was divided by the plan. Now a unit costs ${paise(now)}. For how many rupees must units be ${up ? 'sold' : 'bought'}?`,
      tables: [zoneTable(z)],
      conventions: [IDLE],
      hints: ['First find the new worth of units and total. Then look up the zone.'],
      working: [
        { title: 'Units now', text: `${rupees(shares)} × ${dec(now)} ÷ ${dec(z.mid)} = ${rupees(before)}; total ${rupees(sum)}` },
        { title: 'Wanted', text: `${part}% × ${rupees(sum)} = ${rupees(want)}` },
        { title: up ? 'Sell' : 'Buy', text: `${rupees(Math.max(want, before))} − ${rupees(Math.min(want, before))} = ${rupees(answer)}` },
      ],
      explanation: 'The plan leans against the market by more than a fixed ratio does. It works only if the middle price is still the right one: a lasting rise leaves it behind.',
      answer: roundTo(answer, 0),
      errors: keyed(rng, [
        err(usual, `Went back to ${z.parts[1]}%.`, 'The price has left the middle zone, so another part holds.'),
        err(Math.abs((total * part) / 100 - shares), 'Reckoned with the old worths.', 'The move of the price has changed both the units and the total.'),
        err(Math.abs((total * part) / 100 - before), 'Applied the new part to the old total.', 'The total has moved together with the units.'),
        err(want, 'Gave the worth wanted.', 'The holder has units already.'),
        err(Math.abs((sum * (part - z.parts[1])) / 100), 'Took the change of the part only.', 'The units have also moved away from the old part.'),
      ].map((e) => ({ ...e, value: roundTo(e.value, 0) })), 2),
    };
  },
  check(q) {
    const [mid, total, now] = amounts(q) as [number, number, number];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [low, high] = [readSigned(/up to (₹ [\d.,]+)/.exec(rows[0]?.[0] ?? '')?.[1]), readSigned(/above (₹ [\d.,]+)/.exec(rows[2]?.[0] ?? '')?.[1])];
    const part = readSigned(rows[now <= low ? 0 : now <= high ? 1 : 2]?.[1]) / 100;
    const mine = (total * readSigned(rows[1]?.[1])) / 100;
    const units = mine / mid;
    return Math.round(Math.abs(part * (total - mine + units * now) - units * now));
  },
});

const zoneRun = figures({
  id: 'V36.worth-after-a-run-of-a-variable-ratio-plan',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const z = drawZones(rng);
    const run = rng.pick([[1, 1.25, 1], [1, 0.75, 1], [1, 1.25, 0.8], [1, 0.8, 1.2], [1, 1.4, 1.1], [1, 0.7, 0.9], [1, 1.25, 1.5], [1, 0.8, 0.6]] as const);
    const ps = run.map((x) => roundTo(z.mid * x, 2));
    const total = rng.int(4, 24) * 50_000;
    const s = variableRatio(ps, total, z.zones);
    const answer = at(s, 2).total;
    const shares = at(s, 0).shares;
    const hold = total - shares + (shares * at(ps, 2)) / at(ps, 0);
    const fixed = (() => { const one = total - shares + (shares * at(ps, 1)) / at(ps, 0); return one * (1 - z.parts[1] / 100) + (one * z.parts[1] * at(ps, 2)) / at(ps, 1) / 100; })();
    if (half(answer) || Math.abs(answer - hold) < 0.012 * total) return null;
    return {
      text: `${pickHolder(rng)} divides ${rupees(total)} between an equity fund and a bank account by the plan in the table. The price of a unit is ${paise(at(ps, 0))} on date 1, ${paise(at(ps, 1))} on date 2 and ${paise(at(ps, 2))} on date 3. On date 2 the money is divided anew. What is it worth in all on date 3?`,
      tables: [zoneTable(z)],
      conventions: [IDLE],
      hints: ['Which zone holds on date 1, and which on date 2?', 'Only the units move with the price.'],
      working: [
        { title: 'Date 1', text: `${z.parts[1]}% in units: ${rupees(shares)}` },
        { title: 'Date 2', text: `units ${rupees(at(s, 1).before)}, total ${rupees(at(s, 1).total)}; new part ${partFor(at(ps, 1), z.zones)}%: ${rupees(at(s, 1).shares)}` },
        { title: 'Date 3', text: `${rupees(at(s, 1).shares)} × ${dec(at(ps, 2))} ÷ ${dec(at(ps, 1))} + ${rupees(at(s, 1).safe)} = ${rupees(answer)}` },
      ],
      explanation: `Without any trade it would be ${rupees(hold)}. ${answer > hold ? 'The turn of the price has paid for the plan.' : 'The price went on in one direction, and the plan had leaned against it.'}`,
      answer: roundTo(answer, 0),
      errors: keyed(rng, [
        err(hold, 'Did not trade on date 2.', 'The price has moved into another zone, so the parts change.'),
        err(fixed, `Kept ${z.parts[1]}% in units.`, 'This would be a constant ratio. Here the part hangs on the zone.'),
        err(at(s, 1).total, 'Stopped at date 2.', 'The price moves once more.'),
        err((at(s, 1).total * at(ps, 2)) / at(ps, 1), 'Let all the money move with the price.', 'The part in the bank does not.'),
        err(2 * at(s, 1).total - answer, 'Took the last move the wrong way.', `The price goes from ${paise(at(ps, 1))} to ${paise(at(ps, 2))}.`),
      ].map((e) => ({ ...e, value: roundTo(e.value, 0) })), 2),
    };
  },
  check(q) {
    const [total, a, b, c] = amounts(q) as [number, number, number, number];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [low, high] = [readSigned(/up to (₹ [\d.,]+)/.exec(rows[0]?.[0] ?? '')?.[1]), readSigned(/above (₹ [\d.,]+)/.exec(rows[2]?.[0] ?? '')?.[1])];
    const part = (p: number) => readSigned(rows[p <= low ? 0 : p <= high ? 1 : 2]?.[1]) / 100;
    const two = total * (1 + part(a) * (b / a - 1));
    return Math.round(two * (1 + part(b) * (c / b - 1)));
  },
});

// ---------------------------------------------------------------- c8

const nextSum = figures({
  id: 'V36.payment-in-a-plan-with-a-rising-target',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const step = rng.int(2, 12) * 1000;
    const month = rng.int(4, 9);
    const price = rng.int(200, 900) / 10;
    const aim = step * month;
    const units = Math.round((step * (month - 1) * rng.int(86, 112)) / 100 / price);
    const answer = aim - units * price;
    if (answer <= 0.1 * step || answer >= 2.5 * step || Math.abs(answer - step) < 0.06 * step || half(answer)) return null;
    return {
      text: `${pickHolder(rng)} does not pay the same sum each month. The holding in a fund is to be worth ${rupees(step)} after the first payment, ${rupees(2 * step)} after the second, and so on. Before the payment of month ${month} there are ${unitsText(units, 0)} units, and a unit costs ${paise(price)}. How much has to be paid in?`,
      conventions: [NO_TAX],
      hints: [`What should the holding be worth after payment ${month}?`],
      working: [
        { title: 'Target', text: `${month} × ${rupees(step)} = ${rupees(aim)}` },
        { title: 'Units held', text: `${unitsText(units, 0)} × ${dec(price)} = ${rupees(units * price)}` },
        { title: 'Payment', text: `${rupees(aim)} − ${rupees(units * price)} = ${rupees(answer)}` },
      ],
      explanation: `${answer > step ? 'Prices have fallen, so more than the usual step is paid in.' : 'Prices have risen, so less than the usual step is needed.'} This plan reacts more strongly than a fixed sum, but nobody knows beforehand how much money it will ask for.`,
      answer: roundTo(answer, 0),
      errors: keyed(rng, [
        err(step, 'Paid the usual step.', 'That would be rupee cost averaging. Here the worth of the holding is the target.'),
        err(2 * step - answer, 'Took the gap the wrong way.', 'After a fall more has to be paid in, after a rise less.'),
        err(Math.abs(step * (month - 1) - units * price), 'Used the target of the month before.', `This is payment ${month}.`),
        err(aim + step - units * price, 'Counted one month too many.', `After payment ${month} the target is ${month} times the step.`),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [step, , price] = amounts(q) as [number, number, number];
    const units = grab(q, /there are ([\d,]+) units/);
    return Math.round(step * grab(q, /payment of month (\d+)/) - units * price);
  },
});

const lower = figures({
  id: 'V36.sum-that-lowers-the-average-cost',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const price = rng.int(20, 90);
    const cost = price + rng.int(8, 30);
    const wanted = price + rng.int(2, cost - price - 2);
    const units = rng.int(4, 40) * 50;
    const more = unitsToAverage(units, cost, price, wanted);
    const answer = more * price;
    if (!Number.isInteger(more) || more > 4 * units) return null;
    return {
      text: `${pickHolder(rng)} holds ${unitsText(units, 0)} units of a fund, bought for ${paise(cost)} each on average. The price has dropped to ${paise(price)}. For how many rupees must units be bought now so that the average cost of all units comes down to ${paise(wanted)}?`,
      conventions: [NO_TAX],
      hints: ['Old units × (old cost − wanted cost) = new units × (wanted cost − price).'],
      working: [
        { title: 'Units', text: `${unitsText(units, 0)} × (${cost} − ${wanted}) ÷ (${wanted} − ${price}) = ${unitsText(more, 0)}` },
        { title: 'Sum', text: `${unitsText(more, 0)} × ${dec(price)} = ${rupees(answer)}` },
        { title: 'Test', text: `(${rupees(units * cost)} + ${rupees(answer)}) ÷ ${unitsText(units + more, 0)} units = ${paise(wanted)}` },
      ],
      explanation: 'A lower average cost brings no gain by itself. The loss in rupees stays as it is until the price rises. Buy only if you would buy the fund without the old units as well.',
      answer,
      errors: keyed(rng, [
        err((units * (cost - wanted) * price) / (cost - price), 'Divided by the whole gap to the price.', 'Each new unit lies below the wanted cost by the smaller gap only.'),
        err(units * (cost - wanted), 'Gave what the old units cost too much.', 'This gap has to be filled by cheap units, not paid in.'),
        err((units * (wanted - price) * price) / (cost - wanted), 'Turned the two gaps round.', 'The dearer the old units, the more new ones are needed.'),
        err(more * wanted, 'Bought at the wanted cost.', 'Units cost the price of today.'),
        err(units * price, 'Bought as many units as are held.', 'This brings the cost to the middle between old cost and price.'),
      ], 2),
    };
  },
  check(q) {
    const n = grab(q, /holds ([\d,]+) units/);
    const [cost, price, wanted] = amounts(q) as [number, number, number];
    // Money already spent + x = wanted × (old units + x ÷ price).
    return Math.round((n * (cost - wanted)) / (wanted / price - 1));
  },
});

const sameUnits = figures({
  id: 'V36.fixed-sum-against-a-fixed-number-of-units',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const base = rng.int(3, 12) * 10;
    const ps = rng.shuffle([base, roundTo(base * rng.pick([1.25, 1.4, 1.5]), 1), roundTo(base * rng.pick([0.5, 0.6, 0.7, 0.75]), 1), roundTo(base * rng.pick([0.8, 0.9, 1.1, 1.2]), 1)]);
    const sum = rng.int(2, 12) * 1000;
    const a = averaging(sum, ps);
    const answer = a.plain - a.cost;
    const mid = (Math.max(...ps) + Math.min(...ps)) / 2;
    if (answer < 1) return null;
    return {
      text: `Two savers buy units of the same fund on the four dates in the table. One pays ${rupees(sum)} each time. The other buys the same number of units each time. By how much is a unit cheaper on average for the first saver?`,
      tables: [{ head: ['Date', 'Price of a unit'], rows: ps.map((x, i) => [String(i + 1), paise(x)]) }],
      conventions: [NO_TAX],
      hints: ['The second saver pays the plain average price. How many units does the first one get in all?'],
      working: [
        { title: 'Same number of units', text: `(${ps.map((x) => dec(x)).join(' + ')}) ÷ 4 = ${paise(a.plain)}` },
        { title: 'Same sum', text: `${rupees(4 * sum)} ÷ (${ps.map((x) => unitsText(sum / x)).join(' + ')}) units = ${paise(a.cost)}` },
        { title: 'Cheaper by', text: `${dec(a.plain)} − ${dec(a.cost)} = ${paise(answer)}` },
      ],
      explanation: 'The fixed sum buys more units on cheap days, so its average cost lies below the average price whenever prices differ. This is arithmetic and no forecast: in a steady rise, one payment at the start would have been better still.',
      answer,
      errors: keyed(rng, [
        err(Math.abs(a.plain - mid), 'Took the middle of the highest and the lowest price.', 'All four dates count.'),
        err(a.plain - Math.min(...ps), 'Let the first saver buy at the lowest price only.', 'The first saver buys on all four dates.'),
        err(Math.abs(at(ps, 3) - a.cost), 'Compared with the last price.', 'This would be the gain or loss on a unit today.'),
        err(answer / 2, 'Halved the gap.', 'Both averages are over all four dates.'),
        err((answer * 4), 'Gave the gap for four units.', 'One unit is asked for.'),
      ].filter((e) => e.value > 0.1), 2),
    };
  },
  check(q) {
    const p = prices(q);
    return sumOf(p) / p.length - p.length / sumOf(p.map((x) => 1 / x));
  },
});

export const planTemplates: Template[] = [months, hurdle, trade, rupeeRun, twoPlans, zoneTrade, zoneRun, nextSum, lower, sameUnits].map((t) => twoMarks(t as Template));
