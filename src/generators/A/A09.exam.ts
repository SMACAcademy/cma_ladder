/**
 * A09 multiple choice added for the Foundation paper: internal and external causes (c1), the other ways an asset
 * loses value (c6), and the longer problems on the diminishing balance, part-years and a sale (c2, c3, c4).
 */
import type { Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, answerText, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import { FY_END, MONTHS_IN_USE, PUT_TO_USE, TOPIC, assetScenario, endOf, err, firstOf, isVehicle, ledgerOf, monthIndexIn, profitOrLoss, readAmount, rupees, rupeesIn, slmRateConvention, wdvConvention, yearEnd, yearStart, years } from './A09.shared';

const meta = (id: string, conceptId: string, difficulty: Difficulty) => ({ id, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: difficulty === 'complex' ? 2 : 1 });
const percentIn = (texts: string[]) => Number(/at (\d+)%/.exec(texts.join(' '))?.[1] ?? NaN);

// ---------------------------------------------------------------- c1: internal or external cause

const INTERNAL: [text: string, why: string][] = [
  ['Wear from being used every day', 'Regular use wears the asset out from within.'],
  ['Parts weakened by careless handling', 'Poor handling damages the asset itself.'],
  ['Poor condition after months of lying idle', 'The condition of the asset itself has become worse.'],
  ['Strain from running for long hours', 'Heavier use wears the asset out sooner.'],
];
const EXTERNAL: [text: string, why: string][] = [
  ['A new model that does the same work faster', 'New technology arises outside the asset, which may still be in good order.'],
  ['The passing of time', 'Time runs whether or not the asset is used.'],
  ['A fire in the building', 'An accident comes from outside and not from the working of the asset.'],
  ['A change in what customers want', 'The asset works as before; it is the demand for its work that has fallen.'],
];

export const mcqInternalExternalTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-internal-or-external', 'c1', 'easy'),
  generate(rng) {
    const s = assetScenario(rng);
    const external = rng.bool();
    const [own, others] = external ? [EXTERNAL, INTERNAL] : [INTERNAL, EXTERNAL];
    const [text, why] = rng.pick(own);
    const wrong = rng.shuffle(others).slice(0, 3);
    return textMcq(rng, {
      prompt: rich(`${s.owner} lists the reasons why its ${s.asset.the} is losing value. Which one is an ${external ? 'external' : 'internal'} cause?`),
      conventions: ['An internal cause lies in the asset itself or in how it is used. An external cause comes from outside it.'],
      hints: ['Would the asset lose this value even if it were in perfect order?'],
      working: [{ title: 'Test', text: why }],
      explanation: `${why} That makes it an ${external ? 'external' : 'internal'} cause.`,
      correct: text,
      errors: wrong.map(([t, because], i) => err(t, `Took an ${external ? 'internal' : 'external'} cause for an ${external ? 'external' : 'internal'} one.`, because, i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const want = /is an external cause/.test(q.prompt.text) ? EXTERNAL : INTERNAL;
    return q.options.filter((o) => want.some(([t]) => t === o.text)).length === 1 && want.some(([t]) => t === answerText(q));
  },
};

// ---------------------------------------------------------------- c6: which kind of loss

type Loss = 'Depreciation' | 'Amortisation' | 'Depletion' | 'Obsolescence';
const LOSS_WHY: Record<Loss, string> = {
  Depreciation: 'Depreciation is the yearly share of the cost of a tangible asset that wears out or grows old in use.',
  Amortisation: 'Amortisation writes off an intangible asset, which has no physical form, over the years it is useful.',
  Depletion: 'Depletion is the fall in value of a natural resource as it is taken out and used up.',
  Obsolescence: 'Obsolescence is the loss of value when something newer or a change in taste makes an asset out of date.',
};
const LOSS_CASES: [Loss, string][] = [
  ['Amortisation', 'writes off the cost of a patent over the ten years for which it can use the design'],
  ['Amortisation', 'spreads the cost of a copyright over the years in which the book is expected to sell'],
  ['Amortisation', 'charges part of the cost of a software licence to each year of the licence'],
  ['Depletion', 'reduces the book value of a stone quarry by the share of the stone taken out this year'],
  ['Depletion', 'writes down a coal mine as the coal is dug out'],
  ['Depletion', 'reduces the value of a stand of timber as the trees are felled'],
  ['Obsolescence', 'finds that its colour printer, still in good order, is worth little because a better model has come out'],
  ['Obsolescence', 'has moulds for a toy that nobody asks for since the fashion changed'],
  ['Depreciation', 'charges each year with a share of the cost of a delivery van that wears out with use'],
  ['Depreciation', 'spreads the cost of its office furniture over the years it will last'],
];
const FIRMS = ['Aravalli Traders', 'Sahyadri Works', 'Konkan Industries', 'Deccan Products', 'Malwa Enterprises', 'Coromandel Stores'];

export const mcqKindOfLossTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-kind-of-loss', 'c6', 'medium'),
  generate(rng) {
    const [loss, text] = rng.pick(LOSS_CASES);
    const others = rng.shuffle((Object.keys(LOSS_WHY) as Loss[]).filter((k) => k !== loss));
    return textMcq(rng, {
      prompt: rich(`${rng.pick(FIRMS)} ${text}. What is this loss of value called?`),
      conventions: [],
      hints: ['Is the asset tangible, intangible or a natural resource? Or has it simply gone out of date?'],
      working: [{ title: 'The right name', text: LOSS_WHY[loss] }],
      explanation: LOSS_WHY[loss],
      correct: loss,
      errors: others.map((k, i) => err<string>(k, `Mixed up ${loss.toLowerCase()} with ${k.toLowerCase()}.`, LOSS_WHY[k], i === 0 ? true : undefined)),
    });
  },
  verify: (q) => LOSS_CASES.some(([loss, text]) => q.prompt.text.includes(text) && answerText(q) === loss),
};

// ---------------------------------------------------------------- c4: result of a sale

export const mcqSaleResultTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-sale-result', 'c4', 'medium'),
  generate: withRetries((rng) => {
    const s = assetScenario(rng);
    const rate = rng.pick([10, 15, 20]);
    const n = rng.int(2, 4);
    const cost = rng.step(100000, 900000, 20000);
    const yearly = (cost * rate) / 100;
    const book = cost - n * yearly;
    const result = rng.pick([-1, 1]) * rng.step(4000, Math.min(60000, book * 0.3), 1000);
    const price = book + result;
    if (price >= cost * 0.85 || result === 0) return null;
    return textMcq(rng, {
      prompt: rich(`${s.owner} bought a ${s.asset.the} for ${rupees(cost)} on ${yearStart(s.startYear)} and sold it for ${rupees(price)} on ${yearEnd(s.startYear + n - 1)}. What was the result of the sale?`.replace(/bought a (?=[aeiou]|X-)/, 'bought an ')),
      conventions: [slmRateConvention(rate), PUT_TO_USE, 'A full year of depreciation is charged in every year, including the year of sale.', FY_END],
      hints: ['How many years’ depreciation had been charged by the date of sale?', 'Compare the sale price with the book value, not with the cost.'],
      working: [
        { title: 'Depreciation to date', text: `${rupees(cost)} × ${rate}% × ${n} = ${rupees(n * yearly)}` },
        { title: 'Book value', text: `${rupees(cost)} - ${rupees(n * yearly)} = ${rupees(book)}` },
        { title: 'Result', text: `${rupees(price)} against ${rupees(book)}: ${profitOrLoss(result).toLowerCase()}` },
      ],
      explanation: `After ${years(n)} the book value was ${rupees(book)}. The sale price of ${rupees(price)} is ${result > 0 ? 'more' : 'less'} than that.`,
      correct: profitOrLoss(result),
      errors: [
        err(profitOrLoss(-result), 'Took a profit for a loss, or a loss for a profit.', 'A price above book value gives a profit and a price below it gives a loss.', true),
        err(profitOrLoss(price - (book + yearly)), 'Left out the depreciation of the year of sale.', 'The charge for that year was made before the sale.'),
        err(profitOrLoss(price - cost), 'Compared the sale price with the original cost.', 'Part of the cost has already been written off, so the comparison is with the book value.'),
      ],
    });
  }),
  verify(q) {
    const [cost = NaN, price = NaN] = rupeesIn(q.prompt.text);
    const [from = NaN, to = NaN] = (q.prompt.text.match(/\d{4}/g) ?? []).map(Number);
    const left = cost * (1 - (percentIn(q.conventions) / 100) * (to - from));
    return answerText(q) === profitOrLoss(Math.round(price - left));
  },
};

export const mcqSaleWithProvisionTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-sale-with-provision', 'c4', 'complex'),
  generate: withRetries((rng) => {
    const s = assetScenario(rng);
    const rate = rng.pick([10, 20]);
    const m = rng.pick([3, 6, 9]);
    const n = rng.int(2, 4);
    const cost = rng.step(120000, 960000, 24000);
    const yearly = (cost * rate) / 100;
    if (n * rate + rate > 85) return null;
    const opening = n * yearly;
    const part = (yearly * m) / 12;
    const book = cost - opening - part;
    const result = rng.pick([-1, 1]) * rng.step(4000, Math.min(60000, book * 0.3), 1000);
    const price = book + result;
    if (price >= cost * 0.85 || Math.abs(result) === yearly - part) return null;
    return textMcq(rng, {
      prompt: rich(`${s.owner} sold a machine on ${endOf(s.startYear, m - 1)}. The balances for it on ${yearStart(s.startYear)} and the sale price are given below. What was the result of the sale?`, [
        table(['Machinery A/c (at cost)', 'Provision for Depreciation A/c', 'Sale price'], [[rupees(cost), rupees(opening), rupees(price)]]),
      ]),
      conventions: [slmRateConvention(rate), MONTHS_IN_USE, FY_END],
      hints: ['Charge the depreciation for the months from 1 April to the date of sale first.', 'Then take the whole provision for this machine off its cost.'],
      working: [
        { title: `Depreciation for ${m} months`, text: `${rupees(cost)} × ${rate}% × ${m}/12 = ${rupees(part)}` },
        { title: 'Provision on the date of sale', text: `${rupees(opening)} + ${rupees(part)} = ${rupees(opening + part)}` },
        { title: 'Book value', text: `${rupees(cost)} - ${rupees(opening + part)} = ${rupees(book)}` },
        { title: 'Result', text: `${rupees(price)} against ${rupees(book)}: ${profitOrLoss(result).toLowerCase()}` },
      ],
      explanation: `The provision grows to ${rupees(opening + part)} by the date of sale, which leaves a book value of ${rupees(book)}. Compared with the price of ${rupees(price)}, that is a ${profitOrLoss(result).toLowerCase()}.`,
      correct: profitOrLoss(result),
      errors: [
        err(profitOrLoss(result - part), 'Left out the depreciation for the year of sale.', `The machine was in use for ${m} months of that year, so those months are charged before the sale.`, true),
        err(profitOrLoss(result + yearly - part), 'Charged a full year in the year of sale.', `Only the ${m} months up to the sale are charged.`),
        err(profitOrLoss(-result), 'Took a profit for a loss, or a loss for a profit.', 'A price above book value gives a profit and a price below it gives a loss.'),
        err(profitOrLoss(price - cost), 'Compared the sale price with the cost.', 'The provision for this machine is taken off its cost first.'),
      ],
    });
  }),
  verify(q) {
    const [cost = NaN, provision = NaN, price = NaN] = (q.prompt.tables?.[0]?.rows[0] ?? []).map(readAmount);
    const used = monthIndexIn(q.prompt.text.split('The balances')[0] ?? '') + 1;
    const charge = Math.round((cost * percentIn(q.conventions) * used) / 1200);
    return used > 0 && answerText(q) === profitOrLoss(price + provision + charge - cost);
  },
};

// ---------------------------------------------------------------- c3: a part-year, then a full year

export const mcqBookValueAfterPartYearTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-book-value-after-part-year', 'c3', 'complex'),
  generate: withRetries((rng) => {
    const s = assetScenario(rng);
    const rate = rng.pick([10, 20]);
    const i = rng.pick([3, 6, 9]);
    const m = 12 - i;
    const price = rng.step(100000, 800000, 20000);
    const extra = rng.step(10000, 40000, 2000);
    const cost = price + extra;
    const c1 = (cost * rate * m) / 1200;
    const c2 = ((cost - c1) * rate) / 100;
    const answer = cost - c1 - c2;
    if (![c1, c2].every(Number.isInteger)) return null;
    const cut = (base: number, first: number, second: number) => base * (1 - (rate * first) / 1200) * (1 - (rate * second) / 1200);
    const charge = isVehicle(s.asset) ? ledgerOf(s.asset).charge : 'installation charges';
    const start = firstOf(s.startYear, i);
    return numericMcq(rng, {
      prompt: rich(`${s.owner} bought ${/^[aeiou]|^X-/.test(s.asset.the) ? 'an' : 'a'} ${s.asset.the} on ${start} for ${rupees(price)} and paid ${charge} of ${rupees(extra)} the same day. What was its book value on ${yearEnd(s.startYear + 1)}?`),
      conventions: [wdvConvention(rate), PUT_TO_USE, MONTHS_IN_USE, FY_END],
      hints: ['The charges paid to get the asset ready are part of its cost.', `The first year has only ${m} months. The second is a full year on the reduced value.`],
      working: [
        { title: 'Cost', text: `${rupees(price)} + ${rupees(extra)} = ${rupees(cost)}` },
        { title: 'First year', text: `${rupees(cost)} × ${rate}% × ${m}/12 = ${rupees(c1)}, leaving ${rupees(cost - c1)}` },
        { title: 'Second year', text: `${rupees(cost - c1)} × ${rate}% = ${rupees(c2)}, leaving ${rupees(answer)}` },
      ],
      explanation: `The first charge covers ${m} months and the second a full year on what is left, so the book value is ${rupees(answer)}.`,
      answer,
      errors: [
        err(Math.round(cut(cost, 12, 12)), 'Charged a full year in the year of purchase.', `The asset was in use for only ${m} months of that year.`, true),
        err(cost - c1 - (cost * rate) / 100, 'Applied the rate to the cost again in the second year.', 'On the written-down value method the rate applies to what is left after the first charge.'),
        err(Math.round(cut(price, m, 12)), `Left the ${charge} out of the cost.`, 'They were paid to get the asset ready for use, so they are part of its cost.'),
        err(Math.round(cost - c1), 'Stopped after the first year.', 'The question asks for the value one year later, after a second charge.'),
      ],
      format: RUPEES,
      minGap: 100,
    });
  }),
  verify(q) {
    const [price = NaN, extra = NaN] = rupeesIn(q.prompt.text);
    const rate = percentIn(q.conventions) / 100;
    const inUse = 12 - monthIndexIn(q.prompt.text.split(' for ₹')[0] ?? '');
    let value = price + extra;
    for (const months of [inUse, 12]) value -= (value * rate * months) / 12;
    return shows(q, Math.round(value));
  },
};

// ---------------------------------------------------------------- c2: back to the cost

export const mcqCostFromBookValueTemplate: Template<McqQuestion> = {
  ...meta('A09.mcq-cost-from-book-value', 'c2', 'complex'),
  generate: withRetries((rng) => {
    const s = assetScenario(rng);
    const rate = rng.pick([10, 20]);
    const cost = rng.step(100000, 900000, 10000);
    const keep = 1 - rate / 100;
    const book = Math.round(cost * keep * keep);
    return numericMcq(rng, {
      prompt: rich(`After two full years of depreciation, the ${s.asset.the} of ${s.owner} has a book value of ${rupees(book)}. What did it cost?`),
      conventions: [wdvConvention(rate), 'Nothing was bought or sold in the two years.'],
      hints: [`Each year leaves ${100 - rate}% of the value at the start of that year.`, 'Work back one year at a time.'],
      working: [
        { title: 'Start of the second year', text: `${rupees(book)} ÷ ${100 - rate}% = ${rupees(Math.round(cost * keep))}` },
        { title: 'Cost', text: `${rupees(Math.round(cost * keep))} ÷ ${100 - rate}% = ${rupees(cost)}` },
      ],
      explanation: `Each year leaves ${100 - rate}% of the opening value, so the book value is divided by ${100 - rate}% twice: ${rupees(cost)}.`,
      answer: cost,
      errors: [
        err(book * (1 + rate / 100) ** 2, `Added ${rate}% back for each year.`, `The ${rate}% was charged on the larger opening value, not on the book value left. Divide by ${100 - rate}% instead.`, true),
        err(book / keep, 'Went back only one year.', 'Two charges have been made, so two years have to be undone.'),
        err(book / (1 - (2 * rate) / 100), 'Treated both charges as shares of the cost.', 'The second charge is made on the value after the first, so it is smaller.'),
      ],
      format: RUPEES,
      minGap: 100,
    });
  }),
  verify(q) {
    const book = rupeesIn(q.prompt.text)[0] ?? NaN;
    const cost = rupeesIn(answerText(q))[0] ?? NaN;
    const rate = percentIn(q.conventions) / 100;
    const first = cost * rate;
    const second = (cost - first) * rate;
    return Math.abs(cost - first - second - book) < 1;
  },
};

export const examOnlyTemplates: Template[] = [
  mcqInternalExternalTemplate,
  mcqKindOfLossTemplate,
  mcqSaleResultTemplate,
  mcqSaleWithProvisionTemplate,
  mcqBookValueAfterPartYearTemplate,
  mcqCostFromBookValueTemplate,
];
