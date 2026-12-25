/**
 * F13 figure templates: working capital and its change, funds from operations, tax and dividend taken as current or not,
 * figures hidden in the asset accounts, and the statement. Each `check` works from the print by another road.
 */
import { table } from '@/content/rich';
import { addedInYear, paidInYear } from '@/engine/finance/statements';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, pickCompany, rupees, sum, twoMarks, val, valOr0 } from './F10.shared';

const FUNDS = 'Funds mean working capital: current assets less current liabilities.';
const changeText = (n: number) => (n === 0 ? 'Working capital does not change' : `Working capital ${n > 0 ? 'rises' : 'falls'} by ${rupees(Math.abs(n))}`);
/** Two years side by side, this year last. */
const twoYears = (rows: readonly (readonly [string, number, number])[]) => table(['Balance', 'Last year', 'This year'], rows.map(([l, a, b]) => [l, rupees(a), rupees(b)]));

// ---------------------------------------------------------------- c1: flow or no flow

type Deal = readonly [text: (a: string, b: string) => string, effect: (a: number, b: number) => number, why: (a: string, b: string) => string];
/** `a` is the larger sum and `b` the smaller one. */
const DEALS: readonly Deal[] = [
  [(a, b) => `It sold for ${b} in cash a machine that had a book value of ${a}.`, (_, b) => b, (_, b) => `Cash of ${b} came in for an asset that is not current. The loss moves no funds.`],
  [(a, b) => `It sold for ${a}, on one month’s credit, land that stood in its books at ${b}.`, (a) => a, (a) => `Debtors rise by the whole price of ${a}, though no cash has come in yet.`],
  [(a, b) => `It took over a business. It got a building worth ${a} and stock worth ${b}, and paid with its own shares.`, (_, b) => b, (_, b) => `Only the stock is a current asset. Working capital rises by ${b}.`],
  [(a, b) => `It collected ${a} from debtors, and allowed them a discount of ${b} for paying early.`, (_, b) => -b, (_, b) => `Debtors fall by both sums and cash rises by one of them. The discount of ${b} is lost.`],
  [(a, b) => `It bought a machine for ${a}. It paid ${b} now and owes the rest after three years.`, (_, b) => -b, (_, b) => `Cash falls by ${b}. The rest is a long-term debt.`],
  [(a, b) => `It redeemed debentures of ${a}. It paid ${b} in cash and gave new shares for the rest.`, (_, b) => -b, (_, b) => `Cash falls by ${b}. The new shares only take the place of the debentures.`],
  [(a, b) => `It sold for ${a} in cash goods that had cost ${b}.`, (a, b) => a - b, (a, b) => `Cash rises by ${a} and stock falls by ${b}. Working capital grows by the profit.`],
];

const oneDeal = computedTextTemplate({
  id: 'F13.what-one-deal-does-to-funds',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const b = 5000 * rng.int(6, 30);
    const a = b + 5000 * rng.int(4, 30);
    if (a === 2 * b) return null;
    const [text, effect, why] = rng.pick(DEALS);
    const x = effect(a, b);
    const [ta, tb] = [rupees(a), rupees(b)];
    const wrong = [a, b, a - b, a + b]
      .filter((n) => n !== Math.abs(x))
      .map((n) => err(changeText(Math.sign(x) * n), 'Took a sum that does not measure the change in current items.', why(ta, tb)));
    return {
      text: `${pickCompany(rng)} did one deal. ${text(ta, tb)} What happens to its working capital?`,
      hints: ['Write down each current asset and current liability that moves.'],
      working: [{ title: 'Current items', text: why(ta, tb) }, { title: 'Result', text: changeText(x) }],
      explanation: 'Only the change in current assets and current liabilities counts.',
      correct: changeText(x),
      errors: [err(changeText(0), 'Thought that both sides of the deal are alike.', 'One side is a current item and the other is not, or the two current items move by different sums.', true), err(changeText(-x), 'Turned the direction round.', why(ta, tb)), ...wrong],
    };
  },
  check: (q) => {
    const [x = NaN, y = NaN] = amounts(q);
    const [a, b] = x > y ? [x, y] : [y, x];
    const deal = DEALS.find((d) => q.prompt.text.includes(d[0](rupees(a), rupees(b))));
    return deal ? changeText(deal[1](a, b)) : '';
  },
});

// ---------------------------------------------------------------- c2: the schedule

const wcChange = computedTextTemplate({
  id: 'F13.change-in-working-capital',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const t = 1000;
    const pair = (lo: number, hi: number) => { const a = t * rng.int(lo, hi); return [a, a + t * rng.int(5, 40) * (rng.bool() ? 1 : -1)] as const; };
    const [stock, debtors, bank, creditors, plant] = [pair(90, 200), pair(80, 180), pair(45, 90), pair(70, 160), pair(300, 600)];
    const d = ([a, b]: readonly [number, number]) => b - a;
    const x = d(stock) + d(debtors) + d(bank) - d(creditors);
    if (x === 0 || d(creditors) === x || d(stock) + d(debtors) + d(bank) === 0) return null;
    return {
      text: `By how much did the working capital of ${pickCompany(rng)} change in the year?`,
      tables: [twoYears([['Stock', ...stock], ['Debtors', ...debtors], ['Bank', ...bank], ['Creditors', ...creditors], ['Plant', ...plant]])],
      hints: ['A rise in a current liability does the opposite of a rise in a current asset.'],
      working: [
        { title: 'Last year', text: `${rupees(stock[0])} + ${rupees(debtors[0])} + ${rupees(bank[0])} − ${rupees(creditors[0])} = ${rupees(stock[0] + debtors[0] + bank[0] - creditors[0])}` },
        { title: 'This year', text: `${rupees(stock[1])} + ${rupees(debtors[1])} + ${rupees(bank[1])} − ${rupees(creditors[1])} = ${rupees(stock[1] + debtors[1] + bank[1] - creditors[1])}` },
        { title: 'Change', text: changeText(x) },
      ],
      explanation: 'Plant is not a current item, so it has no place in the schedule.',
      correct: changeText(x),
      errors: [
        err(changeText(x + 2 * d(creditors)), 'Added the change in creditors.', 'More creditors means less working capital.', true),
        err(changeText(x + d(plant)), 'Counted the plant.', 'Plant is a fixed asset.'),
        err(changeText(x + d(creditors)), 'Left out the creditors.', 'Working capital is what is left after current liabilities.'),
        err(changeText(-x), 'Turned the direction round.', 'Compare this year with last year, not last year with this year.'),
        err(changeText(x - d(bank)), 'Left out the bank balance.', 'Cash and bank are current assets too.'),
      ],
    };
  },
  check: (q) => {
    const wc = (c: number) => sum(['Stock', 'Debtors', 'Bank'].map((l) => val(q, l, c))) - val(q, 'Creditors', c);
    return changeText(wc(2) - wc(1));
  },
});

// ---------------------------------------------------------------- c3: funds from operations

const fromProfit = figureTemplate({
  id: 'F13.funds-from-operations-simple',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [profit, depreciation, goodwill, gain, loss] = [t * rng.int(150, 400), t * rng.int(30, 90), t * rng.int(10, 29), t * rng.int(6, 28), t * rng.int(4, 20)];
    const hasGain = rng.bool();
    const last = hasGain ? gain : loss;
    const answer = profit + depreciation + goodwill + (hasGain ? -gain : loss);
    if (last === goodwill || last === depreciation) return null;
    return {
      text: `The net profit of ${pickCompany(rng)} was struck after the items below. What are its funds from operations?`,
      tables: [money([['Net profit', profit], ['Depreciation charged', depreciation], ['Goodwill written off', goodwill], [hasGain ? 'Profit on sale of land credited' : 'Loss on sale of a machine charged', last]], ['Item', 'Amount'])],
      conventions: [FUNDS],
      hints: ['Which of these moved a current asset or a current liability in the course of trading?'],
      working: [
        { title: 'Add back', text: `${rupees(profit)} + ${rupees(depreciation)} + ${rupees(goodwill)}${hasGain ? '' : ` + ${rupees(loss)}`} = ${rupees(answer + (hasGain ? gain : 0))}` },
        ...(hasGain ? [{ title: 'Take off', text: `Profit on land ${rupees(gain)}, as the whole price is a source by itself: ${rupees(answer)}` }] : []),
      ],
      explanation: `Depreciation and goodwill were charged without using funds. The ${hasGain ? 'profit' : 'loss'} on the asset did not come from trading.`,
      answer,
      errors: [
        err(answer + (hasGain ? 2 * gain : -2 * loss), `Treated the ${hasGain ? 'profit on land as a charge' : 'loss on the machine as an income'}.`, hasGain ? 'It raised the profit, so it is taken off.' : 'It lowered the profit, so it is added back.', true),
        err(answer - 2 * depreciation, 'Took off the depreciation.', 'It has already been charged. Add it back, as it used no funds.'),
        err(answer - goodwill, 'Left out the goodwill.', 'Writing it off lowered the profit without using funds.'),
        err(answer - depreciation, 'Left out the depreciation.', 'It was charged without using funds.'),
        err(profit, 'Gave the net profit.', 'Items that move no funds have to be cleared first.'),
      ],
    };
  },
  check: (q) => val(q, 'Net profit') + val(q, 'Depreciation charged') + val(q, 'Goodwill written off') - valOr0(q, 'Profit on sale of land credited') + valOr0(q, 'Loss on sale of a machine charged'),
});

/** A year of appropriations, used by the two questions on tax and dividend. */
function year(rng: Rng) {
  const t = 1000;
  const [open, rise, reserve, dividend, tax, depreciation, gain] = [t * rng.int(80, 200), t * rng.int(20, 90), t * rng.int(15, 60), t * rng.int(30, 90), t * rng.int(40, 120), t * rng.int(30, 90), t * rng.int(5, 25)];
  return { open, rise, reserve, dividend, tax, depreciation, gain, distinct: new Set([rise, reserve, dividend, tax, depreciation, gain]).size === 6 };
}

const fromSurplus = figureTemplate({
  id: 'F13.funds-from-the-rise-in-surplus',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const y = year(rng);
    const answer = y.rise + y.reserve + y.dividend + y.tax + y.depreciation - y.gain;
    if (!y.distinct) return null;
    return {
      text: `Work out the funds from operations of ${pickCompany(rng)} from the change in its profit and loss balance.`,
      tables: [money([['Profit and loss balance, last year', y.open], ['Profit and loss balance, this year', y.open + y.rise], ['Moved to general reserve', y.reserve], ['Provision for dividend made', y.dividend], ['Provision for tax made', y.tax], ['Depreciation charged', y.depreciation], ['Profit on sale of a vehicle credited', y.gain]], ['Item', 'Amount'])],
      conventions: [FUNDS, 'The provisions for tax and dividend are **not** treated as current liabilities.'],
      hints: ['Add back all that was charged or set aside without using working capital.'],
      working: [
        { title: 'Rise in the balance', text: `${rupees(y.open + y.rise)} − ${rupees(y.open)} = ${rupees(y.rise)}` },
        { title: 'Add back', text: `${rupees(y.reserve)} + ${rupees(y.dividend)} + ${rupees(y.tax)} + ${rupees(y.depreciation)} = ${rupees(y.reserve + y.dividend + y.tax + y.depreciation)}` },
        { title: 'Take off the profit on the vehicle', text: `${rupees(answer + y.gain)} − ${rupees(y.gain)} = ${rupees(answer)}` },
      ],
      explanation: 'As the two provisions are not current liabilities, making them moves no funds. Paying them does, and that is shown as an application.',
      answer,
      errors: [
        err(answer - y.tax - y.dividend, 'Did not add back the two provisions.', 'That fits when they are treated as current liabilities. The question says that they are not.', true),
        err(answer - y.reserve, 'Left out the transfer to general reserve.', 'It is profit that was put aside, and no funds left.'),
        err(answer + y.open, 'Started from the closing balance.', 'Only the rise belongs to this year.'),
        err(answer + 2 * y.gain, 'Added the profit on the vehicle.', 'It did not come from trading, and the sale price is a source by itself.'),
        err(answer - y.depreciation, 'Left out the depreciation.', 'It was charged without using funds.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (/last year|credited/.test(r[0] as string) ? -1 : 1) * val(q, r[0] as string), 0),
});

const ffoTaxCurrent = figureTemplate({
  id: 'F13.funds-when-provisions-are-current',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const y = year(rng);
    const which = rng.pick(['both', 'tax'] as const);
    const answer = y.rise + y.reserve + y.depreciation - y.gain + (which === 'tax' ? y.dividend : 0);
    if (!y.distinct || answer < 60_000) return null;
    return {
      text: `Work out the funds from operations of ${pickCompany(rng)} on the basis stated below.`,
      tables: [money([['Rise in the profit and loss balance', y.rise], ['Moved to general reserve', y.reserve], ['Provision for dividend made', y.dividend], ['Provision for tax made', y.tax], ['Depreciation charged', y.depreciation], ['Profit on sale of investments credited', y.gain]], ['Item', 'Amount'])],
      conventions: [FUNDS, which === 'both' ? 'The provisions for tax and for dividend are both treated as **current liabilities**.' : 'The provision for tax is treated as a **current liability**. The provision for dividend is not.'],
      hints: ['If a provision is a current liability, does making it change working capital?'],
      working: [
        { title: 'Which provisions are added back', text: which === 'both' ? 'Neither. Making them raised current liabilities, so funds have already fallen.' : `Only the dividend, ${rupees(y.dividend)}. Making the tax provision raised current liabilities.` },
        { title: 'Funds from operations', text: `${rupees(y.rise)} + ${rupees(y.reserve)}${which === 'tax' ? ` + ${rupees(y.dividend)}` : ''} + ${rupees(y.depreciation)} − ${rupees(y.gain)} = ${rupees(answer)}` },
      ],
      explanation: 'On this basis the change in the provision goes into the schedule of working capital, and its payment is not an application of funds.',
      answer,
      errors: [
        err(y.rise + y.reserve + y.depreciation - y.gain + y.dividend + y.tax, 'Added back both provisions.', 'That fits only when neither of them is a current liability.', true),
        which === 'both' ? err(answer + y.dividend, 'Added back the dividend.', 'It is treated as a current liability here, so it has already lowered the funds.') : err(answer - y.dividend, 'Did not add back the dividend.', 'It is not a current liability here, so making the provision used no funds.'),
        which === 'both' ? err(answer + y.tax, 'Added back the tax.', 'It is treated as a current liability here, so it has already lowered the funds.') : err(answer - y.dividend + y.tax, 'Exchanged the two provisions.', 'Tax is the current liability here, and the dividend is not.'),
        err(answer - y.reserve, 'Left out the transfer to reserve.', 'A reserve is part of the owners’ funds on either basis, so add it back.'),
        err(answer + 2 * y.gain, 'Added the profit on the investments.', 'It did not come from trading.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    const all = v('Rise in the profit and loss balance') + v('Moved to general reserve') + v('Provision for dividend made') + v('Provision for tax made') + v('Depreciation charged') - v('Profit on sale of investments credited');
    return all - v('Provision for tax made') - (/both treated/.test(q.conventions.join()) ? v('Provision for dividend made') : 0);
  },
});

// ---------------------------------------------------------------- c4: provisions in the schedule and in the statement

const wcWithTax = figureTemplate({
  id: 'F13.working-capital-with-provisions',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [assets, creditors, tax, dividend, reserve] = [t * rng.int(300, 600), t * rng.int(70, 150), t * rng.int(30, 68), t * rng.int(20, 60), t * rng.int(50, 120)];
    const which = rng.pick(['tax', 'none', 'both'] as const);
    const answer = assets - creditors - (which === 'none' ? 0 : tax) - (which === 'both' ? dividend : 0);
    if (tax === dividend) return null;
    return {
      text: `What is the working capital of ${pickCompany(rng)} on the basis stated below?`,
      tables: [money([['Current assets', assets], ['Creditors', creditors], ['Provision for tax', tax], ['Provision for dividend', dividend], ['General reserve', reserve]], ['Balance', 'Amount'])],
      conventions: [which === 'none' ? 'The provisions for tax and dividend are **not** treated as current liabilities.' : which === 'both' ? 'The provisions for tax and for dividend are both treated as **current liabilities**.' : 'The provision for tax is treated as a **current liability**. The provision for dividend is not.'],
      hints: ['Read the basis again. Which balances are current liabilities here?'],
      working: [{ title: 'Working capital', text: `${rupees(assets)} − ${rupees(creditors)}${which === 'none' ? '' : ` − ${rupees(tax)}`}${which === 'both' ? ` − ${rupees(dividend)}` : ''} = ${rupees(answer)}` }],
      explanation: 'The basis must be the same in both years and in the whole statement. A general reserve is never a current liability.',
      answer,
      errors: [
        which === 'none' ? err(answer - tax - dividend, 'Took the provisions as current liabilities.', 'The question says that they are not.', true) : err(assets - creditors, 'Left out the provisions.', 'The question says which of them are current liabilities.', true),
        which === 'tax' ? err(answer - dividend, 'Took off the dividend as well.', 'It is not a current liability here.') : err(assets - creditors - tax, 'Took off the tax provision only.', which === 'none' ? 'Neither provision is current here.' : 'The dividend is a current liability here too.'),
        err(answer - reserve, 'Took off the general reserve.', 'It belongs to the shareholders and is not owed to anyone.'),
        err(answer + creditors, 'Left out the creditors.', 'They are a current liability on any basis.'),
        err(assets - creditors - dividend, 'Took off the dividend provision only.', 'Read which provisions are current liabilities here.'),
      ],
    };
  },
  check: (q) => {
    const c = q.conventions.join();
    return val(q, 'Current assets') - val(q, 'Creditors') - (/\*\*not\*\*/.test(c) ? 0 : val(q, 'Provision for tax')) - (/both treated/.test(c) ? val(q, 'Provision for dividend') : 0);
  },
});

const paidOut = figureTemplate({
  id: 'F13.tax-and-dividend-applied',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [t0, t1, charge, d0, d1, interim] = [t * rng.int(30, 90), t * rng.int(30, 90), t * rng.int(50, 120), t * rng.int(40, 100), t * rng.int(40, 100), t * rng.int(10, 38)];
    const tax = paidInYear(t0, charge, t1);
    const answer = tax + d0 + interim;
    if (tax < 20_000 || Math.abs(t0 - t1) < 5000 || Math.abs(d0 - d1) < 5000) return null;
    return {
      text: `How much do tax and dividends take as an application of funds in the fund flow statement of ${pickCompany(rng)}?`,
      tables: [twoYears([['Provision for tax', t0, t1], ['Provision for dividend', d0, d1]])],
      conventions: ['The two provisions are **not** treated as current liabilities.', `Tax of ${rupees(charge)} was charged to profit this year. Last year’s provision for dividend was paid in full, and an interim dividend of ${rupees(interim)} was paid as well.`],
      hints: ['An application is what was paid, not what was provided.'],
      working: [
        { title: 'Tax paid', text: `${rupees(t0)} + ${rupees(charge)} − ${rupees(t1)} = ${rupees(tax)}` },
        { title: 'Dividends paid', text: `${rupees(d0)} + ${rupees(interim)} = ${rupees(d0 + interim)}` },
        { title: 'Together', text: `${rupees(tax)} + ${rupees(d0 + interim)} = ${rupees(answer)}` },
      ],
      explanation: 'The provisions made this year were added back in funds from operations. Only payments use funds.',
      answer,
      errors: [
        err(charge + d1 + interim, 'Took the provisions made this year.', 'They are still unpaid, in whole or in part.', true),
        err(answer - interim, 'Left out the interim dividend.', 'It was paid in this year.'),
        err(charge + t1 - t0 + d0 + interim, 'Exchanged the opening and closing tax provisions.', 'Add what was owed at the start, and take off what is still owed.'),
        err(charge + d0 + interim, 'Took the tax charge as paid.', 'The provision changed, so payment and charge differ.'),
        err(tax + d1 + interim, 'Took this year’s dividend provision as paid.', 'Last year’s provision was paid. This year’s is still owed.'),
      ],
    };
  },
  check: (q) => {
    const all = [...q.conventions.join(' ').matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
    return val(q, 'Provision for tax', 1) - val(q, 'Provision for tax', 2) + (all[0] ?? NaN) + val(q, 'Provision for dividend', 1) + (all[1] ?? NaN);
  },
});

// ---------------------------------------------------------------- c5: hidden figures

const machineryBought = figureTemplate({
  id: 'F13.machinery-bought-at-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [open, sold, bought] = [t * rng.int(400, 900), t * rng.int(30, 120), t * rng.int(80, 300)];
    const close = open + bought - sold;
    const [d0, charge, onSold] = [t * rng.int(100, 200), t * rng.int(40, 90), t * rng.int(10, Math.floor(sold / t) - 8)];
    const d1 = d0 + charge - onSold;
    const price = sold - onSold + t * rng.int(2, 6);
    if (close === open || bought === sold) return null;
    return {
      text: `During the year ${pickCompany(rng)} sold for ${rupees(price)} a machine that had cost ${rupees(sold)}, on which ${rupees(onSold)} had been written off. How much machinery did it buy?`,
      tables: [twoYears([['Machinery at cost', open, close], ['Depreciation to date', d0, d1]])],
      hints: ['The machinery account is kept at cost. At what figure did the old machine leave it?'],
      working: [{ title: 'Machinery account', text: `${rupees(close)} + ${rupees(sold)} − ${rupees(open)} = ${rupees(bought)}` }],
      explanation: 'The account is at cost, so the machine sold left it at cost. Depreciation has an account of its own.',
      answer: bought,
      errors: [
        err(addedInYear(open, sold - onSold, close), 'Took out the machine sold at its book value.', 'The account is kept at cost, so the machine leaves it at cost.', true),
        err(addedInYear(open, price, close), 'Took out the machine sold at its price.', 'The price goes to the sources of funds. The account loses the cost.'),
        err(Math.abs(close - open), 'Took the change in the balance.', 'A machine was also sold.'),
        err(addedInYear(open, sold + charge, close), 'Added the depreciation of the year.', 'It is in an account of its own, so it did not lower the cost.'),
        err(bought + sold, 'Counted the machine sold twice.', 'Add its cost once to the closing balance.'),
      ],
    };
  },
  check: (q) => val(q, 'Machinery at cost', 2) - (val(q, 'Machinery at cost', 1) - (amounts(q)[1] ?? NaN)),
});

const depreciationHidden = figureTemplate({
  id: 'F13.depreciation-of-the-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [d0, charge, cost] = [t * rng.int(100, 260), t * rng.int(40, 130), t * rng.int(60, 160)];
    const onSold = t * rng.int(15, Math.floor(cost / t) - 20);
    const book = cost - onSold;
    const diff = t * rng.int(3, 15);
    const gain = rng.bool();
    const price = gain ? book + diff : book - diff;
    const d1 = d0 + charge - onSold;
    if (price <= 0 || onSold === charge || d1 === d0) return null;
    return {
      text: `The balance of depreciation to date of ${pickCompany(rng)} went from ${rupees(d0)} to ${rupees(d1)}. In the year a machine that had cost ${rupees(cost)} was sold for ${rupees(price)}, at a ${gain ? 'profit' : 'loss'} of ${rupees(diff)}. How much depreciation must be added back to the profit of the year?`,
      hints: ['How much had been written off on the machine that was sold?'],
      working: [
        { title: 'Book value of the machine', text: `${rupees(price)} ${gain ? '−' : '+'} ${rupees(diff)} = ${rupees(book)}` },
        { title: 'Written off on it', text: `${rupees(cost)} − ${rupees(book)} = ${rupees(onSold)}` },
        { title: 'Charge of the year', text: `${rupees(d1)} + ${rupees(onSold)} − ${rupees(d0)} = ${rupees(charge)}` },
      ],
      explanation: 'When the machine left, the depreciation on it left as well. So the charge is more than the change in the balance.',
      answer: charge,
      errors: [
        err(charge - onSold > 0 ? charge - onSold : onSold - charge, 'Took the change in the balance.', 'The depreciation on the machine sold was taken out during the year.', true),
        err(charge - onSold + cost - (gain ? price + diff : price - diff), `Treated the ${gain ? 'profit as a loss' : 'loss as a profit'}.`, `Book value is the price ${gain ? 'less the profit' : 'plus the loss'}.`),
        err(charge - onSold + book, 'Added the book value of the machine.', 'It is the depreciation on the machine that left this account.'),
        err(charge - onSold + cost - price, 'Took the price for the book value.', `The machine was sold at a ${gain ? 'profit' : 'loss'}, so the two differ.`),
        err(charge - onSold + cost, 'Added the cost of the machine.', 'The cost left the machinery account, not this one.'),
      ],
    };
  },
  check: (q) => {
    const [d0 = NaN, d1 = NaN, cost = NaN, price = NaN, diff = NaN] = amounts(q);
    return d1 - d0 + cost - price + (/at a profit/.test(q.prompt.text) ? diff : -diff);
  },
});

// ---------------------------------------------------------------- c6: the statement

const statementEnd = figureTemplate({
  id: 'F13.rise-in-funds-from-the-statement',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const [ffo, shares, forLand, sale, plant, redeemed, dividend] = [t * rng.int(25, 60), t * rng.int(15, 40), t * rng.int(6, 14), t * rng.int(3, 13), t * rng.int(20, 45), t * rng.int(8, 20), t * rng.int(4, 12)];
    const premium = shares / 10;
    const answer = ffo + shares + premium + sale - plant - redeemed - dividend;
    if (answer < 60_000 || new Set([forLand, sale, redeemed, dividend]).size < 4) return null;
    return {
      text: `From these notes of ${pickCompany(rng)}, by how much did working capital rise in the year?`,
      tables: [money([['Funds from operations', ffo], ['Equity shares issued for cash, at face value', shares], ['Premium of 10% received on them', premium], ['Shares issued to the seller of a piece of land', forLand], ['Price received for old plant', sale], ['Plant bought', plant], ['Debentures redeemed', redeemed], ['Dividend paid', dividend]], ['Item', 'Amount'])],
      conventions: [FUNDS, 'No provision for dividend was made in either year.'],
      hints: ['Which item touches no current asset and no current liability?'],
      working: [
        { title: 'Sources', text: `${rupees(ffo)} + ${rupees(shares + premium)} + ${rupees(sale)} = ${rupees(ffo + shares + premium + sale)}` },
        { title: 'Applications', text: `${rupees(plant)} + ${rupees(redeemed)} + ${rupees(dividend)} = ${rupees(plant + redeemed + dividend)}` },
        { title: 'Rise in working capital', text: rupees(answer) },
      ],
      explanation: 'Land for shares is a deal between two long-term items, so no funds flow.',
      answer,
      errors: [
        err(answer + forLand, 'Counted the shares given for land as a source.', 'No current item moved. Land and capital rose together.', true),
        err(answer - premium, 'Left out the premium.', 'It came in with the price of the shares.'),
        err(answer + dividend, 'Left out the dividend.', 'It was paid out of working capital.'),
        err(answer - forLand, 'Counted the land as an application only.', 'Neither side of that deal is a flow of funds.'),
        err(answer - sale, 'Left out the old plant sold.', 'Its price is a source of funds.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (/piece of land/.test(r[0] as string) ? 0 : /bought|redeemed|paid$/.test(r[0] as string) ? -1 : 1) * val(q, r[0] as string), 0),
});

const hiddenSource = figureTemplate({
  id: 'F13.missing-long-term-loan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const [ffo, sale, dividend, fall, loan] = [t * rng.int(15, 45), t * rng.int(3, 12), t * rng.int(4, 14), t * rng.int(3, 15), t * rng.int(12, 50)];
    // Sources + fall in working capital = applications.
    const bought = ffo + sale + loan + fall - dividend;
    if (bought < 200_000 || fall === sale || fall === dividend) return null;
    return {
      text: `All items of the fund flow statement of ${pickCompany(rng)} are listed except one: a long-term loan raised in the year. How large was the loan?`,
      tables: [money([['Funds from operations', ffo], ['Price received for old vehicles', sale], ['Building bought', bought], ['Dividend paid', dividend], ['Fall in working capital', fall]], ['Item', 'Amount'])],
      hints: ['Applications were met by sources and by letting working capital run down.'],
      working: [
        { title: 'To be met', text: `${rupees(bought)} + ${rupees(dividend)} = ${rupees(bought + dividend)}` },
        { title: 'Known means', text: `${rupees(ffo)} + ${rupees(sale)} + ${rupees(fall)} = ${rupees(ffo + sale + fall)}` },
        { title: 'Loan', text: `${rupees(bought + dividend)} − ${rupees(ffo + sale + fall)} = ${rupees(loan)}` },
      ],
      explanation: 'A fall in working capital stands with the sources, as it shows that current funds were used for long-term needs.',
      answer: loan,
      errors: [
        err(loan + 2 * fall, 'Took the fall in working capital as a use.', 'A fall means that working capital itself paid for part of the uses.', true),
        err(loan + fall, 'Left out the fall in working capital.', 'It met part of the uses.'),
        err(loan - dividend, 'Left out the dividend.', 'It has to be met as well.'),
        err(loan + sale, 'Left out the vehicles sold.', 'Their price is a source.'),
        err(loan + ffo, 'Left out the funds from operations.', 'They are the main source.'),
      ],
    };
  },
  check: (q) => val(q, 'Building bought') + val(q, 'Dividend paid') - val(q, 'Funds from operations') - val(q, 'Price received for old vehicles') - val(q, 'Fall in working capital'),
});

// ---------------------------------------------------------------- c7: from funds to cash

const fundsToCash = figureTemplate({
  id: 'F13.from-funds-to-cash-from-operations',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const step = () => t * rng.int(8, 60) * (rng.bool() ? 1 : -1);
    const ffo = t * rng.int(200, 500);
    const [stock, debtors, creditors] = [step(), step(), step()];
    const total = -stock - debtors + creditors;
    const answer = ffo + total;
    const name = (l: string, d: number) => `${d > 0 ? 'Rise' : 'Fall'} in ${l}`;
    if (Math.abs(total) < 8000 || Math.abs(stock) === Math.abs(debtors)) return null;
    return {
      text: `Funds from operations of ${pickCompany(rng)} are ${rupees(ffo)}. What is its cash from operations?`,
      tables: [money([[name('stock', stock), Math.abs(stock)], [name('debtors', debtors), Math.abs(debtors)], [name('creditors', creditors), Math.abs(creditors)]], ['Change in the year', 'Amount'])],
      hints: ['Which changes tied up cash?'],
      working: [
        { title: 'Effect of the changes', text: `Stock ${stock > 0 ? '−' : '+'}${rupees(Math.abs(stock))}, debtors ${debtors > 0 ? '−' : '+'}${rupees(Math.abs(debtors))}, creditors ${creditors > 0 ? '+' : '−'}${rupees(Math.abs(creditors))}` },
        { title: 'Cash from operations', text: `${rupees(ffo)} ${total > 0 ? '+' : '−'} ${rupees(Math.abs(total))} = ${rupees(answer)}` },
      ],
      explanation: 'Funds count a credit sale as soon as it is made. Cash waits until the customer pays.',
      answer,
      errors: [
        err(ffo - total, 'Turned every sign round.', 'A rise in stock or debtors ties up cash, and a rise in creditors sets it free.', true),
        err(answer - 2 * creditors, 'Turned the sign of the creditors round.', 'Owing more to suppliers keeps cash in the business.'),
        err(ffo, 'Took funds and cash for one thing.', 'Funds include stock, debtors and creditors.'),
        err(answer + stock, 'Left out the stock.', 'Goods bought and not sold have used cash.'),
        err(answer + 2 * debtors, 'Turned the sign of the debtors round.', 'Customers who owe more have paid less.'),
      ],
    };
  },
  check: (q) => {
    const d = (l: string) => valOr0(q, `Rise in ${l}`) - valOr0(q, `Fall in ${l}`);
    return (amounts(q)[0] ?? NaN) - d('stock') - d('debtors') + d('creditors');
  },
});

export const figureTemplates: Template[] = [oneDeal, wcChange, fromProfit, fromSurplus, ffoTaxCurrent, wcWithTax, paidOut, machineryBought, depreciationHidden, statementEnd, hiddenSource, fundsToCash].map((t) => twoMarks(t));
