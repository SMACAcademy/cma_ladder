/** V10.d2: a whole question. Build now, in a year or in two years, while the outlay rises: a tree with a choice at each point. */
import type { Rng } from '@/generators/rng';
import { neutralChance, stepBack } from '@/engine/investment/realOptions';
import { MOVES, pickPlant } from '@/generators/V/V10.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, grab, near, patient, percentCheck, plain } from './V10.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const SOFT = [
  { fact: 'It is known that a rival is looking at the same region.', say: 'The rival may come first. Then the later worths would be lower than shown, and waiting is worth less than the sum says.' },
  { fact: 'The state may change its rules for the industry within the year.', say: 'New rules may widen the distance between good and bad cases. This speaks for waiting, since the firm need not build in the bad ones.' },
  { fact: 'The firm’s engineers have no other work at present.', say: 'If the firm waits, the engineers must still be paid. This cost of waiting is not in the figures and has to be added.' },
  { fact: 'The builder’s prices for later years are estimates and not yet a contract.', say: 'The firm should ask the builder to fix the later prices in writing. The worth of waiting hangs on them.' },
] as const;

interface Facts { v: number; up: number; down: number; ratePct: number; outlays: readonly [number, number, number] }
function roll(x: Facts) {
  const m = { up: x.up, down: x.down, ratePct: x.ratePct };
  const [I0, I1, I2] = x.outlays;
  const ends = [x.v * x.up * x.up, x.v * x.up * x.down, x.v * x.down * x.down].map(near);
  const mids = [x.v * x.up, x.v * x.down].map(near);
  const late = ends.map((e) => Math.max(0, e - I2));
  const wait = [near(stepBack(at(late, 0), at(late, 1), m)), near(stepBack(at(late, 1), at(late, 2), m))];
  const build = mids.map((e) => e - I1);
  const best = wait.map((w, i) => Math.max(w, at(build, i), 0));
  return { ends, mids, late, wait, build, best, now: x.v - I0, plan: near(stepBack(at(best, 0), at(best, 1), m)) };
}

function build(rng: Rng): DeskSheet | null {
  const s = pickPlant(rng);
  const soft = rng.pick(SOFT);
  const m = rng.pick(MOVES);
  const q = neutralChance(m);
  const v = rng.step(80, 200, 10) * LAKH;
  const I0 = v - rng.int(3, 25) * LAKH;
  const I1 = I0 + rng.int(1, 14) * LAKH;
  const I2 = I1 + rng.int(1, 26) * LAKH;
  const w = roll({ v, ...m, outlays: [I0, I1, I2] });
  const waits = w.plan > w.now;
  const early = at(w.build, 0) > at(w.wait, 0);
  if (waits !== rng.pick([true, false]) || early !== rng.pick([true, true, false])) return null;
  if (!Number.isInteger(Math.round(q * 1e6) / 1e4) || at(w.late, 1) < 2 * LAKH || at(w.late, 2) > 0 || at(w.build, 1) > at(w.wait, 1) - LAKH || w.now < LAKH) return null;
  if (Math.abs(w.plan - w.now) < LAKH || Math.abs(at(w.build, 0) - at(w.wait, 0)) < LAKH || !clean(...w.best, w.plan, w.now, ...w.mids, ...w.ends)) return null;
  const pct = plain(q * 100);
  const g = plain(1 + m.ratePct / 100);
  const back = (a: number, b: number) => `(${pct}% × ${inr(a)} + ${plain(100 - q * 100)}% × ${b === 0 ? 'nil' : inr(b)}) ÷ ${g}`;
  const gap = Math.abs(w.plan - w.now);
  const minus = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  return {
    prompt: {
      text: `${s.firm} has won a tender for ${s.plan}. It may build now, at the end of year 1 or at the end of year 2. After that its permit lapses. A plant built at any of these dates has the same life.\n\nThe cash flows of a plant built now are worth ${inr(v)}. In each year this worth will either rise to ${plain(m.up)} times or fall to ${plain(m.down)} times what it was. The builder asks ${inr(I0)} now, ${inr(I1)} at the end of year 1 and ${inr(I2)} at the end of year 2. The risk-free rate is ${m.ratePct}% a year. ${soft.fact}\n\n(a) What is it worth to build now?\n(b) Draw up the worth of the plant at each later point, and find the risk-neutral chance of a rise.\n(c) What should the firm do at each point if it has waited, and what is the plan worth there?\n(d) What is the plan worth today if the firm waits?\n(e) Another firm has the same tender, but must build now or never. How much more is the freedom to choose the time worth, compared with that?\n(f) Advise the firm for today and for the end of year 1.`,
    },
    conventions: ['Use risk-neutral chances with the risk-free rate, compounded yearly. No receipts are lost by waiting: the worth at each date is that of a plant built then.', 'Round to whole rupees at each step.'],
    checkpoints: [
      amount('now', 'Worth of building now', w.now, 'Worth of the cash flows today less the outlay of today.'),
      percentCheck('chance', 'Risk-neutral chance of a rise', Number(pct), 'Growth at the risk-free rate less the lower multiplier, divided by the distance between both.'),
      amount('high', 'Worth of the plan at the end of year 1 after a rise', at(w.best, 0), 'Compare building at that time with waiting another year. Take the higher one.', early ? undefined : (own) => near((((own.chance ?? 0) / 100) * at(w.late, 0) + (1 - (own.chance ?? 0) / 100) * at(w.late, 1)) / (1 + m.ratePct / 100))),
      amount('low', 'Worth of the plan at the end of year 1 after a fall', at(w.best, 1), 'Building at that time brings less than waiting. One of the two later points still pays.', (own) => near((((own.chance ?? 0) / 100) * at(w.late, 1)) / (1 + m.ratePct / 100))),
      amount('wait', 'Worth today of the plan that waits', w.plan, 'Weigh the two points of year 1 and bring them back one year.', (own) => near((((own.chance ?? 0) / 100) * (own.high ?? 0) + (1 - (own.chance ?? 0) / 100) * (own.low ?? 0)) / (1 + m.ratePct / 100))),
      amount('gap', 'Difference between waiting and building now', gap, 'Compare the two. Do not add them, since the plant is built once.', (own) => Math.abs((own.wait ?? 0) - (own.now ?? 0))),
    ],
    answer: [
      { text: `**(a) Build now**\n${inr(v)} − ${inr(I0)} = **${inr(w.now)}**.` },
      {
        text: `**(b) Worth of the plant, and the chance**\nRisk-neutral chance of a rise: (${g} − ${plain(m.down)}) ÷ (${plain(m.up)} − ${plain(m.down)}) = **${pct}%**. A fall has ${plain(100 - q * 100)}%.`,
        tables: [{ caption: 'Gain from building at the end of year 2 (₹)', head: ['Path', 'Worth of the plant', 'Outlay', 'Gain'], rows: [
          ['Two rises', num(at(w.ends, 0)), num(I2), num(at(w.late, 0))],
          ['One rise, one fall', num(at(w.ends, 1)), num(I2), num(at(w.late, 1))],
          ['Two falls', num(at(w.ends, 2)), num(I2), 'Nil: do not build'],
        ] }],
      },
      {
        text: '**(c) End of year 1**',
        tables: [{ head: ['Item', 'After a rise (₹)', 'After a fall (₹)'], rows: [
          ['Worth of the plant', num(at(w.mids, 0)), num(at(w.mids, 1))],
          ['Less outlay', num(I1), num(I1)],
          ['Build then', minus(at(w.build, 0)), minus(at(w.build, 1))],
          ['Wait another year', num(at(w.wait, 0)), num(at(w.wait, 1))],
          ['**Better way**', `**${early ? 'Build' : 'Wait'}: ${num(at(w.best, 0))}**`, `**Wait: ${num(at(w.best, 1))}**`],
        ] }],
      },
      { text: `Waiting after a rise: ${back(at(w.late, 0), at(w.late, 1))} = ${inr(at(w.wait, 0))}.\nWaiting after a fall: ${back(at(w.late, 1), 0)} = ${inr(at(w.wait, 1))}.` },
      { text: `**(d) The plan that waits, today**\n${back(at(w.best, 0), at(w.best, 1))} = **${inr(w.plan)}**.` },
      { text: `**(e) Worth of the freedom to choose the time**\nThe other firm would build now and have ${inr(w.now)}. ${waits ? `With the freedom, the plan is worth ${inr(w.plan)}. The freedom adds **${inr(gap)}**. It is not right to add ${inr(w.plan)} and ${inr(w.now)}, since the plant is built only once.` : `The firm with the freedom does best by building now as well, since waiting is worth ${inr(gap)} less. So the freedom adds **nothing** today.`}` },
      { text: `**(f) Advice**\n**${waits ? 'Wait.' : 'Build now.'}** ${waits ? `Building now has a positive NPV of ${inr(w.now)}, but it uses up a right worth ${inr(w.plan)}. At the end of year 1: after a rise, ${early ? 'build at once, since the outlay rises further and another year of waiting brings less' : 'keep waiting, since the right is still worth more than building'}; after a fall, wait and build only if the worth recovers.` : `This is worth ${inr(w.now)}, and waiting ${inr(w.plan)}. The rising outlay costs more than the firm would save by avoiding the bad cases. If the firm cannot start now for some reason, it should ${early ? 'build at the end of year 1 after a rise' : 'wait until year 2 even after a rise'}, and wait after a fall.`}\n${soft.say}` },
    ],
    guide: [
      step(0.5, `Building now worth ${inr(w.now)}`),
      step(1, 'Three worths at the end of year 2, with the gain from building at each'),
      step(0.5, `Risk-neutral chance of ${pct}%`),
      step(1, `After a rise: building and waiting compared, ${inr(at(w.best, 0))} taken`),
      step(1, `After a fall: ${inr(at(w.best, 1))} from waiting`),
      step(1, `Plan that waits worth ${inr(w.plan)} today`),
      step(0.5, waits ? `Freedom to choose adds ${inr(gap)}, the difference and not the sum` : 'Freedom to choose adds nothing here, since building now is best'),
      step(1, waits ? 'Clear advice to wait, with what to do at the end of year 1' : 'Clear advice to build now, with the reason'),
      step(0.5, 'The fact outside the figures weighed'),
    ],
    watch: [
      'At each point there are two ways, building and waiting. Write both down before you choose.',
      'After two falls the firm does not build. The gain is nil, not a loss.',
      'A positive NPV today is not yet a reason to build. It must beat the plan that waits.',
      'Use the outlay of the date at which the plant would be built.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const v = g(/built now are worth ₹ ([\d,]+)/);
  const [up, down, rate] = [g(/rise to ([\d.]+\d) times/), g(/fall to ([\d.]+\d) times/), g(/rate is (\d+)%/)];
  const out = [g(/builder asks ₹ ([\d,]+) now/), g(/now, ₹ ([\d,]+) at the end of year 1/), g(/year 1 and ₹ ([\d,]+) at the end/)] as [number, number, number];
  const p = (1 + rate / 100 - down) / (up - down);
  // Every plan of dates in turn: build after a rise at 1 or 2, after a fall at 1 or 2.
  const R = 1 + rate / 100;
  const two = (x: number) => Math.max(0, x - out[2]);
  const after = (x: number, build1: boolean) => (build1 ? x - out[1] : (p * two(x * up) + (1 - p) * two(x * down)) / R);
  const plans = [true, false].flatMap((a) => [true, false].map((b) => (p * after(v * up, a) + (1 - p) * after(v * down, b)) / R));
  const w = roll({ v, up, down, ratePct: rate, outlays: out });
  const waits = w.plan > v - out[0];
  return Math.abs(Math.max(...plans) - w.plan) < 3 && (s.answer[6]?.text ?? '').includes(waits ? '**Wait.**' : '**Build now.**') &&
    agrees(s, { now: v - out[0], chance: Math.round(p * 1e6) / 1e4, high: at(w.best, 0), low: at(w.best, 1), wait: w.plan, gap: Math.abs(w.plan - v + out[0]) });
}

export const licenceUnit = wholeQuestion(unitsFor('V10')(2, 'Build now, next year or the year after?', 'A tree over two years with rising outlays, the best way at each point, the worth of choosing the time, and advice', { build: patient(build, 1500), verify }));
