/** N02.d5: a promise that cannot be kept. The artificial variable stays, and two ways out are compared. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { GONE, RULE_MAX, amount, at, cap, drawUntil, fullObjective, grab, modelLines, n0, plainCheck, readModel, rupeeCheck, solveModel, tablesOf, turnWords, unitCheck, type Model } from './N02.kit';

const CASES = [
  { firm: 'Tushara Woollens', x: 'caps', y: 'coats', one: 'a coat', hours: 'stitching hours', stuff: 'metres of cloth', buyer: 'the forest guard', rival: 'a tailor in the next town' },
  { firm: 'Varuna Tanks', x: 'buckets', y: 'water tanks', one: 'a water tank', hours: 'moulding hours', stuff: 'kg of plastic', buyer: 'a housing board', rival: 'another moulder' },
  { firm: 'Kshirsagar Sweets', x: 'boxes of barfi', y: 'boxes of peda', one: 'a box of peda', hours: 'cooking hours', stuff: 'litres of milk', buyer: 'a wedding hall', rival: 'a dairy nearby' },
  { firm: 'Jyotsna Lights', x: 'torches', y: 'lanterns', one: 'a lantern', hours: 'assembly hours', stuff: 'sets of parts', buyer: 'a camp', rival: 'a small workshop' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const [a1, b1, a2, b2] = [rng.int(1, 3), rng.int(2, 6), rng.int(1, 5), rng.int(1, 5)];
  const made = rng.step(20, 90, 5);
  const P = made + rng.step(5, 30, 5);
  const m: Model = {
    aim: 'max', worth: [rng.step(20, 90, 5), rng.step(100, 300, 10)],
    needs: [{ takes: [a1, b1], sense: '<=', rhs: b1 * made }, { takes: [a2, b2], sense: '<=', rhs: b2 * P + 5 * rng.int(1, 12) }, { takes: [0, 1], sense: '>=', rhs: P }],
  };
  const s = solveModel(m);
  if (s.ending !== 'none' || s.tie || s.stages.length !== 2) return null;
  const missing = n0(amount(s.last.table, 'A₃'));
  if (missing !== P - made) return null;
  const d = at(m.worth, 1);
  const hours = missing * b1;
  const rate = rng.step(5, 40, 1);
  const pay = hours * rate;
  const over = missing * d - pay;
  const share = rng.step(20, 200, 5);
  const buy = missing * share;
  if (share >= d || over <= 0 || Math.abs(over - buy) < 0.08 * Math.max(over, buy)) return null;
  // An hour spent on x₁ must earn less than the overtime pay, and less than buying one more y would set free: then neither way is worth more of it.
  const other = at(m.worth, 0) / a1;
  if (other >= rate || share + b1 * other >= d) return null;
  const own = over > buy;
  const gap = Math.abs(over - buy);
  return {
    prompt: {
      text: `${k.firm} makes x₁ ${k.x} and x₂ ${k.y} a week. It has signed a contract with ${k.buyer} for at least ${P} ${k.y} a week. The programme is:\n${modelLines(m, [k.hours, k.stuff, 'contract'])}\n\n(a) Solve it by the big M method. Show what the last table says about the contract. (3 marks)\n(b) How many ${k.y} are missing, and how many more ${k.hours} would they need? (1 mark)\n(c) The firm sees two ways to keep the contract:\n- Overtime, at ${inr(rate)} an hour on top of the usual cost.\n- Buying the missing ${k.y} from ${k.rival}. Each one then leaves a contribution of ${inr(share)}.\nWhich way is better, and what else should the firm check? (3 marks)`,
    },
    conventions: ['Print Cj − Zj as the last row of each table, not Zj − Cj.', RULE_MAX, 'Z is the contribution in rupees at the usual cost.', `The firm makes no ${k.x} until the contract is kept.`],
    checkpoints: [
      unitCheck('made', `${cap(k.y)} that the present hours allow`, made, 'Read the quantity of x₂ in the last table.'),
      unitCheck('missing', `${cap(k.y)} that are missing`, missing, 'The artificial variable in the last table shows them.', (o) => P - (o.made ?? 0)),
      plainCheck('hours', `More ${k.hours} needed`, hours, `Missing pieces times the hours of ${k.one}.`, (o) => b1 * (o.missing ?? 0)),
      rupeeCheck('over', 'Contribution of the missing pieces with overtime', over, 'Usual contribution of these pieces, less the extra pay.', (o) => d * (o.missing ?? 0) - rate * (o.hours ?? 0)),
      rupeeCheck('buy', 'Contribution of the missing pieces if they are bought', buy, 'Pieces times what each one leaves.', (o) => share * (o.missing ?? 0)),
      rupeeCheck('gap', 'Advantage of the better way', gap, 'Compare the two contributions.', (o) => Math.abs((o.over ?? 0) - (o.buy ?? 0))),
    ],
    answer: [
      {
        text: `**(a) The big M method**\n${fullObjective(m)}\nThe first basis is s₁, s₂, A₃. ${GONE}\n**Turn 1.** ${turnWords(at(s.stages, 0))}`,
        tables: tablesOf(s),
      },
      { text: `In table 2 no figure of Cj − Zj is positive, so the work is over. But A₃ is still in the basis, with ${num(missing)}. **No plan keeps all limits.** The table is not a best plan. It shows how near the firm can come to the contract: **${num(made)} ${k.y}** of ${num(P)}.` },
      { text: `**(b) What is missing**\nA₃ = ${num(P)} − ${num(made)} = **${num(missing)} ${k.y}**\nThey need ${num(missing)} × ${b1} = **${num(hours)}** more ${k.hours}. The ${k.stuff} suffice: ${num(P)} × ${b2} = ${num(P * b2)}, and there are ${num(at(m.needs, 1).rhs)}.` },
      {
        text: `**(c) Two ways out**\nOvertime: ${num(missing)} × ${inr(d)} − ${num(hours)} × ${inr(rate)} = ${inr(missing * d)} − ${inr(pay)} = **${inr(over)}**\nBuying: ${num(missing)} × ${inr(share)} = **${inr(buy)}**\n\n**Advice:** ${own ? 'work overtime' : `buy the missing ${k.y}`}. This is better by **${inr(gap)}** a week. It is better on each piece, so a mixture of the two ways would earn less. Either way brings a contribution, so both are better than breaking the contract. ${own ? 'The firm should check that the staff can work these hours every week, and that quality does not suffer.' : `The firm should check the quality and the delivery times of ${k.rival}, because it answers for the goods itself.`} For the longer run it should look at more capacity, or at a smaller contract. At present the contract also leaves no hours for ${k.x}.`,
      },
    ],
    guide: [
      step(1, 'Standard form and first table, with −M for A₃'),
      step(1, 'x₂ let in, and the row of s₁ found by the lowest ratio'),
      step(1, `Last table read: A₃ = ${num(missing)}, so no plan keeps all limits`),
      step(1, `${num(missing)} missing pieces turned into ${num(hours)} hours`),
      step(1, `Overtime: ${inr(over)} after the extra pay`),
      step(1, `Buying: ${inr(buy)}`),
      step(1, `Clear advice, better by ${inr(gap)}, with one point to check`),
    ],
    watch: [
      'Do not call the last table a best plan. An artificial variable above nil means that a limit is broken.',
      'Overtime pay comes on top of the usual cost. Take it off the usual contribution, not off the price.',
      `The ${k.stuff} are not the bottleneck. More of them would not help.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = readModel(s.prompt.text);
  const [h, g, p] = m.needs as [Model['needs'][number], Model['needs'][number], Model['needs'][number]];
  // Most of x₂ that both ceilings allow, with no x₁.
  let made = 0;
  while (at(h.takes, 1) * (made + 1) <= h.rhs && at(g.takes, 1) * (made + 1) <= g.rhs) made += 1;
  const missing = p.rhs - made;
  const hours = at(h.takes, 1) * p.rhs - h.rhs;
  const [rate, share] = [grab(s, /Overtime, at ₹ ([\d,]+)/), grab(s, /leaves a contribution of ₹ ([\d,]+)/)];
  const over = missing * at(m.worth, 1) - hours * rate;
  const buy = missing * share;
  const says = (s.answer.at(-1)?.text ?? '').includes('**Advice:** work overtime');
  return missing > 0 && at(g.takes, 1) * p.rhs <= g.rhs && says === over > buy && agrees(s, { made, missing, hours, over, buy, gap: Math.abs(over - buy) });
}

export const shortUnit = unitsFor('N02')(5, 'A contract that cannot be kept', 'An artificial variable that stays in the last table, what is missing, and the better of two ways out', { build: drawUntil(build, 2000), verify });
