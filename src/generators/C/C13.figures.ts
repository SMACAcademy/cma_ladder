/**
 * C13 figure templates: small computations that the standards 1 to 12 imply. The options are the exact
 * results of named slips, and each `check` works the figure again from the printed question.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { COUNT, RUPEES, count, err, figureTemplate, money, pickFirm, rupees, table, v } from './C13.shared';

const grab = (s: string, re: RegExp): number => Number((re.exec(s)?.[1] ?? 'NaN').replace(/,/g, ''));

// ---------------------------------------------------------------- c2: capacity

const YEARS = ['2021-22', '2022-23', '2023-24', '2024-25', '2025-26'] as const;
const EVENTS = ['Shut for four months by a flood', 'Strike of three months', 'Fire in the main shop', 'Supply of power cut by a storm for ten weeks'] as const;

const normal = figureTemplate({
  id: 'C13.normal-capacity',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const installed = rng.step(80_000, 1_60_000, 10_000);
    const bad = rng.int(0, 4);
    const out = YEARS.map((_, i) => (installed * (i === bad ? rng.int(28, 45) : rng.int(66, 92))) / 100);
    const ok = out.filter((_, i) => i !== bad);
    const total = ok.reduce((a, b) => a + b, 0);
    const answer = total / 4;
    if (!Number.isInteger(answer) || !out.every(Number.isInteger)) return null;
    const all = (total + (out[bad] as number)) / 5;
    return {
      text: `${pickFirm(rng)} has an installed capacity of ${count(installed)} units a year. Its output in five years is shown below. What is its normal capacity, on the average of the normal years?`,
      tables: [table(['Year', 'Output (units)', 'Remarks'], YEARS.map((y, i) => [y, count(out[i] as number), i === bad ? rng.pick(EVENTS) : 'Normal working']))],
      hints: ['Which of the years says nothing about ordinary conditions?'],
      working: [
        { title: 'Normal years', text: `${ok.map((x) => count(x)).join(' + ')} = ${count(total)}` },
        { title: 'Average of four years', text: `${count(total)} ÷ 4 = ${count(answer)} units` },
      ],
      explanation: `Normal capacity is ${count(answer)} units. The year ${YEARS[bad]} is left out, because an abnormal event lowered its output.`,
      answer,
      errors: [
        err(all, 'Averaged all five years.', 'A year disturbed by an abnormal event is left out.', true),
        err(total / 5, 'Left out the abnormal year, but still divided by five.', 'Only four years are in the total.'),
        err(Math.max(...out), 'Took the best year.', 'Normal capacity is an average, not a record.'),
        err(installed, 'Gave the installed capacity.', 'That is what the plant could make at most.'),
        err(out[4] === out[bad] ? (out[3] as number) : (out[4] as number), 'Took the latest normal year alone.', 'One year is not an average.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[2] === 'Normal working').map((r) => Number((r[1] ?? '').replace(/,/g, '')));
    return rows.reduce((a, b) => a + b, 0) / rows.length;
  },
});

const M = { machines: 'Machines', shifts: 'Shifts a day, of 8 hours each', off: 'Weekly offs and holidays in the year', service: 'Planned servicing, hours for each machine', setup: 'Normal set-up time, hours for each machine', orders: 'Time lost for want of orders, hours for each machine' } as const;

const practical = figureTemplate({
  id: 'C13.practical-capacity-in-hours',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [machines, shifts, off] = [rng.int(4, 15), rng.int(1, 3), rng.int(60, 70)];
    const [service, setup, orders] = [rng.step(40, 160, 10), rng.step(30, 120, 10), rng.step(60, 300, 20)];
    const each = (365 - off) * shifts * 8;
    const answer = machines * (each - service - setup);
    return {
      text: `From the figures of a machine shop for a year of 365 days, what is its practical capacity in machine hours?`,
      tables: [table(['Particulars', 'Figure'], [[M.machines, count(machines)], [M.shifts, count(shifts)], [M.off, count(off)], [M.service, count(service)], [M.setup, count(setup)], [M.orders, count(orders)]])],
      hints: ['Take off what cannot be avoided inside the shop. Is a lack of orders inside it?'],
      working: [
        { title: 'Working hours of one machine', text: `(365 - ${off}) × ${shifts * 8} = ${count(each)}` },
        { title: 'Less servicing and set-up', text: `${count(each)} - ${service} - ${setup} = ${count(each - service - setup)}` },
        { title: 'All machines', text: `${count(each - service - setup)} × ${machines} = ${count(answer)} hours` },
      ],
      explanation: `Practical capacity is ${count(answer)} machine hours. Time lost for want of orders is an outside factor. It makes capacity idle, but does not reduce it.`,
      answer,
      errors: [
        err(answer - machines * orders, 'Deducted the time lost for want of orders.', 'Practical capacity allows only for causes inside the plant.', true),
        err(machines * each, 'Took off the holidays only.', 'Planned servicing and set-up time cannot be avoided either.'),
        err(machines * (each - service), 'Left the set-up time in.', 'Normal set-up time is an unavoidable stoppage.'),
        err(machines * (each - shifts * (service + setup)), 'Deducted the servicing and set-up time once for every shift.', 'The hours are given for each machine for the whole year.'),
        err(machines * ((365 - off) * 8 - service - setup), 'Counted one shift only.', 'The table gives the number of shifts worked each day.'),
        err(machines * (each - service - orders), 'Deducted the time without orders in place of the set-up time.', 'Set-up time is unavoidable inside the plant. Want of orders comes from outside.'),
        err(machines * (365 * shifts * 8 - service - setup), 'Counted the weekly offs and holidays as working days.', 'The shop is closed on those days.'),
      ],
    };
  },
  check: (q) => {
    const days = 365 - v(q, M.off);
    return v(q, M.machines) * v(q, M.shifts) * 8 * days - v(q, M.machines) * (v(q, M.service) + v(q, M.setup));
  },
});

// ---------------------------------------------------------------- c3: material

const imported = figureTemplate({
  id: 'C13.imported-material',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const usd = rng.step(4000, 15_000, 500);
    const rate = rng.int(84, 95);
    const later = rate + rng.int(1, 4);
    const [duty, freight, interest, credit] = [rng.step(20_000, 90_000, 1000), rng.step(8000, 30_000, 500), rng.step(4000, 18_000, 500), rng.step(60_000, 1_40_000, 1000)];
    const base = usd * rate;
    const answer = base + duty + freight;
    return {
      text: `${pickFirm(rng)} imported a chemical. The table gives the particulars. At what cost is the material valued?`,
      tables: [
        table(['Particulars', 'Details'], [
          ['Invoice price', `$ ${count(usd)}`],
          ['Rupees for a dollar on the date of the transaction', `₹ ${rate}`],
          ['Rupees for a dollar on the date of payment', `₹ ${later}`],
          ['Customs duty, not refundable', rupees(duty)],
          ['Tax on the import, credit available', rupees(credit)],
          ['Freight and insurance to the factory', rupees(freight)],
          ['Interest on the loan taken to buy it', rupees(interest)],
        ]),
      ],
      hints: ['Which exchange rate belongs to the purchase, and which to its financing?'],
      working: [
        { title: 'Price in rupees', text: `${count(usd)} × ${rate} = ${rupees(base)}` },
        { title: 'Add duty and freight', text: `${rupees(base)} + ${rupees(duty)} + ${rupees(freight)} = ${rupees(answer)}` },
      ],
      explanation: `The material is valued at ${rupees(answer)}. The later change of the exchange rate, the tax with a credit and the interest are all kept out.`,
      answer,
      errors: [
        err(usd * later + duty + freight, 'Used the exchange rate on the date of payment.', 'The rate on the date of the transaction is used. Later changes are not a cost of the material.', true),
        err(answer + interest, 'Included the interest.', 'Finance cost is not a part of material cost.'),
        err(answer + credit, 'Included the tax with a credit.', 'The credit gives this tax back.'),
        err(answer - duty, 'Left out the customs duty.', 'It is not refunded, so the firm bears it.'),
        err(answer - freight, 'Left out the freight and insurance.', 'They are spent to bring the material to the factory.'),
      ],
    };
  },
  check: (q) => v(q, 'Invoice price') * v(q, 'Rupees for a dollar on the date of the transaction') + v(q, 'Customs duty, not refundable') + v(q, 'Freight and insurance to the factory'),
});

const transit = figureTemplate({
  id: 'C13.rate-after-normal-transit-loss',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const kg = rng.step(1000, 4000, 200);
    const pct = rng.pick([2, 4, 5, 10]);
    const lost = (kg * pct) / 100;
    const good = kg - lost;
    const rate = rng.int(90, 400);
    const total = rate * good;
    const [freight, claim, grant] = [rng.step(6000, 20_000, 500), rng.step(2000, 9000, 500), rng.step(5000, 24_000, 1000)];
    const price = total - freight + claim + grant;
    if (price <= 0 || price % 100 !== 0) return null;
    return {
      text: `${pickFirm(rng)} bought ${count(kg)} kg of a raw material. On the way, ${count(lost)} kg was lost, which is normal. At what rate per kg is the material received taken into the stores?`,
      tables: [money([['Purchase price', price], ['Freight inward', freight], ['Recovered from the carrier for the loss', claim], ['Government subsidy on this purchase', grant]])],
      hints: ['What did the whole lot finally cost? How many kilograms are left to bear it?'],
      working: [
        { title: 'Net cost', text: `${rupees(price)} + ${rupees(freight)} - ${rupees(claim)} - ${rupees(grant)} = ${rupees(total)}` },
        { title: 'Quantity received', text: `${count(kg)} - ${count(lost)} = ${count(good)} kg` },
        { title: 'Rate', text: `${rupees(total)} ÷ ${count(good)} = ${rupees(rate)} per kg` },
      ],
      explanation: `The rate is ${rupees(rate)} per kg. The good quantity bears a normal loss, after what was recovered. The subsidy also reduces the cost.`,
      answer: rate,
      errors: [
        err(total / kg, 'Divided by the quantity bought.', 'The kilograms lost cannot bear any cost.', true),
        err((total + claim + grant) / good, 'Left out the recovery and the subsidy.', 'Both reduce the cost of the material.'),
        err((total + grant) / good, 'Left out the subsidy.', 'A subsidy on a material reduces its cost.'),
        err((total - freight) / good, 'Left out the freight.', 'Freight inward is a part of the cost of material.'),
        err((total + 2 * claim) / good, 'Added the money recovered from the carrier.', 'It is a recovery, so it is deducted.'),
      ],
    };
  },
  check: (q) => {
    const [kg, lost] = [grab(q.prompt.text, /bought ([\d,]+) kg/), grab(q.prompt.text, /way, ([\d,]+) kg/)];
    return (v(q, 'Purchase price') + v(q, 'Freight inward') - v(q, 'Recovered from the carrier for the loss') - v(q, 'Government subsidy on this purchase')) / (kg - lost);
  },
});

// ---------------------------------------------------------------- c4: employees and direct expenses

const E = { pay: 'Salaries, wages and allowances', fund: 'Contribution of the firm to provident fund', bonus: 'Bonus and ex gratia', house: 'Cost of free and cheap housing', rent: 'Rent recovered from employees', arrears: 'Wages of 2022-23, paid under a court order', fine: 'Penalty under a labour law', vrs: 'Voluntary retirement payments' } as const;

const employee = figureTemplate({
  id: 'C13.employee-cost-of-the-year',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const years = rng.pick([4, 5, 8]);
    const x = { pay: k(12_00_000, 24_00_000, 20_000), fund: k(1_00_000, 2_40_000, 5000), bonus: k(80_000, 2_00_000, 5000), house: k(90_000, 2_20_000, 5000), rent: k(12_000, 40_000), arrears: k(60_000, 1_80_000, 5000), fine: k(10_000, 50_000), vrs: years * k(50_000, 1_20_000, 5000) };
    const part = x.vrs / years;
    const base = x.pay + x.fund + x.bonus + x.house - x.rent;
    const answer = base + part;
    return {
      text: `${pickFirm(rng)} collects its employee cost for 2025-26. The voluntary retirement payments are expected to benefit ${years} years, and this is the first. By the standard on employee cost, how much is the cost of the year?`,
      tables: [money((Object.keys(E) as (keyof typeof E)[]).map((n) => [E[n], x[n]] as const))],
      hints: ['Take each line: service of this year, a recovery, the past, a penalty, or a benefit for several years?'],
      working: [
        { title: 'Pay and benefits', text: `${rupees(x.pay)} + ${rupees(x.fund)} + ${rupees(x.bonus)} + ${rupees(x.house)} - ${rupees(x.rent)} = ${rupees(base)}` },
        { title: 'Voluntary retirement', text: `${rupees(x.vrs)} ÷ ${years} = ${rupees(part)}` },
        { title: 'Employee cost', text: `${rupees(base)} + ${rupees(part)} = ${rupees(answer)}` },
      ],
      explanation: `The employee cost is ${rupees(answer)}. Wages of a past year and the penalty are kept out. The retirement payments are spread, and the yearly part is an indirect cost.`,
      answer,
      errors: [
        err(base + x.vrs, 'Charged the voluntary retirement payments in full.', `They are spread over the ${years} years that benefit.`, true),
        err(answer + x.arrears, 'Included the wages of the past year.', 'Pay for past periods is not employee cost of this year.'),
        err(answer + x.fine, 'Included the penalty.', 'Penalties never enter employee cost.'),
        err(answer - x.house + x.rent, 'Left the housing out altogether.', 'Benefits in kind are employee cost, less what is recovered.'),
        err(answer + x.rent, 'Did not deduct the rent recovered.', 'A recovery from employees reduces the cost of the benefit.'),
        err(base, 'Left out the voluntary retirement payments.', 'This year bears its part of them.'),
      ],
    };
  },
  check: (q) => v(q, E.pay) + v(q, E.fund) + v(q, E.bonus) + v(q, E.house) - v(q, E.rent) + v(q, E.vrs) / grab(q.prompt.text, /benefit (\d) years/),
});

const lump = figureTemplate({
  id: 'C13.one-time-fee-as-direct-expense',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 6]);
    const life = rng.step(40_000, 1_20_000, 10_000);
    const rate = rng.int(4, 15);
    const fee = rate * life;
    const made = rng.step(5000, 30_000, 1000);
    const roy = rng.int(3, 12);
    const late = rng.step(2000, 9000, 500);
    if (Math.abs(made - life / years) < 0.1 * made) return null;
    const answer = made * (rate + roy);
    return {
      text: `For a new product, ${pickFirm(rng)} paid a one-time fee of ${rupees(fee)} for a design. The design will serve ${years} years, and about ${count(life)} units will be made with it. The owner also gets a royalty of ${rupees(roy)} for each unit made. In the first year ${count(made)} units were made, and a fine of ${rupees(late)} was paid for late payment. How much are the direct expenses of the year?`,
      conventions: ['The benefit of the design follows the output.'],
      hints: ['Turn the fee into an amount for each unit.'],
      working: [
        { title: 'Fee for each unit', text: `${rupees(fee)} ÷ ${count(life)} = ${rupees(rate)}` },
        { title: 'Direct expenses', text: `${count(made)} × (${rupees(rate)} + ${rupees(roy)}) = ${rupees(answer)}` },
      ],
      explanation: `The direct expenses are ${rupees(answer)}. A one-time payment is spread over the estimated output. The fine is left out.`,
      answer,
      errors: [
        err(fee / years + made * roy, 'Spread the fee evenly over the years.', 'The benefit follows the output, so each unit bears the same part.', true),
        err(answer + late, 'Included the fine.', 'Penalties are not a part of direct expenses.'),
        err(made * roy, 'Left out the fee.', 'The units of this year must bear their part of the fee.'),
        err(made * rate, 'Left out the royalty.', 'A royalty on each unit made is a direct expense.'),
        err(fee + made * roy, 'Charged the whole fee to the first year.', 'It will serve later units as well.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    return (grab(t, /fee of ₹ ([\d,]+)/) * grab(t, /year ([\d,]+) units/)) / grab(t, /about ([\d,]+) units/) + grab(t, /royalty of ₹ ([\d,]+)/) * grab(t, /year ([\d,]+) units/);
  },
});

// ---------------------------------------------------------------- c5: overheads

const F = { installed: 'Installed capacity (units)', normal: 'Normal capacity (units)', actual: 'Actual production (units)', fixed: 'Fixed production overheads', variable: 'Variable production overheads' } as const;

const unabsorbed = figureTemplate({
  id: 'C13.cost-of-abnormal-idle-capacity',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const installed = rng.step(20_000, 60_000, 5000);
    const nor = (installed * rng.pick([75, 80, 90])) / 100;
    const act = (nor * rng.pick([60, 70, 75, 80])) / 100;
    const rate = rng.int(8, 30);
    const fixed = rate * nor;
    const variable = act * rng.int(4, 14);
    if (!Number.isInteger(nor) || !Number.isInteger(act)) return null;
    const answer = rate * (nor - act);
    return {
      text: `In a slack year ${pickFirm(rng)} made less than its normal output. By CAS 3, how much overhead is left unabsorbed because of the low output?`,
      tables: [table(['Particulars', 'Figure'], [[F.installed, count(installed)], [F.normal, count(nor)], [F.actual, count(act)], [F.fixed, rupees(fixed)], [F.variable, rupees(variable)]])],
      hints: ['Which overheads are absorbed on normal capacity, and which on actual output?'],
      working: [
        { title: 'Fixed overhead rate', text: `${rupees(fixed)} ÷ ${count(nor)} = ${rupees(rate)} a unit` },
        { title: 'Output below normal', text: `${count(nor)} - ${count(act)} = ${count(nor - act)} units` },
        { title: 'Not absorbed', text: `${count(nor - act)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} of fixed overheads is not absorbed. It is no part of the cost of the units, and it is shown in the reconciliation statement. Variable overheads are absorbed on actual production, so none is left.`,
      answer,
      errors: [
        err((fixed * (installed - act)) / installed, 'Measured the shortfall from installed capacity.', 'Fixed overheads are absorbed on normal capacity.', true),
        err(((fixed + variable) * (nor - act)) / nor, 'Applied the shortfall to variable overheads too.', 'Variable overheads arise only with actual output and are fully absorbed.'),
        err((fixed * (installed - nor)) / installed, 'Took the gap between installed and normal capacity.', 'That gap is normal and is already in the rate.'),
        err(rate * act, 'Gave the overheads that were absorbed.', 'The question asks for the part that was not.'),
      ],
    };
  },
  check: (q) => v(q, F.fixed) * (1 - v(q, F.actual) / v(q, F.normal)),
});

const perUnit = figureTemplate({
  id: 'C13.overhead-in-a-unit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const installed = rng.step(20_000, 60_000, 5000);
    const nor = (installed * rng.pick([70, 75, 80])) / 100;
    const busy = rng.bool();
    const act = busy ? (installed * rng.pick([85, 90, 95])) / 100 : (nor * rng.pick([60, 70, 75, 80])) / 100;
    const base = Math.max(nor, act);
    const [fr, vr] = [rng.int(12, 40), rng.int(5, 20)];
    if (!Number.isInteger(nor) || !Number.isInteger(act)) return null;
    const [fixed, variable] = [fr * base, vr * act];
    const answer = fr + vr;
    return {
      text: `${pickFirm(rng)} works out the cost of goods sent to its own branch under CAS 4. How much production overhead does each unit bear?`,
      tables: [table(['Particulars', 'Figure'], [[F.installed, count(installed)], [F.normal, count(nor)], [F.actual, count(act)], [F.fixed, rupees(fixed)], [F.variable, rupees(variable)]])],
      hints: ['Compare normal capacity with actual production before you divide the fixed overheads.'],
      working: [
        { title: 'Base for fixed overheads', text: `The higher of ${count(nor)} and ${count(act)}: ${count(base)} units` },
        { title: 'Fixed', text: `${rupees(fixed)} ÷ ${count(base)} = ${rupees(fr)}` },
        { title: 'Variable', text: `${rupees(variable)} ÷ ${count(act)} = ${rupees(vr)}` },
        { title: 'Together', text: `${rupees(fr)} + ${rupees(vr)} = ${rupees(answer)}` },
      ],
      explanation: `Each unit bears ${rupees(answer)}. ${busy ? 'Actual production was above normal capacity, so it is the base for the fixed part.' : 'Actual production was below normal capacity, so normal capacity is the base for the fixed part.'}`,
      answer,
      errors: [
        err(fixed / Math.min(nor, act) + vr, busy ? 'Divided the fixed overheads by normal capacity, though more was made.' : 'Divided the fixed overheads by actual production.', 'CAS 4 takes normal capacity or actual use, whichever is higher.', true),
        err(fixed / act + variable / base, 'Exchanged the bases of the two parts.', 'Fixed overheads go by the higher figure, and variable overheads by actual production.'),
        err((fixed + variable) / Math.min(nor, act), 'Divided all the overheads by the smaller figure.', 'The fixed part needs the higher of the two.'),
        err(fixed / installed + vr, 'Divided the fixed overheads by installed capacity.', 'Installed capacity is not the base for absorption.'),
        err(fr + variable / nor, 'Divided the variable overheads by normal capacity.', 'Variable overheads belong to actual production.'),
        err(fr, 'Left out the variable overheads.', 'Each unit made has caused them.'),
        err((fixed + variable) / installed, 'Divided all the overheads by installed capacity.', 'Neither part is absorbed on that base.'),
      ],
    };
  },
  check: (q) => v(q, F.fixed) / Math.max(v(q, F.normal), v(q, F.actual)) + v(q, F.variable) / v(q, F.actual),
});

const A = { office: 'Pay of the general office', works: 'Pay of the works office', fees: 'Fees of non-executive directors', soft: 'Accounts software bought at the start of the year', rent: 'Rent of cars under an operating lease', fin: 'Finance charge in a finance lease of office machines', fine: 'Fine for a late return' } as const;

const admin = figureTemplate({
  id: 'C13.administrative-overheads-of-the-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const years = rng.pick([3, 4, 5]);
    const x = { office: k(6_00_000, 12_00_000, 10_000), works: k(1_20_000, 2_60_000, 5000), fees: k(40_000, 1_20_000, 5000), soft: years * k(30_000, 80_000, 5000), rent: k(80_000, 2_00_000, 5000), fin: k(15_000, 60_000), fine: k(5000, 25_000) };
    const part = x.soft / years;
    const answer = x.office + x.fees + part + x.rent;
    return {
      text: `From the list below, how much are the administrative overheads of ${pickFirm(rng)} for the year under CAS 11? The software will be used for ${years} years.`,
      tables: [money((Object.keys(A) as (keyof typeof A)[]).map((n) => [A[n], x[n]] as const))],
      hints: ['Does the cost serve the whole entity, in this year, and is it neither finance cost nor a penalty?'],
      working: [
        { title: 'Software for one year', text: `${rupees(x.soft)} ÷ ${years} = ${rupees(part)}` },
        { title: 'Total', text: `${rupees(x.office)} + ${rupees(x.fees)} + ${rupees(part)} + ${rupees(x.rent)} = ${rupees(answer)}` },
      ],
      explanation: `They are ${rupees(answer)}. The works office belongs to production overheads, and the finance charge to interest and financing charges. The fine is left out.`,
      answer,
      errors: [
        err(answer + x.works, 'Included the works office.', 'Administration of the works is a production overhead.', true),
        err(answer + x.fin, 'Included the finance charge of the lease.', 'It is a finance cost.'),
        err(answer - part + x.soft, 'Charged the software in full.', `It is spread over ${years} years of use.`),
        err(answer - x.fees, 'Left out the fees of the non-executive directors.', 'They are not employees, and their fees are administrative overheads.'),
        err(answer - x.rent, 'Left out the rent of the cars.', 'Rent of an operating lease is included in full.'),
        err(answer + x.fine, 'Included the fine.', 'Penalties are left out.'),
      ],
    };
  },
  check: (q) => v(q, A.office) + v(q, A.fees) + v(q, A.rent) + v(q, A.soft) / grab(q.prompt.text, /used for (\d) years/),
});

// ---------------------------------------------------------------- c6: utilities and repairs

const U = { coal: 'Coal and water', wages: 'Wages of the boiler house', over: 'Repairs and depreciation of the boiler house', pipe: 'Cost of the steam lines to the shops', office: 'Share of general office costs', interest: 'Interest on the loan for the boiler', sold: 'Received for steam supplied to a neighbour' } as const;

const steam = figureTemplate({
  id: 'C13.cost-of-steam-for-own-use',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const x = { coal: k(3_00_000, 6_00_000, 10_000), wages: k(60_000, 1_40_000, 5000), over: k(50_000, 1_20_000, 5000), pipe: k(12_000, 40_000), office: k(20_000, 60_000), interest: k(15_000, 50_000), sold: k(20_000, 70_000) };
    const gross = x.coal + x.wages + x.over + x.pipe;
    const answer = gross - x.sold;
    return {
      text: `${pickFirm(rng)} makes steam for its own shops and gives a little to a neighbour. By the standard on utilities, what is the net cost of the steam used in its shops?`,
      tables: [money((Object.keys(U) as (keyof typeof U)[]).map((n) => [U[n], x[n]] as const))],
      hints: ['Steam for own use bears material, wages, factory overheads and the cost of bringing it to the shops.'],
      working: [
        { title: 'Cost of making and carrying', text: `${rupees(x.coal)} + ${rupees(x.wages)} + ${rupees(x.over)} + ${rupees(x.pipe)} = ${rupees(gross)}` },
        { title: 'Less recovery', text: `${rupees(gross)} - ${rupees(x.sold)} = ${rupees(answer)}` },
      ],
      explanation: `The net cost is ${rupees(answer)}. A utility for own use bears no general office cost and no finance cost. Money from outsiders is deducted.`,
      answer,
      errors: [
        err(answer + x.office, 'Included a share of general office costs.', 'Only a utility transferred to another company or sold bears that share.', true),
        err(answer + x.interest, 'Included the interest.', 'Finance cost is not a part of the cost of utilities.'),
        err(answer - x.pipe, 'Left out the steam lines.', 'The cost of distribution is a part of the cost of a utility.'),
        err(gross, 'Did not deduct the money from the neighbour.', 'A recovery reduces the cost of the utility.'),
        err(gross + x.sold, 'Added the money from the neighbour.', 'It is money received, so it is deducted.'),
      ],
    };
  },
  check: (q) => v(q, U.coal) + v(q, U.wages) + v(q, U.over) + v(q, U.pipe) - v(q, U.sold),
});

const R = { inhouse: 'Repairs by our own staff', contract: 'Bills of contractors', spares: 'Our spares used by the contractors', overhaul: 'Major overhaul of the turbine', flood: 'Repairs after a flood', old: 'Sale of old parts' } as const;

const repairs = figureTemplate({
  id: 'C13.repairs-of-the-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const years = rng.pick([3, 4, 5]);
    const x = { inhouse: k(60_000, 1_60_000, 5000), contract: k(50_000, 1_40_000, 5000), spares: k(12_000, 40_000), overhaul: years * k(30_000, 80_000, 5000), flood: k(25_000, 90_000, 5000), old: k(4000, 15_000) };
    const part = x.overhaul / years;
    const answer = x.inhouse + x.contract + x.spares + part - x.old;
    return {
      text: `What is the repairs and maintenance cost of ${pickFirm(rng)} for the year? The turbine is overhauled once in ${years} years, and this is the first of them.`,
      tables: [money((Object.keys(R) as (keyof typeof R)[]).map((n) => [R[n], x[n]] as const))],
      conventions: ['The old parts came from ordinary repairs.'],
      hints: ['One item serves several years, one is abnormal, and one brings money in.'],
      working: [
        { title: 'Overhaul for one year', text: `${rupees(x.overhaul)} ÷ ${years} = ${rupees(part)}` },
        { title: 'Total', text: `${rupees(x.inhouse)} + ${rupees(x.contract)} + ${rupees(x.spares)} + ${rupees(part)} - ${rupees(x.old)} = ${rupees(answer)}` },
      ],
      explanation: `The cost is ${rupees(answer)}. The overhaul is spread over ${years} years, the flood is abnormal, and the sale of old parts is a recovery.`,
      answer,
      errors: [
        err(answer - part + x.overhaul, 'Charged the whole overhaul to one year.', `It is spread over the ${years} years that benefit.`, true),
        err(answer + x.flood, 'Included the repairs after the flood.', 'They arose from an abnormal event.'),
        err(answer - x.spares, 'Left out the spares given to the contractors.', 'All resources used for the job are its cost.'),
        err(answer + 2 * x.old, 'Added the sale of old parts.', 'A recovery is deducted.'),
        err(answer - part, 'Left out the overhaul.', 'This year bears its part.'),
      ],
    };
  },
  check: (q) => v(q, R.inhouse) + v(q, R.contract) + v(q, R.spares) - v(q, R.old) + v(q, R.overhaul) / grab(q.prompt.text, /once in (\d) years/),
});

// ---------------------------------------------------------------- c7: transport, and cost of production

const PLACES = ['Nashik', 'Surat', 'Madurai', 'Bhopal', 'Cuttack', 'Jaipur', 'Hubballi', 'Ranchi', 'Guntur'] as const;

const freight = figureTemplate({
  id: 'C13.equalised-freight',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const where = rng.shuffle(PLACES).slice(0, 3);
    const t = where.map(() => rng.step(100, 900, 50));
    const f = where.map(() => rng.step(400, 1800, 20));
    const [tons, cost] = [t.reduce((a, b) => a + b, 0), t.reduce((a, b, i) => a + b * (f[i] as number), 0)];
    const answer = cost / tons;
    const simple = f.reduce((a, b) => a + b, 0) / 3;
    const late = rng.step(20, 90, 5) * tons;
    return {
      text: `${pickFirm(rng)} sends its goods to three depots by hired lorries. Detention charges of ${rupees(late)} were also paid. What is the equalised cost of transport per tonne?`,
      tables: [table(['Depot', 'Tonnes', 'Freight per tonne'], where.map((w, i) => [w, count(t[i] as number), rupees(f[i] as number)]))],
      hints: ['A depot that takes more goods must count for more.'],
      working: [
        { title: 'Total freight', text: `${t.map((x, i) => `${count(x)} × ${rupees(f[i] as number)}`).join(' + ')} = ${rupees(cost)}` },
        { title: 'Average', text: `${rupees(cost)} ÷ ${count(tons)} = ${rupees(answer)} per tonne` },
      ],
      explanation: `The equalised cost is ${rupees(answer)} per tonne. Detention charges are not a part of the cost of transport.`,
      answer,
      errors: [
        err(simple, 'Took the simple average of the three rates.', 'The rates must be weighted by the tonnes sent.', true),
        err(answer + late / tons, 'Included the detention charges.', 'Detention and demurrage are left out of the cost of transport.'),
        err(simple + late / tons, 'Took the simple average and added the detention charges.', 'Weight the rates, and leave the charges out.'),
        err(Math.max(...f), 'Took the highest rate.', 'Equalised cost is an average.'),
        err(Math.min(...f), 'Took the lowest rate.', 'Equalised cost is an average.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/[₹ ,]/g, ''))) as [number, number]);
    return rows.reduce((s, r) => s + r[0] * r[1], 0) / rows.reduce((s, r) => s + r[0], 0);
  },
});

const T = { variable: 'Drivers, fuel, tyres and repairs', fixed: 'Insurance, permits and depreciation', crash: 'Repairs after a serious accident, included in the first line', inKm: 'Work done inward (tonne-km)', outKm: 'Work done outward (tonne-km)', cover: 'Transit insurance on goods sent out', tonnes: 'Goods sent out (tonnes)' } as const;

const fleet = figureTemplate({
  id: 'C13.outward-cost-of-own-fleet',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const tonnes = rng.step(400, 1200, 100);
    const [inKm, outKm] = [rng.step(20_000, 60_000, 5000), rng.step(60_000, 1_40_000, 10_000)];
    const perKm = rng.int(5, 12);
    const running = perKm * (inKm + outKm);
    const crash = rng.step(20_000, 60_000, 5000);
    const fixed = Math.round((running * rng.pick([25, 30, 35, 40])) / 100 / 1000) * 1000;
    const variable = running - fixed + crash;
    const cover = tonnes * rng.int(20, 60);
    const share = perKm * outKm;
    const answer = (share + cover) / tonnes;
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${pickFirm(rng)} carries material in and goods out with its own lorries. By the standard on transport, what is the average outward cost per tonne of goods sent out?`,
      tables: [table(['Particulars', 'Figure'], [[T.variable, rupees(variable)], [T.fixed, rupees(fixed)], [T.crash, rupees(crash)], [T.inKm, count(inKm)], [T.outKm, count(outKm)], [T.cover, rupees(cover)], [T.tonnes, count(tonnes)]])],
      conventions: ['Fleet cost is shared between inward and outward work on tonne-kilometres.'],
      hints: ['Remove the abnormal item, share what is left, and add what belongs only to outward goods.'],
      working: [
        { title: 'Normal fleet cost', text: `${rupees(variable)} + ${rupees(fixed)} - ${rupees(crash)} = ${rupees(running)}` },
        { title: 'Outward share', text: `${rupees(running)} × ${count(outKm)} ÷ ${count(inKm + outKm)} = ${rupees(share)}` },
        { title: 'With insurance', text: `${rupees(share)} + ${rupees(cover)} = ${rupees(share + cover)}` },
        { title: 'Per tonne', text: `${rupees(share + cover)} ÷ ${count(tonnes)} = ${rupees(answer)}` },
      ],
      explanation: `The outward cost is ${rupees(answer)} per tonne. The accident is abnormal, and the inward share belongs to the cost of material.`,
      answer,
      errors: [
        err((((running + crash) * outKm) / (inKm + outKm) + cover) / tonnes, 'Left the accident repairs in.', 'Abnormal costs are not a part of the cost of transport.', true),
        err((running + cover) / tonnes, 'Charged the whole fleet cost to outward goods.', 'The inward work bears its share.'),
        err(share / tonnes, 'Left out the transit insurance.', 'It is a part of the cost of transport.'),
        err((((running - fixed) * outKm) / (inKm + outKm) + cover) / tonnes, 'Left out the fixed cost of the fleet.', 'Insurance, permits and depreciation are operating costs too.'),
        err((((running + cover) * outKm) / (inKm + outKm)) / tonnes, 'Shared the transit insurance with the inward work.', 'It was paid for goods sent out only.'),
      ],
    };
  },
  check: (q) => {
    const net = v(q, T.variable) + v(q, T.fixed) - v(q, T.crash);
    return ((net / (v(q, T.inKm) + v(q, T.outKm))) * v(q, T.outKm) + v(q, T.cover)) / v(q, T.tonnes);
  },
});

const G = { material: 'Material, employees and direct expenses', works: 'Works overheads and quality control', admin: 'Administrative overheads relating to production', general: 'Other administrative overheads', free: 'Value of dyes supplied free by the customer', interest: 'Interest', loss: 'Material lost in a fire', scrap: 'Sale of normal scrap' } as const;

const supplyCost = figureTemplate({
  id: 'C13.cost-of-goods-for-supply',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const x = { material: k(3_00_000, 7_00_000, 10_000), works: k(80_000, 2_00_000, 5000), admin: k(20_000, 60_000), general: k(20_000, 70_000), free: k(15_000, 60_000), interest: k(10_000, 40_000), loss: k(12_000, 45_000), scrap: k(4000, 16_000) };
    const lots = rng.pick([4, 5, 8, 10]);
    const mould = lots * k(6000, 20_000);
    const part = mould / lots;
    const answer = x.material + x.works + x.admin + x.free + part - x.scrap;
    return {
      text: `${pickFirm(rng)} makes a lot of printed cloth for a customer. The customer also lent a set of rollers that cost ${rupees(mould)} and will serve ${lots} such lots. What is the cost of production of this lot under CAS 4?`,
      tables: [money((Object.keys(G) as (keyof typeof G)[]).map((n) => [G[n], x[n]] as const))],
      conventions: ['The material lost in the fire is not included in the first line.'],
      hints: ['Count every resource in the cloth, even one that the maker did not pay for.'],
      working: [
        { title: 'Rollers for one lot', text: `${rupees(mould)} ÷ ${lots} = ${rupees(part)}` },
        { title: 'Cost of production', text: `${rupees(x.material)} + ${rupees(x.works)} + ${rupees(x.admin)} + ${rupees(x.free)} + ${rupees(part)} - ${rupees(x.scrap)} = ${rupees(answer)}` },
      ],
      explanation: `The cost of production is ${rupees(answer)}. Free inputs and a share of the lent rollers are included. General administration, interest and the fire loss are not.`,
      answer,
      errors: [
        err(answer - x.free - part, 'Left out what the customer supplied free.', 'CAS 4 includes free inputs and the amortised cost of free tools.', true),
        err(answer + x.general, 'Included the other administrative overheads.', 'Only administration that relates to production is included.'),
        err(answer + x.interest, 'Included the interest.', 'Finance cost is not a part of the cost of production.'),
        err(answer + x.loss, 'Included the material lost in the fire.', 'It is an abnormal cost.'),
        err(answer - part, 'Left out the rollers.', 'Each lot bears its part of the cost of free tools.'),
        err(answer - x.admin, 'Left out all the administrative overheads.', 'The part that relates to production is included.'),
      ],
    };
  },
  check: (q) => v(q, G.material) + v(q, G.works) + v(q, G.admin) + v(q, G.free) - v(q, G.scrap) + grab(q.prompt.text, /cost ₹ ([\d,]+)/) / grab(q.prompt.text, /serve (\d+) such/),
});

export const figureTemplates: Template[] = [normal, practical, imported, transit, employee, lump, unabsorbed, perUnit, admin, steam, repairs, freight, fleet, supplyCost].map((t) => twoMarks(t));
