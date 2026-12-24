/** K04.d1, a whole question: a process measured, faster computers on the old way or a new way, the gain in cash and not in free hours, and a reply to a head who adds up hours. */
import { passes } from '@/engine/strategic/flow';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

const PROCESSES = [
  {
    case: 'order', many: 'orders', trade: 'sells spare parts for tractors', steps: ['Enter the order', 'Check the stock', 'Check the credit', 'Fix the price', 'Write the delivery note', 'Second signature'],
    merged: 'one clerk checks stock, credit and price on one screen', useless: 'the second signature, which has never been refused', buyers: 'farmers', why: 'A tractor that stands still in the harvest cannot wait.',
  },
  {
    case: 'repair', many: 'repairs', trade: 'repairs lifts', steps: ['Take the call', 'Look up the contract', 'Look for the part', 'Look for a free fitter', 'Plan the tour', 'Typed copy for the file'],
    merged: 'one clerk finds contract, part and fitter on one screen', useless: 'the typed copy, which nobody has ever asked for', buyers: 'owners of houses', why: 'Nobody wants to walk up eight floors for days.',
  },
  {
    case: 'claim', many: 'claims', trade: 'insures shops against fire and theft', steps: ['Enter the claim', 'Check the policy', 'Look at old claims', 'Fix the sum', 'Order the payment', 'Stamp of the archive'],
    merged: 'one clerk checks policy, old claims and sum on one screen', useless: 'the stamp of the archive, which has no use since the files are on the computer', buyers: 'shopkeepers', why: 'A shop that has burnt out needs its money soon.',
  },
] as const;
const HOURS = 1800;

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(PROCESSES);
  // Plan B is ahead in some cases. In the others its system costs more than the few posts and the new work bring.
  const newWay = rng.pick([true, false, false, false]);
  const units = rng.step(18_000, 60_000, 3000);
  const work = [rng.step(4, 10, 1), rng.step(4, 10, 1), rng.step(6, 14, 1), rng.step(4, 12, 1), rng.step(4, 10, 1), rng.step(2, 5, 1)];
  const wait = [rng.int(1, 4), rng.int(5, 14), rng.int(8, 20), rng.int(5, 14), rng.int(3, 8), rng.int(8, 20)];
  const m0 = work.reduce((a, b) => a + b, 0);
  const w0 = wait.reduce((a, b) => a + b, 0);
  const [r0, r1] = rng.pick([[20, 4], [25, 4], [20, 5], [25, 10], [20, 10]] as const);
  const rate = rng.pick([200, 240, 250, 300, 320]);
  const pay = HOURS * rate;
  const faster = rng.pick([10, 20, 25]);
  const mA = (m0 * (100 - faster)) / 100;
  const costA = rng.step(1, 5, 1) * 1_00_000;
  // The new way: steps 2, 3 and 4 become one, step 6 falls away.
  const joined = Math.round((work[1]! + work[2]! + work[3]!) * rng.pick([0.4, 0.5, 0.6]));
  const joinedWait = rng.int(2, 6);
  const mB = work[0]! + joined + work[4]!;
  const wB = wait[0]! + joinedWait + wait[4]!;
  const years = rng.pick([4, 5]);
  const once = years * (newWay ? rng.int(1, 6) : rng.int(4, 9)) * 1_00_000;
  const care = (newWay ? rng.int(1, 5) : rng.int(4, 9)) * 1_00_000;
  const hours = (m: number, r: number) => Math.round(((units * m) / 60) * passes(r) * 1000) / 1000;
  const [h0, hA, hB] = [hours(m0, r0), hours(mA, r0), hours(mB, r1)];
  const [freeA, freeB] = [Math.floor((h0 - hA) / HOURS + 1e-9), Math.floor((h0 - hB) / HOURS + 1e-9)];
  const posts = rng.int(3, 8);
  const [putA, putB] = [Math.min(posts, freeA), Math.min(posts, freeB)];
  const [more, c] = newWay ? [rng.step(300, 1500, 100), rng.step(200, 900, 100)] : [rng.step(300, 800, 100), rng.step(200, 500, 100)];
  const gainA = putA * pay - costA;
  const system = once / years + care;
  const gainB = putB * pay + more * c - system;
  if (!clean(h0, hA, hB, mA, h0 * rate) || !Number.isInteger(h0) || !Number.isInteger(hA) || !Number.isInteger(hB) || !Number.isInteger(mA)) return null;
  if (freeA < 1 || freeB < posts + 2 || freeB < freeA + 2 || gainA < 50_000 || w0 < 3 * wB) return null;
  const paper = freeB * pay;
  const idle = freeB - putB;
  if (newWay ? gainB < gainA + 2_00_000 : gainB < 50_000 || gainA < gainB + 1_00_000 || freeA > posts) return null;
  const further = Math.ceil((gainA - gainB) / pay);
  if (!newWay && (further >= idle || (gainA - gainB) % pay === 0)) return null;
  const safe = (gainB - gainA) / c;
  const without = gainB - more * c;
  const time = (w: number) => `${num(w)} hours`;
  const steps = p.steps;

  return {
    prompt: {
      text: `${pickFirm(rng)} ${p.trade}. It handles ${num(units)} ${p.many} a year. The table shows the six steps, which follow one another. Waiting is the time before a step begins.\n\nOf all ${p.many} worked on, ${r0}% come back with a mistake and go through all steps again, and of these, too, ${r0}%, and so on. An hour of work costs ${inr(rate)}. A clerk works ${num(HOURS)} hours a year on ${p.many}.\n\nTwo plans are on the table:\n- **Plan A: faster computers.** All steps stay. The minutes of work fall by ${faster}%. Waiting and mistakes stay as they are. The computers cost ${inr(costA)} a year.\n- **Plan B: a new way.** Steps 2, 3 and 4 become one: ${p.merged}. This takes ${joined} minutes of work after ${joinedWait} hours of waiting. Step 6 is dropped: ${p.useless}. As data are entered only once, just ${r1}% come back each time. The system costs ${inr(once)} once, serves for ${years} years, and needs ${inr(care)} a year for its care. The sales head expects ${num(more)} more ${p.many} a year from ${p.buyers} who find the firm too slow today, with a contribution of ${inr(c)} each. Clerks who become free have the time to handle them, so no further pay arises.\n\nThe clerks are permanent. In other departments, ${posts} posts will be free this year, and the firm would have to hire people for them at the same pay. Apart from this there is no other work, and nobody else leaves.\n\nThe head says: “Plan B sets free ${freeB} people. So we save ${inr(paper)} a year.”\n\n(a) How long does one ${p.case} take from start to end today, if it does not come back? How many hours of work does the firm need in a year, and what do they cost?\n(b) Find the time of one ${p.case}, the yearly hours of work and the number of people who become free under each plan.\n(c) What does each plan bring in cash in a year? Spread the price of the system evenly.\n(d) Which plan do you recommend? Correct the head, say which principles of re-engineering plan B follows, and name two dangers of plan B and what to do about them.`,
      tables: [{
        caption: `The way of one ${p.case} today`,
        head: ['Step', 'What is done', 'Waiting (hours)', 'Work (minutes)'],
        rows: steps.map((x, i) => [String(i + 1), x, num(wait[i]!), num(work[i]!)]),
      }],
    },
    conventions: ['Only whole people can take another post. Round the number of free people down.', 'Interest is left out. A clerk who is not placed goes on being paid.', 'The firm carries out one of the two plans, as it is described.'],
    checkpoints: [
      amount('hours', 'Hours of work in a year today', h0, 'Minutes of one round × the rounds that are needed. Think of the share that comes back.'),
      amount('cost', 'Cost of this work today', h0 * rate, 'Hours × the cost of an hour.', (o) => (o.hours ?? 0) * rate),
      amount('hoursB', 'Hours of work in a year under plan B', hB, 'Fewer minutes, and fewer rounds.'),
      amount('free', 'Hours of work that plan B sets free in a year', h0 - hB, 'Today, less plan B. Only then turn hours into whole people.', (o) => (o.hours ?? 0) - (o.hoursB ?? 0)),
      amount('cashA', 'Plan A: gain in cash a year', gainA, 'Count only the people who find a post.'),
      amount('cashB', 'Plan B: gain in cash a year', gainB, 'Posts filled, plus the new contribution, less the system.'),
    ],
    answer: [
      {
        text: [
          '**(a) Today**',
          `Waiting: ${wait.join(' + ')} = ${num(w0)} hours. Work: ${work.join(' + ')} = ${num(m0)} minutes. So one ${p.case} takes ${time(w0)} and ${m0} minutes, and somebody works on it for ${m0} minutes only.`,
          `If ${r0}% come back each time, each ${p.case} needs 1 ÷ ${(100 - r0) / 100} rounds on the average. ${num(units)} × ${m0} ÷ 60 ÷ ${(100 - r0) / 100} = **${num(h0)} hours**. × ${inr(rate)} = **${inr(h0 * rate)}**.`,
        ].join('\n'),
      },
      {
        text: '**(b) The two plans**',
        tables: [{
          caption: 'Time, work and people',
          head: ['', 'Today', 'Plan A', 'Plan B'],
          rows: [
            ['Waiting, one round (hours)', num(w0), num(w0), `${wait[0]} + ${joinedWait} + ${wait[4]} = ${wB}`],
            ['Work, one round (minutes)', num(m0), num(mA), `${work[0]} + ${joined} + ${work[4]} = ${mB}`],
            ['Rounds', `1 ÷ ${(100 - r0) / 100}`, `1 ÷ ${(100 - r0) / 100}`, `1 ÷ ${(100 - r1) / 100}`],
            ['Hours of work a year', num(h0), num(hA), num(hB)],
            ['Hours free', 'Nil', num(h0 - hA), num(h0 - hB)],
            ['**People free**', 'Nil', num(freeA), num(freeB)],
          ],
        }],
      },
      {
        text: [
          '**(c) In cash**',
          `A clerk costs ${num(HOURS)} × ${inr(rate)} = ${inr(pay)} a year. This is saved only for those who fill one of the ${posts} posts.`,
          `**Plan A:** ${putA} × ${inr(pay)} − ${inr(costA)} = **${inr(gainA)}**.`,
          `**Plan B:** ${putB} × ${inr(pay)} = ${inr(putB * pay)}. New ${p.many}: ${num(more)} × ${inr(c)} = ${inr(more * c)}. System: ${inr(once)} ÷ ${years} + ${inr(care)} = ${inr(system)}. ${inr(putB * pay)} + ${inr(more * c)} − ${inr(system)} = **${inr(gainB)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Recommendation**',
          ...(newWay ? [`**Plan B.** It brings ${inr(gainB - gainA)} a year more than plan A, and only plan B makes the firm faster: ${wB} hours of waiting in place of ${w0}. ${p.why} Plan A makes ${m0} minutes of work faster and leaves ${w0} hours of waiting untouched.`,
          without > gainA
            ? `Even without a single new ${p.case}, plan B would bring ${inr(without)} and stay ahead. So the choice does not hang on the estimate of the sales head.`
            : `Without the new ${p.many}, plan B would bring ${without < 0 ? `a loss of ${inr(-without)}` : `only ${inr(without)}`}. It needs about ${num(more - Math.floor(safe))} of the ${num(more)} to be as good as plan A. The firm should ask some ${p.buyers} before it signs.`] : [
            `**Plan A, on these figures.** It brings ${inr(gainA - gainB)} a year more than plan B. The system of plan B costs ${inr(system)} a year, and only ${putB} of ${freeB} free people stop costing money.`,
            `But plan B is the better way of working: ${wB} hours of waiting in place of ${w0}. ${p.why} Plan A leaves all this waiting untouched. **What would turn the choice:** each further clerk who finds a post is worth ${inr(pay)} a year. With ${further} more ${further === 1 ? 'post' : 'posts'}, plan B would be ahead. The firm should look for such posts before it decides, and keep plan B ready.`,
          ]),
          `**To the head:** ${freeB} people are free, but only ${putB} find a post. The other ${idle} are still paid. So the wages saved are ${inr(putB * pay)}, and not ${inr(paper)}. The rest comes when these ${idle} find work that the firm needs.`,
          '**Principles that plan B follows:** it is organised around the result and not around single checks, one clerk does the work and decides, data are entered once, and a step that serves nobody is dropped.',
          '**Dangers:**',
          '- Clerks fear for their jobs and keep back what they know. Tell them early that nobody loses a job through the change, and who gets which post.',
          `- One clerk now does what three did, and mistakes would cost money. Train first, run the new way beside the old one for some weeks, and count the ${p.many} that come back.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Today: ${num(w0)} hours of waiting, and ${num(h0)} hours of work with all rounds`),
      step(0.5, `Cost of the work today: ${inr(h0 * rate)}`),
      step(0.5, `Plan A: ${num(hA)} hours, with ${freeA} free`),
      step(1, `Plan B: ${num(hB)} hours, with ${freeB} free and ${wB} hours of waiting`),
      step(0.5, `Cash of plan A: ${inr(gainA)}`),
      step(1, `Cash of plan B: ${inr(gainB)}, with the system and the new contribution`),
      step(1, newWay ? 'Plan B recommended, and the estimate of new work looked at' : `Plan A recommended on these figures, and what would turn the choice: ${further} more ${further === 1 ? 'post' : 'posts'}`),
      step(0.5, `The head corrected: ${idle} people are still paid`),
      step(0.5, 'Principles of re-engineering found in plan B'),
      step(0.5, 'Two dangers, each with a remedy'),
    ],
    watch: [
      'A share that comes back each time means more rounds than 1 + the share.',
      'Free people are no saving as long as they are paid.',
      'Do not judge by minutes of work alone. The buyer feels the hours of waiting.',
      'The price of the system is paid once. Charge each year with its part.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const col = (c: number) => [0, 1, 2, 3, 4, 5].map((r) => at(s, 0, r, c));
  const [wait, work] = [col(2), col(3)];
  const units = g(/handles ([\d,]+) /);
  const [r0, r1] = [g(/worked on, (\d+)% come/) / 100, g(/just (\d+)% come/) / 100];
  const rate = g(/hour of work costs ₹ ([\d,]+)/);
  const m0 = work.reduce((a, b) => a + b, 0);
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const h0 = r((units * m0) / 60 / (1 - r0));
  const hA = r(h0 * (1 - g(/fall by (\d+)%/) / 100));
  const hB = r((units * (work[0]! + g(/This takes (\d+) minutes/) + work[4]!)) / 60 / (1 - r1));
  const posts = g(/departments, (\d+) posts/);
  const [fA, fB] = [Math.floor((h0 - hA) / HOURS + 1e-9), Math.floor((h0 - hB) / HOURS + 1e-9)];
  const cashA = Math.min(posts, fA) * HOURS * rate - g(/computers cost ₹ ([\d,]+) a year/);
  const cashB = Math.min(posts, fB) * HOURS * rate + g(/expects ([\d,]+) more/) * g(/contribution of ₹ ([\d,]+) each/) - g(/system costs ₹ ([\d,]+) once/) / g(/serves for (\d) years/) - g(/needs ₹ ([\d,]+) a year/);
  const waitB = wait[0]! + g(/work after (\d+) hours/) + wait[4]!;
  const text = s.answer.map((a) => a.text).join('\n');
  if (g(/sets free (\d+) people/) !== fB || g(/we save ₹ ([\d,]+) a year/) !== fB * HOURS * rate || !(cashB > 0 && cashA > 0) || text.includes('**Plan B.** It brings') !== cashB > cashA || text.includes('**Plan A, on these figures.**') !== cashA > cashB || !text.includes(`${waitB} hours of waiting in place of`)) return false;
  return agrees(s, { hours: h0, cost: h0 * rate, hoursB: hB, free: r(h0 - hB), cashA, cashB });
}
export const processUnit = unitsFor('K04')(1, 'Faster computers, or a new way?', 'A process measured in waiting, work and rounds, two plans turned into free people and then into cash, and a reply to a head who counts free people as money', { build: patient(build, 1500), verify });
