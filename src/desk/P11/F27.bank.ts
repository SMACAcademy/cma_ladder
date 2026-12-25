/** F27.d1: bank finance by the three Tandon methods, and the excess borrowing. F27.d2: a small unit, by turnover and by the second method. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { tandon } from '@/engine/finance/workingCapital';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, months, noted, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F27');
const L = 1_00_000;

// ---------------------------------------------------------------- d1: the three methods

const ASSETS = ['Raw material', 'Work in progress', 'Finished goods', 'Debtors', 'Cash and bank'] as const;

function buildThree(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const assets = [rng.step(40, 110, 5), rng.step(15, 50, 5), rng.step(40, 120, 5), rng.step(80, 200, 5), rng.step(10, 30, 5)].map((x) => x * L);
  const [creditors, unpaid] = [rng.step(50, 120, 5) * L, rng.step(10, 35, 5) * L];
  const ca = assets.reduce((a, b) => a + b, 0);
  const ocl = creditors + unpaid;
  const core = rng.step(40, 120, 20) * L;
  const m = tandon(ca, ocl, core);
  const gap = ca - ocl;
  const bank = Math.ceil((m[1] + ((gap - m[1]) * rng.step(25, 80, 5)) / 100) / L) * L;
  const over = bank - m[1];
  const nwc = gap - bank;
  if (!clean(...m) || m[2] < 10 * L || over < 5 * L || nwc < 5 * L) return null;
  const long = m.map((x) => gap - x) as [number, number, number];
  const ratio = (x: number) => toDecimals(ca / (ocl + x), 2);

  return {
    prompt: {
      text: `The balance sheet of ${firm} shows the items below. Core current assets are put at ${inr(core)}.\n\n(a) Work out the working capital gap.\n(b) Work out the maximum permissible bank finance by each of the three methods of the Tandon committee, and the current ratio that each would lead to.\n(c) The bank applies the second method. What should happen to the present bank borrowing?\n(d) Why does the third method ask for more long-term funds than the second?`,
      tables: [{ head: ['Item', 'Amount'], rows: [...ASSETS.map((a, i) => [a, inr(assets[i]!)]), ['Creditors for goods', inr(creditors)], ['Expenses outstanding', inr(unpaid)], ['Bank borrowing for working capital', inr(bank)]] }],
    },
    conventions: ['Long-term funds cover 25% of the gap by the first method, 25% of current assets by the second, and the core with 25% of the other current assets by the third.', 'For the current ratio, take the bank finance allowed by the method as fully used.'],
    checkpoints: [
      rupeeCheck('gap', 'Working capital gap', gap, 'Bank borrowing is not taken off.'),
      rupeeCheck('first', 'Bank finance by the first method', m[0], 'The bank’s share of the gap.', (x) => 0.75 * (x.gap ?? 0)),
      rupeeCheck('second', 'Bank finance by the second method', m[1], 'The quarter is taken on all current assets.', (x) => (x.gap ?? 0) - 0.25 * ca),
      rupeeCheck('third', 'Bank finance by the third method', m[2], 'The core comes out before the quarter is taken.', (x) => (x.gap ?? 0) - core - 0.25 * (ca - core)),
      rupeeCheck('over', 'Present borrowing above the second method', over, 'Compare with the ceiling of the second method.', (x) => bank - (x.second ?? 0)),
    ],
    answer: [
      { text: `**(a) Gap**\nCurrent assets: ${assets.map((x) => inr(x)).join(' + ')} = ${inr(ca)}.\nOther current liabilities: ${inr(creditors)} + ${inr(unpaid)} = ${inr(ocl)}. Bank borrowing stays out, as it is one way to fill the gap.\nWorking capital gap: ${inr(ca)} − ${inr(ocl)} = **${inr(gap)}**.` },
      {
        text: '**(b) Three methods**',
        tables: [
          statement('Maximum permissible bank finance (₹)', ['First', 'Second', 'Third'], [
            ['Current assets', ca, ca, ca], ['Less: Core current assets', null, null, core], ['Less: Other current liabilities, before the 25%', ocl, null, null], ['**Base for the 25%**', gap, ca, ca - core],
            ['Less: 25% from long-term funds', gap / 4, ca / 4, (ca - core) / 4], ['Less: Other current liabilities, after the 25%', null, ocl, ocl], ['**Bank finance**', ...m], ['Long-term funds in all', ...long], ['Current ratio', ...m.map(ratio)],
          ]),
        ],
      },
      { text: `**(c) Present borrowing**\nThe bank lends ${inr(bank)} now. The second method allows ${inr(m[1])}. The excess of **${inr(over)}** should come down. The usual way is to turn it into a loan that is repaid in instalments out of profits, or to replace it by new long-term money. Asking for it back at once would starve the business of cash. While it is being repaid, the company should not raise its borrowing for the same current assets.` },
      { text: '**(d) The third method**\nCore current assets are there in every month of the year, like a fixed asset. So the third method asks long-term funds to pay for all of them, and for a quarter of the rest as well. The second asks for a quarter of all current assets only. The third gives lenders the largest cushion and the highest current ratio, but few companies could meet it.' },
    ],
    guide: [
      step(1, `Current assets of ${inr(ca)}, and the gap of ${inr(gap)} with bank borrowing left out`),
      step(1, `First method: ${inr(m[0])}`),
      step(1, `Second method: ${inr(m[1])}`),
      step(1, `Third method: ${inr(m[2])}, with the core taken out first`),
      step(1, `Current ratios of ${m.map(ratio).join(', ')}`),
      step(1, `Excess of ${inr(over)}, and a sound way to bring it down over time`),
      step(1, 'The core seen as a lasting need that calls for long-term money'),
    ],
    watch: ['The quarter is taken on the gap in the first method, and on current assets in the second.', 'Other current liabilities come off in full in the second and third methods.', 'By the second method, the current ratio always comes to 1.33. Use it as a check.'],
  };
}

function verifyThree(s: DeskSheet): boolean {
  const ca = ASSETS.reduce((sum, a) => sum + figure(s, a), 0);
  const ocl = figure(s, 'Creditors for goods') + figure(s, 'Expenses outstanding');
  const core = grab(s, /put at ₹ ([\d,]+)/);
  const second = ca - ca / 4 - ocl;
  return agrees(s, { gap: ca - ocl, first: (3 * (ca - ocl)) / 4, second, third: ca - core - (ca - core) / 4 - ocl, over: figure(s, 'Bank borrowing for working capital') - second });
}

// ---------------------------------------------------------------- d2: a small unit

function buildSmall(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const last = rng.step(160, 400, 20) * L;
  const g = rng.pick([10, 20, 25]);
  const sales = (last * (100 + g)) / 100;
  const own = rng.step(6, 30, 1) * L;
  const [stock, debt, cred] = [rng.pick([1, 1.5, 2, 2.5]), rng.pick([1, 1.5, 2]), rng.pick([0.5, 1])];
  const costPct = 80;
  const [stocks, debtors, creditors] = [(sales * costPct * stock) / 1200, (sales * debt) / 12, (sales * cred * 60) / 1200];
  const cash = rng.step(2, 6, 1) * L;
  const ca = stocks + debtors + cash;
  const least = sales / 20;
  const byTurnover = sales / 4 - Math.max(least, own);
  const bySecond = 0.75 * ca - creditors;
  const ask = Math.max(byTurnover, bySecond);
  if (!clean(stocks, debtors, creditors, byTurnover, bySecond, least) || Math.abs(byTurnover - bySecond) < 2 * L || Math.abs(own - least) < L || own > sales / 8) return null;
  const m = months;
  const turn = byTurnover > bySecond;

  return {
    prompt: {
      text: `${firm} is a small manufacturer. It sold goods for ${inr(last)} last year and expects sales to grow by ${g}% this year. Long-term funds of ${inr(own)} are invested in its working capital. It has no current liabilities other than creditors and the bank.\n\nThis year it expects to hold stocks for ${m(stock)} of cost of sales, debtors for ${m(debt)} of sales, and cash of ${inr(cash)}. Creditors will allow ${m(cred)} of purchases. Cost of sales is ${costPct}% of sales, and purchases are 60% of sales.\n\n(a) What limit follows from the turnover method?\n(b) What limit follows from the second method of the Tandon committee?\n(c) The bank’s policy gives a small borrower the higher of the two. Which one is that, and why do the two methods give different limits here?`,
    },
    conventions: ['Turnover method: the need is 25% of expected sales. The company’s share is 5% of expected sales or the long-term funds already in working capital, whichever is higher.', 'Second method: 75% of current assets less other current liabilities. Sales and purchases are even over the 12 months.'],
    checkpoints: [
      rupeeCheck('need', 'Working capital needed by the turnover method', sales / 4, 'Start from the sales expected this year.'),
      rupeeCheck('turnover', 'Limit by the turnover method', byTurnover, 'The need less the higher of the two shares.', (x) => (x.need ?? 0) - Math.max((x.need ?? 0) / 5, own)),
      rupeeCheck('assets', 'Current assets expected', ca, 'Stocks at cost, debtors at sales, and cash.'),
      rupeeCheck('second', 'Limit by the second method', bySecond, 'A quarter of current assets comes from long-term funds.', (x) => 0.75 * (x.assets ?? 0) - creditors),
    ],
    answer: [
      { text: `**(a) Turnover method**\nExpected sales: ${inr(last)} × ${100 + g}% = ${inr(sales)}.\nNeed: 25% = ${inr(sales / 4)}.\nCompany’s share: 5% of sales is ${inr(least)}, and ${inr(own)} is already there. The higher is ${inr(Math.max(least, own))}.\nLimit: ${inr(sales / 4)} − ${inr(Math.max(least, own))} = **${inr(byTurnover)}**.${own < least ? ` The company has to bring in ${inr(least - own)} more.` : ''}` },
      {
        text: '**(b) Second method**',
        tables: [
          statement('Limit by the second method (₹)', ['Amount'], [
            [`Stocks: ${m(stock)} of cost of sales`, stocks], [`Debtors: ${m(debt)} of sales`, debtors], ['Cash', cash], ['**Current assets**', ca], ['Less: 25% from long-term funds', ca / 4], [`Less: Creditors, ${m(cred)} of purchases`, creditors], ['**Limit**', bySecond],
          ]),
        ],
      },
      { text: `**(c) Which one?**\nThe ${turn ? 'turnover method' : 'second method'} gives more: ${inr(ask)} against ${inr(Math.min(byTurnover, bySecond))}. Two things differ.\n- **The need.** The turnover method takes a quarter of sales, or ${inr(sales / 4)}, for every business alike. The periods of this company give current assets of ${inr(ca)} less creditors of ${inr(creditors)}: a gap of ${inr(ca - creditors)}.\n- **The company’s share.** It is ${inr(Math.max(least, own))} by the turnover method, and 25% of current assets, or ${inr(ca / 4)}, by the second.\n\n${turn ? 'The company should draw no more than it can use, as interest runs on what is drawn.' : 'The bank will want support for the periods before it lends the higher sum.'}` },
    ],
    guide: [
      step(1, `Expected sales of ${inr(sales)}, not last year’s, and a need of ${inr(sales / 4)}`),
      step(1, `The higher of ${inr(least)} and ${inr(own)} as the company’s share`),
      step(0.5, `Limit by turnover of ${inr(byTurnover)}`),
      step(1, `Stocks of ${inr(stocks)} at cost and debtors of ${inr(debtors)} at sales`),
      step(1, `Creditors of ${inr(creditors)} on purchases`),
      step(1, `Limit by the second method of ${inr(bySecond)}`),
      step(1, 'The difference explained by the need: a fixed share of sales against the company’s own periods'),
      step(0.5, `Higher limit named: ${inr(ask)}`),
    ],
    watch: ['Use the sales expected, not the sales of last year.', 'Stocks are held at cost, and debtors here at the selling price.', 'The bank limit is a ceiling. Interest runs on what is drawn.'],
  };
}

function verifySmall(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const text = s.prompt.text;
  const span = (re: RegExp) => {
    const t = re.exec(text)?.[1] ?? '';
    return t === 'half a' ? 0.5 : Number(/\d/.exec(t)?.[0]) + (t.includes('½') ? 0.5 : 0);
  };
  const sales = g(/goods for ₹ ([\d,]+)/) * (1 + g(/grow by (\d+)%/) / 100);
  const month = sales / 12;
  const ca = (span(/stocks for (.+?) months? of cost/) * month * g(/Cost of sales is (\d+)%/)) / 100 + span(/debtors for (.+?) months? of sales/) * month + g(/cash of ₹ ([\d,]+)/);
  const cred = (span(/allow (.+?) months? of purchases/) * month * g(/purchases are (\d+)%/)) / 100;
  const need = (sales * noted(s, /need is (\d+)%/)) / 100;
  return agrees(s, { need, turnover: need - Math.max((sales * noted(s, /share is (\d+)%/)) / 100, g(/funds of ₹ ([\d,]+)/)), assets: ca, second: ca - ca / 4 - cred });
}

export const three = unitOf(1, 'Bank finance by three methods', 'The gap, the three Tandon methods with their current ratios, and borrowing above the ceiling', { build: buildThree, verify: verifyThree });
export const small = unitOf(2, 'A limit for a small manufacturer', 'The turnover method against the second Tandon method', { build: buildSmall, verify: verifySmall });
