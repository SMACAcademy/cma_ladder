/** C09 figure templates on employee cost, time booking, time and piece wages, overtime, idle time and turnover. */
import { toDecimals } from '@/engine/math/round';
import { labourTurnover } from '@/engine/costing/wages';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, money, percents, pickFirm, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { RATE, pickJob, pickPiece, pickWorker } from './C09.shared';

const ROUNDED = 'Rates are given to two decimal places.';
const paise = RATE.text;

// ---------------------------------------------------------------- c1

const employeeCost = figureTemplate({
  id: 'C09.total-employee-cost', conceptId: 'c1', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const basic = rng.step(300_000, 900_000, 10_000);
    const bonus = rng.step(20_000, 60_000, 2000);
    const fund = Math.round((basic * 0.12) / 1000) * 1000;
    const rent = rng.step(80_000, 200_000, 5000);
    const back = rng.step(10_000, 40_000, 5000);
    const advance = rng.step(15_000, 48_000, 3000);
    const answer = basic + bonus + fund + rent - back;
    if (new Set([bonus, fund, back, advance]).size < 4) return null;
    return {
      text: `These figures concern one team at ${f} for a year. What is the employee cost of the team?`,
      tables: [
        money([
          ['Basic pay', basic],
          ['Festival bonus', bonus],
          ['Employer’s contribution to the provident fund', fund],
          ['Employees’ own contribution, held back from basic pay', fund],
          ['Rent paid by the firm for housing the team', rent],
          ['Part of the rent recovered from the team', back],
          ['Festival advance, to be repaid', advance],
        ]),
      ],
      hints: ['Which amounts does the firm bear in the end?', 'An advance comes back.'],
      working: [
        { title: 'Housing', text: `${rupees(rent)} − ${rupees(back)} = ${rupees(rent - back)}` },
        { title: 'Employee cost', text: `${rupees(basic)} + ${rupees(bonus)} + ${rupees(fund)} + ${rupees(rent - back)} = ${rupees(answer)}` },
        { title: 'Left out', text: 'The employees’ own contribution is already in basic pay, and the advance will be repaid' },
      ],
      explanation: `Pay, bonus, the employer’s own contribution and the net cost of housing make ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + fund, 'Added the employees’ own contribution.', 'It is held back from basic pay, so it is counted there already.', true),
        err(answer + advance, 'Added the festival advance.', 'An advance is repaid. It is not a cost.'),
        err(answer + back, 'Took the full rent.', 'What is recovered from the employees lowers the cost.'),
        err(answer - bonus, 'Left out the bonus.', 'A bonus is part of what the firm pays for the work of its employees.'),
        err(answer - fund, 'Left out the employer’s contribution.', 'The firm pays it over and above the wages.'),
        err(answer - (rent - back), 'Left out the housing.', 'A benefit in kind is employee cost at what it costs the firm.'),
      ],
    };
  },
  check: (q) => val(q, 'Basic pay') + val(q, 'Festival bonus') + val(q, 'Employer’s contribution to the provident fund') + val(q, 'Rent paid by the firm for housing the team') - val(q, 'Part of the rent recovered from the team'),
});

// ---------------------------------------------------------------- c2

const unbooked = figureTemplate({
  id: 'C09.time-not-booked', conceptId: 'c2', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const w = pickWorker(rng);
    const paid = 48;
    const jobs = [rng.int(9, 16), rng.int(8, 14), rng.int(7, 12)];
    const clean = rng.int(2, 4);
    const usual = rng.int(1, 2);
    const idle = paid - sum(jobs) - clean;
    const rate = rng.step(80, 180, 10);
    if (idle < usual + 2 || idle > 14 || idle === clean + usual || idle === clean) return null;
    return {
      text: `The clock card of ${w} shows ${paid} hours for the week, all paid at ${rupees(rate)} an hour. The job tickets show ${jobs[0]} hours on Job 21, ${jobs[1]} on Job 22 and ${jobs[2]} on Job 23. Another ${clean} hours were booked to cleaning the machine. Of the time not booked, ${usual} ${usual === 1 ? 'hour is' : 'hours are'} usual in a week. What is the wage cost of all the time not booked?`,
      hints: ['Compare the time paid with all the time booked.'],
      working: [
        { title: 'Time booked', text: `${jobs.join(' + ')} + ${clean} = ${paid - idle} hours` },
        { title: 'Time not booked', text: `${paid} − ${paid - idle} = ${idle} hours` },
        { title: 'Wage cost', text: `${idle} × ${rupees(rate)} = ${rupees(idle * rate)}` },
      ],
      explanation: `Idle time is the time paid less the time booked, here ${idle} hours. It cost ${rupees(idle * rate)}.`,
      answer: idle * rate,
      errors: [
        err((idle + clean) * rate, 'Counted the cleaning as idle time.', 'Cleaning is booked work, even though it belongs to no job.', true),
        err((idle - usual) * rate, 'Took only the time beyond the usual.', 'The question asks for all the time not booked.'),
        err((idle + (jobs[2] as number)) * rate, 'Left out the last job.', 'All three jobs were booked.'),
        err((paid - idle) * rate, 'Took the time that was booked.', 'The question asks for the rest.'),
        err((idle + usual) * rate, 'Added the usual idle time once more.', 'It is part of the time not booked.'),
      ],
    };
  },
  check: (q) => (grab(q, /shows (\d+) hours for/) - grab(q, /show (\d+) hours on/) - grab(q, /21, (\d+) on/) - grab(q, /22 and (\d+)/) - grab(q, /Another (\d+)/)) * (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- c3

const pieceRate = figureTemplate({
  id: 'C09.piece-rate-with-guarantee', conceptId: 'c3', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [w, p] = [pickWorker(rng), pickPiece(rng)];
    const minutes = rng.pick([4, 5, 6, 10, 12, 15]);
    const rate = rng.step(90, 180, 30);
    const perPiece = (rate * minutes) / 60;
    const hours = 8;
    const standard = (hours * 60) / minutes;
    const output = Math.round(standard * (0.75 + 0.6 * rng.next()));
    const [time, piece] = [hours * rate, output * perPiece];
    const answer = Math.max(time, piece);
    if (piece % 1 !== 0 || Math.abs(piece - time) < 0.06 * time) return null;
    return {
      text: `${w} is paid by the piece for making ${p}, and a time wage of ${rupees(rate)} an hour is guaranteed. The piece rate rests on this wage and a standard time of ${minutes} minutes a piece. In a day of ${hours} hours ${w} made ${count(output)} pieces. What are the earnings for the day?`,
      hints: ['Turn the hourly wage into a rate for one piece.', 'Compare the result with the guaranteed wage.'],
      working: [
        { title: 'Piece rate', text: `${rupees(rate)} × ${minutes} ÷ 60 = ${paise(perPiece)}` },
        { title: 'Piece wage', text: `${count(output)} × ${paise(perPiece)} = ${rupees(piece)}` },
        { title: 'Guaranteed wage', text: `${hours} × ${rupees(rate)} = ${rupees(time)}` },
        { title: 'Earnings', text: `The higher of the two: ${rupees(answer)}` },
      ],
      explanation: piece > time ? `The piece wage of ${rupees(piece)} is above the guaranteed ${rupees(time)}, so it is paid.` : `The piece wage would be only ${rupees(piece)}, so the guaranteed ${rupees(time)} is paid.`,
      answer,
      errors: [
        err(Math.min(time, piece), piece > time ? 'Paid the guaranteed wage only.' : 'Paid the piece wage and forgot the guarantee.', 'The guarantee is a floor: the worker gets the higher of the two.', true),
        err(time + piece, 'Added the two wages.', 'The guarantee replaces the piece wage when that is lower. It is not paid on top.'),
        err((time + piece) / 2, 'Took the average of the two wages.', 'The worker gets the higher of the two.'),
        err(time + Math.abs(piece - time) * 2, 'Paid for the difference twice.', 'The piece rate already pays for every piece made.'),
        err(Math.min(time, piece) - Math.abs(piece - time) / 2, 'Took something off for the difference.', 'Nothing is held back under a guaranteed wage.'),
      ],
    };
  },
  check(q) {
    const rate = amounts(q)[0] ?? NaN;
    return Math.max(8 * rate, (grab(q, /made ([\d,]+) pieces/) * grab(q, /of (\d+) minutes/) * rate) / 60);
  },
});

const afterRaise = figureTemplate({
  id: 'C09.unit-cost-after-a-raise', conceptId: 'c3', difficulty: 'medium', format: RATE,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPiece(rng)];
    const units = rng.pick([8, 10, 12, 15, 20]);
    const perUnit = rng.int(6, 20);
    const wage = units * perUnit;
    const raise = rng.pick([10, 15, 20, 25]);
    const more = raise + rng.pick([-5, 5, 10, 15, 20]);
    const answer = (wage * (100 + raise)) / (units * (100 + more));
    return {
      conventions: [ROUNDED],
      text: `Workers at ${f} earn ${rupees(wage)} an hour and make ${units} ${p} an hour. The firm raises the hourly wage by ${raise}%. Output an hour goes up by ${more}%. What is the labour cost of one piece now?`,
      hints: ['Work out the new wage and the new output for one hour.'],
      working: [
        { title: 'New wage', text: `${rupees(wage)} + ${raise}% = ${paise((wage * (100 + raise)) / 100)}` },
        { title: 'New output', text: `${units} + ${more}% = ${toDecimals((units * (100 + more)) / 100, 2)} pieces` },
        { title: 'Labour cost of a piece', text: `${paise((wage * (100 + raise)) / 100)} ÷ ${toDecimals((units * (100 + more)) / 100, 2)} = ${paise(answer)}` },
      ],
      explanation: `Labour cost of a piece moves from ${paise(perUnit)} to ${paise(answer)}. ${more > raise ? 'Higher wages can go with a lower cost, if output rises even more.' : 'Output rose less than the wage, so each piece costs more.'}`,
      answer,
      errors: [
        err((perUnit * (100 + raise)) / 100, 'Raised the cost of a piece by the rise in the wage.', 'The hour now also yields more pieces.', true),
        err(perUnit, 'Kept the old cost of a piece.', 'Wage and output have both changed, and not by the same share.'),
        err((perUnit * (100 + more)) / (100 + raise), 'Turned the two changes round.', 'A higher wage raises the cost of a piece, and a higher output lowers it.'),
        err((perUnit * 100) / (100 + more), 'Left out the rise in the wage.', 'The hour costs more than before.'),
        err((perUnit * (100 + raise - 2 * (more - raise))) / 100, 'Took off the difference twice.', 'Divide the new wage by the new output.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /make (\d+)/)) * ((100 + (percents(q)[0] ?? NaN)) / (100 + (percents(q)[1] ?? NaN))),
});

// ---------------------------------------------------------------- c6

const overtimeWage = figureTemplate({
  id: 'C09.week-with-overtime', conceptId: 'c6', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const w = pickWorker(rng);
    const rate = rng.step(80, 200, 10);
    const extra = rng.int(4, 12);
    const [words, times] = rng.pick([['time and a half', 1.5], ['double the normal rate', 2]] as const);
    const answer = 48 * rate + extra * rate * times;
    return {
      text: `${w} worked ${48 + extra} hours last week. The normal week is 48 hours at ${rupees(rate)} an hour, and overtime is paid at ${words}. What are the gross wages for the week?`,
      hints: ['Split the hours into normal hours and overtime.'],
      working: [
        { title: 'Normal hours', text: `48 × ${rupees(rate)} = ${rupees(48 * rate)}` },
        { title: 'Overtime', text: `${extra} × ${rupees(rate * times)} = ${rupees(extra * rate * times)}` },
        { title: 'Gross wages', text: rupees(answer) },
      ],
      explanation: `${extra} hours are overtime at ${rupees(rate * times)}, so the week earns ${rupees(answer)}.`,
      answer,
      errors: [
        err((48 + extra) * rate, 'Paid the extra hours at the normal rate.', `Overtime is paid at ${words}.`, true),
        err(48 * rate + extra * rate * (times - 1), 'Added only the extra part of the overtime rate.', 'The extra hours earn the normal rate as well as the premium.'),
        err((48 + extra) * rate + extra * rate * times, 'Paid the extra hours twice over.', 'The overtime rate already contains the normal rate.'),
        err(48 * rate, 'Left out the overtime.', 'The hours beyond 48 are paid as well, and at a higher rate.'),
        err((48 + extra) * rate * times, 'Paid all the hours at the overtime rate.', 'The first 48 hours earn the normal rate.'),
      ],
    };
  },
  check(q) {
    const rate = amounts(q)[0] ?? NaN;
    const extra = grab(q, /worked (\d+)/) - 48;
    return 48 * rate + extra * rate * (/half/.test(q.prompt.text) ? 1.5 : 2);
  },
});

const rushJob = figureTemplate({
  id: 'C09.overtime-charged-to-a-job', conceptId: 'c6', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [w, job] = [pickWorker(rng), pickJob(rng)];
    const rate = rng.step(80, 200, 10);
    const asked = rng.int(3, 7);
    const other = rng.int(2, 6);
    const normal = rng.int(16, 30);
    if (asked === other) return null;
    const answer = (normal + asked) * rate + asked * rate;
    return {
      text: `${w} is paid ${rupees(rate)} an hour for a normal week of 48 hours, and double for overtime. Last week had ${asked + other} hours of overtime. Of these, ${asked} hours went into ${job}, because the customer wanted it early. The other ${other} hours went into stock items, because the shop was generally busy. Another ${normal} of the normal hours were also spent on this job. What direct wages are charged to it?`,
      hints: ['Who caused the overtime?', 'All hours on the job are charged at the normal rate. What comes on top?'],
      working: [
        { title: 'Hours on the job', text: `${normal} + ${asked} = ${normal + asked} hours × ${rupees(rate)} = ${rupees((normal + asked) * rate)}` },
        { title: 'Premium caused by the customer', text: `${asked} × ${rupees(rate)} = ${rupees(asked * rate)}` },
        { title: 'Charged to the job', text: rupees(answer) },
      ],
      explanation: `The customer asked for the early date, so the job bears the premium of its ${asked} overtime hours: ${rupees(answer)}. The premium of the other ${other} hours is an overhead.`,
      answer,
      errors: [
        err((normal + asked) * rate, 'Left the premium to overheads.', 'The overtime was worked at the customer’s wish, so this job bears its premium.', true),
        err(answer + other * rate, 'Charged the premium of all the overtime.', `The other ${other} hours came from general pressure of work. Their premium is an overhead.`),
        err((normal + asked) * rate + 2 * asked * rate, 'Charged the overtime hours three times over.', 'One normal wage is already in the first figure. Only the premium is added.'),
        err(normal * rate + asked * rate, 'Took only one of the two wages for the overtime hours.', 'An overtime hour costs the normal wage and an equal premium.'),
        err(2 * asked * rate, 'Charged the overtime only.', 'The normal hours on the job belong to it too.'),
        err(normal * rate, 'Charged the normal hours only.', 'The overtime was worked for this job.'),
      ],
    };
  },
  check(q) {
    const rate = amounts(q)[0] ?? NaN;
    return rate * (grab(q, /Another (\d+)/) + 2 * grab(q, /Of these, (\d+)/));
  },
});

// ---------------------------------------------------------------- c7

const abnormalIdle = figureTemplate({
  id: 'C09.abnormal-idle-time', conceptId: 'c7', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const workers = rng.step(20, 100, 10);
    const paid = workers * 48;
    const pct = rng.pick([5, 10]);
    const normal = (paid * pct) / 100;
    const extra = Math.round((normal * (0.4 + 1.1 * rng.next())) / 4) * 4;
    const rate = rng.step(70, 160, 10);
    const cause = rng.pick(['a fire in the switch room', 'a sudden strike by the loaders', 'a flood in the yard', 'the breakdown of the main shaft']);
    if (extra <= 0 || extra === normal) return null;
    return {
      text: `${workers} workers at ${f} were each paid for 48 hours last week at ${rupees(rate)} an hour. The job tickets add up to ${count(paid - normal - extra)} hours. Idle time of ${pct}% of the hours paid is normal. The rest was due to ${cause}. What amount is charged to the Costing Profit and Loss Account?`,
      hints: ['How many hours were paid but not worked?', 'Which part of them was to be expected?'],
      working: [
        { title: 'Idle time', text: `${workers} × 48 − ${count(paid - normal - extra)} = ${count(normal + extra)} hours` },
        { title: 'Normal part', text: `${pct}% of ${count(paid)} = ${count(normal)} hours` },
        { title: 'Abnormal part', text: `${count(extra)} hours × ${rupees(rate)} = ${rupees(extra * rate)}` },
      ],
      explanation: `The ${count(normal)} normal hours are part of the cost of the output. The ${count(extra)} hours lost through ${cause} cost ${rupees(extra * rate)} and are written off.`,
      answer: extra * rate,
      errors: [
        err((normal + extra) * rate, 'Charged all the idle time.', 'The normal part stays in the cost of the output.', true),
        err(normal * rate, 'Took the normal part.', 'That part is a cost of the output. The rest is written off.'),
        err(Math.max(0, normal + extra - ((paid - normal - extra) * pct) / 100) * rate, 'Took the normal percentage on the hours worked.', 'The question gives it on the hours paid.'),
        err((2 * normal + extra) * rate, 'Added the normal idle time once more.', 'It is already in the hours not worked.'),
        err((extra * rate) / 2, 'Halved the abnormal part.', 'All of it is written off.'),
      ],
    };
  },
  check(q) {
    const paid = 48 * grab(q, /^(\d+) workers/);
    return (paid - grab(q, /add up to ([\d,]+)/) - (paid * (percents(q)[0] ?? NaN)) / 100) * (amounts(q)[0] ?? NaN);
  },
});

const effectiveHour = figureTemplate({
  id: 'C09.cost-of-an-effective-hour', conceptId: 'c7', difficulty: 'medium', format: RATE,
  build(rng) {
    const w = pickWorker(rng);
    const [days, idle] = rng.pick([[26, 8], [25, 10], [26, 16], [25, 12], [24, 12]] as const);
    const paid = days * 8;
    const pay = rng.step(18_000, 36_000, 1000);
    const pct = rng.pick([12, 15, 20]);
    const bonus = rng.step(1000, 3000, 250);
    const total = pay * (1 + pct / 100) + bonus;
    const answer = total / (paid - idle);
    return {
      conventions: [ROUNDED],
      text: `${w} earns ${rupees(pay)} a month for ${days} days of 8 hours. The firm adds contributions of ${pct}% of this pay and sets aside ${rupees(bonus)} a month for the yearly bonus. Normal idle time is ${idle} hours a month. What hourly rate should be charged to jobs, so that they bear the normal idle time?`,
      hints: ['What does the month cost the firm in all?', 'For how many hours can jobs be charged?'],
      working: [
        { title: 'Cost of the month', text: `${rupees(pay)} + ${pct}% + ${rupees(bonus)} = ${rupees(total)}` },
        { title: 'Effective hours', text: `${days} × 8 − ${idle} = ${paid - idle} hours` },
        { title: 'Rate', text: `${rupees(total)} ÷ ${paid - idle} = ${paise(answer)}` },
      ],
      explanation: `Dividing the full cost by the ${paid - idle} hours really worked gives ${paise(answer)}, so the normal idle time is spread over the jobs.`,
      answer,
      errors: [
        err(total / paid, 'Divided by all the hours paid.', 'Then nobody would bear the idle hours. Normal idle time is recovered from the hours worked.', true),
        err(pay / (paid - idle), 'Left out the contributions and the bonus.', 'They are part of the cost of the employee.'),
        err((total - bonus) / (paid - idle), 'Left out the bonus.', 'The bonus is earned month by month, though it is paid once a year.'),
        err(total / (paid - 2 * idle), 'Took the idle time off twice.', 'Effective hours are hours paid less idle hours.'),
        err((total + bonus) / (paid - idle), 'Added the bonus twice.', 'It is set aside once a month.'),
      ],
    };
  },
  check(q) {
    const [pay = NaN, bonus = NaN] = amounts(q);
    return (pay + (pay * (percents(q)[0] ?? NaN)) / 100 + bonus) / (8 * grab(q, /for (\d+) days/) - grab(q, /time is (\d+)/));
  },
});

const ratios = figureTemplate({
  id: 'C09.labour-ratios', conceptId: 'c7', difficulty: 'complex', format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPiece(rng)];
    const workers = rng.int(6, 20);
    const days = rng.int(22, 26);
    const available = workers * days * 8;
    const idle = Math.round((available * rng.int(6, 16)) / 100);
    const worked = available - idle;
    const minutes = rng.pick([12, 15, 20, 30]);
    const output = Math.round(((worked * (0.85 + 0.3 * rng.next())) / minutes) * 6) * 10;
    const standard = (output * minutes) / 60;
    const kind = rng.pick(['efficiency', 'volume', 'capacity'] as const);
    const [efficiency, capacity, volume] = [(100 * standard) / worked, (100 * worked) / available, (100 * standard) / available];
    if (standard % 1 !== 0 || Math.abs(efficiency - 100) < 2) return null;
    const answer = { efficiency, volume, capacity }[kind];
    const name = { efficiency: 'labour efficiency ratio', volume: 'production volume ratio', capacity: 'capacity utilisation ratio' }[kind];
    const [above, below] = { efficiency: [standard, worked], volume: [standard, available], capacity: [worked, available] }[kind] as [number, number];
    const asEfficiency = err(efficiency, 'Compared the output with the hours worked.', 'That is the efficiency ratio. It says how fast the work went.', true);
    const asVolume = err(volume, 'Compared the output with the hours available.', 'That is the volume ratio. It mixes the pace of work with the time lost.', true);
    const asCapacity = err(capacity, 'Gave the share of the time that was worked.', 'That is the capacity ratio. It says nothing about the output.');
    return {
      text: `${workers} workers at ${f} were present for ${days} days of 8 hours. Of this time ${count(idle)} hours were idle. They made ${count(output)} ${p}, for which ${minutes} minutes a piece is the standard. What is the ${name}?`,
      conventions: [{ efficiency: 'Efficiency compares standard hours with the hours really worked.', volume: 'Production volume compares standard hours with all the hours available.', capacity: 'Capacity utilisation compares the hours really worked with all the hours available.' }[kind], ROUNDED],
      hints: kind === 'capacity' ? ['How many hours were available?', 'Does the output matter for this ratio?'] : ['Turn the output into standard hours.', 'With which hours are they compared?'],
      working: [
        { title: 'Standard hours of the output', text: `${count(output)} × ${minutes} ÷ 60 = ${count(standard)} hours` },
        { title: 'Hours available and worked', text: `${workers} × ${days} × 8 = ${count(available)}; less ${count(idle)} idle = ${count(worked)} hours` },
        { title: 'Ratio', text: `${count(above)} ÷ ${count(below)} × 100 = ${PERCENT.text(answer)}` },
      ],
      explanation: `Volume ratio = efficiency ratio × capacity ratio: ${PERCENT.text(efficiency)} × ${PERCENT.text(capacity)} = ${PERCENT.text(volume)}. The answer here is ${PERCENT.text(answer)}.`,
      answer,
      errors: [
        ...(kind === 'efficiency' ? [asVolume, asCapacity] : kind === 'volume' ? [asEfficiency, asCapacity] : [asEfficiency, err(volume, asVolume.mistake, asVolume.why), err(100 - capacity, 'Gave the share of the time that was idle.', 'That is the idle time ratio. The two add up to 100%.')]),
        err(10_000 / answer, 'Turned the ratio upside down.', kind === 'capacity' ? 'The hours worked are a part of the hours available, so the ratio stays below 100%.' : 'Standard hours come first: a higher output gives a higher ratio.'),
        err((100 * (standard + idle)) / available, 'Added the idle hours to the standard hours.', 'Idle hours yield no output.'),
      ],
    };
  },
  check(q) {
    const available = grab(q, /^(\d+) workers/) * grab(q, /for (\d+) days/) * 8;
    const standard = (grab(q, /made ([\d,]+)/) * grab(q, /which (\d+) minutes/)) / 60;
    const worked = available - grab(q, /time ([\d,]+) hours/);
    if (/capacity/.test(q.prompt.text)) return (100 * worked) / available;
    return (100 * standard) / (/efficiency/.test(q.prompt.text) ? worked : available);
  },
});

// ---------------------------------------------------------------- c8

const turnoverRate = figureTemplate({
  id: 'C09.turnover-rate', conceptId: 'c8', difficulty: 'easy', format: PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const opening = rng.step(300, 1500, 20);
    const left = rng.int(Math.round(opening * 0.05), Math.round(opening * 0.14));
    const replaced = Math.round(left * (0.5 + 0.4 * rng.next()));
    const fresh = rng.int(Math.round(opening * 0.06), Math.round(opening * 0.2));
    const joined = replaced + fresh;
    const m = { opening, closing: opening - left + joined, left, joined, replaced };
    const t = labourTurnover(m);
    const [kind, name, formula] = rng.pick([
      ['separation', 'separation', 'Workers who left ÷ average number of workers × 100'],
      ['replacement', 'replacement', 'Workers replaced ÷ average number of workers × 100'],
      ['additions', 'additions', 'Workers who joined ÷ average number of workers × 100'],
      ['flux', 'flux', 'Half of (workers who joined + workers who left) ÷ average number of workers × 100'],
    ] as const);
    const answer = t[kind];
    const n = { separation: left, replacement: replaced, additions: joined, flux: (joined + left) / 2 }[kind];
    if ((opening + m.closing) % 2 !== 0) return null;
    const names = { separation: 'separations', replacement: 'replacements', additions: 'all who joined', flux: 'both movements' } as const;
    const rest = (['separation', 'replacement', 'additions', 'flux'] as const).filter((k) => k !== kind);
    return {
      text: `${f} had ${count(opening)} workers at the start of the year and ${count(m.closing)} at the end. During the year ${count(left)} left and ${count(joined)} joined. Of those who joined, ${count(replaced)} filled vacant places and the others filled new posts. What is the labour turnover rate by the ${name} method?`,
      conventions: [...(kind === 'flux' ? ['The flux method takes half of all movements, that is, of workers who joined and workers who left.'] : []), ROUNDED],
      hints: ['Find the average number of workers first.', 'Which movement does this method count?'],
      working: [
        { title: 'Average number', text: `(${count(opening)} + ${count(m.closing)}) ÷ 2 = ${count(t.average)}` },
        { title: 'Formula', text: formula },
        { title: 'Rate', text: `${n} ÷ ${count(t.average)} × 100 = ${PERCENT.text(answer)}` },
      ],
      explanation: `The ${name} method counts ${names[kind]}: ${PERCENT.text(answer)}.`,
      answer,
      errors: [
        ...rest.map((k, i) => err(t[k], `Used the ${k} method.`, `That method counts ${names[k]}. This one counts ${names[kind]}.`, i === 0 ? true : undefined)),
        err((100 * n) / opening, 'Divided by the number at the start.', 'The rate is taken on the average number of workers.'),
      ],
    };
  },
  check(q) {
    const average = (grab(q, /had ([\d,]+)/) + grab(q, /and ([\d,]+) at the end/)) / 2;
    const [left, joined, replaced] = [grab(q, /year ([\d,]+) left/), grab(q, /and ([\d,]+) joined/), grab(q, /joined, ([\d,]+) filled/)];
    const t = q.prompt.text;
    return (100 * (/separation method/.test(t) ? left : /replacement method/.test(t) ? replaced : /additions method/.test(t) ? joined : (left + joined) / 2)) / average;
  },
});

const newPosts = figureTemplate({
  id: 'C09.joined-for-new-posts', conceptId: 'c8', difficulty: 'medium', format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const average = rng.step(400, 2000, 100);
    const replacement = rng.int(2, 7);
    const separation = replacement + rng.int(1, 4);
    const [left, replaced] = [(average * separation) / 100, (average * replacement) / 100];
    const joined = replaced + rng.int(Math.round(replaced * 0.6), Math.round(replaced * 2.2));
    const answer = joined - replaced;
    if (answer === replaced || answer === left) return null;
    return {
      text: `${f} had ${count(average)} workers on average last year. Labour turnover was ${separation}% by the separation method and ${replacement}% by the replacement method. In all, ${count(joined)} workers joined. How many of them joined to fill new posts?`,
      hints: ['Turn the replacement rate into a number of workers.'],
      working: [
        { title: 'Vacant places filled', text: `${replacement}% of ${count(average)} = ${count(replaced)}` },
        { title: 'New posts', text: `${count(joined)} − ${count(replaced)} = ${count(answer)}` },
      ],
      explanation: `${count(replaced)} of those who joined took the place of someone who had left. The other ${count(answer)} filled new posts.`,
      answer,
      errors: [
        err(Math.abs(joined - left), 'Took off the workers who left.', 'Not everyone who left was replaced. The replacement rate gives the places that were filled.', true),
        err(replaced, 'Gave the number of vacant places filled.', 'The question asks for the others.'),
        err(joined, 'Gave all who joined.', 'Some of them filled vacant places.'),
        err(joined + left - replaced, 'Added the workers who left.', 'They have nothing to do with the new posts.'),
        err(left, 'Gave the number who left.', 'The question asks about those who joined.'),
      ],
    };
  },
  check: (q) => grab(q, /all, ([\d,]+)/) - (grab(q, /had ([\d,]+)/) * (percents(q)[1] ?? NaN)) / 100,
});

const forgone = figureTemplate({
  id: 'C09.profit-forgone-through-turnover', conceptId: 'c8', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const perHour = rng.step(120, 400, 20);
    const productive = rng.step(80_000, 240_000, 10_000);
    const training = rng.step(4000, 12_000, 2000);
    const lost = rng.step(6000, 24_000, 2000);
    const pv = rng.pick([20, 25, 30]);
    const costs = rng.step(60_000, 240_000, 10_000);
    const sales = perHour * productive;
    const margin = (lost * perHour * pv) / 100;
    const answer = margin + costs;
    return {
      text: `Last year’s sales of ${f} were ${rupees(sales)}, and the contribution is ${pv}% of sales. Workers were paid for ${count(productive + training)} hours, of which ${count(training)} hours went into training new workers without any output. Another ${count(lost)} hours were lost because vacant posts were filled late. Hiring, training and settlement cost ${rupees(costs)}. All that the lost hours could have made would have been sold. What profit was forgone because of labour turnover?`,
      conventions: ['Take only the hours of the unfilled posts as lost output.'],
      hints: ['How much sales did one productive hour bring in?', 'Lost sales are not lost profit: their variable cost was saved.'],
      working: [
        { title: 'Productive hours', text: `${count(productive + training)} − ${count(training)} = ${count(productive)}` },
        { title: 'Sales of an hour', text: `${rupees(sales)} ÷ ${count(productive)} = ${rupees(perHour)}` },
        { title: 'Contribution lost', text: `${count(lost)} × ${rupees(perHour)} × ${pv}% = ${rupees(margin)}` },
        { title: 'Profit forgone', text: `${rupees(margin)} + ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: `The lost hours cost ${rupees(margin)} of contribution. With the ${rupees(costs)} spent on hiring, training and settlement, the profit forgone is ${rupees(answer)}.`,
      answer,
      errors: [
        err(((lost + training) * perHour * pv) / 100 + costs, 'Counted the training hours as lost hours too.', 'Only the hours of the unfilled posts count as lost output here. The training hours correct the productive hours.', true),
        err(margin, 'Left out the cost of hiring, training and settlement.', 'It was spent only because workers left.'),
        err(lost * perHour + costs, 'Took the lost sales as lost profit.', 'The variable cost of those sales was not spent. Only the contribution is lost.'),
        err((lost * (sales / (productive + training)) * pv) / 100 + costs, 'Divided the sales by all the hours paid.', 'The training hours brought no output, so they are taken off first.'),
        err(costs, 'Counted only the money spent.', 'The lost hours cost contribution as well.'),
        err(Math.abs(margin - costs), 'Took one from the other.', 'Both lower the profit, so they are added.'),
      ],
    };
  },
  check(q) {
    const [sales = NaN, costs = NaN] = amounts(q);
    const hours = grab(q, /paid for ([\d,]+)/) - grab(q, /which ([\d,]+)/);
    return (sales / hours) * grab(q, /Another ([\d,]+)/) * ((percents(q)[0] ?? NaN) / 100) + costs;
  },
});

export const payTemplates: Template[] = [
  employeeCost, unbooked, pieceRate, afterRaise, overtimeWage, rushJob, abnormalIdle, effectiveHour, ratios, turnoverRate, newPosts, forgone,
].map((t) => twoMarks(t));
