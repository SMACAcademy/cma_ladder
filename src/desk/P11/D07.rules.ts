/** D07.d1: association rules from the bills of a shop: support, confidence, what chance alone would give, and which rule is worth acting on. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { up } from './D01.kit';
import { grab, percentCheck, plainCheck, statement, tidy } from './finance.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

/** Two goods that go together, and a third that nearly everybody buys. */
const GOODS = [['coffee', 'biscuits', 'carrier bags'], ['paint', 'brushes', 'dust sheets'], ['pasta', 'sauces', 'carrier bags'], ['notebooks', 'pens', 'paper bags'], ['shampoo', 'combs', 'soaps']] as const;
const FIRMS = ['Malhar Stores', 'Indrayani Bazaar', 'Satpura Mart', 'Vaigai Traders'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const [a, b, c] = rng.pick(GOODS);
  const all = rng.pick([1000, 2000, 4000, 5000]);
  const A = (all * rng.pick([10, 20, 25, 30, 40])) / 100;
  const [pb, pc] = [rng.pick([15, 20, 25, 30]), rng.pick([70, 75, 80])];
  const [conf, confC] = [pb + rng.pick([15, 20, 25, 30]), pc - rng.pick([5, 10, 15])];
  const [B, C] = [(all * pb) / 100, (all * pc) / 100];
  const [both, bothC] = [(A * conf) / 100, (A * confC) / 100];
  const support = (both * 100) / all;
  const [chance, chanceC] = [(A * pb) / 100, (A * pc) / 100];
  const extra = both - chance;
  if (!clean(both, bothC, support, chance, chanceC, extra) || both >= B || A === B || confC <= conf) return null;
  const lift = (x: number, y: number) => toDecimals(x / y, 2);
  return {
    prompt: {
      text: `${firm} has studied ${num(all)} bills. The table shows how many of them contain ${a}, ${b} and ${c}, and how many contain ${a} together with one of the other two.\n\n(a) Find the support and the confidence of the rule “whoever buys ${a} also buys ${b}”.\n(b) How many bills would contain both ${a} and ${b} if the two had nothing to do with each other? By how many do the real bills exceed this number?\n(c) Find the confidence of the rule “whoever buys ${a} also buys ${c}”, and the number of bills with both that chance alone would give.\n(d) Work out the lift of both rules. The manager wants to act on the second rule, since its confidence is higher. Advise the manager.\n(e) Name one thing that should be done before the shop is rearranged.`,
      tables: [{ head: ['Bills with', 'Number'], rows: [[up(a), num(A)], [up(b), num(B)], [up(c), num(C)], [`${up(a)} and ${b}`, num(both)], [`${up(a)} and ${c}`, num(bothC)]] }],
    },
    conventions: ['Support: bills with both ÷ all bills. Confidence: bills with both ÷ bills with the first item.', 'Lift: confidence ÷ share of the second item in all bills, to two decimal places.'],
    checkpoints: [
      percentCheck('support', 'Support of the first rule', support, 'Bills with both over all bills.'),
      percentCheck('conf', 'Confidence of the first rule', conf, 'Bills with both over bills with the first item.', (x) => tidy(((x.support ?? 0) * all) / A)),
      plainCheck('chance', 'Bills with both by chance alone, first rule', chance, 'Bills with the first item times the share of the second item in all bills.'),
      plainCheck('extra', 'Bills above chance', extra, 'Real bills with both, less those that chance would give.', (x) => tidy((A * (x.conf ?? 0)) / 100 - (x.chance ?? 0))),
      percentCheck('confC', 'Confidence of the second rule', confC, 'Bills with both over bills with the first item.'),
      plainCheck('chanceC', 'Bills with both by chance alone, second rule', chanceC, 'Bills with the first item times the share of the second item in all bills.'),
    ],
    answer: [
      { text: `**(a) The first rule**\nSupport: ${num(both)} ÷ ${num(all)} = ${tidy(support)}%\nConfidence: ${num(both)} ÷ ${num(A)} = ${conf}%` },
      { text: `**(b) Against chance**\nShare of ${b} in all bills: ${num(B)} ÷ ${num(all)} = ${pb}%\nIf buyers of ${a} were like all others, ${pb}% of ${num(A)} bills = ${num(chance)} would contain both.\nReal bills above chance: ${num(both)} − ${num(chance)} = ${num(extra)}` },
      { text: `**(c) The second rule**\nConfidence: ${num(bothC)} ÷ ${num(A)} = ${confC}%\nShare of ${c} in all bills: ${num(C)} ÷ ${num(all)} = ${pc}%\nBy chance alone: ${pc}% of ${num(A)} = ${num(chanceC)} bills` },
      {
        text: '**(d) Lift, and advice**',
        tables: [statement('The two rules', ['Confidence', 'Share in all bills', 'Lift'], [[`${up(a)}, then ${b}`, `${conf}%`, `${pb}%`, lift(conf, pb)], [`${up(a)}, then ${c}`, `${confC}%`, `${pc}%`, lift(confC, pc)]])],
      },
      { text: `The second rule has the higher confidence only because ${c} are on most bills anyhow. Its lift is below 1: buyers of ${a} take ${c} less often than buyers in general. The first rule has a lift of ${lift(conf, pb)}. So the manager should act on the first rule, for example by placing ${b} beside ${a}.` },
      { text: `**(e) Before the shop is rearranged**\nTest the rule on the bills of other weeks. If it still holds, try the new place in one shop, and compare its sales with those of a shop left as it was.` },
    ],
    guide: [
      step(1, `Support of ${tidy(support)}% and the base of all bills`),
      step(1, `Confidence of ${conf}%`),
      step(1, `${num(chance)} bills by chance, and ${num(extra)} above it`),
      step(1, `Confidence of ${confC}% for the second rule`),
      step(0.5, `${num(chanceC)} bills by chance for the second rule`),
      step(1, `Lifts of ${lift(conf, pb)} and ${lift(confC, pc)}`),
      step(1, 'Advice for the first rule, with the reason'),
      step(0.5, 'A test on other bills or in one shop'),
    ],
    watch: ['Support and confidence have the same figure above and different ones below.', 'A high confidence tells little if nearly everybody buys the second item. Look at the lift.', 'A rule tells that things go together. It does not tell why.'],
  };
}

function verify(s: DeskSheet): boolean {
  const all = grab(s, /has studied ([\d,]+) bills/);
  const [, a, b, c] = /contain (\w+), (.+?) and (.+?), and how many/.exec(s.prompt.text) ?? [];
  if (a === undefined || b === undefined || c === undefined) return false;
  const n = (label: string) => figure(s, label);
  const [A, both, bothC] = [n(up(a)), n(`${up(a)} and ${b}`), n(`${up(a)} and ${c}`)];
  const [chance, chanceC] = [(A * n(up(b))) / all, (A * n(up(c))) / all];
  if (both <= chance || bothC >= chanceC) return false;
  return agrees(s, { support: (100 * both) / all, conf: (100 * both) / A, chance, extra: both - chance, confC: (100 * bothC) / A, chanceC });
}

export const rulesUnit = unitsFor('D07')(1, 'Association rules from the bills of a shop', 'Support, confidence, what chance would give, lift, and which rule is worth acting on', { build, verify });
