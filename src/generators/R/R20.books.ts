/** R20 figure templates on translation: rates of single items, totals under a method, exposed sums, gains and losses, and cover (c2, c3, c5). */
import { table } from '@/content/rich';
import { ASSETS, DEBTS, METHODS, atClosing, exposed, reserveOfYear, translated, type Item, type Method } from '@/engine/markets/translation';
import type { Template } from '../api';
import { readNumber, type OptionFormat } from '../shared/objective';
import {
  METHOD, NAMES, RUPEES, computedTextTemplate, dec, drawRates, drawSheet, err, evenly, fc, fineTemplate, grab, inr, keyed, near, outcome, patiently, pickAbroad, pickParent, plain, ratesIn, readSheet, rowsOf, sheetTable, twoMarks, type Ccy,
} from './R20.shared';

const ALL: readonly Item[] = [...ASSETS, ...DEBTS];
const MARKET = { stock: 'Stock, at today’s market price' };
const RUPEE_FOR = (c: Ccy): string => `Rates are rupees for one ${c.one}.`;
const list = (items: readonly Item[]): string => items.map((i, k) => (k === 0 ? NAMES[i] : NAMES[i].toLowerCase()).replace(/, at cost/i, '').replace(/loan due in five years/i, (s) => (s.startsWith('L') ? 'Loan' : 'loan'))).join(', ').replace(/, ([^,]+)$/, ' and $1');
const methodIn = (text: string): Method => METHODS.find((m) => text.includes(METHOD[m])) as Method;
/** Sums in thousands of foreign money, as an option. */
const THOUSANDS = (sign: string): OptionFormat => ({ dp: 0, text: (n) => `${sign} ${plain(n)} thousand`, roundingNote: 'The options are rounded to the nearest thousand.' });
const signOf = (p: { tables?: readonly { head: readonly string[] }[] | undefined }): string => (p.tables?.[0]?.head[0] ?? '').replace(' thousand', '');

// ---------------------------------------------------------------- c2

const RATE_ROWS = ['When the item came into the books', 'Average of the year', 'Balance sheet date', 'Day on which the accounts are signed'] as const;
const itemRate = fineTemplate({
  id: 'R20.rupees-of-one-item-under-a-method',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  apart: (a) => a * 0.004,
  build: evenly((rng, now: boolean) => {
    const { c, land } = pickAbroad(rng);
    const [method, item] = [rng.pick(METHODS), rng.pick(ALL)];
    const [old, close] = drawRates(rng, c);
    const mid = (old + close) / 2 + rng.pick([-0.5, 0, 0.5]);
    const later = close + rng.pick([-1.5, -1, 1, 1.5]);
    if (atClosing(method, item) !== now || new Set([old, mid, close, later]).size < 4) return null;
    const sum = rng.int(12, 90) * 10_000;
    const right = now ? close : old;
    const short = item === 'plant' || item === 'loan' ? 'a long-term item' : 'a short-term item';
    const money = item === 'plant' || item === 'stock' ? 'a thing carried at cost' : 'a sum of money or a claim to it';
    const ground: Record<Method, string> = {
      closing: 'This method takes the rate of the balance sheet date for all assets and debts',
      nonCurrent: `This method looks at the time. This is ${short}, so it takes ${now ? 'the closing rate' : 'the old rate'}`,
      monetary: `This method looks at the kind of item. This is ${money}, so it takes ${now ? 'the closing rate' : 'the old rate'}`,
      temporal: `This method looks at the day to which the value belongs. This is ${money}, so it takes ${now ? 'the closing rate' : 'the old rate'}`,
    };
    return {
      text: `${pickParent(rng)} owns a company in ${land}. Among its items is this one: **${NAMES[item]}, ${fc(c, sum)}**. Which sum in rupees does the group show for it under the ${METHOD[method]}?`,
      tables: [table([`₹ per ${c.sign}`, 'Rate'], RATE_ROWS.map((l, i) => [l, dec([old, mid, close, later][i] as number, 2)]))],
      conventions: [RUPEE_FOR(c)],
      hints: [method === 'closing' ? 'Does this method make any difference between assets?' : method === 'nonCurrent' ? 'Is the item short-term or long-term?' : 'Is the item money, or a thing that was bought at a price?'],
      working: [{ title: 'Rate', text: `${ground[method]}: ₹ ${dec(right, 2)}` }, { title: 'Rupees', text: `${plain(sum)} × ${dec(right, 2)} = ${inr(sum * right)}` }],
      explanation: `The four methods agree on cash, debtors and creditors. They part over stock, plant and long-term debts.`,
      answer: sum * right,
      errors: keyed(rng, [
        now ? err(sum * old, 'Took the old rate.', `${ground[method]}.`) : err(sum * close, 'Took the closing rate.', `${ground[method]}.`),
        err(sum * mid, 'Took the average rate.', 'The average is meant for income and expenses, which arise all through the year.'),
        err(sum * later, 'Took the rate of the day of signing.', 'What happens to the rate after the balance sheet date does not change this balance sheet.'),
      ]),
    };
  }, 300),
  check(q) {
    const label = /\*\*(.+), (?:US \$|A \$|S \$|€|£) [\d,]+\*\*/.exec(q.prompt.text)?.[1];
    const item = ALL.find((i) => NAMES[i] === label) as Item;
    const sum = grab(q, /\*\*.+, (?:US \$|A \$|S \$|€|£) ([\d,]+)\*\*/);
    return sum * Number(rowsOf(q)[atClosing(methodIn(q.prompt.text), item) ? 2 : 0]?.[1]);
  },
});

const moveText = (c: Ccy, old: number, close: number): string => `Since the items came into the books, the ${c.one} has moved from ₹ ${dec(old, 2)} to ₹ ${dec(close, 2)}.`;
const allAssets = fineTemplate({
  id: 'R20.all-assets-under-a-method',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const [old, close] = drawRates(rng, c);
    const method = rng.pick(['nonCurrent', 'monetary', 'monetary', 'closing'] as const);
    if (s === null) return null;
    const of = (m: Method) => translated(s, m, old, close).assets * 1000;
    const all = ASSETS.reduce((a, i) => a + s[i], 0);
    const [atNow, atThen] = [ASSETS.filter((i) => atClosing(method, i)), ASSETS.filter((i) => !atClosing(method, i))];
    const sum = (items: readonly Item[]) => items.reduce((a, i) => a + s[i], 0);
    return {
      text: `A company of the ${pickParent(rng)} group in ${land} has this balance sheet. ${moveText(c, old, close)} What do all its **assets** come to in rupees under the ${METHOD[method]}?`,
      tables: [sheetTable(s, c)],
      conventions: [RUPEE_FOR(c)],
      hints: ['Sort the four assets first: which ones take the new rate?', 'Two sums of foreign money are enough.'],
      working: [
        { title: 'At the closing rate', text: `${list(atNow)}: ${plain(sum(atNow))} thousand × ${dec(close, 2)} = ${inr(sum(atNow) * close * 1000)}` },
        ...(atThen.length > 0 ? [{ title: 'At the old rate', text: `${list(atThen)}: ${plain(sum(atThen))} thousand × ${dec(old, 2)} = ${inr(sum(atThen) * old * 1000)}` }] : []),
        { title: 'Together', text: inr(of(method)) },
      ],
      explanation: method === 'closing' ? 'This is the simplest method: one rate for every asset and every debt. The ratios of the balance sheet stay as they are abroad.' : 'Two rates in one column mean that the ratios of the balance sheet in rupees differ from those abroad.',
      answer: of(method),
      errors: keyed(rng, [
        err(of(method === 'nonCurrent' ? 'monetary' : 'nonCurrent'), `Took ${method === 'nonCurrent' ? 'stock at the old rate' : 'the closing rate for the current assets only'}.`, method === 'nonCurrent' ? 'Stock is a current asset, and this method takes current items at the closing rate.' : method === 'closing' ? 'This method takes the closing rate for plant as well.' : 'Stock at cost is not money. It keeps the old rate here.'),
        method === 'closing' ? err(of('monetary'), 'Took the closing rate for money items only.', 'This method takes the closing rate for stock and plant as well.') : err(of('closing'), 'Took the closing rate for everything.', `Under this method, ${atThen.length > 1 ? 'stock and plant keep' : 'plant keeps'} the old rate.`),
        err(all * old * 1000, 'Took the old rate for everything.', `At least ${list(['cash', 'debtors']).toLowerCase()} take the closing rate.`),
        err((sum(atNow) * old + sum(atThen) * close) * 1000, 'Exchanged the two rates.', 'Things carried at cost keep the rate of the day on which they came in.'),
        err((all * (old + close)) / 2 * 1000, 'Took the average of the two rates.', 'Each item has a rate of its own.'),
      ], 3),
    };
  }, 300),
  check(q) {
    const [old, now] = ratesIn(q.prompt.text);
    const m = methodIn(q.prompt.text);
    const s = readSheet(q);
    return 1000 * ASSETS.reduce((a, i) => a + s[i] * (atClosing(m, i) ? now : old), 0);
  },
});

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const METHOD_WHY: Record<Method, string> = {
  closing: 'Under it, all assets and debts would stand at the closing rate.',
  nonCurrent: 'Under it, the stock would take the closing rate, and plant and long-term loan the old one.',
  monetary: 'Under it, only cash, debtors, creditors and the loan would take the closing rate.',
  temporal: 'Under it, the stock at a price of today would take the closing rate, and so would the loan. Only the plant would keep the old one.',
};
const whichMethod = computedTextTemplate({
  id: 'R20.which-method-has-been-used',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const [old, close] = drawRates(rng, c);
    const method = rng.pick(METHODS);
    if (s === null) return null;
    const t = translated(s, method, old, close, true);
    return {
      text: `A clerk of ${pickParent(rng)} has turned the balance sheet of the company in ${land} into rupees but has not noted the method. ${moveText(c, old, close)} Which method was used?`,
      tables: [table([`Item`, `${c.sign} thousand`, '₹ thousand'], ALL.map((i) => [{ ...NAMES, ...MARKET }[i], plain(s[i]), plain(near(s[i] * t.rates[i]))]))],
      conventions: [RUPEE_FOR(c), 'The stock has since been set to its market price of today.'],
      hints: ['Divide rupees by foreign money for stock, plant and loan.', 'Cash, debtors and creditors take the closing rate under each method, so they tell you nothing.'],
      working: (['stock', 'plant', 'loan'] as const).map((i) => ({ title: cap({ stock: 'stock', plant: 'plant', loan: 'loan' }[i]), text: `${plain(near(s[i] * t.rates[i]))} ÷ ${plain(s[i])} = ${dec(t.rates[i], 2)}, the ${t.rates[i] === close ? 'closing' : 'old'} rate` })),
      explanation: { closing: 'Even the plant stands at the closing rate. Only one method does this.', nonCurrent: 'Current items stand at the closing rate, and long-term ones at the old rate.', monetary: 'The loan stands at the closing rate, but the stock does not, although its price is of today. So the kind of item was the test.', temporal: 'The stock was valued today and takes the rate of today. The plant was valued in the past and keeps the old rate.' }[method],
      correct: `The ${METHOD[method]}`,
      errors: METHODS.filter((m) => m !== method).map((m, i, xs) => err(`The ${METHOD[m]}`, { closing: 'Overlooked the old rates.', nonCurrent: 'Looked at the time to run.', monetary: 'Looked at money against things.', temporal: 'Looked at the day of the value.' }[m], METHOD_WHY[m], m === (method === 'temporal' ? 'monetary' : method === 'monetary' ? 'temporal' : xs[0]) || undefined)),
    };
  }),
  check(q) {
    const [, now] = ratesIn(q.prompt.text);
    const isNow = (label: string) => { const r = rowsOf(q).find((x) => x[0]?.startsWith(label)); return Math.abs(readNumber(r?.[2]) - readNumber(r?.[1]) * now) < 1; };
    const [stock, plant, loan] = ['Stock', 'Plant', 'Loan'].map(isNow);
    return `The ${METHOD[plant ? 'closing' : !loan ? 'nonCurrent' : stock ? 'temporal' : 'monetary']}`;
  },
});

// ---------------------------------------------------------------- c3

const netText = (sign: string, x: number): string => `Net ${x > 0 ? 'assets' : 'debts'} of ${sign} ${plain(Math.abs(x))} thousand`;
const netExposed = computedTextTemplate({
  id: 'R20.net-sum-that-takes-the-new-rate',
  conceptId: 'c3',
  difficulty: 'medium',
  build: evenly((rng, wide: boolean) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const [old, close] = drawRates(rng, c);
    const method = rng.pick(['nonCurrent', 'monetary'] as const);
    if (s === null) return null;
    const x = exposed(s, method);
    const other = exposed(s, method === 'monetary' ? 'nonCurrent' : 'monetary');
    const eq = exposed(s, 'closing');
    const assets = ASSETS.filter((i) => atClosing(method, i));
    const debts = DEBTS.filter((i) => atClosing(method, i));
    const sum = (items: readonly Item[]) => items.reduce((a, i) => a + s[i], 0);
    const slips = [other, -x, eq, sum(assets)].filter((v, i, xs) => v !== x && xs.indexOf(v) === i);
    if (x > 0 !== wide || Math.abs(x) < 20 || slips.length < 4) return null;
    const why = [
      err(netText(c.sign, other), method === 'monetary' ? 'Counted stock, and left the long-term loan out.' : 'Counted the long-term loan, and left the stock out.', method === 'monetary' ? 'Here the test is money or not. The loan is money, stock at cost is not.' : 'Here the test is short-term or not. Stock is, the loan is not.', true),
      rng.bool() ? err(netText(c.sign, -x), 'Turned the direction round.', `The ${x > 0 ? 'assets' : 'debts'} that take the new rate are larger.`) : err(netText(c.sign, eq), 'Took all assets and debts.', 'Items that keep the old rate are not exposed.'),
      err(netText(c.sign, sum(assets)), 'Left the debts out.', 'Debts at the new rate work against the assets.'),
    ];
    return {
      text: `A company of the ${pickParent(rng)} group in ${land} has this balance sheet. ${moveText(c, old, close)} Which sum is exposed under the ${METHOD[method]}?`,
      tables: [sheetTable(s, c)],
      conventions: ['Only items that are translated at the new rate are exposed.'],
      hints: ['Which assets and which debts take the new rate?'],
      working: [
        { title: 'Assets at the new rate', text: `${list(assets)}: ${plain(sum(assets))} thousand` },
        { title: 'Debts at the new rate', text: `${list(debts)}: ${plain(sum(debts))} thousand` },
        { title: 'Net', text: `${plain(sum(assets))} − ${plain(sum(debts))} = ${x < 0 ? '−' : ''}${plain(Math.abs(x))} thousand` },
      ],
      explanation: `With net ${x > 0 ? 'assets, a rise of the ' + c.one + ' brings a gain in the books' : 'debts, a rise of the ' + c.one + ' brings a loss in the books'}, and a fall the opposite.`,
      correct: netText(c.sign, x),
      errors: why,
    };
  }, 300),
  check: (q) => netText(signOf(q.prompt as { tables?: readonly { head: readonly string[] }[] }), exposed(readSheet(q), methodIn(q.prompt.text))),
});

const gainLoss = computedTextTemplate({
  id: 'R20.gain-or-loss-of-translation',
  conceptId: 'c3',
  difficulty: 'medium',
  build: evenly((rng, gain: boolean) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const [old, close] = drawRates(rng, c);
    const method = rng.pick(['nonCurrent', 'monetary', 'closing'] as const);
    if (s === null) return null;
    const by = (m: Method) => exposed(s, m) * 1000 * (close - old);
    const x = by(method);
    const other = by(method === 'closing' ? 'monetary' : method === 'monetary' ? 'nonCurrent' : 'monetary');
    if (x > 0 !== gain || Math.abs(x) < 20_000 || Math.abs(Math.abs(other) - Math.abs(x)) < 0.02 * Math.abs(x) || other === 0) return null;
    const net = exposed(s, method);
    return {
      text: `A company of the ${pickParent(rng)} group in ${land} has this balance sheet. ${moveText(c, old, close)} Which difference arises in the books of the group under the ${METHOD[method]}?`,
      tables: [sheetTable(s, c)],
      conventions: [RUPEE_FOR(c)],
      hints: ['Net the items that take the new rate.', 'Multiply this sum by the move of the rate.'],
      working: [
        { title: 'Net sum at the new rate', text: `${c.sign} ${net < 0 ? '−' : ''}${plain(Math.abs(net))} thousand: net ${net > 0 ? 'assets' : 'debts'}` },
        { title: 'Move of the rate', text: `${dec(close, 2)} − ${dec(old, 2)} = ${close < old ? '−' : ''}${dec(Math.abs(close - old), 2)}` },
        { title: 'Difference', text: `${plain(Math.abs(net))} thousand × ${dec(Math.abs(close - old), 2)} = ${inr(Math.abs(x))}: ${gain ? 'a gain' : 'a loss'}` },
      ],
      explanation: `Net ${net > 0 ? 'assets' : 'debts'} in a currency that has ${close > old ? 'risen' : 'fallen'} mean a ${gain ? 'gain' : 'loss'}. Items at the old rate add nothing to it.`,
      correct: outcome(x),
      errors: [
        err(outcome(-x), 'Turned the direction round.', `The company has net ${net > 0 ? 'assets' : 'debts'} at the new rate, and the ${c.one} has ${close > old ? 'risen' : 'fallen'}.`, true),
        err(outcome(other), `Used the ${METHOD[method === 'closing' ? 'monetary' : method === 'monetary' ? 'nonCurrent' : 'monetary']}.`, 'It takes other items at the new rate.'),
        err(outcome(-other), 'Used another method, and turned the direction round.', `Begin with the items that the ${METHOD[method]} takes at the new rate.`),
      ],
    };
  }, 300),
  check(q) {
    const [old, now] = ratesIn(q.prompt.text);
    const t = translated(readSheet(q), methodIn(q.prompt.text), old, now);
    return outcome(near(t.difference * 1000));
  },
});

const ofYear = computedTextTemplate({
  id: 'R20.difference-of-a-year-with-profit',
  conceptId: 'c3',
  difficulty: 'complex',
  build: evenly((rng, gain: boolean) => {
    const { c, land } = pickAbroad(rng);
    const [open, close] = drawRates(rng, c);
    const average = open + Math.round((close - open) * rng.pick([0.4, 0.5, 0.6]) * 2) / 2;
    const [opening, profit] = [rng.int(20, 90) * 50, rng.int(4, 18) * 50];
    if (close > open !== gain || average === open || average === close) return null;
    const x = reserveOfYear({ opening, profit, open, average, close }) * 1000;
    const slips = [opening * (close - open), (opening + profit) * (close - open), (opening + profit) * (average - open)].map((v) => v * 1000) as [number, number, number];
    if (new Set([x, ...slips]).size < 4) return null;
    const r2 = (v: number) => dec(v, 2);
    return {
      text: `${pickParent(rng)} owns a company in ${land} that runs its own business. Its net assets were ${fc(c, opening)} thousand at the start of the year. It earned ${fc(c, profit)} thousand during the year and paid nothing out. For one ${c.one}, the rate was ₹ ${r2(open)} at the start, ₹ ${r2(average)} on average and ₹ ${r2(close)} at the end. Which difference goes to the translation reserve this year under the closing rate method?`,
      conventions: ['The profit of the year is translated at the average rate, assets and debts at the closing rate.'],
      hints: ['The net assets of the start have seen the whole move.', 'By which rate did the profit come in, and at which rate does it stand now?'],
      working: [
        { title: 'Net assets of the start', text: `${plain(opening)} thousand × (${r2(close)} − ${r2(open)}) = ${gain ? '' : '−'}${inr(Math.abs(opening * (close - open) * 1000))}` },
        { title: 'Profit of the year', text: `${plain(profit)} thousand × (${r2(close)} − ${r2(average)}) = ${close > average ? '' : '−'}${inr(Math.abs(profit * (close - average) * 1000))}` },
        { title: 'Together', text: `${inr(Math.abs(x))}: ${gain ? 'a gain' : 'a loss'}` },
      ],
      explanation: 'The profit joined the net assets bit by bit during the year, so it has seen only the way from the average to the closing rate. The difference stays in equity and is not a profit of the year.',
      correct: outcome(x),
      errors: [
        err(outcome(slips[0]), 'Left the profit of the year out.', 'It came in at the average rate and stands at the closing rate now.', true),
        err(outcome(slips[1]), 'Let the profit go through the whole move.', 'It did not exist at the start of the year.'),
        err(outcome(slips[2]), 'Took the average rate for the end.', 'Assets and debts take the closing rate.'),
      ],
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const [opening, profit] = [grab(q, /net assets were \D*([\d,]+) thousand/), grab(q, /It earned \D*([\d,]+) thousand/)];
    const [open, average, close] = [/₹ ([\d.]+) at the start/, /₹ ([\d.]+) on average/, /₹ ([\d.]+) at the end/].map((r) => Number(r.exec(t)?.[1])) as [number, number, number];
    return outcome(near(1000 * (opening * (close - open) + profit * (close - average))));
  },
});

const worst = computedTextTemplate({
  id: 'R20.method-with-the-largest-difference',
  conceptId: 'c3',
  difficulty: 'complex',
  build: patiently((rng) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const [old, close] = drawRates(rng, c);
    const [gain, target] = [rng.bool(), rng.pick(['closing', 'nonCurrent', 'monetary'] as const)];
    if (s === null) return null;
    const by = METHODS.map((m) => ({ m, x: exposed(s, m, true) * 1000 * (close - old) })).sort((a, b) => (gain ? b.x - a.x : a.x - b.x));
    const [best, second] = by as [{ m: Method; x: number }, { m: Method; x: number }];
    if (best.m !== target || best.x > 0 !== gain || Math.abs(best.x) < 20_000 || Math.abs(second.x - best.x) < 30_000) return null;
    const net = (m: Method) => { const v = exposed(s, m, true); return `${c.sign} ${v < 0 ? '−' : ''}${plain(Math.abs(v))} thousand`; };
    const word = gain ? 'gain' : 'loss';
    return {
      text: `A company of the ${pickParent(rng)} group in ${land} has this balance sheet. ${moveText(c, old, close)} Which method of translation shows the largest **${word}** for the group?`,
      tables: [sheetTable(s, c, MARKET)],
      conventions: ['The stock has since been set to its market price of today.'],
      hints: [`Has the ${c.one} risen or fallen? So do you look for the largest net assets, or the largest net debts?`, 'Find the net sum at the new rate for each method.'],
      working: [
        { title: 'Net sum at the new rate', text: METHODS.map((m) => `${METHOD[m]} ${net(m)}`).join('; ') },
        { title: 'Move of the rate', text: `${dec(close, 2)} − ${dec(old, 2)} = ${close < old ? '−' : ''}${dec(Math.abs(close - old), 2)}` },
        { title: `Largest ${word}`, text: `${METHOD[best.m]}: ${inr(Math.abs(best.x))}` },
      ],
      explanation: `The ${c.one} has ${close > old ? 'risen' : 'fallen'}, so the method with the largest net ${close > old === gain ? 'assets' : 'debts'} shows the largest ${word}. The company and its cash are the same under all four.`,
      correct: `The ${METHOD[best.m]}`,
      errors: by.slice(1).map((e, i) => err(`The ${METHOD[e.m]}`, i === 2 ? 'Turned the direction round.' : 'Did not compare all methods.', e.x === 0 ? 'It shows no difference.' : `It shows ${e.x > 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(e.x))}.`, i === 0 || undefined)),
    };
  }, 900),
  check(q) {
    const [old, now] = ratesIn(q.prompt.text);
    const s = readSheet(q);
    const way = q.prompt.text.includes('**gain**') ? -1 : 1;
    return `The ${METHOD[[...METHODS].sort((a, b) => way * (translated(s, a, old, now, true).difference - translated(s, b, old, now, true).difference))[0] as Method]}`;
  },
});

// ---------------------------------------------------------------- c5

/** Net assets that a further loan could offset. */
const loanNeeded = fineTemplate({
  id: 'R20.loan-that-closes-the-exposure',
  conceptId: 'c5',
  difficulty: 'medium',
  format: (p) => THOUSANDS(signOf(p)),
  apart: 10,
  build: patiently((rng) => {
    const { c, land } = pickAbroad(rng);
    const s = drawSheet(rng);
    const method = rng.pick(['closing', 'closing', 'nonCurrent'] as const);
    if (s === null) return null;
    const x = exposed(s, method);
    if (x < 80) return null;
    const sum = (items: readonly Item[]) => items.reduce((a, i) => a + s[i], 0);
    const assets = ASSETS.filter((i) => atClosing(method, i));
    const debts = DEBTS.filter((i) => atClosing(method, i));
    const kind = method === 'closing' ? 'a loan' : 'a loan for six months';
    return {
      text: `${pickParent(rng)} uses the ${METHOD[method]} for its company in ${land}, shown below. It fears a fall of the ${c.one} and wants no difference in its books. The company in ${land} is to take ${kind} in its own currency and to send the money to the owner at once, who changes it into rupees. How large must the loan be?`,
      tables: [sheetTable(s, c)],
      conventions: ['The payment to the owner lowers the owners’ money of the company and nothing else.'],
      hints: ['Which net sum takes the new rate now?', 'What does the loan change, if the cash does not stay in the company?'],
      working: [
        { title: 'Assets at the new rate', text: `${plain(sum(assets))} thousand` },
        { title: 'Debts at the new rate', text: `${plain(sum(debts))} thousand` },
        { title: 'Loan', text: `${plain(sum(assets))} − ${plain(sum(debts))} = ${plain(x)} thousand` },
      ],
      explanation: 'After this, assets and debts at the new rate are equal, so a move of the rate cancels out. If the cash stayed in the company, assets and debts would grow alike, and nothing would be covered.',
      answer: x,
      errors: keyed(rng, [
        err(sum(assets), 'Left the present debts out.', 'They cover a part of the assets already.'),
        err(Math.abs(exposed(s, 'monetary')), 'Took money items only.', `The ${METHOD[method]} also takes ${method === 'closing' ? 'stock and plant' : 'stock'} at the new rate.`),
        err(exposed(s, method === 'closing' ? 'nonCurrent' : 'closing'), method === 'closing' ? 'Took current items only.' : 'Took long-term items as well.', method === 'closing' ? 'This method takes all assets and debts at the new rate.' : 'Plant and long-term loan keep the old rate under this method.'),
        err(x * 2, 'Doubled the sum.', 'The loan adds to the debts only, as the cash leaves the company.'),
        err(x / 2, 'Halved the sum.', 'The cash leaves the company, so only one side of its balance sheet changes.'),
      ], 3),
    };
  }, 300),
  check: (q) => exposed(readSheet(q), methodIn(q.prompt.text)),
});

const both = (cash: number, books: number): string => `Cash: ${outcome(cash).toLowerCase()}. Books: ${outcome(books).toLowerCase()}`;
const paperCover = computedTextTemplate({
  id: 'R20.forward-contract-against-a-loss-in-the-books',
  conceptId: 'c5',
  difficulty: 'complex',
  build: evenly((rng, up: boolean) => {
    const { c, land } = pickAbroad(rng);
    const [old, close] = drawRates(rng, c);
    const fwd = old + rng.pick([-1, -0.5, 0.5, 1, 1.5]);
    const net = rng.int(12, 80) * 50_000;
    const [cash, books] = [net * (fwd - close), net * (close - old)];
    if (close > old !== up || cash > 0 === books > 0 || cash === 0 || Math.abs(cash) === Math.abs(books)) return null;
    const r2 = (v: number) => dec(v, 2);
    return {
      text: `${pickParent(rng)} owns a company in ${land} with net assets of ${fc(c, net)}, translated at the closing rate. When the ${c.one} stood at ₹ ${r2(old)}, the group feared a loss in its books and sold ${fc(c, net)} forward at ₹ ${r2(fwd)}. On the balance sheet date the ${c.one} stands at ₹ ${r2(close)}, and the contract is settled at this rate. What has happened?`,
      conventions: ['Buying and selling rates are taken as equal. The net assets have not changed in foreign money.'],
      hints: ['The contract: sold at which rate, bought back at which rate?', 'The books: from which rate to which rate?'],
      working: [
        { title: 'Forward contract, in cash', text: `${plain(net)} × (${r2(fwd)} − ${r2(close)}) = ${cash < 0 ? '−' : ''}${inr(Math.abs(cash))}` },
        { title: 'Translation, in the books', text: `${plain(net)} × (${r2(close)} − ${r2(old)}) = ${books < 0 ? '−' : ''}${inr(Math.abs(books))}` },
      ],
      explanation: up
        ? 'The gain in the books cannot be spent, but the loss on the contract has to be paid. This is the danger of covering a figure in the books.'
        : 'Here the contract brings cash, while the loss stands only in the books. Had the rate gone the other way, the group would have paid cash against a gain on paper.',
      correct: both(cash, books),
      errors: [
        err(both(-cash, -books), 'Turned both directions round.', `The group has sold ${c.many} and owns net assets in them. The ${c.one} has ${up ? 'risen' : 'fallen'}.`, true),
        err(both(books, cash), 'Exchanged contract and books.', 'The contract is settled in cash, from the forward rate. The books move from the old rate.'),
        err(both(-books, books), 'Took the old rate for the forward rate.', `The contract was made at ₹ ${r2(fwd)}.`),
      ],
    };
  }, 200),
  check(q) {
    const net = grab(q, /net assets of (?:US \$|A \$|S \$|€|£) ([\d,]*\d),/);
    const [old, f, now] = [/stood at ₹ ([\d.]+\d)/, /forward at ₹ ([\d.]+\d)/, /stands at ₹ ([\d.]+\d)/].map((r) => grab(q, r)) as [number, number, number];
    return both(near(net * (f - now)), near(net * (now - old)));
  },
});

export const bookTemplates: Template[] = [itemRate, allAssets, whichMethod, netExposed, gainLoss, ofYear, worst, loanNeeded, paperCover].map((t) => twoMarks(t as Template));
