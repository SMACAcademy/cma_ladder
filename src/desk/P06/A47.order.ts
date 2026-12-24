/** A47.d3: a secured creditor, preferential and unsecured debts, two partners' loans and capitals, paid out of three receipts. */
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATIOS3, after, agrees, asked, at, balanceSheet, clean, grab, grid, inr, listed, money, part, people, pickFirm, r2, ratioIn, sheetFigure, step, sum, unitsFor } from './A46.kit';

const [SECURED, WAGES, TRADE] = ['Bank loan, secured on the building', 'Wages with preference by law', 'Trade creditors'];

function build(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const names = people(rng, 3) as [string, string, string];
  const [a, b] = names;
  const each = rng.step(12_000, 24_000, 1000);
  const capital = ratio.map((x) => x * each);
  const price = rng.step(80_000, 1_40_000, 5000);
  const open = rng.step(10_000, 30_000, 5000);
  const trade = rng.step(60_000, 1_20_000, 5000);
  const wages = rng.step(4000, 12_000, 1000);
  const pct = rng.pick([40, 50, 60, 70, 75, 80]);
  const free = ((open + trade) * pct) / 100;
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [1, 2], [2, 3]] as const);
  const piece = rng.step(6000, 14_000, 1000);
  const loans = [pair[0] * piece, pair[1] * piece];
  const partly = sum(pair) * rng.step(2000, piece - 2000, 500);
  const last = sum(ratio) * rng.step(4000, 10_000, 500);
  const bank = rng.step(3000, 9000, 1000);
  const got1 = wages + free - bank;
  const got2 = open + trade - free + partly;
  const got3 = sum(loans) - partly + last;
  const pay = shareOut(last, ratio);
  const lost = capital.map((x, i) => x - at(pay, i));
  const tradeNow = (trade * pct) / 100;
  if (!clean(free, tradeNow, ...pay, partly) || got1 < 10_000 || Math.min(...lost) < 2000 || pair[0] * at(ratio, 1) === pair[1] * at(ratio, 0)) return null;
  const building = price + rng.step(5000, 20_000, 5000);
  const other = sum(capital) + sum(loans) + price + open + wages + trade - bank - building;
  if (other < got1 + got2 + got3 - 20_000) return null;
  const parts = [0, 1].map((i) => part(partly, pair, i));

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. The firm is dissolved on 31 March 2026. Its balance sheet is given below. In April the building brings ${inr(price)} and other assets bring ${inr(got1)}. More assets bring ${inr(got2)} in May and ${inr(got3)} in June, when all has been sold. The cash is paid out at the end of each month.\n\nPrepare a statement that shows who receives how much in each month, and the loss of each partner.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [[SECURED, price + open], [WAGES, wages], [TRADE, trade], [`Loan from ${a}`, at(loans, 0)], [`Loan from ${b}`, at(loans, 1)], ...names.map((n, i): [string, number] => [`Capital: ${n}`, at(capital, i)])], [['Bank', bank], ['Building', building], ['Other assets', other]]))],
    },
    conventions: ['The bank ranks with the trade creditors for what the building does not cover.', 'There are no expenses of realisation. The capitals are fluctuating.'],
    checkpoints: [
      money('open', 'Bank loan not covered by the building', open, 'The price of the building goes to the bank alone.'),
      money('trade', 'Paid to the trade creditors in April', tradeNow, 'After the wages the rest is not enough. At what rate are equal claims paid?', (o) => (free * trade) / (trade + (o.open ?? 0))),
      money('loan', `Paid to ${a} on the loan in May`, at(parts, 0), 'First the outsiders are paid in full. Then the two loans share in proportion.', (o) => part(got2 - (o.open ?? 0) - trade + free, pair, 0)),
      money('cap', 'Paid on the capitals in June, all partners', last, 'What is left when the loans are closed?', (o) => got3 - (sum(loans) - ((o.loan ?? 0) * sum(pair)) / pair[0])),
      money('loss', `Loss borne by ${a}`, at(lost, 0), 'The capital less what was paid on it.', (o) => at(capital, 0) - part(o.cap ?? 0, ratio, 0)),
    ],
    answer: [
      {
        text: '**Outside debts**',
        tables: [grid('Payments to outsiders (₹)', ['Cash', 'Bank loan', 'Wages', 'Trade creditors'], [
          ['Balances due', '', price + open, wages, trade],
          ['April: building', price, -price, 0, 0],
          ['April: wages', wages, 0, -wages, 0],
          [`April: ${pct} paise in the rupee`, free, open * -pct / 100, 0, -tradeNow],
          ['Still due', '', open - (open * pct) / 100, 0, trade - tradeNow],
          ['May: the rest', open + trade - free, (open * pct) / 100 - open, 0, tradeNow - trade],
        ])],
      },
      {
        text: '**Partners**',
        tables: [grid('Payments to partners (₹)', ['Cash', ...[0, 1].map((i) => `Loan ${names[i]}`), ...names], [
          ['Balances due', '', ...loans, ...capital],
          ['May: loans in part', partly, -at(parts, 0), -at(parts, 1), 0, 0, 0],
          ['June: rest of the loans', sum(loans) - partly, at(parts, 0) - at(loans, 0), at(parts, 1) - at(loans, 1), 0, 0, 0],
          [`June: capitals, ${ratioText(ratio)}`, last, 0, 0, ...pay.map((x) => -x)],
          ['Unpaid: loss', sum(lost), 0, 0, ...lost],
        ])],
      },
      {
        text: [
          '**Working notes**',
          `1. The building brings ${inr(price)} for a debt of ${inr(price + open)}, so ${inr(open)} ranks as unsecured.`,
          `2. April: ${inr(bank)} + ${inr(got1)} − ${inr(wages)} = ${inr(free)} for unsecured debts of ${inr(open + trade)}, or ${pct}%.`,
          `3. May: ${inr(got2)} − ${inr(open + trade - free)} = ${inr(partly)} for the loans, shared ${ratioText(pair)}.`,
          `4. The capitals stand in the ratio ${ratioText(ratio)} of the profits, so there is no surplus capital, and June is shared in this ratio.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${inr(price)} from the building paid to the bank alone`),
      step(1, `${inr(open)} of the bank loan ranked with the trade creditors`),
      step(1, 'Wages paid before the unsecured debts'),
      step(1, `Unsecured debts paid at ${pct} paise in the rupee in April and the rest in May`),
      step(1, `Loans paid ${ratioText(pair)}, and not in the profit-sharing ratio`),
      step(1, `Loans closed in June before the ${inr(last)} for the capitals`),
      step(1, `Capitals compared with the ratio, and the loss of ${inr(sum(lost))} shown`),
    ],
    watch: [
      'The bank receives the same rate as the trade creditors for its open balance, and not less because it has been paid a large sum.',
      'The loans have their own ratio. The profit-sharing ratio starts with the capitals.',
      'Say in one line why there is no surplus capital. Without it the reader cannot see that you compared.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const [x, y] = [f(`Loan from ${names[0]}`), f(`Loan from ${names[1]}`)];
  const open = f(SECURED) - after(s, 'the building brings');
  const now = f('Bank') + after(s, 'other assets bring') - f(WAGES);
  const may = now + after(s, 'More assets bring') - f(TRADE) - open;
  const cap = may + grab(s, /in May and ₹ ([\d,]+)/) - x - y;
  const k = names.map((n) => f(`Capital: ${n}`));
  const level = k.every((v, i) => Math.abs(v * at(o, 0) - at(k, 0) * at(o, i)) < 1e-6);
  return level && now < f(TRADE) + open && may < x + y && agrees(s, r2({ open, trade: (now * f(TRADE)) / (f(TRADE) + open), loan: (may * x) / (x + y), cap, loss: at(k, 0) - part(cap, o, 0) }));
}

export const orderUnit = unitsFor('A47')(3, 'Secured, preferential and other claims', 'A statement of payments to creditors and partners over three months', { build, verify });
