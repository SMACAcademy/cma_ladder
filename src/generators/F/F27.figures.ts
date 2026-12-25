/**
 * F27 figure templates: cash credit and loans, drawing power, the working capital gap, bank finance by the three Tandon
 * methods and by turnover, price and yearly cost of commercial paper, and credit before and after shipment.
 * Shares and rates that a regulator or a bank may change are given in each question.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { paperCost, paperPrice, tandon } from '@/engine/finance/workingCapital';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { LAKH, PERCENT_1, RUPEES, amounts, count, err, figureTemplate, grab, lakh, noted, percents, pickCompany, rupees, twoMarks, val, whole } from './F23.shared';

const Y360 = 'Take a year of 360 days.';
const Y365 = 'Take a year of 365 days.';
const pos = (x: number) => (x > 0 ? x : NaN);
/** Not on the edge between two tenths of a percent. */
const sure = (x: number) => Math.abs((Math.abs(x * 10) % 1) - 0.5) > 0.02;
const daysOf = (q: McqQuestion, re = /(\d+) days/) => grab(q, re);

interface Sheet { firm: string; stock: number; debtors: number; cash: number; creditors: number; other: number; bank: number; ca: number; ocl: number }
/** Current assets and liabilities in lakh, with total current assets a multiple of 4. */
function sheet(rng: Rng): Sheet | null {
  const [stock, debtors, cash] = [rng.step(80, 260, 5), rng.step(60, 200, 5), rng.step(10, 40, 5)];
  const [creditors, other] = [rng.step(40, 120, 5), rng.step(10, 40, 5)];
  const [ca, ocl] = [stock + debtors + cash, creditors + other];
  const bank = rng.step(60, 240, 5);
  if (ca % 20 !== 0 || ocl > 0.5 * ca || ocl < 0.2 * ca || bank >= ca - ocl || Math.abs(bank - ocl) < 5) return null;
  return { firm: pickCompany(rng), stock, debtors, cash, creditors, other, bank, ca, ocl };
}
const LINES = ['Stocks', 'Debtors', 'Cash', 'Creditors', 'Expenses outstanding', 'Bank borrowing'] as const;
const sheetTable = (s: Sheet) => table(['Item', '₹ in lakh'], [s.stock, s.debtors, s.cash, s.creditors, s.other, s.bank].map((x, i) => [LINES[i]!, String(x)]));
const read = (q: McqQuestion) => LINES.map((l) => val(q, l)) as [number, number, number, number, number, number];
const caOf = (s: Sheet) => ({ title: 'Current assets', text: `${s.stock} + ${s.debtors} + ${s.cash} = ${lakh(s.ca)}` });
const oclOf = (s: Sheet) => ({ title: 'Current liabilities other than bank borrowing', text: `${s.creditors} + ${s.other} = ${lakh(s.ocl)}` });
const OCL = '“Other current liabilities” means current liabilities other than bank borrowing.';

// ---------------------------------------------------------------- c1: forms of bank finance

const creditOrLoan = figureTemplate({
  id: 'F27.cash-credit-against-a-loan',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const [high, low] = [rng.step(40, 90, 5), rng.step(10, 35, 5)];
    const m = rng.int(3, 7);
    const k = rng.pick([9, 9.5, 10]);
    const c = k + rng.pick([0.5, 1, 1.5]);
    const L = 1_00_000;
    const loan = (high * L * k) / 100;
    const credit = ((high * m + low * (12 - m)) * L * c) / 1200;
    const answer = loan - credit;
    if (!whole(loan, credit) || answer < 20_000) return null;
    return {
      text: `${f} needs ${lakh(high)} for ${m} months of the year and only ${lakh(low)} for the other ${12 - m}. A bank offers a loan of ${lakh(high)} for the whole year at ${k}% a year, or cash credit up to the same sum at ${c}% a year on the amount in use. How much interest does cash credit save in the year?`,
      conventions: ['Money from the loan that is not needed earns nothing.'],
      hints: ['On what sum is interest charged under each of the two?'],
      working: [
        { title: 'Interest on the loan', text: `${lakh(high)} × ${k}% = ${rupees(loan)}` },
        { title: 'Interest on cash credit', text: `${lakh(high)} × ${c}% × ${m} ÷ 12 + ${lakh(low)} × ${c}% × ${12 - m} ÷ 12 = ${rupees(credit)}` },
        { title: 'Saving', text: `${rupees(loan)} − ${rupees(credit)} = ${rupees(answer)}` },
      ],
      explanation: 'Cash credit has the higher rate, but it is paid only on what is in use, day by day. That suits a need that goes up and down.',
      answer,
      errors: [
        err(loan - (high * L * m * c) / 1200, `Left out the interest of the ${12 - m} quieter months.`, `${lakh(low)} is in use in those months.`, true),
        err((high * L * (c - k)) / 100, 'Took cash credit as fully used all year.', 'Interest runs on the amount in use only.'),
        err(pos(((high - low) * L * (12 - m) * k) / 1200), 'Left out the difference between the rates.', `Cash credit costs ${c}%, not ${k}%.`),
        err(credit, 'Gave the interest on cash credit.', 'The question asks for the saving.'),
        err(pos(loan - ((high + low) * L * c) / 200), 'Took each level for half of the year.', `The higher level lasts ${m} months.`),
      ],
    };
  },
  check: (q) => {
    const [hi, lo] = [grab(q, /needs ₹ ([\d.]+) lakh/), grab(q, /only ₹ ([\d.]+) lakh/)];
    const m = grab(q, /for (\d+) months/);
    const [k, c] = percents(q) as [number, number];
    return hi * 1000 * k - ((hi * m + lo * (12 - m)) * 1000 * c) / 12;
  },
});

const drawing = figureTemplate({
  id: 'F27.drawing-power',
  conceptId: 'c1',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const [stock, cred, debt, old] = [rng.step(80, 200, 4), rng.step(20, 60, 4), rng.step(60, 160, 5), rng.step(5, 25, 5)];
    const [m1, m2] = [rng.pick([20, 25, 30]), rng.pick([40, 50])];
    const answer = ((stock - cred) * (100 - m1) + (debt - old) * (100 - m2)) / 100;
    const limit = Math.ceil(answer / 10) * 10 + rng.pick([10, 20, 30]);
    if (!whole(answer * 10)) return null;
    return {
      text: `${f} has a cash credit limit of ${lakh(limit)}. The bank lets it draw only against its stocks and debtors at the end of the last month. How much may it draw this month?`,
      tables: [table(['Item', '₹ in lakh'], [['Stocks', String(stock)], ['Creditors for goods in stock', String(cred)], ['Debtors', String(debt)], ['Debtors older than 90 days, included above', String(old)]])],
      conventions: [`The bank keeps a margin of ${m1}% on stocks that have been paid for and ${m2}% on debtors up to 90 days old. It lends nothing on the rest.`],
      hints: ['Which stocks and debtors count?', 'Take off the margin on each.'],
      working: [
        { title: 'Stocks that count', text: `(${stock} − ${cred}) × ${100 - m1}% = ${lakh(((stock - cred) * (100 - m1)) / 100)}` },
        { title: 'Debtors that count', text: `(${debt} − ${old}) × ${100 - m2}% = ${lakh(((debt - old) * (100 - m2)) / 100)}` },
        { title: 'Drawing power', text: `${lakh(answer)}, which is within the limit of ${lakh(limit)}` },
      ],
      explanation: 'The limit is the most that the bank will ever lend under the agreement. Drawing power follows the stocks and debtors of each month, and the lower of the two decides.',
      answer,
      errors: [
        err(limit, 'Gave the limit.', 'The security of this month does not support so much.', true),
        err((stock * (100 - m1) + (debt - old) * (100 - m2)) / 100, 'Counted stocks that suppliers have financed.', 'The bank lends only on stocks that have been paid for.'),
        err((stock - cred) + (debt - old), 'Left out the margins.', 'The company has to finance a part of each item.'),
        err(((stock - cred) * m1 + (debt - old) * m2) / 100, 'Took the margin for the loan.', 'The margin is the part that the bank does not lend.'),
        err(((stock - cred) * (100 - m2) + (debt - old) * (100 - m1)) / 100, 'Exchanged the two margins.', `Stocks carry ${m1}% and debtors ${m2}%.`),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [noted(q, /margin of (\d+)%/), noted(q, /and (\d+)% on debtors/)];
    return (val(q, 'Stocks') - val(q, 'Creditors for goods in stock')) * (1 - a / 100) + (val(q, 'Debtors') - val(q, 'Debtors older than 90 days, included above')) * (1 - b / 100);
  },
});

// ---------------------------------------------------------------- c2: the gap and the core

const gap = figureTemplate({
  id: 'F27.working-capital-gap',
  conceptId: 'c2',
  difficulty: 'easy',
  format: LAKH,
  build(rng) {
    const s = sheet(rng);
    if (!s) return null;
    const answer = s.ca - s.ocl;
    return {
      text: `These are the current assets and current liabilities of ${s.firm}. What is its working capital gap?`,
      tables: [sheetTable(s)],
      hints: ['The gap is what has to be found from the bank and from long-term sources together.', 'So is bank borrowing taken off?'],
      working: [caOf(s), oclOf(s), { title: 'Working capital gap', text: `${s.ca} − ${s.ocl} = ${lakh(answer)}` }],
      explanation: `The gap of ${lakh(answer)} is filled by the bank and by long-term funds. Bank borrowing is one way to fill it, so it is not taken off.`,
      answer,
      errors: [
        err(answer - s.bank, 'Took off bank borrowing too.', 'That gives net working capital. The gap is measured before bank finance.', true),
        err(s.ca - s.bank, 'Took off bank borrowing only.', 'It is the other current liabilities that finance part of the current assets.'),
        err(s.ca, 'Gave the current assets.', 'Creditors and unpaid expenses already finance a part of them.'),
        err(s.ca - s.creditors, 'Left out the expenses outstanding.', 'They are current liabilities as well.'),
        err(answer - s.cash, 'Left out cash.', 'It is a current asset like the others.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c, d, e] = read(q);
    return a + b + c - d - e;
  },
});

const MONTH = ['April', 'May', 'June', 'July', 'August', 'September'];
const core = figureTemplate({
  id: 'F27.part-above-the-core',
  conceptId: 'c2',
  difficulty: 'easy',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const base = rng.step(100, 200, 10);
    const v = rng.shuffle([0, 10, 20, 30, 45, 60, 80]).slice(0, 6).map((x) => base + x + (x > 0 ? 5 * rng.int(0, 1) : 0));
    const [lo, hi] = [Math.min(...v), Math.max(...v)];
    if (new Set(v).size < 6) return null;
    const answer = hi - lo;
    return {
      text: `The table shows the current assets of ${f} at the end of six months, which are typical of its year. The lowest level is taken as core current assets. How much above the core do current assets rise at their peak?`,
      tables: [table(['Month', '₹ in lakh'], v.map((x, i) => [MONTH[i]!, String(x)]))],
      hints: ['Core current assets are the level that is always there.'],
      working: [
        { title: 'Core current assets', text: `Lowest month: ${lakh(lo)}` },
        { title: 'Peak', text: lakh(hi) },
        { title: 'Part that comes and goes', text: `${hi} − ${lo} = ${lakh(answer)}` },
      ],
      explanation: `${lakh(lo)} is needed in every month, so it behaves like a fixed asset and calls for long-term money. The rise of up to ${lakh(answer)} suits bank credit.`,
      answer,
      errors: [
        err(lo, 'Gave the core.', 'The question asks how far the peak lies above it.', true),
        err(Math.abs(v[5]! - v[0]!), 'Compared the first month with the last.', 'The lowest and the highest month matter.'),
        err(hi, 'Gave the peak.', 'The core has to be taken off.'),
        err(hi - v.reduce((a, b) => a + b, 0) / 6, 'Measured from the average.', 'The core is the lowest level, not the average.'),
      ],
    };
  },
  check: (q) => {
    const v = MONTH.map((m) => val(q, m));
    return Math.max(...v) - Math.min(...v);
  },
});

const growth = figureTemplate({
  id: 'F27.own-money-for-growth',
  conceptId: 'c2',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const ca = rng.step(200, 600, 40);
    const ocl = (ca * rng.pick([25, 30, 35, 40])) / 100;
    const g = rng.pick([10, 15, 20, 25, 30]);
    const answer = (0.25 * ca * g) / 100;
    if (!whole(ocl, (ca * g) / 100, (ocl * g) / 100)) return null;
    return {
      text: `${f} has current assets of ${lakh(ca)} and other current liabilities of ${lakh(ocl)}. Its bank lends by the second Tandon method, and the company borrows all that the method allows. Sales will grow by ${g}%, and current assets and other current liabilities will grow at the same rate. How much more long-term money does the company need for its working capital?`,
      conventions: [OCL, 'By the second method, long-term funds have to cover 25% of current assets.'],
      hints: ['By how much do current assets grow?', 'Which part of the growth has to come from long-term funds?'],
      working: [
        { title: 'Growth of current assets', text: `${lakh(ca)} × ${g}% = ${lakh((ca * g) / 100)}` },
        { title: 'Long-term share', text: `${lakh((ca * g) / 100)} × 25% = ${lakh(answer)}` },
      ],
      explanation: `Suppliers bring ${lakh((ocl * g) / 100)} more and the bank ${lakh(((0.75 * ca - ocl) * g) / 100)} more. The rest, ${lakh(answer)}, has to come from profits kept in the business, shares or long loans.`,
      answer,
      errors: [
        err(((0.75 * ca - ocl) * g) / 100, 'Gave the growth of bank finance.', 'The question asks for the company’s own long-term share.', true),
        err(((ca - ocl) * g) / 100, 'Gave the growth of the whole gap.', 'The bank fills most of it.'),
        err((0.25 * (ca - ocl) * g) / 100, 'Took 25% of the gap.', 'That is the first method. The second takes 25% of all current assets.'),
        err(0.25 * ca * (1 + g / 100), 'Gave the whole long-term share after the growth.', 'A part of it is already there. The question asks how much more is needed.'),
        err((ca * g) / 100, 'Took the whole growth of current assets.', 'Suppliers and the bank finance a part of it.'),
      ],
    };
  },
  check: (q) => {
    const g = percents(q)[0]! / 100;
    const ca = grab(q, /assets of ₹ ([\d.]+) lakh/);
    return ca * (1 + g) * 0.25 - ca * 0.25;
  },
});

// ---------------------------------------------------------------- c3: the three methods

const first = figureTemplate({
  id: 'F27.first-tandon-method',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const s = sheet(rng);
    if (!s) return null;
    const own = rng.pick([true, false]);
    const [m1, m2] = tandon(s.ca, s.ocl, 0);
    const g = s.ca - s.ocl;
    const answer = own ? g / 4 : m1;
    return {
      text: `These are the current assets and current liabilities of ${s.firm}. By the first method of the Tandon committee, ${own ? 'how much of its working capital gap must come from long-term funds?' : 'what is the most that a bank may lend it for working capital?'}`,
      tables: [sheetTable(s)],
      hints: ['By the first method, the company finances 25% of one figure. Which one?'],
      working: [caOf(s), oclOf(s), { title: 'Working capital gap', text: `${s.ca} − ${s.ocl} = ${lakh(g)}` }, own ? { title: 'Long-term funds', text: `25% × ${g} = ${lakh(answer)}` } : { title: 'Bank finance', text: `75% × ${g} = ${lakh(answer)}` }],
      explanation: own ? `The bank may lend the other 75%, or ${lakh(m1)}.` : `The other 25%, or ${lakh(g / 4)}, has to come from long-term funds.`,
      answer,
      errors: own
        ? [
            err(s.ca / 4, 'Took 25% of the current assets.', 'That is the second method. The first takes 25% of the gap.', true),
            err(m1, 'Gave the bank’s share.', 'The question asks for the part from long-term funds.'),
            err((g - s.bank) / 4, 'Took off bank borrowing before finding the gap.', 'The gap is measured before bank finance.'),
            err(s.ocl / 4, 'Took 25% of the other current liabilities.', 'They finance current assets before the gap is measured.'),
          ]
        : [
            err(m2, 'Took off 25% of the current assets.', 'That is the second method. The first takes 25% of the gap.', true),
            err(g, 'Gave the whole gap.', 'A quarter of it has to come from long-term funds.'),
            err(0.75 * s.ca, 'Left out the other current liabilities.', 'They already finance a part of the current assets.'),
            err(pos(0.75 * (g - s.bank)), 'Took off bank borrowing before finding the gap.', 'The gap is measured before bank finance.'),
            err(g / 4, 'Gave the company’s share.', 'The question asks for the bank’s part.'),
          ],
    };
  },
  check: (q) => {
    const [a, b, c, d, e] = read(q);
    return (a + b + c - d - e) * (/long-term funds\?/.test(q.prompt.text) ? 0.25 : 0.75);
  },
});

const second = figureTemplate({
  id: 'F27.second-tandon-method',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const s = sheet(rng);
    if (!s) return null;
    const [m1, m2] = tandon(s.ca, s.ocl, 0);
    if (m2 < 20) return null;
    return {
      text: `These are the current assets and current liabilities of ${s.firm}. What is the maximum permissible bank finance by the second method of the Tandon committee?`,
      tables: [sheetTable(s)],
      hints: ['By the second method, long-term funds cover 25% of all current assets.', 'The other current liabilities are taken off after that.'],
      working: [caOf(s), { title: '75% of them', text: `75% × ${s.ca} = ${lakh(0.75 * s.ca)}` }, oclOf(s), { title: 'Bank finance', text: `${0.75 * s.ca} − ${s.ocl} = ${lakh(m2)}` }],
      explanation: `Long-term funds bring ${lakh(s.ca / 4)}. With all of this finance used, the current ratio is ${s.ca} ÷ ${0.75 * s.ca}, or about 1.33.`,
      answer: m2,
      errors: [
        err(m1, 'Took 75% of the gap.', 'That is the first method. The second takes 25% of all current assets from long-term funds.', true),
        err(pos(m2 - s.bank), 'Took off present bank borrowing.', 'The figure is a ceiling for all bank borrowing, old and new.'),
        err(pos(0.75 * s.ca - s.creditors), 'Left out the expenses outstanding.', 'They are current liabilities as well.'),
        err(s.ca - s.ocl, 'Gave the whole gap.', 'A part of it has to come from long-term funds.'),
        err(pos(m2 - 0.75 * s.cash), 'Left out cash.', 'Cash is a current asset like the others.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c, d, e] = read(q);
    return a + b + c - (a + b + c) / 4 - d - e;
  },
});

const third = figureTemplate({
  id: 'F27.third-tandon-method',
  conceptId: 'c3',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const s = sheet(rng);
    if (!s) return null;
    const c = rng.step(20, 100, 20);
    const m = tandon(s.ca, s.ocl, c);
    if (m[2] < 15) return null;
    return {
      text: `These are the current assets and current liabilities of ${s.firm}. Of its current assets, ${lakh(c)} are core current assets. What is the maximum permissible bank finance by the third method of the Tandon committee?`,
      tables: [sheetTable(s)],
      hints: ['By the third method, core current assets come out first. Long-term funds pay for all of them.', 'What share of the rest may be financed from short-term sources?'],
      working: [caOf(s), { title: 'Less core', text: `${s.ca} − ${c} = ${lakh(s.ca - c)}` }, { title: '75% of the rest', text: lakh(0.75 * (s.ca - c)) }, oclOf(s), { title: 'Bank finance', text: `${0.75 * (s.ca - c)} − ${s.ocl} = ${lakh(m[2])}` }],
      explanation: `Long-term funds cover all of the core and 25% of the rest: ${c} + ${0.25 * (s.ca - c)} = ${lakh(c + 0.25 * (s.ca - c))}. It is the strictest of the three methods.`,
      answer: m[2],
      errors: [
        err(m[1] - c, 'Took off the core after the 25%.', 'The core comes out of current assets first, and the 25% is taken on the rest.', true),
        err(m[1], 'Left out the core.', 'That is the second method.'),
        err(0.75 * (s.ca - c - s.ocl), 'Took 75% of the gap after the core.', 'The other current liabilities are taken off in full.'),
        err(pos(m[2] - s.bank), 'Took off present bank borrowing.', 'The figure is a ceiling for all bank borrowing.'),
        err(pos(m[2] - c), 'Took off the core twice.', 'It has already come out of the current assets.'),
        err(pos(0.75 * (s.ca - c - s.cash) - s.ocl), 'Left out cash.', 'Cash is a current asset like the others.'),
        err(m[0], 'Used the first method.', 'The third leaves out the core and takes 25% of all other current assets.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c, d, e] = read(q);
    const own = grab(q, /, ₹ ([\d.]+) lakh are core/);
    return a + b + c - own - (a + b + c - own) / 4 - (d + e);
  },
});

const excess = figureTemplate({
  id: 'F27.borrowing-above-the-ceiling',
  conceptId: 'c3',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const base = sheet(rng);
    if (!base) return null;
    const n = rng.pick([0, 1] as const);
    const m = tandon(base.ca, base.ocl, 0);
    // Borrowing lies between the ceiling and the whole gap.
    const s = { ...base, bank: 5 * Math.ceil((m[n] + ((base.ca - base.ocl - m[n]) * rng.step(20, 90, 5)) / 100) / 5) };
    const [cap, over, wrong] = [m[n], s.bank - m[n], s.bank - m[n === 0 ? 1 : 0]];
    if (over < 5 || m[1] < 20 || s.bank >= s.ca - s.ocl) return null;
    const word = n === 0 ? 'first' : 'second';
    return {
      text: `These are the current assets and current liabilities of ${s.firm}. Its bank applies the ${word} Tandon method. Borrowing above the permitted amount has to be turned into a loan that is repaid over some years. How large will that loan be?`,
      tables: [sheetTable(s)],
      hints: [`Work out the permitted bank finance by the ${word} method.`, 'Compare it with the present borrowing.'],
      working: [
        caOf(s), oclOf(s),
        { title: 'Permitted finance', text: n === 0 ? `75% × (${s.ca} − ${s.ocl}) = ${lakh(cap)}` : `75% × ${s.ca} − ${s.ocl} = ${lakh(cap)}` },
        { title: 'Excess', text: `${s.bank} − ${cap} = ${lakh(over)}` },
      ],
      explanation: `Long-term funds should have covered more of the current assets. A loan of ${lakh(over)}, paid off from later profits, puts that right without a sudden shortage of cash.`,
      answer: over,
      errors: [
        err(pos(wrong), `Used the ${n === 0 ? 'second' : 'first'} method.`, `The bank applies the ${word} one.`, true),
        err(cap, 'Gave the permitted finance.', 'The loan is the part of the borrowing above it.'),
        err(pos(s.bank - (n === 0 ? s.ca - s.ocl : s.ca) / 4), 'Compared with the company’s own share.', 'The ceiling is the bank’s share.'),
        err(s.bank, 'Turned the whole borrowing into a loan.', 'Only the excess is changed.'),
        err(pos(over - (n === 0 ? 0.75 : 1) * s.other), 'Left out the expenses outstanding.', 'They are current liabilities as well, and lower the ceiling.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c, d, e, f] = read(q);
    const m = tandon(a + b + c, d + e, 0);
    return f - (/first Tandon/.test(q.prompt.text) ? m[0] : m[1]);
  },
});

// ---------------------------------------------------------------- c4: by turnover, and lending today

const NEED = 'Take the working capital needed as 25% of expected sales, and the company’s own share as at least 5% of expected sales.';
const turnover = figureTemplate({
  id: 'F27.finance-by-turnover',
  conceptId: 'c4',
  difficulty: 'easy',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const last = rng.step(80, 320, 20);
    const g = rng.pick([10, 15, 20, 25]);
    const next = (last * (100 + g)) / 100;
    const answer = next / 5;
    if (!whole(next)) return null;
    return {
      text: `${f}, a small manufacturer, sold goods for ${lakh(last)} last year and expects sales to grow by ${g}% this year. Its bank uses the turnover method, and the company brings just the least that it must. How much will the bank lend for working capital?`,
      conventions: [NEED],
      hints: ['Which year’s sales does the method use?', 'What is left for the bank after the company’s share?'],
      working: [
        { title: 'Expected sales', text: `${last} × ${100 + g}% = ${lakh(next)}` },
        { title: 'Need', text: `25% × ${next} = ${lakh(next / 4)}` },
        { title: 'Company’s share', text: `5% × ${next} = ${lakh(next / 20)}` },
        { title: 'Bank finance', text: `${next / 4} − ${next / 20} = ${lakh(answer)}, or 20% of expected sales` },
      ],
      explanation: 'The method needs no details of stocks and debtors, only a sales figure that the bank finds believable.',
      answer,
      errors: [
        err(last / 5, 'Used last year’s sales.', 'The method looks at the sales expected.', true),
        err(next / 4, 'Gave the whole need.', 'The company has to bring a part of it.'),
        err(next / 20, 'Gave the company’s share.', 'The question asks for the bank’s part.'),
        err((next * 0.25 * 95) / 100, 'Took 5% of the need as the company’s share.', 'It is 5% of sales, which is a fifth of the need.'),
      ],
    };
  },
  check: (q) => grab(q, /for ₹ ([\d.]+) lakh/) * (1 + percents(q)[0]! / 100) * 0.2,
});

const ownFunds = figureTemplate({
  id: 'F27.turnover-method-with-own-funds',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const next = rng.step(160, 480, 20);
    const own = rng.step(4, 48, 2);
    const least = next / 20;
    if (Math.abs(own - least) < 2 || own > next / 6) return null;
    const share = Math.max(own, least);
    const answer = next / 4 - share;
    return {
      text: `${f}, a small manufacturer, expects sales of ${lakh(next)} this year. Long-term funds of ${lakh(own)} are at present invested in its working capital. By the turnover method, how much will its bank lend?`,
      conventions: [NEED, 'If long-term funds in working capital are more than the least share, the bank takes off all of them. If they are less, the company has to bring in the rest.'],
      hints: ['What is the least share of the company?', 'Which is higher, that share or the funds already there?'],
      working: [
        { title: 'Need', text: `25% × ${next} = ${lakh(next / 4)}` },
        { title: 'Least share of the company', text: `5% × ${next} = ${lakh(least)}` },
        { title: 'Share that counts', text: `The higher of ${least} and ${own}: ${lakh(share)}` },
        { title: 'Bank finance', text: `${next / 4} − ${share} = ${lakh(answer)}` },
      ],
      explanation: own > least ? 'The company already finances more than the least share, so it needs less from the bank.' : `The company has to bring in ${lakh(least - own)} more to reach its least share.`,
      answer,
      errors: [
        err(next / 4 - Math.min(own, least), 'Took the lower of the two figures.', 'The higher of the least share and the funds already there is taken off.', own < least ? true : undefined),
        err(next / 4, 'Gave the whole need.', 'The company’s share has to come off.'),
        err(0.75 * answer, 'Took 75% of what is left.', 'That share belongs to the Tandon methods. Here the bank fills the whole of the rest.'),
        err(own < least ? next / 5 - least : NaN, 'Took the least share off twice.', '20% of sales is already the figure after it.'),
        err(next / 5 - own, 'Took the funds off 20% of sales.', '20% of sales is already the figure after the least share.', own > least ? true : undefined),
      ],
    };
  },
  check: (q) => {
    const [s, o] = [grab(q, /sales of ₹ ([\d.]+) lakh/), grab(q, /funds of ₹ ([\d.]+) lakh/)];
    return Math.min(s / 5, s / 4 - o);
  },
});

const component = figureTemplate({
  id: 'F27.interest-with-a-loan-part',
  conceptId: 'c4',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const f = pickCompany(rng);
    const limit = rng.step(100, 400, 50);
    const part = rng.pick([40, 50, 60, 70]);
    const use = rng.pick([40, 50, 60, 70, 75, 80]);
    const k = rng.pick([8, 8.5, 9]);
    const c = k + rng.pick([1, 1.5, 2]);
    const [loan, rest] = [(limit * part) / 100, (limit * (100 - part)) / 100];
    const [i1, i2] = [(loan * k) / 100, (rest * use * c) / 10_000];
    const answer = i1 + i2;
    if (!whole(answer * 100) || !whole(i1 * 100)) return null;
    return {
      text: `A bank grants ${f} a working capital limit of ${lakh(limit)}. ${part}% of it is a working capital loan, drawn for the whole year at ${k}% a year. The rest is cash credit at ${c}% a year, of which ${use}% is in use on average. What interest does the company pay in the year?`,
      hints: ['Split the limit into its two parts.', 'Cash credit carries interest only on the part in use.'],
      working: [
        { title: 'Loan part', text: `${limit} × ${part}% = ${lakh(loan)}, with interest of ${lakh(i1)}` },
        { title: 'Cash credit in use', text: `${rest} × ${use}% = ${lakh((rest * use) / 100)}, with interest of ${lakh(i2)}` },
        { title: 'Interest of the year', text: `${lakh(i1)} + ${lakh(i2)} = ${lakh(answer)}` },
      ],
      explanation: 'A loan part gives the bank a steady use of its money. The company pays for all of it, whether it needs the money every day or not.',
      answer,
      errors: [
        err(i1 + (rest * c) / 100, 'Took the cash credit as fully used.', `Only ${use}% of it is in use.`, true),
        err(((loan * k + rest * c) * use) / 10_000, 'Took the loan as partly used too.', 'The loan is drawn in full for the whole year.'),
        err((limit * k) / 100, 'Took the whole limit as a loan.', 'The cash credit part has another rate, and is not fully used.'),
        err(i1, 'Left out the cash credit.', 'The part in use carries interest.'),
        err((rest * k) / 100 + (loan * use * c) / 10_000, 'Exchanged the two parts.', `The loan is ${part}% of the limit.`),
      ],
    };
  },
  check: (q) => {
    const l = grab(q, /limit of ₹ ([\d.]+) lakh/);
    const [p, k, c, u] = percents(q) as [number, number, number, number];
    return (l * p * k) / 10_000 + (((l * (100 - p)) / 100) * (u / 100) * c) / 100;
  },
});

// ---------------------------------------------------------------- c5: commercial paper

const cpDiscount = figureTemplate({
  id: 'F27.discount-on-commercial-paper',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const face = rng.pick([5, 10, 20, 25, 50]) * 1_00_000;
    const y = rng.step(6, 10, 0.25);
    const d = rng.pick([73, 91, 120, 146, 182, 219, 270]);
    const exact = paperPrice(face, y, d, 365);
    if (Math.abs((exact % 1) - 0.5) < 0.02) return null;
    const price = Math.round(exact);
    const answer = face - price;
    const i = (y * d) / 36_500;
    return {
      text: `${f} issues commercial paper with a face value of ${rupees(face)}, to be repaid after ${d} days. Investors want a yield of ${y}% a year on the money they put in. By how much will the issue price lie below the face value?`,
      conventions: [`${Y365} Interest is simple. Round to the nearest rupee.`],
      hints: ['The investor pays less now and gets the face value later.', 'Price × (1 + yield for the period) = face value.'],
      working: [
        { title: 'Yield for the period', text: `${y}% × ${d} ÷ 365 = ${toDecimals(i * 100, 4)}%` },
        { title: 'Price', text: `${rupees(face)} ÷ ${toDecimals(1 + i, 6)} = ${rupees(price)}` },
        { title: 'Discount', text: `${rupees(face)} − ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `On ${rupees(price)}, the yield of the ${d} days comes to ${rupees(answer)}. That is the investor’s income and the company’s interest.`,
      answer,
      errors: [
        err(Math.round(face * i), 'Took the yield on the face value.', 'Investors earn it on the money they put in, which is the price.', true),
        err(Math.round(face - face / (1 + y / 100)), 'Took the yield of a full year.', `The money is out for ${d} days.`),
        err(Math.round(face - face / (1 + y / 1200)), 'Took the yield of one month.', `The money is out for ${d} days.`),
        err(Math.round(face - face / (1 + i / 2)), 'Took half of the period.', `The money is out for all of the ${d} days.`),
        err(Math.round(price * (1 - 1 / (1 + i))), 'Took off the yield a second time.', 'The discount is the gap between the face value and the price.'),
      ],
    };
  },
  check: (q) => {
    const face = amounts(q)[0]!;
    return face - Math.round(face / (1 + (percents(q)[0]! * daysOf(q)) / 36_500));
  },
});

const cpYield = figureTemplate({
  id: 'F27.yearly-cost-of-paper',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const d = rng.pick([60, 72, 90, 120, 180]);
    const got = rng.step(95_500, 98_800, 100);
    const answer = paperCost(got, 1_00_000, d, 360);
    if (!sure(answer) || answer < 6 || answer > 13) return null;
    return {
      text: `${f} issues commercial paper at ${rupees(got)} for each ${rupees(1_00_000)} of face value. The paper is repaid after ${d} days. There are no other costs. What does this money cost a year?`,
      conventions: [`${Y360} Interest is simple. Take it on the money received.`],
      hints: ['What does the company get, and what does it pay for it?'],
      working: [
        { title: 'Cost for the period', text: `(${count(1_00_000)} − ${count(got)}) ÷ ${count(got)} = ${toDecimals(((1_00_000 - got) / got) * 100, 3)}%` },
        { title: 'Cost for a year', text: `× 360 ÷ ${d} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `The company has the use of ${rupees(got)}, not of ${rupees(1_00_000)}, so the cost is measured on ${rupees(got)}.`,
      answer,
      errors: [
        err(((1_00_000 - got) / 1_00_000) * (360 / d) * 100, 'Took the discount on the face value.', 'The company has the use of the lower sum that it received.', true),
        err(((1_00_000 - got) / got) * 100, 'Stopped at the cost for the period.', `The paper runs for ${d} days. The rate is asked for a year.`),
        err(((1_00_000 - got) / got) * (360 / (d + 30)) * 100, 'Counted a month too many.', `The paper runs for ${d} days.`),
        err(((1_00_000 - got) / got) * 1200, 'Took the paper as one for a month.', `It runs for ${d} days.`),
      ],
    };
  },
  check: (q) => {
    const [g, face] = amounts(q) as [number, number];
    return ((face / g - 1) * 36_000) / daysOf(q);
  },
});

const cpFull = figureTemplate({
  id: 'F27.cost-of-paper-with-issue-costs',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const face = rng.pick([2, 4, 5, 10]) * 1_00_00_000;
    const d = rng.pick([90, 120, 180]);
    const p = rng.step(95.6, 98.2, 0.2);
    const [rating, agent] = [face * rng.pick([0.0005, 0.001, 0.0015]), face * rng.pick([0.0005, 0.001])];
    const price = (face * Math.round(p * 10)) / 1000;
    const net = price - rating - agent;
    const answer = paperCost(net, face, d, 360);
    const plain = paperCost(price, face, d, 360);
    if (!sure(answer) || !whole(price, rating, agent) || answer < 6 || answer > 14 || rating === agent) return null;
    return {
      text: `${f} issues commercial paper with a face value of ${rupees(face)} at ₹ ${toDecimals(p, 2)} for every ₹ 100. It is repaid after ${d} days. The company pays ${rupees(rating)} for the credit rating and ${rupees(agent)} to the issuing and paying agent and for stamp duty. What is the effective cost a year?`,
      conventions: [`${Y360} Interest is simple. All issue costs are paid at the start, for this issue only.`],
      hints: ['How much money is left in the company’s hands at the start?', 'What does it give for that money, and over how many days?'],
      working: [
        { title: 'Issue price', text: `${rupees(face)} × ${toDecimals(p, 1)}% = ${rupees(price)}` },
        { title: 'Net receipt', text: `${rupees(price)} − ${rupees(rating)} − ${rupees(agent)} = ${rupees(net)}` },
        { title: 'Cost for the period', text: `(${count(face)} − ${count(net)}) ÷ ${count(net)} = ${toDecimals(((face - net) / net) * 100, 3)}%` },
        { title: 'Cost for a year', text: `× 360 ÷ ${d} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Without the issue costs it would be ${toDecimals(plain, 1)}%. For a short paper, small costs weigh heavily, as they are spread over a few months.`,
      answer,
      errors: [
        err(plain, 'Left out the issue costs.', 'They come out of the money received.', true),
        err(((face - net) / face) * (360 / d) * 100, 'Divided by the face value.', 'The company has the use of the net receipt only.'),
        err(((face - net) / net) * 100, 'Stopped at the cost for the period.', `The paper runs for ${d} days. The rate is asked for a year.`),
        err(plain - ((rating + agent) / net) * (360 / d) * 100, 'Took the issue costs as a gain.', 'They raise the cost of the paper.'),
        err(((face - net) / net) * (360 / (d - 30)) * 100, 'Counted a month too few.', `The paper runs for ${d} days.`),
      ],
    };
  },
  check: (q) => {
    const face = amounts(q)[0]!;
    const costs = grab(q, /pays ₹ ([\d,]+) for the credit/) + grab(q, /and ₹ ([\d,]+) to the issuing/);
    const net = face * (grab(q, /at ₹ ([\d.]+) for every/) / 100) - costs;
    return ((face / net - 1) * 36_000) / daysOf(q);
  },
});

const cpOrBank = figureTemplate({
  id: 'F27.paper-against-bank-credit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const face = rng.pick([2, 4, 5, 8]) * 1_00_00_000;
    const d = rng.pick([90, 120, 180]);
    const p = rng.step(96, 98.4, 0.2);
    const price = (face * Math.round(p * 10)) / 1000;
    const costs = face * rng.pick([0.001, 0.002]);
    const net = price - costs;
    const k = rng.pick([9.5, 10, 10.5, 11, 12]);
    const bank = (net * k * d) / 36_000;
    const answer = bank - (face - net);
    if (!whole(price, net, bank) || answer < 20_000 || answer > 20_00_000) return null;
    return {
      text: `${f} can issue commercial paper with a face value of ${rupees(face)} for ${d} days at ₹ ${toDecimals(p, 2)} for every ₹ 100. The costs of the issue are ${rupees(costs)}, paid at the start. Its bank would lend the same net sum for the same time at ${k}% a year. How much does the company save with the paper?`,
      conventions: [`${Y360} Interest is simple, and the bank’s interest is paid at the end.`],
      hints: ['Find the net sum that the paper brings in.', 'What would the bank charge on that sum?'],
      working: [
        { title: 'Net sum from the paper', text: `${rupees(price)} − ${rupees(costs)} = ${rupees(net)}` },
        { title: 'Cost of the paper', text: `${rupees(face)} − ${rupees(net)} = ${rupees(face - net)}` },
        { title: 'Interest at the bank', text: `${rupees(net)} × ${k}% × ${d} ÷ 360 = ${rupees(bank)}` },
        { title: 'Saving', text: `${rupees(bank)} − ${rupees(face - net)} = ${rupees(answer)}` },
      ],
      explanation: 'A strong company can borrow straight from investors for less than a bank charges. But the paper has to be repaid on its date, while a bank may be willing to extend a loan.',
      answer,
      errors: [
        err(answer + costs, 'Left out the costs of the issue.', 'They are part of the price of this money.', true),
        err((face * k * d) / 36_000 - (face - net), 'Took the bank’s interest on the face value.', 'The bank would lend the net sum.'),
        err(pos((net * k) / 100 - (face - net)), 'Took a year of interest at the bank.', `The money is needed for ${d} days.`),
        err(pos(answer - costs), 'Took off the issue costs twice.', 'They are already in the net sum.'),
        err(face - net, 'Gave the cost of the paper.', 'The question asks how much less that is than the bank’s interest.'),
      ],
    };
  },
  check: (q) => {
    const [face, , , costs] = amounts(q) as [number, number, number, number];
    const net = (face * grab(q, /at ₹ ([\d.]+) for every/)) / 100 - costs;
    return (net * percents(q)[0]! * daysOf(q)) / 36_000 - face + net;
  },
});

// ---------------------------------------------------------------- c7: export credit

const packing = figureTemplate({
  id: 'F27.interest-on-packing-credit',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const order = rng.step(20, 90, 5) * 1_00_000;
    const share = rng.pick([60, 70, 75, 80]);
    const d = rng.pick([45, 60, 72, 90, 120]);
    const k = rng.pick([7, 7.5, 8, 8.5, 9]);
    const loan = (order * share) / 100;
    const answer = (loan * k * d) / 36_000;
    if (!whole(answer)) return null;
    return {
      text: `${f} has an export order worth ${rupees(order)}. A bank gives packing credit of ${share}% of that value to buy and pack the goods. The credit is repaid after ${d} days at ${k}% a year. What interest does the company pay?`,
      conventions: [Y360],
      hints: ['How much is lent, and for how long?'],
      working: [
        { title: 'Packing credit', text: `${rupees(order)} × ${share}% = ${rupees(loan)}` },
        { title: 'Interest', text: `${rupees(loan)} × ${k}% × ${d} ÷ 360 = ${rupees(answer)}` },
      ],
      explanation: 'Packing credit is finance before shipment. It is usually repaid from the export bill, once the goods are on their way.',
      answer,
      errors: [
        err((order * k * d) / 36_000, 'Took interest on the whole order.', `The bank lent ${share}% of it.`, true),
        err((loan * k) / 100, 'Took interest for a whole year.', `The credit runs for ${d} days.`),
        err((loan * k) / 1200, 'Took interest for a month.', `The credit runs for ${d} days.`),
        err(((order - loan) * k * d) / 36_000, 'Took the part that the bank did not lend.', `The credit is ${share}% of the order.`),
      ],
    };
  },
  check: (q) => {
    const [s, k] = percents(q) as [number, number];
    return ((((amounts(q)[0]! * s) / 100) * k) / 100 / 360) * daysOf(q);
  },
});

const billSum = figureTemplate({
  id: 'F27.rupees-from-an-export-bill',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const usd = rng.step(20_000, 80_000, 5000);
    const rate = rng.step(80, 92, 0.5);
    const d = rng.pick([30, 45, 60, 90]);
    const k = rng.pick([7, 7.5, 8, 9]);
    const fee = rng.step(1000, 4000, 500);
    const bill = usd * rate;
    const interest = (bill * k * d) / 36_000;
    const answer = bill - interest - fee;
    if (!whole(bill, interest)) return null;
    return {
      text: `${f} has shipped goods and drawn a bill of $ ${usd.toLocaleString('en-US')} on the buyer, due after ${d} days. Its bank buys the bill at once at ₹ ${toDecimals(rate, 2)} a dollar. It takes interest at ${k}% a year for the ${d} days, and a fee of ${rupees(fee)}. How much does the bank pay out?`,
      conventions: [Y360],
      hints: ['Turn the bill into rupees first.'],
      working: [
        { title: 'Bill in rupees', text: `${usd.toLocaleString('en-US')} × ₹ ${toDecimals(rate, 2)} = ${rupees(bill)}` },
        { title: 'Interest', text: `${rupees(bill)} × ${k}% × ${d} ÷ 360 = ${rupees(interest)}` },
        { title: 'Paid out', text: `${rupees(bill)} − ${rupees(interest)} − ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: 'This is finance after shipment. The exporter has the money today, and the bank waits for the buyer.',
      answer,
      errors: [
        err(bill - (bill * k) / 100 - fee, 'Took interest for a whole year.', `The bank waits for ${d} days.`, true),
        err(bill - interest, 'Left out the fee.', 'The bank keeps it out of the bill.'),
        err(bill + interest - fee, 'Added the interest.', 'The bank keeps it, as it waits for the money.'),
        err(bill - fee, 'Left out the interest.', `The bank waits ${d} days for the money.`),
        err(bill - 2 * interest - fee, 'Took off the interest twice.', 'It is paid once.'),
        err(bill - interest - fee * rate, 'Took the fee as one in dollars.', 'It is given in rupees.'),
        err(bill - interest + fee, 'Added the fee.', 'The exporter pays it.'),
      ],
    };
  },
  check: (q) => {
    const bill = grab(q, /bill of \$ ([\d,]+)/) * grab(q, /at ₹ ([\d.]+) a dollar/);
    return bill * (1 - (percents(q)[0]! * daysOf(q)) / 36_000) - grab(q, /fee of ₹ ([\d,]+)/);
  },
});

const exportLeft = figureTemplate({
  id: 'F27.what-is-left-at-shipment',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const order = rng.step(20, 80, 5) * 1_00_000;
    const share = rng.pick([60, 70, 75, 80]);
    const [d1, d2] = [rng.pick([45, 60, 90, 120]), rng.pick([30, 60, 90])];
    const [k1, k2] = [rng.pick([7, 7.5, 8]), rng.pick([8.5, 9, 9.5])];
    const loan = (order * share) / 100;
    const [i1, i2] = [(loan * k1 * d1) / 36_000, (order * k2 * d2) / 36_000];
    const answer = order - i2 - loan - i1;
    if (!whole(loan, i1, i2, answer) || d1 === d2) return null;
    return {
      text: `${f} took packing credit of ${rupees(loan)} at ${k1}% a year for an export order. It ships the goods ${d1} days later and draws a bill of ${rupees(order)}, due after ${d2} days. The bank discounts the bill at ${k2}% a year, and out of the proceeds it recovers the packing credit with interest. How much is left for the company on the day of shipment?`,
      conventions: [`${Y360} The bank works out both interests on simple terms, and the discount on the full bill.`],
      hints: ['What does the bank pay for the bill?', 'What is owed by then on the packing credit?'],
      working: [
        { title: 'Discount on the bill', text: `${rupees(order)} × ${k2}% × ${d2} ÷ 360 = ${rupees(i2)}` },
        { title: 'Interest on packing credit', text: `${rupees(loan)} × ${k1}% × ${d1} ÷ 360 = ${rupees(i1)}` },
        { title: 'Left for the company', text: `${rupees(order)} − ${rupees(i2)} − ${rupees(loan)} − ${rupees(i1)} = ${rupees(answer)}` },
      ],
      explanation: 'Credit after shipment pays off the credit before shipment. So the order finances itself from the purchase of material until the buyer pays.',
      answer,
      errors: [
        err(answer + i1, 'Left out the interest on the packing credit.', `The credit has run for ${d1} days.`, true),
        err(answer + i2, 'Left out the discount on the bill.', `The bank waits ${d2} days for the buyer.`),
        err(order - loan - (order * k2 * d1) / 36_000 - (loan * k1 * d2) / 36_000, 'Exchanged the two periods.', `The packing credit ran for ${d1} days, and the bill has ${d2} to go.`),
        err(order - i2, 'Left out the packing credit.', 'The bank recovers it from the bill.'),
        err(answer - i1, 'Took off the interest on the packing credit twice.', 'It is paid once.'),
      ],
    };
  },
  check: (q) => {
    const [loan, bill] = amounts(q) as [number, number];
    const [a, b] = percents(q) as [number, number];
    return bill * (1 - (b * grab(q, /due after (\d+) days/)) / 36_000) - loan * (1 + (a * grab(q, /goods (\d+) days later/)) / 36_000);
  },
});

export const figureTemplates: Template[] = [
  creditOrLoan, drawing, gap, core, growth, first, second, third, excess, turnover, ownFunds, component, cpDiscount, cpYield, cpFull, cpOrBank, packing, billSum, exportLeft,
].map((t) => twoMarks(t));
