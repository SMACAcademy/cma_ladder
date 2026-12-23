/** C09.d5: theory. Four cases of overtime or idle time with their treatment, and one matter of time records or turnover. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('C09');

type Kind = 'job' | 'works' | 'dept' | 'loss' | 'rate';
/** A case in the words of a report, by treatment. */
const OVERTIME: Record<Exclude<Kind, 'rate'>, readonly string[]> = {
  job: ['A hotel asks for its chairs ten days early, and they are finished at night', 'A clinic needs its beds at once, and only this order is made after hours', 'A builder moves a delivery date forward and accepts the extra cost'],
  works: ['Orders are heavy before the festivals, and all shops work longer', 'The yearly plan already counts on some overtime in every shop', 'Sales have grown faster than the staff, and each line runs an extra hour'],
  dept: ['The cutting shop planned its work badly and stays on to catch up', 'The tool room forgot to order drills, and its staff work late to make up for it', 'The paint shop mixed a wrong shade and repeats the work in the evening'],
  loss: ['A cyclone stopped the plant for four days, and the output is made up on Sundays', 'A fire burnt finished goods, and they are made again after hours', 'A flood shut the yard, and the lost week is made good at night'],
};
const IDLE: Record<Exclude<Kind, 'job'>, readonly string[]> = {
  rate: ['Workers walk from the gate to their machines each morning', 'Workers take short breaks for tea and rest', 'A few minutes pass between the end of one job and the start of the next'],
  works: ['Workers wait for tools and material about as long as in any month', 'Machines are stopped for the usual small repairs', 'Workers wait for the crane, within the limit that the plan allows'],
  dept: ['The store opens late through its own neglect, and other shops wait a short while', 'The planning office hands out a job card late, and one gang waits for an hour', 'The tool room mislays a die, and the press stands still until noon'],
  loss: ['A strike of the loaders keeps the plant shut for six days', 'A lightning stroke destroys the transformer, and nobody can work', 'The roof of the workshop falls in, and the shop is closed for two weeks'],
};
const OVER_POINT: Record<Exclude<Kind, 'rate'>, string> = {
  job: '**Charge the job.** The customer’s wish caused the overtime, so the premium is part of the cost of that job.',
  works: '**Production overheads.** The pressure is general. Which job is done late is chance, so all output shares the premium.',
  dept: '**Charge the department at fault.** This shows the cost of the neglect to the person who can prevent it.',
  loss: '**Costing Profit and Loss Account.** The cause is abnormal, so the premium tells nothing about the cost of the output.',
};
const IDLE_POINT: Record<Exclude<Kind, 'job'>, string> = {
  rate: '**Hourly rate.** Every worker loses this time each day. Wages are divided by the hours worked, so the jobs bear it.',
  works: '**Production overheads.** The loss is usual, but it comes from the running of the shop and not from one job.',
  dept: '**Charge the department at fault.** Someone could have avoided it, and the charge shows who.',
  loss: '**Costing Profit and Loss Account.** The cause is abnormal, so the wages of these hours are kept out of cost.',
};
const SHORT: Record<Kind, string> = { job: 'charged to the job', works: 'treated as production overheads', dept: 'charged to the department at fault', loss: 'written off as abnormal', rate: 'recovered through the hourly rate' };

const SECOND = [
  {
    ask: '(b) Explain how time keeping and time booking differ, and why a firm needs both. (3 marks)',
    title: '(b) Time keeping and time booking',
    points: [
      '**Time keeping** records when each worker comes and goes, for example by clock card or fingerprint. It is the basis for time wages, for discipline and for benefits that depend on attendance.',
      '**Time booking** records the hours spent on each job, by time sheet, job ticket or labour cost card. It is the basis for charging labour to jobs.',
      '**Both together** bring out idle time: the hours paid less the hours booked. The comparison also shows wrong entries and gives a reason to ask for causes.',
    ],
    guide: ['time keeping: presence, with a record and its use', 'time booking: hours on jobs, with a record and its use', 'the comparison of both shows idle time'],
  },
  {
    ask: '(b) Explain the two groups of costs that labour turnover causes, and how each group is charged. (3 marks)',
    title: '(b) Costs of labour turnover',
    points: [
      '**Preventive costs** are spent so that people stay: welfare, medical care, pensions and good conditions of work. They are shared by the departments on the number of workers.',
      '**Replacement costs** arise because people have left: hiring, training, spoiled work, slow work of beginners and lost output.',
      '**Charging them:** if one department caused the departures, it bears the replacement cost. If the cause lies in the policy of the firm, all departments share it as an overhead.',
    ],
    guide: ['preventive costs explained, and shared on the number of workers', 'replacement costs explained, with examples', 'replacement costs charged by the cause of the departures'],
  },
  {
    ask: '(b) Give three measures by which a firm can keep invented workers and false hours off its payroll. (3 marks)',
    title: '(b) Guarding the payroll',
    points: [
      '**Divide the work.** One person keeps the time, another prepares the payroll and a third pays out. A fraud then needs several people to agree.',
      '**Check the names.** The payroll is compared with the staff records, and new names are added only on a written order from the personnel office.',
      '**Check the hours.** Clock cards are compared with job tickets, overtime needs a signed slip, and a fingerprint reader stops one worker from clocking in for another.',
    ],
    guide: ['keeping time, preparing the payroll and paying out are divided', 'names are compared with the staff records', 'hours are compared with job tickets and overtime slips'],
  },
] as const;

function build(rng: Rng): DeskSheet {
  const over = rng.bool();
  const kinds: Kind[] = rng.shuffle(over ? ['job', 'works', 'dept', 'loss'] : ['rate', 'works', 'dept', 'loss']);
  const cases = kinds.map((k) => ({ kind: k, text: rng.pick((over ? OVERTIME : IDLE)[k as 'works']), point: (over ? OVER_POINT : IDLE_POINT)[k as 'works'] }));
  const b = rng.pick(SECOND);
  return {
    prompt: {
      text: `${over ? 'The monthly report of a factory names four causes of overtime' : 'The monthly report of a factory names four causes of idle time'}:\n\n${cases.map((c, i) => `${['i', 'ii', 'iii', 'iv'][i]}. ${c.text}.`).join('\n')}\n\n(a) ${over ? 'State how the overtime premium is treated in the cost accounts in each case, and why.' : 'State how the wages of the idle time are treated in the cost accounts in each case, and why.'} (4 marks)\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: [`**(a) ${over ? 'Treatment of the overtime premium' : 'Treatment of idle time'}**`, ...cases.map((c, i) => `${i + 1}. ${c.text}. ${c.point}`)].join('\n') },
      { text: [`**${b.title}**`, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...cases.map((c, i) => step(1, `Part (a), case ${['i', 'ii', 'iii', 'iv'][i]}: ${SHORT[c.kind]}, with the reason`)),
      ...b.guide.map((g) => step(1, `Part (b): ${g}`)),
    ],
    watch: [
      'Name the cause before the treatment. The cause decides.',
      over ? 'The question is about the premium only. The normal wage of the overtime hours is charged to the work done, as at any other hour.' : 'Tell normal idle time from abnormal idle time first, and only then split the normal part.',
      'In part (b) give an example for each point. A bare heading earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const over = s.prompt.text.includes('causes of overtime');
  const bank = Object.entries(over ? OVERTIME : IDLE) as [Kind, readonly string[]][];
  const asked = [...s.prompt.text.matchAll(/^(?:i|ii|iii|iv)\. (.+)\.$/gm)].map((m) => m[1] ?? '');
  const kinds = asked.map((t) => bank.find(([, list]) => list.includes(t))?.[0]);
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const mark: Record<Kind, RegExp> = { job: /Charge the job/, works: /Production overheads/, dept: /department at fault/, loss: /Costing Profit and Loss/, rate: /Hourly rate/ };
  return (
    asked.length === 4 &&
    new Set(kinds).size === 4 &&
    kinds.every((k, i) => k !== undefined && mark[k].test(points[i] ?? '') && (points[i] ?? '').includes(asked[i] ?? '-') && (s.guide[i]?.text ?? '').includes(SHORT[k])) &&
    s.checkpoints.length === 0 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1)
  );
}

export const theoryUnit = unitOf(5, 'Theory: overtime or idle time, and records or turnover', 'Seven explained points in two parts', { build, verify });
