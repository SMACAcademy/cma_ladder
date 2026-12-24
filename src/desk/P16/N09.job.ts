/** N09.d3: a job with two paths. The plan from averages, ten simulated runs, the penalty, and an offer to speed up one activity. */
import { expectedValue } from '@/engine/operations/simulation';
import { projectTime } from '@/engine/operations/trials';
import { PATHS } from '@/generators/N/N09.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEPENDENT, SHARING, add, at, bothRuns, chanceTable, drawEvent, drawUntil, grab, longRun, numbersTable, plainCheck, rangesOf, rupeeCheck, steps } from './N09.kit';

const JOBS = [
  { firm: 'Setubandh Bridges', job: 'a foot bridge', names: ['Dig the pits', 'Cast the pillars', 'Weld the frame', 'Lift and fix'], offer: 'A second welder' },
  { firm: 'Prakash Signs', job: 'the signs of a new airport', names: ['Agree the design', 'Cut the plates', 'Print the letters', 'Mount and light'], offer: 'A faster printer' },
  { firm: 'Aarohan Lifts', job: 'a lift for an old hotel', names: ['Measure the shaft', 'Build the cabin', 'Order the motor', 'Install and test'], offer: 'A dearer motor dealer' },
  { firm: 'Chaupal Halls', job: 'a village hall', names: ['Lay the base', 'Put up the walls', 'Make the roof beams', 'Cover and paint'], offer: 'A second carpenter' },
] as const;
const show = (x: number) => String(Math.round(x * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(JOBS);
  const [a, d] = [rng.int(4, 9), rng.int(3, 7)];
  const base = rng.int(8, 14);
  const B = drawEvent(rng, 'Days for B', steps(base, 2, 3), 10, 'B');
  const C = drawEvent(rng, 'Days for C', steps(base - rng.int(0, 1), rng.pick([2, 3]), 3), 10, 'C');
  if (!B || !C) return null;
  const [EB, EC] = [expectedValue(B.values, B.chances), expectedValue(C.values, C.chances)];
  const plan = a + Math.max(EB, EC) + d;
  if (!Number.isInteger(plan) || Math.abs(EB - EC) > 1.5) return null;
  const run = (cut: number) => B.run.map((b, i) => projectTime([a, b, at(C.run, i) - cut, d], PATHS));
  const [now, fast] = [run(0), run(2)];
  const late = (r: typeof now) => r.map((x) => Math.max(0, x.time - plan));
  const [L1, L2] = [late(now), late(fast)];
  const [days, days2] = [add(L1), add(L2)];
  const rate = rng.step(2000, 12000, 1000);
  const [penalty, penalty2] = [(days * rate) / 10, (days2 * rate) / 10];
  const price = Math.round(((penalty - penalty2) * rng.int(40, 160)) / 50000) * 500;
  const net = penalty - penalty2 - price;
  const count = L1.filter((x) => x > 0).length;
  const mean = add(now.map((x) => x.time)) / 10;
  const byC = now.filter((x) => x.critical.length === 1 && x.critical[0] === 1).length;
  const byB = now.filter((x) => x.critical.length === 1 && x.critical[0] === 0).length;
  const more = fast.filter((x) => x.critical.length === 1 && x.critical[0] === 0).length > byB;
  if (!more || days2 < 1 || days - days2 < 2 || count > 7 || mean <= plan || byB < 2 || byC < 2 || Math.abs(net) < 300 || price < 500) return null;
  const good = net > 0;
  return {
    prompt: {
      text: `${k.firm} is to deliver ${k.job}. The job has four activities:\n- A: ${at(k.names, 0)}, always ${a} days\n- B: ${at(k.names, 1)}, after A\n- C: ${at(k.names, 2)}, after A and side by side with B\n- D: ${at(k.names, 3)}, always ${d} days, after B **and** C\n\nThe days for B and C depend on chance. The contract allows ${plan} days. For each day beyond that, a penalty of ${inr(rate)} is due.\n\n(a) The planner has worked with the expected days of B and C. Show how the ${plan} days came about.\n(b) Simulate the job ten times.\n(c) In which share of the runs is the job late? Find the average penalty of a run. Why is the average duration longer than the plan?\n(d) ${k.offer} would shorten C by 2 days in every case and costs ${inr(price)}. Test the offer on the same random numbers, and advise the firm.`,
      tables: [chanceTable(B), chanceTable(C), numbersTable('Run', [B, C])],
    },
    conventions: [SHARING, INDEPENDENT, 'There is no reward for finishing early.'],
    checkpoints: [
      plainCheck('late', 'Share of late runs, in per cent', count * 10, 'A run that ends on the last allowed day is in time.'),
      plainCheck('days', 'Late days of all ten runs together', days, 'In each run, the longer of B and C counts.'),
      rupeeCheck('penalty', 'Average penalty of a run', penalty, 'All late days times the penalty, divided by ten.', (own) => ((own.days ?? 0) * rate) / 10),
      plainCheck('days2', 'Late days of the ten runs if C is 2 days shorter', days2, 'Now B decides more often.'),
      rupeeCheck('net', 'Gain or loss from the offer per job, without a sign', Math.abs(net), 'Penalty saved on average, less the price of the offer.', (own) => Math.abs((own.penalty ?? 0) - ((own.days2 ?? 0) * rate) / 10 - price)),
    ],
    answer: [
      { text: `**(a) The plan**\nExpected days of B: ${show(EB)}. Expected days of C: ${show(EC)}.\n${a} + the longer of ${show(EB)} and ${show(EC)} + ${d} = **${plan} days**` },
      { text: `**(b) Ten runs**\nJob = ${a} + the longer of B and C + ${d}`, tables: [rangesOf(B), rangesOf(C), { head: ['Run', 'B', 'C', 'Job', 'Late days', 'Held up by'], rows: now.map((x, i) => [String(i + 1), String(at(B.run, i)), String(at(C.run, i)), String(x.time), String(at(L1, i)), x.critical.length === 2 ? 'Both' : x.critical[0] === 0 ? 'B' : 'C']) }] },
      { text: `**(c) Reading the runs**\nLate: ${count} of 10 runs, or **${count * 10}%**\nLate days: **${days}**. Average penalty: ${days} × ${inr(rate)} ÷ 10 = **${inr(penalty)}**\nAverage duration: ${show(mean)} days, against ${plan} in the plan. D waits for the longer of B and C in each run. A quick B is of no use if C is slow, and the other way round. So delays count, and gains of time are often lost. In ${byB} runs B alone holds up the end, and in ${byC} runs C alone.` },
      { text: `**(d) The offer**\nWith C 2 days shorter, the same runs take ${fast.map((x) => x.time).join(', ')} days. This makes **${days2}** late ${days2 === 1 ? 'day' : 'days'}, and an average penalty of ${days2} × ${inr(rate)} ÷ 10 = ${inr(penalty2)}.`, tables: [{ head: ['Average of a job', '₹'], rows: [['Penalty now', num(penalty)], ['Penalty with the offer', num(penalty2)], ['Saved', num(penalty - penalty2)], ['Price of the offer', num(price)], [`**${good ? 'Gain' : 'Loss'} from the offer**`, `**${num(Math.abs(net))}**`]] }] },
      { text: good
        ? `**Advice:** take the offer. It saves more than it costs, by ${inr(net)} a job on average. It does not end the risk, as B can still hold up the job. The gap rests on ten runs, so some hundred should be simulated before the firm signs.`
        : `**Advice:** do not take the offer at this price. It costs ${inr(-net)} more than it saves. After the change, B holds up the job more often, so part of the time bought is lost. The firm may offer up to ${inr(penalty - penalty2)}, or look for a way to shorten both activities. Some hundred runs should confirm this first.` },
    ],
    guide: [
      step(0.5, `Expected days of B and C, and the plan of ${plan} days`),
      step(0.5, 'Random numbers shared out and looked up'),
      step(1, 'Ten durations, each with the longer of B and C'),
      step(0.5, `Share of late runs: ${count * 10}%`),
      step(1, `Average penalty of ${inr(penalty)}`),
      step(1, 'Why the average is above the plan: the longer path counts each time'),
      step(1, `Same runs with the shorter C: ${days2} late ${days2 === 1 ? 'day' : 'days'}`),
      step(0.5, `${good ? 'Gain' : 'Loss'} of ${inr(Math.abs(net))} a job from the offer`),
      step(1, 'Advice with its reason and the need for more runs'),
    ],
    watch: [
      'B and C run side by side. Never add them up.',
      'Do not work out the penalty from the average duration. Early runs earn nothing.',
      'Two days off C are not two days off the job in every run.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [B, C] = bothRuns(s);
  const text = (re: RegExp) => grab(s, re);
  const [a, d, plan] = [text(/always (\d+) days\n- B/), text(/always (\d+) days, after B/), text(/contract allows (\d+) days/)];
  const [rate, price] = [text(/penalty of ₹ ([\d,]+)/), text(/costs ₹ ([\d,]+)\./)];
  const slip = (cut: number) => B.map((b, i) => Math.max(0, a + b + d - plan, a + at(C, i) - cut + d - plan));
  const [x, y] = [slip(0), slip(2)];
  const penalty = (add(x) * rate) / 10;
  return Math.abs(a + d + Math.max(longRun(s, 0), longRun(s, 1)) - plan) < 1e-9
    && agrees(s, { late: x.filter((v) => v > 0).length * 10, days: add(x), penalty, days2: add(y), net: Math.abs(penalty - (add(y) * rate) / 10 - price) });
}
export const jobUnit = unitsFor('N09')(3, 'A job with two paths and a penalty', 'The plan from averages, ten runs, the chance of being late, the average penalty, and an offer to save time', { build: drawUntil(build, 3000), verify });
