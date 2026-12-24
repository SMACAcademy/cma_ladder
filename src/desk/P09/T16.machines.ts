/** T16.d1 and T16.d2: the best order on two machines with the cost of idle time, and on three machines. */
import { johnson, leastElapsed, runShop, twoFromThree, type ShopJob } from '@/engine/operations/sequencing';
import type { Rng } from '@/generators/rng';
import { IDLE_MEANING, NUMBER, ONE_AT_A_TIME, TIMES_FULL, byHand, drawThree, drawTwo, inOutTable, low, orderText, pickShop, pickText, shopTable } from '@/generators/T/T16.shared';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const unitOf = unitsFor('T16');
const column = (jobs: readonly ShopJob[], m: number) => jobs.reduce((a, j) => a + (j.times[m] as number), 0);
const TIE = 'Another order may reach the same total time. No order can beat it.';

// ---------------------------------------------------------------- d1: two machines

function buildTwo(rng: Rng): DeskSheet | null {
  const shop = { ...pickShop(rng), unit: 'hours' as const };
  const n = rng.int(5, 6);
  const jobs = drawTwo(rng, n, 2, 14);
  if (!jobs) return null;
  const order = johnson(jobs);
  const run = runShop(jobs, order);
  const old = runShop(jobs, jobs.map((j) => j.id));
  const [i1, i2] = run.idle as [number, number];
  const [w1, w2] = [column(jobs, 0), column(jobs, 1)];
  const [c1, c2] = [rng.step(200, 700, 50), rng.step(200, 700, 50)];
  const [one, two] = [low(shop.steps[0]), low(shop.steps[1])];
  const wait = run.rows[0]?.in[1] as number;
  const cost = i1 * c1 + i2 * c2;
  if (c1 === c2 || i1 === i2 || old.elapsed - run.elapsed < 2 || !clean(i1, i2)) return null;
  const picks = byHand(jobs).picks;
  const front = picks.filter((p) => p.machine === 0).map((p) => p.id);
  return {
    prompt: {
      text: `${shop.firm} has ${NUMBER[n]} ${shop.jobs} to finish. Each goes first to ${one} and then to ${two}. The table gives the times. An idle hour costs ${inr(c1)} on the machine for ${one} and ${inr(c2)} on the machine for ${two}.\n\n(a) Find the order with the shortest total time by Johnson’s rule. Show how each job gets its place.\n(b) Draw up a table with the hours at which each job goes in and comes out, and state the total elapsed time.\n(c) Find the idle hours of both machines and their cost.\n(d) The foreman wants an order in which the machine for ${two} never waits. Is there one? Give the reason.`,
      tables: [shopTable(shop, jobs)],
    },
    conventions: [ONE_AT_A_TIME, TIMES_FULL, IDLE_MEANING],
    checkpoints: [
      plainCheck('first', `Hour at which the last job leaves ${one}`, w1, 'The first machine works without a break.'),
      plainCheck('elapsed', 'Total elapsed time (hours)', run.elapsed, `A job starts at ${two} when it has arrived and the machine is free. Take the later hour.`),
      plainCheck('idle1', `Idle hours at ${one}`, i1, 'Total time less the hours of work on this machine.', (own) => (own.elapsed ?? 0) - w1),
      plainCheck('idle2', `Idle hours at ${two}`, i2, 'Total time less the hours of work. Do not forget the wait before the first job.', (own) => (own.elapsed ?? 0) - w2),
      rupeeCheck('cost', 'Cost of the idle hours', cost, 'Each machine’s idle hours at its own cost.', (own) => (own.idle1 ?? 0) * c1 + (own.idle2 ?? 0) * c2),
    ],
    answer: [
      { text: `**(a) Order**\nTake the smallest time that is left. If it stands under ${one}, the job goes to the front. If it stands under ${two}, the job goes to the back.\n${pickText(picks, [one, two])}\n\nOrder: **${orderText(order)}**` },
      { text: `**(b) Hours in and out**`, tables: [inOutTable(shop, jobs, run, `Order ${orderText(order)} (hours)`)] },
      { text: `The last job leaves ${one} at hour ${w1} and ${two} at hour ${run.elapsed}. The total elapsed time is **${run.elapsed} hours**. ${TIE}` },
      {
        text: '**(c) Idle time and its cost**',
        tables: [{
          head: ['Machine', 'Total time', 'Hours of work', 'Idle hours', 'Cost of an hour (₹)', 'Cost (₹)'],
          rows: [
            [shop.steps[0], num(run.elapsed), num(w1), num(i1), num(c1), num(i1 * c1)],
            [shop.steps[1], num(run.elapsed), num(w2), num(i2), num(c2), num(i2 * c2)],
            ['**Total**', '', '', '', '', `**${num(cost)}**`],
          ],
        }],
      },
      { text: `**(d) Can ${two} work without any wait?**\nNo. At the start nothing has been through ${one} yet, so the machine for ${two} must wait at least as long as the shortest time for ${one}. In the best order it waits ${wait} hours for the first job. The hours of work are the same in every order, so the order with the least total time also has the least idle time.` },
    ],
    guide: [
      step(1, `Jobs with their smallest time under ${one} at the front, the shortest first: ${front.join(', ')}`),
      step(1, `The other jobs filled in from the back, and the order ${orderText(order)}`),
      step(1, `Hours in and out at ${one}, up to hour ${w1}`),
      step(1, `Hours in and out at ${two}, each start at the later of the two hours`),
      step(1, `Total elapsed time of ${run.elapsed} hours`),
      step(0.5, `Idle hours: ${i1} at ${one}`),
      step(0.5, `Idle hours: ${i2} at ${two}, with the wait at the start`),
      step(0.5, `Cost of the idle hours: ${inr(cost)}`),
      step(0.5, `Says that ${two} must wait for the first job in every order`),
    ],
    watch: [
      'Fill the places at the back from the very end. The smallest time on the second machine goes last, the next one before it.',
      'A job cannot start on the second machine before the job ahead of it has left, even if it has arrived.',
      'Count the wait before the first job and the time after the last one as idle.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const jobs = rowsOf(s).map(({ id, x }) => ({ id, times: x }));
  const elapsed = leastElapsed(jobs).elapsed;
  const [w1, w2] = [column(jobs, 0), column(jobs, 1)];
  const [c1, c2] = [grab(s, /costs ₹ ([\d,]+) on/), grab(s, /costs ₹ [\d,]+ on .*? and ₹ ([\d,]+) on/)];
  return agrees(s, { first: w1, elapsed, idle1: elapsed - w1, idle2: elapsed - w2, cost: (elapsed - w1) * c1 + (elapsed - w2) * c2 });
}

export const twoUnit = unitOf(1, 'Best order on two machines', 'Order by Johnson’s rule, a table of hours in and out, and the idle hours with their cost', { build: buildTwo, verify: verifyTwo });

// ---------------------------------------------------------------- d2: three machines

function buildThree(rng: Rng): DeskSheet | null {
  const shop = pickShop(rng);
  const jobs = drawThree(rng, 5);
  if (!jobs) return null;
  const sums = twoFromThree(jobs);
  const order = johnson(sums);
  const run = runShop(jobs, order);
  const work = [0, 1, 2].map((m) => column(jobs, m)) as [number, number, number];
  const col = (m: number) => jobs.map((j) => j.times[m] as number);
  const [a, b, c] = [Math.min(...col(0)), Math.max(...col(1)), Math.min(...col(2))];
  const names = shop.steps.map(low) as [string, string, string];
  const wrong = runShop(sums, order).elapsed;
  const met = a >= b ? `the shortest time at ${names[0]} (${a}) is at least the longest at ${names[1]} (${b})` : `the shortest time at ${names[2]} (${c}) is at least the longest at ${names[1]} (${b})`;
  if (!clean(...run.idle)) return null;
  return {
    prompt: {
      text: `${shop.firm} has five ${shop.jobs} to finish. Each goes through ${names[0]}, ${names[1]} and ${names[2]}, in this order. The table gives the times.\n\n(a) Show that the jobs can be put in order as if there were only two machines, and find the times on these two.\n(b) Find the order with the shortest total time.\n(c) Draw up a table with the times at which each job goes in and comes out, and state the total elapsed time.\n(d) Find the idle time of each of the three machines.`,
      tables: [shopTable(shop, jobs)],
    },
    conventions: [ONE_AT_A_TIME, TIMES_FULL, IDLE_MEANING],
    checkpoints: [
      plainCheck('elapsed', `Total elapsed time (${shop.unit})`, run.elapsed, 'Use the real times of the three machines, not the sums.'),
      plainCheck('idle1', `Idle time at ${names[0]} (${shop.unit})`, run.idle[0] as number, 'Total time less the time of work on this machine.', (own) => (own.elapsed ?? 0) - work[0]),
      plainCheck('idle2', `Idle time at ${names[1]} (${shop.unit})`, run.idle[1] as number, 'Total time less the time of work on this machine.', (own) => (own.elapsed ?? 0) - work[1]),
      plainCheck('idle3', `Idle time at ${names[2]} (${shop.unit})`, run.idle[2] as number, 'Total time less the time of work on this machine.', (own) => (own.elapsed ?? 0) - work[2]),
    ],
    answer: [
      {
        text: `**(a) Two machines out of three**\nThis is allowed, as ${met}. One such condition is enough. The first made-up machine takes ${names[0]} + ${names[1]}, the second takes ${names[1]} + ${names[2]}.`,
        tables: [{ caption: `Made-up times (${shop.unit})`, head: ['Job', `${shop.steps[0]} + ${names[1]}`, `${shop.steps[1]} + ${names[2]}`], rows: jobs.map((j, i) => [j.id, `${j.times[0]} + ${j.times[1]} = ${sums[i]?.times[0]}`, `${j.times[1]} + ${j.times[2]} = ${sums[i]?.times[1]}`]) }],
      },
      { text: `**(b) Order**\n${pickText(byHand(sums).picks, ['the first sum', 'the second sum'])}\n\nOrder: **${orderText(order)}**` },
      { text: '**(c) Times in and out, with the real times**', tables: [inOutTable(shop, jobs, run, `Order ${orderText(order)} (${shop.unit})`)] },
      { text: `The last job leaves ${names[2]} at ${run.elapsed}. The total elapsed time is **${run.elapsed} ${shop.unit}**. ${TIE}` },
      {
        text: '**(d) Idle time**',
        tables: [{ head: ['Machine', 'Total time', 'Time of work', 'Idle time'], rows: shop.steps.map((x, m) => [x, num(run.elapsed), num(work[m] as number), num(run.idle[m] as number)]) }],
      },
    ],
    guide: [
      step(1, `Condition: ${met}`),
      step(1, 'Both sums for all five jobs'),
      step(1, `Order ${orderText(order)}`),
      step(1, `Times in and out at ${names[0]} and ${names[1]}`),
      step(1, `Times in and out at ${names[2]}, each start at the later of arrival and free machine`),
      step(1, `Total elapsed time of ${run.elapsed} ${shop.unit}`),
      step(1, `Idle time of ${run.idle.join(', ')} ${shop.unit} on the three machines`),
    ],
    watch: [
      `The sums serve only to find the order. With them the total would come to ${wrong}, since they count ${names[1]} twice.`,
      'Compare the shortest time on the first or third machine with the longest on the second. Say in your answer that you have checked it.',
      'Take the idle time of the second and third machine from the real total time, with the wait at the start.',
    ],
  };
}

function verifyThree(s: DeskSheet): boolean {
  const jobs = rowsOf(s).map(({ id, x }) => ({ id, times: x }));
  const elapsed = leastElapsed(jobs).elapsed;
  const idle = (m: number) => elapsed - column(jobs, m);
  return agrees(s, { elapsed, idle1: idle(0), idle2: idle(1), idle3: idle(2) });
}

export const threeUnit = unitOf(2, 'Best order on three machines', 'The condition, the two sums, the order, a table of times in and out, and the idle time', { build: buildThree, verify: verifyThree });
