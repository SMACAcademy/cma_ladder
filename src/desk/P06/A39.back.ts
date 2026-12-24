/** A39.d2: a Receipts and Payments Account prepared back from the Income and Expenditure Account and the balances at both ends. */
import { subscriptionsReceived } from '@/engine/accounting/clubAccounts';
import { pickClub } from '@/generators/A/A39.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, read, twoSided } from './A38.kit';
import { account, agrees, inr, num, step, unitsFor, type Entry } from './kit';

const I = {
  subs: 'Income: subscriptions', entrance: 'Income: entrance fees, one half', share: 'Income: transfer from the Life Membership Fund', hire: 'Income: hire of the hall',
  salaries: 'Expenditure: salaries', printing: 'Expenditure: printing and postage', insurance: 'Expenditure: insurance', worn: 'Expenditure: depreciation of furniture', loss: 'Expenditure: loss on old furniture sold', surplus: 'Surplus',
} as const;
const B = {
  furniture: 'Furniture', due: 'Subscriptions due', prepaid: 'Prepaid insurance', bank: 'Bank', life: 'Life Membership Fund', ahead: 'Subscriptions received in advance', owing: 'Outstanding salaries', printers: 'Due to printers',
} as const;
type IK = keyof typeof I;
type BK = Exclude<keyof typeof B, 'bank'>;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const i: Record<IK, number> = {
    subs: k(1_80_000, 2_60_000, 1000), entrance: k(6000, 16_000), share: k(4000, 12_000), hire: k(20_000, 60_000),
    salaries: k(1_10_000, 1_80_000, 1000), printing: k(16_000, 34_000), insurance: k(8000, 18_000), worn: k(8000, 20_000), loss: k(1000, 5000), surplus: 0,
  };
  i.surplus = i.subs + i.entrance + i.share + i.hire - i.salaries - i.printing - i.insurance - i.worn - i.loss;
  const start: Record<BK, number> = { furniture: k(90_000, 1_60_000, 1000), due: k(8000, 20_000), prepaid: k(1500, 6000), life: k(60_000, 1_20_000, 1000), ahead: k(2000, 9000), owing: k(3000, 12_000), printers: k(2000, 9000) };
  const bank0 = k(14_000, 50_000);
  const book = k(6000, 16_000);
  const sold = book - i.loss;
  const [bought, fees] = [k(24_000, 60_000, 1000), k(20_000, 60_000, 5000)];
  const end: Record<BK, number> = {
    furniture: start.furniture - book + bought - i.worn, due: k(8000, 20_000), prepaid: k(1500, 6000), life: start.life + fees - i.share, ahead: k(2000, 9000), owing: k(3000, 12_000), printers: k(2000, 9000),
  };
  const subs = subscriptionsReceived(i.subs, { dueStart: start.due, dueEnd: end.due, aheadStart: start.ahead, aheadEnd: end.ahead, writtenOff: 0 });
  const paid = { salaries: i.salaries + start.owing - end.owing, printing: i.printing + start.printers - end.printers, insurance: i.insurance - start.prepaid + end.prepaid };
  const received = subs + 2 * i.entrance + i.hire + fees + sold;
  const bank1 = bank0 + received - paid.salaries - paid.printing - paid.insurance - bought;
  const fund0 = start.furniture + start.due + start.prepaid + bank0 - start.life - start.ahead - start.owing - start.printers;
  const total = end.furniture + end.due + end.prepaid + bank1;
  if (sold < 1500 || i.surplus < 8000 || bank1 < 15_000 || fund0 < 40_000 || subs === i.subs || paid.salaries === i.salaries) return null;
  const club = pickClub(rng);

  const sides: [Entry[], Entry[]] = [
    [
      ['To Balance b/d', bank0], ['To Subscriptions', subs], ['To Entrance fees', 2 * i.entrance], ['To Life membership fees', fees], ['To Hire of the hall', i.hire], ['To Sale of old furniture', sold],
    ],
    [['By Salaries', paid.salaries], ['By Printing and postage', paid.printing], ['By Insurance', paid.insurance], ['By Furniture', bought], ['By Balance c/d', bank1]],
  ];

  return {
    prompt: {
      text: `The cash book of ${club} for the year ended 31 March 2026 was damaged. The Income and Expenditure Account and the other balances are safe. Prepare the Receipts and Payments Account for the year and the balance sheet on 31 March 2026.`,
      tables: [
        listOf('Income and Expenditure Account for the year', (Object.keys(I) as IK[]).map((x) => [I[x], i[x]])),
        listOf('Balances', [...(['furniture', 'due', 'prepaid'] as BK[]).map((x): [string, number, number] => [B[x], start[x], end[x]]), ...(['life', 'ahead', 'owing', 'printers'] as BK[]).map((x): [string, number, number] => [B[x], start[x], end[x]])], ['1 April 2025', '31 March 2026']),
      ],
    },
    conventions: [
      `The bank balance on 1 April 2025 was ${inr(bank0)}. All money passes through the bank.`,
      'One half of the entrance fees is income. The other half was added to the capital fund.',
      `Old furniture with a book value of ${inr(book)} was sold on 1 April 2025 for cash. New furniture was bought and paid for in the year.`,
      'New life members joined during the year. No subscriptions were written off.',
    ],
    checkpoints: [
      check('subs', 'Subscriptions received', subs, 'Income of the year, plus what was due at the start and paid ahead at the end, less the opposite two.'),
      check('wages', 'Salaries paid', paid.salaries, 'What was outstanding at the start was paid this year. What is outstanding at the end was not.'),
      check('bought', 'Furniture bought', bought, 'Draw up the Furniture Account: the old furniture and the depreciation left it.'),
      check('bank', 'Bank balance on 31 March 2026', bank1, 'All receipts, capital ones included, less all payments. Depreciation, the loss and the transfer from the fund move no money.', (o) => bank0 + (o.subs ?? 0) + 2 * i.entrance + fees + i.hire + sold - (o.wages ?? 0) - paid.printing - paid.insurance - (o.bought ?? 0)),
      check('total', 'Total of the balance sheet', total, 'Furniture, subscriptions due, prepaid insurance and your bank balance.', (o) => end.furniture + end.due + end.prepaid + (o.bank ?? 0)),
    ],
    answer: [
      { text: `**Receipts and Payments Account of ${club}**`, tables: [account('Receipts and Payments Account for the year ended 31 March 2026', ['₹'], ...sides)] },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided(
            'Balance sheet on 31 March 2026',
            [['Capital fund, 1 April 2025', fund0], ['Add: Surplus', i.surplus], ['Add: Entrance fees, one half', i.entrance], ['Life Membership Fund', end.life], ['Subscriptions received in advance', end.ahead], ['Outstanding salaries', end.owing], ['Due to printers', end.printers]],
            [['Furniture', end.furniture], ['Subscriptions due', end.due], ['Prepaid insurance', end.prepaid], ['Bank', bank1]],
          ),
        ],
      },
      {
        text: '**Working accounts**',
        tables: [
          account('Subscriptions Account', ['₹'],
            [['To Balance b/d (due)', start.due], ['To Income and Expenditure', i.subs], ['To Balance c/d (in advance)', end.ahead]],
            [['By Balance b/d (in advance)', start.ahead], ['By Bank (balancing figure)', subs], ['By Balance c/d (due)', end.due]]),
          account('Furniture Account', ['₹'],
            [['To Balance b/d', start.furniture], ['To Bank (balancing figure)', bought]],
            [['By Bank, old furniture', sold], ['By Loss on sale', i.loss], ['By Depreciation', i.worn], ['By Balance c/d', end.furniture]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Salaries: ${num(i.salaries)} + ${num(start.owing)} − ${num(end.owing)} = ${inr(paid.salaries)}.`,
          `2. Printing: ${num(i.printing)} + ${num(start.printers)} − ${num(end.printers)} = ${inr(paid.printing)}. Insurance: ${num(i.insurance)} − ${num(start.prepaid)} + ${num(end.prepaid)} = ${inr(paid.insurance)}.`,
          `3. Life membership fees: ${num(end.life)} + ${num(i.share)} − ${num(start.life)} = ${inr(fees)}.`,
          `4. Old furniture: book value ${inr(book)}, less the loss of ${inr(i.loss)}, fetched ${inr(sold)}.`,
          `5. Capital fund on 1 April 2025: assets of ${inr(start.furniture + start.due + start.prepaid + bank0)} less liabilities of ${inr(start.life + start.ahead + start.owing + start.printers)} = ${inr(fund0)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Subscriptions received of ${inr(subs)}, with all four balances used`),
      step(1, `Salaries of ${inr(paid.salaries)}, and printing and insurance worked back in the same way`),
      step(0.5, `Entrance fees entered in full, at ${inr(2 * i.entrance)}`),
      step(1, `Life membership fees of ${inr(fees)} found from the fund`),
      step(1, `Furniture Account: ${inr(sold)} received and ${inr(bought)} paid`),
      step(0.5, 'Depreciation, the loss and the transfer from the fund left out'),
      step(1, `Closing bank balance of ${inr(bank1)}`),
      step(1, `Balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'The Income and Expenditure Account shows half of the entrance fees. The bank received all of them.',
      'Life membership fees never touch income directly, so the fund is the only place where they can be found.',
      'Every sign is the reverse of the one used to go from payment to expense.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const i = (x: IK) => read(s, I[x]);
  const [a, z] = [1, 2].map((c) => (x: BK) => read(s, B[x], c)) as [(x: BK) => number, (x: BK) => number];
  const [bank0 = NaN, book = NaN] = noteFigures(s);
  const income = i('subs') + i('entrance') + i('share') + i('hire');
  if (income - i('salaries') - i('printing') - i('insurance') - i('worn') - i('loss') !== i('surplus')) return false;
  const subs = i('subs') + a('due') + z('ahead') - a('ahead') - z('due');
  const wages = i('salaries') + a('owing') - z('owing');
  const bought = z('furniture') + i('worn') + book - a('furniture');
  // The bank by another route: from the surplus, through every balance that moved.
  const bank = bank0 + i('surplus') + i('entrance') + (a('furniture') - z('furniture')) + (a('due') - z('due')) + (a('prepaid') - z('prepaid')) + (z('life') - a('life')) + (z('ahead') - a('ahead')) + (z('owing') - a('owing')) + (z('printers') - a('printers'));
  return agrees(s, { subs, wages, bought, bank, total: z('furniture') + z('due') + z('prepaid') + bank });
}

export const backUnit = unitsFor('A39')(2, 'Receipts and payments worked back, with the balance sheet', 'A Receipts and Payments Account and a balance sheet', { build, verify });
