/** A39.d1: Income and Expenditure Account and balance sheet of a club from its cash summary, with a Prize Fund and life members. */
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

function build(rng: Rng): DeskSheet | null {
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
  const club = pickClub(rng);
  const rows = (keys: Key[]): [string, number][] => keys.map((x) => [L[x], v[x]]);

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
      text: `The tables below come from the books of ${club}. Prepare its Income and Expenditure Account for the year ended 31 March 2026 and the balance sheet on that date. Show how the opening capital fund is found.`,
      tables: [
        listOf('Balances on 1 April 2025', rows(['furniture', 'invested', 'due', 'bank', 'prize', 'ahead', 'owing'])),
        listOf('Received in the year', rows(['subs', 'entrance', 'life', 'interest', 'legacy', 'dinner'])),
        listOf('Paid in the year', rows(['salaries', 'rent', 'dinnerCost', 'prizes', 'bought', 'sundry'])),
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
      check('fund0', 'Capital fund on 1 April 2025', fund0, 'All assets on that date, less the Prize Fund and the two amounts owed.'),
      check('surplus', 'Surplus of the year', surplus, 'Members × fee, half of the entrance fees, one-tenth of the life fees and the dinner, less the expenses of the year.'),
      check('prize', 'Prize Fund on 31 March 2026', prize1, 'A full year of interest goes in, and the prizes come out.'),
      check('fund1', 'Capital fund on 31 March 2026', fund1, 'The opening fund, the surplus, and what the rules add to the capital fund directly.', (o) => (o.fund0 ?? 0) + (o.surplus ?? 0) + half + v.legacy),
      check('total', 'Total of the balance sheet', total, 'Capital fund, Prize Fund, Life Membership Fund, advance subscriptions and outstanding salaries. The assets must agree.', (o) => (o.fund1 ?? 0) + (o.prize ?? 0) + v.life - share + next + owed),
    ],
    answer: [
      {
        text: '**Capital fund on 1 April 2025**',
        tables: [
          twoSided(
            'Statement of affairs on 1 April 2025',
            [['Prize Fund', v.prize], ['Subscriptions received in advance', v.ahead], ['Outstanding salaries', v.owing], ['Capital fund (balancing figure)', fund0]],
            [['Furniture', v.furniture], ['Investments of the Prize Fund', invested], ['Subscriptions due', v.due], ['Bank', v.bank]],
            ['Liabilities', 'Assets'],
          ),
        ],
      },
      { text: `**Income and Expenditure Account of ${club}**`, tables: [account('Income and Expenditure Account for the year ended 31 March 2026', ['₹'], ...accountSides)] },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided(
            'Balance sheet on 31 March 2026',
            [['Capital fund, 1 April 2025', fund0], ['Add: Surplus', surplus], ['Add: Entrance fees, one half', half], ['Add: Legacy', v.legacy], [`Prize Fund, ${num(v.prize)} + ${num(interest)} − ${num(v.prizes)}`, prize1], [`Life Membership Fund, ${num(v.life)} − ${num(share)}`, v.life - share], ['Subscriptions received in advance', next], ['Outstanding salaries', owed]],
            [[`Furniture, ${num(v.furniture)} + ${num(v.bought)} − ${num(worn)}`, furniture1], ['Investments of the Prize Fund', invested], ['Interest due on them', interest - v.interest], ['Subscriptions due', dueNow], ['Prepaid rent', prepaid], ['Bank', bank1]],
          ),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Subscriptions: ${members} × ${inr(fee)} = ${inr(income)}. Received for this year: ${inr(v.subs)} − ${inr(arrears - lost)} − ${inr(next)} = ${inr(v.subs - (arrears - lost) - next)}. With ${inr(v.ahead)} received last year, ${inr(dueNow)} is due.`,
          `2. Arrears of 2024-25: ${inr(arrears)} − ${inr(arrears - lost)} = ${inr(lost)}, written off.`,
          `3. Interest of the Prize Fund: ${inr(invested)} × ${pct}% = ${inr(interest)}, of which ${inr(interest - v.interest)} is still due.`,
          `4. Depreciation: 10% of ${inr(v.furniture)} for a year and of ${inr(v.bought)} for six months, together ${inr(worn)}.`,
          `5. Bank: ${inr(v.bank)} at the start, with all receipts added and all payments deducted, is ${inr(bank1)}.`,
          `6. Capital fund on 31 March 2026: ${num(fund0)} + ${num(surplus)} + ${num(half)} + ${num(v.legacy)} = ${inr(fund1)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Opening capital fund of ${inr(fund0)}, after deducting the Prize Fund`),
      step(1, `Subscriptions of ${inr(income)}, with arrears of ${inr(lost)} written off as an expense`),
      step(0.5, 'Entrance fees and the legacy treated as the rules of the club say'),
      step(1, `Life membership: ${inr(share)} to income, and the rest kept in its fund`),
      step(0.5, 'The dinner shown net, and salaries and rent adjusted'),
      step(1, `Surplus of ${inr(surplus)}, after depreciation of ${inr(worn)}`),
      step(1, `Prize Fund of ${inr(prize1)}, with the interest still due`),
      step(1, `Both sides of the balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'Interest and prizes belong to the Prize Fund. Neither goes to the Income and Expenditure Account.',
      'Arrears written off are an expense of this year. They do not change the opening capital fund.',
      'The bank balance on 31 March is not given. It comes from the receipts and payments.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (x: Key) => read(s, L[x]);
  const [fee = NaN, old = NaN, next = NaN, owed = NaN, prepaid = NaN] = noteFigures(s);
  const pct = notePercents(s)[0] ?? NaN;
  const members = Number(/has (\d+) members/.exec(s.conventions[0] ?? '')?.[1]);
  const fund0 = v('furniture') + v('invested') + v('due') + v('bank') - (v('prize') + v('ahead') + v('owing'));
  const worn = (2 * v('furniture') + v('bought')) / 20;
  const surplus = members * fee + v('entrance') / 2 + v('life') / 10 + v('dinner') - v('dinnerCost') - (v('salaries') + owed - v('owing')) - (v('rent') - prepaid) - v('sundry') - (v('due') - old) - worn;
  const interest = (v('invested') * pct) / 100;
  const prize = v('prize') + interest - v('prizes');
  const fund1 = fund0 + surplus + v('entrance') / 2 + v('legacy');
  const bank = v('bank') + (['subs', 'entrance', 'life', 'interest', 'legacy', 'dinner'] as Key[]).reduce((a, x) => a + v(x), 0) - (['salaries', 'rent', 'dinnerCost', 'prizes', 'bought', 'sundry'] as Key[]).reduce((a, x) => a + v(x), 0);
  const due = members * fee - v('ahead') - (v('subs') - old - next);
  const total = v('furniture') + v('bought') - worn + v('invested') + interest - v('interest') + due + prepaid + bank;
  return total === fund1 + prize + (v('life') * 9) / 10 + next + owed && agrees(s, { fund0, surplus, prize, fund1, total });
}

export const yearUnit = unitsFor('A39')(1, 'Income and Expenditure Account and balance sheet with special funds', 'A statement of affairs, an Income and Expenditure Account and a balance sheet', { build, verify });
