/**
 * C21 figure templates: tonne-km and passenger-km, cost of a kilometre and of a delivery, fares and
 * freight with commission and profit on takings, room-days and tariffs, patient-days, break-even and
 * power. The options are the exact results of named slips, and each `check` works the figure again from
 * the printed question.
 */
import { table } from '@/content/rich';
import { absoluteTonneKm, breakEvenDays, busKm, commercialTonneKm, fullRateDays, passengerKm, takingsFor, type Leg } from '@/engine/costing/service';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, money, percents, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { ABSOLUTE_IS, COMMERCIAL_IS, ON_TAKINGS, RATE, TWO_PLACES, halfway, pickBusFirm, pickCarrier, pickHospital, pickHotel, rate } from './C21.shared';

const whole = (...xs: number[]) => xs.every((x) => Number.isInteger(x) && x > 0);
const at = (xs: readonly number[], i: number): number => xs[i] ?? NaN;

// ---------------------------------------------------------------- c3: tonne-km

interface Trip {
  legs: readonly [Leg, Leg, Leg];
  dropped: number;
  text: string;
}

function trip(rng: Rng): Trip | null {
  const km = [10 * rng.int(4, 15), 10 * rng.int(4, 15), 10 * rng.int(8, 22)] as const;
  const first = rng.int(12, 24);
  const dropped = rng.int(4, first - 4);
  const back = rng.int(6, 22);
  const legs = [{ km: km[0], tonnes: first }, { km: km[1], tonnes: first - dropped }, { km: km[2], tonnes: back }] as const;
  if (back === first || back === first - dropped || first === 2 * dropped) return null;
  return {
    legs,
    dropped,
    text: `A truck leaves Station P with ${first} tonnes of goods. At Station Q, ${km[0]} km away, it unloads ${dropped} tonnes. It takes the rest to Station R, ${km[1]} km farther on, and unloads it there. It then loads ${back} tonnes and brings them straight back to Station P, a distance of ${km[2]} km.`,
  };
}
const printedTrip = (q: Parameters<typeof grab>[0]): Leg[] => {
  const load = grab(q, /with (\d+) tonnes/);
  return [
    { km: grab(q, /Station Q, (\d+) km/), tonnes: load },
    { km: grab(q, /Station R, (\d+) km/), tonnes: load - grab(q, /unloads (\d+) tonnes/) },
    { km: grab(q, /distance of (\d+) km/), tonnes: grab(q, /loads (\d+) tonnes and/) },
  ];
};

const absolute = figureTemplate({
  id: 'C21.absolute-tonne-km',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const t = trip(rng);
    if (t === null) return null;
    const [a, b, c] = t.legs;
    const answer = absoluteTonneKm(t.legs);
    return {
      text: `${t.text} How many absolute tonne-km does the truck run?`,
      conventions: [ABSOLUTE_IS],
      hints: ['What load does the truck carry on each of the three stages?', 'Multiply load by distance for each stage, then add.'],
      working: [
        { title: 'Load on the second stage', text: `${a.tonnes} − ${t.dropped} = ${b.tonnes} tonnes` },
        { title: 'Absolute tonne-km', text: `${t.legs.map((l) => `${l.tonnes} × ${l.km}`).join(' + ')} = ${count(answer)}` },
      ],
      explanation: `The three stages give ${t.legs.map((l) => count(l.km * l.tonnes)).join(', ')}, which add to ${count(answer)} tonne-km.`,
      answer,
      errors: [
        err(commercialTonneKm(t.legs), 'Used the average load over the whole distance.', 'That gives commercial tonne-km.', true),
        err(absoluteTonneKm([a, { km: b.km, tonnes: a.tonnes }, c]), 'Forgot the goods unloaded at Station Q.', 'The second stage is run with a smaller load.'),
        err(absoluteTonneKm([a, { km: b.km, tonnes: t.dropped }, c]), 'Used the goods unloaded as the load of the second stage.', 'The truck goes on with what is left.'),
        err(absoluteTonneKm([a, b]), 'Left out the return trip.', 'The truck carries goods on the way back too.'),
      ],
    };
  },
  check: (q) => sum(printedTrip(q).map((l) => l.km * l.tonnes)),
});

const commercial = figureTemplate({
  id: 'C21.commercial-tonne-km',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const t = trip(rng);
    if (t === null) return null;
    const [a, b, c] = t.legs;
    const [km, loads] = [sum(t.legs.map((l) => l.km)), sum(t.legs.map((l) => l.tonnes))];
    const answer = commercialTonneKm(t.legs);
    if (!Number.isInteger(loads / 3)) return null;
    return {
      text: `${t.text} How many commercial tonne-km does the truck run?`,
      conventions: [COMMERCIAL_IS],
      hints: ['Find the load of each of the three stages first.', 'Take the plain average of the loads. Do not weigh it by distance.'],
      working: [
        { title: 'Average load', text: `(${t.legs.map((l) => l.tonnes).join(' + ')}) ÷ 3 = ${loads / 3} tonnes` },
        { title: 'Total distance', text: `${t.legs.map((l) => l.km).join(' + ')} = ${km} km` },
        { title: 'Commercial tonne-km', text: `${km} × ${loads / 3} = ${count(answer)}` },
      ],
      explanation: `The average load of ${loads / 3} tonnes over ${km} km makes ${count(answer)} commercial tonne-km.`,
      answer,
      errors: [
        err(absoluteTonneKm(t.legs), 'Multiplied each load by its own distance.', 'That gives absolute tonne-km.', true),
        err((km * (a.tonnes + c.tonnes)) / 2, 'Averaged the load on leaving P and the load on leaving R.', 'The stage from Q to R has a load of its own.'),
        err((km * (2 * a.tonnes + c.tonnes)) / 3, 'Forgot the goods unloaded at Station Q.', 'The second stage is run with a smaller load.'),
        err((km * (a.tonnes + b.tonnes)) / 2, 'Left the return load out of the average.', 'All three stages count.'),
        err(((a.km + b.km) * loads) / 3, 'Left the return trip out of the distance.', 'The truck runs loaded on the way back too.'),
      ],
    };
  },
  check: (q) => {
    const legs = printedTrip(q);
    return (sum(legs.map((l) => l.km)) * sum(legs.map((l) => l.tonnes))) / 3;
  },
});

const emptyReturn = figureTemplate({
  id: 'C21.cost-of-a-tonne-km',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const firm = pickCarrier(rng);
    const [load, spare, km] = [rng.int(5, 9), rng.int(1, 4), 10 * rng.int(8, 30)];
    const each = rng.int(120, 480) / 20;
    const cost = Math.round(each * load * km * 100) / 100;
    if (!whole(cost)) return null;
    return {
      text: `A truck of ${firm} can carry ${load + spare} tonnes. It takes ${load} tonnes of goods to a market ${km} km away and comes back empty. The round trip costs ${rupees(cost)}. What is the cost of one tonne-km?`,
      hints: ['How many tonne-km does the empty return trip add?'],
      working: [
        { title: 'Tonne-km', text: `${load} × ${km} + 0 × ${km} = ${count(load * km)}` },
        { title: 'Cost of one', text: `${rupees(cost)} ÷ ${count(load * km)} = ${rate(each)}` },
      ],
      explanation: `The way back costs money but carries nothing, so the whole ${rupees(cost)} is spread over ${count(load * km)} tonne-km.`,
      answer: each,
      errors: [
        err(each / 2, 'Counted the return trip as if it were loaded.', 'An empty truck runs kilometres, but no tonne-km.', true),
        err(cost / ((load + spare) * km), 'Used what the truck can carry.', `It carried only ${load} tonnes.`),
        err(cost / (2 * km), 'Found the cost of one kilometre.', 'The load has to be counted as well.'),
        err(each * 2, 'Halved the distance.', `The goods travel the full ${km} km.`),
      ],
    };
  },
  check: (q) => at(amounts(q), 0) / (grab(q, /takes (\d+) tonnes/) * grab(q, /market (\d+) km/)),
});

// ---------------------------------------------------------------- c4: passenger-km

const busText = (firm: string, s: { buses: number; roundTrips: number; km: number; days: number }, seats: number, occ: number) =>
  `${firm} runs ${s.buses} buses between two towns ${s.km} km apart. Each bus makes ${s.roundTrips} round trips a day on ${s.days} days of the month. A bus has ${seats} seats, and ${occ}% of them are filled on average.`;
function pickService(rng: Rng) {
  const s = { buses: rng.int(3, 8), roundTrips: rng.int(2, 4), km: rng.int(4, 18) * 5, days: rng.pick([25, 26, 28, 30]) };
  const seats = rng.pick([40, 45, 48, 50, 52, 60]);
  const occ = rng.pick([60, 65, 70, 75, 80, 85]);
  return { s, seats, occ, passengers: (seats * occ) / 100 };
}
const printedPassengerKm = (q: Parameters<typeof grab>[0]): number =>
  grab(q, /runs (\d+) buses/) * grab(q, /towns (\d+) km/) * 2 * grab(q, /makes (\d+) round/) * grab(q, /on (\d+) days/) * grab(q, /has (\d+) seats/) * (at(percents(q), 0) / 100);

const passengers = figureTemplate({
  id: 'C21.passenger-km-of-a-month',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const firm = pickBusFirm(rng);
    const { s, seats, occ, passengers: on } = pickService(rng);
    if (!whole(on)) return null;
    const [km, answer] = [busKm(s), passengerKm({ ...s, passengers: on })];
    return {
      text: `${busText(firm, s, seats, occ)} How many passenger-km does the firm run in the month?`,
      hints: ['How far does one bus go in one round trip?', 'Count the passengers, not the seats.'],
      working: [
        { title: 'Distance of all buses', text: `${s.buses} × ${s.roundTrips} × 2 × ${s.km} × ${s.days} = ${count(km)} km` },
        { title: 'Average passengers', text: `${seats} × ${occ}% = ${on}` },
        { title: 'Passenger-km', text: `${count(km)} × ${on} = ${count(answer)}` },
      ],
      explanation: `${count(km)} km with ${on} passengers on board make ${count(answer)} passenger-km.`,
      answer,
      errors: [
        err(answer / 2, 'Counted a round trip as one length of the route.', 'A bus covers the route twice in a round trip.', true),
        err(km * seats, 'Counted every seat.', `Only ${occ}% of the seats are filled.`),
        err(km * (seats - on), 'Counted the empty seats.', 'Passenger-km measure the service sold.'),
        err(answer / s.buses, 'Worked for one bus only.', `The firm runs ${s.buses} buses.`),
        err(answer / s.roundTrips, 'Counted one round trip a day.', `Each bus makes ${s.roundTrips}.`),
      ],
    };
  },
  check: printedPassengerKm,
});

const costPerPassengerKm = figureTemplate({
  id: 'C21.cost-of-a-passenger-km',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const firm = pickBusFirm(rng);
    const { s, seats, occ, passengers: on } = pickService(rng);
    const units = passengerKm({ ...s, passengers: on });
    const each = rng.int(80, 220) / 100;
    const total = Math.round(each * units * 100) / 100;
    const part = (share: number) => 500 * Math.round((total * share) / 500);
    const [wages, office, tax, dep, repairs] = [part(0.24), part(0.08), part(0.07), part(0.14), part(0.09)];
    const fuel = total - wages - office - tax - dep - repairs;
    if (!whole(on, total, fuel)) return null;
    return {
      text: `${busText(firm, s, seats, occ)} The costs of the month are given below. What is the cost of one passenger-km?`,
      tables: [money([['Drivers and conductors', wages], ['Office salaries', office], ['Diesel and oil', fuel], ['Repairs and tyres', repairs], ['Road tax and insurance', tax], ['Depreciation', dep]])],
      hints: ['Standing, running and maintenance charges all belong to the operating cost.', 'A round trip covers the route twice.'],
      working: [
        { title: 'Total cost', text: rupees(total) },
        { title: 'Passenger-km', text: `${s.buses} × ${s.roundTrips} × 2 × ${s.km} × ${s.days} × ${seats} × ${occ}% = ${count(units)}` },
        { title: 'Cost of one', text: `${rupees(total)} ÷ ${count(units)} = ${rate(each)}` },
      ],
      explanation: `All the costs, ${rupees(total)}, are spread over ${count(units)} passenger-km.`,
      answer: each,
      errors: [
        err((each * occ) / 100, 'Spread the cost over all the seats.', `Only ${occ}% of the seats are filled, and they bear the whole cost.`, true),
        err(each * 2, 'Counted a round trip as one length of the route.', 'A bus covers the route twice in a round trip.'),
        err((total - dep) / units, 'Left out depreciation.', 'The wear of the buses is a cost of the service.'),
        err((fuel + repairs) / units, 'Took only the running and maintenance charges.', 'Standing charges are part of the operating cost.'),
        err((each * 100) / occ, 'Took the occupancy off twice.', 'The passengers are found from the seats once.'),
      ],
    };
  },
  check: (q) => sum(['Drivers and conductors', 'Office salaries', 'Diesel and oil', 'Repairs and tyres', 'Road tax and insurance', 'Depreciation'].map((l) => val(q, l))) / printedPassengerKm(q),
});

const occupancy = figureTemplate({
  id: 'C21.break-even-occupancy',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const firm = pickBusFirm(rng);
    const [seats, km, fare, agent] = [rng.pick([36, 40, 44, 48, 50]), 10 * rng.int(12, 45), rng.pick([1.5, 1.6, 1.8, 2, 2.4, 2.5]), rng.pick([4, 5, 10])];
    const ticket = Math.round(fare * km * 100) / 100;
    const net = (ticket * (100 - agent)) / 100;
    const need = Math.round(seats * (0.45 + 0.35 * rng.next()));
    const cost = need * net;
    if (!whole(ticket, cost) || need === seats / 2) return null;
    const pct = (x: number) => (100 * x) / seats;
    return {
      text: `A coach of ${firm} has ${seats} seats and runs a trip of ${km} km, one way. The trip costs ${rupees(cost)}, however many passengers travel. The fare is ${rate(fare)} a passenger-km, and a booking agent keeps ${agent}% of every fare. What percentage of the seats must be filled to cover the cost of the trip?`,
      conventions: [TWO_PLACES],
      hints: ['What does the firm keep from one passenger who travels the whole way?'],
      working: [
        { title: 'Fare of one passenger', text: `${km} × ${rate(fare)} = ${rupees(ticket)}` },
        { title: 'Kept by the firm', text: `${rate(ticket)} × ${100 - agent}% = ${rate(net)}` },
        { title: 'Passengers needed', text: `${rupees(cost)} ÷ ${rate(net)} = ${need}` },
        { title: 'Occupancy', text: `${need} ÷ ${seats} = ${PERCENT.text(pct(need))}` },
      ],
      explanation: `${need} of the ${seats} seats must be filled, which is ${PERCENT.text(pct(need))}.`,
      answer: pct(need),
      errors: [
        err(pct(cost / ticket), 'Forgot the share of the agent.', `The firm keeps only ${100 - agent}% of each fare.`, true),
        err(pct(cost / ((ticket * (100 - 2 * agent)) / 100)), 'Took the share of the agent off twice.', 'The agent keeps it once.'),
        err(need, 'Gave the number of passengers.', 'The question asks for a percentage of the seats.'),
        err(100 - pct(need), 'Gave the seats that may stay empty.', 'The question asks for the seats that must be filled.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, fare = NaN] = amounts(q);
    const perSeat = fare * grab(q, /trip of ([\d,]+) km/) * (1 - at(percents(q), 0) / 100);
    return (100 * cost) / (perSeat * grab(q, /has (\d+) seats/));
  },
});

// ---------------------------------------------------------------- c5: cost of a vehicle

const taxi = figureTemplate({
  id: 'C21.cost-of-a-hired-km',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const firm = pickBusFirm(rng);
    const [cars, km, empty] = [rng.int(3, 12), 100 * rng.int(25, 50), rng.pick([10, 15, 20, 25, 30])];
    const running = rng.int(140, 240) / 20;
    const hired = (km * (100 - empty)) / 100;
    const [driver, office] = [500 * rng.int(24, 36), cars * 500 * rng.int(4, 12)];
    const standing = driver + office / cars;
    const answer = (standing + running * km) / hired;
    if (!whole(hired, standing) || halfway(answer)) return null;
    return {
      text: `${firm} hires out ${cars} cars. Each car runs ${count(km)} km a month, but ${empty}% of this is run empty, on the way to the customer. A driver costs ${rupees(driver)} a month for each car. Garage and office cost ${rupees(office)} a month for all the cars together. Fuel, repairs and depreciation come to ${rate(running)} for every km run. What is the cost of one km for which a customer pays?`,
      conventions: [TWO_PLACES],
      hints: ['A car uses fuel on the empty kilometres too.', 'Which kilometres bring in money?'],
      working: [
        { title: 'Standing charges of a car', text: `${rupees(driver)} + ${rupees(office)} ÷ ${cars} = ${rupees(standing)}` },
        { title: 'Running cost of a car', text: `${count(km)} × ${rate(running)} = ${rupees(running * km)}` },
        { title: 'Paid kilometres', text: `${count(km)} × ${100 - empty}% = ${count(hired)}` },
        { title: 'Cost of one', text: `${rupees(standing + running * km)} ÷ ${count(hired)} = ${rate(answer)}` },
      ],
      explanation: `The ${count(hired)} paid kilometres must bear the cost of all ${count(km)}, which makes ${rate(answer)} each.`,
      answer,
      errors: [
        err((standing + running * km) / km, 'Spread the cost over every kilometre run.', 'No one pays for the empty kilometres.', true),
        err(standing / hired + running, 'Left out the running cost of the empty kilometres.', 'Fuel is used on them as well.'),
        err((running * km) / hired, 'Left out the standing charges.', 'Driver, garage and office have to be paid too.'),
        err((driver + office + running * km) / hired, 'Charged the garage and office cost of all the cars to one car.', `It is shared by ${cars} cars.`),
      ],
    };
  },
  check: (q) => {
    const [driver = NaN, office = NaN, run = NaN] = amounts(q);
    const km = grab(q, /runs ([\d,]+) km/);
    return (driver + office / grab(q, /out (\d+) cars/) + run * km) / (km * (1 - at(percents(q), 0) / 100));
  },
});

const delivery = figureTemplate({
  id: 'C21.cost-of-a-delivery-tonne-km',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RATE,
  build(rng) {
    const firm = pickCarrier(rng);
    const [km, speed, load] = [rng.pick([10, 12, 15, 18, 20, 24]), rng.pick([24, 30, 36, 40]), rng.int(4, 9)];
    const [loading, unloading] = [5 * rng.int(4, 10), 5 * rng.int(3, 8)];
    const travel = (2 * km * 60) / speed;
    const minutes = travel + loading + unloading;
    const [hour, run] = [60 * rng.int(4, 12), rng.int(16, 36) / 2];
    const [time, distance] = [(minutes * hour) / 60, 2 * km * run];
    const cost = time + distance;
    const units = load * km;
    if (!whole(travel, cost) || loading === unloading || halfway(cost / units)) return null;
    return {
      text: `Lorries of ${firm} take ${load} tonnes a trip from a factory to a depot ${km} km away and come back empty. They run at ${speed} km an hour. Loading takes ${loading} minutes and unloading takes ${unloading} minutes. Wages, insurance and other charges come to ${rupees(hour)} for each hour that a lorry is in use. Fuel, tyres and repairs cost ${rate(run)} a km. What does one tonne-km cost?`,
      conventions: [TWO_PLACES],
      hints: ['One group of costs goes with time and the other with distance.', 'The way back takes time and fuel, but carries no goods.'],
      working: [
        { title: 'Time of a trip', text: `2 × ${km} ÷ ${speed} × 60 + ${loading} + ${unloading} = ${minutes} minutes` },
        { title: 'Cost by time', text: `${rupees(hour)} × ${minutes} ÷ 60 = ${rupees(time)}` },
        { title: 'Cost by distance', text: `2 × ${km} × ${rate(run)} = ${rupees(distance)}` },
        { title: 'Cost of one tonne-km', text: `${rupees(cost)} ÷ (${load} × ${km}) = ${rate(cost / units)}` },
      ],
      explanation: `A trip costs ${rupees(cost)} and gives ${units} tonne-km, so one costs ${rate(cost / units)}.`,
      answer: cost / units,
      errors: [
        err(cost / (2 * units), 'Counted tonne-km for the empty way back.', 'Goods travel one way only.', true),
        err(((travel * hour) / 60 + distance) / units, 'Left out the time for loading and unloading.', 'The hourly charges go on while the lorry stands.'),
        err((((travel / 2 + loading + unloading) * hour) / 60 + distance / 2) / units, 'Left out the way back.', 'It takes time and fuel, although nothing is carried.'),
        err(time / units, 'Left out the cost by distance.', 'Fuel, tyres and repairs must be added.'),
        err((time + distance + (travel * hour) / 60) / units, 'Counted the travelling time twice.', 'The time worked out for both ways is enough.'),
        err((hour + distance) / units, 'Charged one hour whatever the time taken.', `The trip takes ${minutes} minutes.`),
      ],
    };
  },
  check: (q) => {
    const [hour = NaN, run = NaN] = amounts(q);
    const [km, speed, load] = [grab(q, /depot (\d+) km/), grab(q, /at (\d+) km an hour/), grab(q, /take (\d+) tonnes/)];
    const hours = (2 * km) / speed + (grab(q, /Loading takes (\d+)/) + grab(q, /unloading takes (\d+)/)) / 60;
    return (hours * hour + 2 * km * run) / (load * km);
  },
});

// ---------------------------------------------------------------- c6: fares and freight

const freight = figureTemplate({
  id: 'C21.freight-with-profit',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const firm = pickCarrier(rng);
    const [p, answer] = [rng.pick([10, 15, 20, 25, 30, 40]), rng.int(60, 300) / 20];
    const cost = (answer * (100 - p)) / 100;
    if (Math.abs(cost * 100 - Math.round(cost * 100)) > 1e-6) return null;
    return {
      text: `The cost of one tonne-km at ${firm} is ${rate(cost)}. The firm wants a profit of ${p}% on freight. What should it charge for one tonne-km?`,
      hints: ['If the freight is 100, what part of it is cost?'],
      working: [
        { title: 'Cost as a part of freight', text: `100% − ${p}% = ${100 - p}%` },
        { title: 'Freight', text: `${rate(cost)} ÷ ${100 - p}% = ${rate(answer)}` },
      ],
      explanation: `Freight is ${rate(answer)}. Profit is ${p}% of that, and ${rate(cost)} is left for the cost.`,
      answer,
      errors: [
        err((cost * (100 + p)) / 100, 'Added the profit as a percentage of cost.', 'The profit is a percentage of freight, which is a larger figure.', true),
        err((cost * 100) / p, 'Divided the cost by the profit percentage.', `Cost is ${100 - p}% of freight, not ${p}%.`),
        err((answer * 100) / (100 - p), 'Took the profit off twice.', 'Divide by the cost percentage once.'),
        err(answer - cost, 'Gave the profit on one tonne-km.', 'The freight has to cover the cost as well.'),
        err((cost * (100 - p)) / 100, 'Took the profit off the cost.', 'The freight must be more than the cost.'),
      ],
    };
  },
  check: (q) => at(amounts(q), 0) / (1 - at(percents(q), 0) / 100),
});

const takings = figureTemplate({
  id: 'C21.takings-with-commission',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const firm = pickBusFirm(rng);
    const [comm, profit] = [rng.pick([5, 8, 10, 12]), rng.pick([10, 15, 18, 20])];
    const answer = 100 * rng.int(2000, 9000);
    const cost = (answer * (100 - comm - profit)) / 100;
    const running = 100 * Math.round((cost * (0.35 + 0.2 * rng.next())) / 100);
    if (comm === profit || !whole(cost)) return null;
    return {
      text: `In a month the standing charges of ${firm} are ${rupees(cost - running)}, and its running and maintenance charges are ${rupees(running)}. Drivers and conductors also get a commission of ${comm}% of takings. The firm wants a profit of ${profit}% of takings. How much must it take in fares in the month?`,
      conventions: [ON_TAKINGS],
      hints: ['Let the takings be 100. What part is left for the other costs?'],
      working: [
        { title: 'Cost before commission', text: `${rupees(cost - running)} + ${rupees(running)} = ${rupees(cost)}` },
        { title: 'Its part of takings', text: `100% − ${comm}% − ${profit}% = ${100 - comm - profit}%` },
        { title: 'Takings', text: `${rupees(cost)} ÷ ${100 - comm - profit}% = ${rupees(answer)}` },
      ],
      explanation: `Commission of ${rupees((answer * comm) / 100)} and profit of ${rupees((answer * profit) / 100)} come out of ${rupees(answer)}, and ${rupees(cost)} is left for the other costs.`,
      answer,
      errors: [
        err((cost * (100 + comm + profit)) / 100, 'Took commission and profit as percentages of cost.', 'Both are percentages of takings.', true),
        err(takingsFor(cost, profit), 'Left out the commission.', 'It is paid out of the takings too.'),
        err(takingsFor(cost, comm), 'Left out the profit.', 'The takings must leave the profit that the firm wants.'),
        err(takingsFor(takingsFor(cost, comm), profit), 'Added commission first, and then profit on the result.', 'Both are percentages of the same takings, so add the percentages.'),
        err(takingsFor(cost, comm, comm, profit), 'Took the commission off twice.', 'It is paid once.'),
      ],
    };
  },
  check: (q) => (at(amounts(q), 0) + at(amounts(q), 1)) / (1 - (at(percents(q), 0) + at(percents(q), 1)) / 100),
});

const fare = figureTemplate({
  id: 'C21.fare-for-the-route',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const firm = pickBusFirm(rng);
    const s = { buses: rng.int(3, 9), roundTrips: rng.int(2, 4), km: rng.int(4, 12) * 5, days: rng.pick([25, 26, 30]) };
    const on = rng.int(26, 44);
    const [comm, profit] = [rng.pick([5, 10, 12]), rng.pick([15, 18, 20])];
    const journeys = s.buses * s.roundTrips * 2 * s.days * on;
    const answer = Math.round(s.km * (1.4 + 1.2 * rng.next()));
    const cost = (journeys * answer * (100 - comm - profit)) / 100;
    const run = rng.int(28, 60) / 2;
    const running = run * busKm(s);
    const standing = cost - running;
    if (!whole(cost, standing) || standing < 0.2 * cost) return null;
    return {
      text: `${firm} runs ${s.buses} buses on a route ${s.km} km long. Each bus makes ${s.roundTrips} round trips a day on ${s.days} days of the month and carries ${on} passengers on average. Every passenger travels the whole route, one way. Standing charges are ${rupees(standing)} a month for all the buses. Running and maintenance charges are ${rate(run)} for each km. The crew gets ${comm}% of takings, and the firm wants a profit of ${profit}% of takings. What fare should a passenger pay?`,
      conventions: [ON_TAKINGS],
      hints: ['Find the cost of the month without the crew’s share, and from it the takings.', 'Each round trip carries two busloads of passengers.'],
      working: [
        { title: 'Distance', text: `${s.buses} × ${s.roundTrips} × 2 × ${s.km} × ${s.days} = ${count(busKm(s))} km` },
        { title: 'Cost before commission', text: `${rupees(standing)} + ${rupees(running)} = ${rupees(cost)}` },
        { title: 'Takings', text: `${rupees(cost)} ÷ ${100 - comm - profit}% = ${rupees(journeys * answer)}` },
        { title: 'Passengers', text: `${s.buses} × ${s.roundTrips} × 2 × ${s.days} × ${on} = ${count(journeys)}` },
        { title: 'Fare', text: `${rupees(journeys * answer)} ÷ ${count(journeys)} = ${rupees(answer)}` },
      ],
      explanation: `${count(journeys)} passengers must pay ${rupees(journeys * answer)} between them, or ${rupees(answer)} each.`,
      answer,
      errors: [
        err((cost * (100 + comm + profit)) / 100 / journeys, 'Took commission and profit as percentages of cost.', 'Both are percentages of takings.', true),
        err(takingsFor(cost, profit) / journeys, 'Left out the crew’s share.', 'It comes out of the takings as well.'),
        err(takingsFor(standing + running / 2, comm, profit) / journeys, 'Took the route once for each round trip when finding the running charges.', 'A bus covers the route twice in a round trip.'),
        err(2 * answer, 'Counted one busload for each round trip.', 'Passengers travel one way, so there are two busloads.'),
        err(takingsFor(cost, comm, comm, profit) / journeys, 'Took the crew’s share off twice.', 'It is paid once.'),
        err(takingsFor(standing + 2 * running, comm, profit) / journeys, 'Counted the way back twice in the running charges.', 'The distance worked out for both ways is enough.'),
      ],
    };
  },
  check: (q) => {
    const [standing = NaN, run = NaN] = amounts(q);
    const lengths = grab(q, /runs (\d+) buses/) * grab(q, /makes (\d+) round/) * 2 * grab(q, /on (\d+) days/);
    const cost = standing + run * lengths * grab(q, /route (\d+) km/);
    return cost / (1 - (at(percents(q), 0) + at(percents(q), 1)) / 100) / (lengths * grab(q, /carries (\d+)/));
  },
});

// ---------------------------------------------------------------- c7: hotels

const roomDays = figureTemplate({
  id: 'C21.room-days-of-a-year',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const hotel = pickHotel(rng);
    const [rooms, months] = [10 * rng.int(4, 15), rng.int(4, 8)];
    const [high, low] = [rng.pick([75, 80, 85, 90, 95]), rng.pick([30, 35, 40, 45, 50])];
    const [peak, lean] = [(rooms * months * 30 * high) / 100, (rooms * (12 - months) * 30 * low) / 100];
    if (!whole(peak, lean)) return null;
    return {
      text: `${hotel} has ${rooms} rooms. In the ${months} months of the season ${high}% of the rooms are let on average, and in the other ${12 - months} months ${low}%. Taking every month as 30 days, how many room-days does the hotel sell in the year?`,
      hints: ['Work for the two parts of the year one by one.'],
      working: [
        { title: 'Season', text: `${rooms} × ${high}% × ${months} × 30 = ${count(peak)}` },
        { title: 'Off-season', text: `${rooms} × ${low}% × ${12 - months} × 30 = ${count(lean)}` },
        { title: 'Year', text: `${count(peak)} + ${count(lean)} = ${count(peak + lean)}` },
      ],
      explanation: `The hotel sells ${count(peak)} room-days in the season and ${count(lean)} in the off-season.`,
      answer: peak + lean,
      errors: [
        err(rooms * 360, 'Counted every room on every day.', 'A room-day is sold only if the room is let.', true),
        err(peak, 'Stopped at the season.', 'Rooms are let in the off-season as well.'),
        err((rooms * 360 * high) / 100, 'Used the occupancy of the season for the whole year.', `Only ${low}% of the rooms are let in the off-season.`),
        err(rooms * 360 - peak - lean, 'Counted the empty room-days.', 'The question asks for the room-days sold.'),
        err(peak + (rooms * months * 30 * low) / 100, 'Used the months of the season for both parts.', `The off-season has ${12 - months} months.`),
      ],
    };
  },
  check: (q) => {
    const m = grab(q, /the (\d+) months of the season/);
    return grab(q, /has (\d+) rooms/) * 30 * ((m * at(percents(q), 0)) / 100 + ((12 - m) * at(percents(q), 1)) / 100);
  },
});

/** Single, double and family rooms, with rents tied to the single room. */
function suites(rng: Rng) {
  const rooms = [10 * rng.int(4, 12), 5 * rng.int(6, 14), 5 * rng.int(2, 6)] as const;
  const occ = [rng.pick([90, 95, 100]), rng.pick([75, 80, 85]), rng.pick([50, 60, 70])] as const;
  const [dbl, fam] = [rng.pick([1.5, 1.6, 1.8]), rng.pick([1.5, 2])];
  const days = rooms.map((r, i) => (r * at(occ, i) * 360) / 100) as [number, number, number];
  return { rooms, occ, dbl, fam, days, equal: fullRateDays([{ days: days[0], rate: 1 }, { days: days[1], rate: dbl }, { days: days[2], rate: dbl * fam }]) };
}
const suiteTable = (c: ReturnType<typeof suites>) =>
  table(['Kind of room', 'Number', 'Let on average'], ['Single', 'Double', 'Family'].map((name, i) => [name, String(at(c.rooms, i)), `${at(c.occ, i)}%`]));
const suiteText = (c: ReturnType<typeof suites>) => `The rent of a double room is ${c.dbl} times that of a single room, and the rent of a family room is ${c.fam} times that of a double room.`;
const printedEqual = (q: Parameters<typeof grab>[0]): number => {
  const [dbl, fam] = [grab(q, /double room is ([\d.]+) times/), grab(q, /family room is ([\d.]+) times/)];
  const days = (l: string) => val(q, l) * 3.6 * val(q, l, 2);
  return days('Single') + dbl * (days('Double') + fam * days('Family'));
};

const equivalent = figureTemplate({
  id: 'C21.equal-single-room-days',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [hotel, c] = [pickHotel(rng), suites(rng)];
    const plain = sum(c.days);
    if (!whole(...c.days, Math.round(c.equal * 1e6) / 1e6)) return null;
    const answer = Math.round(c.equal);
    const [a, b, f] = c.days;
    return {
      text: `${hotel} has three kinds of rooms. ${suiteText(c)} The hotel is open for 360 days. To fix the rents, it turns all the room-days let into single room-days. How many are there?`,
      tables: [suiteTable(c)],
      hints: ['Find the room-days let of each kind first.', 'How many times the single rent does a family room pay?'],
      working: [
        { title: 'Room-days let', text: `Single ${count(a)}; double ${count(b)}; family ${count(f)}` },
        { title: 'Rent of a family room', text: `${c.dbl} × ${c.fam} = ${c.dbl * c.fam} times the single rent` },
        { title: 'Single room-days', text: `${count(a)} + ${count(b)} × ${c.dbl} + ${count(f)} × ${c.dbl * c.fam} = ${count(answer)}` },
      ],
      explanation: `Weighted by rent, the ${count(plain)} room-days let are worth ${count(answer)} single room-days.`,
      answer,
      errors: [
        err(a + b * c.dbl + f * c.fam, `Took the family room at ${c.fam} times the single rent.`, 'Its rent is tied to the double room.', true),
        err(plain, 'Added the room-days without looking at the rents.', 'A double or a family room earns more than a single room.'),
        err(360 * (c.rooms[0] + c.rooms[1] * c.dbl + c.rooms[2] * c.dbl * c.fam), 'Counted every room as let.', 'Only part of the rooms are let.'),
        err(a + b * c.dbl + f * (c.dbl + c.fam), 'Added the two rent multiples of the family room.', 'One multiple applies to the other, so multiply them.'),
      ],
    };
  },
  check: printedEqual,
});

const singleRent = figureTemplate({
  id: 'C21.rent-of-a-single-room',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [hotel, c] = [pickHotel(rng), suites(rng)];
    const [owner, profit] = [rng.pick([5, 8, 10]), rng.pick([15, 20, 25])];
    const answer = 10 * rng.int(60, 180) + rng.pick([0, 5]);
    const equal = Math.round(c.equal);
    const total = (equal * answer * (100 - owner - profit)) / 100;
    const base = 60_000 * Math.round((total * (0.15 + 0.15 * rng.next())) / 60_000);
    if (!whole(...c.days, Math.round(c.equal * 1e6) / 1e6, total) || base === 0) return null;
    const plain = sum(c.days);
    return {
      text: `${hotel} has three kinds of rooms. ${suiteText(c)} It is open for 360 days. For the building it pays ${rupees(base / 12)} a month and ${owner}% of takings. Its other costs are ${rupees(total - base)} a year. It wants a profit of ${profit}% of takings. What rent should it charge for a single room for a day?`,
      tables: [suiteTable(c)],
      conventions: ['The percentages for the building and for profit are both on takings, not on cost.'],
      hints: ['Find the takings of the year first.', 'Turn all room-days let into single room-days.'],
      working: [
        { title: 'Costs apart from the share of takings', text: `${rupees(base)} + ${rupees(total - base)} = ${rupees(total)}` },
        { title: 'Takings', text: `${rupees(total)} ÷ ${100 - owner - profit}% = ${rupees(equal * answer)}` },
        { title: 'Single room-days', text: `${count(c.days[0])} + ${count(c.days[1])} × ${c.dbl} + ${count(c.days[2])} × ${c.dbl * c.fam} = ${count(equal)}` },
        { title: 'Rent', text: `${rupees(equal * answer)} ÷ ${count(equal)} = ${rupees(answer)}` },
      ],
      explanation: `Takings of ${rupees(equal * answer)} over ${count(equal)} single room-days need a rent of ${rupees(answer)}.`,
      answer,
      errors: [
        err((total * (100 + owner + profit)) / 100 / equal, 'Took both percentages on cost.', 'They are percentages of takings.', true),
        err((equal * answer) / plain, 'Spread the takings over plain room-days.', 'Double and family rooms bring in more, so weigh them by rent.'),
        err(takingsFor(total, profit) / equal, 'Left out the building owner’s share of takings.', 'It has to come out of the takings as well.'),
        err(takingsFor(total - base + base / 12, owner, profit) / equal, 'Took the rent of the building for one month.', 'The other figures are for the year.'),
        err((equal * answer) / (c.days[0] + c.days[1] * c.dbl + c.days[2] * c.fam), `Took the family room at ${c.fam} times the single rent.`, 'Its rent is tied to the double room.'),
      ],
    };
  },
  check: (q) => {
    const [month = NaN, other = NaN] = amounts(q);
    return (12 * month + other) / (1 - (at(percents(q), 0) + at(percents(q), 1)) / 100) / printedEqual(q);
  },
});

const seasonRent = figureTemplate({
  id: 'C21.room-rent-in-the-season',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hotel = pickHotel(rng);
    const [rooms, high, low] = [10 * rng.int(4, 12), rng.pick([75, 80, 85, 90]), rng.pick([30, 35, 40, 45, 50])];
    const [part, profit, room] = [rng.pick([50, 60, 70, 75]), rng.pick([15, 20, 25]), rng.pick([40, 50, 60, 75, 80])];
    const [peak, lean] = [(rooms * 180 * high) / 100, (rooms * 180 * low) / 100];
    const full = peak + (lean * part) / 100;
    const answer = 20 * rng.int(30, 90);
    const cost = (full * answer * (100 - profit)) / 100;
    const other = cost - room * (peak + lean);
    if (!whole(peak, lean, full, cost, other)) return null;
    return {
      text: `${hotel}, in the hills, has ${rooms} rooms. In the six months of the season ${high}% of them are let. In the other six months ${low}% are let, and guests then pay ${part}% of the full rent. Room attendants and supplies cost ${rupees(room)} for each room-day let. All other costs are ${rupees(other)} a year. The hotel wants a profit of ${profit}% of takings. Taking every month as 30 days, what should the full rent of a room for a day be?`,
      hints: ['An off-season room-day brings in only part of the full rent.', 'The attendants are paid for every room-day let, whatever the guest pays.'],
      working: [
        { title: 'Room-days let', text: `Season ${count(peak)}; off-season ${count(lean)}` },
        { title: 'Total cost', text: `${count(peak + lean)} × ${rupees(room)} + ${rupees(other)} = ${rupees(cost)}` },
        { title: 'Takings', text: `${rupees(cost)} ÷ ${100 - profit}% = ${rupees(full * answer)}` },
        { title: 'Days at full rent', text: `${count(peak)} + ${count(lean)} × ${part}% = ${count(full)}` },
        { title: 'Full rent', text: `${rupees(full * answer)} ÷ ${count(full)} = ${rupees(answer)}` },
      ],
      explanation: `The full rent is ${rupees(answer)}, and off-season guests pay ${rupees((answer * part) / 100)}.`,
      answer,
      errors: [
        err((full * answer) / (peak + lean), 'Counted off-season room-days at the full rent.', `Guests then pay only ${part}% of it.`, true),
        err((cost * (100 + profit)) / 100 / full, 'Took the profit on cost.', 'The profit is a percentage of takings.'),
        err(cost / full, 'Left out the profit.', 'The rent must bring in the profit as well.'),
        err((full * answer) / peak, 'Spread the takings over the season only.', 'Off-season guests pay a part of them.'),
        err(takingsFor(cost, profit, profit) / full, 'Took the profit off twice.', 'Divide by the cost percentage once.'),
        err((answer * part) / 100, 'Gave the off-season rent.', 'The question asks for the full rent.'),
      ],
    };
  },
  check: (q) => {
    const [room = NaN, other = NaN] = amounts(q);
    const [high = NaN, low = NaN, part = NaN, profit = NaN] = percents(q);
    const n = grab(q, /has (\d+) rooms/) * 1.8;
    return (n * (high + low) * room + other) / ((1 - profit / 100) * n * (high + (low * part) / 100));
  },
});

// ---------------------------------------------------------------- c8: hospitals and other services

const patientDays = figureTemplate({
  id: 'C21.patient-days-of-a-year',
  conceptId: 'c8',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const h = pickHospital(rng);
    const [beds, full] = [5 * rng.int(4, 12), 10 * rng.int(9, 20)];
    const [part, partDays, extra] = [beds - 5 * rng.int(1, 3), 10 * rng.int(6, 14), 10 * rng.int(12, 60)];
    const answer = beds * full + part * partDays + extra;
    return {
      text: `The special ward of ${h} has ${beds} beds. Last year all of them were in use on ${full} days, and ${part} of them on another ${partDays} days. On the other days the ward was closed. When it was full, extra beds were hired. They were used for ${extra} bed-days in all, over and above the beds of the ward. How many patient-days did the ward serve?`,
      hints: ['One patient in one bed for one day is one patient-day.'],
      working: [
        { title: 'All beds in use', text: `${beds} × ${full} = ${count(beds * full)}` },
        { title: 'Some beds in use', text: `${part} × ${partDays} = ${count(part * partDays)}` },
        { title: 'With the extra beds', text: `${count(beds * full)} + ${count(part * partDays)} + ${count(extra)} = ${count(answer)}` },
      ],
      explanation: `The ward served ${count(answer)} patient-days, of which ${count(extra)} were in hired beds.`,
      answer,
      errors: [
        err(answer - extra, 'Left out the hired beds.', 'Patients in hired beds are served by the ward too.', true),
        err(beds * (full + partDays) + extra, 'Counted all the beds on every open day.', `On ${partDays} days only ${part} beds were in use.`),
        err(beds * full + extra, 'Left out the days on which only some beds were in use.', 'Patients were treated on those days as well.'),
        err(beds * 365, 'Counted every bed on every day of the year.', 'That is what the ward could offer, not what it served.'),
        err(beds * full + part * partDays - extra, 'Took the hired beds off.', 'They come on top of the beds of the ward.'),
      ],
    };
  },
  check: (q) => grab(q, /has (\d+) beds/) * grab(q, /use on (\d+) days/) + grab(q, /and (\d+) of them/) * grab(q, /another (\d+) days/) + grab(q, /for (\d+) bed-days/),
});

const wards = figureTemplate({
  id: 'C21.cost-of-a-ward-patient-day',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const h = pickHospital(rng);
    const [gBeds, iBeds] = [10 * rng.int(6, 15), 2 * rng.int(5, 12)];
    const [gOcc, iOcc, k] = [rng.pick([70, 75, 80, 85]), rng.pick([60, 80, 90]), rng.pick([3, 4, 5])];
    const [g, i] = [(gBeds * gOcc * 30) / 100, (iBeds * iOcc * 30) / 100];
    const answer = 5 * rng.int(160, 360);
    const cost = answer * (g + k * i);
    if (!whole(g, i, cost)) return null;
    return {
      text: `In a month of 30 days ${h} spent ${rupees(cost)} on its two wards. The general ward has ${gBeds} beds, and ${gOcc}% of them were in use on average. The intensive care unit has ${iBeds} beds, with ${iOcc}% in use. A patient-day in intensive care is taken to cost ${k} times as much as one in the general ward. What is the cost of a patient-day in the general ward?`,
      hints: ['Turn the patient-days in intensive care into general patient-days first.'],
      working: [
        { title: 'Patient-days', text: `General ${gBeds} × ${gOcc}% × 30 = ${count(g)}; intensive care ${iBeds} × ${iOcc}% × 30 = ${count(i)}` },
        { title: 'General patient-days', text: `${count(g)} + ${count(i)} × ${k} = ${count(g + k * i)}` },
        { title: 'Cost of one', text: `${rupees(cost)} ÷ ${count(g + k * i)} = ${rupees(answer)}` },
      ],
      explanation: `One patient-day in intensive care counts as ${k}, so the cost is spread over ${count(g + k * i)} general patient-days.`,
      answer,
      errors: [
        err(cost / (g + i), 'Added the patient-days of the two wards as they are.', `A day in intensive care counts as ${k} general days.`, true),
        err(cost / (g * k + i), 'Gave the higher weight to the general ward.', 'Intensive care is the costlier service.'),
        err(cost / (30 * (gBeds + k * iBeds)), 'Counted every bed as in use.', 'The patients treated must bear the whole cost.'),
        err(answer * k, 'Gave the cost of a patient-day in intensive care.', 'The question asks about the general ward.'),
        err(cost / g, 'Left out intensive care.', 'Its patients bear part of the cost.'),
      ],
    };
  },
  check: (q) => {
    const [g = NaN, i = NaN] = percents(q);
    const days = 0.3 * (grab(q, /general ward has (\d+)/) * g + grab(q, /care unit has (\d+)/) * i * grab(q, /cost (\d+) times/));
    return at(amounts(q), 0) / days;
  },
});

const hospitalBreakEven = figureTemplate({
  id: 'C21.break-even-patient-days',
  conceptId: 'c8',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const h = pickHospital(rng);
    const days = 100 * rng.int(50, 120);
    const each = { fees: 25 * rng.int(12, 24), food: 10 * rng.int(12, 25), medicine: 10 * rng.int(15, 35), laundry: 5 * rng.int(8, 20) };
    const variable = each.fees + each.food + each.medicine + each.laundry;
    const charge = 100 * Math.round((variable * (1.6 + 0.8 * rng.next())) / 100);
    const answer = 10 * rng.int(Math.round(days * 0.045), Math.round(days * 0.085));
    const fixed = (charge - variable) * answer;
    const rent = 1000 * Math.round((fixed * 0.2) / 1000);
    const nurses = 1000 * Math.round((fixed * 0.5) / 1000);
    const other = fixed - rent - nurses;
    if (!whole(fixed, other)) return null;
    const totalVariable = variable * days;
    return {
      text: `A care unit of ${h} served ${count(days)} patient-days last year and charged ${rupees(charge)} for each. Its costs of the year are given below. Doctors are paid for each visit to a patient. How many patient-days does the unit need in a year to cover its costs?`,
      tables: [money([['Rent of the building', rent], ['Fees of doctors', each.fees * days], ['Salaries of nurses and staff', nurses], ['Food for patients', each.food * days], ['Medicines', each.medicine * days], ['Laundry', each.laundry * days], ['Repairs and office costs, fixed', other]])],
      conventions: ['Fees of doctors, food, medicines and laundry vary with patient-days. The other costs are fixed.'],
      hints: ['Find the variable cost of one patient-day.', 'What does one patient-day leave towards the fixed costs?'],
      working: [
        { title: 'Variable cost of a patient-day', text: `${rupees(totalVariable)} ÷ ${count(days)} = ${rupees(variable)}` },
        { title: 'Contribution of a patient-day', text: `${rupees(charge)} − ${rupees(variable)} = ${rupees(charge - variable)}` },
        { title: 'Fixed costs', text: `${rupees(rent)} + ${rupees(nurses)} + ${rupees(other)} = ${rupees(fixed)}` },
        { title: 'Break-even', text: `${rupees(fixed)} ÷ ${rupees(charge - variable)} = ${count(answer)}` },
      ],
      explanation: `Each patient-day leaves ${rupees(charge - variable)}, so ${count(answer)} of them cover the fixed costs of ${rupees(fixed)}.`,
      answer,
      errors: [
        err((fixed + totalVariable) / charge, 'Divided all the costs by the charge.', 'Fewer patient-days would also mean less variable cost.', true),
        err(fixed / charge, 'Divided the fixed costs by the charge.', 'Part of each charge goes to food, medicines and the like.'),
        err((fixed + each.fees * days) / (charge - variable + each.fees), 'Took the fees of doctors as fixed.', 'Doctors are paid for each visit.'),
        err((fixed - other) / (charge - variable), 'Left out repairs and office costs.', 'They are fixed costs to be covered too.'),
        err(days - answer, 'Gave the patient-days above the break-even point.', 'That is the margin of safety.'),
      ],
    };
  },
  check: (q) => {
    const variable = sum(['Fees of doctors', 'Food for patients', 'Medicines', 'Laundry'].map((l) => val(q, l))) / grab(q, /served ([\d,]+) patient-days/);
    const fixed = sum(['Rent of the building', 'Salaries of nurses and staff', 'Repairs and office costs, fixed'].map((l) => val(q, l)));
    return breakEvenDays(fixed, at(amounts(q), 0), variable);
  },
});

const power = figureTemplate({
  id: 'C21.cost-of-a-unit-of-power',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const [made, own, coal, price] = [1000 * rng.int(300, 900), rng.pick([4, 5, 8, 10]), 10 * rng.int(20, 45), 100 * rng.int(32, 60)];
    const used = (made * (100 - own)) / 100;
    const answer = rng.int(110, 180) / 20;
    const ash = 1000 * rng.int(30, 90);
    const fuel = coal * price;
    const wages = Math.round(answer * used + ash - fuel);
    if (!whole(used, wages) || wages < 0.15 * fuel || wages > 1.5 * fuel) return null;
    const cost = fuel + wages - ash;
    return {
      text: `The power house of a mill made ${count(made)} kWh in a month and used ${own}% of it to run its own machines. The rest went to the mill. It burnt ${coal} tonnes of coal at ${rupees(price)} a tonne. Wages, repairs and depreciation came to ${rupees(wages)}. Ash was sold for ${rupees(ash)}. What did one kWh supplied to the mill cost?`,
      hints: ['Which kWh are of use to the mill?', 'What does the sale of ash do to the cost?'],
      working: [
        { title: 'Cost', text: `${coal} × ${rupees(price)} + ${rupees(wages)} − ${rupees(ash)} = ${rupees(cost)}` },
        { title: 'kWh supplied', text: `${count(made)} × ${100 - own}% = ${count(used)}` },
        { title: 'Cost of one', text: `${rupees(cost)} ÷ ${count(used)} = ${rate(answer)}` },
      ],
      explanation: `The ${count(used)} kWh that reach the mill bear the net cost of ${rupees(cost)}.`,
      answer,
      errors: [
        err(cost / made, 'Divided by all the power made.', 'What the power house uses itself is not supplied.', true),
        err((cost + ash) / used, 'Left out the sale of ash.', 'It lowers the cost of the power.'),
        err((cost + 2 * ash) / used, 'Added the sale of ash to the cost.', 'Money received lowers the cost.'),
        err(fuel / used, 'Took only the coal.', 'Wages, repairs and depreciation are part of the cost.'),
        err((cost + ash) / made, 'Left out the sale of ash and divided by all the power made.', 'Take the ash off the cost, and count only the power supplied.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, wages = NaN, ash = NaN] = amounts(q);
    return (grab(q, /burnt (\d+) tonnes/) * price + wages - ash) / (grab(q, /made ([\d,]+) kWh/) * (1 - at(percents(q), 0) / 100));
  },
});

export const figureTemplates: Template[] = [
  emptyReturn, absolute, commercial, passengers, costPerPassengerKm, occupancy, taxi, delivery, freight, takings, fare,
  roomDays, equivalent, singleRent, seasonRent, patientDays, wards, hospitalBreakEven, power,
].map((t) => twoMarks(t));
