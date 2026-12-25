/** V13.d2: the net advantage of leasing in one sheet, with the rents at the rate of the loan and the tax savings at the cost of capital. */
import { each, loanInEqualParts, worth } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, annuity4, at, byYear, closing, f4, factors4, grab, inr, near, num, onEdge, patient, sign, signed, size, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Anandi Food Parks', one: 'a cold room' },
  { firm: 'Meghdoot Weather Services', one: 'a radar' },
  { firm: 'Sahyadri Cable Cars', one: 'a winch' },
  { firm: 'Vaidehi Hospitals', one: 'a dialysis unit' },
  { firm: 'Chinar Woodcraft', one: 'a drying kiln' },
] as const;

interface Facts { price: number; loan: number; tax: number; k: number; end: number; rent: number; n: number }
function sums({ price, loan, tax, k, end, rent, n }: Facts) {
  const rows = loanInEqualParts(price, loan, n);
  const f = factors4(k, n);
  const saved = rows.map((r) => (r.interest * tax) / 100);
  const pvs = saved.map((x, i) => near(x * at(f, i)));
  const dep = (price - end) / n;
  const parts = { rents: near(rent * annuity4(loan, n)), onRents: near(((rent * tax) / 100) * annuity4(k, n)), onDep: near(((dep * tax) / 100) * annuity4(k, n)), onInterest: sum(pvs), end: near(end * at(f, n - 1)) };
  return { rows, f, saved, pvs, dep, ...parts, nal: price - parts.rents + parts.onRents - parts.onDep - parts.onInterest - parts.end };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [loan, tax] = rng.pick([[12, 30], [14, 30], [15, 40], [12, 25], [10, 30], [16, 40]] as const);
  const k = loan - rng.pick([1, 2]);
  const n = rng.pick([4, 5]);
  const dep = rng.step(2, 9, 0.5) * 1_00_000;
  const price0 = Math.round((dep * n * rng.pick([1.1, 1.15, 1.2])) / (n * 20_000)) * n * 20_000;
  const end = price0 - dep * n;
  if (end <= 0) return null;
  const base = sums({ price: price0, loan, tax, k, end, rent: 0, n });
  const even = base.nal / (annuity4(loan, n) - (tax / 100) * annuity4(k, n));
  const rent = Math.round((even * rng.pick([0.92, 0.95, 0.97, 1.03, 1.05, 1.08])) / 1000) * 1000;
  const s = sums({ price: price0, loan, tax, k, end, rent, n });
  if (Math.abs(s.nal) < 0.01 * price0 || onEdge(...s.saved.map((x, i) => x * at(s.f, i)), rent * annuity4(loan, n))) return null;
  const good = s.nal > 0;
  const fee = Math.round((Math.abs(s.nal) * rng.pick([0.4, 0.6, 1.4, 1.7])) / 1000) * 1000;
  const net = near((fee * (100 - tax)) / 100);
  const last = good ? s.nal - net : s.nal + net;
  if (Math.abs(last) < 0.004 * price0) return null;
  return {
    prompt: {
      text: `${c.firm} can buy ${c.one} for ${inr(price0)} or lease it for ${n} years. Under the lease the rent is ${inr(rent)} at the end of each year. A buyer would borrow the full price at ${loan}% and pay the loan back in ${n} equal parts at the end of each year, with interest on what is owed. The price would be written off in equal parts down to ${inr(end)}, for which the asset can be sold at the end. The tax rate is ${tax}%, and the cost of capital is ${k}%.\n\nIt is the rule of the firm to discount the rents before tax at the rate of the loan, and all tax savings and the sale at the cost of capital.\n\n(a) Find the tax saved on the interest of the loan, year by year and in money of today.\n(b) Draw up the net advantage of leasing.\n(c) Why is the tax on interest a line of its own here, although it is left out when all flows are discounted at the cost of the loan after tax?\n(d) ${good ? `The lessor now asks for a fee of ${inr(fee)} on signing.` : `The lessor now offers a gift of ${inr(fee)} on signing.`} It ${good ? 'saves' : 'costs'} tax on the same day. What do you advise?`,
      tables: [{ head: ['Rate', 'Annuity factor', ...Array.from({ length: n }, (_, i) => `Year ${i + 1}`)], rows: [[`${loan}%`, f4(annuity4(loan, n)), ...factors4(loan, n).map(f4)], [`${k}%`, f4(annuity4(k, n)), ...s.f.map(f4)]] }],
    },
    conventions: ['Other profits are large enough, so every deduction saves tax on the last day of its year. The sale brings no gain.', 'Round each present value to the nearest rupee.'],
    checkpoints: [
      amount('interest', 'Tax saved on interest, in money of today', s.onInterest, 'Interest falls each year by the same sum, as equal parts of the loan are paid back.', undefined, 0.0002),
      amount('rents', 'Rents in money of today', s.rents, 'Rents before tax, at the rate of the loan.'),
      amount('onRents', 'Tax saved on the rents, in money of today', s.onRents, 'This saving goes with the cost of capital.'),
      amount('nal', 'Net advantage of leasing before (d), without its sign', Math.abs(s.nal), 'Price, less rents, plus tax on rents, less tax on depreciation and interest, less the sale.', (own) => Math.sign(s.nal) * (price0 - (own.rents ?? 0) + (own.onRents ?? 0) - s.onDep - (own.interest ?? 0) - s.end), 0.004),
      amount('last', 'Net advantage after (d), without its sign', Math.abs(last), 'Only the part of the payment that remains after tax counts.', (own) => Math.abs(Math.sign(s.nal) * (own.nal ?? 0) + (good ? -net : net)), 0.004),
    ],
    answer: [
      { text: `**(a) Tax saved on interest**\nPaid back each year: ${num(price0)} ÷ ${n} = ${inr(price0 / n)}.`, tables: [closing(byYear([['Owed at start (₹)', s.rows.map((r) => r.opening)], [`Interest at ${loan}% (₹)`, s.rows.map((r) => r.interest)], [`Tax saved at ${tax}% (₹)`, s.saved], [`Factor at ${k}%`, s.f.map(f4)], ['Present value (₹)', s.pvs]]), ['**Total**', '', '', '', '', `**${num(s.onInterest)}**`])] },
      {
        text: '**(b) Net advantage of leasing**',
        tables: [{ head: ['Line', 'Working', '₹'], rows: [
          ['Price saved', 'paid today', num(price0)],
          ['Less: Rents', `${num(rent)} × ${f4(annuity4(loan, n))}`, `(${num(s.rents)})`],
          ['Add: Tax saved on rents', `${num((rent * tax) / 100)} × ${f4(annuity4(k, n))}`, num(s.onRents)],
          ['Less: Tax on depreciation given up', `${num((s.dep * tax) / 100)} × ${f4(annuity4(k, n))}`, `(${num(s.onDep)})`],
          ['Less: Tax on interest given up', 'from (a)', `(${num(s.onInterest)})`],
          ['Less: Sale given up', `${num(end)} × ${f4(at(s.f, n - 1))}`, `(${num(s.end)})`],
          ['**Net advantage of leasing**', '', `**${good ? num(s.nal) : `(${num(-s.nal)})`}**`],
        ] }],
      },
      { text: `It is ${sign(s.nal)}, so ${good ? 'the lease' : 'buying'} is cheaper by ${size(s.nal)}.` },
      { text: `**(c) The line for interest**\nHere the rents stand at the full rate of ${loan}%, as if interest saved no tax. A buyer does save tax on interest, and a lessee gives this up. So it must appear as a line.\nAt the cost of the loan after tax, the saving is already in the lower rate. A line on top would count it twice.` },
      { text: `**(d) Advice**\n${good ? 'Fee' : 'Gift'} after tax: ${num(fee)} × ${(100 - tax) / 100} = ${inr(net)}, paid today. Net advantage: ${signed(s.nal)} ${good ? '−' : '+'} ${num(net)} = **${signed(last)}**.\n**${last > 0 ? 'Take the lease' : 'Buy on loan'}.** ${good ? (last > 0 ? 'The fee eats up a part of the lead, but not all of it.' : 'The fee eats up more than the lead.') : last > 0 ? 'The gift is larger than the lead of buying.' : 'The gift does not make up for the lead of buying.'} The firm should also ask how sure the selling price of ${inr(end)} is, since it counts only for an owner.` },
    ],
    guide: [
      step(1, `Interest and tax saved for ${n} years, falling by equal steps`),
      step(1, `Present value of ${inr(s.onInterest)} for the tax saved on interest`),
      step(1, `Rents of ${inr(s.rents)} at ${loan}%, and tax saved on them of ${inr(s.onRents)} at ${k}%`),
      step(1, 'Tax on depreciation and the sale, both given up by a lessee'),
      step(1, `Net advantage of ${size(s.nal)}, ${sign(s.nal)}, and its meaning`),
      step(1, 'Tax on interest: in the rate after tax, or a line of its own, but not both'),
      step(1, `${good ? 'Fee' : 'Gift'} after tax, new result of ${size(last)}, ${sign(last)}, and clear advice`),
    ],
    watch: ['The tax savings of a buyer are lost under a lease, so they are taken off.', 'Do not discount the rents and the tax saved on them at one rate if the rule of the firm says otherwise.', 'Depreciation is worked on the price less the selling value.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, n, rent, loan, end, tax, k, fee] = [/ for ₹ ([\d,]+) or lease/, /lease it for (\d) years/, /rent is ₹ ([\d,]+)/, /full price at (\d+)%/, /down to ₹ ([\d,]+),/, /tax rate is (\d+)%/, /capital is (\d+)%/, /(?:fee|gift) of ₹ ([\d,]+)/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number, number];
  const f = factors4(k, n);
  const interest = sum(loanInEqualParts(price, loan, n).map((r, i) => near(((r.interest * tax) / 100) * at(f, i))));
  const [rents, onRents] = [near(rent * annuity4(loan, n)), near(((rent * tax) / 100) * annuity4(k, n))];
  const nal = price - rents + onRents - near((((price - end) / n) * tax * annuity4(k, n)) / 100) - interest - near(end * at(f, n - 1));
  // Roughly the same from year-by-year flows.
  const rough = price - worth(each(rent, n), factors4(loan, n)) + worth(each(((rent - (price - end) / n) * tax) / 100, n), f) - interest - end * at(f, n - 1);
  const net = near((fee * (100 - tax)) / 100);
  const last = nal > 0 ? nal - net : nal + net;
  return Math.abs(rough - nal) < 0.001 * price && (s.answer[4]?.text ?? '').includes(last > 0 ? '**Take the lease' : '**Buy on loan') && s.prompt.text.includes(nal > 0 ? 'a fee of' : 'a gift of')
    && agrees(s, { interest, rents, onRents, nal: Math.abs(nal), last: Math.abs(last) });
}

export const sheetUnit = unitsFor('V13')(2, 'The net advantage of leasing in one sheet', 'Tax saved on falling interest, a sheet with two rates, the place of the tax on interest, and advice after a new offer', { build: patient(build, 400), verify });
