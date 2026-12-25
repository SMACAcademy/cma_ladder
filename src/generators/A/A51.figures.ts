/**
 * A51 figure templates: minimum lease payments (c2), the first record and the implicit rate (c3), finance charge and
 * depreciation (c4), the lessor's investment (c5), operating rents (c6), sale and leaseback (c7) and Ind AS 116 (c8).
 * Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { annuity, factor, presentValue, rightOfUse, saleAndLeaseback, schedule, writeOffYears } from '@/engine/accounting/lease';
import type { Template } from '../api';
import { PERCENT, RUPEES, computedTextTemplate, err, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import type { Rng } from '../rng';
import { listOf, plus, twoMarks, whole } from './A36.shared';

export const LESSEES = ['Sahyadri Mills Ltd', 'Kaveri Prints Ltd', 'Nilgiri Foods Ltd', 'Aravali Tools Ltd', 'Malwa Textiles Ltd', 'Konkan Packers Ltd'] as const;
export const LESSORS = ['Deccan Leasing Ltd', 'Purvi Finance Ltd', 'Chilika Capital Ltd', 'Satpura Equipment Ltd'] as const;
export const ASSETS = ['a packing machine', 'a printing press', 'a set of looms', 'a cold storage unit', 'a scanning machine', 'a boiler'] as const;
const RATES = [8, 9, 10, 11, 12, 14] as const;
const f3 = (x: number) => toDecimals(x, 3);
/** 'Present value factors at 10% for years 1 to 3: 0.909, 0.826, 0.751.' */
export const factorLine = (rate: number, years: number): string => `Present value factors at ${rate}% for years 1 to ${years}: ${Array.from({ length: years }, (_, i) => f3(factor(rate, i + 1))).join(', ')}.`;
/** The factors printed in a question. */
export const printedFactors = (q: Pick<McqQuestion, 'conventions'>): number[] => (/years 1 to \d+: ([\d., ]+)\./.exec(q.conventions.join('\n'))?.[1] ?? '').split(', ').map(Number);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const ALL_AT_END = 'Rent is paid at the end of each year.';
const YEARLY = 'Finance charges are rounded to the nearest rupee.';

// ---------------------------------------------------------------- c2: minimum lease payments

const M = {
  rent: 'Rent a year', years: 'Lease term (years)', own: 'Residual value guaranteed by the lessee', third: 'Residual value guaranteed by an insurer', open: 'Residual value guaranteed by nobody', service: 'Maintenance a year, included in the rent', usage: 'Expected extra rent, based on hours of use',
} as const;
type Terms = Record<keyof typeof M, number>;
const termsOf = (rng: Rng): Terms => ({ rent: rng.step(80_000, 3_00_000, 10_000), years: rng.pick([3, 4, 5]), own: rng.step(20_000, 60_000, 5000), third: rng.step(10_000, 40_000, 5000), open: rng.step(10_000, 50_000, 5000), service: rng.step(4000, 12_000, 1000), usage: rng.step(8000, 24_000, 2000) });
const termRows = (t: Terms) => [{ head: ['Particulars', 'Figure'], rows: (Object.keys(M) as (keyof Terms)[]).map((k) => [M[k], k === 'years' ? String(t.years) : rupees(t[k])]) }];
const CONDITION = 'The lessor pays for the maintenance. The insurer has no connection with the lessee.';

const forLessee = figureTemplate({
  id: 'A51.minimum-lease-payments-of-the-lessee',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = termsOf(rng);
    if (new Set([t.own, t.third, t.open]).size < 3) return null;
    const rents = t.years * (t.rent - t.service);
    const right = rents + t.own;
    return {
      text: 'What are the minimum lease payments from the side of the lessee?',
      tables: termRows(t),
      conventions: [CONDITION],
      hints: ['Which amounts can the lessee be made to pay for the use of the asset itself?'],
      working: [
        { title: 'Rents without maintenance', text: `(${rupees(t.rent)} − ${rupees(t.service)}) × ${t.years} = ${rupees(rents)}` },
        { title: 'With the guarantee of the lessee', text: `${plus(rents, t.own)} = ${rupees(right)}` },
      ],
      explanation: `They are ${rupees(right)}. Costs of services, rent that depends on use, and residual value that the lessee does not guarantee are left out.`,
      answer: right,
      errors: [
        err(right + t.third, 'Added the guarantee of the insurer.', 'The lessee will not pay it. It counts only for the lessor.', true),
        err(right + t.years * t.service, 'Left the maintenance in the rent.', 'It is the price of a service, not of the asset.'),
        err(rents, 'Left out the guarantee given by the lessee.', 'The lessee can be called on to pay it.'),
        err(right + t.third + t.open, 'Added the whole residual value.', 'Only the part guaranteed by the lessee is a payment of the lessee.'),
        err(right + t.usage, 'Added the rent based on use.', 'It is contingent rent, and is an expense when it arises.'),
      ],
    };
  },
  check: (q) => val(q, M.years) * (val(q, M.rent) - val(q, M.service)) + val(q, M.own),
});

const forLessor = figureTemplate({
  id: 'A51.gross-investment-of-the-lessor',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = termsOf(rng);
    if (new Set([t.own, t.third, t.open]).size < 3) return null;
    const rents = t.years * (t.rent - t.service);
    const least = rents + t.own + t.third;
    const right = least + t.open;
    return {
      text: 'The lease is a finance lease. What is the gross investment of the lessor in the lease?',
      tables: termRows(t),
      conventions: [CONDITION],
      hints: ['Take the minimum lease payments of the lessor first. Who may give the guarantee?', 'What else does the lessor expect at the end?'],
      working: [
        { title: 'Rents without maintenance', text: `(${rupees(t.rent)} − ${rupees(t.service)}) × ${t.years} = ${rupees(rents)}` },
        { title: 'Minimum lease payments of the lessor', text: `${plus(rents, t.own, t.third)} = ${rupees(least)}` },
        { title: 'Gross investment', text: `${plus(least, t.open)} = ${rupees(right)}` },
      ],
      explanation: `The gross investment is ${rupees(right)}: minimum lease payments of the lessor and the unguaranteed residual value.`,
      answer: right,
      errors: [
        err(least, 'Stopped at the minimum lease payments.', 'The unguaranteed residual value is a part of the gross investment too.', true),
        err(right - t.third, 'Left out the guarantee of the insurer.', 'For the lessor, a guarantee by an independent party counts as well.'),
        err(right + t.years * t.service, 'Left the maintenance in the rent.', 'It pays for a service and is not a return from the asset.'),
        err(right + t.usage, 'Added the rent based on use.', 'Contingent rent is an income only when it arises.'),
        err(rents + t.own, 'Used the minimum lease payments of the lessee.', 'The lessor also looks at the other parts of the residual value.'),
      ],
    };
  },
  check: (q) => val(q, M.years) * (val(q, M.rent) - val(q, M.service)) + val(q, M.own) + val(q, M.third) + val(q, M.open),
});

// ---------------------------------------------------------------- c3: the first record and the rate

const firstRecord = figureTemplate({
  id: 'A51.recorded-by-the-lessee-at-the-start',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [rate, years] = [rng.pick(RATES), rng.pick([3, 4])];
    const [rent, own, open] = [rng.step(1_00_000, 4_00_000, 10_000), rng.step(20_000, 80_000, 10_000), rng.step(20_000, 80_000, 10_000)];
    const pv = presentValue(rent, years, own, rate);
    const lower = rng.bool();
    const fair = Math.round((pv * (lower ? 0.95 : 1.06)) / 1000) * 1000;
    const right = Math.min(pv, fair);
    const all = presentValue(rent, years, own + open, rate);
    if (own === open || !whole(pv, all) || Math.abs(all - fair) < 2000) return null;
    return {
      text: `${rng.pick(LESSEES)} takes ${rng.pick(ASSETS)} on a finance lease for ${years} years at a rent of ${rupees(rent)} a year. The lessee guarantees a residual value of ${rupees(own)}; the asset is expected to fetch ${rupees(own + open)} at the end. Its fair value today is ${rupees(fair)}. At what amount does the lessee record the asset and the liability?`,
      conventions: [ALL_AT_END, `The lessee cannot find the rate implicit in the lease. It could borrow the price at ${rate}% a year. ${factorLine(rate, years)}`],
      hints: ['Find the present value of what the lessee must pay, at the borrowing rate.', 'Compare it with the fair value.'],
      working: [
        { title: 'Rents', text: `${rupees(rent)} × ${f3(annuity(rate, years))} = ${rupees(presentValue(rent, years, 0, rate))}` },
        { title: 'Guaranteed residual value', text: `${rupees(own)} × ${f3(factor(rate, years))} = ${rupees(presentValue(0, years, own, rate))}` },
        { title: 'Lower of the two', text: `Present value ${rupees(pv)}; fair value ${rupees(fair)}; recorded ${rupees(right)}` },
      ],
      explanation: `Both the asset and the liability start at ${rupees(right)}, the ${lower ? 'fair value, as it is' : 'present value of the minimum lease payments, as it is'} the lower amount.`,
      answer: right,
      errors: [
        err(Math.max(pv, fair), 'Took the higher amount.', 'AS 19 asks for the lower of fair value and present value.', true),
        err(all, 'Included the residual value that nobody guarantees.', 'The lessee does not have to pay that part.'),
        err(presentValue(rent, years, 0, rate), 'Left out the residual value guaranteed by the lessee.', 'It is one of the minimum lease payments.'),
        err(rent * years + own, 'Added the payments without discounting.', 'Money paid later is worth less today.'),
        err(presentValue(rent, years, 0, rate) + own, 'Did not discount the guaranteed residual value.', `It is paid only after ${years} years.`),
      ],
    };
  },
  check(q) {
    const [rent = NaN, own = NaN, , fair = NaN] = amounts(q);
    const fs = printedFactors(q);
    return Math.min(fair, Math.round(rent * total(fs) + own * (fs.at(-1) ?? NaN)));
  },
});
const amounts = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));

const implicit = figureTemplate({
  id: 'A51.rate-implicit-in-the-lease',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const years = rng.pick([3, 4, 5]);
    const rates = rng.pick([[8, 10, 12, 14], [9, 11, 13, 15], [10, 12, 14, 16]] as const);
    const right = rng.pick(rates);
    const [rent, own, open] = [rng.step(1_00_000, 4_00_000, 10_000), rng.step(20_000, 60_000, 10_000), rng.step(20_000, 60_000, 10_000)];
    const fair = presentValue(rent, years, own + open, right);
    if (!whole(fair)) return null;
    const others = rates.filter((r) => r !== right);
    // The neighbour below is always shown, or the one above when there is none below.
    const keyed = others.find((r) => r === right - 2) ?? right + 2;
    const errors = others.map((r) => {
      const v = presentValue(rent, years, own + open, r);
      return err(r, `Took a rate at which the present value is too ${v > fair ? 'high' : 'low'}.`, `At ${r}% the lessor would get ${rupees(Math.round(v))} in present value, against a fair value of ${rupees(fair)}.`, r === keyed ? true : undefined);
    });
    return {
      text: `A lessor gives a machine with a fair value of ${rupees(fair)} on a finance lease for ${years} years at a rent of ${rupees(rent)} a year. The lessee guarantees a residual value of ${rupees(own)}, and the lessor expects ${rupees(open)} more that nobody guarantees. What is the interest rate implicit in the lease?`,
      tables: [{ head: ['Rate', `Factor for a yearly sum, ${years} years`, `Factor for the end of year ${years}`], rows: rates.map((r) => [`${r}%`, f3(annuity(r, years)), f3(factor(r, years))]) }],
      conventions: [ALL_AT_END, 'The lessor has no initial direct costs.'],
      hints: ['At this rate, all that the lessor receives is worth the fair value today. Does the unguaranteed part count?', 'Try one of the middle rates first.'],
      working: [
        { title: 'Received at the end', text: `${plus(own, open)} = ${rupees(own + open)}` },
        { title: `At ${right}%`, text: `${rupees(rent)} × ${f3(annuity(right, years))} + ${rupees(own + open)} × ${f3(factor(right, years))} = ${rupees(fair)}` },
      ],
      explanation: `At ${right}% the present value equals the fair value, so this is the implicit rate.`,
      answer: right,
      errors,
    };
  },
  check(q) {
    const [fair = NaN, rent = NaN, own = NaN, open = NaN] = amounts(q);
    const row = (q.prompt.tables?.[0]?.rows ?? []).find((r) => Math.abs(rent * Number(r[1]) + (own + open) * Number(r[2]) - fair) < 1);
    return parseFloat(row?.[0] ?? 'NaN');
  },
});

// ---------------------------------------------------------------- c4: charge and depreciation

const firstCharge = figureTemplate({
  id: 'A51.principal-in-the-first-rent',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const years = rng.pick([4, 5]);
    const rent = rng.step(1_00_000, 4_00_000, 10_000);
    const start = Math.round(presentValue(rent, years, 0, rate) / 1000) * 1000;
    const charge = (start * rate) / 100;
    const right = rent - charge;
    return {
      text: `A lessee records a finance lease at ${rupees(start)}. The rent is ${rupees(rent)} at the end of each year for ${years} years, and the implicit rate is ${rate}%. By how much does the first rent reduce the lease liability?`,
      hints: ['A part of the rent only pays for the use of the lessor’s money.'],
      working: [
        { title: 'Finance charge', text: `${rupees(start)} × ${rate}% = ${rupees(charge)}` },
        { title: 'Principal', text: `${rupees(rent)} − ${rupees(charge)} = ${rupees(right)}` },
      ],
      explanation: `The liability falls by ${rupees(right)}. The finance charge of ${rupees(charge)} is an expense of the year.`,
      answer: right,
      errors: [
        err(rent, 'Took the whole rent as a repayment.', 'The finance charge comes out of it first.', true),
        err(charge, 'Gave the finance charge.', 'It is an expense. Only the rest of the rent is a repayment.'),
        err(start / years, 'Spread the liability evenly over the years.', 'The charge falls as the liability falls, so the repayments grow.'),
        err(rent - (rent * rate) / 100, 'Took the rate on the rent.', 'Interest runs on the liability.'),
        err(rent - (rent * years - start) / years, 'Spread the finance charge evenly.', 'AS 19 asks for a constant rate on the balance that is still owed.'),
      ],
    };
  },
  check: (q) => (amounts(q)[1] ?? NaN) - ((amounts(q)[0] ?? NaN) * grab(q, /implicit rate is (\d+)%/)) / 100,
});

const secondCharge = figureTemplate({
  id: 'A51.finance-charge-of-the-second-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const years = rng.pick([4, 5]);
    const rent = rng.step(1_00_000, 4_00_000, 10_000);
    const start = Math.round(presentValue(rent, years, 0, rate) / 1000) * 1000;
    const s = schedule(start, Array.from({ length: years }, () => rent), rate);
    const [one, y2] = [s[0]?.finance ?? NaN, s[1]];
    const right = y2?.finance ?? NaN;
    const flat = (rent * years - start) / years;
    if (Math.abs(flat - right) < 1000) return null;
    return {
      text: `At the start of year 1 a lessee records a finance lease at ${rupees(start)}. Rent of ${rupees(rent)} is paid at the end of each of ${years} years. The implicit rate is ${rate}%. What is the finance charge of year 2?`,
      conventions: [YEARLY],
      hints: ['How much is owed at the start of year 2?'],
      working: [
        { title: 'Year 1', text: `Charge ${rupees(start)} × ${rate}% = ${rupees(one)}; owed at the end ${rupees(start)} + ${rupees(one)} − ${rupees(rent)} = ${rupees(y2?.opening ?? NaN)}` },
        { title: 'Year 2', text: `${rupees(y2?.opening ?? NaN)} × ${rate}% = ${rupees(right)}` },
      ],
      explanation: `The charge is ${rupees(right)}. It falls each year as the liability falls.`,
      answer: right,
      errors: [
        err(one, 'Repeated the charge of year 1.', 'A part of the debt was repaid at the end of year 1.', true),
        err(Math.round(((start - rent) * rate) / 100), 'Took the whole first rent off the liability.', 'A part of that rent was the charge of year 1.'),
        err(flat, 'Spread all finance charges evenly.', 'The rate on the balance has to stay the same, so the charge falls.'),
        err(rent - right, 'Gave the principal in the second rent.', 'The charge is the other part of the rent.'),
        err(s[2]?.finance ?? NaN, 'Went one year too far.', 'This is the charge of year 3.'),
      ],
    };
  },
  check: (q) => {
    const [start = NaN, rent = NaN] = amounts(q);
    const r = grab(q, /implicit rate is (\d+)%/) / 100;
    return Math.round((start + Math.round(start * r) - rent) * r);
  },
});

const inAdvance = figureTemplate({
  id: 'A51.charge-when-rent-is-paid-in-advance',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const years = rng.pick([4, 5]);
    const rent = rng.step(1_00_000, 4_00_000, 10_000);
    const start = rent + presentValue(rent, years - 1, 0, rate);
    const one = Math.round(((start - rent) * rate) / 100);
    const two = Math.round(((start - 2 * rent + one) * rate) / 100);
    const right = one + two;
    if (!whole(start)) return null;
    const late1 = Math.round((start * rate) / 100);
    const late2 = Math.round(((start + late1 - rent) * rate) / 100);
    return {
      text: `A lessee records a finance lease at ${rupees(start)} on 1 April 2025. The rent of ${rupees(rent)} is paid in advance on 1 April of each of ${years} years, for the first time on the day of the agreement. The implicit rate is ${rate}%. What is the total finance charge of the first two years, to 31 March 2027?`,
      conventions: [YEARLY],
      hints: ['How much is owed just after the first rent?', 'The second rent is paid on the first day of year 2.'],
      working: [
        { title: 'Year 1', text: `(${rupees(start)} − ${rupees(rent)}) × ${rate}% = ${rupees(one)}` },
        { title: 'Year 2', text: `(${rupees(start - rent)} + ${rupees(one)} − ${rupees(rent)}) × ${rate}% = ${rupees(two)}` },
        { title: 'Together', text: `${plus(one, two)} = ${rupees(right)}` },
      ],
      explanation: `The charge of both years is ${rupees(right)}. The first rent is paid before any interest has run, so all of it is principal.`,
      answer: right,
      errors: [
        err(late1 + late2, 'Treated the rents as paid at the end of each year.', 'The lessor has the first rent from the first day, and it earns no interest.', true),
        err(2 * one, 'Used the charge of year 1 for both years.', 'The second rent lowers the balance on the first day of year 2.'),
        err(one, 'Gave the charge of one year.', 'The question asks for two years.'),
        err(one + Math.round(((start - 2 * rent) * rate) / 100), 'Forgot the charge of year 1 when finding the balance for year 2.', 'It had been added to the liability on 31 March 2026.'),
        err(one + late1, 'Left the second rent out of year 2.', 'It is paid on 1 April 2026, at the start of that year.'),
      ],
    };
  },
  check: (q) => {
    const [start = NaN, rent = NaN] = amounts(q);
    const r = grab(q, /implicit rate is (\d+)%/) / 100;
    const one = Math.round((start - rent) * r);
    return one + Math.round((start - rent + one - rent) * r);
  },
});

const depreciation = figureTemplate({
  id: 'A51.depreciation-of-the-lessee',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [term, life] = rng.pick([[4, 5], [4, 6], [5, 6], [5, 8], [3, 4], [6, 8]] as const);
    const keeps = rng.bool();
    const asset = rng.step(2, 9, 1) * 1_20_000;
    const [direct, scrap] = [rng.step(1, 3, 1) * 12_000, rng.step(1, 3, 1) * 12_000];
    const left = keeps ? scrap : 0;
    const right = (asset + direct - left) / writeOffYears(term, life, keeps);
    if (!whole(right) || direct === scrap) return null;
    return {
      text: `A lessee records a machine under a finance lease at ${rupees(asset)} and pays ${rupees(direct)} to arrange the lease. The lease runs for ${term} years; the machine can be used for ${life} years. ${keeps ? `At the end the machine passes to the lessee, who expects to use it to the end of its life and then sell it for ${rupees(scrap)}.` : 'At the end the machine goes back to the lessor. The lessee guarantees no residual value.'} What is the depreciation of a year?`,
      conventions: ['Depreciation is on the straight line. The cost of arranging the lease was directly caused by it.'],
      hints: ['For how many years will the lessee have the use of the machine?', 'Is the cost of arranging the lease an expense or a part of the asset?'],
      working: [
        { title: 'To be written off', text: `${plus(asset, direct)}${left > 0 ? ` − ${rupees(left)}` : ''} = ${rupees(asset + direct - left)}` },
        { title: 'Years', text: keeps ? `Ownership is certain, so the useful life of ${life} years` : `The shorter of ${term} and ${life} years` },
        { title: 'Depreciation', text: `${rupees(asset + direct - left)} ÷ ${keeps ? life : term} = ${rupees(right)}` },
      ],
      explanation: `The depreciation is ${rupees(right)} a year. ${keeps ? 'The machine is used for its whole life, although the lease is shorter.' : 'The lessee has the machine only for the lease term.'}`,
      answer: right,
      errors: [
        err((asset + direct - left) / (keeps ? term : life), keeps ? 'Used the lease term.' : 'Used the useful life.', keeps ? 'The lessee will keep the machine after the lease.' : 'The machine leaves the lessee when the lease ends.', true),
        err((asset - left) / (keeps ? life : term), 'Left out the cost of arranging the lease.', 'AS 19 adds initial direct costs of the lessee to the asset.'),
        err(asset / (keeps ? term : life), 'Used the wrong number of years and left out the cost of arranging the lease.', 'Initial direct costs are a part of the asset, and ownership decides the years.'),
        ...(keeps ? [err((asset + direct) / life, 'Did not deduct the expected selling price.', 'That amount is not lost through use.')] : [err((asset + direct - scrap) / term, 'Deducted a residual value.', 'Nothing comes back to the lessee at the end.')]),
      ],
    };
  },
  check: (q) => {
    const [asset = NaN, direct = NaN, scrap = 0] = amounts(q);
    const keeps = q.prompt.text.includes('passes to the lessee');
    return (asset + direct - (keeps ? scrap : 0)) / (keeps ? grab(q, /used for (\d+) years/) : Math.min(grab(q, /runs for (\d+) years/), grab(q, /used for (\d+) years/)));
  },
});

// ---------------------------------------------------------------- c5: the lessor

const rentFor = (rng: Rng) => {
  const [rate, years] = [rng.pick(RATES), rng.pick([3, 4, 5])];
  const [rent, end] = [rng.step(1_00_000, 4_00_000, 10_000), rng.step(30_000, 90_000, 10_000)];
  return { rate, years, rent, end, fair: presentValue(rent, years, end, rate) };
};

const unearned = figureTemplate({
  id: 'A51.unearned-finance-income',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { rate, years, rent, end, fair } = rentFor(rng);
    if (!whole(fair)) return null;
    const right = rent * years + end - fair;
    return {
      text: `${rng.pick(LESSORS)} buys a machine for ${rupees(fair)}, its fair value, and gives it on a finance lease for ${years} years. The rent is fixed so that the lessor earns ${rate}% a year. The machine is expected to be worth ${rupees(end)} at the end, and nobody guarantees this. How much is the unearned finance income at the start of the lease?`,
      conventions: [ALL_AT_END, factorLine(rate, years)],
      hints: ['First find the yearly rent: which present value must the rents bring in?', 'Compare all that will be received with its present value.'],
      working: [
        { title: 'Present value of the rents', text: `${rupees(fair)} − ${rupees(end)} × ${f3(factor(rate, years))} = ${rupees(presentValue(rent, years, 0, rate))}` },
        { title: 'Rent', text: `${rupees(presentValue(rent, years, 0, rate))} ÷ ${f3(annuity(rate, years))} = ${rupees(rent)}` },
        { title: 'Gross investment', text: `${rupees(rent)} × ${years} + ${rupees(end)} = ${rupees(rent * years + end)}` },
        { title: 'Unearned finance income', text: `${rupees(rent * years + end)} − ${rupees(fair)} = ${rupees(right)}` },
      ],
      explanation: `It is ${rupees(right)}. The lessor takes it to income over ${years} years at ${rate}% on the net investment.`,
      answer: right,
      errors: [
        err(rent * years - fair, 'Left the residual value out of the gross investment.', 'The lessor expects it, so it is a part of the gross investment.', true),
        err(Math.round((fair / annuity(rate, years)) * years) - fair, 'Fixed the rent as if it had to pay for the whole machine.', 'The residual value brings back a part of the money.'),
        err(Math.round((fair * rate) / 100) * years, 'Took the first year’s income for every year.', 'The income falls as the net investment falls.'),
        err(Math.round((fair * rate) / 100), 'Gave the income of the first year.', 'The question asks for the income of all years together.'),
        err(rent * years + end - presentValue(rent, years, 0, rate), 'Compared with the present value of the rents only.', 'The present value of the residual value belongs to the net investment as well.'),
      ],
    };
  },
  check(q) {
    const [fair = NaN, end = NaN] = amounts(q);
    const fs = printedFactors(q);
    const rent = Math.round((fair - end * (fs.at(-1) ?? NaN)) / total(fs));
    return rent * fs.length + end - fair;
  },
});

const secondIncome = figureTemplate({
  id: 'A51.finance-income-of-the-second-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { rate, years, rent, end, fair } = rentFor(rng);
    if (!whole(fair)) return null;
    const s = schedule(fair, Array.from({ length: years }, () => rent), rate);
    const [y1, y2] = [s[0], s[1]];
    const lessee = schedule(presentValue(rent, years, 0, rate), Array.from({ length: years }, () => rent), rate)[1];
    if (years < 3 || !y1 || !y2 || !lessee || !whole(lessee.opening)) return null;
    const right = y2.finance;
    return {
      text: `A lessor records a finance lease as a receivable of ${rupees(fair)}. The rent is ${rupees(rent)} a year for ${years} years, and an unguaranteed residual value of ${rupees(end)} is expected at the end. The implicit rate is ${rate}%. What finance income does the lessor show for year 2?`,
      conventions: [ALL_AT_END, 'Finance income is rounded to the nearest rupee. The receivable is the net investment at the start.'],
      hints: ['What is the net investment at the start of year 2?'],
      working: [
        { title: 'Year 1', text: `Income ${rupees(fair)} × ${rate}% = ${rupees(y1.finance)}; net investment at the end ${rupees(fair)} + ${rupees(y1.finance)} − ${rupees(rent)} = ${rupees(y2.opening)}` },
        { title: 'Year 2', text: `${rupees(y2.opening)} × ${rate}% = ${rupees(right)}` },
      ],
      explanation: `The income of year 2 is ${rupees(right)}. The rest of the rent, ${rupees(rent - right)}, reduces the receivable.`,
      answer: right,
      errors: [
        err(y1.finance, 'Repeated the income of year 1.', 'The net investment has fallen since then.', true),
        err(lessee.finance, 'Used the liability of the lessee.', 'The lessor also has money tied up in the residual value.'),
        err(Math.round(((rent * years + end - fair) / years)), 'Spread the unearned income evenly.', 'AS 19 asks for a constant return on the net investment.'),
        err(Math.round(((fair - rent) * rate) / 100), 'Took the whole first rent off the receivable.', 'A part of it was the income of year 1.'),
        err(rent - right, 'Gave the part of the rent that reduces the receivable.', 'The income is the other part.'),
      ],
    };
  },
  check(q) {
    const [fair = NaN, rent = NaN] = amounts(q);
    const r = grab(q, /implicit rate is (\d+)%/) / 100;
    return Math.round((fair - (rent - Math.round(fair * r))) * r);
  },
});

// ---------------------------------------------------------------- c6: operating leases

const freeYear = figureTemplate({
  id: 'A51.rent-spread-over-an-operating-lease',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 6]);
    const free = rng.pick([1, 2]);
    const [low, up] = [rng.step(60_000, 2_40_000, 12_000), rng.step(12_000, 36_000, 12_000)];
    const n1 = rng.pick([1, 2]);
    const n2 = years - free - n1;
    const sum = n1 * low + n2 * (low + up);
    const right = sum / years;
    if (n2 < 1 || !whole(right)) return null;
    const yr = (n: number) => (n === 1 ? 'one year' : n === 2 ? 'two years' : `${n} years`);
    return {
      text: `A shop is taken on an operating lease for ${years} years. No rent is due for the first ${free === 1 ? 'year' : 'two years'}. After that the rent is ${rupees(low)} a year for ${yr(n1)} and ${rupees(low + up)} a year for the last ${yr(n2)}. How much rent is charged to the profit and loss of the first year?`,
      conventions: ['The shop is used equally in all years. Rent is spread on the straight line.'],
      hints: ['Does the lessee have the use of the shop in the first year?'],
      working: [
        { title: 'All rents', text: `${n1} × ${rupees(low)} + ${n2} × ${rupees(low + up)} = ${rupees(sum)}` },
        { title: 'A year', text: `${rupees(sum)} ÷ ${years} = ${rupees(right)}` },
      ],
      explanation: `Each year bears ${rupees(right)}, also a year without payment, because the benefit is the same in all years.`,
      answer: right,
      errors: [
        err(sum / (years - free), 'Spread the rent over the years with payments only.', 'The lease has begun, and the shop is used from the first day.', true),
        err(low, 'Charged the rent of the first year with a payment.', 'The expense follows the use, not the payments.'),
        err(low + up, 'Charged the highest rent.', 'All rents are spread over all years.'),
        err((low * (years - free)) / years, 'Left out the increase in the rent.', 'It is fixed in advance, so it is a part of the rents to be spread.'),
        err(low + up / 2, 'Took the middle of the two rents.', 'The two rents run for different times, and there are years without rent.'),
      ],
    };
  },
  check: (q) => {
    const [low = NaN, high = NaN] = amounts(q);
    const words: Record<string, number> = { one: 1, two: 2 };
    const years = grab(q, /operating lease for (\d+) years/);
    const free = q.prompt.text.includes('first two years') ? 2 : 1;
    const n1 = words[/a year for (one|two) year/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    return (n1 * low + (years - free - n1) * high) / years;
  },
});

const payable = figureTemplate({
  id: 'A51.rent-payable-in-the-balance-sheet',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 6]);
    const [first, step] = [rng.step(60_000, 1_80_000, 12_000), rng.step(6000, 24_000, 6000)];
    const at = rng.int(2, years - 2);
    const rents = Array.from({ length: years }, (_, i) => first + i * step);
    const even = total(rents) / years;
    const paid = total(rents.slice(0, at));
    const right = even * at - paid;
    if (!whole(even)) return null;
    return {
      text: `Office space is taken on an operating lease for ${years} years. The rent is ${rupees(first)} for year 1 and rises by ${rupees(step)} every year, as fixed in the agreement. The rent of each year is paid in that year. What liability for rent stands in the balance sheet of the lessee at the end of year ${at}?`,
      conventions: ['Rent is charged to profit and loss on the straight line.'],
      hints: ['How much has been charged so far, and how much has been paid?'],
      working: [
        { title: 'Charge of a year', text: `${rupees(total(rents))} ÷ ${years} = ${rupees(even)}` },
        { title: `Charged in ${at} years`, text: `${rupees(even)} × ${at} = ${rupees(even * at)}` },
        { title: `Paid in ${at} years`, text: `${rents.slice(0, at).map((x) => rupees(x)).join(' + ')} = ${rupees(paid)}` },
        { title: 'Liability', text: `${rupees(even * at)} − ${rupees(paid)} = ${rupees(right)}` },
      ],
      explanation: `The liability is ${rupees(right)}. It grows while the payments are below the average, and is used up in the later years.`,
      answer: right,
      errors: [
        err(even - (rents[at - 1] ?? NaN), 'Took the difference of the last year only.', 'The differences of the earlier years are still owed.', true),
        err((even - first) * at, 'Used the first rent for every year.', 'The rent has risen each year.'),
        err(even, 'Gave the charge of one year.', 'Most of it has been paid.'),
        err(right + (rents[at - 1] ?? NaN), 'Left out the last payment.', `The rent of year ${at} was paid in that year.`),
        err(even - first, 'Took the difference of the first year only.', 'The question asks for the end of a later year.'),
      ],
    };
  },
  check: (q) => {
    const [first = NaN, step = NaN] = amounts(q);
    const [years, at] = [grab(q, /for (\d+) years/), grab(q, /end of year (\d+)/)];
    // Charge: the rent of the middle year. The gap closes evenly on both sides of it.
    return at * (first + (step * (years - 1)) / 2) - (at * first + (step * at * (at - 1)) / 2);
  },
});

// ---------------------------------------------------------------- c7: sale and leaseback

const S = { carrying: 'Carrying amount in the books of the seller', fair: 'Fair value', price: 'Selling price' } as const;
/** 'a profit of ₹ 3,00,000', 'a loss of …' or 'nothing'. */
export const saidAs = (x: number): string => (x === 0 ? 'nothing' : `a ${x > 0 ? 'profit' : 'loss'} of ${rupees(Math.abs(x))}`);
const said = (now: number, deferred: number) => `Now ${saidAs(now)}; deferred ${saidAs(deferred)}`;

const saleNow = computedTextTemplate({
  id: 'A51.result-of-a-sale-and-operating-leaseback',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const u = 1_00_000;
    const carrying = rng.int(40, 90) * u;
    const kind = rng.pick(['above', 'fallen', 'loss', 'below'] as const);
    const [a, b] = [rng.int(5, 12) * u, rng.int(3, 9) * u];
    if (a === b) return null;
    const [fair, price] = { above: [carrying + a, carrying + a + b], fallen: [carrying - a, carrying - a + b], loss: [carrying + a, carrying - b], below: [carrying + a + b, carrying + a] }[kind] as [number, number];
    const compensated = kind === 'loss' && rng.bool();
    const { now, deferred } = saleAndLeaseback(carrying, fair, price, compensated);
    const whole1 = price - carrying;
    const over = price > fair;
    const pairs = new Map<string, [string, string]>([
      [said(whole1, 0), ['Took the whole difference to profit and loss at once.', over ? 'Only the part up to the fair value belongs to this year.' : 'A loss that low rents make good is deferred.']],
      [said(0, whole1), ['Deferred the whole difference.', 'This is the rule for a finance lease. Here the leaseback is an operating lease.']],
      [said(fair - carrying, price - fair), ['Split the price at the fair value.', 'The split is needed only when the price is above the fair value.']],
      [said(price - fair, fair - carrying), ['Exchanged the two parts.', over ? 'The change up to the fair value belongs to the present. What the price adds to it is a matter of the future rents.' : 'Nothing is split at the fair value when the price is below it.']],
      [said(fair - carrying, 0), over ? ['Left out what has to be deferred.', 'The excess of the price over the fair value has to be shown too.'] : ['Used the fair value in place of the price.', 'The seller received the price, and the difference is measured from it.']],
    ]);
    const right = said(now, deferred);
    pairs.delete(right);
    const errors = [...pairs].map(([t, [m, w]], i) => err(t, m, w, i === 0 ? true : undefined));
    if (errors.length < 3) return null;
    return {
      text: `${rng.pick(LESSEES)} sells a machine and takes it back on an operating lease. How is the difference between price and carrying amount treated under AS 19?`,
      tables: [listOf(S, { carrying, fair, price })],
      conventions: [
        compensated ? 'The rents are set below the market, to make good the loss on the sale.' : 'The rents are not below the market, so they do not make good a loss.',
        '“Now” means the profit and loss of the year of sale. “Deferred” is spread over the time for which the machine is expected to be used.',
      ],
      hints: ['First compare the carrying amount with the fair value.', 'Then compare the price with the fair value.'],
      working: [
        { title: 'Carrying amount and fair value', text: `${rupees(carrying)} and ${rupees(fair)}: ${fair < carrying ? `a fall of ${rupees(carrying - fair)} is a loss now` : 'no loss from a fall in value'}` },
        { title: 'Price and fair value', text: price > fair ? `The price is ${rupees(price - fair)} above the fair value: deferred` : price < carrying && compensated ? 'The loss is made good by low rents: deferred' : 'The price is not above the fair value: the difference belongs to this year' },
        { title: 'Result', text: right },
      ],
      explanation: `${right}.`,
      correct: right,
      errors,
    };
  },
  check: (q) => {
    const [c, f, p] = [val(q, S.carrying), val(q, S.fair), val(q, S.price)];
    const fall = Math.min(0, f - c);
    const basis = Math.min(c, f);
    if (p > f) return said(fall + f - basis, p - f);
    const low = q.conventions[0]?.includes('to make good the loss') === true;
    return low && p < basis ? said(fall, p - basis) : said(fall + p - basis, 0);
  },
});

const financeBack = figureTemplate({
  id: 'A51.profit-released-on-a-finance-leaseback',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 8]);
    const gain = years * rng.step(20_000, 90_000, 10_000);
    const carrying = rng.step(8_00_000, 20_00_000, 50_000);
    const price = carrying + gain;
    const old = years + rng.pick([-1, 1, 2]);
    const right = gain / years;
    return {
      text: `${rng.pick(LESSEES)} sells a machine with a carrying amount of ${rupees(carrying)} for ${rupees(price)}, its fair value, and takes it back on a finance lease of ${years} years. The seller would have written the machine off in ${old} more years. After the sale it is written off evenly over the lease term. How much of the profit on the sale is taken to the profit and loss of the first year?`,
      conventions: ['The sale and the lease begin on the first day of the year.'],
      hints: ['Has the seller really given up the machine?', 'The difference is released in step with the depreciation.'],
      working: [
        { title: 'Profit deferred', text: `${rupees(price)} − ${rupees(carrying)} = ${rupees(gain)}` },
        { title: 'Released in a year', text: `${rupees(gain)} ÷ ${years} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is released each year, in proportion to the depreciation of the leased machine. In substance the seller has borrowed money on the machine.`,
      answer: right,
      errors: [
        err(gain, 'Took the whole profit at once.', 'This is the rule for an operating leaseback at fair value. With a finance lease the difference is deferred.', true),
        err(gain / old, 'Spread the profit over the old remaining life.', 'The leased machine is now written off over the lease term.'),
        err(gain - right, 'Gave the part that stays deferred.', 'The question asks for the part released in the first year.'),
        err(price / years, 'Spread the price in place of the profit.', 'This is the depreciation of the leased machine.'),
        err(carrying / years, 'Spread the old carrying amount.', 'Only the difference between price and carrying amount is released.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[1] ?? NaN) - (amounts(q)[0] ?? NaN)) / grab(q, /finance lease of (\d+) years/),
});

// ---------------------------------------------------------------- c8: Ind AS 116

const R = { liability: 'Present value of the rents not yet paid', before: 'First rent, paid on the day the lease starts', incentive: 'Received from the lessor as an incentive to sign', direct: 'Paid to an agent for arranging the lease', restore: 'Present value of the cost of clearing the building at the end, which the lessee must bear', training: 'Cost of moving in and training staff' } as const;

const useAsset = figureTemplate({
  id: 'A51.right-of-use-asset-at-the-start',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = { liability: rng.step(4_00_000, 12_00_000, 10_000), before: rng.step(90_000, 2_40_000, 10_000), incentive: rng.step(10_000, 40_000, 5000), direct: rng.step(8000, 30_000, 2000), restore: rng.step(20_000, 60_000, 5000), training: rng.step(12_000, 40_000, 1000) };
    const right = rightOfUse({ liability: p.liability, paidBefore: p.before, incentive: p.incentive, directCosts: p.direct, restoration: p.restore });
    return {
      text: `${rng.pick(LESSEES)} follows Ind AS 116 and takes a building on lease. At what amount does it first record the right-of-use asset?`,
      tables: [listOf(R, p)],
      hints: ['Start with the lease liability.', 'Which other costs were needed to get this right of use?'],
      working: [{ title: 'Right-of-use asset', text: `${plus(p.liability, p.before, p.direct, p.restore)} − ${rupees(p.incentive)} = ${rupees(right)}` }],
      explanation: `The asset starts at ${rupees(right)}. The lease liability is ${rupees(p.liability)} only. Moving and training are expenses.`,
      answer: right,
      errors: [
        err(p.liability, 'Made the asset equal to the liability.', 'Rent paid at the start, direct costs and the duty to clear the building are added, and incentives deducted.', true),
        err(right + p.incentive, 'Forgot the incentive.', 'The lessor has paid back a part of the price.'),
        err(right + p.training, 'Included the cost of moving in and training.', 'It does not buy the right to use the building.'),
        err(right - p.restore, 'Left out the cost of clearing the building.', 'The duty arises from the lease, so the estimate is a part of the cost.'),
        err(right - p.before, 'Left out the rent paid at the start.', 'It is no longer owed, but it was paid for the right of use.'),
        err(right - p.direct, 'Left out the cost of arranging the lease.', 'Initial direct costs of the lessee are added to the asset.'),
      ],
    };
  },
  check: (q) => val(q, R.liability) + val(q, R.before) - val(q, R.incentive) + val(q, R.direct) + val(q, R.restore),
});

const firstYearGap = figureTemplate({
  id: 'A51.first-year-cost-under-both-standards',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const years = rng.pick([3, 4, 5]);
    const rent = rng.step(1_00_000, 5_00_000, 10_000);
    const start = presentValue(rent, years, 0, rate);
    const interest = (start * rate) / 100;
    if (!whole(start, start / years, interest)) return null;
    const right = start / years + interest - rent;
    if (right < 2000) return null;
    const early = Math.round(((start - rent) * rate) / 100 + start / years - rent);
    return {
      text: `Office space is taken for ${years} years at a rent of ${rupees(rent)} a year. Under AS 19 it is an operating lease. By how much is the total cost of the first year higher under Ind AS 116 than under AS 19?`,
      conventions: [ALL_AT_END, `The rate to be used is ${rate}%. ${factorLine(rate, years)}`, 'There are no other costs. The right-of-use asset is written off on the straight line. The lessee uses no exemption.'],
      hints: ['Under AS 19 the cost is the rent.', 'Under Ind AS 116 the cost has two parts.'],
      working: [
        { title: 'Lease liability and asset', text: `${rupees(rent)} × ${f3(annuity(rate, years))} = ${rupees(start)}` },
        { title: 'Ind AS 116', text: `Depreciation ${rupees(start / years)} + interest ${rupees(interest)} = ${rupees(start / years + interest)}` },
        { title: 'Difference', text: `${rupees(start / years + interest)} − ${rupees(rent)} = ${rupees(right)}` },
      ],
      explanation: `The first year costs ${rupees(right)} more. Interest is highest in the first year. In the last years the cost is lower, and over the whole lease both totals are ${rupees(rent * years)}.`,
      answer: right,
      errors: [
        err(interest, 'Took the interest as the difference.', 'The rent of AS 19 is replaced by depreciation as well as interest.', true),
        err(rent - start / years, 'Compared the rent with the depreciation only.', 'Interest on the liability is a cost too.'),
        err(start / years, 'Gave the depreciation.', 'The question asks for the difference between two total costs.'),
        ...(early > 0 ? [err(early, 'Took the interest after deducting the first rent.', 'The rent is paid only at the end of the year.')] : []),
        err(start - rent, 'Compared the liability with the rent.', 'The liability is a balance. The cost of the year is needed.'),
      ],
    };
  },
  check: (q) => {
    const fs = printedFactors(q);
    const start = Math.round((amounts(q)[0] ?? NaN) * total(fs));
    return start * (1 / fs.length + grab({ ...q, prompt: { ...q.prompt, text: q.conventions.join(' ') } }, /used is (\d+)%/) / 100) - (amounts(q)[0] ?? NaN);
  },
});

export const figureTemplates: Template[] = [
  forLessee, firstCharge, freeYear, forLessor, firstRecord, secondCharge, depreciation, payable, financeBack, useAsset, implicit, inAdvance, unearned, secondIncome, saleNow, firstYearGap,
].map((t) => twoMarks(t as Template));
