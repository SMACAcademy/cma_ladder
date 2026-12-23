/** C21.d3: the tariff of a hill hotel, with a lower rent in the off-season. */
import type { Rng } from '@/generators/rng';
import { pickHotel } from '@/generators/C/C21.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, line, near, read, unitOf } from './C21.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const hotel = pickHotel(rng);
  const rooms = 10 * rng.int(4, 12);
  const [high, low] = [rng.pick([75, 80, 85, 90]), rng.pick([30, 40, 45, 50])];
  const [part, profit] = [rng.pick([50, 60, 75]), rng.pick([20, 25])];
  const [peak, lean] = [(rooms * 180 * high) / 100, (rooms * 180 * low) / 100];
  const full = peak + (lean * part) / 100;
  const [attendant, light, winter] = [10 * rng.int(4, 9), 30 * rng.int(15, 25), 30 * rng.int(4, 8)];
  const [building, furniture] = [100_000 * rng.int(2, 4) * rooms, 10_000 * rng.int(4, 7) * rooms];
  const [bRate, fRate] = [rng.pick([4, 5]), rng.pick([10, 15])];
  const dep = (building * bRate + furniture * fRate) / 100;
  const wages = attendant * (peak + lean);
  // Rooms let on average × months × monthly charge. Four of the off-season months are winter.
  const [letHigh, letLow] = [(rooms * high) / 100, (rooms * low) / 100];
  const lights = [letHigh * 6 * light, letLow * 2 * light, letLow * 4 * winter] as const;
  const [repairs, linen] = [near(rng, 4500 * rooms, 900 * rooms, 500), near(rng, 3500 * rooms, 700 * rooms, 500)];
  const known = dep + wages + add(lights) + repairs + linen;
  const rent = 20 * Math.ceil(((known * (1.35 + 0.35 * rng.next())) / (1 - profit / 100) / full) / 20);
  const takings = rent * full;
  const total = (takings * (100 - profit)) / 100;
  const staff = total - known;
  if (!clean(letHigh, letLow, full, dep, total, staff, (rent * part) / 100) || light === winter * 4) return null;

  const checkpoints: Checkpoint[] = [
    { id: 'days', label: 'Room-days let in the year', unit: 'units', value: peak + lean, tolerance: 1, look: 'Rooms × occupancy × 180 days, for each half of the year.' },
    { id: 'lights', label: 'Lighting for the year', unit: 'rupees', value: add(lights), tolerance: 1, look: 'Rooms let × months × monthly charge. Four of the six off-season months are winter months.' },
    { id: 'total', label: 'Total cost of the year', unit: 'rupees', value: total, tolerance: 1, look: 'Expenses, depreciation, attendants and lighting.', fromOwn: (own) => staff + repairs + linen + dep + attendant * (own.days ?? 0) + (own.lights ?? 0) },
    { id: 'takings', label: 'Takings needed in the year', unit: 'rupees', value: takings, tolerance: 1, look: 'Profit is a percentage of takings, so divide the cost by the rest of 100%.', fromOwn: (own) => ((own.total ?? 0) * 100) / (100 - profit) },
    { id: 'full', label: 'Room-days at full rent', unit: 'units', value: full, tolerance: 1, look: `Count an off-season room-day as ${part}% of a full one.` },
    { id: 'rent', label: 'Rent of a room for a day in the season', unit: 'rupees', value: rent, tolerance: 0.5, look: 'Takings ÷ room-days at full rent.', fromOwn: (own) => (own.takings ?? 0) / (own.full ?? 1) },
  ];
  return {
    prompt: {
      text: `${hotel}, in the hills, has ${rooms} rooms of one kind. In the six months of the season ${high}% of them are let. In the other six months ${low}% are let, and guests pay ${part}% of the full rent. Four of the off-season months are winter months. Room attendants get ${inr(attendant)} for each room-day let. Lighting costs ${inr(light)} a month for each room let, but only ${inr(winter)} in the winter months, when evenings are spent in the common hall. The building cost ${inr(building)} and is depreciated at ${bRate}% a year. Furniture cost ${inr(furniture)} and is depreciated at ${fRate}%. The hotel wants a profit of ${profit}% of takings.\n\n(a) Prepare a statement of the cost of the year.\n(b) Find the rent of a room for a day in the season and in the off-season.`,
      tables: [{ head: ['Other expenses of the year', 'Amount'], rows: [['Salaries of staff', inr(staff)], ['Repairs', inr(repairs)], ['Laundry and linen', inr(linen)]] }],
    },
    conventions: ['Every month has 30 days.', 'Both rates of depreciation are on cost.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of cost for the year**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              line('Salaries of staff', staff),
              line('Repairs', repairs),
              line('Laundry and linen', linen),
              line(`Depreciation of building, ${bRate}%`, (building * bRate) / 100),
              line(`Depreciation of furniture, ${fRate}%`, (furniture * fRate) / 100),
              line('Room attendants (working 1)', wages),
              line('Lighting (working 2)', add(lights)),
              line('Total cost', total, true),
            ],
          },
        ],
      },
      {
        text: [
          '**Workings**',
          `1. Room-days let: season ${rooms} × ${high}% × 180 = ${num(peak)}; off-season ${rooms} × ${low}% × 180 = ${num(lean)}; year ${num(peak + lean)}. Attendants: ${num(peak + lean)} × ${inr(attendant)} = ${inr(wages)}.`,
          `2. Lighting: season ${letHigh} rooms × 6 × ${inr(light)} = ${inr(lights[0])}; off-season, not winter, ${letLow} × 2 × ${inr(light)} = ${inr(lights[1])}; winter ${letLow} × 4 × ${inr(winter)} = ${inr(lights[2])}. Total ${inr(add(lights))}.`,
          `3. Takings: ${inr(total)} ÷ ${100 - profit}% = ${inr(takings)}.`,
          `4. Room-days at full rent: ${num(peak)} + ${num(lean)} × ${part}% = ${num(full)}.`,
          '',
          `**(b)** Season: ${inr(takings)} ÷ ${num(full)} = **${inr(rent)}** a day. Off-season: ${inr(rent)} × ${part}% = **${inr((rent * part) / 100)}** a day.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Room-days let: ${num(peak)} in the season and ${num(lean)} in the off-season`),
      step(1, `Lighting of ${inr(add(lights))}, with winter at its own charge`),
      step(0.5, 'Pay of attendants on room-days let'),
      step(0.5, 'Depreciation of building and furniture at their own rates'),
      step(1, `Statement with a total cost of ${inr(total)}`),
      step(1, `Takings of ${inr(takings)}, with profit on takings`),
      step(1, `Off-season days counted at ${part}%, which gives ${num(full)} days at full rent`),
      step(1, `Rents of ${inr(rent)} and ${inr((rent * part) / 100)}`),
    ],
    watch: [
      'Pay the attendants for every room-day let. The lower rent of the off-season does not lower their pay.',
      'Lighting is for rooms let, not for all the rooms. Winter falls inside the off-season.',
      'Use room-days at full rent only when you find the rent, not when you find the cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const f = (l: string) => figure(s, l);
  const [rooms, high, low, part] = [read(t, /has (\d+) rooms/), read(t, /season (\d+)% of them/), read(t, /months (\d+)% are let/), read(t, /pay (\d+)% of the full/)];
  const days = 1.8 * rooms * (high + low);
  const lights = (rooms / 100) * (read(t, /Lighting costs ₹ ([\d,]+)/) * (6 * high + 2 * low) + read(t, /only ₹ ([\d,]+)/) * 4 * low);
  const dep = (read(t, /building cost ₹ ([\d,]+)/) * read(t, /at (\d+)% a year/) + read(t, /Furniture cost ₹ ([\d,]+)/) * read(t, /at (\d+)%\. The/)) / 100;
  const total = f('Salaries of staff') + f('Repairs') + f('Laundry and linen') + dep + days * read(t, /get ₹ ([\d,]+)/) + lights;
  const takings = total / (1 - read(t, /profit of (\d+)%/) / 100);
  const full = 1.8 * rooms * (high + (low * part) / 100);
  return agrees(s, Object.fromEntries(Object.entries({ days, lights, total, takings, full, rent: takings / full }).map(([k, x]) => [k, Math.round(x * 1e4) / 1e4])));
}

export const hotelUnit = unitOf(3, 'Hotel rent in the season and the off-season', 'Statement of cost, room-days at full rent and the two rents', { build, verify });
