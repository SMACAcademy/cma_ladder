/** A73.d1: a whole Statement of Profit and Loss from the balances of a manufacturing company, with its notes. */
import { profitAndLoss } from '@/engine/accounting/scheduleThree';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { given, grab, money, note, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const YEAR = 'for the year ended 31 March 2027';

function build(rng: Rng): DeskSheet | null {
  const sales = rng.step(1_40_00_000, 2_20_00_000, 5_00_000);
  const scrap = rng.step(1_00_000, 3_00_000, 20_000);
  const deposit = rng.step(60_000, 1_60_000, 10_000);
  const gain = rng.step(40_000, 1_20_000, 10_000);
  const [raw0, raw1] = [rng.step(5_00_000, 9_00_000, 20_000), rng.step(4_00_000, 9_50_000, 30_000)];
  const bought = Math.round((sales * rng.pick([0.4, 0.42, 0.45])) / 20_000) * 20_000;
  const carriage = rng.step(60_000, 1_50_000, 10_000);
  const [wip0, goods0] = [rng.step(2_00_000, 4_00_000, 20_000), rng.step(6_00_000, 9_00_000, 20_000)];
  const [wip1, goods1] = [wip0 + rng.step(20_000, 80_000, 20_000), goods0 + rng.step(40_000, 1_80_000, 20_000)];
  const wages = rng.step(24_00_000, 34_00_000, 1_00_000);
  const unpaid = rng.step(80_000, 2_00_000, 20_000);
  const fund = rng.step(2_00_000, 3_40_000, 20_000);
  const canteen = rng.step(60_000, 1_40_000, 20_000);
  const rate = rng.pick([9, 10, 12]);
  const debentures = rng.step(20_00_000, 40_00_000, 2_00_000);
  const half = (debentures * rate) / 200;
  const fee = rng.step(20_000, 60_000, 4000);
  const plant = rng.step(50_00_000, 80_00_000, 2_00_000);
  const dep = plant / 10;
  const power = rng.step(5_00_000, 9_00_000, 20_000);
  const rent = rng.step(2_40_000, 4_80_000, 24_000);
  const premium = rng.step(60_000, 1_20_000, 12_000);
  const ahead = premium / 4;
  const audit = rng.step(80_000, 1_60_000, 20_000);
  const bad = rng.step(40_000, 1_20_000, 16_000);
  const closure = rng.step(6_00_000, 11_00_000, 40_000);
  const materials = raw0 + bought + carriage - raw1;
  const change = wip0 + goods0 - wip1 - goods1;
  const employees = wages + unpaid + fund + canteen;
  const finance = 2 * half + fee;
  const other = power + rent + premium - ahead + audit + bad;
  const base = profitAndLoss({ revenue: sales + scrap, otherIncome: deposit + gain, materials, change, employees, finance, depreciation: dep, other, exceptional: closure });
  const current = base.beforeTax / 4;
  const short = rng.step(15_000, 45_000, 5000);
  const x = profitAndLoss({ revenue: sales + scrap, otherIncome: deposit + gain, materials, change, employees, finance, depreciation: dep, other, exceptional: closure, currentTax: current, earlierTax: short });
  if (!clean(half, ahead, current, x.profit) || x.beforeTax < 0.08 * sales || x.beforeTax > 0.3 * sales) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `These balances are taken from the books of ${who}, a manufacturer that follows the Accounting Standards, on 31 March 2027. Prepare its Statement of Profit and Loss for the year in the form of Division I of Schedule III, with notes for all lines that need them.`,
      tables: [
        given([
          ['Sales of goods, without GST', sales], ['Sale of factory scrap', scrap], ['Interest received on bank deposits', deposit], ['Profit on sale of investments', gain],
          ['Raw materials on 1 April 2026', raw0], ['Purchases of raw materials', bought], ['Carriage inwards on raw materials', carriage], ['Work-in-progress on 1 April 2026', wip0], ['Finished goods on 1 April 2026', goods0],
          ['Salaries and wages paid', wages], ['Employer’s contribution to provident fund', fund], ['Canteen for the staff', canteen],
          ['Interest paid on debentures', half], ['Processing charges of a bank loan', fee], ['Power and fuel', power], ['Rent', rent], ['Insurance', premium], ['Payment to the auditor', audit], ['Bad debts', bad],
          ['Paid to workers of a unit that was closed down', closure],
        ]),
      ],
    },
    conventions: [
      `Stocks on 31 March 2027: raw materials ${inr(raw1)}, work-in-progress ${inr(wip1)} and finished goods ${inr(goods1)}.`,
      `The ${rate}% debentures of ${inr(debentures)} were outstanding all year. Interest was paid for the first half-year only.`,
      `Salaries and wages of ${inr(unpaid)} are unpaid. A quarter of the insurance is for the next year.`,
      `Depreciate plant, which cost ${inr(plant)}, at 10% on cost.`,
      `Provide current tax at 25% of profit before tax. The tax of 2025-26 was assessed at ${inr(short)} more than the provision made for it. There is no deferred tax.`,
      'The payment to workers is to be treated as an exceptional item. Figures of the year before and earnings per share are not needed.',
    ],
    checkpoints: [
      money('materials', 'Cost of materials consumed', materials, 'Opening stock, purchases and carriage inwards, less closing stock. Raw materials only.'),
      money('employees', 'Employee benefits expense', employees, 'Paid and unpaid salaries, the employer’s contribution, and staff welfare.'),
      money('finance', 'Finance costs', finance, 'Interest for twelve months, paid or not, and the processing charges.'),
      money('expenses', 'Total expenses', x.totalExpenses, 'All seven lines. The rise in stocks is a deduction.', (o) => (o.materials ?? 0) + (o.employees ?? 0) + (o.finance ?? 0) + change + dep + other),
      money('before', 'Profit before tax', x.beforeTax, 'Total income less expenses, and then the exceptional item.', (o) => x.totalIncome - (o.expenses ?? 0) - closure),
      money('profit', 'Profit for the year', x.profit, 'Less current tax, and the tax of the earlier year.', (o) => (o.before ?? 0) * 0.75 - short),
    ],
    answer: [
      {
        text: '**1. The statement**',
        tables: [
          statement(`Statement of Profit and Loss of ${who} ${YEAR}`, [
            ['I. Revenue from operations', '1', sales + scrap],
            ['II. Other income', '2', deposit + gain],
            ['**III. Total income (I + II)**', '', x.totalIncome],
            ['IV. Expenses', '', null],
            ['Cost of materials consumed', '3', materials],
            ['Changes in inventories of finished goods and work-in-progress', '4', change],
            ['Employee benefits expense', '5', employees],
            ['Finance costs', '6', finance],
            ['Depreciation and amortisation expense', '7', dep],
            ['Other expenses', '8', other],
            ['**Total expenses**', '', x.totalExpenses],
            ['**V. Profit before exceptional and extraordinary items and tax (III − IV)**', '', x.beforeExceptional],
            ['VI. Exceptional items', '9', closure],
            ['**VII. Profit before extraordinary items and tax (V − VI)**', '', x.beforeExtraordinary],
            ['VIII. Extraordinary items', '', 0],
            ['**IX. Profit before tax (VII − VIII)**', '', x.beforeTax],
            ['X. Tax expense: current tax for the year', '', current],
            ['Tax of 2025-26, short provided', '', short],
            ['**XI. Profit for the year**', '', x.profit],
          ], ['Note', '₹']),
        ],
      },
      {
        text: '**2. Notes to the statement**',
        tables: [
          note(1, 'Revenue from operations', [['Sale of products', sales], ['Other operating revenue: sale of scrap', scrap], ['**Total**', sales + scrap]]),
          note(2, 'Other income', [['Interest income', deposit], ['Net gain on sale of investments', gain], ['**Total**', deposit + gain]]),
          note(3, 'Cost of materials consumed', [['Opening stock', raw0], ['Purchases', bought], ['Carriage inwards', carriage], ['Less: Closing stock', -raw1], ['**Total**', materials]]),
          statement('Note 4. Changes in inventories', [['Work-in-progress', wip0, wip1, wip0 - wip1], ['Finished goods', goods0, goods1, goods0 - goods1], ['**Total**', wip0 + goods0, wip1 + goods1, change]], ['Opening ₹', 'Closing ₹', 'Opening less closing ₹']),
          note(5, 'Employee benefits expense', [['Salaries and wages paid', wages], ['Add: Unpaid', unpaid], ['Contribution to provident fund', fund], ['Staff welfare: canteen', canteen], ['**Total**', employees]]),
          note(6, 'Finance costs', [[`Interest expense: ${rate}% of ${num(debentures)}`, 2 * half], ['Other borrowing costs: processing charges', fee], ['**Total**', finance]]),
          note(7, 'Depreciation', [[`Plant: 10% of ${num(plant)}`, dep]]),
          note(8, 'Other expenses', [['Power and fuel', power], ['Rent', rent], [`Insurance: ${num(premium)} less prepaid ${num(ahead)}`, premium - ahead], ['Payment to the auditor', audit], ['Bad debts', bad], ['**Total**', other]]),
          note(9, 'Exceptional items', [['Paid to workers of the unit closed down', closure]]),
        ],
      },
      { text: `Current tax: 25% of ${inr(x.beforeTax)} = ${inr(current)}. Interest of ${inr(half)} for the second half-year is unpaid and appears in the Balance Sheet under other current liabilities.` },
    ],
    guide: [
      step(0.5, `Revenue from operations of ${inr(sales + scrap)}, with the scrap in it, and other income of ${inr(deposit + gain)}`),
      step(0.5, `Cost of materials consumed of ${inr(materials)}`),
      step(1, `Changes in inventories shown as a deduction of ${inr(-change)}, without raw materials`),
      step(1, `Employee benefits expense of ${inr(employees)}, with unpaid salaries, the employer’s contribution and the canteen`),
      step(1, `Finance costs of ${inr(finance)}, with interest for the whole year`),
      step(0.5, `Depreciation of ${inr(dep)}`),
      step(0.5, `Other expenses of ${inr(other)}, without the prepaid insurance`),
      step(0.5, `Exceptional item of ${inr(closure)} on its own line after total expenses`),
      step(1, `Current tax of ${inr(current)} and the short provision, leading to a profit of ${inr(x.profit)}`),
      step(0.5, 'The heading, the numbered lines and the note numbers of the prescribed form'),
    ],
    watch: [
      'Do not start with a Trading Account. The form has no gross profit.',
      'Interest is charged for twelve months, though only half was paid.',
      'Sale of scrap is revenue from operations. Interest and the profit on investments are other income.',
      'Number the notes in the order of the statement, and write the numbers beside the lines.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => figure(s, l);
  const [raw1, wip1, goods1] = [grab(s, /raw materials ₹ ([\d,]+), work/), grab(s, /work-in-progress ₹ ([\d,]+) and/), grab(s, /finished goods ₹ ([\d,]+)\./)];
  const materials = v('Raw materials on 1 April 2026') + v('Purchases of raw materials') + v('Carriage inwards on raw materials') - raw1;
  const employees = v('Salaries and wages paid') + grab(s, /wages of ₹ ([\d,]+) are unpaid/) + v('Employer’s contribution to provident fund') + v('Canteen for the staff');
  const finance = 2 * v('Interest paid on debentures') + v('Processing charges of a bank loan');
  if ((grab(s, /The (\d+)% debentures/) / 100) * grab(s, /debentures of ₹ ([\d,]+)/) !== 2 * v('Interest paid on debentures')) return false;
  const fall = v('Work-in-progress on 1 April 2026') + v('Finished goods on 1 April 2026') - wip1 - goods1;
  const other = v('Power and fuel') + v('Rent') + v('Insurance') * 0.75 + v('Payment to the auditor') + v('Bad debts');
  const expenses = materials + employees + finance + fall + other + grab(s, /which cost ₹ ([\d,]+)/) / 10;
  const income = v('Sales of goods, without GST') + v('Sale of factory scrap') + v('Interest received on bank deposits') + v('Profit on sale of investments');
  const before = income - expenses - v('Paid to workers of a unit that was closed down');
  return agrees(s, { materials, employees, finance, expenses, before, profit: before - before / 4 - grab(s, /assessed at ₹ ([\d,]+) more/) });
}

export const statementUnit = wholeQuestion(unitsFor('A73')(1, 'A company’s Statement of Profit and Loss', 'The statement in the form of Division I, with its notes', { build, verify }));
