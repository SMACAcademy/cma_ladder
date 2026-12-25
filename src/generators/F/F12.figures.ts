/**
 * F12 figure templates: Altman's score in its three versions, the indices and the score of Beneish, and Piotroski's
 * points. Weights that a learner need not know by heart are printed. Each `check` works again from the print.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { ALTMAN, BENEISH, altmanScore, altmanZone, beneishScore, beneishWarns, piotroski, type AltmanVersion, type Zone } from '@/engine/finance/statements';
import type { McqQuestion } from '@/content/types';
import type { OptionFormat, Head } from './F10.shared';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, pickCompany, rupees, sum, twoMarks, val } from './F10.shared';

const SCORE: OptionFormat = { dp: 2, text: (n) => toDecimals(Math.round(n * 100 + 1e-7) / 100, 2), roundingNote: 'Scores and indices are rounded to two decimal places.' };
const TWO = SCORE.roundingNote;
const s2 = (n: number) => SCORE.text(Math.abs(n)).replace(/^/, n < 0 ? '−' : '');
const LAKH = 100_000;
/** Far enough from a rounding edge for every option to be sure. */
const clear = (x: number) => Math.abs((x * 100) % 1) < 0.45 || Math.abs((x * 100) % 1) > 0.55;

const LISTED = 'Use Altman’s original model for listed manufacturers, with a weight of 1.0 for the sales ratio.';
const PRIVATE = 'Weights for a manufacturer whose shares are **not listed**: 0.717, 0.847, 3.107, 0.420 and 0.998, in the usual order of the ratios.';
const GENERAL = 'Weights for a firm that is **not a manufacturer**: 6.56, 3.26, 6.72 and 1.05, in the usual order of the ratios.';

const ROWS = {
  x1: 'Working capital ÷ total assets',
  x2: 'Retained earnings ÷ total assets',
  x3: 'Profit before interest and tax ÷ total assets',
  x4: 'Market value of equity ÷ total liabilities',
  x5: 'Sales ÷ total assets',
} as const;

// ---------------------------------------------------------------- c2: Altman's original score

const zFromRatios = figureTemplate({
  id: 'F12.z-from-five-ratios',
  conceptId: 'c2',
  difficulty: 'easy',
  format: SCORE,
  build(rng) {
    const x = { x1: rng.int(5, 30) / 100, x2: rng.int(8, 35) / 100, x3: rng.int(6, 22) / 100, x4: rng.int(8, 30) / 20, x5: rng.int(16, 36) / 20 };
    const z = altmanScore('public', x);
    if (!clear(z)) return null;
    return {
      text: `Work out the Z-score of ${pickCompany(rng)}, a listed maker of tools.`,
      tables: [table(['Ratio', 'Value'], (Object.keys(ROWS) as (keyof typeof ROWS)[]).map((k) => [ROWS[k], toDecimals(x[k], 2)]))],
      conventions: [LISTED],
      hints: ['The weights are 1.2, 1.4, 3.3, 0.6 and 1.0. Which ratio gets the 3.3?'],
      working: [{ title: 'Z-score', text: `1.2 × ${toDecimals(x.x1, 2)} + 1.4 × ${toDecimals(x.x2, 2)} + 3.3 × ${toDecimals(x.x3, 2)} + 0.6 × ${toDecimals(x.x4, 2)} + 1.0 × ${toDecimals(x.x5, 2)} = ${s2(z)}` }],
      explanation: 'The profit ratio carries the largest weight, as earning power tells most about survival.',
      answer: z,
      errors: [
        err(1.2 * x.x1 + 3.3 * x.x2 + 1.4 * x.x3 + 0.6 * x.x4 + x.x5, 'Exchanged the weights of retained earnings and profit.', 'Retained earnings have 1.4, and profit before interest and tax has 3.3.', true),
        err(z - x.x5, 'Left out the sales ratio.', 'The original model has five ratios.'),
        err(1.2 * x.x1 + 1.4 * x.x2 + 3.3 * x.x3 + x.x4 + 0.6 * x.x5, 'Exchanged the last two weights.', 'The market value ratio has 0.6, and the sales ratio has 1.0.'),
        err(z + 0.4 * x.x4, 'Took the market value ratio without its weight.', 'Its weight is 0.6.'),
        err(sum(Object.values(x)), 'Added the ratios without any weights.', 'Each ratio has a weight of its own.'),
      ],
    };
  },
  check: (q) => (12 * val(q, ROWS.x1) + 14 * val(q, ROWS.x2) + 33 * val(q, ROWS.x3) + 6 * val(q, ROWS.x4) + 10 * val(q, ROWS.x5)) / 10,
});

const B = { ta: 'Total assets', wc: 'Working capital', re: 'Retained earnings', pbit: 'Profit before interest and tax', mv: 'Market value of equity', bv: 'Book value of equity', tl: 'Total liabilities', sales: 'Sales' } as const;

const zFromBalances = figureTemplate({
  id: 'F12.z-from-the-accounts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SCORE,
  build(rng) {
    const ta = 10 * LAKH * rng.pick([2, 4, 5, 8, 10]);
    const share = (a: number, b: number) => (ta * rng.int(a, b)) / 100;
    const [wc, re, pbit, tl, sales] = [share(8, 25), share(10, 30), share(6, 20), share(35, 60), share(80, 180)];
    const bv = ta - tl;
    const mv = (tl * rng.int(12, 40)) / 20;
    const z = altmanScore('public', { x1: wc / ta, x2: re / ta, x3: pbit / ta, x4: mv / tl, x5: sales / ta });
    if (re >= bv || Math.abs(mv - bv) / tl < 0.2 || !clear(z)) return null;
    const rest = z - (0.6 * mv) / tl;
    return {
      text: `Work out the Z-score of ${pickCompany(rng)}, a listed maker of pumps, from these figures.`,
      tables: [money([[B.ta, ta], [B.wc, wc], [B.re, re], [B.pbit, pbit], [B.mv, mv], [B.bv, bv], [B.tl, tl], [B.sales, sales]], ['Figure', 'Amount'])],
      conventions: [LISTED],
      hints: ['Four ratios stand on total assets. On what does the ratio of equity stand?', 'The weights are 1.2, 1.4, 3.3, 0.6 and 1.0.'],
      working: [
        { title: 'Ratios', text: `${toDecimals(wc / ta, 2)}, ${toDecimals(re / ta, 2)}, ${toDecimals(pbit / ta, 2)}, ${toDecimals(mv / tl, 2)} and ${toDecimals(sales / ta, 2)}` },
        { title: 'Z-score', text: `1.2 × ${toDecimals(wc / ta, 2)} + 1.4 × ${toDecimals(re / ta, 2)} + 3.3 × ${toDecimals(pbit / ta, 2)} + 0.6 × ${toDecimals(mv / tl, 2)} + ${toDecimals(sales / ta, 2)} = ${s2(z)}` },
      ],
      explanation: 'For a listed company the market value of equity is set against total liabilities. The book value is used in the later versions.',
      answer: z,
      errors: [
        err(rest + (0.6 * bv) / tl, 'Used the book value of equity.', 'The original model uses the market value, as the company is listed.', true),
        err(rest + (0.6 * mv) / ta, 'Divided the market value by total assets.', 'This ratio stands on total liabilities.'),
        err(rest + mv / tl, 'Took the market value ratio without its weight.', 'Its weight is 0.6.'),
        err(z - (1.4 * re) / ta, 'Left out the retained earnings.', 'The original model has five ratios.'),
        err(z + (1.9 * (re - pbit)) / ta, 'Exchanged the weights of retained earnings and profit.', 'Retained earnings have 1.4, and profit before interest and tax has 3.3.'),
      ],
    };
  },
  check: (q) => {
    const v = (k: keyof typeof B) => val(q, B[k]);
    return (1.2 * v('wc') + 1.4 * v('re') + 3.3 * v('pbit') + v('sales')) / v('ta') + (0.6 * v('mv')) / v('tl');
  },
});

// ---------------------------------------------------------------- c3: the later versions

const zPrivate = figureTemplate({
  id: 'F12.z-of-an-unlisted-manufacturer',
  conceptId: 'c3',
  difficulty: 'medium',
  format: SCORE,
  build(rng) {
    const [x1, x2, x3, tlShare, x5] = [rng.int(8, 25), rng.int(8, 28), rng.int(6, 18), rng.int(40, 62), rng.int(90, 170)];
    const bvShare = 100 - tlShare;
    const x = { x1: x1 / 100, x2: x2 / 100, x3: x3 / 100, x4: bvShare / tlShare, x5: x5 / 100 };
    const z = altmanScore('private', x);
    if (x2 >= bvShare || !clear(z)) return null;
    const unit = LAKH * rng.pick([1, 2, 3]) / 10;
    const rest = z - 0.42 * x.x4;
    return {
      text: `${pickCompany(rng)} makes furniture. Its shares are not listed on any exchange. Work out its Z-score.`,
      tables: [money([[B.ta, 100 * unit], [B.wc, x1 * unit], [B.re, x2 * unit], [B.pbit, x3 * unit], [B.bv, bvShare * unit], [B.tl, tlShare * unit], [B.sales, x5 * unit]], ['Figure', 'Amount'])],
      conventions: [PRIVATE],
      hints: ['There is no market price here. Which value of equity takes its place?'],
      working: [
        { title: 'Ratios', text: `${toDecimals(x.x1, 2)}, ${toDecimals(x.x2, 2)}, ${toDecimals(x.x3, 2)}, ${bvShare} ÷ ${tlShare} = ${toDecimals(x.x4, 4)}, and ${toDecimals(x.x5, 2)}` },
        { title: 'Z-score', text: `0.717 × ${toDecimals(x.x1, 2)} + 0.847 × ${toDecimals(x.x2, 2)} + 3.107 × ${toDecimals(x.x3, 2)} + 0.420 × ${toDecimals(x.x4, 4)} + 0.998 × ${toDecimals(x.x5, 2)} = ${s2(z)}` },
      ],
      explanation: 'This version uses the book value of equity. All its weights differ from those of the original model.',
      answer: z,
      errors: [
        err(altmanScore('public', x), 'Used the weights of the original model.', 'Those are for listed manufacturers. The weights for this firm are given.', true),
        err(rest + (0.42 * bvShare) / 100, 'Divided the equity by total assets.', 'It stands on total liabilities.'),
        err(z - 0.998 * x.x5, 'Left out the sales ratio.', 'Only the version for firms that are not manufacturers leaves it out.'),
        err(rest + x.x4, 'Took the equity ratio without its weight.', 'Its weight is 0.420.'),
        err(rest + 0.42 / x.x4, 'Turned the equity ratio upside down.', 'Equity goes above the line.'),
        err(z - 0.847 * x.x2, 'Left out the retained earnings.', 'This version has five ratios as well.'),
      ],
    };
  },
  check: (q) => {
    const v = (k: keyof typeof B) => val(q, B[k]);
    return (0.717 * v('wc') + 0.847 * v('re') + 3.107 * v('pbit') + 0.998 * v('sales')) / v('ta') + (0.42 * v('bv')) / v('tl');
  },
});

const zGeneral = figureTemplate({
  id: 'F12.z-of-a-service-firm',
  conceptId: 'c3',
  difficulty: 'complex',
  format: SCORE,
  build(rng) {
    const [x1, x2, x3, tlShare, x5] = [rng.int(4, 18), rng.int(5, 25), rng.int(4, 16), rng.int(42, 66), rng.int(90, 190)];
    const bvShare = 100 - tlShare;
    const x = { x1: x1 / 100, x2: x2 / 100, x3: x3 / 100, x4: bvShare / tlShare, x5: x5 / 100 };
    const z = altmanScore('general', x);
    if (x2 >= bvShare || !clear(z)) return null;
    const unit = LAKH * rng.pick([1, 2, 3]) / 10;
    return {
      text: `${pickCompany(rng)} runs a chain of clinics and makes no goods. Work out its Z-score.`,
      tables: [money([[B.ta, 100 * unit], [B.wc, x1 * unit], [B.re, x2 * unit], [B.pbit, x3 * unit], [B.bv, bvShare * unit], [B.tl, tlShare * unit], [B.sales, x5 * unit]], ['Figure', 'Amount'])],
      conventions: [GENERAL],
      hints: ['There are four weights and five possible ratios. Which ratio is left out?'],
      working: [
        { title: 'Ratios', text: `${toDecimals(x.x1, 2)}, ${toDecimals(x.x2, 2)}, ${toDecimals(x.x3, 2)}, and ${bvShare} ÷ ${tlShare} = ${toDecimals(x.x4, 4)}` },
        { title: 'Z-score', text: `6.56 × ${toDecimals(x.x1, 2)} + 3.26 × ${toDecimals(x.x2, 2)} + 6.72 × ${toDecimals(x.x3, 2)} + 1.05 × ${toDecimals(x.x4, 4)} = ${s2(z)}` },
      ],
      explanation: 'Sales ÷ total assets differs widely from trade to trade, so this version does without it.',
      answer: z,
      errors: [
        err(z + x.x5, 'Added the sales ratio.', 'This version has four ratios, and sales are not among them.', true),
        err(altmanScore('public', x), 'Used the original model.', 'That was made for listed manufacturers.'),
        err(z - 1.05 * x.x4 + (1.05 * bvShare) / 100, 'Divided the equity by total assets.', 'It stands on total liabilities.'),
        err(z - 1.05 * x.x4 + 1.05 / x.x4, 'Turned the equity ratio upside down.', 'Equity goes above the line.'),
        err(z - 6.56 * x.x1 - 3.26 * x.x2 + 3.26 * x.x1 + 6.56 * x.x2, 'Exchanged the first two weights.', 'Working capital has 6.56, and retained earnings have 3.26.'),
      ],
    };
  },
  check: (q) => {
    const v = (k: keyof typeof B) => val(q, B[k]);
    return (6.56 * v('wc') + 3.26 * v('re') + 6.72 * v('pbit')) / v('ta') + (1.05 * v('bv')) / v('tl');
  },
});

// ---------------------------------------------------------------- c4: zones

const ZONES: Record<Zone, string> = { safe: 'Safe zone', grey: 'Grey zone', distress: 'Distress zone' };
const FIRMS: readonly (readonly [string, AltmanVersion])[] = [
  ['makes tyres, and its shares are listed', 'public'], ['makes cables, and its shares are listed', 'public'],
  ['makes toys, and its shares are not listed', 'private'], ['makes shoes, and its shares are not listed', 'private'],
  ['runs hotels', 'general'], ['sells groceries in its own shops', 'general'], ['carries goods by road', 'general'],
];
const USED: Record<AltmanVersion, string> = { public: 'for listed manufacturers', private: 'for manufacturers that are not listed', general: 'for firms that are not manufacturers' };
const LIMITS = (v: AltmanVersion) => `below ${toDecimals(ALTMAN[v].distress, 2)} is distress, above ${toDecimals(ALTMAN[v].safe, 2)} is safe`;

const zoneOf = computedTextTemplate({
  id: 'F12.zone-of-a-score',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const [does, version] = rng.pick(FIRMS);
    const z = rng.int(90, 340) / 100;
    const zone = altmanZone(version, z);
    const other = (['public', 'private', 'general'] as const).find((v) => altmanZone(v, z) !== zone);
    if (other === undefined || (['public', 'private', 'general'] as const).some((v) => Math.min(Math.abs(z - ALTMAN[v].safe), Math.abs(z - ALTMAN[v].distress)) < 0.03)) return null;
    const near = altmanZone(other, z);
    const rest = (['safe', 'grey', 'distress'] as const).filter((x) => x !== zone && x !== near);
    return {
      text: `${pickCompany(rng)} ${does}. The version of Altman’s model that fits it gives a score of ${toDecimals(z, 2)}. In which zone does the company lie?`,
      hints: ['Which of the three versions fits this company? Each has its own limits.'],
      working: [{ title: 'Version', text: `The one ${USED[version]}: ${LIMITS(version)}.` }, { title: 'Zone', text: `${toDecimals(z, 2)} lies in the ${ZONES[zone].toLowerCase()}.` }],
      explanation: 'The same score can mean different things in different versions, so name the version before you name the zone.',
      correct: ZONES[zone],
      errors: [
        err(ZONES[near], `Used the limits ${USED[other]}.`, `For this company, ${LIMITS(version)}.`, true),
        ...rest.map((x) => err(ZONES[x], 'Read the limits wrongly.', `For this company, ${LIMITS(version)}.`)),
        err('No zone, as the model does not fit such a company', 'Took the company for a bank.', 'There is a version for it. Only banks and other financial firms are left out.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const z = Number(/score of ([\d.]+)\./.exec(t)?.[1]);
    const [low, high] = /not listed/.test(t) ? [1.23, 2.9] : /listed/.test(t) ? [1.81, 2.99] : [1.1, 2.6];
    return z > high ? 'Safe zone' : z < low ? 'Distress zone' : 'Grey zone';
  },
});

const fallInMarketValue = figureTemplate({
  id: 'F12.market-value-at-the-distress-limit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const tl = 30 * LAKH * rng.int(1, 8);
    // Z falls from here to 1.81; the gap is a multiple of 0.03, so the sums come out in whole rupees.
    const gap = 0.03 * rng.int(8, 30);
    const x4 = gap / 0.6 + 0.05 * rng.int(4, 40);
    const mv = Math.round(tl * x4);
    const z = Math.round((1.81 + gap) * 100) / 100;
    const fall = Math.round((gap / 0.6) * tl);
    const left = mv - fall;
    return {
      text: `The Z-score of ${pickCompany(rng)}, a listed manufacturer, is ${toDecimals(z, 2)}. The market value of its equity is ${rupees(mv)}, and its total liabilities are ${rupees(tl)}. If nothing else changes, to what market value can its equity fall before the score reaches the limit of the distress zone?`,
      conventions: [LISTED, 'The limit of the distress zone is 1.81.'],
      hints: ['By how much may the score fall? Which single term makes it fall?'],
      working: [
        { title: 'Fall in the score', text: `${toDecimals(z, 2)} − 1.81 = ${toDecimals(gap, 2)}` },
        { title: 'Fall in the ratio', text: `${toDecimals(gap, 2)} ÷ 0.6 = ${toDecimals(gap / 0.6, 2)}` },
        { title: 'Fall in market value', text: `${toDecimals(gap / 0.6, 2)} × ${rupees(tl)} = ${rupees(fall)}` },
        { title: 'Market value at the limit', text: `${rupees(mv)} − ${rupees(fall)} = ${rupees(left)}` },
      ],
      explanation: 'The share price alone can move a company into another zone, though nothing has changed in its accounts.',
      answer: left,
      errors: [
        err(fall, 'Gave the fall and not the value that is left.', 'Take the fall off the present market value.', true),
        err(0.6 * left, 'Multiplied the result by the weight.', 'The weight has already done its work when the fall in the score was turned into a fall in the ratio.'),
        err(mv - gap * tl, 'Left out the weight of 0.6.', 'The score falls by only 0.6 for each full point of the ratio.'),
        err(mv - gap * 0.6 * tl, 'Multiplied by the weight.', 'Going from the score back to the ratio, divide by 0.6.'),
        err((mv * 1.81) / z, 'Took the score to move in step with the market value.', 'Only one of the five terms holds the market value.'),
        err(mv - (gap / 0.6) * mv, 'Applied the fall in the ratio to the market value.', 'The ratio stands on total liabilities.'),
      ],
    };
  },
  check: (q) => {
    const [mv = NaN, tl = NaN] = amounts(q);
    const z = Number(/manufacturer, is ([\d.]+)\./.exec(q.prompt.text)?.[1]);
    return Math.round((mv / tl - (z - 1.81) / 0.6) * tl);
  },
});

const profitForSafety = figureTemplate({
  id: 'F12.profit-needed-for-the-safe-zone',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const ta = 10 * LAKH * rng.int(4, 40);
    const now = rng.int(4, 12);
    const steps = rng.int(2, 9);
    const z = Math.round((2.99 - 0.033 * steps) * 1000) / 1000;
    const [profit, more] = [(ta * now) / 100, (ta * steps) / 100];
    if (steps === now) return null;
    return {
      text: `${pickCompany(rng)}, a listed manufacturer, has total assets of ${rupees(ta)} and a profit before interest and tax of ${rupees(profit)}. Its Z-score is ${toDecimals(z, 3)}. What profit before interest and tax would bring the score to 2.99, if nothing else changed?`,
      conventions: [LISTED],
      hints: ['How much does the score rise if the profit ratio rises by 0.01?'],
      working: [
        { title: 'Rise needed in the score', text: `2.99 − ${toDecimals(z, 3)} = ${toDecimals(2.99 - z, 3)}` },
        { title: 'Rise in the ratio', text: `${toDecimals(2.99 - z, 3)} ÷ 3.3 = ${toDecimals(steps / 100, 2)}` },
        { title: 'Profit needed', text: `${rupees(profit)} + ${toDecimals(steps / 100, 2)} × ${rupees(ta)} = ${rupees(profit + more)}` },
      ],
      explanation: 'In practice more would change with it: some of the profit would be retained, and working capital would grow.',
      answer: profit + more,
      errors: [
        err(more, 'Gave the extra profit only.', 'The question asks for the whole profit.', true),
        err((profit * 2.99) / z, 'Took the score to move in step with the profit.', 'Only one of the five terms holds the profit.'),
        err(profit + (2.99 - z) * ta, 'Left out the weight of 3.3.', 'Divide the rise in the score by the weight.'),
        err(profit + ((2.99 - z) / 1.4) * ta, 'Used the weight of retained earnings.', 'Profit before interest and tax has a weight of 3.3.'),
        err(profit - more, 'Took the extra profit off.', 'The score has to rise.'),
      ],
    };
  },
  check: (q) => {
    const [ta = NaN, profit = NaN] = amounts(q);
    const z = Number(/Z-score is ([\d.]+)\. /.exec(q.prompt.text)?.[1]);
    return Math.round(((3.3 * profit) / ta + 2.99 - z) * (ta / 3.3));
  },
});

// ---------------------------------------------------------------- c5: the indices of Beneish

const years = (rows: readonly (readonly [string, number, number])[]) => table(['Item', 'Last year', 'This year'], rows.map(([l, a, b]) => [l, rupees(a), rupees(b)]));

const debtorsIndex = figureTemplate({
  id: 'F12.days-sales-in-receivables-index',
  conceptId: 'c5',
  difficulty: 'medium',
  format: SCORE,
  build(rng) {
    const [s0, d0] = [LAKH * rng.int(20, 60), 10_000 * rng.int(30, 80)];
    const [s1, d1] = [s0 + LAKH * rng.int(2, 18), d0 + 10_000 * rng.int(4, 50)];
    const x = d1 / s1 / (d0 / s0);
    if (!clear(x) || Math.abs(x - 1) < 0.04 || x > 1.9) return null;
    return {
      text: `Work out the index of days’ sales in receivables of ${pickCompany(rng)} for this year, as Beneish’s model uses it.`,
      tables: [years([['Net sales', s0, s1], ['Trade debtors at the year end', d0, d1]])],
      hints: ['First relate debtors to sales in each year.'],
      working: [
        { title: 'Debtors ÷ sales', text: `Last year ${toDecimals(d0 / s0, 4)}, this year ${toDecimals(d1 / s1, 4)}` },
        { title: 'Index', text: `${toDecimals(d1 / s1, 4)} ÷ ${toDecimals(d0 / s0, 4)} = ${s2(x)}` },
      ],
      explanation: x > 1 ? 'Above 1: debtors grew faster than sales. Some sales may have been booked too early.' : 'Below 1: debtors grew more slowly than sales, so this index gives no warning.',
      answer: x,
      errors: [
        err(1 / x, 'Turned the index upside down.', 'This year goes above the line, and last year below it.', true),
        err(d1 / d0, 'Compared the debtors only.', 'Debtors have to be related to the sales of each year.'),
        err(s1 / s0, 'Gave the index of sales growth.', 'That is another of the eight indices.'),
        err((d1 * s1) / (d0 * s0), 'Multiplied by the growth of sales.', 'More sales explain more debtors, so divide by it.'),
      ],
    };
  },
  check: (q) => (val(q, 'Trade debtors at the year end', 2) * val(q, 'Net sales', 1)) / (val(q, 'Net sales', 2) * val(q, 'Trade debtors at the year end', 1)),
});

const marginIndex = figureTemplate({
  id: 'F12.gross-margin-index',
  conceptId: 'c5',
  difficulty: 'medium',
  format: SCORE,
  build(rng) {
    const [s0, s1] = [LAKH * rng.int(20, 60), LAKH * rng.int(20, 70)];
    const m0 = rng.int(24, 42);
    const m1 = m0 + rng.pick([-8, -6, -5, -4, 3, 4, 5, 6]);
    const [c0, c1] = [(s0 * (100 - m0)) / 100, (s1 * (100 - m1)) / 100];
    const x = m0 / m1;
    if (!clear(x) || Math.abs(s1 / s0 - 1) < 0.05 || s1 < s0) return null;
    return {
      text: `Work out the gross margin index of ${pickCompany(rng)} for this year, as Beneish’s model uses it.`,
      tables: [years([['Net sales', s0, s1], ['Cost of goods sold', c0, c1]])],
      hints: ['In this index a figure above 1 has to stand for a worse margin.'],
      working: [
        { title: 'Gross margins', text: `Last year ${m0}% of sales, this year ${m1}%` },
        { title: 'Index', text: `${m0} ÷ ${m1} = ${s2(x)}` },
      ],
      explanation: `Here **last** year stands above the line. The index is ${x > 1 ? 'above 1, as the margin got worse. A company under such pressure has a reason to polish its profit' : 'below 1, as the margin got better'}.`,
      answer: x,
      errors: [
        err(1 / x, 'Put this year above the line.', 'In this index last year goes above the line, so that a figure above 1 is a warning.', true),
        err((s0 * m0) / (s1 * m1), 'Compared the gross profits in rupees.', 'The index compares margins, which are shares of sales.'),
        err((s1 * m1) / (s0 * m0), 'Gave the growth of the gross profit in rupees.', 'The index compares margins, with last year above the line.'),
        err((100 - m1) / (100 - m0), 'Compared the shares of the cost.', 'The index is built on the gross margin.'),
      ],
    };
  },
  check: (q) => {
    const m = (c: number) => 1 - val(q, 'Cost of goods sold', c) / val(q, 'Net sales', c);
    return m(1) / m(2);
  },
});

const accruals = figureTemplate({
  id: 'F12.accruals-to-total-assets',
  conceptId: 'c5',
  difficulty: 'easy',
  format: { ...SCORE, dp: 3, text: (n) => toDecimals(n, 3), roundingNote: 'The options are rounded to three decimal places.' },
  build(rng) {
    const ta = 10 * LAKH * rng.int(5, 30);
    const [p, c] = [rng.int(6, 16), rng.int(1, 9)];
    const [profit, cash] = [(ta * p) / 100, (ta * c) / 100];
    if (p - c < 2 || p === 2 * c) return null;
    const opening = ta - 10 * LAKH * rng.int(1, 3);
    return {
      text: `${pickCompany(rng)} earned ${rupees(profit)} from its continuing business and had net operating cash of ${rupees(cash)}. Total assets were ${rupees(opening)} at the start of the year and ${rupees(ta)} at the end. What is the ratio of total accruals to total assets in Beneish’s model?`,
      conventions: ['Total accruals are the profit from continuing business less net operating cash. Total assets at the **end** of the year are used.'],
      hints: ['How much of the profit has not come in as cash?'],
      working: [{ title: 'Accruals', text: `${rupees(profit)} − ${rupees(cash)} = ${rupees(profit - cash)}` }, { title: 'Ratio', text: `${rupees(profit - cash)} ÷ ${rupees(ta)} = ${toDecimals((p - c) / 100, 3)}` }],
      explanation: 'The larger this ratio, the more of the profit rests on book entries. It has the largest weight in the model.',
      answer: (p - c) / 100,
      errors: [
        err((p + c) / 100, 'Added the cash to the profit.', 'Accruals are the part of the profit that is not cash.', true),
        err((profit - cash) / opening, 'Used the opening total assets.', 'The question asks for the total at the end of the year.'),
        err(p / 100, 'Took the whole profit.', 'Take off the part that came in as cash.'),
        err(c / 100, 'Took the cash.', 'The cash is the part of the profit that needs no estimate.'),
        err((p - c) / p, 'Divided by the profit.', 'The ratio stands on total assets.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, cash = NaN, , ta = NaN] = amounts(q);
    return profit / ta - cash / ta;
  },
});

// ---------------------------------------------------------------- c6: the M-score and its cut-off

const M_ROWS = ['Index of days’ sales in receivables', 'Sales growth index', 'Total accruals ÷ total assets'] as const;
const verdict = (m: number) => `${s2(m)}: ${beneishWarns(m) ? 'above −1.78, so a warning' : 'below −1.78, so no warning'}`;

const mScore = computedTextTemplate({
  id: 'F12.m-score-and-warning',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [dsri, sgi, tata] = [rng.int(90, 160) / 100, rng.int(95, 150) / 100, rng.int(-6, 12) / 100];
    const flat = { gmi: 1, aqi: 1, depi: 1, sgai: 1, lvgi: 1 };
    const m = beneishScore({ dsri, sgi, tata, ...flat });
    const others = BENEISH.gmi + BENEISH.aqi + BENEISH.depi + BENEISH.sgai + BENEISH.lvgi;
    if (!clear(m) || Math.abs(m + 1.78) < 0.04 || m > -0.4 || tata === 0) return null;
    const wrongWay = `${s2(m)}: ${beneishWarns(m) ? 'above −1.78, so no warning' : 'below −1.78, so a warning'}`;
    return {
      text: `In Beneish’s model, five indices of ${pickCompany(rng)} are exactly 1. The other figures are given. What is the M-score, and what does it say?`,
      tables: [table(['Figure', 'Value', 'Weight'], [[M_ROWS[0], toDecimals(dsri, 2), '0.92'], [M_ROWS[1], toDecimals(sgi, 2), '0.892'], [M_ROWS[2], tata < 0 ? `−${toDecimals(-tata, 2)}` : toDecimals(tata, 2), '4.679']])],
      conventions: [`The constant is −4.84. The weights of the five other indices add up to ${toDecimals(others, 3)}.`, TWO],
      hints: ['Add the weighted figures to the constant. Then ask which side of −1.78 the score lies on.'],
      working: [
        { title: 'Weighted figures', text: `0.92 × ${toDecimals(dsri, 2)} + 0.892 × ${toDecimals(sgi, 2)} ${tata < 0 ? '−' : '+'} 4.679 × ${toDecimals(Math.abs(tata), 2)} + ${toDecimals(others, 3)} = ${s2(m + 4.84)}` },
        { title: 'M-score', text: `−4.84 + ${s2(m + 4.84)} = ${s2(m)}` },
        { title: 'Reading', text: `${s2(m)} is ${beneishWarns(m) ? 'greater' : 'smaller'} than −1.78.` },
      ],
      explanation: 'The nearer the score comes to nil and beyond, the stronger the warning. It is a reason to look closer, and never a proof.',
      correct: verdict(m),
      errors: [
        err(wrongWay, 'Read the cut-off the wrong way round.', 'A score that is greater than −1.78 is the warning. For example, −1.50 is greater than −1.78.', true),
        err(verdict(m - others), 'Left out the five indices that are 1.', 'An index of 1 still adds its weight.'),
        err(verdict(m - 2 * 4.679 * tata), 'Took the accruals with the wrong sign.', 'Their weight is positive, so positive accruals raise the score.'),
        err(verdict(m - 0.92 * dsri + 0.92 / dsri), 'Turned the index of receivables upside down.', 'Use the index as it is given.'),
      ],
    };
  },
  check: (q) => {
    const tata = val(q, M_ROWS[2]) * (/−/.test(String(q.prompt.tables?.[0]?.rows[2]?.[1])) ? -1 : 1);
    const others = Number(/add up to ([\d.]+)\./.exec(q.conventions.join(' '))?.[1]);
    const m = -4.84 + others + 0.92 * val(q, M_ROWS[0]) + 0.892 * val(q, M_ROWS[1]) + 4.679 * tata;
    return `${s2(m)}: ${m > -1.78 ? 'above −1.78, so a warning' : 'below −1.78, so no warning'}`;
  },
});

// ---------------------------------------------------------------- c7: Piotroski's points

const F = {
  roa: 'Net profit ÷ opening total assets', cfo: 'Operating cash ÷ opening total assets', leverage: 'Long-term debt ÷ average total assets', currentRatio: 'Current ratio',
  grossMargin: 'Gross profit ÷ sales', assetTurnover: 'Sales ÷ opening total assets',
} as const;
type Measure = keyof typeof F;
const shown = (k: Measure, x: number) => (k === 'currentRatio' || k === 'assetTurnover' ? toDecimals(x, 2) : `${x < 0 ? '−' : ''}${Math.abs(x)}%`);
const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`;
const read = (q: McqQuestion, k: Measure, c: number): number => {
  const cell = String(q.prompt.tables?.[0]?.rows.find((r) => r[0] === F[k])?.[c]);
  return Number(cell.replace('−', '-').replace('%', ''));
};

const fScore = (h: Pick<Head, 'id' | 'difficulty'>, all: boolean) =>
  computedTextTemplate({
    ...h,
    conceptId: 'c7',
    build(rng) {
      const pair = (a: number, b: number, div = 1): [number, number] => { const x = rng.int(a, b); return [x / div, (x + rng.pick([-4, -3, -2, 2, 3, 4])) / div]; };
      const [roa, cfo, lev, cr, gm, at] = [pair(4, 14), pair(4, 16), pair(15, 40), pair(120, 210, 100), pair(22, 40), pair(90, 170, 100)];
      if (rng.int(1, 4) === 1) roa[1] = -rng.int(2, 6);
      const issued = rng.bool();
      const y = (i: 0 | 1) => ({ roa: roa[i], cfo: cfo[i], leverage: lev[i], currentRatio: cr[i], grossMargin: gm[i], assetTurnover: at[i] });
      if (roa[1] === cfo[1] || roa[1] === 0) return null;
      const p = piotroski(y(1), y(0), issued);
      const use = all ? p : p.slice(0, 4);
      const n = use.filter(Boolean).length;
      const keys: Measure[] = all ? ['roa', 'cfo', 'leverage', 'currentRatio', 'grossMargin', 'assetTurnover'] : ['roa', 'cfo'];
      const turned = (i: number) => n + (use[i] ? -1 : 1);
      const wrong: [number, string, string][] = all
        ? [
            [turned(4), 'Read the debt ratio the wrong way round.', 'A **fall** in long-term debt earns the point.'],
            [turned(6), 'Read the issue of shares the wrong way round.', 'The point is earned if **no** new equity shares were issued.'],
            [turned(3), 'Compared cash and profit the wrong way round.', 'The point is earned if operating cash is larger than net profit.'],
            [n + (p[4] ? -1 : 1) + (p[6] ? -1 : 1), 'Read the debt ratio and the issue of shares the wrong way round.', 'Less debt earns a point, and so does a year without new shares.'],
            [n - (p[0] ? 1 : 0) - (p[1] ? 1 : 0), 'Left out the points for a profit and for positive cash.', 'Each of them earns a point even without a rise.'],
            [n + (p[2] ? 0 : 1) + (p[5] ? 0 : 1), 'Gave points for figures that fell.', 'The return and the current ratio must rise.'],
          ]
        : [
            [turned(3), 'Compared cash and profit the wrong way round.', 'The point is earned if operating cash is larger than net profit.'],
            [n - (p[0] ? 1 : 0) - (p[1] ? 1 : 0), 'Left out the points for a profit and for positive cash.', 'Each of them earns a point even without a rise.'],
            [turned(2), 'Compared the two years the wrong way round.', 'The return must be higher than last year.'],
            [n + (cfo[1] > cfo[0] ? 1 : 0), 'Gave a point for a rise in operating cash.', 'Cash earns a point for being positive, and one for being larger than profit. A rise earns none.'],
            [4, 'Gave every point of the group.', 'Test each of the four signs.'],
            [n - 1, 'Missed one point.', 'Test each of the four signs.'],
          ];
      const usable = wrong.filter(([v], i) => v !== n && v >= 0 && v <= 9 && wrong.findIndex(([w]) => w === v) === i);
      if (usable.length < 3) return null;
      const names = ['Net profit is positive', 'Operating cash is positive', 'Return is higher than last year', 'Operating cash is above net profit', 'Long-term debt ratio is lower', 'Current ratio is higher', 'No new equity shares', 'Gross margin is higher', 'Asset turnover is higher'];
      return {
        text: all
          ? `Work out the F-score of ${pickCompany(rng)} by Piotroski’s method. ${issued ? 'New equity shares were issued for cash during the year.' : 'No new equity shares were issued during the year.'}`
          : `How many of the four points for **profitability** does ${pickCompany(rng)} earn in Piotroski’s F-score?`,
        tables: [table(['Measure', 'Last year', 'This year'], keys.map((k) => [F[k], shown(k, y(0)[k]), shown(k, y(1)[k])]))],
        hints: [all ? 'There are four signs of profitability, three of funding and two of efficiency.' : 'Two signs ask for a positive figure, one for a rise, and one compares cash with profit.'],
        working: use.map((ok, i) => ({ title: names[i] as string, text: ok ? 'Yes: 1 point' : 'No: 0 points' })),
        explanation: `The points add up to ${n}. Each sign earns 1 or 0, however large or small the change.`,
        correct: points(n),
        errors: usable.map(([v, a, b], i) => (i === 0 ? err(points(v), a, b, true) : err(points(v), a, b))),
      };
    },
    check: (q) => {
      const year = (c: number) => Object.fromEntries((Object.keys(F) as Measure[]).map((k) => [k, read(q, k, c)])) as Record<Measure, number>;
      const [a, b] = [year(1), year(2)];
      const signs = [b.roa > 0, b.cfo > 0, b.roa > a.roa, b.cfo > b.roa];
      if (all) signs.push(b.leverage < a.leverage, b.currentRatio > a.currentRatio, /No new equity/.test(q.prompt.text), b.grossMargin > a.grossMargin, b.assetTurnover > a.assetTurnover);
      return points(signs.filter(Boolean).length);
    },
  });

const fProfitability = fScore({ id: 'F12.points-for-profitability', difficulty: 'medium' }, false);
const fWhole = fScore({ id: 'F12.f-score-of-a-company', difficulty: 'complex' }, true);

export const figureTemplates: Template[] = [
  zFromRatios, zFromBalances, zPrivate, zGeneral, zoneOf, fallInMarketValue, profitForSafety, debtorsIndex, marginIndex, accruals, mScore, fProfitability, fWhole,
].map((t) => twoMarks(t));
