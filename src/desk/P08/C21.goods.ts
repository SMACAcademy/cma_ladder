/** C21.d1: operating cost statement of a truck, cost of a tonne-km, and the freight to charge. */
import { absoluteTonneKm } from '@/engine/costing/service';
import type { Rng } from '@/generators/rng';
import { ABSOLUTE_IS, pickCarrier } from '@/generators/C/C21.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, head, line, near, read, unitOf } from './C21.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

/** Cost of a tonne-km, profit on freight, and the freight that follows, all exact. */
const PRICES = [
  [3, 25, 4], [4, 20, 5], [5, 50, 10], [6, 25, 8], [6, 40, 10], [7, 30, 10], [8, 20, 10], [10, 50, 20], [9, 10, 10], [9, 25, 12], [12, 20, 15], [12, 25, 16], [14, 30, 20], [15, 25, 20], [16, 20, 20], [18, 25, 24], [20, 20, 25],
] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCarrier(rng);
  const [km, days] = [10 * rng.int(6, 14), rng.pick([24, 25, 26])];
  const [out, back] = [rng.int(9, 16), rng.int(2, 6)];
  const distance = 2 * km * days;
  const units = absoluteTonneKm([{ km, tonnes: out }, { km, tonnes: back }]) * days;
  const life = rng.pick([8, 10]);
  const dep = 500 * rng.int(28, 48);
  const scrap = 50_000 * rng.int(3, 7);
  const cost = dep * 12 * life + scrap;
  const [driver, cleaner] = [near(rng, 22_000, 3000, 500), near(rng, 12_000, 2000, 500)];
  const [insurance, tax] = [near(rng, 4500, 800, 100), near(rng, 2200, 500, 100)];
  const [kmpl, price] = [rng.pick([4, 5]), rng.int(88, 98)];
  const diesel = (distance / kmpl) * price;
  const oil = near(rng, 3000, 800, 100);
  const standing = driver + cleaner + insurance + tax + dep;
  // Repairs and tyres are the rest of a total that gives a whole number of rupees for a tonne-km.
  const fits = PRICES.filter(([c]) => {
    const rest = units * c - standing - diesel - oil;
    return rest > 5000 && rest < 36_000;
  });
  if (fits.length === 0) return null;
  const [each, pct, freight] = rng.pick(fits);
  const total = units * each;
  const repairs = total - standing - diesel - oil;
  const full = freight * out * km;
  if (!clean(diesel, repairs, units, full)) return null;

  const checkpoints: Checkpoint[] = [
    { id: 'standing', label: 'Standing charges of the month', unit: 'rupees', value: standing, tolerance: 1, look: 'Turn yearly amounts into months. Depreciation is cost less scrap value, spread over the life.' },
    { id: 'running', label: 'Running charges of the month', unit: 'rupees', value: diesel + oil, tolerance: 1, look: 'Kilometres of both ways ÷ km to a litre × price, and the oil.' },
    { id: 'total', label: 'Operating cost of the month', unit: 'rupees', value: total, tolerance: 1, look: 'Standing, maintenance and running charges together.', fromOwn: (own) => (own.standing ?? 0) + (own.running ?? 0) + repairs },
    { id: 'units', label: 'Absolute tonne-km of the month', unit: 'units', value: units, tolerance: 1, look: 'Load × distance for each way, added, × days.' },
    { id: 'each', label: 'Cost of one tonne-km', unit: 'rupees', value: each, tolerance: 0.05, look: 'Operating cost ÷ tonne-km.', fromOwn: (own) => (own.total ?? 0) / (own.units ?? 1) },
    { id: 'freight', label: 'Freight for one tonne-km', unit: 'rupees', value: freight, tolerance: 0.05, look: 'Profit is a percentage of freight. Divide the cost by what is left of 100%.', fromOwn: (own) => ((own.each ?? 0) * 100) / (100 - pct) },
  ];
  return {
    prompt: {
      text: `${firm} runs one truck between a factory and a port ${km} km away. It makes one round trip a day on ${days} days of the month. It takes ${out} tonnes to the port and brings ${back} tonnes back. The truck cost ${inr(cost)}. It will last ${life} years and then be sold for ${inr(scrap)}. It runs ${kmpl} km on a litre of diesel. The other details are given below.\n\n(a) Prepare the operating cost statement of the month.\n(b) Find the cost of one tonne-km.\n(c) The firm wants a profit of ${pct}% on freight. What freight should it charge for one tonne-km, and for one full load to the port?`,
      tables: [
        {
          head: ['Particulars', 'Amount'],
          rows: [
            ['Driver, a month', inr(driver)],
            ['Cleaner, a month', inr(cleaner)],
            ['Insurance, a year', inr(insurance * 12)],
            ['Road tax, a year', inr(tax * 12)],
            ['Repairs and tyres, a month', inr(repairs)],
            ['Diesel, a litre', inr(price)],
            ['Engine oil, a month', inr(oil)],
          ],
        },
      ],
    },
    conventions: [ABSOLUTE_IS, 'Depreciation is an equal amount each year, and is a standing charge.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Operating cost statement of the month**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              head('Standing charges'),
              line('Driver', driver),
              line('Cleaner', cleaner),
              line(`Insurance, ${num(insurance * 12)} ÷ 12`, insurance),
              line(`Road tax, ${num(tax * 12)} ÷ 12`, tax),
              line('Depreciation (working 1)', dep),
              line('Total standing charges', standing, true),
              head('Maintenance charges'),
              line('Repairs and tyres', repairs),
              head('Running charges'),
              line('Diesel (working 2)', diesel),
              line('Engine oil', oil),
              line('Total running charges', diesel + oil, true),
              line('Operating cost', total, true),
            ],
          },
        ],
      },
      {
        text: [
          '**Workings**',
          `1. Depreciation: (${num(cost)} − ${num(scrap)}) ÷ (${life} × 12) = ${inr(dep)} a month.`,
          `2. Distance: ${km} × 2 × ${days} = ${num(distance)} km. Diesel: ${num(distance)} ÷ ${kmpl} = ${num(distance / kmpl)} litres × ${inr(price)} = ${inr(diesel)}.`,
          `3. Absolute tonne-km: (${out} × ${km} + ${back} × ${km}) × ${days} = ${num(units)}.`,
          '',
          `**(b)** Cost of one tonne-km: ${inr(total)} ÷ ${num(units)} = **${inr(each)}**.`,
          '',
          `**(c)** Cost is ${100 - pct}% of freight. Freight: ${inr(each)} ÷ ${100 - pct}% = **${inr(freight)}** a tonne-km. For a full load to the port: ${out} × ${km} × ${inr(freight)} = **${inr(full)}**.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Depreciation of ${inr(dep)} a month, after scrap value`),
      step(1, `Standing charges of ${inr(standing)}, with yearly amounts turned into months`),
      step(1, `Diesel of ${inr(diesel)}, on the distance of both ways`),
      step(1, `Statement in three groups, with a total of ${inr(total)}`),
      step(1, `${num(units)} tonne-km, each way with its own load`),
      step(0.5, `Cost of ${inr(each)} a tonne-km`),
      step(1, `Freight of ${inr(freight)}, with profit taken on freight`),
      step(0.5, `Freight of ${inr(full)} for a full load to the port`),
    ],
    watch: [
      'Some amounts are for a year and some for a month. Put them all on one footing before you add.',
      'The truck burns diesel both ways, so use the distance of the round trip.',
      `Profit is ${pct}% of freight. If you add ${pct}% to the cost, the freight will be too low.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const f = (l: string) => figure(s, l);
  const [km, days, life] = [read(t, /port (\d+) km/), read(t, /on (\d+) days/), read(t, /last (\d+) years/)];
  const standing = f('Driver, a month') + f('Cleaner, a month') + (f('Insurance, a year') + f('Road tax, a year')) / 12 + (read(t, /cost ₹ ([\d,]+)/) - read(t, /sold for ₹ ([\d,]+)/)) / life / 12;
  const running = ((2 * km * days) / read(t, /runs (\d+) km on/)) * f('Diesel, a litre') + f('Engine oil, a month');
  const total = add([standing, running, f('Repairs and tyres, a month')]);
  const units = (read(t, /takes (\d+) tonnes/) + read(t, /brings (\d+) tonnes/)) * km * days;
  return agrees(s, { standing, running, total, units, each: total / units, freight: total / units / (1 - read(t, /profit of (\d+)%/) / 100) });
}

export const goodsUnit = unitOf(1, 'A truck: operating cost and freight', 'Operating cost statement, cost of a tonne-km and the freight to charge', { build, verify });
