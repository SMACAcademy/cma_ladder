/** K14.d4: a service centre that charges two divisions, on actual cost per unit and on a two-part charge. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { rupeeCheck, statement } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, printed, step, unitsFor } from './kit';

const CENTRES = [
  { name: 'Steam Plant', one: 'unit of steam', many: 'units of steam', users: ['Dyeing', 'Finishing'], saves: 'shut valves early' },
  { name: 'Tool Room', one: 'hour', many: 'hours', users: ['Pressing', 'Casting'], saves: 'put off repairs of their dies' },
  { name: 'Data Centre', one: 'hour', many: 'hours', users: ['Retail', 'Wholesale'], saves: 'run fewer sales reports' },
  { name: 'Testing Laboratory', one: 'test', many: 'tests', users: ['Paints', 'Resins'], saves: 'test fewer batches' },
  { name: 'Vehicle Workshop', one: 'hour', many: 'hours', users: ['Haulage', 'Parcels'], saves: 'delay the service of their lorries' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, x] = [pickFirm(rng), rng.pick(CENTRES)];
  const [A, B] = x.users;
  const n = 500 * rng.int(4, 10);
  const s1 = 500 * rng.int(4, 12);
  const s2 = s1 - 500 * rng.int(1, 5);
  const [nb, sb] = [n + rng.pick([500, 1000]), s1 + rng.pick([0, 500])];
  const v = rng.step(40, 160, 10);
  const fixed = 60_000 * rng.int(8, 40);
  const over = 20_000 * rng.int(2, 8);
  if (s2 < 1000) return null;
  const old1 = n * v + (fixed * n) / (n + s1);
  const fair = (fixed * n) / (n + s2);
  const old2 = n * v + ((fixed + over) * n) / (n + s2);
  const [bySouth, byWaste] = [fair - (fixed * n) / (n + s1), (over * n) / (n + s2)];
  const fee = (fixed * nb) / (nb + sb);
  const bill = n * v + fee;
  if (!clean(old1, old2, bySouth, byWaste, fee, bill) || bySouth < 10_000) return null;

  return {
    prompt: {
      text: `The ${x.name} of ${firm} works for two divisions, ${A} and ${B}. Last year and this year it charged each ${x.one} at the actual average cost of the year. ${A} used the same amount in both years, yet its bill went up. Its manager says: “I am paying for other people’s decisions.”\n\n(a) What was ${A} charged in each year?\n(b) Split the rise in the bill of ${A} into the part caused by the smaller use of ${B} and the part caused by overspending of the ${x.name}.\n(c) What would ${A} be charged this year under a two-part charge: variable cost for each ${x.one} used, and the budgeted fixed cost shared on capacity booked?\n(d) Is the manager right? Say what the two-part charge does for the choices of ${A}, and who then bears the overspending.`,
      tables: [
        {
          caption: x.name,
          head: ['Figures', 'Last year', 'This year'],
          rows: [
            [`Used by ${A} (${x.many})`, num(n), num(n)],
            [`Used by ${B} (${x.many})`, num(s1), num(s2)],
            ['Actual fixed cost', inr(fixed), inr(fixed + over)],
            ['Budgeted fixed cost', inr(fixed), inr(fixed)],
          ],
        },
        { caption: 'Capacity booked for each year', head: ['Division', `Booked (${x.many})`], rows: [[A, num(nb)], [B, num(sb)]] },
      ],
    },
    conventions: [`Variable cost was ${inr(v)} for each ${x.one} in both years, as budgeted.`, `In part (b), take the effect of the smaller use of ${B} first, at the budgeted fixed cost.`],
    checkpoints: [
      rupeeCheck('one', `Charge to ${A} last year`, old1, 'Variable cost for its own use, and fixed cost in the ratio of use.'),
      rupeeCheck('two', `Charge to ${A} this year`, old2, 'Use the actual fixed cost and the use of this year.'),
      rupeeCheck('use', `Rise caused by the smaller use of ${B}`, bySouth, 'Share the same fixed cost on the use of each year.', (o) => n * v + fair - (o.one ?? 0)),
      rupeeCheck('waste', 'Rise caused by overspending', byWaste, 'It is the rest of the rise.', (o) => (o.two ?? 0) - (o.one ?? 0) - (o.use ?? 0)),
      rupeeCheck('bill', `Charge to ${A} under the two-part charge`, bill, 'Its own use at variable cost, and its share of budgeted fixed cost by booking.'),
    ],
    answer: [
      {
        text: '**(a) Charge at actual average cost**',
        tables: [
          statement(`Charge to ${A}`, ['Last year (₹)', 'This year (₹)'], [
            [`Variable cost, ${num(n)} × ${inr(v)}`, n * v, n * v],
            [`Fixed cost, ${num(n)}/${num(n + s1)} and ${num(n)}/${num(n + s2)}`, old1 - n * v, old2 - n * v],
            ['**Charge**', old1, old2],
          ]),
        ],
      },
      {
        text: `**(b) Why the bill rose by ${inr(old2 - old1)}**\nSmaller use of ${B}: ${inr(fixed)} × ${num(n)}/${num(n + s2)} = ${inr(fair)}, less ${inr(old1 - n * v)} last year = **${inr(bySouth)}**.\nOverspending: ${inr(over)} × ${num(n)}/${num(n + s2)} = **${inr(byWaste)}**.\nTogether ${inr(old2 - old1)}.`,
      },
      {
        text: `**(c) Two-part charge**\nFor use: ${num(n)} × ${inr(v)} = ${inr(n * v)}. For capacity: ${inr(fixed)} × ${num(nb)}/${num(nb + sb)} = ${inr(fee)}. Charge: **${inr(bill)}**, the same in both years.`,
      },
      {
        text: `**(d) Advice**\nThe manager is right. ${A} did nothing new, and its bill rose because ${B} used less and the ${x.name} spent more.\n**Choices.** At average cost, one more ${x.one} seems to cost ${A} far more than ${inr(v)}. Divisions may then ${x.saves}, though this saves the company only ${inr(v)} a time. Each cut also raises the rate for the others, so use can spiral down. With the two-part charge, one more ${x.one} costs ${A} ${inr(v)}, just what it costs the company.\n**Overspending.** The fee rests on the budget, so the ${inr(over)} stays in the results of the ${x.name}, whose manager can do something about it.\nThe fee also makes each division think before it books capacity. The bookings should be reviewed each year, so that no one pays for ever for a wrong estimate.`,
      },
    ],
    guide: [
      step(1, `Charge of ${inr(old1)} for last year`),
      step(1, `Charge of ${inr(old2)} for this year, at the actual fixed cost`),
      step(1, `${inr(bySouth)} caused by the smaller use of ${B}`),
      step(1, `${inr(byWaste)} caused by overspending`),
      step(1, `Two-part charge of ${inr(bill)}, with the fee on capacity booked`),
      step(1, `Manager is right; and one more ${x.one} should cost a division ${inr(v)}, as it costs the company`),
      step(1, `Overspending stays with the ${x.name}, as the fee rests on the budget`),
    ],
    watch: [
      'Share the fee on capacity booked, not on use.',
      'Under the two-part charge use the **budgeted** fixed cost. The actual figure would pass the overspending on again.',
      'Say what changes in the choices of a manager. That the bill is fairer is only half of the answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CENTRES.find((c) => s.prompt.text.startsWith(`The ${c.name} of`));
  if (!x) return false;
  const row = (l: string) => [printed(s, l, 1)[0] ?? NaN, printed(s, l, 2)[0] ?? NaN] as const;
  const [a, b] = [row(`Used by ${x.users[0]} (${x.many})`), row(`Used by ${x.users[1]} (${x.many})`)];
  const [actual, budget] = [row('Actual fixed cost'), row('Budgeted fixed cost')];
  const booked = x.users.map((u) => printed(s, u, 1)[0] ?? NaN) as [number, number];
  const v = Number((/cost was ₹ ([\d,]+)/.exec(s.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
  // Average cost of a unit in each year, times the use of the first division.
  const charge = (i: 0 | 1, f: number) => ((v * (a[i] + b[i]) + f) / (a[i] + b[i])) * a[i];
  const [one, two] = [charge(0, actual[0]), charge(1, actual[1])];
  const use = charge(1, budget[1]) - one;
  return agrees(s, { one, two, use, waste: two - one - use, bill: a[1] * v + budget[1] - (budget[1] * booked[1]) / (booked[0] + booked[1]) });
}

export const serviceUnit = unitsFor('K14')(4, 'Charging for a service centre', 'Two years’ bills at average cost, why the bill rose, a two-part charge, and advice', { build, verify });
