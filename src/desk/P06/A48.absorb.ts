/** A48.d2: a firm absorbs the business of a sole trader: journal of the firm and its balance sheet. */
import { byNetAssets } from '@/engine/accounting/firmSale';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  account, after, agrees, asked, at, balanceSheet, clean, grab, inr, journal, money, part, people, pickFirm, r2, ratioIn, sheetFigure, step, sum, unitsFor, type Entry,
} from './A46.kit';

function build(rng: Rng): DeskSheet | null {
  const [a, b, c] = people(rng, 3) as [string, string, string];
  const o = [...rng.pick([[3, 2], [2, 1], [3, 1], [1, 1], [5, 3]] as const)] as number[];
  const reserve = sum(o) * rng.step(3000, 7000, 1000);
  const [plant, stock, debts, bank, owed] = [rng.step(1_00_000, 1_60_000, 5000), rng.step(50_000, 90_000, 5000), rng.step(30_000, 60_000, 5000), rng.step(12_000, 30_000, 1000), rng.step(30_000, 60_000, 5000)];
  const all = plant + stock + debts + bank - owed - reserve;
  const k = Math.round((all * rng.pick([0.5, 0.55, 0.6])) / 5000) * 5000;
  const capital = [k, all - k];
  const good = sum(o) * rng.step(5000, 12_000, 1000);
  const fall = sum(o) * rng.step(1000, 3000, 500);
  const [plant2, stock2, debts2, owed2, bank2] = [rng.step(40_000, 80_000, 5000), rng.step(20_000, 45_000, 5000), rng.step(15_000, 35_000, 5000), rng.step(12_000, 30_000, 2000), rng.step(3000, 9000, 1000)];
  const [stockAt, good2] = [stock2 - rng.step(1000, 4000, 1000), rng.step(10_000, 24_000, 2000)];
  const price = byNetAssets([plant2, stockAt, debts2, good2], [owed2]);
  const book = plant2 + stock2 + debts2 - owed2;
  const mine = book + bank2;
  const [res, up] = [shareOut(reserve, o), shareOut(good - fall, o)];
  const closing = [0, 1].map((i) => at(capital, i) + at(res, i) + at(up, i));
  if (!clean(...res, ...up, ...closing, price - book) || mine < 40_000) return null;
  const total = plant + plant2 + stock - fall + stockAt + debts + debts2 + bank + good + good2;

  return {
    prompt: {
      text: `${a} and ${b} are partners in ${pickFirm(rng)} and share profits ${ratioText(o)}. On 1 April 2026 their firm absorbs the business of ${c}, a sole trader, who becomes a partner. The balance sheets of the day before are given below. These terms are agreed:\n- Goodwill, not recorded so far, is ${inr(good)} for the firm and ${inr(good2)} for the business of ${c}. Both amounts are to be shown in the books of the firm.\n- The stock of the firm is worth ${inr(fall)} less than its book value. The stock of ${c} is taken over at ${inr(stockAt)}.\n- ${c} keeps the bank balance. All other assets and the creditors are taken over at book value.\n\nPrepare (a) the Realisation Account in the books of ${c}, (b) the journal entries of the firm and (c) the balance sheet of the firm after the absorption.`,
      tables: [
        asked(balanceSheet('The firm (₹)', [['Creditors', owed], ['General reserve', reserve], [`Capital: ${a}`, at(capital, 0)], [`Capital: ${b}`, at(capital, 1)]], [['Bank', bank], ['Debtors', debts], ['Stock', stock], ['Machinery', plant]])),
        asked(balanceSheet(`The business of ${c} (₹)`, [['Creditors', owed2], ['Capital', mine]], [['Bank', bank2], ['Debtors', debts2], ['Stock', stock2], ['Machinery', plant2]])),
      ],
    },
    conventions: [`The consideration is settled by a capital account for ${c}.`, 'Capitals fluctuate, and the general reserve is divided before the absorption.'],
    checkpoints: [
      money('price', `Consideration for the business of ${c}`, price, 'Agreed values of what the firm takes, goodwill too, less the creditors.'),
      money('gain', `Profit on realisation of ${c}`, price - book, 'The bank balance is on neither side.', (x) => (x.price ?? 0) - book),
      money('first', `Capital of ${a} after all entries`, at(closing, 0), 'Three items of the old firm are shared in the old ratio.'),
      money('second', `Capital of ${b} after all entries`, at(closing, 1), 'Two of the items raise the capital, and one lowers it.', (x) => at(capital, 1) + (((x.first ?? 0) - at(capital, 0)) * at(o, 1)) / at(o, 0)),
      money('total', 'Total of the balance sheet', total, 'Capitals of three partners, and the creditors of both businesses.', (x) => (x.first ?? 0) + (x.second ?? 0) + (x.price ?? 0) + owed + owed2),
    ],
    answer: [
      { text: '**(a)**', tables: [account(`Realisation Account (${c})`, ['₹'], [['To Machinery', plant2], ['To Stock', stock2], ['To Debtors', debts2], ['To Capital, profit', price - book]], [['By Creditors', owed2], ['By the firm, consideration', price]] as Entry[])] },
      {
        text: '**(b)**',
        tables: [journal('Journal of the firm, 1 April 2026', [
          { dr: [['General Reserve', reserve]], cr: [[`${a}’s Capital`, at(res, 0)], [`${b}’s Capital`, at(res, 1)]], why: `reserve divided ${ratioText(o)}` },
          { dr: [['Goodwill', good]], cr: [['Stock', fall], [`${a}’s Capital`, at(up, 0)], [`${b}’s Capital`, at(up, 1)]], why: `goodwill raised and stock written down, ${ratioText(o)}` },
          { dr: [['Machinery', plant2], ['Stock', stockAt], ['Debtors', debts2], ['Goodwill', good2]], cr: [['Creditors', owed2], [`${c}’s Capital`, price]], why: `business of ${c} taken over` },
        ])],
      },
      {
        text: '**(c)**',
        tables: [balanceSheet('Balance sheet of the firm on 1 April 2026', [['Creditors', owed + owed2], [`Capital: ${a}`, at(closing, 0)], [`Capital: ${b}`, at(closing, 1)], [`Capital: ${c}`, price]], [['Bank', bank], ['Debtors', debts + debts2], ['Stock', stock - fall + stockAt], ['Machinery', plant + plant2], ['Goodwill', good + good2]])],
      },
      {
        text: [
          '**Working notes**',
          `1. Consideration: ${inr(plant2)} + ${inr(stockAt)} + ${inr(debts2)} + ${inr(good2)} − ${inr(owed2)} = ${inr(price)}.`,
          `2. Gain of ${a} and ${b}: ${inr(good)} − ${inr(fall)} = ${inr(good - fall)}, shared ${ratioText(o)}.`,
          `3. ${c} closes the old books by paying out the bank balance of ${inr(bank2)} and moving ${inr(price)} to the firm.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Consideration of ${inr(price)}, without the bank balance`),
      step(1, `Realisation Account with book values and a profit of ${inr(price - book)}`),
      step(1, `Reserve of ${inr(reserve)} divided in the old ratio`),
      step(1, 'Goodwill of the firm and the fall of the stock shared by the two old partners'),
      step(1, `Business of ${c} entered at agreed values, with a credit to the new capital account`),
      step(1, `Capitals of ${inr(at(closing, 0))} and ${inr(at(closing, 1))}`),
      step(1, `Balance sheet with both sides at ${inr(total)}`),
    ],
    watch: [
      `Only the books of ${c} are closed. The firm goes on and needs no Realisation Account.`,
      `${c} has no part in the goodwill of the firm, its reserve or the fall of its stock.`,
      'The old capital of the sole trader is not the new one. The consideration is.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b, c] = [.../^(\w+) and (\w+) are .*? business of (\w+), a sole/.exec(s.prompt.text) ?? []].slice(1);
  const f = (l: string) => sheetFigure(s, l);
  const g = (l: string) => sheetFigure(s, l, 1);
  const o = ratioIn(s);
  const [good, good2] = [grab(s, /so far, is ₹ ([\d,]+)/), grab(s, /for the firm and ₹ ([\d,]+)/)];
  const fall = after(s, 'stock of the firm is worth');
  const at2 = after(s, `stock of ${c} is taken over at`);
  // The gain of the trader: goodwill less the fall of the stock.
  const gain = good2 - (g('Stock') - at2);
  const price = g('Capital') - g('Bank') + gain;
  const more = f('General reserve') + good - fall;
  const [x, y] = [f(`Capital: ${a}`) + part(more, o, 0), f(`Capital: ${b}`) + part(more, o, 1)];
  const assets = ['Debtors', 'Machinery'].reduce((t, l) => t + f(l) + g(l), 0) + f('Bank') + f('Stock') - fall + at2 + good + good2;
  return agrees(s, r2({ price, gain, first: x, second: y, total: assets }));
}

export const absorbUnit = unitsFor('A48')(2, 'A firm absorbs a sole trader', 'A Realisation Account, a journal and a balance sheet', { build, verify });
