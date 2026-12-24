/** A58.d1 and A58.d2: goods taken back in full, in the books of both parties, and goods taken back in part. */
import type { Rng } from '@/generators/rng';
import { pickPlan } from '@/generators/A/A57.shared';
import type { DeskSheet } from '../types';
import { grab, inText, money } from './A60.kit';
import { ENDS, YEARS, accountName, extract, pickBuyer, pickGoods, pickSeller, the, yearly } from './A57.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A58');
const TWO = YEARS.slice(0, 2);
const INTEREST_NOTE = 'Interest is charged at the end of each year on the cash price still owed.';

// ---------------------------------------------------------------- d1: full repossession

function buildFull(rng: Rng): DeskSheet | null {
  const p = pickPlan(rng, 3);
  const d = rng.pick([10, 15, 20]);
  const [a, b] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
  const [x, y] = p.pay as [number, number, number];
  const wear1 = (p.cash * d) / 100;
  const wear2 = ((p.cash - wear1) * d) / 100;
  const book = p.cash - wear1 - wear2;
  const debt = b.open + b.interest;
  const loss = book - debt;
  const repairs = rng.step(4000, 16_000, 500);
  const result = rng.step(5000, 24_000, 500) * (rng.bool() ? 1 : -1);
  const sold = debt + repairs + result;
  if (!clean(wear1, wear2, loss) || loss < 5000) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];
  const name = accountName(goods);
  const gain = result > 0;

  return {
    prompt: {
      text: `On 1 April 2023 ${buyer} took ${goods} with a cash price of ${inr(p.cash)} on hire purchase from ${seller}. ${inr(p.down)} was paid on delivery and ${inr(x)} on 31 March 2024. The instalment of ${inr(y)}, due on 31 March 2025, was not paid, and ${seller} took back ${the(goods)} on that day in full settlement. In the next year ${seller} spent ${inr(repairs)} on repairs and sold it for ${inr(sold)} in cash.\n\n(a) In the books of ${buyer}, prepare the ${name} Account and the account of ${seller}.\n(b) In the books of ${seller}, prepare the account of ${buyer} and the Goods Repossessed Account.`,
    },
    conventions: [
      `${INTEREST_NOTE} The rate is ${p.rate}% a year.`,
      `${buyer} records the full cash price on delivery and depreciates at ${d}% a year on the reducing balance. A full year is charged for 2024-25.`,
      `${seller} takes the goods in at the sum due on that day. Both close their books on 31 March.`,
    ],
    checkpoints: [
      money('debt', 'Sum due on 31 March 2025', debt, 'Two years of interest have been charged and one instalment has been paid.'),
      money('book', `${name} on 31 March 2025, after depreciation`, book, 'Work the second year on what the first has left.'),
      money('loss', 'Loss of the buyer on giving up the goods', loss, 'What is given up, less what is cancelled.', (own) => (own.book ?? 0) - (own.debt ?? 0)),
      money('resale', 'Profit or loss on the resale (amount)', Math.abs(result), 'Set the sale price against the value taken in and the repairs.', (own) => Math.abs(sold - repairs - (own.debt ?? 0))),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Interest for 2023-24: (${num(p.cash)} − ${num(p.down)}) × ${p.rate}% = ${inr(a.interest)}. Owed after the instalment: ${inr(b.open)}.`,
          `2. Interest for 2024-25: ${num(b.open)} × ${p.rate}% = ${inr(b.interest)}. Due on 31 March 2025: ${inr(debt)}.`,
          `3. Depreciation: ${inr(wear1)}, then ${num(p.cash - wear1)} × ${d}% = ${inr(wear2)}. Book value on 31 March 2025: ${inr(book)}.`,
        ].join('\n'),
      },
      {
        text: `**(a) Books of ${buyer}**`,
        tables: [
          yearly(`${name} Account`, TWO, [['To Balance b/d, 1 April', null, p.cash - wear1], [`To ${seller} A/c, 1 April`, p.cash, null]], [['By Depreciation A/c, 31 March', wear1, wear2], [`By ${seller} A/c, 31 March`, null, debt], ['By Profit and Loss A/c, loss, 31 March', null, loss], ['By Balance c/d, 31 March', p.cash - wear1, null]]),
          yearly(`${seller} Account`, TWO, [['To Bank A/c, 1 April', p.down, null], ['To Bank A/c, 31 March', x, null], [`To ${name} A/c, 31 March`, null, debt], ['To Balance c/d, 31 March', b.open, null]], [['By Balance b/d, 1 April', null, b.open], [`By ${name} A/c, 1 April`, p.cash, null], ['By Interest A/c, 31 March', a.interest, b.interest]]),
        ],
      },
      {
        text: `**(b) Books of ${seller}**`,
        tables: [
          yearly(`${buyer} Account`, TWO, [['To Balance b/d, 1 April', null, b.open], ['To Hire Purchase Sales A/c, 1 April', p.cash, null], ['To Interest A/c, 31 March', a.interest, b.interest]], [['By Bank A/c, 1 April', p.down, null], ['By Bank A/c, 31 March', x, null], ['By Goods Repossessed A/c, 31 March', null, debt], ['By Balance c/d, 31 March', b.open, null]]),
          yearly('Goods Repossessed Account', YEARS.slice(1), [['To Balance b/d, 1 April', null, debt], [`To ${buyer} A/c, 31 March`, debt, null], ['To Bank A/c, repairs', null, repairs], ['To Profit and Loss A/c, profit', null, gain ? result : 0]], [['By Bank A/c, sale', null, sold], ['By Profit and Loss A/c, loss', null, gain ? 0 : -result], ['By Balance c/d, 31 March', debt, null]]),
        ],
      },
    ],
    guide: [
      step(1, `Interest of ${inr(a.interest)} and ${inr(b.interest)}, the second although it was not paid`),
      step(1, `${name} Account with depreciation for both years`),
      step(1, `Debt of ${inr(debt)} transferred from the seller’s account to the ${name} Account`),
      step(1, `Loss of ${inr(loss)} charged to Profit and Loss`),
      step(1, `Seller: buyer’s account closed by transferring ${inr(debt)} to Goods Repossessed`),
      step(1, 'Goods Repossessed carried to the next year and debited with the repairs'),
      step(1, `Sale credited, and the ${gain ? 'profit' : 'loss'} of ${inr(Math.abs(result))} taken to Profit and Loss`),
    ],
    watch: [
      'Charge interest for 2024-25 before you settle the debt. The missed instalment does not stop it.',
      'The buyer’s loss is not the sum of the payments made.',
      'Repairs go to the Goods Repossessed Account, not to general expenses.',
    ],
  };
}

function verifyFull(s: DeskSheet): boolean {
  const [cash, down, x, , repairs, sold] = inText(s) as [number, number, number, number, number, number];
  const r = grab(s, /rate is (\d+)% a year/) / 100;
  const d = grab(s, /depreciates at (\d+)%/) / 100;
  const debt = (cash - down) * (1 + r) ** 2 - x * (1 + r);
  const book = cash * (1 - d) ** 2;
  return agrees(s, { debt, book, loss: book - debt, resale: Math.abs(sold - repairs - debt) });
}

export const fullUnit = unitOf(1, 'Goods taken back in full', 'Two accounts in the buyer’s books and two in the seller’s, up to the resale', { build: buildFull, verify: verifyFull });

// ---------------------------------------------------------------- d2: partial repossession

const COUNT = ['none', 'one', 'two', 'three', 'four', 'five'] as const;
const RATES = [[10, 20], [10, 25], [10, 30], [15, 25], [15, 30], [20, 30]] as const;

function buildPartial(rng: Rng): DeskSheet | null {
  const n = rng.int(3, 5);
  const back = rng.int(1, n - 1);
  const [mine, theirs] = rng.pick(RATES);
  const r = rng.pick([8, 10, 12]);
  const each = rng.step(60_000, 1_60_000, 20_000);
  const cash = n * each;
  const down = 10_000 * Math.round((cash * 0.2) / 10_000);
  const p1 = 10_000 * Math.round(((cash - down) * (0.28 + 0.1 * rng.next())) / 10_000);
  const open = cash - down;
  const i1 = (open * r) / 100;
  const paid = p1 + i1;
  const mid = open - p1;
  const i2 = (mid * r) / 100;
  const debt = mid + i2;
  const wear1 = (cash * mine) / 100;
  const wear2 = ((cash - wear1) * mine) / 100;
  const book = (k: number, d: number) => (k * each * (100 - d) ** 2) / 10_000;
  const agreed = book(back, theirs);
  const loss = book(back, mine) - agreed;
  const kept = book(n - back, mine);
  const left = debt - agreed;
  if (!clean(i1, i2, wear1, wear2, agreed, loss, kept) || left < 20_000) return null;
  const [buyer, seller] = [pickBuyer(rng), pickSeller(rng)];

  return {
    prompt: {
      text: `On 1 April 2023 ${buyer} bought ${COUNT[n]} like machines on hire purchase from ${seller}. The cash price was ${inr(each)} for each machine. ${inr(down)} was paid on delivery and ${inr(paid)} on 31 March 2024. The instalment due on 31 March 2025 was not paid. On that day ${seller} took back ${COUNT[back]} of the machines and left the rest with ${buyer}.\n\nIn the books of ${buyer}, prepare the Machinery Account and the account of ${seller} for both years, and show how they appear in the Balance Sheet on 31 March 2025.`,
    },
    conventions: [
      `${INTEREST_NOTE} The rate is ${r}% a year.`,
      `${buyer} records the full cash price on delivery and depreciates at ${mine}% a year on the reducing balance.`,
      `By agreement, the machines taken back are valued at cash price less ${theirs}% a year on the reducing balance.`,
      'Interest and depreciation are charged for the full year to 31 March 2025.',
    ],
    checkpoints: [
      money('debt', 'Owed on 31 March 2025, before the machines are taken back', debt, 'The interest of the unpaid year is part of it.'),
      money('agreed', 'Value allowed for the machines taken back', agreed, 'Use the rate that both sides have agreed.'),
      money('loss', 'Loss on the machines taken back', loss, 'Compare two values of the same machines on the same day.', (own) => book(back, mine) - (own.agreed ?? 0)),
      money('left', 'Still owed to the seller', left, 'The machines have paid a part of the debt.', (own) => (own.debt ?? 0) - (own.agreed ?? 0)),
      money('kept', 'Machines kept, at book value', kept, 'Nothing has changed for these machines.'),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Cash price: ${n} × ${num(each)} = ${inr(cash)}. Owed after delivery: ${inr(open)}.`,
          `2. Interest for 2023-24: ${num(open)} × ${r}% = ${inr(i1)}. Owed on 1 April 2024: ${num(open)} + ${num(i1)} − ${num(paid)} = ${inr(mid)}.`,
          `3. Interest for 2024-25: ${num(mid)} × ${r}% = ${inr(i2)}. Owed on 31 March 2025: ${inr(debt)}.`,
        ].join('\n'),
        tables: [
          extract('Machines taken back', [
            [`Cash price, ${back} × ${num(each)}`, back * each, back * each],
            ['Less: Depreciation for 2023-24', -(back * each * mine) / 100, -(back * each * theirs) / 100],
            ['Less: Depreciation for 2024-25', -(back * each * (100 - mine) * mine) / 10_000, -(back * each * (100 - theirs) * theirs) / 10_000],
            ['**Value on 31 March 2025**', book(back, mine), agreed],
          ], [`Books, ${mine}% ₹`, `Agreed, ${theirs}% ₹`]),
        ],
      },
      { text: `Loss: ${num(book(back, mine))} − ${num(agreed)} = ${inr(loss)}. It is charged to Profit and Loss.` },
      {
        text: `**Ledger of ${buyer}**`,
        tables: [
          yearly('Machinery Account', TWO, [['To Balance b/d, 1 April', null, cash - wear1], [`To ${seller} A/c, 1 April`, cash, null]], [['By Depreciation A/c, 31 March', wear1, wear2], [`By ${seller} A/c, machines taken back, 31 March`, null, agreed], ['By Profit and Loss A/c, loss, 31 March', null, loss], ['By Balance c/d, 31 March', cash - wear1, kept]]),
          yearly(`${seller} Account`, TWO, [['To Bank A/c, 1 April', down, null], ['To Bank A/c, 31 March', paid, null], ['To Machinery A/c, machines taken back, 31 March', null, agreed], ['To Balance c/d, 31 March', mid, left]], [['By Balance b/d, 1 April', null, mid], ['By Machinery A/c, 1 April', cash, null], ['By Interest A/c, 31 March', i1, i2]]),
        ],
      },
      {
        text: '**Balance Sheet**',
        tables: [extract(`Balance Sheet on ${ENDS[1]} (extract)`, [['**Liabilities:** Owed to the seller on hire purchase', left], [`**Assets:** Machinery, ${COUNT[n - back]} ${n - back === 1 ? 'machine' : 'machines'} at cash price`, (n - back) * each], ['Less: Depreciation to date', kept - (n - back) * each], ['**Machinery, net**', kept]])],
      },
    ],
    guide: [
      step(1, `Interest of ${inr(i1)} and ${inr(i2)}`),
      step(1, `Depreciation of ${inr(wear1)} and ${inr(wear2)} on all the machines`),
      step(1, `Agreed value of ${inr(agreed)}`),
      step(1, `Loss of ${inr(loss)}`),
      step(1, `Machinery Account credited with the agreed value and the loss, balance ${inr(kept)}`),
      step(1, `Seller’s account debited with the agreed value, balance ${inr(left)}`),
      step(1, 'Balance Sheet with the machines kept and the debt that is left'),
    ],
    watch: [
      'Debit the seller with the agreed value, not with the book value.',
      'All the machines were in use until 31 March 2025, so depreciate all of them for that year.',
      'Do not touch the value of the machines that stay.',
    ],
  };
}

function verifyPartial(s: DeskSheet): boolean {
  const [each, down, paid] = inText(s) as [number, number, number];
  const m = /bought (\w+) like machines[^]*took back (\w+) of the/.exec(s.prompt.text);
  const [n, back] = [COUNT.indexOf(m?.[1] as 'one'), COUNT.indexOf(m?.[2] as 'one')];
  const r = grab(s, /rate is (\d+)% a year/) / 100;
  const mine = 1 - grab(s, /depreciates at (\d+)%/) / 100;
  const theirs = 1 - grab(s, /cash price less (\d+)%/) / 100;
  const debt = ((n * each - down) * (1 + r) - paid) * (1 + r);
  const agreed = back * each * theirs ** 2;
  return agrees(s, { debt, agreed, loss: back * each * mine ** 2 - agreed, left: debt - agreed, kept: (n - back) * each * mine ** 2 });
}

export const partialUnit = unitOf(2, 'Goods taken back in part', 'Machinery Account, seller’s account and a Balance Sheet extract', { build: buildPartial, verify: verifyPartial });
