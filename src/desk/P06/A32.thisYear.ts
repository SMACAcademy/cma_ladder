/** A32.d1: errors found before the final accounts: journal, a Suspense Account that does not close, and the corrected profit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { firstDay, grab, journal, line, listed, money, pickPeople, pickTrader, statement } from './A29.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [supplier, customer, dealer] = pickPeople(rng, 3) as [string, string, string];
  const back = rng.step(2300, 7900, 100);
  const backWrong = back + 100 * rng.pick([-9, 9, 18, -18]);
  const page = rng.step(41_000, 68_000, 1000);
  const pageWrong = page - rng.pick([900, 1800, 2700, 3600]);
  const months = rng.pick([3, 6, 9]);
  const furniture = rng.step(12_000, 36_000, 4000);
  const dep = (furniture * 10 * months) / 1200;
  const disc = rng.step(600, 1900, 50);
  const cheque = rng.step(4000, 14_000, 500);
  const left = rng.step(400, 2400, 100);
  const draft = rng.step(1_20_000, 2_60_000, 5000);
  const sales = page - pageWrong;
  const suppliers = back + backWrong;
  const opening = left - sales + suppliers + 2 * disc;
  const profit = draft + sales + furniture - dep - 2 * disc + cheque;
  if (!clean(back, backWrong, dep, opening) || new Set([sales, left, disc, 2 * disc, dep]).size < 5) return null;
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `The trial balance of ${firm} on 31 March 2026 did not agree, and a Suspense Account was opened with a debit balance of ${inr(opening)}. The draft accounts show a net profit of ${inr(draft)}. The errors below are found before the final accounts are signed.\n\nPass journal entries to put them right, prepare the Suspense Account, and find the correct net profit. Have all the errors been found?`,
      tables: [
        listed(['Error', 'What was found'], [
          ['(a)', `Goods of ${inr(back)} sent back to ${supplier}, a supplier, were entered in the returns book, but posted to the credit of ${supplier} as ${inr(backWrong)}.`],
          ['(b)', `The total of a page of the sales book, ${inr(page)}, was carried forward as ${inr(pageWrong)}.`],
          ['(c)', `Furniture bought for the office on credit from ${dealer} on ${firstDay(months, 2025)} for ${inr(furniture)} was entered in the purchases book.`],
          ['(d)', `The discount column on the debit side of the cash book, ${inr(disc)}, was posted to the credit of Discount Received.`],
          ['(e)', `A cheque for ${inr(cheque)} from ${customer}, a customer, came back unpaid. Discount Allowed was debited with it.`],
        ]),
      ],
    },
    conventions: ['Furniture is depreciated at 10% a year on cost from the date of purchase. No depreciation has been charged on the furniture in (c).'],
    checkpoints: [
      money('supplier', `Amount posted to ${supplier}`, suppliers, 'Cancel the wrong credit, and then make the debit that is missing.'),
      money('discount', 'Amount taken out of suspense for (d)', 2 * disc, 'Two accounts lack a debit: Discount Allowed and Discount Received.'),
      money('dep', 'Depreciation of the furniture', dep, `Take ${months} months.`),
      money('left', 'Balance left in the Suspense Account', left, 'Opening balance and the debit for sales, less the two credits.', (o) => opening + sales - (o.supplier ?? 0) - (o.discount ?? 0)),
      money('profit', 'Correct net profit', profit, 'Sales, purchases, depreciation, both discount accounts and the cheque all matter.', (o) => draft + sales + furniture - (o.dep ?? 0) - (o.discount ?? 0) + cheque),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${firm}, 31 March 2026`, [
            { on: '(a)', dr: [[supplier, suppliers]], cr: [['Suspense', suppliers]], being: `return posted to the wrong side as ${inr(backWrong)}, now put right` },
            { on: '(b)', dr: [['Suspense', sales]], cr: [['Sales', sales]], being: 'page total of the sales book carried forward too low' },
            { on: '(c)', dr: [['Furniture', furniture]], cr: [['Purchases', furniture]], being: 'office furniture taken out of purchases' },
            { dr: [['Depreciation', dep]], cr: [['Furniture', dep]], being: `depreciation on it for ${months} months` },
            { on: '(d)', dr: [['Discount Allowed', disc], ['Discount Received', disc]], cr: [['Suspense', 2 * disc]], being: 'discount allowed that had been credited to discount received' },
            { on: '(e)', dr: [[customer, cheque]], cr: [['Discount Allowed', cheque]], being: 'cheque returned unpaid, charged back to the customer' },
          ]),
        ],
      },
      {
        text: '**2. Suspense Account**',
        tables: [account('Suspense Account', ['₹'], [['To Balance b/d', opening], ['To Sales A/c (b)', sales]], [[`By ${supplier} A/c (a)`, suppliers], ['By Discount Allowed A/c (d)', disc], ['By Discount Received A/c (d)', disc], ['By Balance c/d', left]])],
      },
      {
        text: '**3. Correct net profit**',
        tables: [
          statement('Statement of corrected profit', [
            ['Net profit in the draft accounts', draft],
            ['Add: sales carried forward too low (b)', sales],
            ['Add: furniture taken out of purchases (c)', furniture],
            ['Add: cheque taken out of Discount Allowed (e)', cheque],
            ['Less: depreciation of the furniture (c)', -dep],
            ['Less: discount, in two accounts (d)', -2 * disc],
            ['**Correct net profit**', profit],
          ]),
        ],
      },
      { text: `**4. Have all the errors been found?** No. The Suspense Account still has a debit balance of ${inr(left)}, so at least one error in a single account remains. The balance is shown on the assets side of the balance sheet until the search ends. Error (a) changes no profit, as it touches only the supplier.` },
    ],
    guide: [
      step(1, `(a) ${supplier} debited with ${inr(suppliers)}, both amounts together`),
      step(0.5, `(b) Sales credited with ${inr(sales)}`),
      step(1, `(c) Furniture debited in place of Purchases, and depreciation of ${inr(dep)} charged`),
      step(1, `(d) Both discount accounts debited with ${inr(disc)} each`),
      step(0.5, `(e) ${customer} debited and Discount Allowed credited with ${inr(cheque)}`),
      step(1, `Suspense Account with the opening balance on the debit side and ${inr(left)} carried down`),
      step(1, `Correct net profit of ${inr(profit)}, with each step shown`),
      step(0.5, 'A narration under each entry'),
      step(0.5, 'The conclusion that a one-sided error is still to be found'),
    ],
    watch: [
      'A posting on the wrong side is corrected by both amounts added, not by their difference.',
      'Errors (c) and (e) have a debit and a credit. They do not enter the Suspense Account.',
      'Do not force the Suspense Account to close. A balance that remains is part of the answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, aw] = line(s, '(a)') as [number, number];
  const [b, bw] = line(s, '(b)') as [number, number];
  const c = line(s, '(c)')[0] as number;
  const months = { January: 3, October: 6, July: 9 }[/on 1 (\w+) 20/.exec(s.prompt.tables?.[0]?.rows[2]?.[1] ?? '')?.[1] as 'July'];
  const d = line(s, '(d)')[0] as number;
  const e = line(s, '(e)')[0] as number;
  const dep = (c / 120) * months;
  const left = grab(s, /debit balance of ₹ ([\d,]+)/) - a - aw + (b - bw) - d - d;
  const profit = grab(s, /net profit of ₹ ([\d,]+)/) + (b - bw) + c - dep - 2 * d + e;
  return left > 0 && s.answer[3]?.text.includes(num(left)) === true && agrees(s, { supplier: a + aw, discount: 2 * d, dep, left, profit });
}

export const thisYearUnit = unitsFor('A32')(1, 'Errors found before the final accounts', 'Journal, Suspense Account and corrected net profit', { build, verify });
