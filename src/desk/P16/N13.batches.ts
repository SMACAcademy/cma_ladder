/** N13.d2: make or buy for three unequal batches, and why buying only the dear first batch does not help. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';
import { MODEL, factor, factorTable, f3, hoursFor, isClean, readHours } from './N13.kit';

/** Who needs which vehicle for its own work. */
const USERS = [
  ['takes guests across the backwaters', 'houseboat', 'houseboats'], ['runs fairs in many towns', 'carousel', 'carousels'],
  ['lets boats to fishermen', 'fishing boat', 'fishing boats'], ['runs the rescue service of several harbours', 'rescue boat', 'rescue boats'],
  ['brings doctors to villages', 'mobile clinic', 'mobile clinics'], ['lends books in villages', 'library van', 'library vans'],
] as const;

function build(rng: Rng): DeskSheet | null {
  const [work, one, many] = rng.pick(USERS);
  const rate = rng.pick([70, 75, 80, 85] as const);
  const first = rng.step(1000, 4000, 500);
  const [a, b, c] = [rng.int(2, 4), rng.int(2, 6), rng.int(3, 7)];
  if (a === b || b === c || a === c) return null;
  const all = a + b + c;
  const T = (n: number) => hoursFor(first, n, rate);
  if (!isClean(T(a), T(a + b), T(all), T(b + c))) return null;
  const hours = [T(a), T(a + b) - T(a), T(all) - T(a + b)] as const;
  const material = rng.step(150_000, 900_000, 10_000);
  const hour = rng.step(180, 400, 20);
  const tools = rng.step(100_000, 900_000, 20_000);
  const buildAll = all * material + T(all) * hour + tools;
  const buy = Math.round(((buildAll / all) * rng.pick([0.9, 0.93, 0.96, 0.98, 1.03, 1.05, 1.08, 1.12])) / 1000) * 1000;
  const sizes = [a, b, c] as const;
  const own = sizes.map((n, i) => n * material + (hours[i] as number) * hour);
  // The manager has a point only if the first batch is dearer to build than to buy, and the last one is cheaper.
  if ((own[0] as number) <= a * buy * 1.02 || (own[2] as number) >= c * buy * 0.98) return null;
  const plan = a * buy + (b + c) * material + T(b + c) * hour + tools;
  const buyAll = all * buy;
  const best = Math.min(buildAll, buyAll);
  const make = buildAll < buyAll;
  // No other mixture may win either: whichever batches are built, they come first on the curve.
  const mixture = (n: number) => n * material + first * n * factor(n, rate) * hour + tools + (all - n) * buy;
  if ([a, b, c, a + b, a + c, b + c].some((n) => mixture(n) <= best + 5000)) return null;
  if (Math.abs(buildAll - buyAll) < 30_000) return null;
  const firm = pickFirm(rng);

  return {
    prompt: {
      text: `${firm} ${work} and needs ${all} ${many} of a new kind for itself: ${a} in the first year, ${b} in the second and ${c} in the third. Its own workshop could build them, with one team that stays together. The first ${one} would take ${num(first)} hours, and a learning curve of ${rate}% is expected. A supplier offers to deliver any number of them, at a fixed ${inr(buy)} each.\n\nThe workshop manager says: “The first batch is cheaper to buy, and the last one is cheaper to build. So let us buy the first batch and build the other two.”\n\n(a) Work out the hours for each of the three batches if the workshop builds all of them.\n(b) Compare for all ${all}: build all, buy all, and the manager’s plan.\n(c) Advise the firm, and show the manager the slip in the plan.`,
      tables: [
        {
          head: ['Cost in the workshop', 'Amount'],
          rows: [
            [`Material for each ${one}`, inr(material)],
            ['Wages and variable overhead of an hour', inr(hour)],
            ['Special tools, bought once if anything is built', inr(tools)],
          ],
        },
        factorTable([a, a + b, b + c, all], [rate]),
      ],
    },
    conventions: [MODEL, 'Use the factors of the table. The hours are paid only if the workshop builds. Quality is the same, and interest is left out. A batch is built or bought as a whole.'],
    checkpoints: [
      plainCheck('h2', 'Hours for the second batch', hours[1], `Total for ${a + b}, less the total for the first ${a}.`),
      plainCheck('h3', 'Hours for the third batch', hours[2], `Total for all ${all}, less the total for ${a + b}.`),
      rupeeCheck('make', `Cost to build all ${all}`, buildAll, 'Material, hours of the three batches, and the tools once.', (o) => all * material + (T(a) + (o.h2 ?? 0) + (o.h3 ?? 0)) * hour + tools),
      rupeeCheck('plan', 'Cost of the manager’s plan', plan, 'If the first batch is bought, nobody has learned anything when the second one begins.'),
      rupeeCheck('gain', 'What your advice saves against the manager’s plan', plan - best, 'Plan less the cheapest way.', (o) => (o.plan ?? 0) - Math.min(o.make ?? 0, buyAll)),
    ],
    answer: [
      {
        text: '**(a) Hours for each batch**',
        tables: [
          {
            caption: `All ${all} built in the workshop, ${rate}% curve`,
            head: ['Batch', 'Total up to its end', 'Hours of the batch', 'Hours for each'],
            rows: [
              [`First ${a}`, `${num(first)} × ${f3(factor(a, rate))} × ${a} = ${num(T(a))}`, `**${num(hours[0])}**`, num(Math.round(hours[0] / a))],
              [`Next ${b}`, `${num(first)} × ${f3(factor(a + b, rate))} × ${a + b} = ${num(T(a + b))}`, `**${num(hours[1])}**`, num(Math.round(hours[1] / b))],
              [`Last ${c}`, `${num(first)} × ${f3(factor(all, rate))} × ${all} = ${num(T(all))}`, `**${num(hours[2])}**`, num(Math.round(hours[2] / c))],
            ],
          },
        ],
      },
      {
        text: `**(b) Three ways**\nIn the manager’s plan the workshop builds ${b + c}, but it begins with number 1. Hours: ${num(first)} × ${f3(factor(b + c, rate))} × ${b + c} = ${num(T(b + c))}. That is ${num(T(b + c) - hours[1] - hours[2])} more than for the same two batches in part (a).`,
        tables: [
          {
            caption: `Cost of ${all} ${many} (₹)`,
            head: ['Particulars', 'Build all', 'Buy all', 'Manager’s plan'],
            rows: [
              ['Material', num(all * material), '—', num((b + c) * material)],
              [`Hours × ${hour}`, num(T(all) * hour), '—', num(T(b + c) * hour)],
              ['Special tools', num(tools), '—', num(tools)],
              ['Supplier', '—', num(buyAll), num(a * buy)],
              ['**Total**', `**${num(buildAll)}**`, `**${num(buyAll)}**`, `**${num(plan)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**(c) Advice**',
          make
            ? `1. **Build all ${all}.** This costs ${inr(buyAll - buildAll)} less than to buy all of them, and ${inr(plan - best)} less than the manager’s plan.`
            : `1. **Buy all ${all}.** This costs ${inr(buildAll - buyAll)} less than to build all of them, and ${inr(plan - best)} less than the manager’s plan.`,
          `2. **The slip:** it is true that the first batch is dearer to build: ${inr(own[0] as number)} without the tools, against ${inr(a * buy)} from the supplier. The last batch is cheaper: ${inr(own[2] as number)} against ${inr(c * buy)}. But the last batch is cheap **because** the first one was built. Who buys the first batch buys the learning away as well.`,
          '3. **Why no mixture helps:** each further one that is built takes fewer hours than the one before, while the supplier’s price stays the same. The tools are paid for with the first one. So if it pays to begin at all, it pays to go on to the end.',
          make
            ? '4. **What to watch:** the saving comes late. If the need of the third year falls away, or if the team breaks up, the first batches were too dear. Test the rate on the first few.'
            : `4. **What could change this:** a lower price for material, a further need after the third year, or a price of the supplier above ${inr(Math.ceil(buildAll / all))} for each.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Hours of the first batch: ${num(hours[0])}`),
      step(1, `Hours of the other two: ${num(hours[1])} and ${num(hours[2])}`),
      step(1, `Build all: ${inr(buildAll)}`),
      step(0.5, `Buy all: ${inr(buyAll)}`),
      step(0.5, `Manager’s plan: ${num(T(b + c))} hours, from number 1 on`),
      step(1, `Cost of the manager’s plan: ${inr(plan)}`),
      step(1, `Advice: ${make ? 'build' : 'buy'} all, with the saving`),
      step(1, 'The slip: the last batch is cheap because the first one was built'),
      step(0.5, 'One thing that could change the answer'),
    ],
    watch: [
      'Each batch is the difference of two totals.',
      'If the first batch is bought, the workshop starts at number 1 with the second.',
      'The tools are bought once, however many are built.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const first = grab(s, /would take ([\d,]+) hours/);
  const [a, b, c] = [grab(s, /itself: (\d+) in/), grab(s, /first year, (\d+) in/), grab(s, /second and (\d+) in/)];
  const buy = grab(s, /a fixed ₹ ([\d,]+) each/);
  const [material, hour, tools] = [0, 1, 2].map((r) => at(s, 0, r, 1)) as [number, number, number];
  const H = readHours(s, 1, 1, first);
  const all = a + b + c;
  const cost = (built: number) => (built === 0 ? 0 : built * material + H(built) * hour + tools) + (all - built) * buy;
  const best = Math.min(cost(0), cost(all));
  const text = allText(s);
  if (cost(b + c) <= best || (best === cost(all)) !== /\*\*Build all/.test(text) || (best === cost(0)) !== /1\. \*\*Buy all/.test(text)) return false;
  return agrees(s, { h2: H(a + b) - H(a), h3: H(all) - H(a + b), make: cost(all), plan: cost(b + c), gain: cost(b + c) - best });
}

export const batchesUnit = unitsFor('N13')(2, 'Buy the dear batch, build the cheap ones?', 'Hours of three unequal batches, make or buy, a mixed plan that loses the learning, and advice', { build: patient(build, 4000), verify });
