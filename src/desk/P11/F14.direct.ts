/** F14.d2: operating cash by the direct method, and the same figure again by the indirect method. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor, type Row } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 1000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const either = (a: number, b: number) => k(a, b) * (rng.bool() ? 1 : -1);
  const [credit, cash] = [k(1400, 2600), k(150, 400)];
  const sales = credit + cash;
  const cost = t * Math.round((sales * rng.pick([0.6, 0.65, 0.7])) / t);
  const [wages, depreciation, bad, interest] = [t * Math.round((sales * 0.12) / t), k(60, 120), k(8, 24), k(20, 60)];
  const gain = k(5, 25);
  const before = sales + gain - cost - wages - depreciation - bad - interest;
  const tax = t * Math.round((before * 0.25) / t);
  const o = { debtors: k(180, 320), stock: k(150, 280), creditors: k(140, 260), wages: k(10, 40), tax: k(30, 90) };
  const d = { debtors: either(15, 60), stock: either(15, 60), creditors: either(15, 60), wages: either(3, 9), tax: either(5, 25) };
  const customers = sales - bad - d.debtors;
  const purchases = cost + d.stock;
  const suppliers = purchases - d.creditors;
  const staff = wages - d.wages;
  const taxPaid = tax - d.tax;
  const operating = customers - suppliers - staff - taxPaid;
  if (before < 150_000 || operating < 60_000 || new Set(Object.values(d).map(Math.abs)).size < 5) return null;
  const change = (name: string, by: number, frees: boolean): Row => [`${frees ? 'Add' : 'Less'}: ${by > 0 ? 'Rise' : 'Fall'} in ${name}`, frees ? Math.abs(by) : -Math.abs(by)];

  return {
    prompt: {
      text: `From the profit and loss account and the balances of ${firm}:\n(a) find the net cash from operating activities by the **direct method**;\n(b) show that the **indirect method** gives the same figure;\n(c) say in two or three lines which method tells an outsider more, and why many companies still use the other.`,
      tables: [
        given('Profit and loss account for the year ended 31 March 2027', ['₹'], [['Cash sales', cash], ['Credit sales', credit], ['Profit on sale of a vehicle', gain], ['Cost of goods sold', cost], ['Wages and other expenses', wages], ['Bad debts written off', bad], ['Depreciation', depreciation], ['Interest on a term loan, all paid', interest], ['Tax for the year', tax]]),
        given('Balances', ['31 March 2027', '31 March 2026'], [['Debtors', o.debtors + d.debtors, o.debtors], ['Stock', o.stock + d.stock, o.stock], ['Creditors for goods', o.creditors + d.creditors, o.creditors], ['Expenses due', o.wages + d.wages, o.wages], ['Provision for tax', o.tax + d.tax, o.tax]]),
      ],
    },
    conventions: ['Follow AS 3. The company is not a financial enterprise.', 'Goods are bought on credit. Bad debts were written off straight from debtors, and no provision for them is kept.'],
    checkpoints: [
      rupeeCheck('customers', 'Cash received from customers', customers, 'Cash sales, and what debtors paid. A debt written off brings no cash.'),
      rupeeCheck('suppliers', 'Cash paid to suppliers of goods', suppliers, 'First the goods bought, then the change in creditors.'),
      rupeeCheck('staff', 'Wages and other expenses paid', staff, 'Compare the dues at the start and at the end.'),
      rupeeCheck('tax', 'Tax paid', taxPaid, 'Work through the provision for tax.'),
      rupeeCheck('operating', 'Net cash from operating activities', operating, 'What came from customers, less the three payments.', (own) => (own.customers ?? 0) - (own.suppliers ?? 0) - (own.staff ?? 0) - (own.tax ?? 0)),
      rupeeCheck('profit', 'Net profit before tax', before, 'Sales and the profit on the vehicle, less all the expenses except tax.', (own) => (own.operating ?? 0) + (own.tax ?? 0) + before - operating - taxPaid),
    ],
    answer: [
      { text: `**Working notes**\n1. From customers = ${num(cash)} + ${num(credit)} + ${num(o.debtors)} − ${num(o.debtors + d.debtors)} − ${num(bad)} = ${inr(customers)}.\n2. Purchases = ${num(cost)} + ${num(o.stock + d.stock)} − ${num(o.stock)} = ${inr(purchases)}. Paid = ${num(purchases)} + ${num(o.creditors)} − ${num(o.creditors + d.creditors)} = ${inr(suppliers)}.\n3. Expenses paid = ${num(wages)} + ${num(o.wages)} − ${num(o.wages + d.wages)} = ${inr(staff)}.\n4. Tax paid = ${num(tax)} + ${num(o.tax)} − ${num(o.tax + d.tax)} = ${inr(taxPaid)}.` },
      { text: '**(a) Direct method**', tables: [statement('Operating activities, direct method', ['₹'], [['Cash received from customers', customers], ['Less: Paid to suppliers', -suppliers], ['Less: Wages and other expenses paid', -staff], ['**Cash generated from operations**', customers - suppliers - staff], ['Less: Tax paid', -taxPaid], ['**Net cash from operating activities**', operating]])] },
      { text: '**(b) Indirect method**', tables: [statement('Operating activities, indirect method', ['₹'], [
        ['Net profit before tax', before], ['Add: Depreciation', depreciation], ['Add: Interest', interest], ['Less: Profit on sale of a vehicle', -gain], ['**Operating profit before working capital changes**', before + depreciation + interest - gain],
        change('debtors', d.debtors, d.debtors < 0), change('stock', d.stock, d.stock < 0), change('creditors', d.creditors, d.creditors > 0), change('expenses due', d.wages, d.wages > 0),
        ['**Cash generated from operations**', customers - suppliers - staff], ['Less: Tax paid', -taxPaid], ['**Net cash from operating activities**', operating],
      ])] },
      { text: `**(c) Which method tells more**\nThe direct method shows an outsider where the cash came from and where it went, which helps in judging future cash. The indirect method shows why cash differs from profit. Companies often use it because its figures come straight from the profit and loss account and the balance sheets, with no need to sort the cash book.` },
    ],
    guide: [
      step(1, `From customers ${inr(customers)}, with the bad debts left out`),
      step(1, `Purchases of ${inr(purchases)}, and ${inr(suppliers)} paid to suppliers`),
      step(0.5, `Expenses paid ${inr(staff)}`),
      step(0.5, `Tax paid ${inr(taxPaid)}`),
      step(1, `Direct method set out, with a net figure of ${inr(operating)}`),
      step(1, `Net profit before tax of ${inr(before)}`),
      step(1, 'Depreciation, interest and the profit on the vehicle treated correctly, and all four balances with the right sign'),
      step(1, 'Part (c): the direct method is more telling, and the indirect one is easier to prepare'),
    ],
    watch: [
      'Bad debts lower debtors without bringing cash. In the indirect method they need no separate line, as profit and debtors have both felt them.',
      'Interest is not an operating payment here. In the direct method it does not appear at all, and in the indirect method it is added back.',
      'Depreciation has no place in the direct method, as nobody is paid.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const up = (l: string) => figure(s, l, 1) - figure(s, l, 2);
  const profit = f('Cash sales') + f('Credit sales') + f('Profit on sale of a vehicle') - f('Cost of goods sold') - f('Wages and other expenses') - f('Bad debts written off') - f('Depreciation') - f('Interest on a term loan, all paid');
  const tax = f('Tax for the year') - up('Provision for tax');
  // The net figure comes from the indirect side here.
  const operating = profit + f('Depreciation') + f('Interest on a term loan, all paid') - f('Profit on sale of a vehicle') - up('Debtors') - up('Stock') + up('Creditors for goods') + up('Expenses due') - tax;
  const customers = f('Cash sales') + f('Credit sales') - f('Bad debts written off') - up('Debtors');
  const suppliers = f('Cost of goods sold') + up('Stock') - up('Creditors for goods');
  return agrees(s, { customers, suppliers, staff: f('Wages and other expenses') - up('Expenses due'), tax, operating, profit });
}

export const directUnit = unitsFor('F14')(2, 'One figure by two methods', 'Operating cash by the direct method, the same by the indirect method, and which tells more', { build, verify });
