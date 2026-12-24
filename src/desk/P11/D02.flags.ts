/** D02.d2: one month of payments under two rules, strict and loose: flags, false alarms and the net gain of each. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, rupeeCheck, statement } from './finance.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const BANKS = ['Kaveri Bank', 'Nilgiri Bank', 'Satluj Bank', 'Chambal Bank', 'Pamba Bank'] as const;

function build(rng: Rng): DeskSheet | null {
  const bank = rng.pick(BANKS);
  const all = rng.pick([20_000, 40_000, 50_000, 60_000, 80_000]);
  const bad = rng.step(200, 600, 100);
  const [catchA, catchB] = [rng.pick([90, 95]), rng.pick([70, 75, 80])];
  const [wrongA, wrongB] = [rng.pick([4, 5, 6]), rng.pick([1, 2])];
  const saved = rng.step(8000, 20_000, 1000);
  const check = rng.step(300, 600, 50);
  const good = all - bad;
  const calc = (c: number, w: number) => {
    const [hit, alarm] = [(bad * c) / 100, (good * w) / 100];
    return { hit, alarm, flags: hit + alarm, saved: hit * saved, cost: (hit + alarm) * check, gain: hit * saved - (hit + alarm) * check, share: (100 * hit) / (hit + alarm) };
  };
  const [a, b] = [calc(catchA, wrongA), calc(catchB, wrongB)];
  if (!clean(a.hit, a.alarm, b.hit, b.alarm, a.gain, b.gain) || Math.abs(a.gain - b.gain) < 50_000) return null;
  const [best, other] = a.gain > b.gain ? (['A', 'B'] as const) : (['B', 'A'] as const);
  const one = (x: number) => `${toDecimals(x, 1)}%`;
  const why = best === 'A'
    ? 'Rule A costs more in checks, but the additional frauds that it finds are worth more than that.'
    : 'Rule A finds more frauds, but the checks on its many false alarms cost more than those frauds are worth.';
  return {
    prompt: {
      text: `${bank} handled ${num(all)} card payments last month, and ${num(bad)} of them were fraudulent. It is testing two rules for its warning program on these payments. Every payment that is flagged has to be looked into, at a cost of ${inr(check)}. Each fraud found in this way saves the bank ${inr(saved)}.\n\n(a) For each rule, find the frauds flagged, the false alarms and all flags.\n(b) What percentage of the flags under each rule are really frauds?\n(c) Find the net gain from each rule, and say which one is better in money.\n(d) Name one thing that these figures leave out, and say what a sceptical reader should conclude from a flag.`,
      tables: [{ head: ['Rule', 'Frauds flagged', 'Honest payments flagged'], rows: [['Rule A, strict', `${catchA}%`, `${wrongA}%`], ['Rule B, loose', `${catchB}%`, `${wrongB}%`]] }],
    },
    conventions: ['The first percentage is taken on the fraudulent payments, the second on the honest ones.', 'Net gain is the amount saved less the cost of looking into all flags. Give the percentages in (b) to one decimal place.'],
    checkpoints: [
      plainCheck('alarmA', 'False alarms under Rule A', a.alarm, 'A percentage of the honest payments, not of all payments.'),
      plainCheck('flagsA', 'All payments flagged under Rule A', a.flags, 'Frauds flagged and false alarms together.', (x) => a.hit + (x.alarmA ?? 0)),
      plainCheck('alarmB', 'False alarms under Rule B', b.alarm, 'A percentage of the honest payments, not of all payments.'),
      rupeeCheck('gainA', 'Net gain from Rule A', a.gain, 'Every flag costs money, and only the frauds save any.', (x) => a.saved - (x.flagsA ?? 0) * check),
      rupeeCheck('gainB', 'Net gain from Rule B', b.gain, 'Every flag costs money, and only the frauds save any.', (x) => b.saved - (b.hit + (x.alarmB ?? 0)) * check),
    ],
    answer: [
      {
        text: `**(a) and (b) What the two rules flag**\nHonest payments: ${num(all)} − ${num(bad)} = ${num(good)}.`,
        tables: [{ caption: 'Payments flagged', head: ['', 'Rule A', 'Rule B'], rows: [
          [`Frauds flagged, ${catchA}% and ${catchB}% of ${num(bad)}`, num(a.hit), num(b.hit)],
          [`False alarms, ${wrongA}% and ${wrongB}% of ${num(good)}`, num(a.alarm), num(b.alarm)],
          ['**All flags**', `**${num(a.flags)}**`, `**${num(b.flags)}**`],
          ['Share of flags that are frauds', one(a.share), one(b.share)],
          ['Frauds missed', num(bad - a.hit), num(bad - b.hit)],
        ] }],
      },
      {
        text: '**(c) Net gain**',
        tables: [statement('Gain from each rule (₹)', ['Rule A', 'Rule B'], [
          [`Saved: frauds flagged × ${num(saved)}`, a.saved, b.saved], [`Less: all flags × ${num(check)}`, a.cost, b.cost], ['**Net gain**', a.gain, b.gain],
        ])],
      },
      { text: `Rule ${best} is better by ${inr(Math.abs(a.gain - b.gain))}. ${why}\nThe difference between Rule ${best} and Rule ${other} holds for these costs only. If a check became dearer, the loose rule would gain ground.` },
      { text: `**(d) Beyond the figures**\nThe figures leave out the goodwill of honest customers whose payments are held up: ${num(a.alarm)} of them under Rule A and ${num(b.alarm)} under Rule B. A flag is a reason to look, not a proof. Under both rules some of the payments flagged are honest, so nobody should be accused before the check.` },
    ],
    guide: [
      step(1, `Frauds flagged: ${num(a.hit)} and ${num(b.hit)}`),
      step(1, `False alarms on ${num(good)} honest payments: ${num(a.alarm)} and ${num(b.alarm)}`),
      step(1, `Share of flags that are frauds: ${one(a.share)} and ${one(b.share)}`),
      step(1, `Net gain from Rule A: ${inr(a.gain)}`),
      step(1, `Net gain from Rule B: ${inr(b.gain)}`),
      step(1, `Rule ${best} chosen, with the reason`),
      step(0.5, 'Something left out, such as the goodwill of honest customers'),
      step(0.5, 'A flag read as a reason to look, and not as a proof'),
    ],
    watch: ['False alarms come from the honest payments. Take the frauds off first.', 'The cost of a check falls on every flag, also on those that prove to be frauds.', 'The share of frauds that are caught is not the share of flags that are frauds.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [all, bad, cost, save] = [grab(s, /handled ([\d,]+) card/), grab(s, /and ([\d,]+) of them/), grab(s, /cost of ₹ ([\d,]+)/), grab(s, /saves the bank ₹ ([\d,]+)/)];
  const rule = (label: string) => {
    const alarm = (figure(s, label, 2) * (all - bad)) / 100;
    const hit = (figure(s, label) * bad) / 100;
    return { alarm, flags: hit + alarm, gain: hit * (save - cost) - alarm * cost };
  };
  const [a, b] = [rule('Rule A, strict'), rule('Rule B, loose')];
  const better = a.gain > b.gain ? 'Rule A is better' : 'Rule B is better';
  return (s.answer[2]?.text ?? '').startsWith(better) && agrees(s, { alarmA: a.alarm, flagsA: a.flags, alarmB: b.alarm, gainA: a.gain, gainB: b.gain });
}

export const flagsUnit = unitsFor('D02')(2, 'A strict or a loose rule for warnings', 'False alarms, share of right flags and net gain under two rules, with a comment', { build, verify });
