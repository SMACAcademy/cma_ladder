/** R20 figure templates on operating exposure: real change of the rate, profit before and after, price policy, rivals who import, ways to lower it (c6, c7, c8). */
import { table } from '@/content/rich';
import { priceToKeep, profitAt, realChange, slopeOf, type Trade } from '@/engine/markets/operatingExposure';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import {
  RUPEES, USD, EUR, GBP, computedTextTemplate, dec, err, evenly, fc, fineTemplate, grab, inr, keyed, near, outcome, patiently, percents, plain, ratesIn, tied, twoMarks, type Ccy,
} from './R20.shared';

export const SELLERS = [
  ['Jalsa Brassware', 'brass lamps'], ['Kuvira Rugs', 'wool rugs'], ['Nandini Saddles', 'saddles'], ['Orchha Granite', 'stone table tops'], ['Pipli Lanterns', 'garden lanterns'],
  ['Rohini Cutlery', 'knife sets'], ['Tarang Speakers', 'speakers'], ['Udaan Backpacks', 'rucksacks'], ['Yamini Quilts', 'quilts'], ['Zarina Trays', 'copper trays'],
] as const;
const CCYS = [USD, USD, EUR, GBP] as const;
const FULL_YEAR = 'The new rate lasts for the whole year. All other figures stay as they are unless the question says so.';
const r2 = (v: number): string => dec(v, 2);
/** Two rates in half rupees; `up` says which way. */
const drawMove = (rng: Rng, c: Ccy, up: boolean): [number, number] => {
  const a = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  return [a, a + ((up ? 1 : -1) * rng.int(5, 18)) / 2];
};
const moves = (c: Ccy, a: number, b: number): string => `The ${c.one} moves for good from ₹ ${r2(a)} to ₹ ${r2(b)}.`;
const money = (v: number): string => `₹ ${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Two decimals, or as many up to four as the figure has. */
const short = (v: number): string => dec(v, [2, 3].find((d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6) ?? 4);
const signed = (x: number): string => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;

// ---------------------------------------------------------------- c6

const realText = (c: string, x: number): string => `The ${c} has become ${dec(Math.abs(x), 1)}% ${x > 0 ? 'dearer' : 'cheaper'} in real terms`;
const real = computedTextTemplate({
  id: 'R20.real-change-of-the-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  build: evenly((rng, dearer: boolean) => {
    const c = rng.pick(CCYS);
    const a = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
    const b = a + rng.int(-10, 24) / 2;
    const [home, abroad] = [rng.int(3, 11), rng.int(1, 5)];
    const x = realChange(a, b, home, abroad);
    const nominal = (b / a - 1) * 100;
    const turned = realChange(a, b, abroad, home);
    const other = ((b / a) / (1 + home / 100) - 1) * 100;
    const shown = [x, nominal, turned, other].map((v) => Math.round(v * 10) / 10);
    // Whoever goes on with the four decimals of a step has to reach the same result.
    const one = (v: number) => Math.round((v - 1) * 1000);
    const ways = [1 + x / 100, Math.round((1 + x / 100) * 1e4) / 1e4, ((Math.round((b / a) * 1e4) / 1e4) * (100 + abroad)) / (100 + home)];
    if (ways.some((v) => tied(v, 3) || one(v) !== one(ways[0] as number))) return null;
    if (x > 0 !== dearer || home <= abroad || shown.some((v) => Math.abs(v) < 0.4) || new Set(shown).size < 4 || shown.some((v, i) => i > 0 && Math.abs(v - (shown[0] as number)) < 0.4)) return null;
    return {
      text: `Within two years the ${c.one} went from ₹ ${r2(a)} to ₹ ${r2(b)}. Prices in India rose by ${home}% in the same time, and prices abroad by ${abroad}%. What happened to the real rate?`,
      conventions: [`The rate gives the rupees for one ${c.one}.`, `Real rate = rate × price level abroad ÷ price level in India. The result is rounded to one decimal.`],
      hints: ['By which factor has the rate changed?', 'By which factor has it changed after the two price levels are taken in?'],
      working: [
        { title: 'Rate', text: `${r2(b)} ÷ ${r2(a)} = ${dec(b / a, 4)}` },
        { title: 'Real rate', text: `${r2(b)} ÷ ${r2(a)} × ${dec(1 + abroad / 100, 2)} ÷ ${dec(1 + home / 100, 2)} = ${dec(1 + x / 100, 4)}` },
        { title: 'Change', text: `${dec(1 + x / 100, 4)} − 1 = ${x < 0 ? '−' : ''}${dec(Math.abs(x), 1)}%` },
      ],
      explanation: x > 0 ? 'Goods from India have become cheaper in comparison. This helps exporters, and those who compete with imports.' : 'Goods from India have become dearer in comparison. The rate alone does not show this, as costs in India rose faster.',
      correct: realText(c.one, x),
      errors: [
        err(realText(c.one, nominal), 'Left the rise of prices out.', 'This is the change of the rate itself. Competition also depends on what goods cost in both countries.', true),
        err(realText(c.one, turned), 'Exchanged the two rises of prices.', 'Higher prices in India make Indian goods dearer and so lower the real rate.'),
        err(realText(c.one, other), 'Took only the prices in India.', 'Prices abroad rose as well.'),
      ],
    };
  }, 400),
  check(q) {
    const t = q.prompt.text;
    const [a, b] = ratesIn(t);
    const [home, abroad] = percents(q) as [number, number];
    return realText(/the ([\w ]+?) went from/.exec(t)?.[1] ?? '', (((b * (100 + abroad)) / (100 + home)) / a - 1) * 100);
  },
});

const MONEY = (sign: string): OptionFormat => ({ dp: 0, text: (n) => `${sign} ${plain(n)}`, roundingNote: `The options are rounded to the nearest ${sign}.` });
const slope = fineTemplate({
  id: 'R20.exposure-from-two-results',
  conceptId: 'c6',
  difficulty: 'medium',
  format: (p) => MONEY(/US \$|€|£/.exec(p.text)?.[0] ?? ''),
  apart: (a) => a * 0.01,
  build: patiently((rng) => {
    const c = rng.pick(CCYS);
    const [firm] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, rng.bool());
    const s = rng.int(8, 70) * 5_000;
    const costs = rng.int(4, 20) * 100_000;
    const [p0, p1] = [s * a - costs, s * b - costs];
    if (p0 < 500_000 || p1 < 300_000 || Math.abs(a - 100) < 3 || costs / a < 0.03 * s || Math.abs(costs / a / s - 0.5) < 0.03 || Math.abs(1 - costs / a / s - a / 100) < 0.03) return null;
    const higher = p1 > p0;
    return {
      text: `The treasurer of ${firm} has worked out next year’s cash from trade for two rates. At ₹ ${r2(a)} per ${c.sign} it is ${inr(p0)}, and at ₹ ${r2(b)} it is ${inr(p1)}. Sales, prices and costs are taken in with all their changes. How large is the operating exposure, in ${c.many}?`,
      conventions: ['Exposure is the change of the cash in rupees for each rupee by which the rate moves.'],
      hints: ['By how much does the cash change, and by how much the rate?'],
      working: [
        { title: 'Change of the cash', text: `${inr(p1)} − ${inr(p0)} = ${signed(p1 - p0)}` },
        { title: 'Change of the rate', text: `${r2(b)} − ${r2(a)} = ${b < a ? '−' : ''}${r2(Math.abs(b - a))}` },
        { title: 'Exposure', text: `${inr(Math.abs(p1 - p0))} ÷ ${r2(Math.abs(b - a))} = ${fc(c, s)}` },
      ],
      explanation: `The firm stands as if it had to receive ${fc(c, s)} next year. ${higher === b > a ? 'Cash and rate move the same way' : ''}, so a loan in ${c.many} or a sale forward would work against it.`,
      answer: s,
      errors: keyed(rng, [
        err(p0 / a, 'Divided the whole cash by the rate.', 'The exposure lies in the change, not in the level.'),
        err((s * a) / 100, 'Divided the change by the move in per cent.', 'Take the move in rupees, so that the result is a sum of foreign money.'),
        err(s / 2, 'Took half of the change, as if it were a mean.', 'The full change of the cash belongs to the full move.'),
      ], 3),
    };
  }, 300),
  check(q) {
    const t = q.prompt.text;
    const [a, b] = [grab(q, /At ₹ ([\d.]+\d) per/), grab(q, /and at ₹ ([\d.]+\d) it/)];
    const [p0, p1] = [/it is ₹ ([\d,]*\d), and/, /it is ₹ ([\d,]*\d)\. Sales/].map((r) => Number(r.exec(t)?.[1]?.replaceAll(',', ''))) as [number, number];
    return (p1 - p0) / (b - a);
  },
});

// ---------------------------------------------------------------- c7

const drawTrade = (rng: Rng, c: Ccy, inputs: boolean): Trade => {
  const priceAbroad = rng.int(12, 60) * 2;
  const costAbroad = inputs ? Math.round(priceAbroad * rng.pick([0.15, 0.2, 0.25, 0.3, 0.4])) : 0;
  const costHome = Math.round((priceAbroad * c.mid[0] * rng.pick([0.35, 0.4, 0.45, 0.5]) * (inputs ? 0.6 : 1)) / 10) * 10;
  return { units: rng.int(8, 60) * 500, priceAbroad, priceHome: 0, costAbroad, costHome, fixed: rng.int(4, 40) * 250_000 };
};
const tradeTable = (t: Trade, c: Ccy) => table(['Item', 'Figure'], [
  ['Units sold in a year', plain(t.units)], [`Price per unit, in ${c.sign}`, plain(t.priceAbroad)], ...(t.costAbroad > 0 ? [[`Material per unit, in ${c.sign}`, plain(t.costAbroad)]] : []),
  ['Other cost per unit, in ₹', plain(t.costHome)], ['Fixed cost of a year, in ₹', plain(t.fixed)],
]);
const readTrade = (q: Parameters<typeof grab>[0]): Trade => {
  const of = (label: string) => Number((q.prompt.tables?.[0]?.rows.find((r) => r[0]?.startsWith(label))?.[1] ?? '0').replaceAll(',', ''));
  return { units: of('Units'), priceAbroad: of('Price'), priceHome: 0, costAbroad: of('Material'), costHome: of('Other'), fixed: of('Fixed') };
};

const newProfit = fineTemplate({
  id: 'R20.profit-of-an-exporter-at-the-new-rate',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const c = rng.pick(CCYS);
    const [firm, goods] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, rng.bool());
    const t = drawTrade(rng, c, false);
    const [p0, p1] = [profitAt(t, a), profitAt(t, b)];
    if (Math.min(p0, p1) < 1_000_000) return null;
    const margin = t.priceAbroad * b - t.costHome;
    return {
      text: `${firm} sells ${goods} abroad. ${moves(c, a, b)} The firm keeps its price in ${c.many}, and it sells as many units as before. What is its profit of a year at the new rate?`,
      tables: [tradeTable(t, c)],
      conventions: [`The rate gives the rupees for one ${c.one}.`, FULL_YEAR],
      hints: ['How many rupees does one unit bring now?'],
      working: [
        { title: 'Price in rupees', text: `${plain(t.priceAbroad)} × ${r2(b)} = ${inr(t.priceAbroad * b)}` },
        { title: 'Contribution', text: `(${plain(t.priceAbroad * b)} − ${plain(t.costHome)}) × ${plain(t.units)} = ${inr(margin * t.units)}` },
        { title: 'Profit', text: `${plain(margin * t.units)} − ${plain(t.fixed)} = ${inr(p1)}` },
      ],
      explanation: `The profit was ${inr(p0)} before. The rate has moved by ${dec((Math.abs(b - a) / a) * 100, 1)}%, the profit by ${dec((Math.abs(p1 - p0) / p0) * 100, 1)}%: costs in rupees have not moved along.`,
      answer: p1,
      errors: keyed(rng, [
        err(p0, 'Took the old rate.', `The new rate is ₹ ${r2(b)}.`),
        err((p0 * b) / a, 'Let the whole profit move with the rate.', 'Only the receipts do. The costs are in rupees.'),
        err(margin * t.units, 'Left the fixed cost out.', 'It has to be paid from the contribution.'),
        err(2 * p0 - p1, 'Turned the move round.', `The ${c.one} has ${b > a ? 'risen' : 'fallen'}, so each unit brings ${b > a ? 'more' : 'fewer'} rupees.`),
      ], 3),
    };
  }, 400),
  check: (q) => { const t = readTrade(q); return t.units * (t.priceAbroad * ratesIn(q.prompt.text)[1] - t.costHome) - t.fixed; },
});

const changeOfProfit = computedTextTemplate({
  id: 'R20.change-of-profit-with-inputs-from-abroad',
  conceptId: 'c7',
  difficulty: 'medium',
  build: evenly((rng, up: boolean) => {
    const c = rng.pick(CCYS);
    const [firm, goods] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, up);
    const t = drawTrade(rng, c, true);
    const d = b - a;
    if (Math.min(profitAt(t, a), profitAt(t, b)) < 500_000) return null;
    const x = slopeOf(t) * d;
    const wrong = [t.units * t.priceAbroad * d, t.units * t.costAbroad * d] as [number, number];
    if (new Set([Math.abs(x), ...wrong.map(Math.abs)]).size < 3) return null;
    return {
      text: `${firm} sells ${goods} abroad and buys their material in the same currency. ${moves(c, a, b)} Prices in ${c.many} and units sold stay the same. How does the profit of a year change?`,
      tables: [tradeTable(t, c)],
      conventions: [`The rate gives the rupees for one ${c.one}.`, FULL_YEAR],
      hints: [`How many ${c.many} does the firm keep from each unit?`, 'Costs in rupees do not change.'],
      working: [
        { title: 'Net receipts per unit', text: `${plain(t.priceAbroad)} − ${plain(t.costAbroad)} = ${fc(c, t.priceAbroad - t.costAbroad)}` },
        { title: 'Net receipts of a year', text: `${plain(t.priceAbroad - t.costAbroad)} × ${plain(t.units)} = ${fc(c, slopeOf(t))}` },
        { title: 'Change', text: `${plain(slopeOf(t))} × ${r2(Math.abs(d))} = ${inr(Math.abs(x))}: ${up ? 'a gain' : 'a loss'}` },
      ],
      explanation: `Material in ${c.many} takes away a part of the effect. The rest is the open sum of a year: ${fc(c, slopeOf(t))}.`,
      correct: outcome(x),
      errors: [
        err(outcome(wrong[0]), 'Left the material out.', `Its cost in rupees ${up ? 'rises' : 'falls'} as well.`, true),
        err(outcome(-x), 'Turned the direction round.', `The firm earns more ${c.many} than it spends, and the ${c.one} has ${up ? 'risen' : 'fallen'}.`),
        err(outcome(-wrong[1]), 'Looked at the material only.', 'The receipts move too, and they are larger.'),
      ],
    };
  }, 400),
  check(q) {
    const t = readTrade(q);
    const [a, b] = ratesIn(q.prompt.text);
    return outcome(near((t.priceAbroad - t.costAbroad) * t.units * b - (t.priceAbroad - t.costAbroad) * t.units * a));
  },
});

const policy = computedTextTemplate({
  id: 'R20.lower-the-price-or-keep-the-margin',
  conceptId: 'c7',
  difficulty: 'complex',
  build: evenly((rng, cut: boolean) => {
    const c = rng.pick(CCYS);
    const [firm, goods] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, true);
    const t = { ...drawTrade(rng, c, false), fixed: 0 };
    const low = t.priceAbroad - rng.int(1, Math.max(1, Math.floor(t.priceAbroad * 0.09)));
    const more = rng.int(2, 9) * 5;
    const units = (t.units * (100 + more)) / 100;
    const [keep, lower] = [profitAt(t, b), profitAt({ ...t, priceAbroad: low, units }, b)];
    const x = lower - keep;
    // Slips: the sale of more units at the old price, and the change of the turnover alone.
    const [free, turnover] = [profitAt({ ...t, units }, b) - keep, units * low * b - t.units * t.priceAbroad * b];
    if (x > 0 !== cut || more > (700 * (t.priceAbroad - low)) / t.priceAbroad || Math.abs(x) < 0.03 * keep || !Number.isInteger(units) || t.priceAbroad * a - t.costHome <= 0 || Math.abs(Math.abs(turnover) - Math.abs(x)) < 1000 || Math.abs(x - near(x)) > 1e-6) return null;
    const text = (l: boolean, v: number) => `${l ? 'Lower the price' : 'Keep the price'}: ${inr(Math.abs(v))} better`;
    return {
      text: `${firm} sells ${plain(t.units)} ${goods} a year abroad, at ${fc(c, t.priceAbroad)} each. Its costs are ${inr(t.costHome)} for each unit, and fixed costs do not change. ${moves(c, a, b)} The firm can keep its price. Or it can lower it to ${fc(c, low)} and sell ${more}% more units. Which way brings more in a year, and by how much?`,
      conventions: [`The rate gives the rupees for one ${c.one}.`, 'There is room in the plant for the extra units.'],
      hints: ['Work out the contribution of a unit at both prices, at the new rate.', 'More units bring more cost, too.'],
      working: [
        { title: 'Keep the price', text: `(${plain(t.priceAbroad)} × ${r2(b)} − ${plain(t.costHome)}) × ${plain(t.units)} = ${inr(keep)}` },
        { title: 'Lower the price', text: `(${plain(low)} × ${r2(b)} − ${plain(t.costHome)}) × ${plain(units)} = ${inr(lower)}` },
        { title: 'Difference', text: inr(Math.abs(x)) },
      ],
      explanation: cut ? 'The extra units bring more than the lower price takes away. This holds as long as rivals do not answer with lower prices of their own.' : 'The lower price is given to all buyers, also to those who would have bought anyway. The extra units do not make up for it.',
      correct: text(cut, x),
      errors: [
        err(text(!cut, x), 'Turned the comparison round.', `Keeping the price brings ${inr(keep)}, lowering it ${inr(lower)}.`, true),
        err(text(turnover > 0, turnover), 'Compared receipts only.', 'The extra units also cost rupees.'),
        err(text(true, free), 'Sold the extra units at the old price.', 'They are sold only because the price is lower, and the lower price holds for all units.'),
      ],
    };
  }, 900),
  check(q) {
    const t = q.prompt.text;
    const g = (r: RegExp) => Number(r.exec(t)?.[1]?.replaceAll(',', ''));
    const [n, p, low, k] = [g(/ sells ([\d,]+) /), g(/at (?:US \$|€|£) ([\d,]+) each/), g(/lower it to (?:US \$|€|£) ([\d,]+)/), g(/costs are ₹ ([\d,]+) for/)];
    const [, b] = ratesIn(t);
    const more = percents(q)[0] as number;
    const x = (low * b - k) * n * (1 + more / 100) - (p * b - k) * n;
    return `${x > 0 ? 'Lower the price' : 'Keep the price'}: ${inr(Math.abs(near(x)))} better`;
  },
});

export const HOME = [
  ['Akshara Fans', 'table fans'], ['Barsana Locks', 'padlocks'], ['Chandan Mixers', 'mixers'], ['Dhruva Heaters', 'room heaters'], ['Ekam Cookers', 'pressure cookers'],
  ['Falguni Lamps', 'desk lamps'], ['Gulmohar Bikes', 'bicycles'], ['Hansa Scales', 'kitchen scales'],
] as const;
const rivals = fineTemplate({
  id: 'R20.home-producer-against-imports',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const c = rng.pick([USD, USD, EUR]);
    const [firm, goods] = rng.pick(HOME);
    const [a, b] = drawMove(rng, c, false);
    const [abroad, duty] = [rng.int(8, 30) * 2, rng.pick([10, 15, 20, 25])];
    const [n, share] = [rng.int(10, 60) * 1000, rng.pick([40, 50, 60, 75])];
    const landed = (r: number) => (abroad * r * (100 + duty)) / 100;
    const price = Math.round(landed(a) / 10) * 10;
    const cost = Math.round((price * rng.pick([0.55, 0.6, 0.65, 0.7])) / 10) * 10;
    const fall = landed(a) - landed(b);
    const cut = (fall * share) / 100;
    const x = n * cut;
    if (price - cost - cut <= 0 || Math.abs(landed(a) - price) > 5) return null;
    return {
      text: `${firm} makes ${plain(n)} ${goods} a year and sells all of them in India at ${inr(price)} each. All costs are in rupees. A rival brings such goods in for ${fc(c, abroad)} each and pays ${duty}% import duty on this price. ${moves(c, a, b)} The rival lowers its price by the full drop of its cost. To keep its sales, ${firm} has to lower its own price by ${share}% of this sum. How much profit does it lose in a year?`,
      conventions: [`The rate gives the rupees for one ${c.one}.`, `Duty = ${duty}% of the price in rupees. Taxes that are refunded are left out.`],
      hints: ['By how many rupees does the cost of the rival fall for one unit?', `The firm follows by ${share}% of it, for all its units.`],
      working: [
        { title: 'Cost of the rival', text: `${plain(abroad)} × ${dec(1 + duty / 100, 2)} × (${r2(a)} − ${r2(b)}) = ₹ ${r2(fall)} less for one unit` },
        { title: 'Lower price of the firm', text: `${r2(fall)} × ${share}% = ₹ ${short(cut)}` },
        { title: 'Profit lost', text: `${short(cut)} × ${plain(n)} = ${inr(x)}` },
      ],
      explanation: 'The firm neither buys nor sells abroad, and yet it loses when the foreign currency falls. This is operating exposure through the market.',
      answer: x,
      errors: keyed(rng, [
        err(n * fall, 'Let the firm follow in full.', `It lowers its price by ${share}% of the rival’s saving.`),
        err((n * abroad * (a - b) * share) / 100, 'Left the duty out.', 'Duty is worked out on the price in rupees, so it falls too.'),
        err(((n * price * (a - b)) / a) * 1, 'Lowered the price by the whole move of the rate.', 'Only the cost of the rival moves with the rate, and the firm follows in part.'),
        err((n * fall * (100 - share)) / 100, 'Took the other part of the saving.', `The firm follows by ${share}%.`),
      ], 3),
    };
  }, 600),
  check(q) {
    const t = q.prompt.text;
    const g = (r: RegExp) => Number(r.exec(t)?.[1]?.replaceAll(',', ''));
    const [a, b] = ratesIn(t);
    return g(/makes ([\d,]+) /) * g(/in for (?:US \$|€) ([\d,]+) each/) * (1 + g(/pays (\d+)% import/) / 100) * (a - b) * (g(/price by (\d+)% of this sum/) / 100);
  },
});

const present = fineTemplate({
  id: 'R20.worth-of-a-lasting-change',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const c = rng.pick(CCYS);
    const [firm] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, false);
    const income = rng.int(10, 60) * 50_000;
    const spend = Math.round((income * rng.pick([0.2, 0.3, 0.4])) / 10_000) * 10_000;
    const [r, tax] = [rng.pick([10, 12, 14, 15]), rng.pick([20, 25, 30])];
    const factors = [1, 2, 3].map((y) => Math.round(1e4 / (1 + r / 100) ** y) / 1e4);
    const sum = Math.round(factors.reduce((s, f) => s + f, 0) * 1e4) / 1e4;
    const loss = (income - spend) * (a - b);
    const net = (loss * (100 - tax)) / 100;
    return {
      text: `${firm} takes in ${fc(c, income)} a year from sales abroad and spends ${fc(c, spend)} a year on inputs from there. ${moves(c, a, b)} Nothing can be changed for three years. After that, the firm will have found new markets, and the effect ends. How much is the firm worth less today?`,
      tables: [table(['Year', `Factor at ${r}%`], factors.map((f, i) => [String(i + 1), dec(f, 4)]))],
      conventions: [`The rate gives the rupees for one ${c.one}.`, `Tax is ${tax}% of the profit and is paid at the end of the same year. Cash comes at the end of each year. Use the factors of the table.`],
      hints: ['What is lost in one year, before and after tax?', 'Three equal sums need only one factor.'],
      working: [
        { title: 'Loss of a year before tax', text: `(${plain(income)} − ${plain(spend)}) × ${r2(a - b)} = ${inr(loss)}` },
        { title: 'After tax', text: `${plain(loss)} × ${100 - tax}% = ${inr(net)}` },
        { title: 'Today', text: `${plain(net)} × ${dec(sum, 4)} = ${inr(near(net * sum))}` },
      ],
      explanation: 'Operating exposure is measured by the worth of all later cash. The longer a firm needs to change its markets and its sources, the larger it is.',
      answer: net * sum,
      errors: keyed(rng, [
        err(loss * sum, 'Left the tax out.', `A lower profit also means ${tax}% of it less tax.`),
        err(net * 3, 'Added the years without discounting.', 'Cash of later years is worth less today.'),
        err(((income * (a - b) * (100 - tax)) / 100) * sum, 'Left the inputs from abroad out.', 'They get cheaper in rupees and make up for a part.'),
        err(net, 'Took one year only.', 'The effect lasts for three years.'),
      ], 3),
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const [a, b] = ratesIn(t);
    const g = (r: RegExp) => Number(r.exec(t)?.[1]?.replaceAll(',', ''));
    const tax = Number(/Tax is (\d+)%/.exec(q.conventions.join(' '))?.[1]);
    const f = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, row) => s + Number(row[1]), 0);
    return (g(/takes in (?:US \$|€|£) ([\d,]+)/) - g(/spends (?:US \$|€|£) ([\d,]+)/)) * (a - b) * (1 - tax / 100) * f;
  },
});

// ---------------------------------------------------------------- c8

const PRICE = (sign: string): OptionFormat => ({ dp: 2, text: (n) => `${sign} ${dec(n, 2)}`, roundingNote: 'The options are rounded to two decimals.' });
const holdPrice = fineTemplate({
  id: 'R20.price-that-keeps-the-rupee-receipt',
  conceptId: 'c8',
  difficulty: 'easy',
  format: (p) => PRICE(/US \$|€|£/.exec(p.text)?.[0] ?? ''),
  apart: (a) => a * 0.004,
  build: patiently((rng) => {
    const c = rng.pick(CCYS);
    const [firm, goods] = rng.pick(SELLERS);
    const [a, b] = drawMove(rng, c, rng.bool());
    const p = rng.int(12, 90);
    const x = priceToKeep(p, a, b);
    return {
      text: `${firm} sells ${goods} abroad at ${fc(c, p)} each. ${moves(c, a, b)} Which price in ${c.many} would bring the firm as many rupees for each unit as before?`,
      conventions: [`The rate gives the rupees for one ${c.one}. Round to two decimals.`],
      hints: ['How many rupees did one unit bring before?'],
      working: [{ title: 'Before', text: `${p} × ${r2(a)} = ${money(p * a)}` }, { title: 'New price', text: `${money(p * a).slice(2)} ÷ ${r2(b)} = ${c.sign} ${r2(x)}` }],
      explanation: b < a ? 'Whether the firm can ask for this price depends on its buyers and rivals. With a strong brand it can pass more of the fall on.' : 'This is the lowest price that leaves the firm no worse off for each unit. Between it and the old price lies the room for its price policy.',
      answer: x,
      errors: keyed(rng, [
        err((p * b) / a, 'Turned the two rates round.', `At this price, a unit would bring ${money(((p * b) / a) * b)} instead of ${money(p * a)}.`),
        err(p, 'Left the price as it is.', `At the new rate it brings ${money(p * b)}.`),
        err((p * (a + b)) / (2 * b), 'Passed on only half of the move.', 'The rupees for a unit would still change.'),
        err((p * (a + b)) / (2 * a), 'Took the average of old and new rate.', 'Divide the old rupees by the new rate.'),
      ], 3),
    };
  }, 100),
  check(q) {
    const [a, b] = ratesIn(q.prompt.text);
    return (grab(q, /at (?:US \$|€|£) ([\d,]+) each/) * a) / b;
  },
});

const shift = fineTemplate({
  id: 'R20.purchases-to-move-abroad',
  conceptId: 'c8',
  difficulty: 'medium',
  format: (p) => MONEY(/US \$|€|£/.exec(p.text)?.[0] ?? ''),
  apart: (a) => a * 0.01,
  build: patiently((rng) => {
    const c = rng.pick(CCYS);
    const [firm, goods] = rng.pick(SELLERS);
    const income = rng.int(12, 60) * 50_000;
    const spend = rng.int(1, 6) * 50_000;
    const debt = rng.int(1, 5) * 25_000;
    const aim = rng.pick([20, 25, 30, 40]);
    const left = (income * aim) / 100;
    const x = income - spend - debt - left;
    if (x < 50_000 || !Number.isInteger(x)) return null;
    return {
      text: `${firm} sells ${goods} abroad for ${fc(c, income)} a year. It spends ${fc(c, spend)} a year on inputs from there and ${fc(c, debt)} a year on interest and repayment of a loan in ${c.many}. The board allows an open sum of ${aim}% of the receipts. How much of its purchases should the firm move to that country?`,
      conventions: [`Only yearly sums in ${c.many} count. The moved purchases are priced and paid in ${c.many}.`],
      hints: ['How much is open now?', 'How much may stay open?'],
      working: [
        { title: 'Open now', text: `${plain(income)} − ${plain(spend)} − ${plain(debt)} = ${plain(income - spend - debt)}` },
        { title: 'May stay open', text: `${plain(income)} × ${aim}% = ${plain(left)}` },
        { title: 'To be moved', text: `${plain(income - spend - debt)} − ${plain(left)} = ${fc(c, x)}` },
      ],
      explanation: 'Costs in the currency of the sales work year after year, without a contract at a bank. Their price is less freedom to choose the cheapest supplier.',
      answer: x,
      errors: keyed(rng, [
        err(income - spend - left, 'Left the loan out.', 'Payments on a loan in the same currency offset receipts as well.'),
        err(income - spend - debt, 'Closed the open sum completely.', `The board allows ${aim}% of the receipts.`),
        err(((income - spend - debt) * (100 - aim)) / 100, 'Took the share from the open sum.', 'The limit is a share of the receipts.'),
        err(income - left, 'Forgot what is offset already.', 'Inputs and loan cover a part.'),
        err(left, 'Named the sum that may stay open.', 'The question asks for what has to be moved.'),
      ], 3),
    };
  }, 200),
  check(q) {
    const [income, spend, debt] = [grab(q, /abroad for \D*([\d,]*\d) a year/), grab(q, /spends \D*([\d,]*\d) a year/), grab(q, /from there and \D*([\d,]*\d) a year/)];
    return income * (1 - (percents(q)[0] as number) / 100) - spend - debt;
  },
});

export const tradeTemplates: Template[] = [real, slope, newProfit, changeOfProfit, policy, rivals, present, holdPrice, shift].map((t) => twoMarks(t as Template));
