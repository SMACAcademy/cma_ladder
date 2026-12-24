/** N03.d4: three proposals of a sales manager tested on one last table: a price cut for a payment, a product left out, and hours moved. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEX, S, at, bestAfter, bestByPlans, drawLast, drawUntil, ft, grab, inBrackets, lastTable, n0, nameOf, planOf, price, readStage, rupeeCheck, slackCol, worthEnds, type Model } from './N03.kit';

const CASES = [
  { firm: 'Pratima Bronzes', goods: ['bells', 'lamps', 'bowls'], one: ['bell', 'lamp', 'bowl'], hours: ['casting', 'polishing'], dealer: 'a temple shop' },
  { firm: 'Urmila Embroidery', goods: ['stoles', 'cushions', 'runners'], one: ['stole', 'cushion', 'runner'], hours: ['stitching', 'finishing'], dealer: 'a craft fair' },
  { firm: 'Ketaki Woodwork', goods: ['stools', 'shelves', 'chests'], one: ['stool', 'shelf', 'chest'], hours: ['sawing', 'joining'], dealer: 'an online shop' },
  { firm: 'Swarnika Bakes', goods: ['cakes', 'pies', 'tarts'], one: ['cake', 'pie', 'tart'], hours: ['baking', 'icing'], dealer: 'a café' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  let j = 0;
  const d = drawLast(rng, { aim: 'max', n: 3, senses: ['<=', '<='], worth: [15, 95, 1], den: 6 }, (g, m) => {
    j = at(g.table.basis, rng.int(0, 1));
    const out = [0, 1, 2].find((v) => !g.table.basis.includes(v)) as number;
    const r = j < 3 ? worthEnds(g, j) : null;
    return g.table.basis.every((b) => b < 3) && r !== null && r.down >= 3 && r.down < at(m.worth, j) - 2 && r.up > 0 && at(g.index, out).k.denominator === 1 && [0, 1].every((i) => (price(g, m, i) ?? 0) > 0);
  });
  if (!d) return null;
  const { m, g } = d;
  const { down, up } = worthEnds(g, j) as { down: number; up: number };
  const plan = planOf(g, 3).map(n0);
  const out = plan.indexOf(0);
  const c = at(m.worth, j);
  const cut = rng.int(2, down - 1);
  const loss = cut * at(plan, j);
  const pay = Math.round((loss * rng.pick([0.6, 0.75, 1.3, 1.5])) / 10) * 10;
  if (Math.abs(pay - loss) < 0.1 * loss || pay < 20) return null;
  const short = -n0(at(g.index, out).k);
  const rise = rng.int(1, short + 6);
  if (rise === short || short < 2) return null;
  const y = [0, 1].map((i) => price(g, m, i) as number) as [number, number];
  if (y[0] === y[1]) return null;
  const [to, from] = y[0] > y[1] ? [0, 1] : [1, 0];
  const diff = at(y, to) - at(y, from);
  const h = rng.int(3, 15);
  const after = g.table.rows.map((r, i) => n0(at(g.table.rhs, i)) + h * (n0(at(r, slackCol(g, to))) - n0(at(r, slackCol(g, from)))));
  if (after.some((v) => v <= 0 || !Number.isInteger(v))) return null;
  const z = n0(g.z.k);
  const row = at(g.table.rows, g.table.basis.indexOf(j));
  const x = (r: number) => nameOf(g, r);
  const good = (r: number) => at(k.goods, r);
  const agree = pay > loss;
  const comes = rise > short;
  const newRow = g.table.names.flatMap((n, r) => (g.table.basis.includes(r) || at(row, r).numerator === 0 ? [] : [`${n}: ${ft(at(g.index, r).k)} − ${inBrackets(at(row, r))} × d`]));
  return {
    prompt: {
      text: `${k.firm} makes ${good(0)} (x₁), ${good(1)} (x₂) and ${good(2)} (x₃). This is the last simplex table for one week. The sales manager makes three proposals:\n- **One:** cut the price of a ${at(k.one, j)} by ${inr(cut)}. ${k.dealer.charAt(0).toUpperCase()}${k.dealer.slice(1)} would pay ${inr(pay)} a week for this. “We would make other goods then, so it cannot harm us.”\n- **Two:** raise the price of a ${at(k.one, out)} by ${inr(rise)}. “Then it comes into the plan.”\n- **Three:** move ${h} hours from ${at(k.hours, from)} to ${at(k.hours, to)}, at the same pay.\n\nThe numbers sold do not depend on the prices.\n\n(a) Between which contributions of a ${at(k.one, j)} does the plan stay the best one? Judge proposal one. (3 marks)\n(b) Is the manager right about proposal two? (1½ marks)\n(c) What does proposal three bring? (1½ marks)\n(d) Advise the firm in a few lines. (1 mark)`,
      tables: [lastTable(g)],
    },
    conventions: [INDEX, `Contributions are in rupees a piece. s₁ and s₂ are the slacks of the ${k.hours[0]} and the ${k.hours[1]} hours.`, 'Judge each proposal by itself.'],
    checkpoints: [
      rupeeCheck('low', `Lowest contribution of a ${at(k.one, j)} for this plan`, c - down, 'Let the contribution change by d. Each figure of the last row then changes by d times its figure in the row of this product.'),
      rupeeCheck('loss', 'Contribution lost a week by the price cut', loss, 'If the plan stays, the loss is the cut times the pieces in the plan.'),
      rupeeCheck('net', 'Difference between the payment and this loss', Math.abs(pay - loss), 'Compare the two for one week.', (o) => Math.abs(pay - (o.loss ?? 0))),
      rupeeCheck('need', `Contribution that a ${at(k.one, out)} must reach`, at(m.worth, out) + short, 'Its present contribution, and the size of its figure in the last row.'),
      rupeeCheck('each', 'Gain for each hour moved', diff, 'One kind of hour gains its price, the other loses its price.'),
      rupeeCheck('gain', 'Gain from proposal three a week', h * diff, 'Hours moved times the gain for each. Test the quantities with both changes.', (o) => h * (o.each ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Proposal one**\nLet the ₹ ${c} of a ${at(k.one, j)} change by d. The figures of the last row outside the basis become:\n${newRow.join('\n')}\nNone may rise above nil, so d lies from −${down} to ${up}. The plan stays the best one **from ${inr(c - down)} to ${inr(c + up)}**.\nThe cut leads to ${inr(c - cut)}, which is inside. So the firm would make the same goods as now, and the manager is wrong on this point.\nLoss: ${num(at(plan, j))} × ${inr(cut)} = **${inr(loss)}** a week\nThe payment is ${inr(pay)}, which is **${inr(Math.abs(pay - loss))}** ${agree ? 'more' : 'less'} than the loss.`,
      },
      {
        text: `**(b) Proposal two**\nCj − Zj of ${x(out)} is −${short}. A ${at(k.one, out)} brings ${inr(at(m.worth, out))} and must reach **${inr(at(m.worth, out) + short)}**. With the rise it brings ${inr(at(m.worth, out) + rise)}. ${comes ? 'The manager is right: it comes into the plan, and a new solution is needed to find the numbers.' : `The manager is wrong: it is still ${inr(short - rise)} short, and nothing changes.`}`,
      },
      {
        text: `**(c) Proposal three**\nOne hour more in ${at(k.hours, to)} adds ${inr(at(y, to))}. One hour less in ${at(k.hours, from)} takes ${inr(at(y, from))} away. Gain for each hour moved: **${inr(diff)}**\nTest with both changes: ${g.table.basis.map((b, i) => `${x(b)} = ${num(at(after, i))}`).join(', ')}. Both are above nil, so the prices hold.\nGain: ${h} × ${inr(diff)} = **${inr(h * diff)}** a week, and Z becomes ${inr(z + h * diff)}.`,
      },
      {
        text: `**(d) Advice**\n**${agree ? 'Accept' : 'Refuse'} proposal one**${agree ? `, as it leaves ${inr(pay - loss)} a week` : `, unless ${k.dealer.replace(/^an? /, 'the ')} pays more than ${inr(loss)} a week`}. **${comes ? 'Follow proposal two' : 'Proposal two has no effect'}**${comes ? ', and solve the problem again with the new contribution' : ' on the plan, so it can wait'}. **Carry out proposal three**, as it costs nothing extra. If the firm follows more than one proposal, it must test them together, because each one was judged on the present table.`,
      },
    ],
    guide: [
      step(1, 'Figures of the last row written with d, from the row of the product'),
      step(0.5, `Range from ${inr(c - down)} to ${inr(c + up)}`),
      step(1, `Plan unchanged, loss of ${inr(loss)} set against ${inr(pay)}`),
      step(1, `${inr(at(m.worth, out) + short)} needed for a ${at(k.one, out)}`),
      step(0.5, 'Claim about proposal two judged'),
      step(1, `Difference of the two prices, ${inr(diff)}, and the test of both quantities`),
      step(0.5, `Gain of ${inr(h * diff)}`),
      step(1, 'Advice on all three proposals, with the warning to test them together'),
      step(0.5, 'Figures labelled as amounts a week or a piece'),
    ],
    watch: [
      'Inside the range the quantities stay, but Z does not. A cut costs money on every piece.',
      `The figure −${short} is the gap, not the contribution that a ${at(k.one, out)} needs.`,
      'Moving hours has two sides. Do not count the gain without the loss.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = readStage({ prompt: s.prompt });
  const goods = (/makes (\S+) \(x₁\), (\S+) \(x₂\) and (\S+) \(x₃\)/.exec(s.prompt.text) ?? []).slice(1);
  const which = (re: RegExp) => { const w = re.exec(s.prompt.text)?.[1] ?? ''; return goods.findIndex((n) => n.slice(0, 3) === w.slice(0, 3)); };
  const [j, out] = [which(/cut the price of a (\S+) by/), which(/raise the price of a (\S+) by/)];
  const m = (r: number, by: number): Model => ({ aim: 'max', worth: p.cj.map((v, i) => n0(v.k) + (i === r ? by : 0)), needs: p.rows.map((v, i) => ({ takes: v.map(n0), sense: '=', rhs: n0(at(p.rhs, i)) })) });
  const base = bestByPlans(m(0, 0));
  const units = n0(at(p.rhs, p.basis.findIndex((b) => b.name === at(p.names, j))));
  const c = n0(at(p.cj, j).k);
  let low = 0;
  while (c + low > 0 && Math.abs(bestByPlans(m(j, low - 1)) - (base + (low - 1) * units)) < 1e-4) low -= 1;
  const [cut, pay, rise] = [grab(s, /by ₹ ([\d,]+)\. \S+ \S+ [^.]*would pay/), grab(s, /would pay ₹ ([\d,]+)/), grab(s, /raise the price of a \S+ by ₹ ([\d,]+)/)] as [number, number, number];
  const loss = Math.round(base - bestByPlans(m(j, -cut)));
  let need = 0;
  while (bestByPlans(m(out, need + 1)) < base + 1e-4) need += 1;
  const mv = /move (\d+) hours from (\S+) to (\S+),/.exec(s.prompt.text) ?? [];
  const names = (/slacks of the (\S+) and the (\S+) hours/.exec(s.conventions.join(' ')) ?? []).slice(1);
  const slack = (n?: string) => at(S, names.indexOf(n ?? ''));
  const gain = Math.round(bestAfter(p, 'max', [{ name: slack(mv[2]), by: -Number(mv[1]) }, { name: slack(mv[3]), by: Number(mv[1]) }]) - base);
  const says = s.answer.at(-1)?.text ?? '';
  return says.includes('**Accept proposal one**') === pay > loss && says.includes('**Follow proposal two**') === rise > need
    && agrees(s, { low: c + low, loss, net: Math.abs(pay - loss), need: n0(at(p.cj, out).k) + need, each: gain / Number(mv[1]), gain });
}

export const claimsUnit = unitsFor('N03')(4, 'Three proposals of a sales manager', 'The range of a contribution, a price cut for a payment, a product left out, and hours moved between departments', { build: drawUntil(build, 1500), verify });
