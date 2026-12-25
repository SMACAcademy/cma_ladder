/** N17.d4: a power station and a works that supply each other. Outputs for the demand from outside, and which of two big orders both can carry. */
import { twoIndustries } from '@/engine/operations/multiRegression';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, num, step, unitsFor } from './kit';
import { at, column, drawUntil, grab, plainCheck } from './N17.kit';

const GROUPS = [
  { firm: 'Ketan Group', a: 'power station', b: 'steelworks', A: 'Power', B: 'Steel' },
  { firm: 'Damini Group', a: 'coal mine', b: 'cement works', A: 'Coal', B: 'Cement' },
  { firm: 'Chandana Group', a: 'gas plant', b: 'chemical works', A: 'Gas', B: 'Chemicals' },
  { firm: 'Radhika Group', a: 'oil refinery', b: 'machine works', A: 'Fuel', B: 'Machines' },
] as const;
const ten = (tenths: number) => toDecimals(tenths / 10, 1);
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-7);

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(GROUPS);
  // Tenths of a rupee: what one rupee of output takes from each of the two.
  const [aa, ab, ba, bb] = [rng.int(1, 2), rng.int(2, 5), rng.int(1, 3), rng.int(1, 3)];
  const m = [[aa / 10, ab / 10], [ba / 10, bb / 10]] as const;
  const below = (10 - aa) * (10 - bb) - ab * ba;
  if (below <= 0) return null;
  const now = [rng.step(100, 300, 10), rng.step(100, 300, 10)] as const;
  const demand = [now[0] - (aa * now[0] + ab * now[1]) / 10, now[1] - (ba * now[0] + bb * now[1]) / 10] as const;
  if (Math.min(...demand) < 15) return null;
  const P = rng.step(10, 60, 5);
  const Q = rng.step(10, 60, 5);
  const [p1, p2] = twoIndustries(m, [demand[0] + P, demand[1]]);
  const [q1, q2] = twoIndustries(m, [demand[0], demand[1] + Q]);
  if (!whole(p1, p2, q1, q2)) return null;
  const [afterP, afterQ] = [[Math.round(p1), Math.round(p2)], [Math.round(q1), Math.round(q2)]] as const;
  // One order runs into the limit of the partner that it does not name; the other fits. Or both fit.
  const kind = rng.pick(['P', 'Q', 'both', 'both'] as const);
  const up = (n: number) => Math.ceil((n + 1) / 5) * 5;
  let cap: [number, number];
  if (kind === 'both') cap = [up(Math.max(at(afterP, 0), at(afterQ, 0))) + 5 * rng.int(0, 2), up(Math.max(at(afterP, 1), at(afterQ, 1))) + 5 * rng.int(0, 2)];
  else {
    // `kind` names the order that does not fit, although its own direct needs would.
    const [bad, good, size, own] = kind === 'P' ? [afterP, afterQ, P, 0] as const : [afterQ, afterP, Q, 1] as const;
    const other = 1 - own;
    const lowest = Math.max(at(good, own), at(now, own) + size);
    if (at(bad, own) - lowest < 6 || at(good, other) < at(now, other)) return null;
    const limit = Math.floor((at(bad, own) - 1) / 5) * 5;
    if (limit < lowest) return null;
    cap = own === 0 ? [limit, up(Math.max(at(bad, 1), at(good, 1)))] : [up(Math.max(at(bad, 0), at(good, 0))), limit];
  }
  const fits = (x: readonly number[]) => at(x, 0) <= cap[0] && at(x, 1) <= cap[1];
  const [okP, okQ] = [fits(afterP), fits(afterQ)];
  if (!okP && !okQ) return null;
  const [gainP, gainQ] = [P, Q].map((n) => Math.round((n * rng.int(6, 22)) / 10) / 10) as [number, number];
  if (Math.min(gainP, gainQ) < 1 || Math.abs(gainP - gainQ) < 0.5 || (!okP && gainP < gainQ) || (!okQ && gainQ < gainP)) return null;
  const takeP = okP && (!okQ || gainP > gainQ);
  const cr = (n: number) => `₹ ${num(n)} crore`;
  const lakh = (n: number) => `₹ ${toDecimals(n, 1)} crore`;
  const eq = (i: 0 | 1, d: number) => `${i === 0 ? 'A' : 'B'} = ${toDecimals(at(m[i], 0), 1)}A + ${toDecimals(at(m[i], 1), 1)}B + ${num(d)}`;
  const [name, good, gain, otherGain] = takeP ? ['P', afterP, gainP, gainQ] as const : ['Q', afterQ, gainQ, gainP] as const;
  const lost = takeP ? 'Q' : 'P';
  const bothFit = okP && okQ;
  const [tight, tightCap, tightNeed] = !okP ? [k.a, cap[0], at(afterP, 0)] as const : [k.b, cap[1], at(afterQ, 1)] as const;
  const direct = !okP ? now[0] + P : now[1] + Q;
  const det = toDecimals(below / 100, 2);
  return {
    prompt: {
      text: `${k.firm} owns a ${k.a} and a ${k.b}. Each uses goods of the other and of its own. The table shows what one rupee of output takes.\n\n- Buyers outside the group now take ${k.A.toLowerCase()} for ${cr(demand[0])} and ${k.B.toLowerCase()} for ${cr(demand[1])} a year.\n- The ${k.a} can make goods for ${cr(cap[0])} a year at most, the ${k.b} for ${cr(cap[1])}. Nothing that one of them needs from the other can be bought elsewhere.\n- **Order P:** ${k.A.toLowerCase()} for ${cr(P)} a year more. It would add ${lakh(gainP)} to the yearly profit of the group.\n- **Order Q:** ${k.B.toLowerCase()} for ${cr(Q)} a year more. It would add ${lakh(gainQ)}.\n\nOnly one order can be signed, as a whole, on top of the present sales. All effects on both sides are in the two profit figures.\n\nThe manager of the ${k.a} says: “We make goods for ${cr(now[0])} now. For P, we need ${cr(P)} more, so ${cr(now[0] + P)} will do.”\n\n(a) Set up the two equations for the present demand and find both outputs.\n(b) Find both outputs with order P, and with order Q.\n(c) What does the manager overlook?\n(d) Which order should the group sign? Name one thing that the model takes for granted and that should be checked first.`,
      tables: [{ head: ['For ₹ 1 of output', k.A, k.B], rows: [[`${k.A} (₹)`, toDecimals(at(m[0], 0), 1), toDecimals(at(m[0], 1), 1)], [`${k.B} (₹)`, toDecimals(at(m[1], 0), 1), toDecimals(at(m[1], 1), 1)]] }],
    },
    conventions: [`A stands for the output of the ${k.a} and B for that of the ${k.b}, in ₹ crore a year. All outputs are whole numbers.`, `Each column shows what one rupee of this output takes, for example ₹ ${toDecimals(at(m[0], 1), 1)} of ${k.A.toLowerCase()} for ₹ 1 of ${k.B.toLowerCase()}.`],
    checkpoints: [
      plainCheck('a', `Output of the ${k.a} now, in ₹ crore`, now[0], 'Output = what both take of it + what buyers outside take. Put one equation into the other.'),
      plainCheck('b', `Output of the ${k.b} now, in ₹ crore`, now[1], 'The second equation, with the first output in it.', (own) => (ba * (own.a ?? 0) + 10 * demand[1]) / (10 - bb)),
      plainCheck('pa', `Output of the ${k.a} with order P, in ₹ crore`, at(afterP, 0), 'Only the demand from outside changes. The four needs for one rupee stay the same.'),
      plainCheck('pb', `Output of the ${k.b} with order P, in ₹ crore`, at(afterP, 1), 'It needs to rise as well, although nobody outside asks for more of it.', (own) => (ba * (own.pa ?? 0) + 10 * demand[1]) / (10 - bb)),
      plainCheck('qa', `Output of the ${k.a} with order Q, in ₹ crore`, at(afterQ, 0), 'Now the demand of the other one changes.'),
      plainCheck('qb', `Output of the ${k.b} with order Q, in ₹ crore`, at(afterQ, 1), 'Second equation with the higher demand.', (own) => (ba * (own.qa ?? 0) + 10 * (demand[1] + Q)) / (10 - bb)),
    ],
    answer: [
      {
        text: `**(a) Now**\n${eq(0, demand[0])}, so ${ten(10 - aa)}A − ${ten(ab)}B = ${num(demand[0])}\n${eq(1, demand[1])}, so ${ten(10 - bb)}B − ${ten(ba)}A = ${num(demand[1])}\nPut together: A = (${ten(10 - bb)} × ${num(demand[0])} + ${ten(ab)} × ${num(demand[1])}) ÷ (${ten(10 - aa)} × ${ten(10 - bb)} − ${ten(ab)} × ${ten(ba)}), with ${det} below the line. This gives A = **${num(now[0])}** and B = (${ten(ba)} × ${num(now[0])} + ${num(demand[1])}) ÷ ${ten(10 - bb)} = **${num(now[1])}**, both in ₹ crore.`,
      },
      {
        text: '**(b) With one of the orders**\nThe same equations, with the new demand from outside.',
        tables: [{ head: ['₹ crore', 'Now', 'With P', 'With Q', 'Most it can make'], rows: [[`Demand for ${k.A.toLowerCase()}`, num(demand[0]), num(demand[0] + P), num(demand[0]), ''], [`Demand for ${k.B.toLowerCase()}`, num(demand[1]), num(demand[1]), num(demand[1] + Q), ''], [`Output of the ${k.a}`, num(now[0]), `**${num(at(afterP, 0))}**`, `**${num(at(afterQ, 0))}**`, num(cap[0])], [`Output of the ${k.b}`, num(now[1]), `**${num(at(afterP, 1))}**`, `**${num(at(afterQ, 1))}**`, num(cap[1])]] }],
      },
      { text: `**(c) What the manager overlooks**\nThe ${k.a} must grow by ${cr(at(afterP, 0) - now[0])} and not by ${cr(P)}. More ${k.A.toLowerCase()} needs more ${k.B.toLowerCase()}, and this in turn takes ${k.A.toLowerCase()} again. The ${k.a} also uses a part of its own goods. The ${k.b} must make ${cr(at(afterP, 1) - now[1])} more, although P asks for none of its goods.` },
      {
        text: `**(d) Advice**\n${bothFit
          ? `Both orders fit into what the two can make. So the profit decides: ${lakh(gain)} against ${lakh(otherGain)}. **Sign order ${name}.**`
          : `Order ${lost} would add more profit, but it cannot be delivered. The ${tight} would have to make goods for ${cr(tightNeed)}, and it can make only ${cr(tightCap)}. The first look deceives: present output and order alone come to ${cr(direct)}, which would have been possible. Order ${name} fits: it needs ${cr(at(good, 0))} and ${cr(at(good, 1))}. **Sign order ${name}**, which adds ${lakh(gain)}.`}\nThe model takes it for granted that each rupee of output always needs the same inputs. Close to the limit, machines may waste more, or a new technique may save something. The group should compare the four figures of the table with the last months before it signs. ${at(good, 0) / cap[0] > at(good, 1) / cap[1] ? `The ${k.a} would run at ${Math.floor((100 * at(good, 0)) / cap[0])}%` : `The ${k.b} would run at ${Math.floor((100 * at(good, 1)) / cap[1])}%`} of what it can make, so a small error there matters most.`,
      },
    ],
    guide: [
      step(1, 'Two equations: own use, use by the other, and demand from outside'),
      step(1, `Outputs now: ${num(now[0])} and ${num(now[1])}`),
      step(1, `Outputs with P: ${num(at(afterP, 0))} and ${num(at(afterP, 1))}`),
      step(1, `Outputs with Q: ${num(at(afterQ, 0))} and ${num(at(afterQ, 1))}`),
      step(1, 'The needs that come back from the partner'),
      step(1, `Both outputs compared with both limits, and order ${name}`),
      step(1, 'Needs for one rupee that stay the same, and how to check them'),
    ],
    watch: [
      `Read the table by columns: the column “${k.B}” shows what the ${k.b} takes.`,
      'An order for one of the two raises the output of both.',
      'Compare the total output with the limit, not the demand from outside.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [[aa, ba], [ab, bb]] = [column(s, 1), column(s, 2)] as [[number, number], [number, number]];
  const d = [grab(s, /now take [\D]+([\d,]+) crore and/), grab(s, /crore and [\D]+([\d,]+) crore a year\./)] as const;
  const more = [grab(s, /Order P:\*\* [\D]+([\d,]+) crore/), grab(s, /Order Q:\*\* [\D]+([\d,]+) crore/)] as const;
  // Round after round of needs, until nothing more is asked for.
  const run = (x: number, y: number) => { let [p, q] = [x, y]; for (let i = 0; i < 400; i++) [p, q] = [x + aa * p + ab * q, y + ba * p + bb * q]; return [Math.round(p * 1e6) / 1e6, Math.round(q * 1e6) / 1e6] as const; };
  const [n, p, q] = [run(d[0], d[1]), run(d[0] + more[0], d[1]), run(d[0], d[1] + more[1])];
  return agrees(s, { a: n[0], b: n[1], pa: p[0], pb: p[1], qa: q[0], qb: q[1] });
}
export const chainUnit = unitsFor('N17')(4, 'Two works that feed each other', 'An input–output model of two works in one group, the hidden needs behind an order, and the order that both can carry', { build: drawUntil(build, 60000), verify });
