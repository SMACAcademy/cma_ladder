/** One year of a club with a Prize Fund and life members. A39.d1 asks for the income side of it, and A39.d4 for the capital fund and the balance sheet. */
import { lifeFeeLeft } from '@/engine/accounting/clubAccounts';
import { pickClub } from '@/generators/A/A39.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const L = {
  furniture: 'Furniture', invested: 'Investments of the Prize Fund', due: 'Subscriptions due', bank: 'Bank', prize: 'Prize Fund', ahead: 'Subscriptions received in advance', owing: 'Outstanding salaries',
  subs: 'Subscriptions', entrance: 'Entrance fees', life: 'Life membership fees', interest: 'Interest on investments of the Prize Fund', legacy: 'Legacy', dinner: 'Tickets for the annual dinner',
  salaries: 'Salaries', rent: 'Rent', dinnerCost: 'Cost of the annual dinner', prizes: 'Prizes', bought: 'Furniture bought on 1 October 2025', sundry: 'Sundry expenses',
} as const;
type Key = keyof typeof L;

function drawYear(rng: Rng) {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const pct = rng.pick([6, 8]);
  const fee = rng.step(1200, 2000, 200);
  const members = rng.step(100, 150, 10);
  const income = fee * members;
  const invested = k(40_000, 90_000, 5000);
  const lifeCount = rng.int(3, 7);
  const arrears = k(4000, 14_000, 1000);
  const lost = k(1000, 3000);
  const [next, owed] = [k(3000, 9000), k(3000, 10_000)];
  const prepaid = k(1500, 5000);
  const v: Record<Key, number> = {
    furniture: k(60_000, 1_40_000, 2000), invested, due: arrears, bank: k(14_000, 40_000), prize: invested + k(1000, 5000), ahead: k(2000, 8000), owing: k(2000, 8000),
    subs: 0, entrance: k(10_000, 26_000, 1000), life: lifeCount * 10_000, interest: (invested * pct) / 200, legacy: k(20_000, 60_000, 5000), dinner: k(20_000, 40_000),
    salaries: k(80_000, 1_30_000, 1000), rent: k(24_000, 48_000), dinnerCost: k(10_000, 18_000), prizes: k(3000, 9000), bought: k(20_000, 50_000, 2000), sundry: k(6000, 16_000),
  };
  const dueNow = k(6000, 20_000, 1000);
  v.subs = income - v.ahead - dueNow + (arrears - lost) + next;
  const interest = (invested * pct) / 100;
  const fund0 = v.furniture + v.invested + v.due + v.bank - v.prize - v.ahead - v.owing;
  const bank1 = v.bank + v.subs + v.entrance + v.life + v.interest + v.legacy + v.dinner - v.salaries - v.rent - v.dinnerCost - v.prizes - v.bought - v.sundry;
  const worn = v.furniture / 10 + v.bought / 20;
  const [salaries, rent, share, half, dinner] = [v.salaries - v.owing + owed, v.rent - prepaid, v.life - lifeCount * lifeFeeLeft(10_000, 10, 1), v.entrance / 2, v.dinner - v.dinnerCost];
  const totalIncome = income + half + share + dinner;
  const surplus = totalIncome - salaries - rent - v.sundry - lost - worn;
  const fund1 = fund0 + surplus + half + v.legacy;
  const prize1 = v.prize + interest - v.prizes;
  const furniture1 = v.furniture + v.bought - worn;
  const total = furniture1 + invested + (interest - v.interest) + dueNow + prepaid + bank1;
  if (!clean(worn, v.interest, surplus) || surplus < 10_000 || bank1 < 15_000 || fund0 < 40_000 || Math.abs(next - v.ahead) < 1000) return null;
  return { v, pct, fee, members, income, lost, arrears, next, owed, prepaid, dueNow, interest, fund0, bank1, worn, salaries, rent, share, half, dinner, totalIncome, surplus, fund1, prize1, furniture1, total, club: pickClub(rng) };
}

const rowsOf = (v: Record<Key, number>, keys: readonly Key[]): [string, number][] => keys.map((x) => [L[x], v[x]]);
const GOT = ['subs', 'entrance', 'life', 'interest', 'legacy', 'dinner'] as const;
const PAID = ['salaries', 'rent', 'dinnerCost', 'prizes', 'bought', 'sundry'] as const;

// ---------------------------------------------------------------- d1: the income of the year

function build(rng: Rng): DeskSheet | null {
  const y = drawYear(rng);
  if (!y) return null;
  const { v, pct, fee, members, income, lost, arrears, next, owed, prepaid, dueNow, interest, worn, salaries, rent, share, half, dinner, surplus, prize1, club } = y;
  const spent = salaries + rent + v.sundry + lost + worn;

  const accountSides: [Entry[], Entry[]] = [
    [
      [`To Salaries, ${num(v.salaries)} − ${num(v.owing)} + ${num(owed)}`, salaries],
      [`To Rent, ${num(v.rent)} − ${num(prepaid)}`, rent],
      ['To Sundry expenses', v.sundry],
      ['To Subscriptions written off', lost],
      ['To Depreciation of furniture', worn],
      ['To Surplus to the capital fund', surplus],
    ],
    [
      ['By Subscriptions', income],
      ['By Entrance fees, one half', half],
      ['By Life Membership Fund, one-tenth', share],
      [`By Annual dinner, ${num(v.dinner)} − ${num(v.dinnerCost)}`, dinner],
    ],
  ];

  return {
    prompt: {
      text: `The tables below come from the books of ${club}. Prepare its Income and Expenditure Account for the year ended 31 March 2026, and show the Subscriptions Account and the Prize Fund Account of the year.`,
      tables: [
        listOf('Balances on 1 April 2025', rowsOf(v, ['furniture', 'invested', 'due', 'prize', 'ahead', 'owing'])),
        listOf('Received in the year', rowsOf(v, GOT)),
        listOf('Paid in the year', rowsOf(v, PAID)),
      ],
    },
    conventions: [
      `The club has ${members} members, and each owes ${inr(fee)} for the year. The subscriptions received include ${inr(arrears - lost)} for 2024-25 and ${inr(next)} for 2026-27. The rest of the arrears of 2024-25 is written off.`,
      'One half of the entrance fees and the whole legacy are added to the capital fund.',
      'The life members joined on 1 April 2025. One-tenth of their fees is transferred to income in each year, beginning with this one.',
      `The investments of the Prize Fund carry interest at ${pct}% a year and were held all year. Prizes are paid out of the fund.`,
      `Salaries of ${inr(owed)} are outstanding, and rent of ${inr(prepaid)} is prepaid on 31 March 2026.`,
      'Furniture is depreciated by 10% a year, counted from the date of purchase.',
    ],
    checkpoints: [
      check('due', 'Subscriptions due on 31 March 2026', dueNow, 'Members × fee, less what was paid for this year, both now and in advance last year.'),
      check('prize', 'Prize Fund on 31 March 2026', prize1, 'A full year of interest goes in, and the prizes come out.'),
      check('worn', 'Depreciation of furniture', worn, 'Twelve months for the old furniture, and six for the new.'),
      check('spent', 'Total expenditure', spent, 'Salaries and rent of this year, sundry expenses, the arrears given up, and your depreciation.', (o) => salaries + rent + v.sundry + lost + (o.worn ?? 0)),
      check('surplus', 'Surplus of the year', surplus, 'Subscriptions, half of the entrance fees, one-tenth of the life fees and the dinner, less your expenditure.', (o) => y.totalIncome - (o.spent ?? 0)),
    ],
    answer: [
      { text: `**Income and Expenditure Account of ${club}**`, tables: [account('Income and Expenditure Account for the year ended 31 March 2026', ['₹'], ...accountSides)] },
      {
        text: '**Subscriptions and the Prize Fund**',
        tables: [
          account('Subscriptions Account', ['₹'],
            [['To Balance b/d (due)', arrears], ['To Income and Expenditure', income], ['To Balance c/d (in advance)', next]],
            [['By Balance b/d (in advance)', v.ahead], ['By Bank', v.subs], ['By Subscriptions written off', lost], ['By Balance c/d (due)', dueNow]]),
          account('Prize Fund Account', ['₹'],
            [['To Bank, prizes', v.prizes], ['To Balance c/d', prize1]],
            [['By Balance b/d', v.prize], ['By Bank, interest', v.interest], ['By Interest due', interest - v.interest]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Subscriptions: ${members} × ${inr(fee)} = ${inr(income)}. Received for this year: ${inr(v.subs)} − ${inr(arrears - lost)} − ${inr(next)} = ${inr(v.subs - (arrears - lost) - next)}. With ${inr(v.ahead)} received last year, ${inr(dueNow)} is due.`,
          `2. Arrears of 2024-25: ${inr(arrears)} − ${inr(arrears - lost)} = ${inr(lost)}, written off.`,
          `3. Interest of the Prize Fund: ${inr(v.invested)} × ${pct}% = ${inr(interest)}, of which ${inr(interest - v.interest)} is still due.`,
          `4. Depreciation: 10% of ${inr(v.furniture)} for a year and of ${inr(v.bought)} for six months, together ${inr(worn)}.`,
          `5. Total expenditure: ${num(salaries)} + ${num(rent)} + ${num(v.sundry)} + ${num(lost)} + ${num(worn)} = ${inr(spent)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Subscriptions of ${inr(income)} from the number of members`),
      step(1, `Subscriptions Account with all four balances, ${inr(dueNow)} due at the end`),
      step(0.5, `Arrears of ${inr(lost)} written off as an expense`),
      step(0.5, 'Entrance fees and the legacy treated as the rules of the club say'),
      step(1, `Life membership: ${inr(share)} to income, and the rest kept in its fund`),
      step(1, 'The dinner shown net, and salaries and rent adjusted'),
      step(1, `Prize Fund of ${inr(prize1)}, with the interest still due`),
      step(1, `Surplus of ${inr(surplus)}, after depreciation of ${inr(worn)}`),
    ],
    watch: [
      'Interest and prizes belong to the Prize Fund. Neither goes to the Income and Expenditure Account.',
      'Arrears written off are an expense of this year. They do not reduce the income from subscriptions.',
      'The legacy and the other half of the entrance fees go to the capital fund, so they do not appear in this account.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (x: Key) => read(s, L[x]);
  const [fee = NaN, old = NaN, next = NaN, owed = NaN, prepaid = NaN] = noteFigures(s);
  const pct = notePercents(s)[0] ?? NaN;
  const members = Number(/has (\d+) members/.exec(s.conventions[0] ?? '')?.[1]);
  const worn = (2 * v('furniture') + v('bought')) / 20;
  const spent = v('salaries') + owed - v('owing') + (v('rent') - prepaid) + v('sundry') + (v('due') - old) + worn;
  const surplus = members * fee + v('entrance') / 2 + v('life') / 10 + v('dinner') - v('dinnerCost') - spent;
  const prize = v('prize') + (v('invested') * pct) / 100 - v('prizes');
  return agrees(s, { due: members * fee - v('ahead') - (v('subs') - old - next), prize, worn, spent, surplus });
}

const unitOf = unitsFor('A39');
export const yearUnit = unitOf(1, 'Income and Expenditure Account of a club with special funds', 'An Income and Expenditure Account, with the accounts of subscriptions and of a fund', { build, verify });

// ---------------------------------------------------------------- d4: the capital fund and the balance sheet

const surplusOf = (x: number) => `It shows a surplus of ${inr(x)}`;

function buildSheet(rng: Rng): DeskSheet | null {
  const y = drawYear(rng);
  if (!y) return null;
  const { v, pct, next, owed, prepaid, dueNow, interest, fund0, bank1, worn, share, half, surplus, fund1, prize1, furniture1, total, club } = y;
  const [received, paid] = [GOT, PAID].map((keys) => keys.reduce((sum, x) => sum + v[x], 0)) as [number, number];

  return {
    prompt: {
      text: `The Income and Expenditure Account of ${club} for the year ended 31 March 2026 is ready. ${surplusOf(surplus)}. Find the capital fund on 1 April 2025, show the Prize Fund Account, and prepare the balance sheet on 31 March 2026.`,
      tables: [
        listOf('Balances on 1 April 2025', rowsOf(v, ['furniture', 'invested', 'due', 'bank', 'prize', 'ahead', 'owing'])),
        listOf('Received in the year', rowsOf(v, GOT)),
        listOf('Paid in the year', rowsOf(v, PAID)),
      ],
    },
    conventions: [
      `On 31 March 2026 subscriptions of ${inr(dueNow)} are due and ${inr(next)} is held in advance. Salaries of ${inr(owed)} are outstanding, and rent of ${inr(prepaid)} is prepaid.`,
      'One half of the entrance fees was taken to income. The other half and the whole legacy belong to the capital fund.',
      'The life members joined on 1 April 2025. One-tenth of their fees was transferred to income for this year.',
      `The investments of the Prize Fund carry interest at ${pct}% a year and were held all year. Prizes are paid out of the fund.`,
      `Depreciation of furniture, ${inr(worn)}, has been charged in the finished account.`,
    ],
    checkpoints: [
      check('fund0', 'Capital fund on 1 April 2025', fund0, 'All assets on that date, less the Prize Fund and the two amounts owed.'),
      check('bank', 'Bank balance on 31 March 2026', bank1, 'The opening balance with everything received, less everything paid. Capital items count too.'),
      check('prize', 'Prize Fund on 31 March 2026', prize1, 'A full year of interest goes in, and the prizes come out.'),
      check('fund1', 'Capital fund on 31 March 2026', fund1, 'The opening fund, the surplus, and what the rules add to the capital fund directly.', (o) => (o.fund0 ?? 0) + surplus + half + v.legacy),
      check('total', 'Total of the balance sheet', total, 'Capital fund, Prize Fund, Life Membership Fund, advance subscriptions and outstanding salaries. The assets must agree.', (o) => (o.fund1 ?? 0) + (o.prize ?? 0) + v.life - share + next + owed),
    ],
    answer: [
      {
        text: '**Capital fund on 1 April 2025**',
        tables: [
          twoSided(
            'Statement of affairs on 1 April 2025',
            [['Prize Fund', v.prize], ['Subscriptions received in advance', v.ahead], ['Outstanding salaries', v.owing], ['Capital fund (balancing figure)', fund0]],
            [['Furniture', v.furniture], ['Investments of the Prize Fund', v.invested], ['Subscriptions due', v.due], ['Bank', v.bank]],
            ['Liabilities', 'Assets'],
          ),
        ],
      },
      {
        text: '**Prize Fund**',
        tables: [
          account('Prize Fund Account', ['₹'],
            [['To Bank, prizes', v.prizes], ['To Balance c/d', prize1]],
            [['By Balance b/d', v.prize], ['By Bank, interest', v.interest], ['By Interest due', interest - v.interest]]),
        ],
      },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided(
            'Balance sheet on 31 March 2026',
            [['Capital fund, 1 April 2025', fund0], ['Add: Surplus', surplus], ['Add: Entrance fees, one half', half], ['Add: Legacy', v.legacy], ['Prize Fund', prize1], [`Life Membership Fund, ${num(v.life)} − ${num(share)}`, v.life - share], ['Subscriptions received in advance', next], ['Outstanding salaries', owed]],
            [[`Furniture, ${num(v.furniture)} + ${num(v.bought)} − ${num(worn)}`, furniture1], ['Investments of the Prize Fund', v.invested], ['Interest due on them', interest - v.interest], ['Subscriptions due', dueNow], ['Prepaid rent', prepaid], ['Bank', bank1]],
          ),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Bank: ${inr(v.bank)} at the start + receipts of ${inr(received)} − payments of ${inr(paid)} = ${inr(bank1)}.`,
          `2. Interest of the Prize Fund: ${inr(v.invested)} × ${pct}% = ${inr(interest)}, of which ${inr(interest - v.interest)} is still due.`,
          `3. Capital fund on 31 March 2026: ${num(fund0)} + ${num(surplus)} + ${num(half)} + ${num(v.legacy)} = ${inr(fund1)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Opening capital fund of ${inr(fund0)}, after deducting the Prize Fund`),
      step(1, `Bank balance of ${inr(bank1)}`),
      step(1, `Prize Fund of ${inr(prize1)}, with interest for the full year`),
      step(0.5, `Interest of ${inr(interest - v.interest)} shown as due`),
      step(1, `Closing capital fund of ${inr(fund1)}, with half of the entrance fees and the legacy`),
      step(1, `Life Membership Fund of ${inr(v.life - share)}`),
      step(0.5, `Furniture of ${inr(furniture1)}, with the new purchase and after depreciation`),
      step(1, `Both sides of the balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'The surplus is only a part of the growth of the capital fund. Capital receipts are added beside it.',
      'Subscriptions due and in advance belong to two dates: take those of 31 March here, and those of 1 April in the opening statement.',
      'The bank balance on 31 March is not given. It comes from the receipts and payments.',
    ],
  };
}

function verifySheet(s: DeskSheet): boolean {
  const v = (x: Key) => read(s, L[x]);
  const [due = NaN, next = NaN, owed = NaN, prepaid = NaN, worn = NaN] = noteFigures(s);
  const interest = (v('invested') * (notePercents(s)[0] ?? NaN)) / 100;
  const surplus = Number((/surplus of ₹ ([\d,]*\d)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const fund0 = v('furniture') + v('invested') + v('due') + v('bank') - (v('prize') + v('ahead') + v('owing'));
  const prize = v('prize') + interest - v('prizes');
  const fund1 = fund0 + surplus + v('entrance') / 2 + v('legacy');
  const bank = v('bank') + GOT.reduce((a, x) => a + v(x), 0) - PAID.reduce((a, x) => a + v(x), 0);
  const total = v('furniture') + v('bought') - worn + v('invested') + interest - v('interest') + due + prepaid + bank;
  return total === fund1 + prize + (v('life') * 9) / 10 + next + owed && agrees(s, { fund0, bank, prize, fund1, total });
}

export const sheetUnit = unitOf(4, 'Capital fund and balance sheet of a club', 'A statement of affairs, a fund account and a balance sheet', { build: buildSheet, verify: verifySheet });
