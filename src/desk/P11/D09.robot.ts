/** D09.d1: the business case of a software robot: work taken over, hours, net saving, payback, the first year, and what must be watched. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { numbered } from './D01.kit';
import { grab, plainCheck, rupeeCheck, tidy } from './finance.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const FIRMS = [['Jhelum Traders', 'supplier bills'], ['Netravati Insurance', 'claim forms'], ['Vaitarna Logistics', 'delivery notes'], ['Sharavati Clinics', 'patient forms'], ['Betwa Finance', 'loan papers']] as const;
const FIT = ['The task comes up often.', 'Its steps follow clear rules.', 'The data come in a fixed form.', 'Little judgement is needed.'] as const;
const RISKS = ['A wrong rule is repeated on each paper, so results have to be checked by samples.', 'If a screen or form changes, the robot stops or goes wrong, so somebody has to look after it.', 'The hours saved are a gain only if they are used for other work or no longer paid.'] as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, papers] = rng.pick(FIRMS);
  const n = rng.step(3_000, 12_000, 1_000);
  const min = rng.pick([3, 4, 5, 6, 10]);
  const share = rng.pick([60, 70, 75, 80, 90]);
  const wage = rng.step(150, 300, 10);
  const fee = rng.step(15_000, 50_000, 5_000);
  const months = rng.int(4, 10);
  const taken = (n * share) / 100;
  const hours = (taken * min) / 60;
  const gross = hours * wage;
  const net = gross - fee;
  const cost = net * months;
  const first = net * 12 - cost;
  if (!clean(taken, hours, gross, net, cost, first) || fee > gross * 0.5 || cost % 1_000 !== 0) return null;
  return {
    prompt: {
      text: `${firm} handles ${num(n)} ${papers} a month. A clerk needs ${min} minutes for each of them, and an hour of work costs ${inr(wage)}. A software robot could handle ${share}% of them. The rest are doubtful cases and stay with the clerks. The robot costs ${inr(cost)} to set up, and ${inr(fee)} a month for licence and upkeep.\n\n(a) How many ${papers} would the robot take over in a month, and how many hours of work is that?\n(b) What is the net saving of a month?\n(c) After how many months is the cost of setting up paid back? What is left at the end of the first year?\n(d) Name two features that make a task fit for a software robot, and two things that the firm has to watch.`,
    },
    conventions: ['A year has twelve months of work. Leave interest and taxes out.'],
    checkpoints: [
      plainCheck('taken', 'Papers taken over in a month', taken, 'The share that the robot can handle.'),
      plainCheck('hours', 'Hours of work taken over', hours, 'Papers taken over times minutes, over 60.', (x) => tidy(((x.taken ?? 0) * min) / 60)),
      rupeeCheck('net', 'Net saving of a month', net, 'Wages for the hours taken over, less licence and upkeep.', (x) => tidy((x.hours ?? 0) * wage - fee)),
      plainCheck('months', 'Months until paid back', months, 'Cost of setting up over the net saving of a month.', (x) => tidy(cost / (x.net || 1))),
      rupeeCheck('first', 'Left at the end of the first year', first, 'Twelve net savings less the cost of setting up.', (x) => tidy(12 * (x.net ?? 0) - cost)),
    ],
    answer: [
      { text: `**(a) Work taken over**\n${num(n)} × ${share}% = ${num(taken)} ${papers}\n${num(taken)} × ${min} ÷ 60 = ${num(hours)} hours` },
      { text: `**(b) Net saving of a month**\nWages: ${num(hours)} × ${inr(wage)} = ${inr(gross)}\nLess licence and upkeep: ${inr(gross)} − ${inr(fee)} = ${inr(net)}` },
      { text: `**(c) Payback and first year**\n${inr(cost)} ÷ ${inr(net)} = ${months} months\nFirst year: 12 × ${inr(net)} − ${inr(cost)} = ${inr(first)}` },
      { text: `**(d) What fits, and what to watch**\nFeatures of a fitting task (two are enough):\n${numbered(FIT)}\nThings to watch (two are enough):\n${numbered(RISKS)}` },
    ],
    guide: [
      step(0.5, `${num(taken)} ${papers} taken over`),
      step(0.5, `${num(hours)} hours of work`),
      step(1, `Wages saved: ${inr(gross)}`),
      step(1, `Net saving of ${inr(net)} a month`),
      step(1, `Paid back after ${months} months`),
      step(1, `${inr(first)} left at the end of the first year`),
      step(1, 'Two features of a task that fits'),
      step(1, 'Two things that have to be watched'),
    ],
    watch: ['Only the papers that the robot takes over save time. The doubtful ones still cost wages.', 'Take licence and upkeep off the monthly saving before you work out the payback.', 'A robot that follows rules does not learn. It changes only when somebody changes the rule.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, min, wage, share, cost, fee] = [/handles ([\d,]+) /, /needs (\d+) minutes/, /work costs ₹ ([\d,]+)/, /handle (\d+)%/, /robot costs ₹ ([\d,]+) to/, /and ₹ ([\d,]+) a month/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const hours = ((n * min) / 60) * (share / 100);
  const net = hours * wage - fee;
  return agrees(s, { taken: (n / 100) * share, hours, net, months: cost / net, first: 12 * net - cost });
}

export const robotUnit = unitsFor('D09')(1, 'Does a software robot pay? Hours, saving and payback', 'Work taken over, net saving, months to pay back, the first year, fitting tasks and risks', { build, verify });
