/** C21.d2: bus fare, with commission and profit both on takings. */
import { busKm, passengerKm, takingsFor } from '@/engine/costing/service';
import type { Rng } from '@/generators/rng';
import { ON_TAKINGS, pickBusFirm } from '@/generators/C/C21.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { head, line, near, paise, read, unitOf } from './C21.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickBusFirm(rng);
  const s = { buses: rng.int(4, 9), roundTrips: rng.pick([2, 3, 4]), km: rng.pick([20, 25, 30, 40, 50]), days: rng.pick([25, 26, 30]) };
  const [seats, occ] = [rng.pick([40, 50, 60]), rng.pick([60, 70, 75, 80, 85])];
  const on = (seats * occ) / 100;
  const [comm, profit] = [rng.pick([5, 8, 10]), rng.pick([12, 15, 20])];
  const life = rng.pick([6, 8, 10]);
  const yearly = 12_000 * rng.int(12, 20);
  const price = yearly * life;
  const cover = rng.pick([2, 3]);
  const distance = busKm(s);
  const journeys = s.buses * s.roundTrips * 2 * s.days * on;
  const crew = near(rng, 34_000, 4000, 500);
  const [tax, fuel, repair] = [1200 * rng.int(20, 35), near(rng, 2000, 250, 50), near(rng, 500, 100, 50)];
  const [dep, insurance, roadTax, wages] = [(yearly / 12) * s.buses, (price * cover * s.buses) / 1200, (tax * s.buses) / 12, crew * s.buses];
  const [running, repairs] = [(fuel * distance) / 100, (repair * distance) / 100];
  const known = dep + insurance + roadTax + wages + running + repairs;
  // The fare is a whole number of rupees, and office and garage cost make up the rest of the cost.
  // It rises in steps that keep the fare for a passenger-km in whole paise.
  const jump = s.km === 30 ? 3 : s.km === 40 ? 2 : 1;
  const fare = jump * Math.ceil(takingsFor(known * (1.05 + 0.08 * rng.next()), comm, profit) / journeys / jump);
  const takings = fare * journeys;
  const total = (takings * (100 - comm - profit)) / 100;
  const office = total - known;
  const units = passengerKm({ ...s, passengers: on });
  if (!clean(on, insurance, roadTax, running, repairs, total, office, (takings * comm) / 100, (takings * profit) / 100) || office > 0.25 * total || office < 0.02 * total) return null;
  const perKm = fare / s.km;
  if (perKm === 1 || Math.abs(perKm * 100 - Math.round(perKm * 100)) > 1e-9) return null;

  const checkpoints: Checkpoint[] = [
    { id: 'distance', label: 'Kilometres run by all the buses in the month', unit: 'units', value: distance, tolerance: 1, look: 'Buses × round trips × 2 × length of the route × days.' },
    { id: 'dep', label: 'Depreciation of all the buses for the month', unit: 'rupees', value: dep, tolerance: 1, look: 'Cost of a bus ÷ life ÷ 12, for all the buses.' },
    { id: 'total', label: 'Cost of the month before commission', unit: 'rupees', value: total, tolerance: 1, look: 'Standing charges, repairs, and fuel for the kilometres run.', fromOwn: (own) => insurance + roadTax + wages + office + (own.dep ?? 0) + ((fuel + repair) * (own.distance ?? 0)) / 100 },
    { id: 'takings', label: 'Takings needed in the month', unit: 'rupees', value: takings, tolerance: 1, look: 'Cost before commission ÷ what is left of 100% after commission and profit.', fromOwn: (own) => takingsFor(own.total ?? 0, comm, profit) },
    { id: 'units', label: 'Passenger-km of the month', unit: 'units', value: units, tolerance: 1, look: 'Kilometres run × average passengers on a bus.', fromOwn: (own) => (own.distance ?? 0) * on },
    { id: 'fare', label: 'Fare for the whole route, one way', unit: 'rupees', value: fare, tolerance: 0.4, look: 'Takings ÷ passenger-km × length of the route.', fromOwn: (own) => ((own.takings ?? 0) / (own.units ?? 1)) * s.km },
  ];
  return {
    prompt: {
      text: `${firm} is to run ${s.buses} buses on a route ${s.km} km long. Each bus will make ${s.roundTrips} round trips a day on ${s.days} days of the month. It has ${seats} seats, and ${occ}% of them should be filled on average. A bus costs ${inr(price)} and lasts ${life} years, with no scrap value. The crew gets a commission of ${comm}% of takings, and the firm wants a profit of ${profit}% of takings.\n\n(a) Prepare a statement of cost, commission, profit and takings for a month.\n(b) Find the fare for one passenger-km, and for a passenger who travels the whole route one way.`,
      tables: [
        {
          head: ['Particulars', 'Figure'],
          rows: [
            ['Insurance of each bus, a year', `${cover}% of its cost`],
            ['Road tax of each bus, a year', inr(tax)],
            ['Driver and conductor of each bus, a month', inr(crew)],
            ['Office and garage, all buses, a month', inr(office)],
            ['Diesel and oil for 100 km', inr(fuel)],
            ['Repairs and tyres for 100 km', inr(repair)],
          ],
        },
      ],
    },
    conventions: [ON_TAKINGS, 'Depreciation is an equal amount each year.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement for the month, all buses**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              head('Standing charges'),
              line(`Depreciation, ${num(price)} ÷ ${life * 12} × ${s.buses}`, dep),
              line(`Insurance, ${num(price)} × ${cover}% ÷ 12 × ${s.buses}`, insurance),
              line(`Road tax, ${num(tax)} ÷ 12 × ${s.buses}`, roadTax),
              line(`Drivers and conductors, ${num(crew)} × ${s.buses}`, wages),
              line('Office and garage', office),
              head('Maintenance charges'),
              line(`Repairs and tyres, ${num(distance)} km`, repairs),
              head('Running charges'),
              line(`Diesel and oil, ${num(distance)} km`, running),
              line('Cost before commission', total, true),
              line(`Commission, ${comm}% of takings`, (takings * comm) / 100),
              line(`Profit, ${profit}% of takings`, (takings * profit) / 100),
              line('Takings', takings, true),
            ],
          },
        ],
      },
      {
        text: [
          '**Workings**',
          `1. Distance: ${s.buses} × ${s.roundTrips} × 2 × ${s.km} × ${s.days} = ${num(distance)} km.`,
          `2. Takings: ${inr(total)} ÷ (100% − ${comm}% − ${profit}%) = ${inr(takings)}.`,
          `3. Passenger-km: ${num(distance)} × ${seats} × ${occ}% = ${num(units)}.`,
          '',
          `**(b)** Fare for one passenger-km: ${inr(takings)} ÷ ${num(units)} = **${paise(perKm)}**. For the whole route: ${paise(perKm)} × ${s.km} = **${inr(fare)}**.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Distance of ${num(distance)} km, with both ways of each round trip`),
      step(1, 'Depreciation, insurance and road tax turned into a month and taken for all the buses'),
      step(1, 'Fuel and repairs worked out for the kilometres run'),
      step(1, `Statement with a cost of ${inr(total)} before commission`),
      step(1, `Takings of ${inr(takings)}, with commission and profit on takings`),
      step(1, `${num(units)} passenger-km, from the seats that are filled`),
      step(1, `Fare of ${paise(perKm)} a passenger-km and ${inr(fare)} for the route`),
    ],
    watch: [
      'Commission and profit depend on takings, which you do not know yet. Find what percentage of takings the other costs are.',
      'Count the passengers and not the seats. Empty seats pay no fare.',
      'Some costs are given for each bus and some for all of them. Check each line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const f = (l: string) => figure(s, l);
  const [buses, km] = [read(t, /run (\d+) buses/), read(t, /route (\d+) km/)];
  const distance = buses * km * 2 * read(t, /make (\d+) round/) * read(t, /on (\d+) days/);
  const [price, life] = [read(t, /bus costs ₹ ([\d,]+)/), read(t, /lasts (\d+) years/)];
  const dep = (price * buses) / (12 * life);
  const yearly = (price * f('Insurance of each bus, a year')) / 100 + f('Road tax of each bus, a year');
  const total = dep + buses * (yearly / 12 + f('Driver and conductor of each bus, a month')) + f('Office and garage, all buses, a month') + (distance / 100) * (f('Diesel and oil for 100 km') + f('Repairs and tyres for 100 km'));
  const takings = total / (1 - (read(t, /commission of (\d+)%/) + read(t, /profit of (\d+)%/)) / 100);
  const units = (distance * read(t, /has (\d+) seats/) * read(t, /and (\d+)% of them/)) / 100;
  return agrees(s, { distance, dep, total, takings, units, fare: (takings / units) * km });
}

export const busUnit = unitOf(2, 'Bus fare with commission and profit on takings', 'Statement of the month, takings needed and the fare for the route', { build, verify });
