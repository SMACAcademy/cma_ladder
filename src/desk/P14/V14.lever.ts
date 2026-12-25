/** V14.d3: a leveraged lease after tax: what is left for the lessor, whether it earns the wanted return, and the lowest rent. */
import { loanByInstalment } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, annuity4, at, byYear, closing, f4, factors4, grab, inColumn, inr, near, num, onEdge, patient, sign, signed, size, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { lessor: 'Garima Asset Partners', one: 'a ferry', user: 'an island council' },
  { lessor: 'Trident Lease Capital', one: 'a wind turbine', user: 'a paper mill' },
  { lessor: 'Samruddhi Leasing', one: 'a pair of locomotives', user: 'a port' },
  { lessor: 'Lakshman Aviation Leasing', one: 'a small aircraft', user: 'a regional airline' },
] as const;
const N = 4;

interface Facts { price: number; share: number; lend: number; tax: number; want: number; rent: number; end: number; inst: number }
function sums({ price, share, lend, tax, want, rent, end, inst }: Facts) {
  const loan = (price * share) / 100;
  const rows = loanByInstalment(loan, lend, inst, N, near);
  const dep = price / N;
  const profit = rows.map((r) => rent - r.interest - dep);
  const taxes = profit.map((p) => near((p * tax) / 100));
  const sale = (end * (100 - tax)) / 100;
  const cash = taxes.map((t, i) => rent - inst - t + (i === N - 1 ? sale : 0));
  const f = factors4(want, N);
  const pvs = cash.map((c, i) => near(c * at(f, i)));
  const own = price - loan;
  const worthAll = sum(pvs);
  const npv = worthAll - own;
  const a = annuity4(want, N);
  return { loan, own, rows, dep, profit, taxes, sale, cash, f, pvs, worthAll, npv, a, lowest: near(rent - npv / (a * (1 - tax / 100))) };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [share, lend, tax, want] = [rng.pick([60, 70, 75, 80]), rng.pick([9, 10, 11, 12]), rng.pick([25, 30]), rng.pick([14, 15, 16, 18])];
  const price = rng.step(40, 240, 20) * 1_00_000;
  const inst = near((price * share) / 100 / annuity4(lend, N));
  const end = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 1_00_000) * 1_00_000;
  const zero = sums({ price, share, lend, tax, want, rent: inst, end, inst });
  const rent = Math.round((zero.lowest * rng.pick([0.95, 0.97, 1.03, 1.05])) / 10_000) * 10_000;
  const s = sums({ price, share, lend, tax, want, rent, end, inst });
  if (rent <= inst || Math.abs(s.npv) < 0.004 * price || s.worthAll <= 0 || onEdge(...s.profit.map((p) => (p * tax) / 100), ...s.cash.map((x, i) => x * at(s.f, i)))) return null;
  const good = s.npv > 0;
  return {
    prompt: {
      text: `${c.lessor} plans to buy ${c.one} for ${inr(price)} and to let it to ${c.user} for ${N} years at ${inr(rent)} a year. A bank lends ${share}% of the price at ${lend}% a year, to be paid back in ${N} equal instalments with the interest inside. The bank has the first claim on the rents and on the asset, but none on other property of the lessor.\n\nThe lessor writes the whole price off in equal parts over ${N} years, down to nil. It expects to sell the asset for ${inr(end)} at the end. Its tax rate is ${tax}%, and it wants ${want}% a year after tax on its own money.\n\n(a) Find the instalment and the interest of each year.\n(b) Find the cash left to the lessor in each year, after tax.\n(c) Does the lessor earn what it wants?\n(d) What is the lowest rent with which it does?\n(e) What do you advise? Say who bears which risk if the lessee stops paying.`,
      tables: [{ head: ['Rate', ...Array.from({ length: N }, (_, i) => `Year ${i + 1}`), 'Sum'], rows: [lend, want].map((r) => [`${r}%`, ...factors4(r, N).map(f4), f4(annuity4(r, N))]) }],
    },
    conventions: ['Rents, instalments and tax fall at the end of each year. A year with a loss saves tax, as the lessor has other profits. The whole selling price is a gain, taxed on the day of the sale.', 'Round interest, tax and each present value to the nearest rupee. The interest of year 4 clears what rounding leaves on the loan.'],
    checkpoints: [
      amount('inst', 'Instalment to the bank', inst, 'Loan divided by the sum of the factors at the bank’s rate.'),
      amount('worth', 'Cash left to the lessor, in money of today', s.worthAll, 'Rent, less instalment, less tax. Interest and depreciation lower the tax, but the paying back of the loan does not.', undefined, 0.0005),
      amount('npv', 'Net present value for the lessor, without its sign', Math.abs(s.npv), 'Compare with the lessor’s own money, not with the whole price.', (o) => Math.abs((o.worth ?? 0) - s.own), 0.004),
      amount('low', 'Lowest rent', s.lowest, 'Turn the net present value into a yearly rent before tax.', (o) => near(rent - (Math.sign(s.npv) * (o.npv ?? 0)) / (s.a * (1 - tax / 100))), 0.0005),
    ],
    answer: [
      { text: `**(a) The loan**\nLoan: ${num(price)} × ${share}% = ${inr(s.loan)}. Own money: ${inr(s.own)}.\nInstalment: ${num(s.loan)} ÷ ${f4(annuity4(lend, N))} = **${inr(inst)}**.`, tables: [byYear([['Owed at start (₹)', s.rows.map((r) => r.opening)], [`Interest at ${lend}% (₹)`, s.rows.map((r) => r.interest)], ['Paid back (₹)', s.rows.map((r) => r.principal)]])] },
      {
        text: `**(b) Cash left to the lessor**\nBefore tax, ${num(rent)} − ${num(inst)} = ${inr(rent - inst)} is left each year. Depreciation is ${inr(s.dep)} a year. In year ${N}, the sale after tax adds ${num(end)} × ${(100 - tax) / 100} = ${inr(s.sale)}.`,
        tables: [closing(byYear([['Taxed profit (₹)', s.profit], ['Tax (₹)', s.taxes], ['Cash left (₹)', s.cash], [`Factor at ${want}%`, s.f.map(f4)], ['Present value (₹)', s.pvs]]), ['**Total**', '', '', '', '', `**${inColumn(s.worthAll)}**`])],
      },
      { text: `**(c) Return**\nNet present value: ${num(s.worthAll)} − ${num(s.own)} = **${signed(s.npv)}**. So the lessor earns ${good ? 'more' : 'less'} than ${want}% a year on its own money.` },
      { text: `**(d) Lowest rent**\nEach ₹ 1 of rent a year is worth ${(100 - tax) / 100} × ${f4(s.a)} = ${f4((1 - tax / 100) * s.a)} to the lessor.\nChange: ${num(Math.abs(s.npv))} ÷ ${f4((1 - tax / 100) * s.a)} = ${inr(near(Math.abs(s.npv) / (s.a * (1 - tax / 100))))}. Lowest rent: ${num(rent)} ${good ? '−' : '+'} ${num(near(Math.abs(s.npv) / (s.a * (1 - tax / 100))))} = **${inr(s.lowest)}**.` },
      { text: `**(e) Advice**\n${good ? `**Go ahead.** There is room to lower the rent by up to ${inr(rent - s.lowest)} a year if the lessee has other offers.` : `**Do not sign at this rent.** Ask for at least ${inr(s.lowest)}, or for cheaper money from the bank.`}\nIf the lessee stops paying, the bank takes the rents and the asset first. It cannot turn to the lessor’s other property. The lessor bears the first loss, up to its ${inr(s.own)}. Its result also hangs on the selling price of ${inr(end)}. So the lessor should look at the means of the lessee as closely as the bank does.` },
    ],
    guide: [
      step(1, `Loan, own money and instalment of ${inr(inst)}`),
      step(1, `Interest for ${N} years, falling as the loan is paid back`),
      step(1, 'Taxed profit: rent less interest and depreciation on the whole price'),
      step(1, `Cash left after tax, with the sale in year ${N}, worth ${inr(s.worthAll)}`),
      step(1, `Net present value of ${size(s.npv)}, ${sign(s.npv)}, against own money of ${inr(s.own)}`),
      step(1, `Lowest rent of ${inr(s.lowest)}`),
      step(1, 'Clear advice, with the bank served first and the lessor bearing the first loss'),
    ],
    watch: ['The lessor writes off the whole price, though it pays only a part of it itself.', 'Compare the cash left with the lessor’s own money. The loan has been taken care of by the instalments.', 'Paying back the loan takes cash but saves no tax.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, rent, share, lend, end, tax, want] = [/ for ₹ ([\d,]+) and to let/, /years at ₹ ([\d,]+) a year/, /lends (\d+)% of the price/, /price at (\d+)% a year/, /asset for ₹ ([\d,]+) at the end/, /tax rate is (\d+)%/, /wants (\d+)% a year/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number];
  const inst = near((price * share) / 100 / annuity4(lend, N));
  const x = sums({ price, share, lend, tax, want, rent, end, inst });
  // At the lowest rent, the net present value is nil.
  const again = sums({ price, share, lend, tax, want, rent: x.lowest, end, inst });
  return Math.abs(again.npv) < 8 + 0.0001 * price && (s.answer[4]?.text ?? '').includes(x.npv > 0 ? '**Go ahead' : '**Do not sign')
    && agrees(s, { inst, worth: x.worthAll, npv: Math.abs(x.npv), low: x.lowest });
}

export const leverUnit = unitsFor('V14')(3, 'A lease paid for with the bank’s money', 'Instalments, cash left to the lessor after tax, its return on own money, the lowest rent, and who bears which risk', { build: patient(build, 400), verify });
