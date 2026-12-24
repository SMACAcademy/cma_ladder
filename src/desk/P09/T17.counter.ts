/** T17.d1 and T17.d2: averages at one counter with the cost of a quicker server, and the hours of a year with 0, 1, 2 or more present. */
import { chanceOf, chanceOfAtLeast, hourlyCost, singleServer } from '@/engine/operations/queue';
import type { Rng } from '@/generators/rng';
import { LONG_RUN, SIMPLE, SYSTEM, cap, short } from '@/generators/T/T17.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const unitOf = unitsFor('T17');
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const pct = (x: number) => `${short(100 * x)}%`;

// ---------------------------------------------------------------- d1: averages and a quicker server

const STORES = [
  { firm: 'Trishul Motors', place: 'tool store', who: 'mechanics', one: 'mechanic', server: 'storekeeper' },
  { firm: 'Lohit Shipyard', place: 'drawing office', who: 'fitters', one: 'fitter', server: 'archivist' },
  { firm: 'Bhagirathi Looms', place: 'yarn counter', who: 'weavers', one: 'weaver', server: 'issuer' },
  { firm: 'Palar Telecom', place: 'test desk', who: 'technicians', one: 'technician', server: 'tester' },
  { firm: 'Damodar Steel', place: 'gauge room', who: 'turners', one: 'turner', server: 'keeper of the gauges' },
] as const;
/** Arrivals and services an hour that give a whole number in the system and whole minutes for stay and wait. */
const PAIRS = [[9, 12], [8, 10], [12, 15], [15, 20], [16, 20], [24, 30], [10, 12], [25, 30]] as const;

function buildCounter(rng: Rng): DeskSheet | null {
  const s = rng.pick(STORES);
  const [a, m] = rng.pick(PAIRS);
  const extra = rng.pick([2, 3, 4, 5, 6, 8, 10].filter((d) => a + d > m && Number.isInteger((10 * a) / d) && a / d >= 1));
  const fast = a + extra;
  const hours = rng.pick([8, 10] as const);
  const wage = rng.step(150, 250, 10);
  const more = rng.step(50, 300, 10);
  const lost = rng.step(100, 300, 20);
  const [now, then] = [singleServer(a, m), singleServer(a, fast)];
  const [c1, c2] = [tidy(hourlyCost(a, m, wage, lost) * hours), tidy(hourlyCost(a, fast, wage + more, lost) * hours)];
  if (Math.abs(c1 - c2) < 300) return null;
  const gain = c1 > c2;
  const [L, L2, stay, wait] = [now.inSystem, then.inSystem, tidy(60 * now.timeInSystem), tidy(60 * now.timeWaiting)];
  return {
    prompt: {
      text: `At the ${s.place} of ${s.firm}, ${a} ${s.who} arrive in an hour on average. The ${s.server} can serve ${m} in an hour and is paid ${inr(wage)} an hour. An hour of a ${s.one} is worth ${inr(lost)}. The ${s.place} is open for ${hours} hours a day.\n\n(a) For what share of the time is the ${s.server} busy, and for how many hours a day idle?\n(b) How many ${s.who} are there on average, and how many of them wait?\n(c) How long does a ${s.one} stay on average, and how long is the wait before the service?\n(d) Find the cost of a day: the wage and the lost time of the ${s.who}.\n(e) With a new filing system and training, ${fast} could be served in an hour. The ${s.server} and the system would then cost ${inr(wage + more)} an hour. Should the firm do it?`,
    },
    conventions: [SIMPLE, SYSTEM, `The time of the ${s.who} is lost while they wait and while they are being served.`],
    checkpoints: [
      plainCheck('inside', `Average number of ${s.who} in the system`, L, 'Arrival rate divided by the spare rate.'),
      plainCheck('stay', `Average time of a ${s.one} in the system (minutes)`, stay, 'One divided by the spare rate, in minutes.'),
      plainCheck('wait', 'Average wait before the service (minutes)', wait, 'The time in the system less one service.', (own) => tidy((own.stay ?? 0) - 60 / m)),
      rupeeCheck('cost1', 'Cost of a day now', c1, 'Wage of the day, and the number in the system for all hours of the day.', (own) => hours * (wage + (own.inside ?? 0) * lost)),
      rupeeCheck('cost2', 'Cost of a day after the change', c2, 'Find the number in the system with the new rate first.'),
      rupeeCheck('gap', 'Difference between the two costs in a day', Math.abs(c1 - c2), 'The larger cost less the smaller one.', (own) => Math.abs((own.cost1 ?? 0) - (own.cost2 ?? 0))),
    ],
    answer: [
      { text: `**(a) Use**\nArrival rate λ = ${a}, service rate μ = ${m} an hour.\nρ = λ ÷ μ = ${a} ÷ ${m} = **${pct(now.use)}**\nIdle: ${pct(1 - now.use)} of ${hours} hours = **${short((1 - now.use) * hours)} hours** a day` },
      { text: `**(b) Average numbers**\nIn the system: λ ÷ (μ − λ) = ${a} ÷ ${m - a} = **${num(L)}**\nWaiting: ${num(L)} − ρ = ${num(L)} − ${short(now.use)} = **${short(now.waiting)}**` },
      { text: `**(c) Average times**\nIn the system: 60 ÷ (μ − λ) = 60 ÷ ${m - a} = **${num(stay)} minutes**\nOne service: 60 ÷ ${m} = ${short(60 / m)} minutes\nWait: ${num(stay)} − ${short(60 / m)} = **${num(wait)} minutes**` },
      {
        text: `**(d) and (e) Cost of a day**\nAfter the change: ${a} ÷ (${fast} − ${a}) = ${short(L2)} ${s.who} in the system`,
        tables: [{
          head: ['', 'Now (₹)', 'After the change (₹)'],
          rows: [
            [`Service: ${hours} × ${inr(wage)}; ${hours} × ${inr(wage + more)}`, num(wage * hours), num((wage + more) * hours)],
            [`Lost time: ${hours} × ${num(L)} × ${inr(lost)}; ${hours} × ${short(L2)} × ${inr(lost)}`, num(L * hours * lost), num(L2 * hours * lost)],
            ['**Cost of a day**', `**${num(c1)}**`, `**${num(c2)}**`],
          ],
        }],
      },
      { text: gain ? `**Yes.** The change costs ${inr(more * hours)} a day more for the service. It saves ${inr((L - L2) * hours * lost)} of lost time. The firm gains **${inr(c1 - c2)} a day**.` : `**No.** The change saves ${inr((L - L2) * hours * lost)} of lost time a day, but it costs ${inr(more * hours)} more for the service. The firm would lose **${inr(c2 - c1)} a day**.` },
    ],
    guide: [
      step(0.5, `Use of ${pct(now.use)}`),
      step(0.5, `Idle for ${short((1 - now.use) * hours)} hours a day`),
      step(1, `${num(L)} in the system and ${short(now.waiting)} waiting`),
      step(1, `Time in the system of ${num(stay)} minutes`),
      step(1, `Wait of ${num(wait)} minutes`),
      step(1, `Cost of a day now: ${inr(c1)}, with the number in the system and not only those who wait`),
      step(1, `Cost of a day after the change: ${inr(c2)}, with ${short(L2)} in the system`),
      step(1, `${gain ? 'Accepts the change' : 'Rejects the change'}: a difference of ${inr(Math.abs(c1 - c2))} a day`),
    ],
    watch: [
      `The number waiting is the number in the system less ρ. Do not take off 1: the ${s.server} is not always busy.`,
      'Rates are for one hour. Turn the times into minutes at the end.',
      'For the cost, use the average number in the system. The time of the service is lost too.',
    ],
  };
}

/** The averages as sums over the shares of time with n present. */
function sums(a: number, m: number) {
  let [share, inside, wait] = [1 - a / m, 0, 0];
  for (let n = 0; n < 2000; n++) {
    inside += n * share;
    wait += (n * 60 * share) / m;
    share *= a / m;
  }
  return { inside, wait };
}

function verifyCounter(s: DeskSheet): boolean {
  const [a, m, fast] = [grab(s, /, (\d+) \S+ arrive/), grab(s, /can serve (\d+) in/), grab(s, /training, (\d+) could/)];
  const [w1, w2, lost, hours] = [grab(s, /is paid ₹ ([\d,]+)/), grab(s, /then cost ₹ ([\d,]+)/), grab(s, /is worth ₹ ([\d,]+)/), grab(s, /open for (\d+) hours/)];
  const [x, y] = [sums(a, m), sums(a, fast)];
  const day = (w: number, inside: number) => tidy(hours * (w + inside * lost));
  const [c1, c2] = [day(w1, x.inside), day(w2, y.inside)];
  return agrees(s, { inside: tidy(x.inside), stay: tidy(x.wait + 60 / m), wait: tidy(x.wait), cost1: c1, cost2: c2, gap: Math.abs(c1 - c2) });
}

export const counterUnit = unitOf(1, 'Averages at one counter, and a quicker service', 'Use, average numbers and times, the cost of a day, and a decision on better service', { build: buildCounter, verify: verifyCounter });

// ---------------------------------------------------------------- d2: hours of a year with n present

const OFFICES = [
  { firm: 'Harini Notary Office', server: 'the notary', who: 'clients', one: 'client', use: 'to file papers' },
  { firm: 'Nandan Pet Clinic', server: 'the vet', who: 'owners of pets', one: 'owner', use: 'to clean the instruments' },
  { firm: 'Swara Hearing Centre', server: 'the technician', who: 'patients', one: 'patient', use: 'to adjust the devices' },
  { firm: 'Ganga Loan Desk', server: 'the officer', who: 'applicants', one: 'applicant', use: 'to check old files' },
  { firm: 'Tulsi Shoe Repairs', server: 'the cobbler', who: 'customers', one: 'customer', use: 'to finish larger jobs' },
] as const;
/** Minutes between arrivals, minutes of a service, and days in the year. */
const GAPS = [[10, 8, 250], [5, 4, 250], [15, 12, 250], [10, 6, 250], [20, 12, 250], [10, 5, 250], [12, 6, 250], [16, 8, 250], [12, 9, 240], [20, 15, 240], [16, 12, 240], [8, 6, 240], [15, 6, 250]] as const;

function buildYear(rng: Rng): DeskSheet | null {
  const o = rng.pick(OFFICES);
  const [gap, time, days] = rng.pick(GAPS);
  const year = days * 8;
  const [a, m] = [60 / gap, 60 / time];
  const rho = time / gap;
  const more = rng.pick([0.9, 0.95] as const);
  const h = (x: number) => tidy(x * year);
  const [idle, one, waits, stands] = [h(chanceOf(0, a, m)), h(chanceOf(1, a, m)), h(chanceOfAtLeast(2, a, m)), h(chanceOfAtLeast(3, a, m))];
  const q = singleServer(a, m);
  const wait = tidy(60 * q.timeWaiting);
  const [L, big] = [q.inSystem, more / (1 - more)];
  if (![idle, one, waits, stands, wait].every(Number.isInteger)) return null;
  return {
    prompt: {
      text: `At ${o.firm}, a new ${o.one} arrives every ${gap} minutes on average. ${cap(o.server)} needs ${time} minutes for each of them on average. The office is open for 8 hours on ${days} days of the year. There is a seat for the ${o.one} being served and one chair for those who wait.\n\n(a) For how many hours of the year is nobody there, so that ${o.server} has time ${o.use}?\n(b) For how many hours is just one ${o.one} there?\n(c) For how many hours is at least one ${o.one} waiting?\n(d) For how many hours does somebody have to stand?\n(e) How long is the average wait before the service?\n(f) ${cap(o.server)} would like to be busy for ${pct(more)} of the time, with the same time for each ${o.one}. What would happen to the average number of ${o.who} in the office?`,
    },
    conventions: [SIMPLE, LONG_RUN, 'All who wait stay in the office, on the chair or standing.'],
    checkpoints: [
      plainCheck('idle', 'Hours of the year with nobody there', idle, 'The idle share of all open hours.'),
      plainCheck('one', `Hours with just one ${o.one}`, one, 'The hours with nobody, times the use.', (own) => (own.idle ?? 0) * rho),
      plainCheck('waits', 'Hours in which somebody waits', waits, 'At least two must be there: one served, one waiting.', (own) => year - (own.idle ?? 0) - (own.one ?? 0)),
      plainCheck('stands', 'Hours in which somebody stands', stands, 'One is served, one sits on the chair, and one more must be there.', (own) => (own.waits ?? 0) * rho),
      plainCheck('wait', 'Average wait (minutes)', wait, 'The time in the system less one service.'),
    ],
    answer: [
      { text: `Open hours: ${days} × 8 = ${num(year)} a year\nUse: ρ = ${time} ÷ ${gap} = ${short(rho)}, the same as λ ÷ μ with λ = 60 ÷ ${gap} and μ = 60 ÷ ${time} an hour` },
      {
        text: '**(a) to (d) Hours of the year**',
        tables: [{
          head: ['Case', 'In the system', 'Share of the time', 'Hours'],
          rows: [
            ['Nobody there', '0', `1 − ρ = ${short(1 - rho)}`, num(idle)],
            [`Just one ${o.one}`, '1', `${short(1 - rho)} × ${short(rho)} = ${String(tidy((1 - rho) * rho))}`, num(one)],
            ['Somebody waits', '2 or more', `${short(rho)} × ${short(rho)} = ${String(tidy(rho ** 2))}`, num(waits)],
            ['Somebody stands', '3 or more', `${short(rho)} × ${short(rho)} × ${short(rho)} = ${String(tidy(rho ** 3))}`, num(stands)],
          ],
        }],
      },
      { text: `Check: ${num(idle)} + ${num(one)} + ${num(waits)} = ${num(year)} hours` },
      { text: `**(e) Average wait**\nTime in the system: ${time} ÷ (1 − ${short(rho)}) = ${short(60 * q.timeInSystem)} minutes\nWait: ${short(60 * q.timeInSystem)} − ${time} = **${num(wait)} minutes**` },
      { text: `**(f) A use of ${pct(more)}**\nAverage number in the system = ρ ÷ (1 − ρ).\nNow: ${short(rho)} ÷ ${short(1 - rho)} = ${short(L)}. At ${pct(more)}: ${short(more)} ÷ ${short(1 - more)} = **${short(big)}**.\nThe office would have about ${short(Math.round((big / L) * 10) / 10)} times as many ${o.who} in it on average. Queues are worked off in idle time, and hardly any would be left. Many would give up and go elsewhere.` },
    ],
    guide: [
      step(1, `Use of ${short(rho)}, and ${num(idle)} hours with nobody there`),
      step(1, `${num(one)} hours with just one present`),
      step(1, `Somebody waits when two or more are there: ${num(waits)} hours`),
      step(1, `Somebody stands when three or more are there: ${num(stands)} hours`),
      step(1, `Average wait of ${num(wait)} minutes`),
      step(1, `Average number of ${short(L)} now and ${short(big)} at a use of ${pct(more)}`),
      step(1, 'Conclusion: the queue grows much faster than the use, as the idle time that clears it is gone'),
    ],
    watch: [
      'Count the person being served. One waits if two are there, and one stands if three are there.',
      '“Just one” needs the factor 1 − ρ. “Two or more” does not.',
      'The hours with nobody, with just one, and with two or more must add up to all open hours.',
    ],
  };
}

function verifyYear(s: DeskSheet): boolean {
  const [gap, time, days] = [grab(s, /every (\d+) minutes/), grab(s, /needs (\d+) minutes/), grab(s, /hours on (\d+) days/)];
  const year = 8 * days;
  const share = (n: number) => (1 - time / gap) * (time / gap) ** n;
  const h = (x: number) => tidy(x * year);
  return agrees(s, { idle: h(share(0)), one: h(share(1)), waits: h(1 - share(0) - share(1)), stands: h(1 - share(0) - share(1) - share(2)), wait: tidy(sums(60 / gap, 60 / time).wait) });
}

export const yearUnit = unitOf(2, 'Hours of a year with nobody, one or more present', 'Shares of time turned into hours, the average wait, and what a fuller day would do', { build: buildYear, verify: verifyYear });
