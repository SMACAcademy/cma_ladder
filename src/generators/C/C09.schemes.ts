/** C09 figure templates on premium plans (Halsey, Rowan) and on task and group schemes. */
import { toDecimals } from '@/engine/math/round';
import { bedaux, emersonAbove, gantt, halsey, merrick, rowan, taylor } from '@/engine/costing/wages';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { HOURS, RATE, pickJob, pickPiece, pickWorker, pickWorkers, planCase } from './C09.shared';

const paise = RATE.text;

// ---------------------------------------------------------------- c4

const halseyPay = figureTemplate({
  id: 'C09.halsey-earnings', conceptId: 'c4', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [w, job, c] = [pickWorker(rng), pickJob(rng), planCase(rng, (x) => ((x.allowed - x.taken) * x.rate) % 2 === 0)];
    if (!c) return null;
    const s = c.allowed - c.taken;
    const time = c.taken * c.rate;
    const answer = halsey(c.allowed, c.taken, c.rate);
    return {
      text: `${w} finished ${job} in ${c.taken} hours. The time allowed was ${c.allowed} hours, and the wage is ${rupees(c.rate)} an hour. What are the earnings under the Halsey plan?`,
      conventions: ['Bonus is 50% of the wage for the time saved.'],
      hints: ['Start with the wage for the time taken.'],
      working: [
        { title: 'Time wage', text: `${c.taken} × ${rupees(c.rate)} = ${rupees(time)}` },
        { title: 'Bonus', text: `50% of (${c.allowed} − ${c.taken}) × ${rupees(c.rate)} = ${rupees((s * c.rate) / 2)}` },
        { title: 'Earnings', text: `${rupees(time)} + ${rupees((s * c.rate) / 2)} = ${rupees(answer)}` },
      ],
      explanation: `Half the wage for the ${s} hours saved is added to the time wage: ${rupees(answer)}.`,
      answer,
      errors: [
        err(c.allowed * c.rate, 'Paid for all the time saved.', 'The worker gets half of the saving, and the firm keeps the other half.', true),
        err(rowan(c.allowed, c.taken, c.rate), 'Used the Rowan plan.', 'Rowan raises the time wage by the share of the allowed time saved. Halsey pays half the time saved.'),
        err(time, 'Left out the bonus.', 'Time was saved, so a bonus is due.'),
        err(time + (s * c.rate) / 3, 'Paid one third of the time saved.', 'That is the share of a variant of the plan. The question gives 50%.'),
        err(1.5 * time, 'Took half of the time wage as the bonus.', 'The bonus rests on the time saved, not on the time taken.'),
      ],
    };
  },
  check(q) {
    const [t, a] = [grab(q, /in (\d+) hours/), grab(q, /allowed was (\d+)/)];
    return ((t + a) / 2) * (amounts(q)[0] ?? NaN);
  },
});

const rowanPay = figureTemplate({
  id: 'C09.rowan-earnings', conceptId: 'c4', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [w, job, c] = [pickWorker(rng), pickJob(rng), planCase(rng)];
    if (!c) return null;
    const s = c.allowed - c.taken;
    const time = c.taken * c.rate;
    const bonus = (s / c.allowed) * time;
    return {
      text: `The time allowed for ${job} is ${c.allowed} hours. ${w} took ${c.taken} hours. The wage is ${rupees(c.rate)} an hour. What are the earnings under the Rowan plan?`,
      hints: ['What share of the allowed time was saved?', 'Raise the time wage by the same share.'],
      working: [
        { title: 'Time wage', text: `${c.taken} × ${rupees(c.rate)} = ${rupees(time)}` },
        { title: 'Bonus', text: `${s} ÷ ${c.allowed} × ${rupees(time)} = ${rupees(bonus)}` },
        { title: 'Earnings', text: `${rupees(time)} + ${rupees(bonus)} = ${rupees(time + bonus)}` },
      ],
      explanation: `The time wage grows by ${s}/${c.allowed}, the share of the allowed time that was saved: ${rupees(time + bonus)}.`,
      answer: time + bonus,
      errors: [
        err(halsey(c.allowed, c.taken, c.rate), 'Used the Halsey plan.', 'Halsey pays half the time saved. Rowan raises the time wage by the share of the allowed time saved.', true),
        err(time + (s / c.taken) * time, 'Divided the time saved by the time taken.', 'The share is worked out on the time allowed.'),
        err(time, 'Left out the bonus.', 'Time was saved, so a bonus is due.'),
        err(time + (s / c.allowed) * s * c.rate, 'Applied the share to the time saved.', 'It is applied to the wage for the time taken.'),
        err(time + 2 * bonus, 'Added the bonus twice.', 'It is added to the time wage once.'),
      ],
    };
  },
  check(q) {
    const [a, t] = [grab(q, /is (\d+) hours/), grab(q, /took (\d+)/)];
    return t * (amounts(q)[0] ?? NaN) * (2 - t / a);
  },
});

const whichPays = computedTextTemplate({
  id: 'C09.halsey-or-rowan', conceptId: 'c4', difficulty: 'medium',
  build(rng) {
    const [w, job] = [pickWorker(rng), pickJob(rng)];
    const even = rng.next() < 0.18;
    const c = even ? { allowed: rng.step(24, 72, 8), taken: 0, rate: rng.step(60, 150, 10) } : planCase(rng, (x) => ((x.allowed - x.taken) * x.rate) % 2 === 0);
    if (!c) return null;
    if (even) c.taken = c.allowed / 2;
    const [h, r] = [halsey(c.allowed, c.taken, c.rate), rowan(c.allowed, c.taken, c.rate)];
    const gap = Math.abs(h - r);
    const s = c.allowed - c.taken;
    if (!even && gap < 20) return null;
    const by = (plan: string, x: number) => `${plan} pays ${rupees(Math.round(x))} more`;
    const same = 'Both plans pay the same';
    const [better, worse] = h > r ? ['Halsey', 'Rowan'] : ['Rowan', 'Halsey'];
    const why = even
      ? `Half of the allowed time was saved, and at this point the two plans agree: ${rupees(h)} each.`
      : `Halsey: ${rupees(c.taken * c.rate)} + 50% of ${rupees(s * c.rate)} = ${rupees(h)}. Rowan: ${rupees(c.taken * c.rate)} + ${s}/${c.allowed} of it = ${rupees(r)}. ${h > r ? 'More' : 'Less'} than half of the allowed time was saved, so ${better} pays more.`;
    const wrongAmount = even ? (s * c.rate) / 2 : s * c.rate * 0.5;
    if (!even && Math.abs(Math.round(wrongAmount) - Math.round(gap)) < 2) return null;
    return {
      text: `${job.charAt(0).toUpperCase()}${job.slice(1)} should take ${c.allowed} hours. ${w} needs only ${c.taken}, at a wage of ${rupees(c.rate)} an hour. The Halsey plan pays 50% of the time saved. How do the Halsey and the Rowan plan compare for this job?`,
      hints: ['Work out the bonus under both plans.', 'Was more or less than half of the allowed time saved?'],
      working: [
        { title: 'Halsey', text: `${rupees(c.taken * c.rate)} + 50% × ${s} × ${rupees(c.rate)} = ${rupees(h)}` },
        { title: 'Rowan', text: `${rupees(c.taken * c.rate)} + ${s} ÷ ${c.allowed} × ${rupees(c.taken * c.rate)} = ${rupees(r)}` },
      ],
      explanation: why,
      correct: even ? same : by(better, gap),
      errors: even
        ? [
            err(by('Rowan', wrongAmount), 'Took the Halsey bonus for the difference.', why, true),
            err(by('Halsey', wrongAmount), 'Took the bonus of one plan for the difference.', why),
            err(by('Rowan', wrongAmount / 2), 'Worked one of the two bonuses on the wrong hours.', why),
          ]
        : [
            err(by(worse, gap), 'Turned the two plans round.', why, true),
            err(same, 'Thought that both share the saving in the same way.', why),
            err(by(better, wrongAmount), 'Took the Halsey bonus for the difference.', why),
          ],
    };
  },
  check(q) {
    const [a, t, r] = [grab(q, /take (\d+) hours/), grab(q, /only (\d+)/), amounts(q)[0] ?? NaN];
    // Halsey less Rowan is saved x rate x (1/2 - taken/allowed).
    const d = (a - t) * r * (0.5 - t / a);
    return Math.abs(d) < 0.5 ? 'Both plans pay the same' : `${d > 0 ? 'Halsey' : 'Rowan'} pays ${rupees(Math.round(Math.abs(d)))} more`;
  },
});

const allowedTime = figureTemplate({
  id: 'C09.time-allowed-behind-rowan-pay', conceptId: 'c4', difficulty: 'complex', format: HOURS,
  build(rng) {
    const [w, job, c] = [pickWorker(rng), pickJob(rng), planCase(rng)];
    if (!c) return null;
    const pay = rowan(c.allowed, c.taken, c.rate);
    const time = c.taken * c.rate;
    const f = (pay - time) / time;
    return {
      text: `Under the Rowan plan ${w} earned ${rupees(pay)} for ${job}, at a wage of ${rupees(c.rate)} an hour. The work took ${c.taken} hours. How many hours had been allowed?`,
      hints: ['How large is the bonus, and what share of the time wage is it?', 'That share is also the share of the allowed time that was saved.'],
      working: [
        { title: 'Bonus', text: `${rupees(pay)} − ${c.taken} × ${rupees(c.rate)} = ${rupees(pay - time)}` },
        { title: 'Share of the time saved', text: `${rupees(pay - time)} ÷ ${rupees(time)} = ${count(c.allowed - c.taken)}/${c.allowed}` },
        { title: 'Time allowed', text: `${c.taken} hours are the other ${c.taken}/${c.allowed}, so ${c.allowed} hours were allowed` },
      ],
      explanation: `The bonus is ${count(c.allowed - c.taken)}/${c.allowed} of the time wage. So that share of the allowed time was saved, and ${c.allowed} hours were allowed.`,
      answer: c.allowed,
      errors: [
        err(c.taken * (1 + f), 'Raised the time taken by the share of the bonus.', 'The share is of the time allowed, not of the time taken.', true),
        err(c.taken + (2 * (pay - time)) / c.rate, 'Used the Halsey plan.', 'Under Halsey the bonus pays half of the hours saved. The question names Rowan.'),
        err(c.taken / f, 'Divided the time taken by the share saved.', 'The time taken is the share that was not saved.'),
        err(c.allowed - c.taken, 'Gave the time saved.', 'The question asks for the time allowed.'),
      ],
    };
  },
  check(q) {
    const [pay = NaN, rate = NaN] = amounts(q);
    const t = grab(q, /took (\d+)/);
    // pay = t r (2 - t/a), so a = t / (2 - pay / (t r)).
    return t / (2 - pay / (t * rate));
  },
});

const wageRate = figureTemplate({
  id: 'C09.wage-rate-from-two-job-costs', conceptId: 'c4', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [[a, b], piece] = [pickWorkers(rng, 2) as [string, string], pickJob(rng)];
    const allowed = rng.pick([40, 50, 60, 80, 100]);
    const [t1, t2] = [allowed * rng.pick([0.6, 0.7, 0.75, 0.8]), allowed * rng.pick([0.7, 0.8, 0.9])];
    const rate = rng.step(60, 160, 10);
    const load = rng.step(20, 60, 5);
    const material = rng.step(4000, 12_000, 500);
    const [e1, e2] = [rowan(allowed, t1, 1), halsey(allowed, t2, 1)];
    const [c1, c2] = [material + e1 * rate + t1 * load, material + e2 * rate + t2 * load];
    if (t1 >= t2 || e2 - e1 < 1 || [t1, t2, e1, e2].some((x) => Math.abs(x * 10 - Math.round(x * 10)) > 1e-9) || c1 % 1 !== 0 || c2 % 1 !== 0) return null;
    return {
      text: `${a} and ${b} each made ${piece} from the same material and at the same hourly wage. The time allowed was ${allowed} hours. ${a} is paid by the Rowan plan and took ${t1} hours. ${b} is paid by the Halsey plan, with a bonus of 50%, and took ${t2} hours. Factory overheads are ${rupees(load)} for each hour worked. The factory cost was ${rupees(c1)} for ${a} and ${rupees(c2)} for ${b}. What is the hourly wage?`,
      hints: ['For how many hours’ wages is each one paid, bonus included?', 'The material is the same, so the difference in cost comes from wages and overheads.'],
      working: [
        { title: `Hours’ wages paid to ${a}`, text: `${t1} + ${allowed - t1} ÷ ${allowed} × ${t1} = ${toDecimals(e1, 1)}` },
        { title: `Hours’ wages paid to ${b}`, text: `${t2} + 50% × ${allowed - t2} = ${toDecimals(e2, 1)}` },
        { title: 'Difference in cost', text: `${rupees(c2)} − ${rupees(c1)} = ${rupees(c2 - c1)}, of which overheads ${t2 - t1} × ${rupees(load)} = ${rupees((t2 - t1) * load)}` },
        { title: 'Hourly wage', text: `${rupees(c2 - c1 - (t2 - t1) * load)} ÷ ${toDecimals(e2 - e1, 1)} = ${rupees(rate)}` },
      ],
      explanation: `The two costs differ by ${toDecimals(e2 - e1, 1)} hours of wages and ${count(t2 - t1)} hours of overheads. This gives a wage of ${rupees(rate)} an hour.`,
      answer: rate,
      errors: [
        err((c2 - c1) / (e2 - e1), 'Left out the overheads.', 'The slower worker also uses more hours of overheads. That part of the difference is not wages.', true),
        err((c2 - c1 - (t2 - t1) * load) / (t2 - t1), 'Compared the hours worked and forgot the bonus.', 'Each is paid for the hours worked and for a bonus on the hours saved.'),
        err((c2 - c1) / (t2 - t1), 'Divided the whole difference by the extra hours.', 'It contains overheads, and the bonuses differ too.'),
        err(rate + load, 'Added the overhead rate to the wage.', 'The question asks for the wage alone.'),
        err(rate - load / 2, 'Took off half of the overhead rate.', 'Overheads were taken out of the difference already.'),
      ],
    };
  },
  check(q) {
    const [load = NaN, c1 = NaN, c2 = NaN] = amounts(q);
    const a = grab(q, /allowed was (\d+)/);
    const [t1, t2] = [grab(q, /Rowan plan and took (\d+)/), grab(q, /50%, and took (\d+)/)];
    return (c2 - c1 - (t2 - t1) * load) / ((t2 + a) / 2 - t1 * (2 - t1 / a));
  },
});

// ---------------------------------------------------------------- c5

const taylorPay = figureTemplate({
  id: 'C09.taylor-earnings', conceptId: 'c5', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [w, p] = [pickWorker(rng), pickPiece(rng)];
    const perHour = rng.pick([10, 12, 15, 20, 25]);
    const piece = rng.pick([5, 6, 8, 10]);
    const standard = 8 * perHour;
    const output = Math.round((standard * (0.8 + 0.4 * rng.next())) / 5) * 5;
    if (Math.abs(output - standard) < 0.04 * standard) return null;
    const answer = taylor(output, standard, piece);
    const over = output > standard;
    return {
      text: `The standard output of ${p} is ${perHour} an hour, and the normal piece rate is ${rupees(piece)}. ${w} made ${output} in a day of 8 hours. What are the earnings under Taylor’s differential piece rate?`,
      conventions: ['The rate is 80% of the normal piece rate below the standard, and 120% at or above it.'],
      hints: ['What is the standard for the day?', 'One rate applies to the whole output.'],
      working: [
        { title: 'Standard for the day', text: `8 × ${perHour} = ${standard} pieces` },
        { title: 'Rate', text: `${output} is ${over ? 'above' : 'below'} it, so ${over ? '120' : '80'}% of ${rupees(piece)} = ${paise(piece * (over ? 1.2 : 0.8))}` },
        { title: 'Earnings', text: `${output} × ${paise(piece * (over ? 1.2 : 0.8))} = ${rupees(answer)}` },
      ],
      explanation: `The output is ${over ? 'above' : 'below'} the standard, so the ${over ? 'high' : 'low'} rate is paid on every piece: ${rupees(answer)}.`,
      answer,
      errors: [
        err(output * piece, 'Used the normal piece rate.', 'Under this scheme the rate is either 80% or 120% of it.', true),
        err(output * piece * (over ? 0.8 : 1.2), 'Used the rate for the other group.', 'Compare the output with the standard for the whole day.'),
        err(standard * piece, 'Paid for the standard output.', 'The pieces really made are paid.'),
        err(standard * piece * (over ? 1.2 : 0.8), 'Applied the right rate to the standard output.', 'The pieces really made are paid.'),
        err(over ? standard * piece + (output - standard) * piece * 1.2 : output * piece * 0.8 - (standard - output) * piece * 0.2, over ? 'Paid the high rate only on the pieces above the standard.' : 'Took off a second penalty for the missing pieces.', 'One rate applies to the whole output.'),
      ],
    };
  },
  check(q) {
    const [std, out] = [8 * grab(q, /is (\d+) an hour/), grab(q, /made (\d+)/)];
    return (out * (amounts(q)[0] ?? NaN) * (out < std ? 4 : 6)) / 5;
  },
});

const merrickPay = figureTemplate({
  id: 'C09.merrick-earnings', conceptId: 'c5', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [w, p] = [pickWorker(rng), pickPiece(rng)];
    const standard = rng.step(100, 300, 20);
    const level = rng.pick([rng.int(65, 80), rng.int(87, 97), rng.int(87, 97), rng.int(104, 125)]);
    const output = Math.round((standard * level) / 500) * 5;
    const share = output / standard;
    const piece = rng.pick([4, 5, 6, 8, 10]);
    if (Math.abs(share - 5 / 6) < 0.02 || Math.abs(share - 1) < 0.02) return null;
    const answer = merrick(output, standard, piece);
    const pct = share > 1 ? 120 : share > 5 / 6 ? 110 : 100;
    return {
      text: `The standard output of ${p} for a shift is ${standard}, and the normal piece rate is ${rupees(piece)}. ${w} made ${output}. What are the earnings under Merrick’s multiple piece rate?`,
      conventions: ['Rates: the normal piece rate up to 83⅓% of the standard, 110% of it above that and up to 100%, and 120% above 100%.'],
      hints: ['Work out the efficiency first.'],
      working: [
        { title: 'Efficiency', text: `${output} ÷ ${standard} × 100 = ${toDecimals(100 * share, 1)}%` },
        { title: 'Rate', text: `${pct}% of ${rupees(piece)} = ${paise((piece * pct) / 100)}` },
        { title: 'Earnings', text: `${output} × ${paise((piece * pct) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `At ${toDecimals(100 * share, 1)}% of the standard, ${pct}% of the normal rate is paid on every piece: ${rupees(answer)}.`,
      answer,
      errors: [
        err(output * piece * (share >= 1 ? 1.1 : share > 5 / 6 ? 1.2 : 1.1), 'Used the rate of the next group.', 'Work out the efficiency and find its place in the scale.', true),
        err(taylor(output, standard, piece), 'Used Taylor’s two rates.', 'Merrick has three steps, and no rate lies below the normal one.'),
        err(output * piece * (pct === 100 ? 0.9 : 1), pct === 100 ? 'Took a penalty off the normal rate.' : 'Used the normal piece rate.', pct === 100 ? 'Merrick pays slow workers the normal rate.' : 'Above 83⅓% of the standard a higher rate is paid.'),
        err((standard * piece * pct) / 100, 'Paid for the standard output.', 'The pieces really made are paid.'),
      ],
    };
  },
  check(q) {
    const [std, out] = [grab(q, /shift is (\d+)/), grab(q, /made (\d+)/)];
    return (out * (amounts(q)[0] ?? NaN) * (out > std ? 12 : out * 6 > std * 5 ? 11 : 10)) / 10;
  },
});

const ganttBill = figureTemplate({
  id: 'C09.gantt-two-workers', conceptId: 'c5', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [[a, b], p] = [pickWorkers(rng, 2) as [string, string], pickPiece(rng)];
    const rate = rng.step(60, 150, 10);
    const perHour = rng.pick([5, 6, 10, 12, 15]);
    const standard = 40 * perHour;
    const normal = rate / perHour;
    const high = normal * 1.2;
    const [low, top] = [Math.round((standard * (0.8 + 0.14 * rng.next())) / 5) * 5, Math.round((standard * (1.05 + 0.25 * rng.next())) / 5) * 5];
    if (Math.abs(high * 100 - Math.round(high * 100)) > 1e-9) return null;
    const [ea, eb] = [gantt(low, standard, 40, rate), gantt(top, standard, 40, rate)];
    return {
      text: `Two workers make ${p} under the Gantt task and bonus plan. In a week of 40 hours the standard output is ${standard} pieces. The guaranteed wage is ${rupees(rate)} an hour. ${a} made ${low} pieces and ${b} made ${top}. What does the firm pay the two together?`,
      conventions: [`Below the standard only the time wage is paid. At or above it, the whole output is paid at a high piece rate of ${paise(high)}.`],
      hints: ['Compare each output with the standard.', 'Does the slower worker get a piece wage?'],
      working: [
        { title: a, text: `Below the standard: 40 × ${rupees(rate)} = ${rupees(ea)}` },
        { title: b, text: `Above the standard: ${top} × ${paise(high)} = ${rupees(eb)}` },
        { title: 'Together', text: `${rupees(ea)} + ${rupees(eb)} = ${rupees(ea + eb)}` },
      ],
      explanation: `${a} missed the standard and gets the guaranteed ${rupees(ea)}. ${b} passed it and gets the high rate on all pieces, ${rupees(eb)}. Together ${rupees(ea + eb)}.`,
      answer: ea + eb,
      errors: [
        err(low * high + eb, `Paid ${a} by the piece as well.`, 'Below the standard only the guaranteed time wage is paid.', true),
        err(ea + 40 * rate * 1.2, `Paid ${b} a bonus of 20% and no more.`, 'Above the standard the high piece rate runs on the whole output.'),
        err(ea + 40 * rate + (top - standard) * high, `Paid ${b} the high rate only on the extra pieces.`, 'The high rate applies to every piece once the standard is reached.'),
        err(low * normal + eb, `Paid ${a} the normal piece rate.`, 'A slow worker is guaranteed the time wage.'),
        err(2 * 40 * rate, 'Paid both the time wage.', `${b} passed the standard and earns more.`),
        err(1.2 * ea + eb, `Gave ${a} the 20% too.`, 'The bonus is for those who reach the standard.'),
      ],
    };
  },
  check(q) {
    const std = grab(q, /output is (\d+) pieces/);
    const rate = amounts(q)[0] ?? NaN;
    const [x, y] = [grab(q, /made (\d+) pieces and/), grab(q, /pieces and \w+ made (\d+)/)];
    return [x, y].reduce((t, n) => t + (n < std ? 40 * rate : (n / std) * 48 * rate), 0);
  },
});

const emersonPay = figureTemplate({
  id: 'C09.emerson-earnings', conceptId: 'c5', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [w, p] = [pickWorker(rng), pickPiece(rng)];
    const standard = rng.pick([100, 200, 300, 400]);
    const level = rng.int(104, 128);
    const output = (standard * level) / 100;
    const wage = rng.step(2400, 6000, 200);
    const answer = emersonAbove(level, wage);
    return {
      text: `${w} earns a guaranteed wage of ${rupees(wage)} a week for making ${p}. The standard is ${standard} pieces a week. This week the output was ${output} pieces. What are the earnings under Emerson’s efficiency plan?`,
      conventions: ['At 100% efficiency the bonus is 20% of the time wage. It grows by 1% for each 1% above 100%.'],
      hints: ['How far above 100% is the efficiency?'],
      working: [
        { title: 'Efficiency', text: `${output} ÷ ${standard} × 100 = ${level}%` },
        { title: 'Bonus rate', text: `20% + ${level - 100}% = ${level - 80}%` },
        { title: 'Earnings', text: `${rupees(wage)} + ${level - 80}% = ${rupees(answer)}` },
      ],
      explanation: `An efficiency of ${level}% earns a bonus of ${level - 80}% of the time wage, so the earnings are ${rupees(answer)}.`,
      answer,
      errors: [
        err(wage * 1.2, 'Stopped at the bonus for 100% efficiency.', `Another ${level - 100}% is due for the efficiency above 100%.`, true),
        err((wage * level) / 100, 'Raised the wage by the extra efficiency only.', 'The 20% for reaching the standard is added too.'),
        err((wage * 1.2 * level) / 100, 'Applied the two percentages one after the other.', 'They are added first, and the sum is taken on the time wage.'),
        err((wage * (level + 40)) / 100, 'Added the 20% twice.', 'It is given once, for reaching the standard.'),
        err(wage, 'Paid the time wage alone.', 'The output is above the standard, so a bonus is due.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) * (0.2 + grab(q, /output was (\d+)/) / grab(q, /standard is (\d+)/)),
});

const bedauxPay = figureTemplate({
  id: 'C09.bedaux-earnings', conceptId: 'c5', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [w, p] = [pickWorker(rng), pickPiece(rng)];
    const minutes = rng.pick([3, 4, 5, 6, 8]);
    const rate = rng.pick([60, 80, 100, 120, 140, 160]);
    const extra = rng.pick([60, 80, 90, 120, 150, 180]);
    const output = (480 + extra) / minutes;
    if (output % 1 !== 0) return null;
    const answer = bedaux(output * minutes, 8, rate);
    if (answer % 1 !== 0) return null;
    const time = 8 * rate;
    const all = (extra * rate) / 60;
    const whole = rng.bool();
    return {
      text: `Under the Bedaux points plan each of the ${p} counts ${minutes} points, a point being the work of one standard minute. ${w} made ${output} in a day of 8 hours, at a wage of ${rupees(rate)} an hour. The worker gets 75% of the value of the points saved. What are the earnings for the day?`,
      hints: ['How many points were earned, and how many minutes were worked?'],
      working: [
        { title: 'Points earned', text: `${output} × ${minutes} = ${output * minutes}` },
        { title: 'Points saved', text: `${output * minutes} − 8 × 60 = ${extra}` },
        { title: 'Bonus', text: `75% × ${extra} ÷ 60 × ${rupees(rate)} = ${rupees(0.75 * all)}` },
        { title: 'Earnings', text: `8 × ${rupees(rate)} + ${rupees(0.75 * all)} = ${rupees(answer)}` },
      ],
      explanation: `${extra} points were saved, worth ${rupees(all)}. Three quarters of this goes to the worker, on top of the time wage: ${rupees(answer)}.`,
      answer,
      errors: [
        err(time + all, 'Paid for all the points saved.', 'The worker gets 75% of the value and not the whole.', whole ? true : undefined),
        err(time + 0.5 * all, 'Paid 50% of the saving, as under Halsey.', 'The question gives 75%.', whole ? undefined : true),
        err(time + (0.75 * output * minutes * rate) / 60, 'Paid the bonus on all the points earned.', 'Only the points beyond the minutes worked are saved.'),
        err(time + 0.25 * all, 'Paid the share that the worker does not get.', 'The worker gets 75% of the value.'),
        err(time * (1 + (0.75 * extra) / (480 + extra)), 'Mixed in the Rowan plan.', 'The points saved are valued at the hourly wage and 75% is paid.'),
        err(time, 'Left out the bonus.', 'More points were earned than minutes worked.'),
      ],
    };
  },
  check(q) {
    const rate = amounts(q)[0] ?? NaN;
    const hours = (grab(q, /made (\d+)/) * grab(q, /counts (\d+)/)) / 60;
    return (8 * 0.25 + hours * 0.75) * rate;
  },
});

const groupShare = figureTemplate({
  id: 'C09.share-of-a-group-job', conceptId: 'c5', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, job] = [pickFirm(rng), pickJob(rng)];
    const names = pickWorkers(rng, 3);
    const hours = rng.shuffle([rng.step(30, 40, 2), rng.step(24, 36, 4), rng.step(40, 48, 4)]);
    const rates = rng.shuffle([rng.pick([60, 70]), rng.pick([80, 90]), rng.pick([100, 120])]);
    const wages = names.map((_, k) => (hours[k] as number) * (rates[k] as number));
    const total = wages.reduce((x, y) => x + y, 0);
    const pct = rng.pick([10, 15, 20, 25, 30]);
    const price = (total * (100 + pct)) / 100;
    const k = rng.int(0, 2);
    const own = wages[k] as number;
    const answer = (own * price) / total;
    const surplus = price - total;
    const allHours = hours.reduce((x, y) => x + y, 0);
    if (answer % 1 !== 0 || price % 1 !== 0 || new Set(hours).size < 3) return null;
    return {
      text: `Three workers at ${f} made ${job} together for an agreed ${rupees(price)}. Each is first paid the time wage. What is left is shared in proportion to these wages. How much does ${names[k]} receive in all?`,
      tables: [table(['Worker', 'Hours worked', 'Wage an hour'], names.map((n, i) => [n, String(hours[i]), rupees(rates[i] as number)]))],
      hints: ['Add up the three time wages.', 'By what share does the agreed price exceed them?'],
      working: [
        { title: 'Time wages', text: `${wages.map((x) => rupees(x)).join(' + ')} = ${rupees(total)}` },
        { title: 'Left to share', text: `${rupees(price)} − ${rupees(total)} = ${rupees(surplus)}, or ${pct}% of the wages` },
        { title: `Share of ${names[k]}`, text: `${rupees(own)} + ${pct}% = ${rupees(answer)}` },
      ],
      explanation: `The surplus is ${pct}% of the time wages, so everyone gets ${pct}% on top. ${names[k]} receives ${rupees(answer)}.`,
      answer,
      errors: [
        err(own + surplus / 3, 'Shared the surplus equally.', 'It is shared in proportion to the time wages.', true),
        err(own + (surplus * (hours[k] as number)) / allHours, 'Shared the surplus by hours.', 'The wages differ, and the share follows the wages.'),
        err(price / 3, 'Shared the whole price equally.', 'Each one is first paid the time wage.'),
        err(own, 'Left out the surplus.', 'The group earned more than its time wages.'),
        err(answer - own, 'Gave the share of the surplus only.', 'The time wage is part of what is received.'),
      ],
    };
  },
  check(q) {
    const who = /does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '';
    const wages = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ who: r[0], pay: val(q, r[0] ?? '') * val(q, r[0] ?? '', 2) }));
    return ((amounts(q)[0] ?? NaN) * (wages.find((x) => x.who === who)?.pay ?? NaN)) / wages.reduce((s, x) => s + x.pay, 0);
  },
});

/** The Towne plan: half of the saving on the standard labour cost, shared in proportion to wages. */
const savingShared = figureTemplate({
  id: 'C09.share-of-a-labour-saving', conceptId: 'c5', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, p, w] = [pickFirm(rng), pickPiece(rng), pickWorker(rng)];
    // The bonus is a whole percentage of the wages, so that every share is a whole amount.
    const pct = rng.int(3, 9);
    const actual = rng.step(90_000, 300_000, 10_000);
    const plan = (actual * (100 + 2 * pct)) / 100;
    const std = rng.pick([20, 25, 30, 40, 45, 50, 60].filter((x) => (plan / x) % 10 === 0));
    const units = plan / std;
    const own = rng.step(9000, 20_000, 1000);
    const saving = plan - actual;
    const answer = (own * pct) / 100;
    return {
      text: `Under the bonus plan of ${f}, half of any saving on the standard labour cost goes to the workers, in proportion to their wages. The standard labour cost of ${p} is ${rupees(std)} a piece. In June ${count(units)} pieces were made for wages of ${rupees(actual)}. ${w} earned ${rupees(own)} of these wages. What bonus does ${w} receive?`,
      hints: ['What should the labour for this output have cost?', 'Which part of the saving do the workers get, and what is one worker’s share in it?'],
      working: [
        { title: 'Standard labour cost', text: `${count(units)} × ${rupees(std)} = ${rupees(plan)}` },
        { title: 'Saving', text: `${rupees(plan)} − ${rupees(actual)} = ${rupees(saving)}; half of it is ${rupees(saving / 2)}` },
        { title: `Share of ${w}`, text: `${rupees(own)} ÷ ${rupees(actual)} × ${rupees(saving / 2)} = ${rupees(answer)}` },
      ],
      explanation: `The workers share ${rupees(saving / 2)}, half of the saving. ${w} gets ${rupees(answer)} of it. A plan of this kind is known as the Towne plan.`,
      answer,
      errors: [
        err(2 * answer, 'Shared out the whole saving.', 'The firm keeps the other half.', true),
        err(((saving / 2) * own) / plan, 'Set the wages against the standard labour cost.', 'The bonus is shared among the wages really paid.'),
        err(answer / 2, 'Took half of the saving twice.', 'The half is taken once, before the sharing.'),
        err((saving * own) / plan, 'Shared the whole saving on the standard labour cost.', 'Half is shared, and in proportion to the wages really paid.'),
      ],
    };
  },
  check(q) {
    const [std = NaN, paid = NaN, own = NaN] = amounts(q);
    return (own * (std * grab(q, /June ([\d,]+)/) - paid)) / (2 * paid);
  },
});

export const schemeTemplates: Template[] = [
  halseyPay, rowanPay, whichPays, allowedTime, wageRate, taylorPay, merrickPay, ganttBill, emersonPay, bedauxPay, groupShare, savingShared,
].map((t) => twoMarks(t));
