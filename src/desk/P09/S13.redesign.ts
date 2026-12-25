/** S13.d1: a slow process: working time against waiting time, rules for a new one; then the average time, dangers, or the comparison with small steps. */
import { toDecimals } from '@/engine/math/round';
import { sceneUnit, type Part } from './S01.kit';

interface Office {
  name: string;
  opening: string;
  /** What runs through the process, in the singular. */
  thing: string;
  /** Steps with minutes; total time in working days of 8 hours. */
  steps: readonly (readonly [string, number])[];
  days: number;
  /** Rules applied: joining, deciding, dropping. */
  join: string;
  decide: string;
  drop: string;
  /** Share of plain cases in %, their new hours, hours of the others. */
  plain: number;
  quick: number;
  slow: number;
  /** Dangers here. */
  hidden: string;
  fear: string;
  law: string;
  /** A small step that would be improvement only. */
  small: string;
}

const OFFICES: Office[] = [
  {
    name: 'Chambal Insurance', thing: 'claim', days: 8,
    steps: [['open the file', 15], ['check the policy', 20], ['assess the damage', 45], ['get the signature of the head', 5], ['order the payment', 11]],
    opening: 'Chambal Insurance pays a claim after 8 working days of 8 hours. People work on it as follows: open the file 15 minutes, check the policy 20, assess the damage 45, get the signature of the head 5, order the payment 11. Each step has a desk of its own. The head has refused two of the last 3,000 claims. Eight claims in ten are broken windows and small dents.',
    join: 'one adviser opens the file, checks the policy, assesses small damage from photographs and orders the payment', decide: 'the adviser may pay up to a fixed limit alone, as the head has refused only two of 3,000 claims', drop: 'the signature for small claims, which delays every case and stops almost none',
    plain: 80, quick: 3, slow: 30, hidden: 'the assessor knows garages that send doubtful bills, and this is written down nowhere', fear: 'five desks will ask themselves who is still needed', law: 'records that the insurance rules demand', small: 'a clearer claim form that saves the second desk four minutes',
  },
  {
    name: 'Indravati Power', thing: 'application', days: 10,
    steps: [['receive the form', 6], ['visit the house', 60], ['plan the cable', 30], ['compare form and plan', 12], ['fix the date', 12]],
    opening: 'Indravati Power needs 10 working days of 8 hours for an application for a connection. People work on it as follows: receive the form 6 minutes, visit the house 60, plan the cable 30, compare form and plan 12, fix the date 12. Five departments take part. Nine houses in ten stand in streets where the cable already lies.',
    join: 'one technician visits the house, plans the cable on a tablet and agrees on the date at the door', decide: 'the technician fixes the date with the family and need not ask the planning office', drop: 'the comparison of form and plan, as both are now entered once in the same record',
    plain: 90, quick: 4, slow: 40, hidden: 'the planner knows from memory where old cables lie that are missing on the map', fear: 'planners may think that technicians will take their posts', law: 'the safety test before the power is switched on', small: 'sorting the forms by district, which saves some driving',
  },
  {
    name: 'Rushikulya College', thing: 'application', days: 12,
    steps: [['register the papers', 8], ['check the marks', 10], ['read the essay', 24], ['obtain three signatures', 6], ['write the letter', 24]],
    opening: 'Rushikulya College answers an application for a place after 12 working days of 8 hours. People work on it as follows: register the papers 8 minutes, check the marks 10, read the essay 24, obtain three signatures 6, write the letter 24. Seven applicants in ten are clearly above or below the line, and many take a place elsewhere before the letter comes.',
    join: 'one tutor receives the application on a screen, checks the marks and sends the answer', decide: 'the tutor alone decides on clear cases, and a panel sees only the close ones', drop: 'two of the three signatures, which nobody has ever refused',
    plain: 70, quick: 2, slow: 24, hidden: 'the registrar knows which schools mark harshly, and no rule mentions it', fear: 'the office may fear that only tutors will be needed', law: 'the reserved places and the right to complain, which have legal force', small: 'a ready-made letter that saves ten minutes',
  },
  {
    name: 'Brahmani Tools', thing: 'order', days: 9,
    steps: [['take the order', 10], ['check the drawing', 25], ['work out the price', 30], ['ask the works for a date', 7], ['write the confirmation', 18]],
    opening: 'Brahmani Tools confirms an order for a special tool after 9 working days of 8 hours. People work on it as follows: take the order 10 minutes, check the drawing 25, work out the price 30, ask the works for a date 7, write the confirmation 18. Each step lies with another office. Three orders in four are a repeat of an earlier tool with a new size.',
    join: 'one engineer talks to the customer, checks the drawing, prices the tool and confirms it', decide: 'the engineer promises a date, as the plan of the works can be seen on the screen', drop: 'the question to the works for each order, as shared data give the answer',
    plain: 75, quick: 4, slow: 36, hidden: 'the clerk who prices the tools adds something for a certain steel that warps, and has told nobody', fear: 'sellers and price clerks may each think that the other will replace them', law: 'the test certificates that tools for lifting must have', small: 'a price list for steel that is renewed each week, not each month',
  },
  {
    name: 'Sharavathi Hospital', thing: 'discharge', days: 2,
    steps: [['write the letter', 20], ['pack the medicines', 10], ['add up the bill', 15], ['check the bill again', 9], ['take the payment', 6]],
    opening: 'At Sharavathi Hospital a discharge takes 2 working days of 8 hours, though the patient is well. People work on it as follows: write the letter 20 minutes, pack the medicines 10, add up the bill 15, check the bill again 9, take the payment 6. Each step begins only when the one before is done. Six patients in ten go home after a standard operation.',
    join: 'one nurse for discharges writes the letter from a template, brings the medicines and explains the bill', decide: 'the nurse releases standard cases without waiting for the round of the head doctor', drop: 'the second check of the bill in standard cases, as fixed prices leave nothing to add up',
    plain: 60, quick: 2, slow: 9, hidden: 'the pharmacy waits for the evening van with some medicines, which only the ward nurses know', fear: 'the billing office may think that it will be closed', law: 'the signature of a doctor on the letter', small: 'printing the letter on the ward and not in the basement',
  },
  {
    name: 'Mahi Travel', thing: 'refund', days: 15,
    steps: [['read the letter', 5], ['look for the booking', 12], ['ask the hotel', 20], ['get two signatures', 8], ['send the money', 9]],
    opening: 'Mahi Travel pays a refund for a cancelled journey after 15 working days of 8 hours. People work on it as follows: read the letter 5 minutes, look for the booking 12, ask the hotel 20, get two signatures 8, send the money 9. Four offices take part. In seventeen cases of twenty the terms of the booking say clearly what is due.',
    join: 'one adviser takes the call, sees the booking on the screen and sends the money', decide: 'the adviser pays what the terms say without any signature', drop: 'the question to the hotel in clear cases, as the terms are stored with the booking',
    plain: 85, quick: 1, slow: 21, hidden: 'one clerk knows which hotels say no at first and give way at the second call', fear: 'the staff of four offices may expect that three will be closed', law: 'the time limits for refunds that consumer law or contracts lay down', small: 'reading the letters twice a day and not once',
  },
];

const work = (o: Office) => o.steps.reduce((a, [, m]) => a + m, 0);
const total = (o: Office) => o.days * 480;
const pct = (o: Office) => toDecimals((work(o) / total(o)) * 100, 2);
const average = (o: Office) => (o.plain * o.quick + (100 - o.plain) * o.slow) / 100;
/** Two decimal places at most, without zeros at the end. */
const short = (n: number) => String(Number(toDecimals(n, 2)));

const design = (o: Office): Part => ({
  ask: `(a) Work out what share of the total time the ${o.thing} is being worked on (working time ÷ total time), say what follows from it, and apply three rules of process design to ${o.name}. (4 marks)`,
  title: '(a) Working time and a new design',
  points: [
    `**Share of working time.** ${o.steps.map(([, m]) => m).join(' + ')} = ${work(o)} minutes. Total: ${o.days} × 8 × 60 = ${total(o).toLocaleString('en-IN')} minutes. Share: ${work(o)} ÷ ${total(o).toLocaleString('en-IN')} = ${pct(o)}%. Nearly all the time is waiting between desks, so faster desks would hardly help.`,
    `**Join several jobs.** Each hand-over means a wait. In the new design ${o.join}.`,
    `**Let those decide who do the work.** A question to a superior or to another office costs time. Here ${o.decide}.`,
    `**Keep only what pays.** A step that adds nothing for the customer, and is not demanded by law, can go. This applies here to ${o.drop}.`,
  ],
  guide: ['Working time, total time and share, with the conclusion that waiting is the matter', 'Joining jobs, applied to the case', 'Decision at the place of work, applied to the case', 'A needless check or step named and dropped, with a reason'],
});

const newTime = (o: Office): Part => ({
  ask: `(b) In the new design, ${o.plain}% of the cases are plain and take ${o.quick} ${o.quick === 1 ? 'hour' : 'hours'}, and the others take ${o.slow} hours. Work out the new average time and the saving in per cent against the present time, and name the rule behind the two ways. (3 marks)`,
  title: '(b) Two ways and the average time',
  points: [
    `**New average.** In 100 cases: ${o.plain} × ${o.quick} + ${100 - o.plain} × ${o.slow} = ${o.plain * o.quick + (100 - o.plain) * o.slow} hours. For one case, this gives ${short(average(o))} hours.`,
    `**Saving.** Up to now a case took ${o.days} × 8 = ${o.days * 8} hours. The saving is (${o.days * 8} − ${short(average(o))}) ÷ ${o.days * 8} = ${toDecimals((1 - average(o) / (o.days * 8)) * 100, 1)}%. This is a leap and not a small step.`,
    '**The rule behind it.** A process may have several versions. Plain cases take a short way, and only difficult ones go to experts. If there were one way for all, it would have to be built for the most difficult case.',
  ],
  guide: ['Weighted average time', 'Saving in per cent of the present time', 'Rule: several versions of a process, with its reason'],
});

const dangers = (o: Office): Part => ({
  ask: `(b) Name three dangers of re-engineering at ${o.name}, each with a remedy. (3 marks)`,
  title: '(b) Three dangers and their remedies',
  points: [
    `**Hidden knowledge is lost.** Many routines are written down nowhere. Here ${o.hidden}. Remedy: follow real cases together with the staff before anything is drawn anew.`,
    `**People resist out of fear.** Here ${o.fear}. Remedy: say early what will change, offer training for the wider tasks, and let the staff take part in the design.`,
    `**A needed step is swept away.** Some steps are duties. Here this holds for ${o.law}. Remedy: list all duties first, and try the new way with a part of the cases.`,
  ],
  guide: ['Tacit routines or abilities lost, with an example and a remedy', 'Fear or resistance of the staff, with a remedy', 'Legal duty or needed check dropped, with a remedy such as a trial'],
});

const compare = (o: Office): Part => ({
  ask: `(b) A manager of ${o.name} suggests this instead: ${o.small}. Is it re-engineering? Compare the two approaches in two respects, and say which one suits the case. (3 marks)`,
  title: '(b) Small steps or a leap?',
  points: [
    '**What the suggestion is.** It is continuous improvement and not re-engineering. The present process stays as it is, and one step in it becomes a little better.',
    '**Two differences.** Improvement starts from the present way and brings small gains at low risk. Re-engineering starts from a clean sheet, looks at the whole way to the customer, and seeks a leap at a higher risk.',
    `**What suits here.** ${/^[aeiou]/.test(o.thing) ? 'An' : 'A'} ${o.thing} is worked on for only ${work(o)} minutes in ${o.days} days. A small step cannot remove the waits, so a new design is called for. Small steps can follow once the new way is running.`,
  ],
  guide: ['Named as continuous improvement, with a reason', 'Two differences, such as starting point, size of the gain, reach or risk', 'Judgement for the case, with a reason from its figures'],
});

export const redesignUnit = sceneUnit<Office>('S13', 1, {
  title: 'A slow process is designed anew',
  asks: 'Share of working time and three rules of process design for a case, then three points on the new average time, on dangers or on small steps against a leap',
  scenes: OFFICES,
  opening: (o) => o.opening,
  first: design,
  seconds: [newTime, dangers, compare],
  convention: 'Give percentages to two decimal places at most and show your working. Give each other point two or three sentences.',
  own: (o) => [o.join, o.decide, o.drop],
  watch: [
    'The figures speak of working days of 8 hours, so do not use 24.',
    'State what follows from the share. The figure alone earns only part of the mark.',
    'Apply each rule to this case. A mere list of rules is not enough.',
  ],
});
