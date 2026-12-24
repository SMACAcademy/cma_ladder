/**
 * C12 figure templates: rates on normal capacity, idle capacity, the machine hour rate, set-up time,
 * blanket and departmental rates, under- and over-absorption with its treatment, and selling overheads.
 * The options are the exact results of named slips, and each `check` works the figure again from the
 * printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, rupees, sum, val } from './costing.shared';

const SHOPS = ['Machining', 'Assembly', 'Pressing', 'Finishing', 'Moulding', 'Painting'] as const;

// ---------------------------------------------------------------- c1: normal capacity

const normalRate = figureTemplate({
  id: 'C12.fixed-overhead-rate-on-normal-capacity',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const normal = rng.step(6000, 15_000, 500);
    const lost = rng.step(1000, 3000, 500);
    const installed = normal + lost;
    const actual = normal - rng.step(1000, 2500, 500);
    const rate = rng.step(20, 90, 5);
    const cost = normal * rate;
    return {
      text: `${pickFirm(rng)} can run its machines for at most ${count(installed)} hours a year. Over several ordinary years, stoppages of every usual kind have taken ${count(lost)} hours a year on an average. This year the machines ran ${count(actual)} hours because orders were short. Fixed production overheads are ${rupees(cost)}. At what rate per machine hour are they absorbed?`,
      conventions: ['Overheads are absorbed as CAS 3 requires.'],
      hints: ['Fixed production overheads are absorbed on normal capacity.'],
      working: [
        { title: 'Normal capacity', text: `${count(installed)} − ${count(lost)} = ${count(normal)} hours` },
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(normal)} = ${rupees(rate)}` },
      ],
      explanation: `Normal capacity is ${count(normal)} hours, so the rate is ${rupees(rate)} an hour. The hours lost for want of orders do not raise the rate.`,
      answer: rate,
      errors: [
        err(cost / installed, 'Divided by installed capacity.', 'Hours that are always lost can carry no overhead, so part of the cost would stay unabsorbed.', true),
        err(cost / actual, 'Divided by the hours really run.', 'A shortage of orders is no reason to load more overhead on each hour.'),
        err(cost / (actual - lost), 'Took the usual stoppages off the hours really run.', 'The stoppages are deducted from installed capacity.'),
        err(cost / (installed + lost), 'Added the usual stoppages to installed capacity.', 'They are hours lost, so they come off.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) / (grab(q, /at most ([\d,]+) hours/) - grab(q, /taken ([\d,]+) hours/)),
});

const idleCost = figureTemplate({
  id: 'C12.cost-of-abnormal-idle-capacity',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const normal = rng.step(4000, 12_000, 500);
    const share = rng.pick([75, 80]);
    const installed = (normal * 100) / share;
    const lost = rng.step(400, 1800, 100);
    const actual = normal - lost;
    const rate = rng.step(20, 80, 5);
    const cost = normal * rate;
    if (!Number.isInteger(installed)) return null;
    return {
      text: `Installed capacity of a plant of ${pickFirm(rng)} is ${count(installed)} machine hours a year, and normal capacity is ${share}% of it. In 2026-27 a strike held the plant to ${count(actual)} hours. Fixed production overheads were ${rupees(cost)}. What is the cost of abnormal idle capacity?`,
      conventions: ['Overheads are absorbed as CAS 3 requires. Abnormal idle capacity is measured from normal capacity.'],
      hints: ['Abnormal idle hours = normal hours − actual hours.'],
      working: [
        { title: 'Normal capacity', text: `${count(installed)} × ${share}% = ${count(normal)} hours` },
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(normal)} = ${rupees(rate)}` },
        { title: 'Abnormal idle hours', text: `${count(normal)} − ${count(actual)} = ${count(lost)}` },
        { title: 'Cost', text: `${count(lost)} × ${rupees(rate)} = ${rupees(lost * rate)}` },
      ],
      explanation: `The strike cost ${count(lost)} normal hours at ${rupees(rate)} each: ${rupees(lost * rate)}. It goes to the Costing Profit and Loss Account.`,
      answer: lost * rate,
      errors: [
        err((installed - actual) * rate, 'Counted the idle hours from installed capacity.', 'The gap between installed and normal capacity is normal and is already in the rate.', true),
        err((lost * cost) / installed, 'Found the rate on installed capacity.', 'Fixed production overheads are absorbed on normal capacity.'),
        err((lost * cost) / actual, 'Found the rate on the hours worked.', 'The strike would then raise the rate, and normal capacity is the right base.'),
        err((installed - normal) * rate, 'Gave the cost of normal idle capacity.', 'The question asks for the hours lost through the strike.'),
        err(((lost * cost) / normal) * (share / 100), 'Took the percentage twice.', 'Normal hours already stand at that percentage of installed hours.'),
      ],
    };
  },
  check: (q) => {
    const normal = (grab(q, /is ([\d,]+) machine hours/) * (percents(q)[0] ?? NaN)) / 100;
    return ((amounts(q)[0] ?? NaN) / normal) * (normal - grab(q, /plant to ([\d,]+) hours/));
  },
});

const practical = figureTemplate({
  id: 'C12.practical-capacity-of-a-plant',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const perHour = rng.step(40, 240, 20);
    const shifts = rng.pick([2, 3]);
    const holidays = rng.int(9, 16);
    const days = 365 - 52 - holidays;
    const answer = days * 7 * shifts * perHour;
    return {
      text: `By the maker’s specifications a machine of ${pickFirm(rng)} makes ${count(perHour)} units an hour. The plant works ${shifts} shifts of 8 hours. In a year of 365 days it closes on 52 weekly offs and ${holidays} other holidays, and servicing is done on those days. In each shift 1 hour goes in set-up and cleaning, which cannot be avoided. What is the practical capacity for the year, in units?`,
      hints: ['Start from the days on which the plant is open, then take the hours of a shift that can be worked.'],
      working: [
        { title: 'Working days', text: `365 − 52 − ${holidays} = ${days}` },
        { title: 'Hours', text: `${days} × ${shifts} shifts × (8 − 1) = ${count(days * shifts * 7)}` },
        { title: 'Units', text: `${count(days * shifts * 7)} × ${count(perHour)} = ${count(answer)}` },
      ],
      explanation: `Holidays and the hour lost in each shift are unavoidable stoppages inside the plant, so they come off the maximum. What remains is ${count(answer)} units.`,
      answer,
      errors: [
        err(365 * 8 * shifts * perHour, 'Gave the installed capacity.', 'Practical capacity allows for holidays and for set-up and cleaning.', true),
        err(days * 8 * shifts * perHour, 'Left the hour of set-up and cleaning in.', 'It is lost in every shift and cannot be avoided.'),
        err(365 * 7 * shifts * perHour, 'Left the holidays in.', 'The plant makes nothing on the days when it is closed.'),
        err((365 - 52) * 7 * shifts * perHour, 'Took off the weekly offs only.', 'The other holidays are days without work too.'),
        err(days * 7 * perHour, 'Counted one shift a day.', `The plant works ${shifts} shifts.`),
      ],
    };
  },
  check: (q) => (365 - 52 - grab(q, /and (\d+) other holidays/)) * 7 * grab(q, /works (\d) shifts/) * grab(q, /makes ([\d,]+) units/),
});

const YEARS = ['2022-23', '2023-24', '2024-25', '2025-26'] as const;

const pastYears = figureTemplate({
  id: 'C12.normal-capacity-from-past-years',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const normal = rng.step(24_000, 60_000, 1000);
    const [d, e] = [rng.step(500, 2500, 500), rng.step(500, 2500, 500)];
    const usual = [normal + d, normal - d - e, normal + e];
    const low = rng.bool();
    const upset = low ? normal - rng.step(8000, 14_000, 500) : normal + rng.step(6000, 12_000, 500);
    const at = rng.int(0, 3);
    const output = [...usual.slice(0, at), upset, ...usual.slice(at)];
    const idle = rng.step(2000, 6000, 500);
    const actual = normal - idle;
    const installed = normal + rng.step(6000, 14_000, 1000);
    const least = Math.min(...usual) - actual;
    const all = sum(output) / 4;
    return {
      text: `Installed capacity of a plant of ${pickFirm(rng)} is ${count(installed)} units a year. Its output in the last four years is given below. In 2026-27 it made ${count(actual)} units. Taking normal capacity as the average of the normal years, how many units is the abnormal idle capacity of 2026-27?`,
      tables: [table(['Year', 'Units made', 'Note'], YEARS.map((y, i) => [y, count(output[i] as number), i === at ? (low ? 'Lock-out for three months' : 'Extra plant hired for this year only') : 'Normal year']))],
      conventions: ['Abnormal idle capacity is normal capacity less actual output.'],
      hints: ['Which year does not belong in the average?'],
      working: [
        { title: 'Normal capacity', text: `(${usual.map(count).join(' + ')}) ÷ 3 = ${count(normal)} units` },
        { title: 'Abnormal idle capacity', text: `${count(normal)} − ${count(actual)} = ${count(idle)} units` },
      ],
      explanation: `The unusual year is left out of the average. Normal capacity is ${count(normal)} units, and the plant fell ${count(idle)} short of it.`,
      answer: idle,
      errors: [
        err(all - actual, 'Took the average of all four years.', 'One of them was not a normal year.', true),
        err(installed - actual, 'Measured from installed capacity.', 'That gives the whole idle capacity. The part down to normal capacity is normal.'),
        err(installed - normal, 'Gave the normal idle capacity.', 'That is installed less normal capacity.'),
        ...(least > 0 ? [err(least, 'Measured from the lowest normal year.', 'Normal capacity is an average of ordinary years, not the poorest of them.')] : []),
        err(Math.max(...usual) - actual, 'Measured from the best year.', 'Normal capacity is an average of ordinary years.'),
      ],
    };
  },
  check: (q) => {
    const good = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[2] === 'Normal year').map((r) => Number((r[1] ?? '').replace(/,/g, '')));
    return sum(good) / good.length - grab(q, /it made ([\d,]+) units/);
  },
});

// ---------------------------------------------------------------- c2: bases

const L = {
  material: 'Direct material',
  wages: 'Direct wages',
  hours: 'Direct labour hours',
} as const;

const twoBases = figureTemplate({
  id: 'C12.job-charge-on-two-bases',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const wage = rng.step(50, 80, 10);
    const hours = rng.step(4000, 9000, 500);
    const rate = rng.step(20, 60, 5);
    const overhead = hours * rate;
    const wages = hours * wage;
    const jobHours = rng.step(20, 60, 5);
    const jobWage = wage + rng.pick([-20, -10, 20, 30, 40]);
    const jobWages = jobHours * jobWage;
    const byWages = (overhead / wages) * jobWages;
    const byHours = jobHours * rate;
    const gap = Math.abs(byWages - byHours);
    if (!Number.isInteger(gap)) return null;
    const material = wages * rng.pick([1.5, 2, 2.5]);
    const jobMaterial = rng.step(2000, 9000, 500);
    return {
      text: `${pickFirm(rng)} now absorbs production overheads as a percentage of direct wages. It thinks of changing to a rate per direct labour hour. Budgeted production overheads are ${rupees(overhead)}. By how much would the overhead charged to Job 47 change?`,
      tables: [
        table(['Particulars', 'Budget for the year', 'Job 47'], [
          [L.material, rupees(material), rupees(jobMaterial)],
          [L.wages, rupees(wages), rupees(jobWages)],
          [L.hours, count(hours), count(jobHours)],
        ]),
      ],
      hints: ['Work out the charge to the job on each base, then compare.'],
      working: [
        { title: 'On wages', text: `${rupees(overhead)} ÷ ${rupees(wages)} × ${rupees(jobWages)} = ${rupees(byWages)}` },
        { title: 'On labour hours', text: `${rupees(overhead)} ÷ ${count(hours)} × ${count(jobHours)} = ${rupees(byHours)}` },
        { title: 'Change', text: `${rupees(Math.max(byWages, byHours))} − ${rupees(Math.min(byWages, byHours))} = ${rupees(gap)}` },
      ],
      explanation: `The charge would ${byHours < byWages ? 'fall' : 'rise'} from ${rupees(byWages)} to ${rupees(byHours)}, by ${rupees(gap)}. The workers on this job earn ${jobWage > wage ? 'more' : 'less'} than the average, so a percentage of wages loads it ${jobWage > wage ? 'too heavily' : 'too lightly'}.`,
      answer: gap,
      errors: [
        err(byHours, 'Gave the new charge.', 'The question asks for the change between the two charges.', true),
        err(byWages, 'Gave the old charge.', 'The question asks for the change between the two charges.'),
        err(Math.abs((overhead / material) * jobMaterial - byHours), 'Took a percentage of material as the present base.', 'The firm now uses a percentage of direct wages.'),
        err(Math.abs((overhead / (material + wages)) * (jobMaterial + jobWages) - byHours), 'Took a percentage of material and wages together.', 'The present base is direct wages alone.'),
        err(Math.abs(jobWages - byHours), 'Compared the wages of the job with the new charge.', 'The present charge is a percentage of those wages, not the wages themselves.'),
        err(gap / 2, 'Averaged the two charges.', 'A change is the whole distance between them.'),
      ],
    };
  },
  check: (q) => {
    const overhead = amounts(q)[0] ?? NaN;
    return Math.abs((overhead * val(q, L.wages, 2)) / val(q, L.wages) - (overhead * val(q, L.hours, 2)) / val(q, L.hours));
  },
});

const ratesFromJobs = figureTemplate({
  id: 'C12.machine-rate-from-two-jobs',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [machine, labour] = [rng.step(40, 120, 10), rng.step(15, 50, 5)];
    const [m1, l1, m2, l2] = [rng.int(8, 25), rng.int(10, 40), rng.int(8, 25), rng.int(10, 40)];
    const det = m1 * l2 - m2 * l1;
    if (Math.abs(det) < 60 || machine <= labour + 10) return null;
    const [o1, o2] = [m1 * machine + l1 * labour, m2 * machine + l2 * labour];
    return {
      text: `${pickFirm(rng)} absorbs machine shop overheads at a rate per machine hour, and assembly overheads at a rate per labour hour. The table gives two finished jobs. What is the rate per machine hour?`,
      tables: [
        table(['Particulars', 'Job 11', 'Job 12'], [
          ['Machine hours in the machine shop', count(m1), count(m2)],
          ['Labour hours in assembly', count(l1), count(l2)],
          ['Overheads absorbed in all', rupees(o1), rupees(o2)],
        ]),
      ],
      conventions: ['The same two rates were used for both jobs.'],
      hints: ['Write one equation for each job, with the two rates as unknowns.'],
      working: [
        { title: 'Equations', text: `${m1}m + ${l1}h = ${count(o1)} and ${m2}m + ${l2}h = ${count(o2)}` },
        { title: 'Remove h', text: `(${m1} × ${l2} − ${m2} × ${l1})m = ${count(o1)} × ${l2} − ${count(o2)} × ${l1}, that is ${count(Math.abs(det))}m = ${count(Math.abs(det) * machine)}` },
        { title: 'Rate', text: `m = ${rupees(machine)}` },
      ],
      explanation: `A machine hour carries ${rupees(machine)} and a labour hour ${rupees(labour)}. Check with Job 11: ${m1} × ${machine} + ${l1} × ${labour} = ${rupees(o1)}.`,
      answer: machine,
      errors: [
        err(labour, 'Gave the rate per labour hour.', 'Solve for the rate that goes with the machine hours.', true),
        err(o1 / m1, 'Divided all the overheads of Job 11 by its machine hours.', 'A part of them was absorbed on labour hours.'),
        err((o1 + o2) / (m1 + m2 + l1 + l2), 'Found one rate for all the hours.', 'Machine hours and labour hours carry different rates.'),
        err(o2 / m2, 'Divided all the overheads of Job 12 by its machine hours.', 'A part of them was absorbed on labour hours.'),
        err((machine + labour) / 2, 'Averaged the two rates.', 'The question asks for one of them.'),
      ],
    };
  },
  check: (q) => {
    const [m, l, o] = ['Machine hours in the machine shop', 'Labour hours in assembly', 'Overheads absorbed in all'].map((x) => [val(q, x), val(q, x, 2)]) as [number[], number[], number[]];
    const [m1 = NaN, m2 = NaN] = m;
    const [l1 = NaN, l2 = NaN] = l;
    return ((o[0] ?? NaN) * l2 - (o[1] ?? NaN) * l1) / (m1 * l2 - m2 * l1);
  },
});

// ---------------------------------------------------------------- c3 and c4: the machine hour rate

const M = {
  cost: 'Cost of the machine',
  scrap: 'Scrap value at the end of its life',
  life: 'Life in years',
  hours: 'Running hours in a year',
  rent: 'Share of rent and lighting for the year',
  supervisor: 'Share of supervision for the year',
  repairs: 'Repairs over the whole life',
  units: 'Units of power for each running hour',
  tariff: 'Price of a unit of power',
  loan: 'Interest for the year on the loan for the machine',
} as const;

const hourRate = figureTemplate({
  id: 'C12.machine-hour-rate',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const hours = rng.pick([1500, 1600, 1800, 2000, 2200, 2400]);
    const life = rng.pick([8, 10]);
    const [dep, rep] = [rng.int(20, 60), rng.int(5, 15)];
    const scrap = rng.step(20_000, 80_000, 10_000);
    const cost = dep * hours * life + scrap;
    const repairs = rep * hours * life;
    const [rent, sup] = [rng.int(5, 15), rng.int(6, 18)];
    const [units, tariff] = [rng.int(4, 12), rng.int(7, 10)];
    const interest = hours * rng.int(8, 20);
    const power = units * tariff;
    const rate = dep + rep + rent + sup + power;
    return {
      text: `Work out the machine hour rate of a machine of ${pickFirm(rng)} from these figures.`,
      tables: [
        table(['Particulars', 'Details'], [
          [M.cost, rupees(cost)],
          [M.scrap, rupees(scrap)],
          [M.life, count(life)],
          [M.hours, count(hours)],
          [M.rent, rupees(rent * hours)],
          [M.supervisor, rupees(sup * hours)],
          [M.repairs, rupees(repairs)],
          [M.units, count(units)],
          [M.tariff, rupees(tariff)],
          [M.loan, rupees(interest)],
        ]),
      ],
      conventions: ['Depreciation is by the straight line method. The operator’s wages are charged to jobs directly.'],
      hints: ['Two items cover the whole life of the machine, and one item stays out.'],
      working: [
        { title: 'Standing charges', text: `(${rupees(rent * hours)} + ${rupees(sup * hours)}) ÷ ${count(hours)} = ${rupees(rent + sup)}` },
        { title: 'Depreciation', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ ${count(life * hours)} hours = ${rupees(dep)}` },
        { title: 'Repairs', text: `${rupees(repairs)} ÷ ${count(life * hours)} hours = ${rupees(rep)}` },
        { title: 'Power', text: `${units} × ${rupees(tariff)} = ${rupees(power)}` },
        { title: 'Rate', text: `${rent + sup} + ${dep} + ${rep} + ${power} = ${rupees(rate)}` },
      ],
      explanation: `The rate is ${rupees(rate)} an hour. Interest is a finance cost and is left out.`,
      answer: rate,
      errors: [
        err(rate + interest / hours, 'Included the interest.', 'Finance cost is not part of overheads.', true),
        err(rate - rent - sup, 'Left out the standing charges.', 'The machine must recover its share of rent and supervision too.'),
        err(rate + scrap / (hours * life), 'Did not take off the scrap value.', 'Only the part of the cost that will not come back is spread.'),
        err(rate + rep * (life - 1), 'Charged the repairs of the whole life to one year.', 'They are spread over all the running hours of its life.'),
        err(rate - rep, 'Left out the repairs.', 'Normal repairs are an expense of running the machine.'),
        err(rate - power + units, 'Added the units of power as if they were rupees.', 'Multiply the units by the price of a unit.'),
      ],
    };
  },
  check: (q) => {
    const all = val(q, M.life) * val(q, M.hours);
    return (val(q, M.cost) - val(q, M.scrap) + val(q, M.repairs)) / all + (val(q, M.rent) + val(q, M.supervisor)) / val(q, M.hours) + val(q, M.units) * val(q, M.tariff);
  },
});

const effective = figureTemplate({
  id: 'C12.effective-machine-hours',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const weeks = rng.int(48, 51);
    const days = rng.pick([5, 6]);
    const hours = rng.pick([7, 8]);
    const holidays = rng.int(8, 14);
    const upkeep = rng.step(100, 200, 10);
    const setup = rng.step(120, 240, 10);
    const gross = weeks * days * hours;
    const right = gross - holidays * hours - upkeep - setup;
    return {
      text: `A machine is worked ${weeks} weeks a year, ${days} days a week and ${hours} hours a day. Out of these days ${holidays} are holidays. Maintenance takes ${upkeep} hours a year and setting up ${setup} hours. Setting up is treated as unproductive. Over how many hours is the yearly cost of the machine spread?`,
      hints: ['Turn the holidays into hours first.'],
      working: [
        { title: 'Hours before stoppages', text: `${weeks} × ${days} × ${hours} = ${count(gross)}` },
        { title: 'Holidays', text: `${holidays} × ${hours} = ${count(holidays * hours)} hours` },
        { title: 'Effective hours', text: `${count(gross)} − ${count(holidays * hours)} − ${count(upkeep)} − ${count(setup)} = ${count(right)}` },
      ],
      explanation: `No job can be charged for holidays, maintenance or unproductive set-up, so ${count(right)} hours carry the cost.`,
      answer: right,
      errors: [
        err(right + setup, 'Counted the set-up hours.', 'They are unproductive here, so the running hours must recover their cost.', true),
        err(gross - holidays - upkeep - setup, 'Took the holidays off as hours.', 'Each holiday is a whole day of work lost.'),
        err(right + upkeep, 'Counted the maintenance hours.', 'No job can use the machine while it is being serviced.'),
        err(right - setup, 'Took the set-up hours off twice.', 'They come off once.'),
        err(right - upkeep, 'Took the maintenance hours off twice.', 'They come off once.'),
        err(right - holidays * hours, 'Took the holidays off twice.', 'They come off once.'),
      ],
    };
  },
  check: (q) => {
    const h = grab(q, /and (\d+) hours a day/);
    return (grab(q, /worked (\d+) weeks/) * grab(q, /year, (\d+) days/) - grab(q, /days (\d+) are holidays/)) * h - grab(q, /takes ([\d,]+) hours/) - grab(q, /setting up ([\d,]+) hours/);
  },
});

const setupJob = figureTemplate({
  id: 'C12.job-with-set-up-time',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [running, setup] = rng.pick([[1800, 200], [2000, 400], [1600, 400], [2100, 300], [1750, 250]] as const);
    const all = running + setup;
    const [standing, wage, power] = [rng.int(20, 50), rng.int(40, 90), rng.int(15, 40)];
    const [jr, js] = [rng.int(12, 40), rng.int(3, 8)];
    const right = jr * (standing + wage + power) + js * (standing + wage);
    return {
      text: `A machine of ${pickFirm(rng)} runs ${count(running)} hours a year and is being set up for another ${count(setup)} hours. Job 82 needs ${js} hours of setting up and ${jr} hours of running. What is charged to the job at comprehensive machine hour rates?`,
      tables: [
        table(['Yearly cost', 'Amount'], [
          ['Standing charges', rupees(standing * all)],
          ['Wages of the operator', rupees(wage * all)],
          ['Power', rupees(power * running)],
        ]),
      ],
      conventions: ['Set-up hours are productive and are charged to jobs. Power is used only while the machine runs.', 'The operator is paid for running and set-up hours alike.'],
      hints: ['There are two rates: one for a set-up hour and one for a running hour.'],
      working: [
        { title: 'For every hour', text: `(${rupees(standing * all)} + ${rupees(wage * all)}) ÷ ${count(all)} = ${rupees(standing + wage)}` },
        { title: 'Power for a running hour', text: `${rupees(power * running)} ÷ ${count(running)} = ${rupees(power)}` },
        { title: 'Set-up', text: `${js} × ${rupees(standing + wage)} = ${rupees(js * (standing + wage))}` },
        { title: 'Running', text: `${jr} × ${rupees(standing + wage + power)} = ${rupees(jr * (standing + wage + power))}` },
        { title: 'Charge', text: `${rupees(js * (standing + wage))} + ${rupees(jr * (standing + wage + power))} = ${rupees(right)}` },
      ],
      explanation: `A set-up hour costs ${rupees(standing + wage)} and a running hour ${rupees(standing + wage + power)}, so the job bears ${rupees(right)}.`,
      answer: right,
      errors: [
        err((jr + js) * (standing + wage + power), 'Charged power for the set-up hours.', 'The machine draws no power while it is being set up.', true),
        err(jr * (standing + wage + power), 'Left out the set-up hours.', 'Set-up is productive here, so the job pays for it.'),
        err((jr + js) * standing + jr * power, 'Left out the operator’s wages.', 'A comprehensive rate takes them in.'),
        err(jr * (((standing + wage) * all) / running + power) + js * (standing + wage), 'Spread the standing charges and wages over running hours, and charged set-up as well.', 'The set-up hours would then be paid for twice.'),
        err(jr * (((standing + wage) * all) / running + power) + js * (((standing + wage) * all) / running + power), 'Divided everything by running hours and charged set-up at the same rate.', 'Standing charges and wages belong to all the hours.'),
      ],
    };
  },
  check: (q) => {
    const [running, setup] = [grab(q, /runs ([\d,]+) hours a year/), grab(q, /another ([\d,]+) hours/)];
    const [js, jr] = [grab(q, /needs (\d+) hours of setting up/), grab(q, /and (\d+) hours of running/)];
    return ((val(q, 'Standing charges') + val(q, 'Wages of the operator')) / (running + setup)) * (js + jr) + (val(q, 'Power') / running) * jr;
  },
});

const minded = figureTemplate({
  id: 'C12.operator-minding-machines',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const machines = rng.pick([2, 3, 4]);
    const hours = rng.pick([180, 200]);
    const wage = machines * rng.int(20, 45);
    const pay = wage * hours;
    const ordinary = rng.step(60, 180, 5);
    const benefit = rng.pick([10, 20, 25]);
    const each = (wage * (100 + benefit)) / 100 / machines;
    if (!Number.isInteger(each)) return null;
    const right = ordinary + each;
    return {
      text: `One operator of ${pickFirm(rng)} minds ${machines} machines that are alike. The operator’s pay is ${rupees(pay)} a month for ${hours} hours, and benefits add ${benefit}% to it. The ordinary machine hour rate of each machine is ${rupees(ordinary)}. What is the comprehensive machine hour rate of each machine?`,
      conventions: [`${machines === 2 ? 'Both' : `All ${machines}`} machines run through the operator’s hours.`],
      hints: ['How much of the operator’s hour belongs to one machine?'],
      working: [
        { title: 'Cost of an operator hour', text: `${rupees(pay)} × ${100 + benefit}% ÷ ${hours} = ${rupees(each * machines)}` },
        { title: 'For one machine', text: `${rupees(each * machines)} ÷ ${machines} = ${rupees(each)}` },
        { title: 'Comprehensive rate', text: `${rupees(ordinary)} + ${rupees(each)} = ${rupees(right)}` },
      ],
      explanation: `Each machine takes ${rupees(each)} of the operator’s hour, so its comprehensive rate is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(ordinary + each * machines, 'Charged each machine with the whole hour of the operator.', `The hour is paid once and serves ${machines} machines.`, true),
        err(ordinary + wage / machines, 'Left out the benefits.', 'Benefits are part of the cost of the operator.'),
        err(each * machines, 'Gave the cost of an hour of the operator.', 'The rate also holds the cost of the machine itself.'),
        err(ordinary / machines + each, 'Divided the machine’s own rate as well.', 'The ordinary rate is already for one machine.'),
        err(ordinary - each, 'Took the wages off the ordinary rate.', 'A comprehensive rate adds them.'),
        err((ordinary * (100 + benefit)) / 100 + each, 'Added the benefits to the machine’s own rate as well.', 'Benefits are a cost of the operator only.'),
        err(ordinary + (each * (100 + benefit)) / 100, 'Added the benefits twice.', 'They are added to the pay once.'),
      ],
    };
  },
  check: (q) => {
    const [pay = NaN, ordinary = NaN] = amounts(q);
    return ordinary + (pay * (1 + (percents(q)[0] ?? NaN) / 100)) / grab(q, /month for (\d+) hours/) / grab(q, /minds (\d+) machines/);
  },
});

// ---------------------------------------------------------------- c5: blanket and departmental rates

const BD = { overhead: 'Overheads', hours: 'Machine hours', job: 'Machine hours of the job' } as const;

const deptCharge = figureTemplate({
  id: 'C12.job-at-departmental-rates',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.shuffle(SHOPS).slice(0, 2).sort() as [string, string];
    const hours = [rng.step(2000, 6000, 500), rng.step(2000, 6000, 500)] as const;
    const wages = hours[1] * rng.step(40, 80, 10);
    const rate = rng.step(30, 90, 5);
    const pct = rng.pick([50, 60, 75, 80, 120, 125, 150]);
    const [oa, ob] = [hours[0] * rate, (wages * pct) / 100];
    const [jh, jw] = [rng.int(6, 30), rng.step(400, 2400, 200)];
    const right = jh * rate + (jw * pct) / 100;
    return {
      text: `${pickFirm(rng)} absorbs overheads of ${a} on machine hours and those of ${b} on direct wages. Job 35 took ${jh} machine hours in ${a}, and ${rupees(jw)} of direct wages were paid for it in ${b}. What overheads are charged to the job?`,
      tables: [
        table(['Budget for the year', a, b], [
          ['Overheads', rupees(oa), rupees(ob)],
          ['Machine hours', count(hours[0]), count(hours[1])],
          ['Direct wages', rupees(hours[0] * 50), rupees(wages)],
        ]),
      ],
      hints: ['Each department has its own rate on its own base.'],
      working: [
        { title: `Rate of ${a}`, text: `${rupees(oa)} ÷ ${count(hours[0])} = ${rupees(rate)} a machine hour` },
        { title: `Rate of ${b}`, text: `${rupees(ob)} ÷ ${rupees(wages)} = ${pct}% of direct wages` },
        { title: 'Charge to the job', text: `${jh} × ${rupees(rate)} + ${rupees(jw)} × ${pct}% = ${rupees(jh * rate)} + ${rupees((jw * pct) / 100)} = ${rupees(right)}` },
      ],
      explanation: `${a} charges ${rupees(jh * rate)} and ${b} ${rupees((jw * pct) / 100)}: ${rupees(right)} in all.`,
      answer: right,
      errors: [
        err(jh * rate + jw, 'Added the wages themselves.', `The charge of ${b} is ${pct}% of the wages.`, true),
        err(jh * rate, `Left out the charge of ${b}.`, 'The job passed through both departments.'),
        err((jw * pct) / 100, `Left out the charge of ${a}.`, 'The job passed through both departments.'),
        err((jh * (oa + ob)) / (hours[0] + hours[1]), 'Used one rate per machine hour for the whole factory.', 'The firm uses a separate rate and base in each department.'),
        err(jh * rate + (jw * (oa + ob)) / wages, `Took the overheads of both departments for the rate of ${b}.`, 'Each department recovers its own overheads.'),
        err((jh * ob) / hours[1] + (jw * pct) / 100, `Used the hourly cost of ${b} for the hours in ${a}.`, `The hours were worked in ${a}.`),
      ],
    };
  },
  check: (q) => {
    const wages = amounts(q)[0] ?? NaN;
    return (val(q, 'Overheads') / val(q, 'Machine hours')) * grab(q, /took (\d+) machine hours/) + (val(q, 'Overheads', 2) / val(q, 'Direct wages', 2)) * wages;
  },
});

const blanketGap = computedTextTemplate({
  id: 'C12.blanket-against-departmental-rates',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [a, b] = rng.shuffle(SHOPS).slice(0, 2).sort() as [string, string];
    const scale = rng.pick([500, 1000]);
    const hours = rng.pick([[2, 3], [3, 2], [4, 1], [1, 4], [6, 4], [3, 7]] as const).map((x) => x * scale) as [number, number];
    const rate = [rng.step(30, 120, 10), rng.step(30, 120, 10)] as const;
    const cost = [hours[0] * rate[0], hours[1] * rate[1]] as const;
    const blanket = (cost[0] + cost[1]) / (hours[0] + hours[1]);
    if (!Number.isInteger(blanket) || Math.abs(rate[0] - rate[1]) < 20) return null;
    const job = [rng.int(5, 40), rng.int(5, 40)] as const;
    const dept = job[0] * rate[0] + job[1] * rate[1];
    const one = (job[0] + job[1]) * blanket;
    const gap = one - dept;
    const simple = (job[0] + job[1]) * ((rate[0] + rate[1]) / 2) - dept;
    if (Math.abs(gap) < 50 || Math.abs(Math.abs(simple) - Math.abs(gap)) < 20 || Math.abs(simple) < 10) return null;
    const say = (g: number) => `${rupees(Math.abs(g))} ${g > 0 ? 'more' : 'less'}`;
    return {
      text: `${pickFirm(rng)} uses one blanket rate per machine hour for the factory. Compared with separate rates for the two departments, how much overhead does the blanket rate charge to Job 60?`,
      tables: [
        table(['Particulars', a, b], [
          [BD.overhead, rupees(cost[0]), rupees(cost[1])],
          [BD.hours, count(hours[0]), count(hours[1])],
          [BD.job, count(job[0]), count(job[1])],
        ]),
      ],
      hints: ['Find three rates: one for each department, and one for both together.'],
      working: [
        { title: 'Separate rates', text: `${a}: ${rupees(cost[0])} ÷ ${count(hours[0])} = ${rupees(rate[0])}. ${b}: ${rupees(cost[1])} ÷ ${count(hours[1])} = ${rupees(rate[1])}` },
        { title: 'Blanket rate', text: `${rupees(cost[0] + cost[1])} ÷ ${count(hours[0] + hours[1])} = ${rupees(blanket)}` },
        { title: 'Charges to the job', text: `Separate: ${job[0]} × ${rate[0]} + ${job[1]} × ${rate[1]} = ${rupees(dept)}. Blanket: ${job[0] + job[1]} × ${blanket} = ${rupees(one)}` },
        { title: 'Difference', text: `${rupees(Math.max(one, dept))} − ${rupees(Math.min(one, dept))} = ${rupees(Math.abs(gap))}` },
      ],
      explanation: `The blanket rate charges ${say(gap)}, because the job spends ${gap < 0 ? 'more' : 'less'} of its time in the costly department than the factory does as a whole.`,
      correct: say(gap),
      errors: [
        err(say(-gap), 'Took the difference the wrong way round.', `Blanket ${rupees(one)}, separate ${rupees(dept)}.`, true),
        err(say(simple), 'Took the simple average of the two rates as the blanket rate.', 'The blanket rate is all the overheads divided by all the hours.'),
        err(say(-simple), 'Took a simple average as the blanket rate, and the difference the wrong way round.', 'Divide all the overheads by all the hours, and compare the blanket charge with the separate one.'),
      ],
    };
  },
  check: (q) => {
    const [o, h, j] = [BD.overhead, BD.hours, BD.job].map((x) => [val(q, x), val(q, x, 2)]) as [number[], number[], number[]];
    const own = sum(o.map((x, i) => (x / (h[i] as number)) * (j[i] as number)));
    const gap = Math.round((sum(o) / sum(h)) * sum(j) - own);
    return `${rupees(Math.abs(gap))} ${gap > 0 ? 'more' : 'less'}`;
  },
});

// ---------------------------------------------------------------- c6: under- and over-absorption

const difference = computedTextTemplate({
  id: 'C12.how-much-under-or-over',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const rate = rng.step(20, 90, 5);
    const planned = rng.step(8000, 16_000, 1000);
    const worked = planned + 500 * rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const budget = planned * rate;
    const spent = budget + 1000 * rng.pick([-35, -28, -20, -12, 9, 14, 22, 30, 41]);
    const absorbed = worked * rate;
    const gap = absorbed - spent;
    const plain = budget - spent;
    const volume = absorbed - budget;
    const all = [gap, -gap, plain, volume].map(Math.abs);
    if (Math.min(...all) < 2000 || new Set([gap, -gap, plain, volume]).size < 4) return null;
    const say = (g: number) => `${rupees(Math.abs(g))} ${g > 0 ? 'over-absorbed' : 'under-absorbed'}`;
    return {
      text: `${pickFirm(rng)} budgeted overheads of ${rupees(budget)} for ${count(planned)} machine hours. The hours worked were ${count(worked)}, and the overheads incurred came to ${rupees(spent)}. By how much were overheads under- or over-absorbed?`,
      hints: ['Overheads absorbed = budgeted rate × hours worked.'],
      working: [
        { title: 'Rate', text: `${rupees(budget)} ÷ ${count(planned)} = ${rupees(rate)}` },
        { title: 'Absorbed', text: `${count(worked)} × ${rupees(rate)} = ${rupees(absorbed)}` },
        { title: 'Compared with incurred', text: `${rupees(Math.max(absorbed, spent))} − ${rupees(Math.min(absorbed, spent))} = ${rupees(Math.abs(gap))}` },
      ],
      explanation: `Jobs were charged ${rupees(absorbed)} and ${rupees(spent)} was spent, so ${say(gap).replace(/ (?=over|under)/, ' was ')}.`,
      correct: say(gap),
      errors: [
        err(say(-gap), 'Mixed up under- and over-absorption.', 'Overheads are under-absorbed when less is charged than was spent.', true),
        err(say(plain), 'Compared the budgeted amount with the amount spent.', 'What was charged depends on the hours really worked.'),
        err(say(volume), 'Compared the amount charged with the budget.', 'The comparison is with what was really spent.'),
      ],
    };
  },
  check: (q) => {
    const [budget = NaN, spent = NaN] = amounts(q);
    const gap = Math.round((budget / grab(q, /for ([\d,]+) machine hours/)) * grab(q, /worked were ([\d,]+)/) - spent);
    return `${rupees(Math.abs(gap))} ${gap > 0 ? 'over-absorbed' : 'under-absorbed'}`;
  },
});

const actualHours = figureTemplate({
  id: 'C12.hours-worked-from-the-difference',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const rate = rng.pick([20, 25, 40, 50, 80]);
    const planned = rng.step(8000, 16_000, 1000);
    const worked = planned + 100 * rng.pick([-15, -12, -9, -7, 6, 8, 11, 14]);
    const budget = planned * rate;
    const over = rng.bool();
    const gap = rate * rng.step(200, 900, 50);
    const absorbed = worked * rate;
    const spent = absorbed + (over ? -gap : gap);
    if (Math.abs(spent - budget) < 2000) return null;
    return {
      text: `${pickFirm(rng)} budgeted overheads of ${rupees(budget)} and ${count(planned)} machine hours. Overheads incurred were ${rupees(spent)}, and ${rupees(gap)} was ${over ? 'over' : 'under'}-absorbed. How many machine hours were worked?`,
      hints: ['Find the overheads absorbed first. Were they more or less than those incurred?'],
      working: [
        { title: 'Absorbed', text: `${rupees(spent)} ${over ? '+' : '−'} ${rupees(gap)} = ${rupees(absorbed)}` },
        { title: 'Rate', text: `${rupees(budget)} ÷ ${count(planned)} = ${rupees(rate)}` },
        { title: 'Hours worked', text: `${rupees(absorbed)} ÷ ${rupees(rate)} = ${count(worked)}` },
      ],
      explanation: `Jobs carried ${rupees(absorbed)} at ${rupees(rate)} an hour, so ${count(worked)} hours were worked.`,
      answer: worked,
      errors: [
        err((spent + (over ? gap : -gap) * -1) / rate, `${over ? 'Deducted the over-absorption from' : 'Added the under-absorption to'} the overheads incurred.`, over ? 'Over-absorption means that more was charged than was spent.' : 'Under-absorption means that less was charged than was spent.', true),
        err(spent / rate, 'Divided the overheads incurred by the rate.', 'Hours worked go with the overheads absorbed.'),
        err((budget + (over ? gap : -gap)) / rate, 'Started from the budgeted overheads.', 'The difference is between what was absorbed and what was incurred.'),
        err((budget - (over ? gap : -gap)) / rate, 'Started from the budgeted overheads and went the wrong way.', 'Start from the overheads incurred.'),
        err(planned, 'Gave the budgeted hours.', 'The question asks for the hours really worked.'),
      ],
    };
  },
  check: (q) => {
    const [budget = NaN, spent = NaN, gap = NaN] = amounts(q);
    const absorbed = / was over-absorbed/.test(q.prompt.text) ? spent + gap : spent - gap;
    return absorbed / (budget / grab(q, /and ([\d,]+) machine hours\./));
  },
});

// ---------------------------------------------------------------- c7: treatment

const S = { sold: 'Units sold', finished: 'Units in finished stock', wip: 'Units in progress (half complete)' } as const;

const supplementary = figureTemplate({
  id: 'C12.supplementary-rate-on-stock',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sold = rng.step(4000, 12_000, 500);
    const finished = rng.step(1000, 4000, 500);
    const wip = rng.step(1000, 4000, 1000);
    const units = sold + finished + wip / 2;
    const rate = rng.int(3, 12);
    const gap = units * rate;
    const askSold = rng.bool();
    const own = askSold ? sold : finished;
    const p = pickProduct(rng);
    return {
      text: `At the year end ${pickFirm(rng)}, which makes ${p.many}, finds that overheads of ${rupees(gap)} are under-absorbed because the rate was estimated wrongly. A supplementary rate is used. How much of the amount is charged to ${askSold ? 'cost of sales' : 'finished stock'}?`,
      tables: [table(['Particulars', 'Units'], [[S.sold, count(sold)], [S.finished, count(finished)], [S.wip, count(wip)]])],
      hints: ['Turn the units in progress into complete units.'],
      working: [
        { title: 'Complete units', text: `${count(sold)} + ${count(finished)} + ${count(wip)} × ½ = ${count(units)}` },
        { title: 'Supplementary rate', text: `${rupees(gap)} ÷ ${count(units)} = ${rupees(rate)}` },
        { title: 'Charge', text: `${count(own)} × ${rupees(rate)} = ${rupees(own * rate)}` },
      ],
      explanation: `The rate is ${rupees(rate)} for each complete unit, so ${askSold ? 'cost of sales' : 'finished stock'} takes ${rupees(own * rate)}.`,
      answer: own * rate,
      errors: [
        err((gap * own) / (sold + finished + wip), 'Counted the units in progress as complete.', 'Half-complete units take only half the overhead of a finished unit.', true),
        err((gap * own) / (sold + finished), 'Left out the units in progress.', 'They were charged with too little overhead as well.'),
        err((askSold ? finished : sold) * rate, `Gave the amount for ${askSold ? 'finished stock' : 'cost of sales'}.`, 'Read which account the question asks about.'),
        err(gap / 3, 'Shared the amount equally among the three.', 'It is shared in proportion to the work done.'),
        err((own + wip / 2) * rate, 'Added the share of the units in progress.', 'That share goes to the Work-in-Progress Control Account.'),
      ],
    };
  },
  check: (q) => {
    const own = /to cost of sales\?/.test(q.prompt.text) ? val(q, S.sold) : val(q, S.finished);
    return ((amounts(q)[0] ?? NaN) * own) / (val(q, S.sold) + val(q, S.finished) + val(q, S.wip) / 2);
  },
});

const V = { sales: 'Cost of sales', finished: 'Finished stock', wip: 'Work in progress' } as const;

const onValues = figureTemplate({
  id: 'C12.difference-shared-on-values',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [sales, finished, wip] = [rng.step(8, 20, 1), rng.step(2, 7, 1), rng.step(1, 5, 1)].map((x) => x * 1_00_000) as [number, number, number];
    const all = sales + finished + wip;
    const absorbed = rng.step(2_00_000, 4_00_000, 10_000);
    const gap = (all * rng.pick([2, 3, 4, 5])) / 100;
    const stock = (gap * (finished + wip)) / all;
    return {
      text: `Overheads of ${pickFirm(rng)} incurred in the year were ${rupees(absorbed + gap)}, and ${rupees(absorbed)} was absorbed. The difference is due to a rise in normal costs and is shared by a supplementary rate on the values below. By how much does the value of closing stocks, finished and in progress, rise?`,
      tables: [table(['Particulars', 'Value before the adjustment'], [[V.sales, rupees(sales)], [V.finished, rupees(finished)], [V.wip, rupees(wip)]])],
      hints: ['Find the rate first: the difference divided by the total of the three values.'],
      working: [
        { title: 'Under-absorbed', text: `${rupees(absorbed + gap)} − ${rupees(absorbed)} = ${rupees(gap)}` },
        { title: 'Rate on value', text: `${rupees(gap)} ÷ ${rupees(all)} = ${Number(toDecimals((gap * 100) / all, 2))}%` },
        { title: 'Both stocks', text: `(${rupees(finished)} + ${rupees(wip)}) × ${Number(toDecimals((gap * 100) / all, 2))}% = ${rupees(stock)}` },
      ],
      explanation: `Stocks take ${rupees(stock)} of the ${rupees(gap)}. The rest, ${rupees(gap - stock)}, is added to cost of sales and lowers the profit of the year.`,
      answer: stock,
      errors: [
        err(gap - stock, 'Gave the share of cost of sales.', 'That part lowers this year’s profit. The question asks about the stocks.', true),
        err((gap * finished) / all, 'Took finished stock only.', 'Work in progress was charged with too little as well.'),
        err((gap * 2) / 3, 'Gave a third of the difference to each.', 'It is shared in proportion to the values.'),
        err((gap * (finished + wip)) / sales, 'Divided the difference by cost of sales only.', 'The rate is found on all three values together.'),
        err(gap, 'Added the whole difference to stock.', 'Most of the output has been sold and bears its own share.'),
      ],
    };
  },
  check: (q) => {
    const [spent = NaN, charged = NaN] = amounts(q);
    const stocks = val(q, V.finished) + val(q, V.wip);
    return ((spent - charged) * stocks) / (stocks + val(q, V.sales));
  },
});

const partAbnormal = figureTemplate({
  id: 'C12.profit-after-splitting-the-difference',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 30, 40, 60]);
    const made = rng.step(8000, 20_000, 1000);
    const soldPct = rng.pick([60, 70, 75, 80, 90]);
    const gap = made * rng.pick([2, 4, 5, 6, 8]);
    const abnormal = (gap * pct) / 100;
    const normal = gap - abnormal;
    const sold = (normal * soldPct) / 100;
    const profit = Math.round((gap * (1.4 + 2 * rng.next())) / 1000) * 1000;
    const right = profit - abnormal - sold;
    if (![abnormal, sold].every(Number.isInteger)) return null;
    return {
      text: `Before any adjustment the cost accounts of ${pickFirm(rng)} show a profit of ${rupees(profit)} for the year. Overheads of ${rupees(gap)} are under-absorbed. Of this ${pct}% is due to bad planning, and the rest to a rise in normal costs. ${soldPct}% of the output of the year was sold; the rest is in finished stock. What is the profit after the proper treatment of the difference?`,
      conventions: ['There was no opening stock and no work in progress. A supplementary rate is used for the normal part.'],
      hints: ['Split the difference by cause. Only one part is shared with stock.'],
      working: [
        { title: 'Due to bad planning', text: `${rupees(gap)} × ${pct}% = ${rupees(abnormal)}, to the Costing Profit and Loss Account` },
        { title: 'Normal part', text: `${rupees(gap)} − ${rupees(abnormal)} = ${rupees(normal)}` },
        { title: 'Share of goods sold', text: `${rupees(normal)} × ${soldPct}% = ${rupees(sold)}` },
        { title: 'Profit', text: `${rupees(profit)} − ${rupees(abnormal)} − ${rupees(sold)} = ${rupees(right)}` },
      ],
      explanation: `Profit bears the avoidable ${rupees(abnormal)} and the share of goods sold, ${rupees(sold)}. The other ${rupees(normal - sold)} goes into the value of stock. Profit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(profit - gap, 'Charged the whole difference to this year’s profit.', 'The normal part is shared with the stock that is still unsold.', true),
        err(profit - (gap * soldPct) / 100, 'Shared the whole difference between goods sold and stock.', 'The part due to bad planning is not a cost of the goods.'),
        err(profit - sold, 'Left out the part due to bad planning.', 'It goes to the Costing Profit and Loss Account at once.'),
        err(profit - abnormal, 'Left out the share of goods sold.', 'Goods already sold bear their part of the normal difference.'),
        err(profit - abnormal - (gap * soldPct) / 100, 'Took the share of goods sold on the whole difference.', 'The part due to bad planning is written off first; only the rest is shared.'),
        err(profit - gap - abnormal, 'Charged the part due to bad planning twice.', 'It goes to profit once, and is not in the supplementary rate.'),
        err(profit + abnormal + sold, 'Added the difference to profit.', 'Under-absorption means that cost was charged too low, so profit falls.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, gap = NaN] = amounts(q);
    const [pct = NaN, soldPct = NaN] = percents(q);
    return profit - gap * (pct / 100 + (1 - pct / 100) * (soldPct / 100));
  },
});

// ---------------------------------------------------------------- c8: selling and distribution

const orderCost = figureTemplate({
  id: 'C12.selling-overheads-of-an-order',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const works = rng.step(40_000, 1_20_000, 5000);
    const admin = rng.pick([5, 10, 15]);
    const pct = rng.pick([4, 5, 6, 8]);
    const yearSales = rng.step(40, 90, 5) * 1_00_000;
    const selling = (yearSales * pct) / 100;
    const yearWeight = rng.step(400, 900, 50);
    const perTonne = rng.step(500, 1500, 100);
    const carriage = yearWeight * perTonne;
    const price = Math.round((works * (1.3 + 0.3 * rng.next())) / 5000) * 5000;
    const tonnes = rng.int(3, 9);
    const production = works * (1 + admin / 100);
    const right = production + (price * pct) / 100 + tonnes * perTonne;
    if (!Number.isInteger(right)) return null;
    return {
      text: `In ${pickMonth(rng)} ${pickFirm(rng)} completes an order priced at ${rupees(price)}, which weighs ${tonnes} tonnes. Its works cost is ${rupees(works)}. Administrative overheads are ${admin}% of works cost. The table gives the budget of the year for the other overheads and their bases. What is the total cost of the order?`,
      tables: [
        table(['Overheads', 'Amount for the year', 'Basis', 'Basis for the year'], [
          ['Selling', rupees(selling), 'Sales value', rupees(yearSales)],
          ['Distribution', rupees(carriage), 'Tonnes sent out', count(yearWeight)],
        ]),
      ],
      hints: ['Selling follows the price of the order, and distribution its weight.'],
      working: [
        { title: 'Works and administration', text: `${rupees(works)} × ${100 + admin}% = ${rupees(production)}` },
        { title: 'Selling', text: `${rupees(selling)} ÷ ${rupees(yearSales)} = ${pct}% of ${rupees(price)} = ${rupees((price * pct) / 100)}` },
        { title: 'Distribution', text: `${rupees(carriage)} ÷ ${count(yearWeight)} = ${rupees(perTonne)} × ${tonnes} = ${rupees(tonnes * perTonne)}` },
        { title: 'Total cost', text: `${rupees(production)} + ${rupees((price * pct) / 100)} + ${rupees(tonnes * perTonne)} = ${rupees(right)}` },
      ],
      explanation: `The order costs ${rupees(right)} in all, against a price of ${rupees(price)}.`,
      answer: right,
      errors: [
        err(right - (price * pct) / 100, 'Left out the selling overheads.', 'Total cost runs up to the point of sale.', true),
        err(right - works * (admin / 100), 'Left out the administrative overheads.', 'They are part of the total cost.'),
        err(right - tonnes * perTonne, 'Left out the distribution overheads.', 'Sending out the order is part of its total cost.'),
        err(production + ((price * pct) / 100) * tonnes + tonnes * perTonne, 'Multiplied the selling overheads by the weight as well.', 'Selling overheads follow the price only.'),
        err(right + (price * admin) / 100 - (works * admin) / 100, 'Took the administrative percentage on the price.', 'It is a percentage of works cost.'),
        err(right + tonnes * perTonne, 'Added the distribution overheads twice.', 'They are added once, on the weight.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, works = NaN] = amounts(q);
    const rate = (label: string) => val(q, label) / val(q, label, 3);
    return works * (1 + (percents(q)[0] ?? NaN) / 100) + rate('Selling') * price + rate('Distribution') * grab(q, /weighs (\d+) tonnes/);
  },
});

export const figureTemplates: Template[] = [
  normalRate, idleCost, practical, pastYears, twoBases, ratesFromJobs, hourRate, effective, setupJob, minded, deptCharge, blanketGap, difference, actualHours, supplementary, onValues, partAbnormal, orderCost,
].map((t) => twoMarks(t));
