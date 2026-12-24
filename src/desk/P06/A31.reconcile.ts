/** A31.d1 and d2: amended cash book and reconciliation statement, once with money in the bank and once with an overdraft. */
import { amendedBalance, passBookBalance } from '@/engine/accounting/bankReconciliation';
import { BANK_HIGH, BANK_LOW, drawItems, OWN_DOWN, OWN_UP, readItem, type Item } from '@/generators/A/A31.items';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, listed, money, pickTrader, statement } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const LETTERS = ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)', '(g)'];
type Lettered = Item & { letter: string };

const say = (x: number) => (x > 0 ? `a debit balance of ${inr(x)}` : `an overdraft of ${inr(-x)}`);
const sayPass = (x: number) => (x > 0 ? `a credit balance of ${inr(x)}` : `an overdraft of ${inr(-x)}`);
const size = Math.abs;

function build(rng: Rng, overdraft: boolean): DeskSheet | null {
  const items: Lettered[] = rng
    .shuffle([...drawItems(rng, OWN_DOWN, 2), ...drawItems(rng, OWN_UP, overdraft ? 1 : 2), ...drawItems(rng, BANK_HIGH, 1), ...drawItems(rng, BANK_LOW, overdraft ? 2 : 1)])
    .map((i, k) => ({ ...i, letter: LETTERS[k] as string }));
  const start = overdraft ? -rng.step(12_000, 45_000, 500) : rng.step(35_000, 90_000, 500);
  const [mid, end] = [amendedBalance(start, items), passBookBalance(start, items)];
  const pick = (test: (i: Lettered) => boolean) => items.filter(test);
  const [ups, downs] = [pick((i) => i.own > 0), pick((i) => i.own < 0)];
  const [adds, lesses] = [pick((i) => i.bank < 0), pick((i) => i.bank > 0)];
  const total = (xs: Lettered[]) => xs.reduce((s, i) => s + size(i.own + i.bank), 0);
  const all = items.map((i) => size(i.own + i.bank));
  if (new Set(all).size < all.length || !clean(...all) || (overdraft ? mid > -3000 || end > -3000 : mid < 8000 || end < 8000) || size(mid - end) < 1000) return null;
  const firm = pickTrader(rng);
  const names = (xs: Lettered[]) => xs.map((i) => i.letter).sort().join(', ');
  const [up, down, add, less] = [total(ups), total(downs), total(adds), total(lesses)];
  if (new Set([up, down, add, less, size(mid), size(end)]).size < 6) return null;
  const dr: [string, number][] = [...(start > 0 ? [['To Balance b/d', start] as [string, number]] : []), ...ups.map((i): [string, number] => [`${i.letter} To ${i.account} A/c`, i.own]), ...(mid < 0 ? [['To Balance c/d (overdraft)', -mid] as [string, number]] : [])];
  const cr: [string, number][] = [...(start < 0 ? [['By Balance b/d (overdraft)', -start] as [string, number]] : []), ...downs.map((i): [string, number] => [`${i.letter} By ${i.account} A/c`, -i.own]), ...(mid > 0 ? [['By Balance c/d', mid] as [string, number]] : [])];
  const nature = overdraft ? 'Overdraft' : 'Balance';
  return {
    prompt: {
      text: `The bank column of the cash book of ${firm} shows ${say(start)} on 31 March 2026. The pass book shows a different amount. A comparison brings out the facts below.\n\nPrepare the amended cash book${overdraft ? ', the journal entries for it' : ''} and a bank reconciliation statement on 31 March 2026. ${overdraft ? 'What amount is shown in the balance sheet, and on which side?' : 'Explain in one line for each side why some facts stay out of the cash book.'}`,
      tables: [listed(['Fact', 'What was found'], items.map((i) => [i.letter, i.text] as const))],
    },
    conventions: ['Bills and premiums belong to the business.', ...(overdraft ? ['In the journal, name customers, suppliers and acceptors by those words.'] : [])],
    checkpoints: [
      money('up', 'Corrections that raise the balance of the cash book', up, 'Look for money that the bank received or kept for the firm, and payments entered too high.'),
      money('down', 'Corrections that lower the balance of the cash book', down, 'Look for payments by the bank that are missing, and receipts that did not come in.'),
      money('mid', `${nature} in the amended cash book`, size(mid), overdraft ? 'Payments make an overdraft larger.' : 'Opening balance, with both groups of corrections.', (o) => size(start + (o.up ?? 0) - (o.down ?? 0))),
      money('late', overdraft ? 'Items of the bank that make its overdraft larger' : 'Items of the bank that make the pass book higher', overdraft ? less : add, overdraft ? 'The bank has not credited them, or has charged them by mistake.' : 'The bank has not yet paid them, or has credited them by mistake.'),
      money('end', `${nature} in the pass book`, size(end), 'Go from the amended balance through the items that the bank has still to clear.', (o) => size((overdraft ? -1 : 1) * (o.mid ?? 0) + (overdraft ? add - (o.late ?? 0) : (o.late ?? 0) - less))),
    ],
    answer: [
      { text: `**1. Amended cash book**\n\nCorrections on the debit side: ${inr(up)}. Corrections on the credit side: ${inr(down)}.`, tables: [account('Cash book, bank column only, 31 March 2026', ['₹'], dr, cr)] },
      ...(overdraft
        ? [{
            text: '**2. Journal**',
            tables: [
              journal(`Journal of ${firm}, 31 March 2026`, [...ups, ...downs].map((i) => (i.own > 0
                ? { on: i.letter, dr: [['Bank', i.own]], cr: [[i.account, i.own]], being: i.short.charAt(0).toLowerCase() + i.short.slice(1) }
                : { on: i.letter, dr: [[i.account, -i.own]], cr: [['Bank', -i.own]], being: i.short.charAt(0).toLowerCase() + i.short.slice(1) }))),
            ],
          }]
        : []),
      {
        text: `**${overdraft ? 3 : 2}. Bank reconciliation statement on 31 March 2026**\n\nThe items of the bank make ${overdraft ? `its overdraft ${inr(less)} larger and ${inr(add)} smaller` : `the pass book ${inr(add)} higher and ${inr(less)} lower`}.`,
        tables: [
          statement('From the amended cash book to the pass book', overdraft
            ? [
                ['Overdraft in the amended cash book', -mid],
                ...lesses.map((i) => [`Add: ${i.short.charAt(0).toLowerCase() + i.short.slice(1)} ${i.letter}`, i.bank] as const),
                ...adds.map((i) => [`Less: ${i.short.charAt(0).toLowerCase() + i.short.slice(1)} ${i.letter}`, i.bank] as const),
                ['**Overdraft in the pass book**', -end],
              ]
            : [
                ['Balance in the amended cash book', mid],
                ...adds.map((i) => [`Add: ${i.short.charAt(0).toLowerCase() + i.short.slice(1)} ${i.letter}`, -i.bank] as const),
                ...lesses.map((i) => [`Less: ${i.short.charAt(0).toLowerCase() + i.short.slice(1)} ${i.letter}`, -i.bank] as const),
                ['**Balance in the pass book**', end],
              ]),
        ],
      },
      {
        text: overdraft
          ? `**4. Balance sheet.** The amended cash book gives the amount: ${say(mid)}, shown among the current liabilities. The pass book shows ${sayPass(end)}, but this includes items that the bank has still to clear.`
          : `**3. Why the facts are divided**\n- ${names([...ups, ...downs])}: the bank is right and the cash book is not, so the cash book is amended.\n- ${names([...adds, ...lesses])}: the entries of the cash book stand as they are. These items clear when the bank acts, so they appear only in the statement.\n\nThe balance sheet shows ${inr(mid)}, the balance of the amended cash book.`,
      },
    ],
    guide: [
      step(1, `Balance of ${inr(size(start))} brought down on the ${overdraft ? 'credit' : 'debit'} side`),
      step(1, `Receipts and reductions of ${inr(up)} on the debit side: ${names(ups)}`),
      step(1, `Payments of ${inr(down)} on the credit side: ${names(downs)}`),
      step(1, `Amended ${overdraft ? 'overdraft' : 'balance'} of ${inr(size(mid))}`),
      ...(overdraft ? [step(1, 'Journal entries with narrations, each with Bank on the correct side')] : [step(0.5, 'Facts that wait for the bank kept out of the cash book'), step(0.5, 'The reason for the division in one line each')]),
      step(1, `Statement that takes ${names([...adds, ...lesses])} in the right direction`),
      step(1, overdraft ? `Overdraft in the pass book of ${inr(-end)}, and the balance sheet amount among current liabilities` : `Balance in the pass book of ${inr(end)}`),
    ],
    watch: [
      overdraft ? 'Bring the overdraft down on the credit side. It is a debt to the bank.' : 'Do not enter cheques on their way in the amended cash book. They are entered already.',
      'A mistake of the bank never changes the cash book.',
      overdraft ? 'In the statement the signs turn round: what lowers a balance in the firm’s favour makes an overdraft larger.' : 'Head the statement with its date. It is true for that day only.',
    ],
  };
}

function verify(s: DeskSheet, overdraft: boolean): boolean {
  const start = grab(s, overdraft ? /shows an overdraft of ₹ ([\d,]+)/ : /shows a debit balance of ₹ ([\d,]+)/) * (overdraft ? -1 : 1);
  const read = (s.prompt.tables?.[0]?.rows ?? []).map((r) => readItem(r[1] ?? '') ?? { own: NaN, bank: NaN });
  const sum = (f: (i: { own: number; bank: number }) => number) => read.reduce((a, i) => a + f(i), 0);
  const [up, down] = [sum((i) => Math.max(0, i.own)), sum((i) => Math.max(0, -i.own))];
  const mid = start + up - down;
  const end = mid - sum((i) => i.bank);
  return agrees(s, { up, down, mid: size(mid), late: overdraft ? sum((i) => Math.max(0, i.bank)) : sum((i) => Math.max(0, -i.bank)), end: size(end) });
}

const unit = unitsFor('A31');
export const debitUnit = unit(1, 'Amended cash book with money in the bank', 'Amended cash book, reconciliation statement and the reason for the split', { build: (rng) => build(rng, false), verify: (s) => verify(s, false) });
export const overdraftUnit = unit(2, 'Amended cash book with an overdraft', 'Amended cash book, journal, reconciliation statement and balance sheet', { build: (rng) => build(rng, true), verify: (s) => verify(s, true) });
