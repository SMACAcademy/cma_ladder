/** A50.d1: the yearly statements of an LLP from its trial balance, in the form that is filed with the Registrar. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { after, agrees, clean, grab, inr, money, num, people, pickFirm, r2, step, sum, unitsFor } from './A46.kit';

const TAX = 30;

function build(rng: Rng): DeskSheet | null {
  const [a, b] = people(rng, 2) as [string, string];
  const llp = `${pickFirm(rng)} LLP`;
  const [ca, cb] = [rng.step(2_00_000, 4_00_000, 50_000), rng.step(2_00_000, 4_00_000, 50_000)];
  const [goods, services, purchases, salaries] = [rng.step(9_00_000, 14_00_000, 20_000), rng.step(60_000, 1_80_000, 10_000), rng.step(5_00_000, 7_50_000, 10_000), rng.step(1_20_000, 2_40_000, 10_000)];
  const [rent, admin, loan, trade] = [11 * rng.step(4000, 8000, 1000), rng.step(30_000, 70_000, 2000), rng.step(1_00_000, 2_00_000, 20_000), rng.step(60_000, 1_30_000, 5000)];
  const [opening, change] = [rng.step(70_000, 1_20_000, 5000), rng.pick([-1, 1, 1]) * rng.step(10_000, 40_000, 5000)];
  const closing = opening + change;
  const equipment = rng.step(4_00_000, 7_00_000, 50_000);
  const old = equipment * rng.pick([0.1, 0.2]);
  const [interest, surplus, debtors] = [loan / 10, rng.step(20_000, 80_000, 5000), rng.step(80_000, 1_60_000, 10_000)];
  const month = rent / 11;
  const [dep, bad] = [equipment * 0.1, debtors * 0.05];
  const credit = goods + services + ca + cb + surplus + loan + trade + old;
  const bank = credit - purchases - salaries - rent - admin - interest - opening - equipment - debtors;
  const income = goods + services + change;
  const spent = purchases + salaries + rent + month + admin + interest + dep + bad;
  const profit = income - spent;
  const tax = (profit * TAX) / 100;
  const total = ca + cb + surplus + profit - tax + loan + trade + month + tax;
  if (!clean(bank, tax, dep, bad, old) || profit < 60_000 || profit > 4_50_000 || bank < 40_000) return null;
  if (Math.abs(total - (equipment - old - dep) - closing - (debtors - bad) - bank) > 1e-6) return null;
  const words = change > 0 ? 'Increase in inventories' : 'Decrease in inventories';
  const line = (l: string, d: number, c: number): string[] => [l, d ? num(d) : '—', c ? num(c) : '—'];
  const minus = (x: number): string => `−${num(x)}`;

  return {
    prompt: {
      text: `The trial balance of ${llp} on 31 March 2026 is given below. ${a} and ${b} are its partners.\n- The inventories at the end of the year are ${inr(closing)}.\n- Rent was paid for eleven months only.\n- Equipment is depreciated at 10% of cost.\n- A provision of 5% is needed on trade receivables.\n- Tax is ${TAX}% of the profit before tax.\n\nPrepare (a) the Statement of Income and Expenditure for the year and (b) the Statement of Assets and Liabilities on 31 March 2026.`,
      tables: [{
        caption: 'Trial balance on 31 March 2026 (₹)',
        head: ['Account', 'Debit', 'Credit'],
        rows: [
          line('Sales of goods, less indirect tax', 0, goods), line('Fees for services, less indirect tax', 0, services), line('Purchases', purchases, 0), line('Inventories on 1 April 2025', opening, 0), line('Salaries', salaries, 0),
          line('Rent', rent, 0), line('Administrative expenses', admin, 0), line('Interest on the bank loan', interest, 0), line('Equipment, at cost', equipment, 0), line('Depreciation up to 31 March 2025', 0, old), line('Trade receivables', debtors, 0),
          line('Bank', bank, 0), line(`Contribution: ${a}`, 0, ca), line(`Contribution: ${b}`, 0, cb), line('Surplus of earlier years', 0, surplus), line('Bank loan, secured', 0, loan), line('Trade payables', 0, trade),
          ['**Total**', `**${num(credit)}**`, `**${num(credit)}**`],
        ],
      }],
    },
    conventions: ['Use the headings of the form that an LLP files. The column for the previous year is left out.', 'Show the change in inventories on the income side.', 'The whole profit after tax is kept as surplus.'],
    checkpoints: [
      money('income', 'Total income', income, 'Net turnover, and the change in inventories with the right sign.'),
      money('spent', 'Total expenditure', spent, 'Count the rent for twelve months. Two more amounts come from the notes.'),
      money('after', 'Profit after tax', profit - tax, 'Income less expenditure, less tax.', (o) => ((o.income ?? 0) - (o.spent ?? 0)) * (100 - TAX) / 100),
      money('funds', 'Partners’ funds', ca + cb + surplus + profit - tax, 'Contributions, surplus of earlier years and the profit kept.', (o) => ca + cb + surplus + (o.after ?? 0)),
      money('total', 'Total of the Statement of Assets and Liabilities', total, 'Add the loan, the trade payables, what is owed and the tax.', (o) => (o.funds ?? 0) + loan + trade + month + (((o.income ?? 0) - (o.spent ?? 0)) * TAX) / 100),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [{
          caption: `${llp}: Statement of Income and Expenditure, year to 31 March 2026 (₹)`,
          head: ['Particulars', '₹', '₹'],
          rows: [
            ['**Income**', '', ''], ['Sale of goods', num(goods), ''], ['Supply of services', num(services), ''], ['Net turnover', '', num(goods + services)], [words, '', change > 0 ? num(change) : minus(-change)], ['**Total income**', '', `**${num(income)}**`],
            ['**Expenditure**', '', ''], ['Purchases', num(purchases), ''], ['Salaries', num(salaries), ''], ['Rent, twelve months', num(rent + month), ''], ['Administrative expenses', num(admin), ''], ['Interest', num(interest), ''], ['Depreciation', num(dep), ''], ['Provision for doubtful receivables', num(bad), ''],
            ['**Total expenditure**', '', `**${num(spent)}**`], ['Profit before tax', '', num(profit)], ['Provision for tax', '', num(tax)], ['**Profit after tax**, kept as surplus', '', `**${num(profit - tax)}**`],
          ],
        }],
      },
      {
        text: '**(b)**',
        tables: [{
          caption: `${llp}: Statement of Assets and Liabilities on 31 March 2026 (₹)`,
          head: ['Particulars', '₹', '₹'],
          rows: [
            ['**Contribution and liabilities**', '', ''], [`Contribution: ${a}`, num(ca), ''], [`Contribution: ${b}`, num(cb), ''], ['Surplus, with the profit of the year', num(surplus + profit - tax), ''], ['Partners’ funds', '', num(ca + cb + surplus + profit - tax)],
            ['Secured loan', '', num(loan)], ['Trade payables', '', num(trade)], ['Rent owed', '', num(month)], ['Provision for tax', '', num(tax)], ['**Total**', '', `**${num(total)}**`],
            ['**Assets**', '', ''], ['Equipment, at cost', num(equipment), ''], ['Less depreciation up to date', num(old + dep), ''], ['Net fixed assets', '', num(equipment - old - dep)], ['Inventories', '', num(closing)],
            ['Trade receivables, less provision', '', num(debtors - bad)], ['Bank', '', num(bank)], ['**Total**', '', `**${num(total)}**`],
          ],
        }],
      },
      {
        text: [
          '**Working notes**',
          `1. Rent: ${inr(rent)} ÷ 11 = ${inr(month)} a month, so ${inr(rent + month)} for the year.`,
          `2. Depreciation: ${inr(equipment)} × 10% = ${inr(dep)}. Provision: ${inr(debtors)} × 5% = ${inr(bad)}.`,
          `3. Inventories: ${inr(closing)} against ${inr(opening)}, a change of ${inr(Math.abs(change))}.`,
          `4. Tax: ${inr(profit)} × ${TAX}% = ${inr(tax)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net turnover of ${inr(goods + services)}, with goods and services apart`),
      step(1, `Change in inventories of ${inr(Math.abs(change))} with the right sign`),
      step(1, `Rent of ${inr(rent + month)}, depreciation and the provision charged`),
      step(1, `Profit of ${inr(profit - tax)} after tax`),
      step(1, 'Partners’ funds with contributions and surplus on separate lines'),
      step(1, 'Loan, trade payables, rent owed and tax among the liabilities'),
      step(1, `Net assets by kind, and both totals at ${inr(total)}`),
    ],
    watch: [
      'In this form the purchases stay as they are. The change in inventories is shown on the income side.',
      'What the partners have contributed is no income of the LLP.',
      'Rent owed and tax each appear twice: as an expense or a deduction, and as a liability.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (l: string, c: 1 | 2): number => Number((rows.find((x) => (x[0] ?? '').startsWith(l))?.[c] ?? '').replace(/[^\d]/g, ''));
  const closing = after(s, 'inventories at the end of the year are');
  const rent = (v('Rent', 1) * 12) / 11;
  const income = v('Sales', 2) + v('Fees', 2) + closing - v('Inventories', 1);
  const spent = v('Purchases', 1) + v('Salaries', 1) + rent + v('Administrative', 1) + v('Interest', 1) + v('Equipment', 1) / 10 + v('Trade receivables', 1) / 20;
  const net = (income - spent) * (1 - grab(s, /Tax is (\d+)%/) / 100);
  const given = sum(rows.filter((x) => (x[0] ?? '').startsWith('Contribution')).map((x) => Number((x[2] ?? '').replace(/,/g, ''))));
  // The total is found from the assets.
  const assets = v('Equipment', 1) * 0.9 - v('Depreciation', 2) + closing + v('Trade receivables', 1) * 0.95 + v('Bank', 1);
  return agrees(s, r2({ income, spent, after: net, funds: given + v('Surplus', 2) + net, total: assets }));
}

export const statementsUnit = unitsFor('A50')(1, 'The yearly statements of an LLP', 'Income and expenditure, and assets and liabilities, from a trial balance', { build, verify });
