/** K15.d1: a whole question. Machine hours shared among two outside products and two sister divisions. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, printed, step, unitsFor } from './kit';

const SETTINGS = [
  { shop: 'Moulding', outside: ['Bucket', 'Crate'], buyers: [['Toy', 'wheel', 'wheels'], ['Luggage', 'handle', 'handles']] },
  { shop: 'Casting', outside: ['Manhole cover', 'Bench frame'], buyers: [['Pump', 'housing', 'housings'], ['Mill', 'gear blank', 'gear blanks']] },
  { shop: 'Pressing', outside: ['Steel plate', 'Tiffin box'], buyers: [['Lamp', 'reflector', 'reflectors'], ['Heater', 'back panel', 'back panels']] },
  { shop: 'Weaving', outside: ['Bed sheet', 'Table cloth'], buyers: [['Shirt', 'shirt length', 'shirt lengths'], ['Curtain', 'curtain length', 'curtain lengths']] },
] as const;

interface Use { name: string; rate: number; units: number; hours: number; sister: boolean }
/** Hours go to the uses in the order given; what each use gets, in units. */
function share(uses: readonly Use[], total: number) {
  let left = total;
  return uses.map((u) => {
    const units = Math.min(u.units, left / u.hours);
    left -= units * u.hours;
    return { ...u, got: units, worth: units * u.hours * u.rate };
  });
}
const sumOf = (xs: readonly { worth: number }[]) => xs.reduce((s, x) => s + x.worth, 0);

function build(rng: Rng): DeskSheet | null {
  const [firm, x] = [pickFirm(rng), rng.pick(SETTINGS)];
  const [[b1, p1, p1s], [b2, p2, p2s]] = x.buyers;
  const hours = [rng.pick([1, 2]), rng.pick([2, 3]), rng.pick([1, 2]), rng.pick([2, 3, 4])] as const;
  const rates = rng.shuffle([rng.step(80, 100, 5), rng.step(60, 75, 5), rng.step(40, 55, 5), rng.step(20, 35, 5)]) as [number, number, number, number];
  const units = [rng.step(2000, 5000, 500), rng.step(1000, 3000, 500), rng.step(1000, 4000, 500), rng.step(1000, 3000, 500)] as const;
  const [v1, v2] = [rng.step(100, 200, 10), rng.step(100, 240, 10)];
  const names = [x.outside[0], x.outside[1], `${b1} Division`, `${b2} Division`] as const;
  const uses: Use[] = names.map((name, i) => ({ name, rate: rates[i] as number, units: units[i] as number, hours: hours[i] as number, sister: i > 1 }));
  const [outA, outB, one, two] = uses as [Use, Use, Use, Use];
  const idle = 500 * rng.int(1, 6);
  const total = outA.units * outA.hours + outB.units * outB.hours + idle;
  const ranked = [...uses].sort((a, b) => b.rate - a.rate);
  const plan = share(ranked, total);
  const last = plan.find((u) => u.got < u.units);
  const now = outA.units * outA.hours * outA.rate + outB.units * outB.hours * outB.rate;
  const bestTotal = sumOf(plan);
  const rise = bestTotal - now;
  const first = share([...uses].sort((a, b) => Number(b.sister) - Number(a.sister) || b.rate - a.rate), total);
  const lost = bestTotal - sumOf(first);
  // One use is served in part, the best plan differs from "sister divisions first", and one sister at least is served.
  if (last === undefined || last.got === 0 || rise < 20_000 || lost < 20_000 || first.some((u) => u.got % 50 !== 0)) return null;
  if (plan.some((u) => u.got % 50 !== 0) || !plan.some((u) => u.sister && u.got === u.units)) return null;
  const rate = last.rate;
  const [t1, t2] = [v1 + one.hours * rate, v2 + two.hours * rate];
  const [o1, o2] = [v1 + one.hours * one.rate, v2 + two.hours * two.rate];
  if (!clean(t1, t2, o1, o2, rise, lost)) return null;
  const got = (u: Use) => plan.find((p) => p.name === u.name)?.got ?? 0;
  const word = (u: Use, price: number, limit: number) => (price < limit ? `below its outside price of ${inr(limit)}, so it buys all ${num(u.units)} inside` : price > limit ? `above its outside price of ${inr(limit)}, so it goes on buying outside` : `equal to its outside price, so it can take the ${num(got(u))} that the hours allow and buy the rest outside`);
  const rows = (p: ReturnType<typeof share>) => p.map((u): [string, string, string, string, number] => [u.name, inr(u.rate), num(u.got), num(u.got * u.hours), u.worth]);

  return {
    prompt: {
      text: `The ${x.shop} Division of ${firm} has ${num(total)} machine hours a year. It makes two products for outside customers and still has ${num(idle)} hours idle. Two sister divisions now buy outside. The ${b1} Division needs ${num(one.units)} ${p1s} a year, and the ${b2} Division needs ${num(two.units)} ${p2s}. The ${x.shop} Division could make any number of them.\n\n(a) Rank the four possible uses of a machine hour from the point of view of the company.\n(b) Prepare the best plan for the hours, and find by how much the yearly profit of the company would rise.\n(c) Work out one charge for a machine hour, and from it a transfer price for a ${p1} and for a ${p2}, that would lead the managers to the best plan by themselves.\n(d) The managing director wants a simple rule: “Sister divisions first, outside customers after them.” What would this rule cost the company in a year, compared with the best plan? Recommend a policy.`,
      tables: [
        { caption: `Outside products of the ${x.shop} Division`, head: ['Product', 'Units sold a year', 'Hours per unit', 'Contribution per unit'], rows: [outA, outB].map((u) => [u.name, num(u.units), String(u.hours), inr(u.rate * u.hours)]) },
        { caption: 'Parts for the sister divisions', head: ['Buyer', 'Hours per unit', 'Marginal cost if made inside', 'Price paid outside'], rows: [[`${b1} Division`, String(one.hours), inr(v1), inr(o1)], [`${b2} Division`, String(two.hours), inr(v2), inr(o2)]] },
      ],
    },
    conventions: ['Outside customers take any number of units up to the present sales. Fixed cost does not change, and no more hours can be had.', 'Under the director’s rule, hours left after the sister divisions go to the better outside product first.'],
    checkpoints: [
      rupeeCheck('rate', 'Charge for a machine hour', rate, 'What does the use that gets only a part of its hours earn in an hour?', undefined, 0),
      rupeeCheck('rise', 'Rise in the profit of the company under the best plan', rise, 'Compare the worth of all hours in the plan with what the outside products earn now.'),
      rupeeCheck('one', `Transfer price of a ${p1}`, t1, 'Marginal cost, and the hours of the part at the hourly charge.', (o) => v1 + one.hours * (o.rate ?? 0)),
      rupeeCheck('two', `Transfer price of a ${p2}`, t2, 'Marginal cost, and the hours of the part at the hourly charge.', (o) => v2 + two.hours * (o.rate ?? 0)),
      rupeeCheck('lost', 'Yearly cost of the director’s rule, against the best plan', lost, 'Share the hours again with the two sister divisions served first.'),
    ],
    answer: [
      {
        text: '**(a) Worth of a machine hour**\nFor an outside product it is contribution ÷ hours. For a part it is what the company saves: (outside price − marginal cost) ÷ hours.',
        tables: [
          { caption: 'Four uses of an hour', head: ['Use', 'Worked from', 'Per hour (₹)', 'Rank'], rows: uses.map((u, i) => [u.name, i < 2 ? `${inr(u.rate * u.hours)} ÷ ${u.hours}` : `(${inr(i === 2 ? o1 : o2)} − ${inr(i === 2 ? v1 : v2)}) ÷ ${u.hours}`, num(u.rate), String(ranked.findIndex((r) => r.name === u.name) + 1)]) },
        ],
      },
      { text: '**(b) Best plan**', tables: [statement('Hours given in the order of rank', ['Per hour', 'Units', 'Hours', 'Worth (₹)'], [...rows(plan), ['**Total**', '–', '–', num(total), bestTotal]])] },
      { text: `The two outside products earn ${inr(now)} now, and ${num(idle)} hours earn nothing. Rise: ${inr(bestTotal)} − ${inr(now)} = **${inr(rise)}** a year.` },
      {
        text: `**(c) Charge for an hour, and transfer prices**\nThe last hours go to **${last.name}**, which gets only a part of what it could use. One more hour would earn ${inr(rate)} there. So each hour taken by anyone else gives up **${inr(rate)}**.\nPrice of a ${p1}: ${inr(v1)} + ${one.hours} × ${inr(rate)} = **${inr(t1)}**. This is ${word(one, t1, o1)}.\nPrice of a ${p2}: ${inr(v2)} + ${two.hours} × ${inr(rate)} = **${inr(t2)}**. This is ${word(two, t2, o2)}.`,
      },
      { text: '**(d) The director’s rule**', tables: [statement('Sister divisions first', ['Per hour', 'Units', 'Hours', 'Worth (₹)'], [...rows(first), ['**Total**', '–', '–', num(total), sumOf(first)]])] },
      {
        text: `Cost of the rule: ${inr(bestTotal)} − ${inr(sumOf(first))} = **${inr(lost)}** a year.\n**Recommendation.** Do not adopt the rule. It looks loyal, but it takes hours from work that is worth more to the company. Publish the charge of ${inr(rate)} for a machine hour and let each manager decide. ${last.sister ? `An outside order that earns the ${x.shop} Division more than this in an hour comes first, and one that earns less gives way. So the division has no reason to refuse a transfer.` : `The ${x.shop} Division then earns the same on an hour from a sister division as from its last outside order, so it has no reason to refuse either.`}\nWork the charge out again at least once a year, and when demand or outside prices change. Ask for proof of the outside orders and quotations, for the whole plan rests on them.${plan.some((u) => !u.sister && u.got < u.units) ? ' Before orders of outside customers are cut, think of the sales that may not come back.' : ''}`,
      },
    ],
    guide: [
      step(1, 'Contribution per hour for both outside products, and saving per hour for both parts'),
      step(1, 'Best plan with the hours given in the order of rank, the last use served in part'),
      step(1, `Rise of ${inr(rise)} in the profit of the company`),
      step(1, `Charge of ${inr(rate)} an hour, taken from the last use served`),
      step(1, `Transfer prices of ${inr(t1)} and ${inr(t2)}, each compared with the outside price`),
      step(1, `Cost of the director’s rule: ${inr(lost)}`),
      step(1, 'Recommends the hourly charge and not the rule, with a reason and one point beyond the figures'),
    ],
    watch: [
      'Rank by the worth of an hour, not of a unit.',
      'A part is worth what it saves: the outside price less the marginal cost. Its transfer price plays no role in the ranking.',
      'The idle hours are part of the total. Compare the new plan with what the hours earn today.',
      'A loyal rule is not always the best one. Give the figure that shows it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b] = (s.prompt.tables ?? []).map((t) => t.rows) as [string[][], string[][]];
  const n = (l: string, c: number) => printed(s, l, c)[0] ?? NaN;
  const need = [grab(s, /Division needs ([\d,]+)/), grab(s, /Division needs ([\d,]+) [a-z ]+\. The/)];
  const uses = [
    ...a.map((r) => ({ sister: 0, h: n(r[0] as string, 2), units: n(r[0] as string, 1), rate: n(r[0] as string, 3) / n(r[0] as string, 2) })),
    ...b.map((r, i) => ({ sister: 1, h: n(r[0] as string, 1), units: need[i] as number, rate: (n(r[0] as string, 3) - n(r[0] as string, 2)) / n(r[0] as string, 1) })),
  ];
  const total = grab(s, /has ([\d,]+) machine hours/);
  /** Worth of all the hours, and what one hour more would add. */
  const worth = (hours: number, first: (u: (typeof uses)[number]) => number) => {
    let left = hours;
    return [...uses].sort((x, y) => first(y) - first(x)).reduce((w, u) => {
      const take = Math.min(left, u.h * u.units);
      left -= take;
      return w + take * u.rate;
    }, 0);
  };
  const best = worth(total, (u) => u.rate);
  const now = uses.slice(0, 2).reduce((w, u) => w + u.h * u.units * u.rate, 0);
  const rate = worth(total + 1, (u) => u.rate) - best;
  const price = (i: number) => n(b[i]?.[0] as string, 2) + n(b[i]?.[0] as string, 1) * rate;
  return agrees(s, { rate, rise: best - now, one: price(0), two: price(1), lost: best - worth(total, (u) => u.sister * 1000 + u.rate) });
}

export const hoursUnit = wholeQuestion(unitsFor('K15')(1, 'Scarce hours, two customers and two sister divisions', 'Worth of an hour, the best plan, transfer prices from an hourly charge, and advice on a rule', { build, verify }));
