/** A51.d1 and A51.d2: one finance lease in the books of the lessee, and another in the books of the lessor. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { annuity, factor, presentValue, schedule, type LeaseYear } from '@/engine/accounting/lease';
import { LESSEES, LESSORS, factorLine } from '@/generators/A/A51.figures';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, journalGap, ledger, money, rowsOf, sum, whole } from './A36.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A51');
const RATES = [8, 9, 10, 11, 12, 14] as const;
const f3 = (x: number) => toDecimals(x, 3);
/** The factors printed in the conventions. */
export const factorsOf = (s: DeskSheet): number[] => (/years 1 to \d+: ([\d., ]+)\./.exec(s.conventions.join('\n'))?.[1] ?? '').split(', ').map(Number);
export const ROUNDED = 'Work to the nearest rupee. The charge of the last year is whatever brings the balance to nil, so it takes up the rounding of the factors.';

export const planTable = (caption: string, charge: string, plan: readonly LeaseYear[]): Table => ({
  caption,
  head: ['Year', 'At the start ₹', `${charge} ₹`, charge === 'Finance income' ? 'Received ₹' : 'Paid ₹', 'Principal ₹', 'At the end ₹'],
  rows: [
    ...plan.map((y) => [String(y.year), num(y.opening), num(y.finance), num(y.paid), num(y.principal), y.closing === 0 ? 'Nil' : num(y.closing)]),
    ['**Total**', '', `**${num(sum(plan.map((y) => y.finance)))}**`, `**${num(sum(plan.map((y) => y.paid)))}**`, `**${num(sum(plan.map((y) => y.principal)))}**`, ''],
  ],
});

// ---------------------------------------------------------------- d1: the lessee

const L = { rent: 'Rent at the end of each year', own: 'Residual value guaranteed by the lessee', open: 'Further residual value expected by the lessor, not guaranteed', fair: 'Fair value of the machine at the start', direct: 'Paid by the lessee at the start for arranging the lease' } as const;

function buildLessee(rng: Rng): DeskSheet | null {
  const firm = rng.pick(LESSEES);
  const [rate, years] = [rng.pick(RATES), rng.pick([3, 4])];
  const life = years + rng.pick([1, 2]);
  const v = { rent: rng.step(1_20_000, 4_00_000, 10_000), own: rng.step(20_000, 80_000, 10_000), open: rng.step(20_000, 60_000, 10_000), fair: 0, direct: rng.step(6000, 24_000, 1000) };
  v.fair = presentValue(v.rent, years, v.own + v.open, rate);
  const [ofRents, ofOwn] = [presentValue(v.rent, years, 0, rate), presentValue(0, years, v.own, rate)];
  const start = ofRents + ofOwn;
  const dep = (start + v.direct) / years;
  if (!whole(v.fair, start, dep) || v.own === v.open) return null;
  const plan = schedule(start, Array.from({ length: years }, (_, i) => v.rent + (i === years - 1 ? v.own : 0)), rate);
  const y1 = plan[0] as LeaseYear;
  const asset = start + v.direct;

  return {
    prompt: {
      text: `${firm} takes a machine on a finance lease for ${years} years. It can be used for ${life} years, and goes back to the lessor at the end of the lease. Prepare in the books of ${firm} under AS 19:\n(a) the amount at which the asset and the liability are first recorded,\n(b) a table that splits every payment into finance charge and principal,\n(c) the journal entries of the first year, and the Lease Liability Account for that year, and\n(d) the extracts from the statement of profit and loss and the balance sheet for the first year.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(L, v) }],
    },
    conventions: [
      `The interest rate implicit in the lease is ${rate}%. ${factorLine(rate, years)}`,
      ROUNDED,
      'The machine is written off on the straight line. The guaranteed amount is paid in cash at the end, and nothing is deducted for it when depreciation is worked out.',
    ],
    checkpoints: [
      money('start', 'Lease liability at the start', start, 'Present value of all payments that the lessee has promised. Compare it with the fair value.'),
      money('dep', 'Depreciation of the first year', dep, 'Is the cost of arranging the lease a part of the asset? For how many years is the machine used?', (o) => ((o.start ?? 0) + v.direct) / years),
      money('charge', 'Finance charge of the first year', y1.finance, 'The rate on what is owed during the year.', (o) => Math.round(((o.start ?? 0) * rate) / 100), 1),
      money('left', 'Lease liability at the end of the first year', y1.closing, 'Only the principal reduces the liability.', (o) => (o.start ?? 0) + (o.charge ?? 0) - v.rent, 1),
      money('cost', 'Total charge to profit and loss for the first year', dep + y1.finance, 'The rent itself is not an expense here.', (o) => (o.dep ?? 0) + (o.charge ?? 0), 1),
    ],
    answer: [
      {
        text: [
          '**(a)** Minimum lease payments of the lessee: the rents and the residual value that the lessee guarantees.',
          `Rents: ${inr(v.rent)} × ${f3(annuity(rate, years))} = ${inr(ofRents)}`,
          `Guarantee: ${inr(v.own)} × ${f3(factor(rate, years))} = ${inr(ofOwn)}`,
          `Present value: ${inr(start)}. Fair value: ${inr(v.fair)}. The lower amount is ${inr(start)}.`,
          `The liability is **${inr(start)}**. The asset is ${inr(start)} + ${inr(v.direct)} = **${inr(asset)}**, as the cost of arranging the lease is added to it.`,
        ].join('\n'),
      },
      { text: '**(b)**', tables: [planTable('Split of the payments', 'Finance charge', plan)] },
      {
        text: `**(c)** Depreciation: ${inr(asset)} ÷ ${years} = ${inr(dep)}. The lease term is shorter than the useful life of ${life} years, and the machine goes back.`,
        tables: [
          journal('Journal, first year', [
            { dr: [['Machinery under Finance Lease', asset]], cr: [['Lease Liability', start], ['Bank', v.direct]], why: 'Machine taken on a finance lease, with the cost of arranging it' },
            { dr: [['Finance Charge', y1.finance]], cr: [['Lease Liability', y1.finance]], why: `Interest at ${rate}% on the liability` },
            { dr: [['Lease Liability', v.rent]], cr: [['Bank', v.rent]], why: 'Rent paid at the end of the year' },
            { dr: [['Depreciation', dep]], cr: [['Machinery under Finance Lease', dep]], why: 'Machine written off over the lease term' },
            { dr: [['Profit and Loss', dep + y1.finance]], cr: [['Depreciation', dep], ['Finance Charge', y1.finance]], why: 'Expenses closed' },
          ]),
          ledger('Lease Liability Account, first year', [['To Bank A/c (rent)', v.rent], ['To Balance c/d', y1.closing]], [['By Machinery under Finance Lease A/c', start], ['By Finance Charge A/c', y1.finance]]),
        ],
      },
      {
        text: '**(d)**',
        tables: [
          { caption: 'Extracts at the end of the first year', head: ['Particulars', '₹'], rows: [['Statement of profit and loss: finance charge', num(y1.finance)], ['Statement of profit and loss: depreciation', num(dep)], ['Total charge of the year', num(dep + y1.finance)], ['Balance sheet: machinery under finance lease', num(asset - dep)], ['Balance sheet: lease liability', num(y1.closing)]] },
        ],
      },
    ],
    guide: [
      step(1, `Present value of the rents, ${inr(ofRents)}, and of the guarantee only, ${inr(ofOwn)}`),
      step(1, `Lower of present value and fair value chosen: ${inr(start)}`),
      step(1, 'Charge worked on the falling balance in every year'),
      step(0.5, 'Last payment includes the guarantee, and the balance ends at nil'),
      step(1, `Asset of ${inr(asset)}, with the cost of arranging the lease`),
      step(1, `Depreciation of ${inr(dep)} over the lease term`),
      step(0.5, 'Journal entries for interest and rent'),
      step(1, `Extracts, with a liability of ${inr(y1.closing)}`),
    ],
    watch: [
      'The further residual value is no payment of the lessee. It matters for the lessor.',
      'Rent is not charged to profit and loss. Finance charge and depreciation take its place.',
      'After the start the asset and the liability go separate ways: one falls by depreciation, the other by the principal in each rent.',
    ],
  };
}

function verifyLessee(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const fs = factorsOf(s);
  const start = Math.round(sum(fs.map((x) => x * f('rent'))) + f('own') * (fs.at(-1) ?? NaN));
  const dep = (start + f('direct')) / fs.length;
  const charge = Math.round((start * grab(s, /implicit in the lease is (\d+)%/)) / 100);
  const book = s.answer.flatMap((b) => b.tables ?? []).find((t) => t.caption?.startsWith('Journal'));
  return start < f('fair') && agrees(s, { start, dep, charge, left: start - (f('rent') - charge), cost: charge + dep }) && book !== undefined && journalGap(book) === 0;
}

export const lesseeUnit = unitOf(1, 'A finance lease in the books of the lessee', 'First record, split of payments, entries and extracts', { build: buildLessee, verify: verifyLessee });

// ---------------------------------------------------------------- d2: the lessor

const M = { fair: 'Cost of the machine, equal to its fair value', end: 'Expected residual value, guaranteed by nobody' } as const;

function buildLessor(rng: Rng): DeskSheet | null {
  const [lessor, lessee] = [rng.pick(LESSORS), rng.pick(LESSEES)];
  const [rate, years] = [rng.pick(RATES), rng.pick([3, 4, 5])];
  const life = years + 1;
  const [rent, end] = [rng.step(1_20_000, 4_50_000, 10_000), rng.step(20_000, 90_000, 5000)];
  const fair = presentValue(rent, years, end, rate);
  const ofEnd = presentValue(0, years, end, rate);
  if (!whole(fair, ofEnd)) return null;
  const share = ((fair - ofEnd) / fair) * 100;
  if (share < 91) return null;
  const plan = schedule(fair, Array.from({ length: years }, (_, i) => rent + (i === years - 1 ? end : 0)), rate);
  const y1 = plan[0] as LeaseYear;
  const gross = rent * years + end;
  const unearned = gross - fair;

  return {
    prompt: {
      text: `${lessor} buys a machine and gives it on lease to ${lessee} for ${years} years. The machine can be used for ${life} years and comes back at the end of the lease. The rent is the same each year, is paid at the end of the year, and is fixed so that the lessor earns ${rate}% a year. Under AS 19:\n(a) Find the yearly rent.\n(b) State with two reasons whether this is a finance lease.\n(c) Find the unearned finance income, and spread it over the lease.\n(d) Prepare the Lease Receivable Account of the lessor for the first year.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(M, { fair, end }) }],
    },
    conventions: [factorLine(rate, years), ROUNDED, 'There are no other costs. The machine is sold for its residual value when it comes back.'],
    checkpoints: [
      money('need', 'Present value that the rents must bring in', fair - ofEnd, 'The residual value brings back a part of the cost.'),
      money('rent', 'Yearly rent', rent, 'Present value of the rents ÷ annuity factor.', (o) => Math.round((o.need ?? 0) / annuity(rate, years)), 1),
      money('unearned', 'Unearned finance income at the start', unearned, 'Everything that the lessor will receive, less what it is worth today.', (o) => (o.rent ?? 0) * years + end - fair),
      money('income', 'Finance income of the first year', y1.finance, 'The rate on the net investment, not on the rents.'),
      money('left', 'Lease receivable at the end of the first year', y1.closing, 'Income is added and the rent is taken off.', (o) => fair + (o.income ?? 0) - (o.rent ?? 0), 1),
    ],
    answer: [
      {
        text: [
          `**(a)** Present value of the residual value: ${inr(end)} × ${f3(factor(rate, years))} = ${inr(ofEnd)}`,
          `The rents must bring in: ${inr(fair)} − ${inr(ofEnd)} = ${inr(fair - ofEnd)}`,
          `Rent: ${inr(fair - ofEnd)} ÷ ${f3(annuity(rate, years))} = **${inr(rent)}**`,
          '',
          '**(b)** It is a finance lease.',
          `- The present value of the minimum lease payments is ${toDecimals(share, 1)}% of the fair value. This is substantially all of it.`,
          `- The lease covers ${years} of ${life} years, the major part of the economic life.`,
          'The machine does come back to the lessor, but nearly all risks and rewards have passed to the lessee.',
          '',
          `**(c)** Gross investment: ${inr(rent)} × ${years} + ${inr(end)} = ${inr(gross)}`,
          `Unearned finance income: ${inr(gross)} − ${inr(fair)} = **${inr(unearned)}**`,
        ].join('\n'),
        tables: [planTable('Finance income over the lease (last receipt includes the residual value)', 'Finance income', plan)],
      },
      { text: '**(d)**', tables: [ledger('Lease Receivable Account, first year', [['To Machinery A/c', fair], ['To Finance Income A/c', y1.finance]], [['By Bank A/c (rent)', rent], ['By Balance c/d', y1.closing]])] },
      { text: `The receivable is shown at the net investment. The machine is no longer a fixed asset of ${lessor}, so the lessor charges no depreciation.` },
    ],
    guide: [
      step(1, `Present value of the residual value, ${inr(ofEnd)}, deducted from the cost`),
      step(1, `Yearly rent of ${inr(rent)}`),
      step(1, 'Finance lease, with the comparison of present value and fair value'),
      step(0.5, 'Second reason: the term compared with the economic life'),
      step(1, `Gross investment of ${inr(gross)}, with the unguaranteed residual value`),
      step(0.5, `Unearned finance income of ${inr(unearned)}`),
      step(1, 'Income of each year at a constant rate on the balance'),
      step(1, `Lease Receivable Account, with a balance of ${inr(y1.closing)}`),
    ],
    watch: [
      'The residual value is guaranteed by nobody. It is still a part of the gross investment.',
      'Only the present value of the rents is compared with the fair value in part (b), since the residual value is not a minimum lease payment here.',
      'AS 19 gives no fixed percentage. Write the percentage and say why it is enough.',
    ],
  };
}

function verifyLessor(s: DeskSheet): boolean {
  const [fair, end] = [figure(s, M.fair), figure(s, M.end)];
  const fs = factorsOf(s);
  const need = Math.round(fair - end * (fs.at(-1) ?? NaN));
  const rent = Math.round(need / sum(fs));
  const income = Math.round((fair * grab(s, /earns (\d+)% a year/)) / 100);
  return agrees(s, { need, rent, unearned: fs.length * rent - (fair - end), income, left: fair - (rent - income) });
}

export const lessorUnit = unitOf(2, 'A finance lease in the books of the lessor', 'Rent, kind of lease, unearned finance income and the receivable', { build: buildLessor, verify: verifyLessor });
