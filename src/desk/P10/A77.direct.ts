/** A77.d3: the operating group by the direct method, from a statement of profit and loss with expenses by nature, and the change in cash for the year. */
import { directOperating } from '@/engine/accounting/companyCashFlow';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const t = 5000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const either = (a: number, b: number) => k(a, b) * (rng.bool() ? 1 : -1);
  const revenue = 1_00_000 * rng.int(90, 140);
  const materials = 1_00_000 * Math.round((revenue * rng.pick([0.5, 0.54, 0.58])) / 1_00_000);
  const made = either(6, 20); // rise in finished goods
  const employees = k(200, 320);
  const other = k(120, 200);
  const [provision, lossOnVan] = [k(3, 9), k(4, 12)];
  const depreciation = k(50, 90);
  const finance = k(24, 50);
  const investIncome = k(10, 24);
  const pbt = revenue + investIncome - materials + made - employees - finance - depreciation - other;
  const tax = t * Math.round((pbt * 0.25) / t);
  const o = { debtors: k(180, 260), advances: k(10, 24), material: k(70, 120), goods: k(60, 110), payables: k(90, 150), salaries: k(12, 24), prepaid: k(6, 14), tax: k(16, 30), interest: k(5, 10) };
  const d = { debtors: either(12, 40), advances: either(2, 8), material: either(6, 24), payables: either(8, 30), salaries: either(2, 9), prepaid: either(2, 5), tax: either(3, 12), interest: either(1, 4) };
  const customers = revenue - d.debtors + d.advances;
  const purchases = materials + d.material;
  const suppliers = purchases - d.payables;
  const staff = employees - d.salaries;
  const others = other - provision - lossOnVan + d.prepaid;
  const taxPaid = tax - d.tax;
  const operating = directOperating({ receipts: [customers], payments: [suppliers, staff, others], taxPaid });
  if (pbt < 4_00_000 || operating < 1_00_000 || new Set(Object.values(d).map(Math.abs)).size < 7) return null;
  const who = pickCompany(rng);
  const goods1 = o.goods + made;
  const sheet = (rows: readonly (readonly [string, number, number])[]) => rows.map(([l, a, by]) => [l, num(a), num(a + by)]);
  return {
    prompt: {
      text: `From the statement of profit and loss of ${who} for 2026-27 and the balances below, find its cash flow from operating activities by the **direct method**, with workings. State where interest and the income from investments belong in the cash flow statement, and why depreciation does not appear.\n\nOther expenses include ${inr(provision)} for a rise in the provision for doubtful debts and ${inr(lossOnVan)} for a loss on the sale of a van.`,
      tables: [
        given([
          ['Revenue from operations, all on credit', revenue], ['Other income: interest and dividend on investments', investIncome], ['Cost of materials consumed', materials], [`${made > 0 ? 'Rise' : 'Fall'} in finished goods (${made > 0 ? 'lowers' : 'raises'} the expenses)`, Math.abs(made)],
          ['Employee benefits expense', employees], ['Finance costs', finance], ['Depreciation', depreciation], ['Other expenses', other], ['Current tax', tax],
        ], ['Statement of profit and loss', '₹']),
        {
          caption: 'Balances',
          head: ['Balance', '31 March 2026 (₹)', '31 March 2027 (₹)'],
          rows: sheet([
            ['Trade receivables, gross', o.debtors, d.debtors], ['Advances from customers', o.advances, d.advances], ['Inventory of raw materials', o.material, d.material], ['Inventory of finished goods', o.goods, made], ['Trade payables for raw materials', o.payables, d.payables],
            ['Salaries unpaid', o.salaries, d.salaries], ['Prepaid expenses', o.prepaid, d.prepaid], ['Provision for tax, less advance tax', o.tax, d.tax], ['Interest accrued on a loan', o.interest, d.interest],
          ]),
        },
      ],
    },
    conventions: ['The company is a manufacturer and follows AS 3.', 'No debts were written off. All raw materials were bought on credit.'],
    checkpoints: [
      money('customers', 'Received from customers', customers, 'Correct the revenue for receivables and for advances from customers.'),
      money('purchases', 'Raw materials bought', purchases, 'Take what was consumed, and the inventory of raw materials at both ends.'),
      money('suppliers', 'Paid to suppliers of materials', suppliers, 'Correct the materials bought for the change in trade payables.', (own) => (own.purchases ?? 0) - d.payables),
      money('others', 'Paid for other expenses', others, 'Two charges in this line were not payments. Then allow for prepaid expenses.'),
      money('operating', 'Net cash from operating activities', operating, 'What came from customers, less the three payments and the tax paid.', (own) => (own.customers ?? 0) - (own.suppliers ?? 0) - staff - (own.others ?? 0) - taxPaid),
      money('interest', 'Interest paid, for the financing group', finance - d.interest, 'Finance costs, corrected for the interest accrued.'),
    ],
    answer: [
      {
        text: [
          '**1. Workings**',
          `- **From customers:** ${num(revenue)} + ${num(o.debtors)} − ${num(o.debtors + d.debtors)} − ${num(o.advances)} + ${num(o.advances + d.advances)} = ${inr(customers)}`,
          `- **Materials bought:** ${num(materials)} + ${num(o.material + d.material)} − ${num(o.material)} = ${inr(purchases)}`,
          `- **To suppliers:** ${num(o.payables)} + ${num(purchases)} − ${num(o.payables + d.payables)} = ${inr(suppliers)}`,
          `- **To employees:** ${num(employees)} + ${num(o.salaries)} − ${num(o.salaries + d.salaries)} = ${inr(staff)}`,
          `- **Other expenses:** ${num(other)} − ${num(provision)} − ${num(lossOnVan)} − ${num(o.prepaid)} + ${num(o.prepaid + d.prepaid)} = ${inr(others)}`,
          `- **Tax:** ${num(o.tax)} + ${num(tax)} − ${num(o.tax + d.tax)} = ${inr(taxPaid)}`,
        ].join('\n'),
      },
      {
        text: '**2. Operating group**',
        tables: [
          statement(`${who}: cash flows from operating activities, 2026-27`, [
            ['Received from customers', customers], ['Paid to suppliers of materials', -suppliers], ['Paid to employees', -staff], ['Paid for other expenses', -others], ['**Cash generated from operations**', customers - suppliers - staff - others], ['Tax paid', -taxPaid], ['**Net cash from operating activities**', operating],
          ]),
        ],
      },
      {
        text: `**3. Items that belong elsewhere**\n- **Interest paid:** ${num(o.interest)} + ${num(finance)} − ${num(o.interest + d.interest)} = ${inr(finance - d.interest)}. The company is not a financial enterprise, so this is a **financing** payment.\n- **Interest and dividend on investments:** ${inr(investIncome)} is an **investing** receipt.\n- **Loss on the van:** the price of the van is an investing receipt. The loss is no flow.\n- **Depreciation** and the **provision for doubtful debts** are charges without a payment. The direct method lists only receipts and payments.\n- **Finished goods** (${num(o.goods)} to ${num(goods1)}): their change is not a payment. The materials and wages in them are already in the payments above.`,
      },
    ],
    guide: [
      step(1, `From customers ${inr(customers)}, with receivables and advances both allowed for`),
      step(1, `Materials bought ${inr(purchases)}, from the inventory of raw materials only`),
      step(0.5, `Paid to suppliers ${inr(suppliers)}`),
      step(0.5, `Paid to employees ${inr(staff)}`),
      step(1, `Other expenses paid ${inr(others)}, without the provision and the loss`),
      step(0.5, `Tax paid ${inr(taxPaid)}`),
      step(1, `Statement set out, with net operating cash of ${inr(operating)}`),
      step(0.5, `Interest paid of ${inr(finance - d.interest)} placed under financing`),
      step(0.5, 'Income from investments placed under investing'),
      step(0.5, 'Reason for leaving out depreciation'),
    ],
    watch: [
      'Use the inventory of raw materials with the cost of materials consumed. The change in finished goods has no place in the direct method.',
      'A provision, a loss on a van and depreciation are charges, but nobody was paid.',
      'An advance from a customer is cash received before the revenue. A rise in it is added.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const up = (l: string) => figure(s, l, 2) - figure(s, l, 1);
  const customers = f('Revenue from operations, all on credit') - up('Trade receivables, gross') + up('Advances from customers');
  const purchases = f('Cost of materials consumed') + up('Inventory of raw materials');
  const suppliers = purchases - up('Trade payables for raw materials');
  const charges = grab(s, /include ₹ ([\d,]+)/) + grab(s, /debts and ₹ ([\d,]+)/);
  const others = f('Other expenses') - charges + up('Prepaid expenses');
  const interest = f('Finance costs') - up('Interest accrued on a loan');
  // Operating cash from the side of the indirect method.
  const made = up('Inventory of finished goods');
  const income = f('Other income: interest and dividend on investments');
  const pbt = f('Revenue from operations, all on credit') + income - f('Cost of materials consumed') + made - f('Employee benefits expense') - f('Finance costs') - f('Depreciation') - f('Other expenses');
  const before = pbt + f('Depreciation') + f('Finance costs') - income + charges;
  const operating = before - up('Trade receivables, gross') + up('Advances from customers') - up('Inventory of raw materials') - made + up('Trade payables for raw materials') + up('Salaries unpaid') - up('Prepaid expenses') - (f('Current tax') - up('Provision for tax, less advance tax'));
  return agrees(s, { customers, purchases, suppliers, others, operating, interest });
}

export const directUnit = unitsFor('A77')(3, 'The direct method from expenses by nature', 'Operating cash from a statement of profit and loss in the form of Schedule III', { build, verify });
