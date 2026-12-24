/**
 * C11.d1 to C11.d3: distributing overheads. d1 is a primary distribution followed by simultaneous
 * equations; d2 is repeated distribution set beside the direct method; d3 is the step method on given bases.
 */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { apportion, directDistribution, reciprocalTotals, repeatedDistribution, stepDistribution, type ServiceDept } from '@/engine/costing/overheads';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C11');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const bold = (xs: readonly string[]) => xs.map((x) => (x === '' ? '' : `**${x}**`));
const col = (s: DeskSheet, label: string, t = 0): number[] => (s.prompt.tables?.[t]?.rows.find((r) => r[0] === label) ?? []).slice(1).map((c) => (c === '—' ? 0 : Number(c.replace(/[₹, %]/g, ''))));
const namesOf = (s: DeskSheet, t = 0): string[] => (s.prompt.tables?.[t]?.head ?? []).slice(1);

const PRODUCTION: [string, string][] = [['Machining', 'Assembly'], ['Spinning', 'Weaving'], ['Casting', 'Finishing'], ['Mixing', 'Packing'], ['Pressing', 'Painting']];
const SERVICE: [string, string][] = [['Stores', 'Repairs'], ['Power House', 'Repairs'], ['Stores', 'Boiler House'], ['Canteen', 'Repairs']];

// ---------------------------------------------------------------- d1: primary distribution and equations

const ITEMS = [
  { name: 'Rent', basis: 'Floor area (sq. m)', short: 'Floor area' },
  { name: 'Staff welfare', basis: 'Number of employees', short: 'Employees' },
  { name: 'Depreciation of machines', basis: 'Value of machines (₹ lakh)', short: 'Machine value' },
  { name: 'Power', basis: 'Horse power hours', short: 'H.P. hours' },
] as const;

function drawPrimary(rng: Rng) {
  const service = rng.pick(SERVICE);
  const names = [...rng.pick(PRODUCTION), ...service];
  const first = rng.pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [30, 50, 20], [55, 20, 25]]) as [number, number, number];
  const second = rng.pick([[50, 40, 10], [30, 50, 20], [45, 45, 10], [60, 20, 20]]) as [number, number, number];
  const [s, t] = [1000 * rng.int(22, 48), 1000 * rng.int(20, 40)];
  const bases = [
    [rng.step(300, 700, 50), rng.step(250, 600, 50), rng.step(100, 200, 50), rng.step(50, 150, 50)],
    [rng.int(20, 60), rng.int(20, 60), rng.int(5, 15), rng.int(5, 15)],
    [rng.int(15, 40), rng.int(8, 25), rng.int(1, 4), rng.int(2, 6)],
    [100 * rng.int(40, 90), 100 * rng.int(20, 60), 100 * rng.int(2, 8), 100 * rng.int(4, 12)],
  ];
  const rates = [rng.step(15, 40, 5), rng.step(50, 150, 10), rng.step(400, 900, 50), rng.int(2, 5)];
  const costs = bases.map((b, i) => sum(b) * (rates[i] as number));
  const shares = bases.map((b, i) => b.map((x) => x * (rates[i] as number)));
  const shared = names.map((_, d) => sum(shares.map((x) => x[d] as number)));
  const primary = [0, 0, s - (t * second[2]) / 100, t - (s * first[2]) / 100];
  const allocated = names.map((_, d) => (d < 2 ? rng.step(18_000, 60_000, 500) : (primary[d] as number) - (shared[d] as number)));
  primary[0] = (allocated[0] as number) + (shared[0] as number);
  primary[1] = (allocated[1] as number) + (shared[1] as number);
  if (!clean(...allocated, ...costs) || allocated.some((x) => x < 2000)) return null;
  const S: ServiceDept = { name: names[2] as string, cost: primary[2] as number, gives: { p: first[0], q: first[1], [names[3] as string]: first[2] } };
  const U: ServiceDept = { name: names[3] as string, cost: primary[3] as number, gives: { p: second[0], q: second[1], [names[2] as string]: second[2] } };
  return { names, first, second, bases, costs, shares, allocated, primary, full: reciprocalTotals(S, U).map((x) => Math.round(x)) as [number, number] };
}

function buildEquations(rng: Rng): DeskSheet | null {
  const c = drawPrimary(rng);
  if (!c) return null;
  const [p, q, s, t] = c.names as [string, string, string, string];
  const [x, y] = c.full;
  const { primary } = c;
  const end = [0, 1].map((d) => (primary[d] as number) + (x * (c.first[d] as number) + y * (c.second[d] as number)) / 100) as [number, number];
  if (!clean(...end, (x * c.first[0]) / 100, (y * c.second[0]) / 100, (x * c.first[1]) / 100, (y * c.second[1]) / 100)) return null;
  const [k1, k2] = [c.first[2] / 100, c.second[2] / 100];
  const total = sum(c.allocated) + sum(c.costs);
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'p', label: `${p}: total after primary distribution`, unit: 'rupees', value: primary[0] as number, tolerance: 2, look: 'Start with the overheads allocated and add the share of each of the four common costs. All four departments are in every basis.' },
    { id: 's', label: `${s}: total after primary distribution`, unit: 'rupees', value: primary[2] as number, tolerance: 2, look: 'A service department also takes its share of rent, welfare, depreciation and power.' },
    { id: 't', label: `${t}: total after primary distribution`, unit: 'rupees', value: primary[3] as number, tolerance: 2, look: 'A service department also takes its share of rent, welfare, depreciation and power.' },
    {
      id: 'x', label: `Full cost of ${s}`, unit: 'rupees', value: x, tolerance: 2,
      look: `Full cost of ${s} = its primary total + ${c.second[2]}% of the full cost of ${t}. Put the second equation into the first.`,
      fromOwn: (own) => ((own.s ?? 0) + k2 * (own.t ?? 0)) / (1 - k1 * k2),
    },
    {
      id: 'y', label: `Full cost of ${t}`, unit: 'rupees', value: y, tolerance: 2,
      look: `Its primary total + ${c.first[2]}% of the full cost of ${s}.`,
      fromOwn: (own) => (own.t ?? 0) + k1 * (own.x ?? 0),
    },
    {
      id: 'end', label: `${p}: total after secondary distribution`, unit: 'rupees', value: end[0], tolerance: 3,
      look: `Apply ${c.first[0]}% and ${c.second[0]}% to the full costs, not to the primary totals.`,
      fromOwn: (own) => (own.p ?? 0) + ((own.x ?? 0) * c.first[0] + (own.y ?? 0) * c.second[0]) / 100,
    },
  ];

  const statement: Table = {
    caption: `Primary distribution of overheads, ${month} (₹)`,
    head: ['Item', 'Basis', 'Total', ...c.names],
    rows: [
      ['Overheads allocated', 'Actual', num(sum(c.allocated)), ...c.allocated.map(num)],
      ...ITEMS.map((it, i) => [it.name, it.short, num(c.costs[i] as number), ...(c.shares[i] as number[]).map(num)]),
      bold(['Total', '', num(total), ...primary.map(num)]),
    ],
  };
  const secondary: Table = {
    caption: 'Secondary distribution of overheads (₹)',
    head: ['Particulars', p, q, s, t],
    rows: [
      ['Total after primary distribution', ...primary.map(num)],
      [`${s}, full cost ${num(x)}`, num((x * c.first[0]) / 100), num((x * c.first[1]) / 100), `(${num(x)})`, num((x * c.first[2]) / 100)],
      [`${t}, full cost ${num(y)}`, num((y * c.second[0]) / 100), num((y * c.second[1]) / 100), num((y * c.second[2]) / 100), `(${num(y)})`],
      bold(['Total', num(end[0]), num(end[1]), 'Nil', 'Nil']),
    ],
  };

  return {
    prompt: {
      text: `${firm} has two production departments, ${p} and ${q}, and two service departments, ${s} and ${t}. In ${month} the costs common to all four were rent ${inr(c.costs[0] as number)}, staff welfare ${inr(c.costs[1] as number)}, depreciation of machines ${inr(c.costs[2] as number)} and power ${inr(c.costs[3] as number)}. Other figures are given below.\n\nPrepare:\n(a) a statement of primary distribution, and\n(b) a statement of secondary distribution, using simultaneous equations.`,
      tables: [
        {
          head: ['Particulars', ...c.names],
          rows: [
            ['Overheads allocated', ...c.allocated.map(inr)],
            ...ITEMS.map((it, i) => [it.basis, ...(c.bases[i] as number[]).map(num)]),
            [`Service of ${s}`, `${c.first[0]}%`, `${c.first[1]}%`, '—', `${c.first[2]}%`],
            [`Service of ${t}`, `${c.second[0]}%`, `${c.second[1]}%`, `${c.second[2]}%`, '—'],
          ],
        },
      ],
    },
    conventions: [
      'Rent is shared on floor area, staff welfare on the number of employees, depreciation on the value of machines and power on horse power hours.',
      'All four departments take a share of every common cost.',
    ],
    checkpoints,
    answer: [
      { text: '**(a) Primary distribution**', tables: [statement] },
      {
        text: [
          '**(b) Simultaneous equations**',
          `Let s be the full cost of ${s} and t the full cost of ${t}.`,
          `s = ${num(primary[2] as number)} + ${k2}t, and t = ${num(primary[3] as number)} + ${k1}s.`,
          `Putting the second into the first: s = ${num(primary[2] as number)} + ${k2} × ${num(primary[3] as number)} + ${Number(toDecimals(k1 * k2, 4))}s.`,
          `${Number(toDecimals(1 - k1 * k2, 4))}s = ${num((primary[2] as number) + k2 * (primary[3] as number))}, so s = ${inr(x)}.`,
          `t = ${num(primary[3] as number)} + ${k1} × ${num(x)} = ${inr(y)}.`,
        ].join('\n'),
        tables: [secondary],
      },
      { text: `Check: ${num(end[0])} + ${num(end[1])} = ${inr(total)}, the whole of the overheads.` },
    ],
    guide: [
      step(0.5, 'Overheads allocated entered for each department, with no sharing'),
      step(0.5, 'Rent shared on floor area among all four departments'),
      step(0.5, 'Staff welfare shared on the number of employees'),
      step(0.5, 'Depreciation shared on the value of machines'),
      step(0.5, 'Power shared on horse power hours'),
      step(1, `Primary totals: ${p} ${inr(primary[0] as number)}, ${q} ${inr(primary[1] as number)}, ${s} ${inr(primary[2] as number)}, ${t} ${inr(primary[3] as number)}`),
      step(1, 'Two equations, each with the department’s own cost and a percentage of the other’s full cost'),
      step(0.5, `Full cost of ${s} solved as ${inr(x)}`),
      step(0.5, `Full cost of ${t} solved as ${inr(y)}`),
      step(0.5, `Both full costs shared by the given percentages, and ${s} and ${t} closed`),
      step(0.5, `Final total of ${p}, ${inr(end[0])}`),
      step(0.5, `Final total of ${q}, ${inr(end[1])}`),
    ],
    watch: [
      'Write the basis beside every item. It earns marks even if a figure slips.',
      'Service departments share the common costs too. Leaving them out changes every later figure.',
      'Apply the percentages to the **full** costs found by the equations.',
      'Add the two final totals: they must give the overheads you began with.',
    ],
  };
}

/** From the printed table, with service sent round and round in place of algebra. */
function verifyEquations(s: DeskSheet): boolean {
  const own = col(s, 'Overheads allocated');
  const costs = [/rent ₹ ([\d,]+)/, /welfare ₹ ([\d,]+)/, /machines ₹ ([\d,]+)/, /power ₹ ([\d,]+)/].map((re) => Number((re.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, '')));
  const primary = own.map((o, d) => o + sum(ITEMS.map((it, i) => ((costs[i] as number) * (col(s, it.basis)[d] as number)) / sum(col(s, it.basis)))));
  const names = namesOf(s);
  const [one, two] = [col(s, `Service of ${names[2]}`), col(s, `Service of ${names[3]}`)];
  let [x, y] = [primary[2] as number, primary[3] as number];
  for (let i = 0; i < 80; i++) [x, y] = [(primary[2] as number) + (y * (two[2] as number)) / 100, (primary[3] as number) + (x * (one[3] as number)) / 100];
  const near = (v: number) => (Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v);
  return agrees(s, {
    p: near(primary[0] as number), s: near(primary[2] as number), t: near(primary[3] as number), x: near(x), y: near(y),
    end: near((primary[0] as number) + (x * (one[0] as number) + y * (two[0] as number)) / 100),
  });
}

export const equationsUnit = unitOf(1, 'Primary distribution and simultaneous equations', 'Two statements of distribution, with the equations between them', { build: buildEquations, verify: verifyEquations });

// ---------------------------------------------------------------- d2: repeated distribution and the direct method

const THREE = [['Cutting', 'Welding', 'Painting'], ['Mixing', 'Baking', 'Packing'], ['Turning', 'Grinding', 'Assembly'], ['Moulding', 'Pressing', 'Finishing']];
/** Balances below this go to the production departments only. */
const STOP = 20;

function buildRepeated(rng: Rng): DeskSheet | null {
  const names = rng.pick(THREE);
  const [s, t] = rng.pick(SERVICE);
  const first = rng.pick([[40, 30, 20, 10], [30, 25, 25, 20], [35, 25, 30, 10], [20, 40, 20, 20], [50, 20, 10, 20]]);
  const second = rng.pick([[30, 40, 20, 10], [40, 20, 20, 20], [25, 35, 30, 10], [30, 30, 20, 20], [20, 25, 35, 20]]);
  const pool = [first, second].map((x) => 100 - (x[3] as number)) as [number, number];
  const [own, other] = [pool[0] * rng.step(200, 520, 10), pool[1] * rng.step(150, 420, 10)];
  const primary = names.map(() => rng.step(38_000, 96_000, 100));
  const production = Object.fromEntries(names.map((x, i) => [x, primary[i] as number]));
  const gives = (xs: number[], to: string) => ({ ...Object.fromEntries(names.map((x, i) => [x, xs[i] as number])), [to]: xs[3] as number });
  const S: ServiceDept = { name: s, cost: own, gives: gives(first, t) };
  const U: ServiceDept = { name: t, cost: other, gives: gives(second, s) };
  const { rounds, production: end } = repeatedDistribution(production, S, U, STOP);
  const direct = directDistribution(production, [S, U]);
  if (rounds.length < 4 || rounds.length > 8) return null;
  const ends = names.map((x) => end[x] as number);
  const directs = names.map((x) => Math.round(direct[x] as number));
  if (!clean(...ends, ...directs) || Math.abs((directs[0] as number) - (ends[0] as number)) < 30) return null;
  const [t1, s2] = [(rounds[1] as { amount: number }).amount, (rounds[2] as { amount: number }).amount];
  const [k1, k2] = [(first[3] as number) / 100, (second[3] as number) / 100];
  const total = sum(primary) + own + other;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const gap = (directs[0] as number) - (ends[0] as number);

  const checkpoints: Checkpoint[] = [
    { id: 't1', label: `${t}: amount shared out the first time`, unit: 'rupees', value: t1, tolerance: 1, look: `Its own overheads and ${first[3]}% of ${s}, which is closed first.` },
    { id: 's2', label: `${s}: balance to be shared the second time`, unit: 'rupees', value: s2, tolerance: 1, look: `${second[3]}% of everything ${t} shared out.`, fromOwn: (o) => (o.t1 ?? 0) * k2 },
    ...names.map((x, i): Checkpoint => ({
      id: `e${i}`, label: `${x}: total by repeated distribution`, unit: 'rupees', value: ends[i] as number, tolerance: 5,
      look: `Add every share from ${s} and ${t}, in all the rounds, to the primary total.`,
      fromOwn: (o) => (primary[i] as number) + ((first[i] as number) * (own + (o.s2 ?? 0) / (1 - k1 * k2)) + ((second[i] as number) * (o.t1 ?? 0)) / (1 - k1 * k2)) / 100,
    })),
    { id: 'd0', label: `${names[0]}: total by the direct method`, unit: 'rupees', value: directs[0] as number, tolerance: 2, look: `Share ${s} on ${first.slice(0, 3).join(' : ')} and ${t} on ${second.slice(0, 3).join(' : ')} among the production departments only.` },
  ];

  const all = [...names, s, t];
  const share = (r: (typeof rounds)[number], x: string) => (x === r.from ? `(${num(r.amount)})` : r.shares[x] === undefined ? '—' : num(r.shares[x]));
  const repeated: Table = {
    caption: 'Repeated distribution (₹)',
    head: ['Particulars', ...all],
    rows: [
      ['Primary total', ...primary.map(num), num(own), num(other)],
      ...rounds.map((r) => [`${r.from} shared`, ...all.map((x) => share(r, x))]),
      bold(['Total', ...ends.map(num), 'Nil', 'Nil']),
    ],
  };
  const straight = (cost: number, xs: number[], p: number) => names.map((_, i) => num((cost * (xs[i] as number)) / p));
  const directTable: Table = {
    caption: 'Direct method (₹)',
    head: ['Particulars', ...names],
    rows: [
      ['Primary total', ...primary.map(num)],
      [`${s}, ${first.slice(0, 3).join(' : ')}`, ...straight(own, first, pool[0])],
      [`${t}, ${second.slice(0, 3).join(' : ')}`, ...straight(other, second, pool[1])],
      bold(['Total', ...directs.map(num)]),
    ],
  };

  return {
    prompt: {
      text: `The overheads of ${firm} for ${month}, after primary distribution, and the use made of its two service departments are given below.\n\n(a) Share the service costs by repeated distribution. Close ${s} first. (5 marks)\n(b) Find the totals by the direct method as well, and say why the total of ${names[0]} differs. (2 marks)`,
      tables: [
        {
          head: ['Particulars', ...all],
          rows: [
            ['Overheads', ...primary.map(inr), inr(own), inr(other)],
            [`Service of ${s}`, ...first.slice(0, 3).map((x) => `${x}%`), '—', `${first[3]}%`],
            [`Service of ${t}`, ...second.slice(0, 3).map((x) => `${x}%`), `${second[3]}%`, '—'],
          ],
        },
      ],
    },
    conventions: [
      `Take each share to the nearest rupee. Let ${names[0]} take any small difference, so that each line adds up.`,
      `When a balance to be shared is below ${inr(STOP)}, share it among the three production departments only.`,
    ],
    checkpoints,
    answer: [
      { text: '**(a) Repeated distribution**', tables: [repeated] },
      { text: `Check: ${ends.map(num).join(' + ')} = ${inr(total)}, the total of the overheads given.` },
      {
        text: '**(b) Direct method**',
        tables: [directTable],
      },
      {
        text: `By the direct method ${names[0]} bears ${inr(Math.abs(gap))} ${gap > 0 ? 'more' : 'less'}. That method ignores the service that ${s} and ${t} give each other. Under repeated distribution a part of each cost first passes to the other service department and is then shared in that department’s ratio.`,
      },
    ],
    guide: [
      step(1, `${s} closed first, with ${inr((rounds[0] as { shares: Record<string, number> }).shares[t] as number)} passed to ${t}`),
      step(1, `${t} shared out as ${inr(t1)}, its own cost and the charge from ${s}`),
      step(1, `${inr(s2)} sent back to ${s} and shared again by the same percentages`),
      step(0.5, 'Work carried on until the balance is negligible, and the last balance given to production departments'),
      step(1, `Totals of ${names.map((x, i) => `${x} ${inr(ends[i] as number)}`).join(', ')}`),
      step(0.5, `The three totals add up to ${inr(total)}`),
      step(1, `Direct method: both service costs shared among the production departments only, ${names[0]} ${inr(directs[0] as number)}`),
      step(1, 'Reason: the direct method ignores service between the two service departments'),
    ],
    watch: [
      `${t} shares out what it received as well as its own cost.`,
      'Put the amount shared out in brackets in its own column, so that every line adds to nil.',
      'In the direct method the ratio is that of the production departments alone. Do not take the printed percentages of the whole cost.',
    ],
  };
}

function verifyRepeated(s: DeskSheet): boolean {
  const names = namesOf(s);
  const start = col(s, 'Overheads');
  const gives = [col(s, `Service of ${names[3]}`), col(s, `Service of ${names[4]}`)];
  const held = [...start];
  const seen: number[] = [];
  for (let turn = 0; turn < 40; turn++) {
    const from = 3 + (turn % 2);
    const g = gives[turn % 2] as number[];
    const amount = held[from] as number;
    seen.push(amount);
    const last = turn > 1 && amount < 20;
    const base = last ? sum(g.slice(0, 3)) : 100;
    const shares = g.map((x, i) => (last && i > 2 ? 0 : Math.round((amount * x) / base + 1e-9)));
    shares[0] = amount - sum(shares.slice(1));
    held[from] = 0;
    shares.forEach((x, i) => (held[i] = (held[i] as number) + x));
    if (last) break;
  }
  if (held[3] !== 0 || held[4] !== 0) return false;
  const [g, h] = gives as [number[], number[]];
  const d0 = (start[0] as number) + ((start[3] as number) * (g[0] as number)) / sum(g.slice(0, 3)) + ((start[4] as number) * (h[0] as number)) / sum(h.slice(0, 3));
  return agrees(s, { t1: seen[1] as number, s2: seen[2] as number, e0: held[0] as number, e1: held[1] as number, e2: held[2] as number, d0: Math.round(d0) });
}

export const repeatedUnit = unitOf(2, 'Repeated distribution beside the direct method', 'A repeated distribution, the totals by the direct method and one reason', { build: buildRepeated, verify: verifyRepeated });

// ---------------------------------------------------------------- d3: the step method

const FIRST = 'Canteen';
const SECOND = 'Power House';
const THIRD = 'Repairs';

function buildStep(rng: Rng): DeskSheet | null {
  const [p, q] = rng.pick(PRODUCTION);
  const all = [p, q, FIRST, SECOND, THIRD];
  const staff = [rng.step(40, 120, 10), rng.step(30, 100, 10), rng.step(6, 12, 2), rng.step(10, 20, 5), rng.step(10, 30, 5)] as const;
  const units = [100 * rng.int(50, 120), 100 * rng.int(30, 90), 100 * rng.int(2, 8), 100 * rng.int(1, 5), 100 * rng.int(5, 15)] as const;
  const hours = [rng.step(200, 600, 20), rng.step(100, 400, 20)] as const;
  const [a, b, d] = [rng.step(60, 180, 10), rng.int(3, 8), rng.step(40, 120, 5)];
  const canteen = a * (staff[0] + staff[1] + staff[3] + staff[4]);
  const power = b * (units[0] + units[1] + units[4]);
  const repairs = d * (hours[0] + hours[1]);
  const own = [rng.step(40_000, 99_000, 500), rng.step(35_000, 90_000, 500), canteen, power - a * staff[3], repairs - a * staff[4] - b * units[4]];
  if (!clean(...own) || (own[3] as number) < 5000 || (own[4] as number) < 3000) return null;
  const work = stepDistribution({ [p]: own[0] as number, [q]: own[1] as number }, [
    { name: FIRST, cost: canteen, gives: { [p]: staff[0], [q]: staff[1], [SECOND]: staff[3], [THIRD]: staff[4] } },
    { name: SECOND, cost: own[3] as number, gives: { [p]: units[0], [q]: units[1], [THIRD]: units[4] } },
    { name: THIRD, cost: own[4] as number, gives: { [p]: hours[0], [q]: hours[1] } },
  ]);
  const [endP, endQ] = [Math.round(work.production[p] as number), Math.round(work.production[q] as number)];
  const total = sum(own);
  const fromC = apportion(canteen, { p: staff[0], q: staff[1], s: staff[3], t: staff[4] });
  const [cp, cq, cs, ct] = ['p', 'q', 's', 't'].map((k) => Math.round(fromC[k] as number)) as [number, number, number, number];
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const unitsServed = units[0] + units[1] + units[4];
  const hoursAll = hours[0] + hours[1];

  const checkpoints: Checkpoint[] = [
    { id: 'c', label: `${FIRST}: charge to ${SECOND}`, unit: 'rupees', value: cs, tolerance: 1, look: 'Share the Canteen on the employees of the four departments it serves. Its own employees are left out.' },
    { id: 's', label: `${SECOND}: amount to be shared out`, unit: 'rupees', value: power, tolerance: 1, look: `Its own overheads and its charge from the ${FIRST}.`, fromOwn: (o) => (own[3] as number) + (o.c ?? 0) },
    {
      id: 't', label: `${THIRD}: amount to be shared out`, unit: 'rupees', value: repairs, tolerance: 2,
      look: `Its own overheads, its charge from the ${FIRST} and its charge from the ${SECOND}.`,
      fromOwn: (o) => (own[4] as number) + ct + ((o.s ?? 0) * units[4]) / unitsServed,
    },
    {
      id: 'p', label: `${p}: total overhead`, unit: 'rupees', value: endP, tolerance: 3, look: 'Primary total and three charges. Each has its own basis.',
      fromOwn: (o) => (own[0] as number) + cp + ((o.s ?? 0) * units[0]) / unitsServed + ((o.t ?? 0) * hours[0]) / hoursAll,
    },
    {
      id: 'q', label: `${q}: total overhead`, unit: 'rupees', value: endQ, tolerance: 3, look: 'Primary total and three charges. Each has its own basis.',
      fromOwn: (o) => (own[1] as number) + cq + ((o.s ?? 0) * units[1]) / unitsServed + ((o.t ?? 0) * hours[1]) / hoursAll,
    },
  ];

  return {
    prompt: {
      text: `${firm} has two production departments, ${p} and ${q}, and three service departments. The ${FIRST} serves every department. The ${SECOND} supplies electricity to all but the ${FIRST}. ${THIRD} works only for the production departments. Figures for ${month} are given below.\n\n(a) Say in which order the service departments should be closed under the step method, and why. (1½ marks)\n(b) Prepare the statement of secondary distribution by the step method. (5½ marks)`,
      tables: [
        {
          head: ['Particulars', ...all],
          rows: [
            ['Overheads after primary distribution', ...own.map(inr)],
            ['Number of employees', ...staff.map(num)],
            ['Units of electricity used', num(units[0]), num(units[1]), '—', num(units[3]), num(units[4])],
            ['Repair hours', num(hours[0]), num(hours[1]), '—', '—', '—'],
          ],
        },
      ],
    },
    conventions: [
      `The ${FIRST} is shared on the number of employees, the ${SECOND} on units of electricity and ${THIRD} on repair hours.`,
      'A department is not charged with its own service, and a closed department receives no further charge.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Order of closing**',
          `The ${FIRST} first, then the ${SECOND}, then ${THIRD}. Under the step method the department that serves the largest number of others is closed first, so that most of the service between service departments is counted. The ${FIRST} serves four departments, the ${SECOND} three, and ${THIRD} only the two production departments.`,
        ].join('\n'),
      },
      {
        text: '**(b) Secondary distribution by the step method**',
        tables: [
          {
            caption: `Secondary distribution, ${month} (₹)`,
            head: ['Particulars', 'Basis', ...all],
            rows: [
              ['Primary total', '—', ...own.map(num)],
              [`${FIRST} shared`, `Employees ${[staff[0], staff[1], staff[3], staff[4]].join(' : ')}`, num(cp), num(cq), `(${num(canteen)})`, num(cs), num(ct)],
              [`${SECOND} shared`, `Units ${[units[0], units[1], units[4]].map(num).join(' : ')}`, num(b * units[0]), num(b * units[1]), '—', `(${num(power)})`, num(b * units[4])],
              [`${THIRD} shared`, `Hours ${hours.join(' : ')}`, num(d * hours[0]), num(d * hours[1]), '—', '—', `(${num(repairs)})`],
              bold(['Total', '', num(endP), num(endQ), 'Nil', 'Nil', 'Nil']),
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. ${FIRST}: ${inr(canteen)} ÷ ${num(canteen / a)} employees = ${inr(a)} each.`,
          `2. ${SECOND}: ${inr(own[3] as number)} + ${inr(cs)} = ${inr(power)}; ÷ ${num(unitsServed)} units = ${inr(b)} a unit. Its own ${num(units[3])} units are left out.`,
          `3. ${THIRD}: ${inr(own[4] as number)} + ${inr(ct)} + ${inr(b * units[4])} = ${inr(repairs)}; ÷ ${num(hoursAll)} hours = ${inr(d)} an hour.`,
          `4. Check: ${num(endP)} + ${num(endQ)} = ${inr(total)}, the total of the overheads given.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Part (a): order ${FIRST}, ${SECOND}, ${THIRD}`),
      step(1, 'Part (a): reason, that the department serving the most others is closed first'),
      step(1, `${FIRST} shared on employees, with its own employees left out`),
      step(0.5, `${SECOND} brought to ${inr(power)} by the charge from the ${FIRST}`),
      step(1, `${SECOND} shared on units among three departments, with its own units left out`),
      step(0.5, `${THIRD} brought to ${inr(repairs)} by the two charges it received`),
      step(1, `${THIRD} shared on repair hours between the production departments`),
      step(0.5, `Total of ${p}, ${inr(endP)}`),
      step(0.5, `Total of ${q}, ${inr(endQ)}`),
      step(0.5, `The two totals add up to ${inr(total)}`),
    ],
    watch: [
      'The table prints the employees of the Canteen and the units used by the Power House itself. They are there to test you: leave them out.',
      'Bring down the new balance of each service department before you share it.',
      'Once a department is closed, write nothing more in its column.',
    ],
  };
}

function verifyStep(s: DeskSheet): boolean {
  const held = col(s, 'Overheads after primary distribution');
  const charges: number[][] = [];
  [col(s, 'Number of employees'), col(s, 'Units of electricity used'), col(s, 'Repair hours')].forEach((basis, i) => {
    const from = 2 + i;
    const weights = basis.map((x, d) => (d < 2 || d > from ? x : 0));
    const amount = held[from] as number;
    const given = weights.map((w) => (amount * w) / sum(weights));
    given.forEach((x, d) => (held[d] = (held[d] as number) + x));
    charges.push([amount, ...given]);
  });
  const whole = (x: number | undefined) => Math.round((x ?? NaN) * 1e6) / 1e6;
  return agrees(s, { c: whole(charges[0]?.[4]), s: whole(charges[1]?.[0]), t: whole(charges[2]?.[0]), p: whole(held[0]), q: whole(held[1]) });
}

export const stepUnit = unitOf(3, 'The step method with three service departments', 'The order of closing with its reason, and a statement by the step method', { build: buildStep, verify: verifyStep });
