/**
 * T17 figure templates: use of a server, average numbers and times, chances of a given number, and the cost of
 * waiting. Each `check` reads the printed rates again and adds up n × its chance, or goes by Little's law.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { chanceOf, chanceOfAtLeast, constantService, hourlyCost, singleServer } from '@/engine/operations/queue';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees, type OptionFormat } from '../C/costing.shared';
import { LONG_RUN, MINUTES, SIMPLE, SYSTEM, TWO, WHOLE_PERCENT, cap, drawRates, meanBySum, pickPlace, ratesTable, readRates, short, twoMarks } from './T17.shared';

const STEADY = [SIMPLE, LONG_RUN];
const ONE_PERCENT: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
const AN_HOUR: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };
const mins = (x: number) => (short(x) === '1' ? '1 minute' : `${short(x)} minutes`);
const hoursOf = (x: number) => (short(x) === '1' ? '1 hour' : `${short(x)} hours`);
const pct = (x: number) => `${short(100 * x)}%`;
const NUM = ['none', 'one', 'two', 'three', 'four', 'five'] as const;
const inSum = (n: number) => n;
const waitSum = (n: number) => Math.max(0, n - 1);

// ---------------------------------------------------------------- c3: use of the server

const busyShare = figureTemplate({
  id: 'T17.use-of-the-server',
  conceptId: 'c3',
  difficulty: 'easy',
  format: WHOLE_PERCENT,
  build(rng) {
    const p = pickPlace(rng);
    const gap = rng.pick([4, 5, 8, 10, 20, 25] as const);
    const time = rng.int(Math.ceil(gap * 0.3), gap - 1);
    const use = time / gap;
    if (100 * use % 1 !== 0) return null;
    return {
      text: `At ${p.at}, a ${p.one} arrives every ${gap} minutes on average. To serve one takes ${time} minutes on average. For what share of the time is ${p.server} busy?`,
      conventions: [LONG_RUN, 'All who arrive are served.'],
      hints: ['How many minutes of work does each arrival bring, and how many minutes pass until the next one?'],
      working: [
        { title: 'Rates in an hour', text: `arrivals 60 ÷ ${gap} = ${short(60 / gap)}; possible services 60 ÷ ${time} = ${short(60 / time)}` },
        { title: 'Use', text: `${time} ÷ ${gap} = ${pct(use)}, which is the arrival rate ÷ the service rate` },
      ],
      explanation: `Every ${gap} minutes bring ${time} minutes of work, so ${p.server} is busy for ${pct(use)} of the time.`,
      answer: 100 * use,
      errors: [
        err(100 * (1 - use), 'Gave the idle share.', `The busy share is ${time} out of ${gap} minutes.`, true),
        err((100 * time) / (gap + time), 'Added the two times for the base.', 'The time between two arrivals already contains the time of the service.'),
        err((100 * gap) / (gap + time), 'Set the time between arrivals against the sum of the two.', 'Compare the time of one service with the time between two arrivals.'),
        err((100 * (gap - time)) / time, 'Compared the spare minutes with the minutes of service.', 'The base is the time between two arrivals.'),
      ],
    };
  },
  check: (q) => (100 * (60 / grab(q, /every (\d+) minutes/))) / (60 / grab(q, /takes (\d+) minutes/)),
});

const idleHours = figureTemplate({
  id: 'T17.busy-or-idle-hours',
  conceptId: 'c3',
  difficulty: 'easy',
  format: AN_HOUR,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng, (x, y) => x / y !== 0.5);
    const open = rng.pick([5, 6, 8, 10] as const);
    const use = a / s;
    const busy = rng.bool();
    const [work, idle] = [open * use, open * (1 - use)];
    const answer = busy ? work : idle;
    if (idle < 0.8 || Math.abs(idle * 10 - Math.round(idle * 10)) > 1e-9) return null;
    return {
      text: `${cap(p.at)} is open for ${open} hours a day. For how many of these hours is ${p.server} **${busy ? 'at work' : 'without work'}**, on average?`,
      tables: [ratesTable(p, a, s)],
      conventions: [LONG_RUN, 'All who arrive are served.'],
      hints: ['First find the share of the time with work.'],
      working: [
        { title: 'Use', text: `${a} ÷ ${s} = ${pct(use)}` },
        { title: 'Busy hours', text: `${open} × ${pct(use)} = ${short(work)}` },
        ...(busy ? [] : [{ title: 'Idle hours', text: `${open} − ${short(work)} = ${short(idle)}` }]),
      ],
      explanation: `${cap(p.server)} is busy for ${pct(use)} of the time, ${short(work)} of ${open} hours, and idle for ${hoursOf(idle)}. The idle time is spread over the day in short breaks.`,
      answer,
      errors: [
        busy ? err(idle, 'Gave the idle hours.', `The busy share is the use of ${pct(use)}.`, true) : err(work, 'Gave the busy hours.', `The idle share is one less the use of ${pct(use)}.`, true),
        err((open * (s - a)) / a, 'Compared the spare services with the arrivals.', 'The base is the number that could be served.'),
        err((open * a) / (a + s), 'Added the two rates.', 'The use is the arrival rate divided by the service rate.'),
        err((open * s) / (a + s), 'Added the two rates.', 'The use is the arrival rate divided by the service rate.'),
        ...(busy ? [err(open, 'Counted all open hours.', `Only ${a} of ${s} possible services are needed.`)] : []),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    const open = grab(q, /open for (\d+) hours/);
    const work = (open * a * (60 / s)) / 60;
    return q.prompt.text.includes('without') ? open - work : work;
  },
});

const SIDE = [
  { at: 'the station of Morni Hills', who: 'passengers', servers: 'ticket clerks', server: 'clerk' },
  { at: 'Chandan Bank', who: 'customers', servers: 'tellers', server: 'teller' },
  { at: 'the service centre of Falgu Scooters', who: 'scooters', servers: 'mechanics', server: 'mechanic' },
  { at: 'the blood bank of Karuna Hospital', who: 'donors', servers: 'nurses', server: 'nurse' },
  { at: 'the passport desk of Mahi Travels', who: 'applicants', servers: 'officers', server: 'officer' },
  { at: 'the food court of Reva Mall', who: 'guests', servers: 'cooks', server: 'cook' },
] as const;
const severalServers = figureTemplate({
  id: 'T17.use-of-several-servers',
  conceptId: 'c3',
  difficulty: 'medium',
  format: WHOLE_PERCENT,
  build(rng) {
    const p = rng.pick(SIDE);
    const n = rng.int(2, 5);
    const time = rng.pick([3, 4, 5, 6, 10, 12, 15] as const);
    const s = 60 / time;
    const a = rng.int(Math.ceil(0.4 * n * s), Math.floor(0.94 * n * s));
    const use = a / (n * s);
    const fewer = a / ((n - 1) * s);
    if (Math.abs(100 * use - Math.round(100 * use)) > 1e-9 || Math.abs(use - 0.5) < 0.04) return null;
    return {
      text: `At ${p.at}, ${NUM[n]} ${p.servers} work side by side, each on one of the ${p.who}. On average ${a} ${p.who} arrive in an hour. One service takes ${time} minutes on average. For what share of the time is each ${p.server} busy?`,
      conventions: [LONG_RUN, 'All who arrive are served, and the work is shared evenly.'],
      hints: [`How many ${p.who} can the ${NUM[n]} ${p.servers} serve together in an hour?`],
      working: [
        { title: 'One server', text: `60 ÷ ${time} = ${s} an hour` },
        { title: 'All servers', text: `${n} × ${s} = ${n * s} an hour` },
        { title: 'Use', text: `${a} ÷ ${n * s} = ${pct(use)}` },
      ],
      explanation: `With M servers side by side the use is λ ÷ (M × μ) = ${a} ÷ (${n} × ${s}) = ${pct(use)}. It must be below 100%.`,
      answer: 100 * use,
      errors: [
        err(100 * (1 - use), 'Gave the idle share.', `Of ${n * s} possible services in an hour, ${a} are needed.`, true),
        err((100 * a) / (a + n * s), 'Added the arrivals to the possible services.', 'The base is the number that could be served.'),
        err((100 * (n * s - a)) / a, 'Compared the spare services with the arrivals.', 'The base is the number that could be served.'),
        ...(fewer < 1 ? [err(100 * fewer, 'Counted one server too few.', `There are ${NUM[n]} ${p.servers}, and all of them serve.`)] : []),
        err((100 * n * s) / (a + n * s), 'Set the possible services against the sum of both rates.', 'The use is the arrivals divided by the possible services.'),
        err((100 * a) / (n * s) / n, 'Divided by the number of servers twice.', `Together they can serve ${n * s} an hour. The number of servers is already in it.`),
      ],
    };
  },
  check: (q) => {
    // Minutes of work that come in an hour, against the minutes that all servers have.
    const n = NUM.indexOf(/, (\w+) [a-z ]+ work side by side/.exec(q.prompt.text)?.[1] as 'two');
    return (100 * grab(q, /average (\d+)/) * grab(q, /takes (\d+) minutes/)) / (60 * n);
  },
});

// ---------------------------------------------------------------- c4: average numbers

const numberInSystem = figureTemplate({
  id: 'T17.average-number-in-the-system',
  conceptId: 'c4',
  difficulty: 'easy',
  format: TWO,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const m = singleServer(a, s);
    return {
      text: `How many ${p.who} are at ${p.at} on average, waiting or being served?`,
      tables: [ratesTable(p, a, s)],
      conventions: STEADY,
      hints: ['Divide the arrival rate by the spare rate. What is the spare rate?'],
      working: [{ title: 'Spare rate', text: `${s} − ${a} = ${s - a} an hour` }, { title: 'In the system', text: `${a} ÷ ${s - a} = ${short(m.inSystem)}` }],
      explanation: `The average number in the system is the arrival rate divided by what the server could do beyond it: ${a} ÷ (${s} − ${a}) = ${short(m.inSystem)}.`,
      answer: m.inSystem,
      errors: [
        err(m.waiting, 'Counted only those who wait.', `Those being served belong to the system too. On average they are ${short(m.use)}.`, true),
        err(m.waitingIfAny, 'Put the service rate on top.', 'The arrival rate stands on top.'),
        err(m.use, 'Gave the use of the server.', 'This is the average number being served. Those who wait are missing.'),
        err(m.inSystem + m.use, 'Added those being served once more.', 'The formula already contains them.'),
      ],
    };
  },
  check: (q) => meanBySum(...readRates(q), inSum),
});

const numberWaiting = figureTemplate({
  id: 'T17.average-number-waiting',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TWO,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const m = singleServer(a, s);
    return {
      text: `How many ${p.who} stand in the queue at ${p.at} on average, not counting anybody who is being served?`,
      tables: [ratesTable(p, a, s)],
      conventions: STEADY,
      hints: ['Find the average number in the system first. How many are being served on average? It is not one.'],
      working: [
        { title: 'In the system', text: `${a} ÷ (${s} − ${a}) = ${short(m.inSystem)}` },
        { title: 'Being served', text: `${a} ÷ ${s} = ${short(m.use)}` },
        { title: 'Waiting', text: `${short(m.inSystem)} − ${short(m.use)} = ${short(m.waiting)}` },
      ],
      explanation: `The average number waiting is λ² ÷ (μ(μ − λ)) = ${a} × ${a} ÷ (${s} × ${s - a}) = ${short(m.waiting)}.`,
      answer: m.waiting,
      errors: [
        err(m.inSystem, 'Counted those being served too.', `This is the number in the system. On average ${short(m.use)} of them are being served.`, true),
        err(m.inSystem - 1, 'Took off one whole person for the server.', `The server is busy only for ${pct(m.use)} of the time.`),
        err(m.use * m.use, 'Squared the use and stopped there.', 'This must still be divided by the idle share, 1 − ρ.'),
        err(m.waitingIfAny, 'Averaged only over the times with a queue.', 'The question is about all times, those without a queue included.'),
      ],
    };
  },
  check: (q) => meanBySum(...readRates(q), waitSum),
});

const whenThereIsOne = figureTemplate({
  id: 'T17.when-there-is-a-queue',
  conceptId: 'c4',
  difficulty: 'complex',
  format: TWO,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const m = singleServer(a, s);
    const people = rng.bool();
    if (people) {
      return {
        text: `How long is the queue at ${p.at} on average, counted **only over the times at which somebody waits**? Those being served are not counted.`,
        tables: [ratesTable(p, a, s)],
        conventions: STEADY,
        hints: ['The usual average contains many moments with nobody in the queue. For what share of the time does somebody wait?'],
        working: [
          { title: 'Waiting, over all times', text: `${a} × ${a} ÷ (${s} × ${s - a}) = ${short(m.waiting)}` },
          { title: 'Share of the time with a queue', text: `two or more in the system: (${a} ÷ ${s})²` },
          { title: 'Queue when there is one', text: `the first ÷ the second = ${s} ÷ ${s - a} = ${short(m.waitingIfAny)}` },
        ],
        explanation: `The average length of the queues that are not empty is μ ÷ (μ − λ) = ${s} ÷ (${s} − ${a}) = ${short(m.waitingIfAny)}. Over all times the average is only ${short(m.waiting)}.`,
        answer: m.waitingIfAny,
        errors: [
          err(m.waiting, 'Took the average over all times.', 'The moments without a queue pull this average down. They are left out here.', true),
          err(m.inSystem, 'Gave the average number in the system.', 'This counts those being served, and all moments with nobody there.'),
          err(m.waiting + 1, 'Added one person to the average queue.', 'Divide the average queue by the share of the time in which there is one.'),
          err(m.waiting / (1 - m.use), 'Divided by the idle share.', 'Divide by the share of the time in which somebody waits, ρ × ρ.'),
        ],
      };
    }
    return {
      text: `Some ${p.who} are served at once at ${p.at}, and others must wait. How many minutes is the wait on average **for those who must wait**?`,
      tables: [ratesTable(p, a, s)],
      conventions: STEADY,
      hints: ['The usual average contains those with a wait of nil. What share of all must wait?'],
      working: [
        { title: 'Wait, over all', text: `60 × ${a} ÷ (${s} × ${s - a}) = ${mins(60 * m.timeWaiting)}` },
        { title: 'Share of those who must wait', text: `the server is busy when they come: ${a} ÷ ${s}` },
        { title: 'Wait of those who must wait', text: `the first ÷ the second = 60 ÷ ${s - a} = ${mins(60 * m.waitIfAny)}` },
      ],
      explanation: `For those who must wait, the average is 1 ÷ (μ − λ) = 1 ÷ ${s - a} of an hour, or ${mins(60 * m.waitIfAny)}. The formula is the same as for the average time in the system of all who come.`,
      answer: 60 * m.waitIfAny,
      errors: [
        err(60 * m.timeWaiting, 'Took the average over all who come.', 'It contains those who are served at once, with a wait of nil.', true),
        err(60 * (m.waitIfAny + 1 / s), 'Added the service.', 'Only the wait before the service is asked for.'),
        err((60 * m.timeWaiting) / (1 - m.use), 'Divided by the share of those who are served at once.', 'Divide by the share of those who must wait, ρ.'),
        err(60 / s, 'Gave the time of one service.', 'Several may be before you.'),
        err(60 / a, 'Gave the time between two arrivals.', 'This says how often somebody comes, not how long they wait.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    const rho = a / s;
    return q.prompt.text.includes('How long is the queue') ? meanBySum(a, s, waitSum) / meanBySum(a, s, (n) => (n > 1 ? 1 : 0)) : (60 * meanBySum(a, s, inSum)) / s / rho;
  },
});

const growth = figureTemplate({
  id: 'T17.growth-of-the-queue',
  conceptId: 'c4',
  difficulty: 'complex',
  format: TWO,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng, (x, y) => x / y < 0.85);
    const [b] = drawRates(rng, (x, y) => y === s && x >= a) as readonly [number, number];
    if (b === a) return null;
    const [old, now] = [singleServer(a, s), singleServer(b, s)];
    const answer = now.inSystem - old.inSystem;
    return {
      text: `At ${p.at}, ${s} ${p.who} an hour can be served on average. Up to now ${a} an hour came on average. From next month it will be ${b}. By how much does the average number in the system rise?`,
      conventions: [...STEADY, SYSTEM],
      hints: ['Work out the average for both rates. Do not expect the queue to grow in step with the arrivals.'],
      working: [
        { title: 'Now', text: `${a} ÷ (${s} − ${a}) = ${short(old.inSystem)}` },
        { title: 'Next month', text: `${b} ÷ (${s} − ${b}) = ${short(now.inSystem)}` },
        { title: 'Rise', text: `${short(now.inSystem)} − ${short(old.inSystem)} = ${short(answer)}` },
      ],
      explanation: `The arrivals grow by ${short((100 * (b - a)) / a)}%, but the number in the system becomes ${short(now.inSystem / old.inSystem)} times as large. The spare rate falls from ${s - a} to ${s - b} an hour.`,
      answer,
      errors: [
        err(now.inSystem, 'Gave the new average.', `The rise is the new average less the old one of ${short(old.inSystem)}.`, true),
        err((old.inSystem * (b - a)) / a, 'Let the queue grow in step with the arrivals.', 'The number in the system depends on the spare rate, and this shrinks much faster.'),
        err(now.waiting - old.waiting, 'Compared only those who wait.', 'Those being served belong to the system too.'),
        err(now.waiting, 'Gave the new average of those who wait.', 'The question asks for the rise, and for all in the system.'),
        err(now.inSystem + old.inSystem, 'Added the two averages.', 'The rise is their difference.'),
      ],
    };
  },
  check: (q) => {
    const s = grab(q, /, (\d+) \S+ an hour can/);
    return meanBySum(grab(q, /it will be (\d+)/), s, inSum) - meanBySum(grab(q, /now (\d+) an hour/), s, inSum);
  },
});

// ---------------------------------------------------------------- c5: average times

const timeInSystem = figureTemplate({
  id: 'T17.average-time-in-the-system',
  conceptId: 'c5',
  difficulty: 'easy',
  format: MINUTES,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const m = singleServer(a, s);
    return {
      text: `How many minutes does a ${p.one} spend at ${p.at} on average, from arrival to the end of the service?`,
      tables: [ratesTable(p, a, s)],
      conventions: STEADY,
      hints: ['One divided by the spare rate gives the time in hours.'],
      working: [{ title: 'Spare rate', text: `${s} − ${a} = ${s - a} an hour` }, { title: 'Time in the system', text: `60 ÷ ${s - a} = ${mins(60 * m.timeInSystem)}` }],
      explanation: `The average time in the system is 1 ÷ (μ − λ) = 1 ÷ ${s - a} of an hour, or ${mins(60 * m.timeInSystem)}. Waiting and service are both in it.`,
      answer: 60 * m.timeInSystem,
      errors: [
        err(60 * m.timeWaiting, 'Gave only the time of waiting.', `The service itself, ${mins(60 / s)} on average, is part of the stay.`, true),
        err(60 / s, 'Gave only the time of the service.', 'Most of those who come must wait first.'),
        err(60 / a, 'Gave the time between two arrivals.', 'This says how often somebody comes, not how long they stay.'),
        err(60 / a + 60 / s, 'Added the time between arrivals and the time of service.', 'The wait depends on the spare rate, μ − λ.'),
        err(60 * (m.timeInSystem + 1 / s), 'Added the service once more.', '1 ÷ (μ − λ) already contains it.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    return (60 * meanBySum(a, s, inSum)) / a;
  },
});

const averageWait = figureTemplate({
  id: 'T17.average-wait',
  conceptId: 'c5',
  difficulty: 'medium',
  format: MINUTES,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const m = singleServer(a, s);
    return {
      text: `How many minutes does a ${p.one} wait at ${p.at} on average before the service begins?`,
      tables: [ratesTable(p, a, s)],
      conventions: STEADY,
      hints: ['The stay consists of the wait and the service.'],
      working: [
        { title: 'Time in the system', text: `60 ÷ (${s} − ${a}) = ${mins(60 * m.timeInSystem)}` },
        { title: 'One service', text: `60 ÷ ${s} = ${mins(60 / s)}` },
        { title: 'Wait', text: `${short(60 * m.timeInSystem)} − ${short(60 / s)} = ${mins(60 * m.timeWaiting)}` },
      ],
      explanation: `The average wait is λ ÷ (μ(μ − λ)) = ${a} ÷ (${s} × ${s - a}) of an hour, or ${mins(60 * m.timeWaiting)}. Those who are served at once count with a wait of nil.`,
      answer: 60 * m.timeWaiting,
      errors: [
        err(60 * m.timeInSystem, 'Included the service.', `The service takes ${mins(60 / s)} on average, and it is not part of the wait.`, true),
        err(60 / s, 'Gave the time of one service.', 'You wait until all before you have been served, and that need not be just one person.'),
        err(30 * m.timeWaiting, 'Halved the wait, as for services of equal length.', 'Here the service times differ by the exponential law.'),
        err(60 / a, 'Gave the time between two arrivals.', 'This says how often somebody comes, not how long they wait.'),
        err(60 * (m.timeInSystem + 1 / s), 'Added one service in place of taking it off.', 'The stay of 1 ÷ (μ − λ) already contains the service.'),
        err(60 * (m.timeInSystem + 1 / a), 'Added the time between two arrivals to the stay.', 'The wait is the stay less the time of one service.'),
        err(60 * m.timeInSystem - 60 / a, 'Took off the time between two arrivals.', 'The wait is the stay less the time of one service.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    return (60 * meanBySum(a, s, inSum)) / s;
  },
});

const HALLS = [
  { at: 'A passport office', who: 'applicants', one: 'applicant' },
  { at: 'A dental clinic', who: 'patients', one: 'patient' },
  { at: 'A railway canteen', who: 'guests', one: 'guest' },
  { at: 'A car wash', who: 'cars', one: 'car' },
  { at: 'A post office', who: 'senders', one: 'sender' },
  { at: 'A bank branch', who: 'customers', one: 'customer' },
] as const;
const littlesLaw = figureTemplate({
  id: 'T17.littles-law',
  conceptId: 'c5',
  difficulty: 'medium',
  format: AN_HOUR,
  build(rng) {
    const h = rng.pick(HALLS);
    const a = rng.pick([6, 10, 12, 15, 20, 24, 30, 40] as const);
    const inside = rng.int(3, 9);
    const stay = (60 * inside) / a;
    if (stay % 1 !== 0 || stay < 8) return null;
    const time = rng.bool();
    const law = 'Average number inside = arrivals in an hour × average stay in hours. This holds for every steady place, whatever the number of servers.';
    return {
      text: time
        ? `${h.at} serves several ${h.who} at a time. On average ${a} ${h.who} arrive in an hour, and ${inside} are inside. How many minutes does one ${h.one} stay on average?`
        : `${h.at} serves several ${h.who} at a time. On average ${a} ${h.who} arrive in an hour, and each stays for ${stay} minutes. How many are inside on average?`,
      conventions: ['The place is in a steady state. As many leave in a day as arrive.'],
      hints: ['How many arrive while one of them is inside?'],
      working: time
        ? [{ title: 'Little’s law', text: `stay = ${inside} ÷ ${a} hour` }, { title: 'In minutes', text: `${inside} ÷ ${a} × 60 = ${stay}` }]
        : [{ title: 'Stay in hours', text: `${stay} ÷ 60` }, { title: 'Little’s law', text: `${a} × ${stay} ÷ 60 = ${inside}` }],
      explanation: law,
      answer: time ? stay : inside,
      errors: time
        ? [
            err(60 / a, 'Gave the time between two arrivals.', `While one ${h.one} is inside, ${inside} more arrive on average.`, true),
            err((60 * (inside - 1)) / a, 'Left out one of those inside.', 'All who are inside count.'),
            err((60 * (inside + 1)) / a, 'Counted one more than are inside.', 'The average number inside is used as it stands.'),
            err(a, 'Took the arrivals of an hour for minutes.', 'The stay is the number inside divided by the arrival rate.'),
          ]
        : [
            err(a, 'Counted the arrivals of a full hour.', `Only those who came in the last ${stay} minutes are still inside, on average.`, true),
            err(60 / stay, 'Divided the hour by the stay.', 'This is the number that one counter could deal with. The arrivals are left out.'),
            err(inside + 1, 'Added one for a person at the counter.', 'The law already counts all who are inside.'),
            err(inside - 1, 'Took off one for a person at the counter.', 'The law counts all who are inside.'),
            err(stay / inside, 'Gave the minutes between two arrivals.', 'Arrivals in an hour times the stay in hours give the number inside.'),
          ],
    };
  },
  check: (q) => {
    const a = grab(q, /average (\d+)/);
    const gap = 60 / a;
    return q.prompt.text.includes('are inside.') ? gap * grab(q, /and (\d+) are inside/) : grab(q, /for (\d+) minutes/) / gap;
  },
});

const fromTheQueue = figureTemplate({
  id: 'T17.from-the-queue-to-the-system',
  conceptId: 'c5',
  difficulty: 'medium',
  format: TWO,
  build(rng) {
    const h = rng.pick(HALLS);
    const a = rng.pick([10, 12, 15, 20, 24, 30, 40] as const);
    const time = rng.pick([6, 9, 12, 15] as const);
    const waiting = rng.int(8, 60) / 10;
    const served = (a * time) / 60;
    const wait = (60 * waiting) / a;
    if (served < 1.4 || served > 5 || Math.abs(100 * wait - Math.round(100 * wait)) > 1e-9 || Math.abs(100 * served - Math.round(100 * served)) > 1e-9) return null;
    const people = rng.bool();
    const answer = people ? waiting + served : wait + time;
    return {
      text: `${h.at} serves several ${h.who} at a time. On average ${a} ${h.who} arrive in an hour, one service takes ${time} minutes, and ${short(waiting)} ${waiting === 1 ? `${h.one} waits` : `${h.who} wait`} in the queue. ${people ? `How many ${h.who} are there on average, waiting or being served?` : `How many minutes does one ${h.one} stay on average, from arrival to the end of the service?`}`,
      conventions: ['The place is in a steady state. As many leave in a day as arrive.'],
      hints: [people ? 'How many services are going on at the same time on average? It is not one.' : 'Little’s law turns the number in the queue into a wait. What comes after the wait?'],
      working: people
        ? [{ title: 'Being served', text: `arrival rate ÷ service rate = ${a} ÷ (60 ÷ ${time}) = ${short(served)}` }, { title: 'In the system', text: `${short(waiting)} + ${short(served)} = ${short(answer)}` }]
        : [{ title: 'Wait', text: `${short(waiting)} ÷ ${a} hour = ${mins(wait)}` }, { title: 'Stay', text: `${short(wait)} + ${time} = ${mins(answer)}` }],
      explanation: people
        ? `The average number being served is λ ÷ μ = ${short(served)}, whatever the number of servers. With those who wait, ${short(answer)} are in the system.`
        : `By Little’s law the average wait is the number waiting ÷ the arrival rate, ${mins(wait)}. With the service, the stay is ${mins(answer)}.`,
      answer,
      errors: people
        ? [
            err(waiting + 1, 'Added one person for the service.', `Several are served at the same time, ${short(served)} on average.`, true),
            err(waiting, 'Counted only those who wait.', 'Those being served belong to the system too.'),
            err(served, 'Counted only those being served.', `Another ${short(waiting)} ${waiting === 1 ? 'waits' : 'wait'}.`),
            err(waiting + 60 / time, 'Added the service rate.', 'Add the average number being served: arrival rate ÷ service rate.'),
          ]
        : [
            err(wait, 'Left out the service.', `After the wait comes the service of ${time} minutes.`, true),
            err(time, 'Left out the wait.', `On average ${short(waiting)} ${waiting === 1 ? 'is' : 'are'} waiting, so there is a wait before the service.`),
            err((waiting + 1) * time, 'Let all who wait be served by one server.', 'Several are served at the same time. Go by the arrival rate: number waiting ÷ arrivals in an hour.'),
            err(60 / a + time, 'Added the time between two arrivals to the service.', 'The wait is the number waiting ÷ the arrival rate.'),
            err(Math.abs(wait - time), 'Took the service off the wait.', 'The service comes after the wait, so it is added.'),
          ],
    };
  },
  check: (q) => {
    const [gap, time] = [60 / grab(q, /average (\d+)/), grab(q, /takes (\d+) minutes/)];
    const stay = grab(q, /and ([\d.]+) \S+ waits? in/) * gap + time;
    return q.prompt.text.includes('How many minutes') ? stay : stay / gap;
  },
});

const constantWait = figureTemplate({
  id: 'T17.wait-with-equal-services',
  conceptId: 'c5',
  difficulty: 'complex',
  format: TWO,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng, (_, y) => 60 % y === 0 || y === 40 || y === 25 || y === 24 || y === 8);
    const [m, c] = [singleServer(a, s), constantService(a, s)];
    return {
      text: `Up to now the service times at ${p.at} followed the exponential law. A new machine does the work of ${p.server}. It is as quick on average, but every service now takes **exactly ${mins(60 / s)}**. How many minutes does a ${p.one} now wait on average before the service begins?`,
      tables: [ratesTable(p, a, s)],
      conventions: ['Arrivals follow the Poisson law. There is one queue, first come, first served, and all wait until they are served.', LONG_RUN],
      hints: ['Find the average wait with exponential service first. What part of it is left if all services are equally long?'],
      working: [
        { title: 'Wait up to now', text: `60 × ${a} ÷ (${s} × ${s - a}) = ${mins(60 * m.timeWaiting)}` },
        { title: 'Equal services', text: `half of it: ${mins(60 * c.timeWaiting)}` },
      ],
      explanation: `With services of equal length the average wait is half as long: ${short(60 * c.timeWaiting)} in place of ${mins(60 * m.timeWaiting)}. The other half came from the very long services, which held up all who came after them.`,
      answer: 60 * c.timeWaiting,
      errors: [
        err(60 * m.timeWaiting, 'Kept the wait of the exponential law.', 'Without variation in the service, only half of the wait is left.', true),
        err(60 * c.timeInSystem, 'Included the service.', `The service of ${mins(60 / s)} comes after the wait.`),
        err(30 * m.timeInSystem, 'Halved the whole stay.', 'Only the wait is halved. The service takes as long as before on average.'),
        err(60 / s, 'Gave the time of one service.', 'The wait depends on how many are before you.'),
      ],
    };
  },
  check: (q) => {
    // Mean wait = work found waiting (Lq services) + the rest of the service in hand: half of it, with chance ρ.
    const [a, s] = readRates(q);
    const rho = a / s;
    return ((rho * (60 / s)) / 2) / (1 - rho);
  },
});

const neededRate = figureTemplate({
  id: 'T17.service-rate-for-a-target',
  conceptId: 'c5',
  difficulty: 'complex',
  format: AN_HOUR,
  build(rng) {
    const p = pickPlace(rng);
    const a = rng.int(6, 40);
    const stay = rng.pick([4, 5, 6, 10, 12, 15] as const);
    const spare = 60 / stay;
    const answer = a + spare;
    return {
      text: `At ${p.at}, ${a} ${p.who} arrive in an hour on average. The management wants them to spend ${stay} minutes there on average, waiting and service together. How many ${p.who} an hour must ${p.server} be able to serve?`,
      conventions: STEADY,
      hints: ['Which rate decides the time in the system? Turn the target into hours.'],
      working: [{ title: 'Spare rate needed', text: `1 ÷ (${stay} ÷ 60) = ${spare} an hour` }, { title: 'Service rate', text: `${a} + ${spare} = ${answer} an hour` }],
      explanation: `The time in the system is 1 ÷ (μ − λ). For ${stay} minutes, μ − λ must be ${spare}, so μ = ${answer}. The server is then busy for ${short((100 * a) / answer)}% of the time.`,
      answer,
      errors: [
        err(spare, 'Turned the time into a rate and forgot the arrivals.', `A server of this speed needs ${stay} minutes for the service alone, without any wait. The spare rate comes on top of the arrivals.`, true),
        err(a + stay, 'Added minutes to a rate.', `The ${stay} minutes must first be turned into a rate: 60 ÷ ${stay}.`),
        err(a + 1, 'Made the server just a little quicker than the arrivals.', 'With one service to spare in an hour, the time in the system is 60 minutes on average.'),
        err(a, 'Made the server as quick as the arrivals.', 'The queue would then grow without end.'),
        err(a + 2 * spare, 'Allowed half of the time for waiting and half for the service.', 'The time in the system, 1 ÷ (μ − λ), already covers both.'),
        err(a + spare / 2, 'Allowed the full time for waiting and again for the service.', 'Waiting and service together must take the time wanted.'),
      ],
    };
  },
  check: (q) => {
    const [a, stay] = [grab(q, /, (\d+) \S+ arrive/), grab(q, /spend (\d+) minutes/)];
    for (let s = a + 1; s < 500; s++) if (Math.abs((60 * meanBySum(a, s, inSum)) / a - stay) < 1e-6) return s;
    return NaN;
  },
});

// ---------------------------------------------------------------- c6: chances

const exactly = figureTemplate({
  id: 'T17.chance-of-just-so-many',
  conceptId: 'c6',
  difficulty: 'medium',
  format: ONE_PERCENT,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng, (x, y) => x / y !== 0.5);
    const n = rng.int(1, 3);
    const use = a / s;
    const answer = 100 * chanceOf(n, a, s);
    return {
      text: `For what share of the time is the number of ${p.who} in the system just **${NUM[n]}** at ${p.at}?`,
      tables: [ratesTable(p, a, s)],
      conventions: [...STEADY, SYSTEM, 'The options are rounded to one decimal place.'],
      hints: ['Start with the chance that nobody is there. Each further person multiplies it by the use of the server.'],
      working: [
        { title: 'Use', text: `ρ = ${a} ÷ ${s} = ${short(use)}` },
        { title: 'Nobody', text: `1 − ${short(use)} = ${short(1 - use)}` },
        { title: `Just ${NUM[n]}`, text: `${short(1 - use)}${` × ${short(use)}`.repeat(n)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `The chance of n in the system is (1 − ρ) × ρⁿ. For n = ${n} this gives ${toDecimals(answer, 1)}%.`,
      answer,
      errors: [
        err(100 * use ** n, `Gave the chance of ${NUM[n]} or more.`, 'For an exact number, multiply by the idle share 1 − ρ as well.', true),
        err(100 * (1 - use) * use ** (n + 1), 'Multiplied once too often by the use.', `For ${NUM[n]} in the system, the use is taken ${n === 1 ? 'once' : n === 2 ? 'twice' : 'three times'}.`),
        err(100 * use * (1 - use) ** n, 'Exchanged the use and the idle share.', 'The idle share is taken once, and the use once for each person.'),
        err(100 * (1 - use) ** 2 * use ** n, 'Took the idle share twice.', 'The idle share is taken once, and the use once for each person.'),
        err(100 * (1 - use), 'Gave the chance that nobody is there.', 'Each person multiplies this chance by the use.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    const n = NUM.indexOf(/\*\*(\w+)\*\*/.exec(q.prompt.text)?.[1] as 'one');
    return 100 * ((a / s) ** n - (a / s) ** (n + 1));
  },
});

const orMore = figureTemplate({
  id: 'T17.chance-of-so-many-or-more',
  conceptId: 'c6',
  difficulty: 'medium',
  format: ONE_PERCENT,
  build(rng) {
    const p = pickPlace(rng);
    const [a, s] = drawRates(rng);
    const n = rng.int(2, 4);
    const use = a / s;
    const answer = 100 * chanceOfAtLeast(n, a, s);
    return {
      text: `For what share of the time are **${NUM[n]} or more** in the system at ${p.at}?`,
      tables: [ratesTable(p, a, s)],
      conventions: [...STEADY, SYSTEM, 'The options are rounded to one decimal place.'],
      hints: ['One or more are there whenever the server is busy. Go on from this.'],
      working: [{ title: 'Use', text: `ρ = ${a} ÷ ${s} = ${short(use)}` }, { title: `${cap(NUM[n] as string)} or more`, text: `${Array.from({ length: n }, () => short(use)).join(' × ')} = ${toDecimals(answer, 1)}%` }],
      explanation: `The chance of n or more in the system is ρⁿ: ${short(use)} taken ${n === 2 ? 'twice' : `${NUM[n]} times`} gives ${toDecimals(answer, 1)}%.`,
      answer,
      errors: [
        err(100 * use ** (n + 1), `Gave the chance of more than ${NUM[n]}.`, `The case of just ${NUM[n]} belongs to “${NUM[n]} or more”.`, true),
        err(100 * (1 - use) * use ** n, `Gave the chance of just ${NUM[n]}.`, 'All larger numbers belong to it too.'),
        err(100 * (1 - use ** n), `Gave the chance of fewer than ${NUM[n]}.`, 'This is the other part of the time.'),
        err(100 * use ** (n - 1), `Started with “${NUM[n - 1]} or more”.`, 'The use is taken once for each person.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    const n = NUM.indexOf(/\*\*(\w+) or more/.exec(q.prompt.text)?.[1] as 'one');
    let below = 0;
    for (let i = 0; i < n; i++) below += (1 - a / s) * (a / s) ** i;
    return 100 * (1 - below);
  },
});

const chairs = figureTemplate({
  id: 'T17.too-few-chairs',
  conceptId: 'c6',
  difficulty: 'complex',
  format: ONE_PERCENT,
  build(rng) {
    const [where, who] = rng.pick([
      ['The clinic of a village doctor', 'patients'],
      ['The office of a notary', 'clients'],
      ['A cobbler’s shop', 'customers'],
      ['The desk of a loan officer', 'applicants'],
      ['The room of a vet', 'owners with their animals'],
    ] as const);
    const [a, s] = drawRates(rng, (x, y) => x / y >= 0.6 && y <= 30);
    const n = rng.int(1, 3);
    const use = a / s;
    const answer = 100 * use ** (n + 2);
    return {
      text: `${where} has one seat for the person being served and ${NUM[n]} ${n === 1 ? 'chair' : 'chairs'} for those who wait. On average ${a} ${who} arrive in an hour, and ${s} can be served. For what share of the time is there somebody who waits without a chair?`,
      conventions: [...STEADY, 'The options are rounded to one decimal place.'],
      hints: ['How many are in the system at the least if somebody has to stand?'],
      working: [
        { title: 'Smallest number', text: `1 being served + ${n} on chairs + 1 standing = ${n + 2}` },
        { title: 'Use', text: `ρ = ${a} ÷ ${s} = ${short(use)}` },
        { title: `${n + 2} or more`, text: `${Array.from({ length: n + 2 }, () => short(use)).join(' × ')} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Somebody stands if ${n + 2} or more are in the system. The chance of this is ρ taken ${n + 2} times, ${toDecimals(answer, 1)}%.`,
      answer,
      errors: [
        err(100 * use ** (n + 1), 'Took the case in which all chairs are just full.', `With ${n + 1} in the system, one is served and ${n === 1 ? 'one sits' : `${NUM[n]} sit`}. Nobody stands yet.`, true),
        err(100 * use ** (n + 3), 'Counted one person too many.', `With ${n + 2} in the system, one already has to stand.`),
        err(100 * (1 - use) * use ** (n + 2), `Took just ${n + 2} in the system.`, 'With more than that, people stand too.'),
        err(100 * use ** n, 'Counted neither the person being served nor the first to stand.', `At least ${n + 2} must be there.`),
        err(100 * (1 - use ** (n + 2)), 'Gave the time in which the chairs are enough.', 'The question asks for the rest of the time.'),
      ],
    };
  },
  check: (q) => {
    const n = NUM.indexOf(/served and (\w+) chair/.exec(q.prompt.text)?.[1] as 'one');
    const [a, s] = [grab(q, /average (\d+)/), grab(q, /and (\d+) can be served/)];
    let below = 0;
    for (let i = 0; i <= n + 1; i++) below += (1 - a / s) * (a / s) ** i;
    return 100 * (1 - below);
  },
});

// ---------------------------------------------------------------- c7: cost of waiting

const ROOMS = [
  { at: 'the tool store of Trishul Motors', who: 'mechanics', one: 'mechanic', server: 'the storekeeper' },
  { at: 'the drawing office of Lohit Shipyard', who: 'engineers', one: 'engineer', server: 'the archivist' },
  { at: 'the copy room of Aravali Consultants', who: 'assistants', one: 'assistant', server: 'the operator' },
  { at: 'the material counter of Bhagirathi Looms', who: 'weavers', one: 'weaver', server: 'the issuer' },
  { at: 'the repair desk of Palar Telecom', who: 'technicians', one: 'technician', server: 'the tester' },
] as const;
const LOST = 'The time of staff is lost while they wait and while they are being served.';

const dayCost = figureTemplate({
  id: 'T17.lost-time-in-a-day',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = rng.pick(ROOMS);
    const [a, s] = drawRates(rng, (x, y) => y <= 40 && x / y < 0.95);
    const hours = rng.pick([6, 7, 8] as const);
    const pay = rng.step(120, 400, 20);
    const m = singleServer(a, s);
    const answer = m.inSystem * hours * pay;
    return {
      text: `At ${p.at}, one hour of ${p.who}’ time is worth ${rupees(pay)}. The place is open for ${hours} hours a day. What is the time worth that ${p.who} lose there in a day, on average?`,
      tables: [table(['Average', 'Number in an hour'], [[`Arrivals of ${p.who}`, String(a)], [`${cap(p.who)} that can be served`, String(s)]])],
      conventions: [SIMPLE, LOST],
      hints: ['How many are there on average at any moment? Each of them loses an hour in every hour.'],
      working: [
        { title: 'In the system', text: `${a} ÷ (${s} − ${a}) = ${short(m.inSystem)}` },
        { title: 'Hours lost in a day', text: `${short(m.inSystem)} × ${hours} = ${short(m.inSystem * hours)}` },
        { title: 'Worth', text: `${short(m.inSystem * hours)} × ${rupees(pay)} = ${rupees(answer)}` },
      ],
      explanation: `On average ${short(m.inSystem)} ${short(m.inSystem) === '1' ? `${p.one} is` : `${p.who} are`} there at any moment, so ${short(m.inSystem * hours)} hours are lost in a day of ${hours} hours. The other way gives the same: ${a * hours} visits of ${mins(60 * m.timeInSystem)} each.`,
      answer,
      errors: [
        err(m.waiting * hours * pay, 'Counted only the time in the queue.', 'The time of the service is lost too, so the number in the system is needed.', true),
        err(hours * pay * m.use, 'Counted only the time of the service.', 'The time in the queue is lost too.'),
        err(m.inSystem * pay, 'Took the loss of one hour.', `The place is open for ${hours} hours.`),
        err(m.waitingIfAny * hours * pay, 'Put the service rate on top when finding the average number.', 'The arrival rate stands on top.'),
      ],
    };
  },
  check: (q) => {
    const [a, s] = readRates(q);
    const hours = grab(q, /open for (\d+) hours/);
    return a * hours * (meanBySum(a, s, inSum) / a) * (amounts(q)[0] ?? NaN);
  },
});

const quicker = figureTemplate({
  id: 'T17.saving-by-a-quicker-server',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = rng.pick(ROOMS);
    const a = rng.pick([6, 9, 10, 12, 15, 18, 20, 24] as const);
    const speeds = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12].filter((d) => a % d === 0 || (10 * a) % d === 0);
    const [d1, d2] = [rng.pick(speeds), rng.pick(speeds)];
    if (d2 <= d1 || a / d1 > 9 || a / d2 < 1) return null;
    const [s1, s2] = [a + d1, a + d2];
    const wage = rng.step(120, 220, 10);
    const more = rng.step(40, 260, 20);
    const lost = rng.step(100, 300, 20);
    const [old, now] = [hourlyCost(a, s1, wage, lost), hourlyCost(a, s2, wage + more, lost)];
    const answer = old - now;
    if (answer < 60) return null;
    const [m1, m2] = [singleServer(a, s1), singleServer(a, s2)];
    return {
      text: `At ${p.at}, ${a} ${p.who} arrive in an hour on average. An hour of their time is worth ${rupees(lost)}. ${cap(p.server)} can serve ${s1} an hour and is paid ${rupees(wage)} an hour. Somebody with more training would serve ${s2} an hour for ${rupees(wage + more)}. How much would the firm save in an hour by the change?`,
      conventions: [SIMPLE, LOST],
      hints: ['For each of the two, add the wage and the time that the others lose.'],
      working: [
        { title: 'Now', text: `${a} ÷ ${d1} = ${short(m1.inSystem)} in the system; ${rupees(wage)} + ${short(m1.inSystem)} × ${rupees(lost)} = ${rupees(old)}` },
        { title: 'After the change', text: `${a} ÷ ${d2} = ${short(m2.inSystem)} in the system; ${rupees(wage + more)} + ${short(m2.inSystem)} × ${rupees(lost)} = ${rupees(now)}` },
        { title: 'Saving', text: `${rupees(old)} − ${rupees(now)} = ${rupees(answer)}` },
      ],
      explanation: `The higher wage costs ${rupees(more)} more. The lost time falls by ${hoursOf(m1.inSystem - m2.inSystem)} in each hour, worth ${rupees((m1.inSystem - m2.inSystem) * lost)}.`,
      answer,
      errors: [
        err(answer + more, 'Left out the higher wage.', `The person with more training is paid ${rupees(more)} more for each hour.`, true),
        err((m1.waiting - m2.waiting) * lost - more, 'Counted only the time in the queue.', 'The time of the service is lost too, and the quicker person shortens it.'),
        err(answer + 2 * more, 'Added the higher wage to the saving.', 'It is an extra cost, so it is taken off.'),
        err(now, 'Gave the cost after the change.', `The saving is the difference from the cost now, ${rupees(old)}.`),
      ],
    };
  },
  check: (q) => {
    const a = grab(q, /, (\d+) \S+ arrive/);
    const [lost, w1, w2] = amounts(q) as [number, number, number];
    const cost = (s: number, w: number) => w + meanBySum(a, s, inSum) * lost;
    return cost(grab(q, /can serve (\d+)/), w1) - cost(grab(q, /would serve (\d+)/), w2);
  },
});

const bestPlan = computedTextTemplate({
  id: 'T17.cheapest-of-four-plans',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const p = rng.pick(ROOMS);
    const a = rng.pick([6, 10, 12, 15, 18, 20, 24, 30] as const);
    const spare = [rng.pick([1, 2] as const), rng.pick([3, 4] as const), rng.pick([5, 6] as const), rng.pick([10, 12] as const)];
    const lost = rng.step(40, 300, 20);
    const first = rng.step(100, 200, 10);
    const wages = [first, 0, 0, 0];
    for (let i = 1; i < 4; i++) wages[i] = (wages[i - 1] as number) + rng.step(40, 260, 10);
    const costs = spare.map((d, i) => hourlyCost(a, a + d, wages[i] as number, lost));
    const order = [0, 1, 2, 3].sort((x, y) => (costs[x] as number) - (costs[y] as number)) as [number, number, number, number];
    const best = order[0];
    if ((costs[order[1]] as number) - (costs[best] as number) < 25 || (best === 3 && rng.bool())) return null;
    const name = (i: number) => `Plan ${'PQRS'[i]}`;
    const say = (i: number) => rupees(Math.round(costs[i] as number));
    const key = best === 3 ? 0 : 3;
    return {
      text: `At ${p.at}, ${a} ${p.who} arrive in an hour on average, and an hour of their time is worth ${rupees(lost)}. Four plans for the counter are open. Which one costs least in all?`,
      tables: [table(['Plan', 'Can serve in an hour', 'Cost of the service in an hour'], spare.map((d, i) => [`${'PQRS'[i]}`, String(a + d), rupees(wages[i] as number)]))],
      conventions: [SIMPLE, LOST, 'Costs in the solution are rounded to the nearest rupee.'],
      hints: ['Add the lost time to the cost of the service. The lost time falls less and less as the service gets quicker.'],
      working: spare.map((d, i) => ({ title: name(i), text: `${rupees(wages[i] as number)} + ${short(a / d)} × ${rupees(lost)} = ${say(i)}` })),
      explanation: `${name(best)} costs least with ${say(best)} an hour. ${best === 0 ? 'The quicker plans cost more than the time they save is worth.' : best === 3 ? 'Every slower plan loses more time than it saves in wages.' : 'A slower plan costs more in lost time, and a quicker one costs more than it saves.'}`,
      correct: name(best),
      errors: [0, 1, 2, 3].filter((i) => i !== best).map((i) =>
        err(name(i), i === 3 ? 'Took the quickest service.' : i === 0 ? 'Took the cheapest service.' : 'Compared only part of the costs.', `With the lost time it costs ${say(i)} an hour, against ${say(best)} for ${name(best)}.`, i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const a = grab(q, /, (\d+) \S+ arrive/);
    const lost = amounts(q)[0] ?? NaN;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ id: r[0], cost: Number(r[2]?.replace(/[₹,\s]/g, '')) + meanBySum(a, Number(r[1]), inSum) * lost }));
    return `Plan ${rows.reduce((x, y) => (y.cost < x.cost ? y : x)).id}`;
  },
});

export const figureTemplates: Template[] = [
  busyShare, idleHours, severalServers, numberInSystem, numberWaiting, whenThereIsOne, growth, timeInSystem, averageWait, littlesLaw, fromTheQueue, constantWait, neededRate, exactly, orMore, chairs, dayCost, quicker, bestPlan,
].map((t) => twoMarks(t as Template));
