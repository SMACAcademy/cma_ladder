/** V11.d3: three stories about one plan, their average, and whether the firm can bear the worst one alone or with a partner. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { expectedNpv } from '@/engine/investment/sensitivity';
import type { DeskSheet } from '../types';
import { FACTOR, amount, at, cellNumber, cellOf, dec, factorLine, grab, money, near, patient, pickWare } from './V11.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const TALES = [
  { bad: 'A rival from abroad enters the market and undersells the firm.', good: 'A state programme pays buyers a part of the price.' },
  { bad: 'Banks lend less, and many buyers put off their orders.', good: 'A large chain takes the goods into all its shops.' },
  { bad: 'The builder is late, and the first buyers have gone elsewhere.', good: 'A rival closes its works, and its buyers come to the firm.' },
] as const;
const CHANCES = [[20, 50, 30], [25, 50, 25], [30, 50, 20], [20, 60, 20], [30, 40, 30], [25, 45, 30]] as const;
const WAYS = { alone: '**Go ahead alone.**', shared: '**Go ahead with the partner.**', stop: '**Do not start the plan in this form.**' } as const;

function build(rng: Rng): DeskSheet | null {
  const w = pickWare(rng);
  const tale = rng.pick(TALES);
  const chances = rng.pick(CHANCES);
  const [years, ratePct] = [rng.int(4, 8), rng.pick([10, 12, 14, 15])];
  const A = annuityFactor(ratePct, years, 3);
  const price = rng.step(w.price[0], w.price[1], 500);
  const cost = price - rng.step(Math.ceil((0.35 * price) / 500) * 500, 0.6 * price, 500);
  const units = rng.step(400, 6000, 200);
  const fixed = rng.step(5, 60, 1) * 1_00_000;
  const outlay = rng.step(40, 900, 10) * 1_00_000;
  const u = [near(units * rng.pick([0.75, 0.8, 0.85])), units, near(units * rng.pick([1.1, 1.15, 1.2]))];
  const p = [price - rng.step(500, Math.max(500, 0.12 * price), 500), price, price];
  const c = [cost, cost, cost];
  const o = [outlay + rng.step(0, 0.1, 0.05) * outlay, outlay, outlay].map(near);
  const cash = [0, 1, 2].map((i) => at(u, i) * (at(p, i) - at(c, i)) - fixed);
  const pv = cash.map((x) => near(x * A));
  const npv = pv.map((x, i) => x - at(o, i));
  const [loss, base, best] = [-at(npv, 0), at(npv, 1), at(npv, 2)];
  const mean = near(expectedNpv(chances.map((chance, i) => ({ chance, npv: at(npv, i) }))));
  const share = rng.pick([40, 50, 60]);
  const own = near((loss * (100 - share)) / 100);
  const reserve = rng.step(5, 600, 5) * 1_00_000;
  const way = loss <= reserve ? 'alone' : own <= reserve ? 'shared' : 'stop';
  if (way !== rng.pick(['alone', 'shared', 'stop'] as const) || cash.some((x) => x <= 0) || loss < 5_00_000 || base < 2_00_000 || base > 0.45 * outlay || mean < 1_00_000 || Math.abs(mean - base) < 0.08 * base) return null;
  if ([loss, own].some((x) => Math.abs(x - reserve) < 0.06 * reserve) || reserve > 2.2 * loss || reserve < 0.25 * own || !clean(loss, base, best, mean, own)) return null;
  const why = {
    alone: `The average is above nil, and the worst loss of ${inr(loss)} lies within the ${inr(reserve)} that the firm can bear. The partner is not needed. With the partner, ${share}% of a positive average would be given away.`,
    shared: `The average is above nil, but alone the firm could lose ${inr(loss)}, more than the ${inr(reserve)} that it can bear. With the partner its part of the loss is ${inr(own)}. The price of this safety is ${share}% of the average, too.`,
    stop: `The average is above nil, but in the worst story the firm would lose ${inr(loss)} alone and ${inr(own)} with the partner. Both are more than the ${inr(reserve)} that it can bear. A smaller line, a second partner or a contract with buyers could make the plan fit.`,
  }[way];
  return {
    prompt: {
      text: `${w.firm} plans a line for ${w.many} with a life of ${years} years. Fixed costs paid in cash are ${inr(fixed)} a year in every case. The planners tell three stories:\n- **Slump:** ${tale.bad}\n- **Plan:** All goes as expected.\n- **Boom:** ${tale.good}\n\nThe firm can bear a loss of present value of up to ${inr(reserve)} without help from its bank. A partner would take ${share}% of the outlay and of all later cash flows.\n\n(a) Work out the NPV in each story.\n(b) Work out the expected NPV. Why does it differ from the NPV of the plan?\n(c) What would the firm’s own part of the loss be in the slump if the partner joined?\n(d) Should the firm go ahead alone, with the partner, or not at all?\n(e) Name two things that these three figures do not show.`,
      tables: [{ caption: 'Three stories in figures', head: ['', 'Slump', 'Plan', 'Boom'].map((x) => x || 'Item'), rows: [
        ['Chance', ...chances.map((x) => `${x}%`)],
        ['Units a year', ...u.map(num)],
        ['Selling price (₹)', ...p.map(num)],
        ['Variable cost per unit (₹)', ...c.map(num)],
        ['Outlay (₹)', ...o.map(num)],
      ] }],
    },
    conventions: [factorLine(years, ratePct, A), 'Tax is left out. Round to whole rupees.'],
    checkpoints: [
      amount('loss', 'Loss of present value in the slump', loss, 'Outlay less the present value of the cash flows, all from the first column.', undefined, 0.0002),
      amount('base', 'NPV of the plan', base, 'Contribution less fixed costs, × factor, less the outlay.', undefined, 0.0002),
      amount('best', 'NPV in the boom', best, 'Same steps with the figures of the last column.', undefined, 0.0002),
      amount('mean', 'Expected NPV', mean, 'Weigh each result with its chance. The slump counts as a minus.', (own2) => near((-at(chances, 0) * (own2.loss ?? 0) + at(chances, 1) * (own2.base ?? 0) + at(chances, 2) * (own2.best ?? 0)) / 100), 0.0002),
      amount('own', 'Own part of the loss with the partner', own, 'What is left after the partner’s share.', (own2) => near(((own2.loss ?? 0) * (100 - share)) / 100), 0.0002),
    ],
    answer: [
      { text: '**(a) Three NPVs**', tables: [{ caption: 'All sums in rupees', head: ['Line', 'Slump', 'Plan', 'Boom'], rows: [
        ['Contribution a year', ...u.map((x, i) => num(x * (at(p, i) - at(c, i))))],
        ['Less: fixed costs', num(fixed), num(fixed), num(fixed)],
        ['Cash flow a year', ...cash.map(num)],
        [`× ${dec(A, 3)}`, ...pv.map(num)],
        ['Less: outlay', ...o.map(num)],
        ['**NPV**', ...npv.map((x) => `**${cellOf(x)}**`)],
      ] }] },
      { text: `**(b) Expected NPV**\n${chances.map((x, i) => `${x}% × ${i === 0 ? `(${money(at(npv, 0))})` : inr(at(npv, i))}`).join(' + ')} = **${inr(mean)}**.\nThe plan shows ${inr(base)}. The average is ${mean < base ? 'lower, since the slump takes more than the boom adds, once chances are counted' : 'higher, since the boom adds more than the slump takes, once chances are counted'}.` },
      { text: `**(c) With the partner**\n${100 - share}% × ${inr(loss)} = **${inr(own)}**.` },
      { text: `**(d) Advice**\n${WAYS[way]} ${why}` },
      { text: '**(e) What the figures do not show**\nAny two of these points:\n- Results between and beyond the three stories. The slump is only the worst case that the planners thought of.\n- Which single factor does the harm. A sensitivity test would show it.\n- What the firm would do in a slump. It might sell the line early and lose less.\n- How sure the chances are. They are opinions, and other chances give another average.' },
    ],
    guide: [
      step(1, `Slump: loss of ${inr(loss)}`),
      step(0.5, `Plan: NPV of ${inr(base)}`),
      step(0.5, `Boom: NPV of ${inr(best)}`),
      step(1, `Expected NPV of ${inr(mean)}`),
      step(0.5, 'Reason why average and plan differ'),
      step(0.5, `Own part of the loss ${inr(own)}`),
      step(1, 'Loss compared with what the firm can bear, alone and with the partner'),
      step(1, { alone: 'Clear advice to go ahead alone', shared: 'Clear advice to go ahead with the partner', stop: 'Clear advice not to start in this form' }[way]),
      step(1, 'Two sound limits of the three figures'),
    ],
    watch: [
      'Stay in one column. In the slump, price, units and perhaps the outlay change together.',
      'The loss enters the average with a minus sign.',
      'A positive average does not help a firm that cannot live through the slump.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const A = Number(FACTOR.exec(s.conventions[0] ?? '')?.[1]);
  const [fixed, reserve, share] = [g(/in cash are ₹ ([\d,]+) a year/), g(/value of up to ₹ ([\d,]+)/), g(/would take (\d+)%/)];
  const col = (i: number) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => cellNumber((r[i] ?? '').replace('%', '')));
  const cases = [1, 2, 3].map((i) => { const [chance = NaN, u = NaN, p = NaN, c = NaN, o = NaN] = col(i); return { chance, npv: near((u * p - u * c - fixed) * A) - o }; });
  const loss = -at(cases, 0).npv;
  const own = near(loss - (loss * share) / 100);
  const way = loss <= reserve ? 'alone' : own <= reserve ? 'shared' : 'stop';
  return cases.reduce((t, c) => t + c.chance, 0) === 100 && (s.answer[3]?.text ?? '').includes(WAYS[way]) && agrees(s, { loss, base: at(cases, 1).npv, best: at(cases, 2).npv, mean: near(expectedNpv(cases)), own });
}

export const storiesUnit = unitsFor('V11')(3, 'Slump, plan and boom', 'The NPV of three stories, their average, the part of a partner, and advice that fits what the firm can bear', { build: patient(build, 4000), verify });
