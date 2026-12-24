/**
 * T17 Queues: the topic pack. The parts of a queue, one server with random arrivals and services, average numbers
 * and times, the chance of a given number, and the balance between the cost of waiting and the cost of service.
 */
import { chanceOf, chanceOfAtLeast, constantService, hourlyCost, singleServer } from '@/engine/operations/queue';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { climbPicture } from './T17.drawing';

const T = 'T17';

const concepts: Concept[] = [
  { id: 'c1', title: 'The parts of a queue', oneLiner: 'Who comes and how, how many servers, how many steps, how long it takes.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Who is next, and who gives up', oneLiner: 'The discipline picks the next one. Some never join, some leave, some change lines.', links: ['c1'] },
  { id: 'c3', title: 'Use of the server', oneLiner: 'Arrival rate ÷ service rate. It must stay below 1, or the queue never stops growing.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Average numbers', oneLiner: 'In the system λ ÷ (μ − λ). Take off the use, and those who wait are left.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Average times and Little’s law', oneLiner: 'Average number = arrival rate × average time. In the system: 1 ÷ (μ − λ).', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Chances of a given number', oneLiner: 'Nobody: 1 − ρ. Each further person multiplies by ρ. n or more: ρ taken n times.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'Cost of waiting and of service', oneLiner: 'Better service costs more and saves lost time. Choose the lowest total.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- worked figures

/** A tool store: 12 mechanics come in an hour, 15 can be served; the storekeeper costs ₹ 200, an hour of a mechanic ₹ 150. */
export const [COME, SERVED, WAGE, LOST] = [12, 15, 200, 150];
export const NOW = singleServer(COME, SERVED);
export const COST = hourlyCost(COME, SERVED, WAGE, LOST);
/** A trained storekeeper serves 20 an hour for ₹ 300. */
export const [FASTER, HIGHER] = [20, 300];
export const THEN = singleServer(COME, FASTER);
export const NEW_COST = hourlyCost(COME, FASTER, HIGHER, LOST);
export const EQUAL = constantService(COME, SERVED);

const two = (n: number) => String(Math.round(n * 100) / 100);
const pct = (n: number) => `${two(Math.round(n * 1000) / 10)}%`;
const mins = (hours: number) => two(60 * hours);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'At another store, 15 mechanics arrive in an hour on average, and 15 can be served in an hour on average. Both vary by chance. What happens in the long run?',
    hints: ['Can the storekeeper make up for the minutes in which nobody was there?'],
    working: 'The use would be 15 ÷ 15 = 100%. Idle minutes are lost for ever, while each late service adds to the queue.',
    explanation: 'The queue grows without end. The formulas hold only if the arrival rate is below the service rate.',
    choices: [
      ['The queue settles at one person', 'Took equal averages for a smooth flow.', 'Arrivals and services vary. Minutes in which nobody came cannot be used later.', 'key'],
      ['No queue forms, as supply equals demand', 'Forgot that arrivals are irregular.', 'Two who come together already form a queue.'],
      'The queue grows without end',
      ['The queue forms at noon and is gone by evening', 'Expected the queue to clear by itself.', 'To clear it, the storekeeper would need spare capacity.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A machine takes over the tool store of the example. It needs exactly 4 minutes for every mechanic, the same as the average before. How long do the mechanics now wait on average before the service begins?',
    hints: ['The average is the same. What has gone?'],
    working: `Wait with varying services: ${mins(NOW.timeWaiting)} minutes. Half of it: ${mins(EQUAL.timeWaiting)} minutes.`,
    explanation: `${mins(EQUAL.timeWaiting)} minutes, half as long as before. Without variation in the service there are no long services that hold up everybody else.`,
    choices: [
      [`${mins(NOW.timeWaiting)} minutes, as the average service is the same`, 'Thought that only averages matter.', 'The variation makes half of the wait.', 'key'],
      `${mins(EQUAL.timeWaiting)} minutes, half as long as before`,
      ['Nothing, as every service takes the same time', 'Forgot that the arrivals still vary.', 'Two mechanics may still come at the same time.'],
      ['4 minutes, the time of one service', 'Took one service for the wait.', 'There may be nobody before you, or several.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why do we queue?**',
      'A tea stall can serve 60 people in an hour, and only 45 come. Still there is often a line. People do not come one a minute. Four come together, then nobody. The minutes in which nobody comes are lost to the seller.',
      '',
      'To describe a queue, ask:',
      '- **Who may come?** A **finite source** is small: 10 machines that one fitter looks after. An **infinite source** is so large that a few more in the queue do not change the arrivals.',
      '- **How do they come?** Singly or in groups. If they come at random, the number in an hour often follows the **Poisson law**.',
      '- **How are they served?** **Channels** are servers side by side. **Phases** are steps one after the other.',
      '- **How long does it take?** Always the same, or varying. The simple model uses the **exponential law**: many short services, a few very long ones.',
      '- **Who is next?** This is the **queue discipline**: first come first served, last come first served, random order, or priority.',
      '',
      'People do not always wait. **Balking:** they see the line and do not join. **Reneging:** they join and then leave. **Jockeying:** they change to another line.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the tool store',
    md: [
      `Mechanics come to a tool store at random, ${COME} an hour on average. This rate is **λ** (lambda). The one storekeeper can serve ${SERVED} an hour on average. This rate is **μ** (mu). A service takes 60 ÷ ${SERVED} = 4 minutes on average.`,
      '',
      '**Use of the server:** ρ (rho) = λ ÷ μ = 12 ÷ 15 = 80%. For 20% of the time the storekeeper is idle.',
      '',
      'Now the averages over a long time. They follow from the two rates, if both vary at random, there is one queue in order of arrival, and nobody leaves it. “In the system” means waiting or being served.',
    ].join('\n'),
    table: {
      caption: 'One server, λ = 12 and μ = 15 an hour',
      head: ['Average', 'Formula', 'Here'],
      rows: [
        ['Number in the system', 'λ ÷ (μ − λ)', `12 ÷ 3 = ${two(NOW.inSystem)}`],
        ['Number waiting', 'λ² ÷ (μ(μ − λ))', `144 ÷ 45 = ${two(NOW.waiting)}`],
        ['Time in the system', '1 ÷ (μ − λ)', `60 ÷ 3 = ${mins(NOW.timeInSystem)} minutes`],
        ['Time waiting', 'λ ÷ (μ(μ − λ))', `60 × 12 ÷ 45 = ${mins(NOW.timeWaiting)} minutes`],
        ['Length of a queue, when there is one', 'μ ÷ (μ − λ)', `15 ÷ 3 = ${two(NOW.waitingIfAny)}`],
        ['Wait of those who must wait', '1 ÷ (μ − λ)', `${mins(NOW.waitIfAny)} minutes`],
        ['Chance that nobody is there', '1 − ρ', pct(chanceOf(0, COME, SERVED))],
        ['Chance of just n', '(1 − ρ) × ρⁿ', `n = 2: 0.2 × 0.8 × 0.8 = ${pct(chanceOf(2, COME, SERVED))}`],
        ['Chance of n or more', 'ρⁿ', `n = 3: 0.8 × 0.8 × 0.8 = ${pct(chanceOfAtLeast(3, COME, SERVED))}`],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Links that save learning by heart',
    steps: [
      { title: 'From the system to the queue', md: `Take off the average number being served. This is ρ, not 1, as the server is not always busy: ${two(NOW.inSystem)} − 0.8 = ${two(NOW.waiting)}.` },
      { title: 'From the stay to the wait', md: `Take off one service: ${mins(NOW.timeInSystem)} − 4 = ${mins(NOW.timeWaiting)} minutes.` },
      { title: 'From numbers to times: Little’s law', md: `Average number = arrival rate × average time. In the system: 12 an hour × ⅓ hour = ${two(NOW.inSystem)}. Waiting: 12 × 16 ÷ 60 = ${two(NOW.waiting)}. This law holds for every steady queue, with any number of servers.` },
      { title: 'With several servers side by side', md: 'The use is λ ÷ (M × μ), where M is the number of servers. The average number being served is still λ ÷ μ. For 40 arrivals an hour and 3 clerks who each serve 16: use 40 ÷ 48 = 83%, and 40 ÷ 16 = 2.5 are being served.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: climbPicture([50, 80, 90]),
    alt: 'A curve of the average number in the system against the use of the server. It is flat at first: 1 person at 50%. Then it climbs ever faster: 4 at 80%, 9 at 90%, 19 at 95%. It never reaches the line at 100%.',
  },
  {
    type: 'why',
    md: [
      '**Why does the queue explode near 100%?**',
      'A queue is worked off only in spare time. At 80% use, one fifth of the time is spare. At 90%, only one tenth is left, so each cluster of arrivals takes twice as long to clear, and the next one comes before it has gone.',
      'So a manager who wants every clerk busy all day also wants an endless line. Some idle time is the price of short queues.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What does waiting cost?**',
      `The storekeeper is paid ₹ ${WAGE} an hour. An hour of a mechanic is worth ₹ ${LOST}, and it is lost while the mechanic waits and is served. So we need the number **in the system**:`,
      '',
      `- Now: ₹ ${WAGE} + ${two(NOW.inSystem)} × ₹ ${LOST} = **₹ ${COST} an hour**.`,
      `- A trained storekeeper serves ${FASTER} an hour for ₹ ${HIGHER}. In the system: 12 ÷ 8 = ${two(THEN.inSystem)}. Cost: ₹ ${HIGHER} + ${two(THEN.inSystem)} × ₹ ${LOST} = **₹ ${NEW_COST} an hour**.`,
      '',
      `The higher wage saves ₹ ${COST - NEW_COST} an hour. More or quicker service costs more, and waiting costs less. The best plan has the **lowest total**, not the shortest queue. If customers wait, and not staff, the loss lies in sales and goodwill, and it must be estimated.`,
      '',
      '**Two who work as a team** on one job are one server with a higher rate. Two who serve side by side are two channels and need other formulas.',
      '',
      '**When the formulas fail**',
      '- The arrival rate is not below the service rate.',
      '- The doors have just opened. The averages belong to the **steady state**, which comes after some time.',
      '- Arrivals or services follow other laws. If every service takes the same time, the average queue and the average wait are **half** as long.',
      '- The source is small, the room is limited, or many give up. Then other formulas or a simulation are needed.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Finite and infinite source of a queue', 'Finite: so few may come that each arrival lowers the rate of further arrivals. Infinite: so many that it makes no difference.', '6 looms and their fitter: finite. A town and its bakery: infinite.', 'Calling the source infinite because the queue is long.'),
  card('c1', 'Channel and phase of a service', 'Channel: a server beside others who do the same. Phase: one of several steps that follow one another.', 'Five ticket windows: five channels. Doctor, then cashier: two phases.', 'Counting a team that works on one job as several channels.'),
  card('c1', 'Which two laws does the simple queue model use?', 'Arrivals in a period: the Poisson law. Service times: the exponential law, with many short and a few very long ones.', '12 arrivals an hour on average: in one hour 9, in the next 14.', 'Taking the average for the number in every hour.'),
  card('c2', 'Queue discipline', 'The rule that picks the next one to be served: first come first served, last come first served, random order, or priority.', 'Emergency ward: priority. Pile of files: last come, first served.', 'Thinking that every queue goes by arrival.'),
  card('c2', 'Balking, reneging and jockeying', 'Balking: not joining. Reneging: joining and then leaving. Jockeying: changing to another line.', 'Hanging up after ten minutes on hold: reneging.', 'Calling a change of lines reneging.'),
  card('c3', 'Use of a single server (ρ)', 'Arrival rate λ ÷ service rate μ. The idle share is 1 − ρ.', '12 ÷ 15 = 80% busy, 20% idle.', 'Dividing the service rate by the arrival rate.'),
  card('c3', 'Use of several servers side by side', 'Arrival rate ÷ (number of servers × service rate of one). The average number being served is arrival rate ÷ service rate of one.', '40 arrive, 3 clerks serve 16 each: 40 ÷ 48 = 83%.', 'Leaving out the number of servers.'),
  card('c3', 'Condition for a steady queue at one server', 'The arrival rate must be below the service rate: ρ below 1. Otherwise the queue grows without end.', '15 come, 15 can be served: no steady state.', 'Thinking that equal rates give a queue of nil.'),
  card('c4', 'Average number in the system (one server)', 'λ ÷ (μ − λ), or ρ ÷ (1 − ρ). It counts those waiting and those being served.', '12 ÷ (15 − 12) = 4.', 'Putting μ on top.'),
  card('c4', 'Average number waiting (one server)', 'λ² ÷ (μ(μ − λ)), or the number in the system − ρ.', '4 − 0.8 = 3.2.', 'Taking off 1 instead of ρ.'),
  card('c4', 'Average length of a queue, counted only when there is one', 'μ ÷ (μ − λ).', '15 ÷ 3 = 5, though the average over all times is 3.2.', 'Mixing it up with the average number in the system.'),
  card('c5', 'Average time in the system (one server)', '1 ÷ (μ − λ), in the unit of the rates.', '1 ÷ 3 hour = 20 minutes.', 'Forgetting to turn hours into minutes.'),
  card('c5', 'Average wait before the service (one server)', 'λ ÷ (μ(μ − λ)), or the time in the system less one service.', '20 − 4 = 16 minutes.', 'Taking off the time between two arrivals.'),
  card('c5', 'Average wait of those who must wait (one server)', '1 ÷ (μ − λ), the same formula as for the average time in the system.', '20 minutes, though the average wait of all is 16.', 'Counting those who are served at once with a wait of nil.'),
  card('c5', 'Little’s law', 'Average number = arrival rate × average time. It holds for the whole system and for the queue alone.', '20 an hour stay for 15 minutes each: 5 are inside.', 'Multiplying an hourly rate by minutes.'),
  card('c5', 'Average wait if every service takes the same time', 'Half of the wait with exponential service, for the same average rates.', '16 minutes become 8.', 'Expecting no wait at all.'),
  card('c6', 'Chance of just n in the system (one server)', '(1 − ρ) × ρⁿ. For nobody it is 1 − ρ.', 'ρ = 0.8, n = 2: 0.2 × 0.64 = 12.8%.', 'Leaving out the factor 1 − ρ.'),
  card('c6', 'Chance of n or more in the system (one server)', 'ρⁿ.', 'ρ = 0.8: three or more for 51.2% of the time.', 'Reading “more than 3” as “3 or more”.'),
  card('c7', 'Total cost of a service counter in an hour', 'Cost of the service + average number in the system × cost of a lost hour.', '₹ 200 + 4 × ₹ 150 = ₹ 800.', 'Using the number waiting when the time of the service is lost too.'),
  card('c7', 'Best level of service', 'The one with the lowest total of service cost and waiting cost.', '₹ 100 more in wages is worth it if it saves 2.5 hours of ₹ 150.', 'Choosing the plan without any queue.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A shop has four tills, each with its own line. It now forms one common line, and the first in line goes to the next free till. What do the customers gain above all?',
    hints: ['What was the worst luck you could have before?'],
    working: 'Before, one slow customer held up all who stood behind in the same line. In the common line, they go on to the other tills.',
    explanation: 'Nobody is held up by one slow customer. The waits become more even, and all are served in the order in which they came.',
    choices: [
      ['Each till serves more people in an hour', 'Mixed up the line and the speed of service.', 'Each cashier works as quickly as before.', 'key'],
      ['There are now four phases in place of one', 'Mixed up channels and phases.', 'There are four channels as before, and one step.'],
      'Nobody is held up by one slow customer',
      ['Fewer customers come to the shop', 'Mixed up arrivals and service.', 'The form of the line does not lower the number of arrivals.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A clerk can serve 12 people in an hour, and 9 come. All times vary by chance. The manager says: “The clerk is idle for 15 minutes in every hour, so nobody has to wait.” What do you answer?',
    hints: ['When do the idle minutes fall?'],
    working: 'Average number waiting: 9 × 9 ÷ (12 × 3) = 2.25.',
    explanation: 'The idle minutes fall when nobody is there. When several come at once, they wait. On average 2.25 people are waiting.',
    choices: [
      ['Correct, as the clerk has time to spare', 'Took the average for every single moment.', 'Spare time helps only when nobody is there. Arrivals come in clusters.', 'key'],
      ['Wrong, the clerk is idle for 20 minutes', 'Set the spare rate against the arrivals.', 'The idle share is 3 ÷ 12, which is 15 minutes in an hour.'],
      'Wrong, on average 2.25 people are waiting',
      ['Wrong, as the queue grows without end', 'Mixed up some waiting with an unstable queue.', 'The arrival rate of 9 is below 12, so the queue stays limited.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A counter with one server, random arrivals and exponential service is busy for 90% of the time. On average 9 people are in the system. The use now rises to 95%. How many are in the system then, on average?',
    hints: ['Use ρ ÷ (1 − ρ).'],
    working: '0.95 ÷ 0.05 = 19.',
    explanation: '19, more than twice as many. The use rises only a little, but the spare time falls to one half.',
    choices: [
      ['9.5, as the use rises by about 5%', 'Let the queue grow in step with the use.', 'What counts is the spare time, and it falls from 10% to 5%.', 'key'],
      ['10, one person more', 'Guessed a small change.', '0.95 ÷ 0.05 is 19.'],
      ['18, twice as many', 'Only doubled the number, as the spare time is halved.', 'This is close, but the use on top rises as well: 0.95 ÷ 0.05.'],
      '19, more than twice as many',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'One server is busy for 60% of the time. Arrivals are random and services exponential. For what share of the time is at least one person waiting in the queue?',
    hints: ['How many must be in the system if one of them is waiting?'],
    working: 'One is being served and one waits: at least 2 in the system. 0.6 × 0.6 = 36%.',
    explanation: '36%. While just one person is there, that person is being served, and nobody waits.',
    choices: [
      ['60%, the time in which the server is busy', 'Forgot that the first person does not wait.', 'With one person in the system, the queue is empty.', 'key'],
      '36%, the time with two or more present',
      ['24%, the time with just one present', 'Took “just one in the system” for “one waiting”.', 'The one person there is being served.'],
      ['21.6%, the time with three or more present', 'Counted one person too many.', 'Two are enough: one being served, one waiting.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'One loader unloads 4 trucks in an hour on average, and 3 arrive. A loader costs ₹ 100 an hour, a truck that stands in the yard ₹ 400 an hour. A second loader would work on the same truck and double the speed. Arrivals are random, services exponential. Is the second loader worth it?',
    hints: ['As a team, the two are one server with a rate of 8. Count all trucks in the yard.'],
    working: 'One loader: 3 ÷ (4 − 3) = 3 trucks; ₹ 100 + 3 × ₹ 400 = ₹ 1,300. Two: 3 ÷ (8 − 3) = 0.6 trucks; ₹ 200 + 0.6 × ₹ 400 = ₹ 440.',
    explanation: 'Yes, the firm saves ₹ 860 an hour, although the two will be idle for more than half of their time.',
    choices: [
      ['No, one loader is idle for a quarter of the time already', 'Judged by the idle time of the loader alone.', 'A truck in the yard costs four times as much as a loader.', 'key'],
      ['Yes, it saves ₹ 960 an hour', 'Left out the wage of the second loader.', 'The saving on the trucks of ₹ 960 must be lowered by ₹ 100.'],
      ['Yes, it saves ₹ 710 an hour', 'Counted only the trucks that wait.', 'A truck that is being unloaded stands in the yard too.'],
      'Yes, it saves ₹ 860 an hour',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: why do we queue?'),
  cardsLevel(T, 2, 'Cards: rates, numbers and times'),
  questionLevel(T, 3, 'recognition', 'Parts, order and behaviour', 10, 0.8, {
    templateIds: ['T17.name-the-arrangement', 'T17.name-the-discipline', 'T17.name-the-behaviour', 'T17.true-about-the-parts'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Use, numbers and times', 10, 0.7, {
    templateIds: ['T17.use-of-the-server', 'T17.busy-or-idle-hours', 'T17.use-of-several-servers', 'T17.average-number-in-the-system', 'T17.average-time-in-the-system'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Those who wait', 8, 0.7, {
    templateIds: ['T17.average-number-waiting', 'T17.average-wait', 'T17.littles-law', 'T17.from-the-queue-to-the-system', 'T17.tf-averages'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Chances and lost time', 10, 0.7, {
    templateIds: ['T17.chance-of-just-so-many', 'T17.chance-of-so-many-or-more', 'T17.lost-time-in-a-day', 'T17.true-about-the-averages'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Better service and its cost', 10, 0.7, {
    templateIds: ['T17.growth-of-the-queue', 'T17.when-there-is-a-queue', 'T17.service-rate-for-a-target', 'T17.wait-with-equal-services', 'T17.saving-by-a-quicker-server', 'T17.cheapest-of-four-plans'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Source (calling population)', definition: 'All those who may come to be served; finite if they are few, infinite if very many.' },
  { term: 'Arrival rate (λ)', definition: 'The average number that come in a unit of time.' },
  { term: 'Service rate (μ)', definition: 'The average number that one server can serve in a unit of time.' },
  { term: 'Channel', definition: 'One of several servers who do the same work side by side.' },
  { term: 'Phase', definition: 'One step of a service that consists of several steps.' },
  { term: 'Queue discipline', definition: 'The rule by which the next one to be served is chosen.' },
  { term: 'Balking', definition: 'Not joining a queue because it is too long.' },
  { term: 'Reneging', definition: 'Leaving a queue before being served.' },
  { term: 'Jockeying', definition: 'Changing from one queue to another.' },
  { term: 'Use of the server (ρ)', definition: 'The share of time in which the server is busy: arrival rate divided by service rate.' },
  { term: 'System', definition: 'The queue together with those who are being served.' },
  { term: 'Steady state', definition: 'The state after some time in which the averages of a queue no longer change.' },
  { term: 'Little’s law', definition: 'The average number in a system is the arrival rate times the average time spent in it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Queues',
    summary:
      'The parts of a queue and the behaviour of those who wait; one server with Poisson arrivals and exponential service; average numbers, average times and chances; the cost of waiting set against the cost of better service.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
