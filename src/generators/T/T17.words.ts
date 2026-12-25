/** T17 word templates: how service is arranged, who is taken next, what people in a queue do, and what the averages tell. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './T17.shared';

type Shape = 'one' | 'many' | 'chain' | 'both';
const shape = classifyTemplate<Shape>({
  id: 'T17.name-the-arrangement',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    one: { label: 'One channel, one phase', means: 'This needs one server who completes the whole service.' },
    many: { label: 'Several channels, one phase', means: 'This needs several servers side by side, each of whom completes the whole service.' },
    chain: { label: 'One channel, several phases', means: 'This needs steps one after the other, with one server for each step.' },
    both: { label: 'Several channels, several phases', means: 'This needs steps one after the other, with several servers for each step.' },
  },
  ask: 'How is the service arranged?',
  hints: ['Channels are servers side by side. Phases are steps one after the other.'],
  items: [
    item('A village post office has one clerk, who does everything a customer needs.', 'one', 'chain', 'One server, and one step.'),
    item('A small barber shop has one barber and one chair.', 'one', 'many', 'One customer at a time is served, by one person, in one step.'),
    item('Trucks pass over a single weighbridge at the gate.', 'one', 'chain', 'There is one bridge, and weighing is the only step.'),
    item('One team of three fitters works together on each crane that comes for repair.', 'one', 'many', 'People who work as one team on one job count as one server.'),
    item('Passengers stand in one line, and the first in line goes to whichever of five ticket clerks is free.', 'many', 'one', 'Five servers do the same work side by side.'),
    item('At a petrol station, four pumps fill the tanks. The drivers pay at the pump.', 'many', 'both', 'Each pump does the whole service, and four work at once.'),
    item('A bank has six tellers. Each of them has a line of customers of their own.', 'many', 'both', 'Six servers stand side by side. Separate lines do not add a step.'),
    item('Three mechanics take the next motorbike in turn, and each does the whole repair.', 'many', 'chain', 'Any one of the three completes the job.'),
    item('In a clinic, each patient sees the one nurse, then the one doctor, then the one cashier.', 'chain', 'both', 'Three steps follow one another, with one person at each.'),
    item('A car goes through one washing bay, then one drying tunnel, then one polishing stand.', 'chain', 'many', 'The three stations are steps, not a choice.'),
    item('For a licence, an applicant pays at one window and is then photographed at another.', 'chain', 'many', 'Everybody needs both windows, one after the other.'),
    item('Steel rods are turned on the only lathe and then ground on the only grinder.', 'chain', 'one', 'Two machines, but each rod needs both.'),
    item('In a large hospital, four clerks register the patients. After that, any of six doctors sees them.', 'both', 'many', 'There are two steps, and several servers at each.'),
    item('At an airport, eight counters take the bags. Then five gates check the passengers.', 'both', 'chain', 'Two steps follow one another, and each has several servers.'),
    item('In a canteen, three cooks fill the plates, and after them two cashiers take the money.', 'both', 'many', 'Every guest passes two steps with several people at each.'),
    item('Two inspectors check each vehicle’s papers. After that, any of three ramps tests its brakes.', 'both', 'chain', 'Papers and brakes are two steps, with more than one server for each.'),
  ],
});

type Turn = 'first' | 'last' | 'lot' | 'rank';
const turn = classifyTemplate<Turn>({
  id: 'T17.name-the-discipline',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    first: { label: 'First come, first served', means: 'Here the one who has waited longest is served next.' },
    last: { label: 'Last come, first served', means: 'Here the one who came last is served next.' },
    lot: { label: 'Service in random order', means: 'Here each of those who wait has the same chance of being next.' },
    rank: { label: 'Priority service', means: 'Here some are taken before others because of who they are or what they need.' },
  },
  ask: 'Which queue discipline is this?',
  hints: ['What decides who is next: the time of arrival, chance, or the kind of customer?'],
  items: [
    item('At a temple gate, visitors enter in the order in which they joined the line.', 'first', 'rank', 'The order of arrival is kept.'),
    item('A clinic gives out numbered slips at the door and calls the numbers in turn.', 'first', 'lot', 'The numbers rise with the time of arrival.'),
    item('A bakery sells the loaves that came out of the oven first before the others.', 'first', 'last', 'What came first leaves first.'),
    item('A bus conductor lets people board as they stand in the line at the stop.', 'first', 'lot', 'Who has stood longest gets on first.'),
    item('Files are laid on a pile, and the officer always takes the one on top.', 'last', 'first', 'The file on top was the last to come.'),
    item('Steel plates are stacked in a yard, and the crane takes the upper one.', 'last', 'rank', 'The upper plate was put there last.'),
    item('People press into a crowded lift. Those who entered last stand at the door and get out first.', 'last', 'first', 'The last to enter is the first to leave.'),
    item('Bags at the back of a full van were loaded first, so they are handed out at the end.', 'last', 'first', 'The bags loaded last are the first to be handed out.'),
    item('A crowd stands around a tea stall without any line. The seller takes whoever happens to be in view.', 'lot', 'first', 'No order is kept, and anyone may be next.'),
    item('A machine picks the next caller by chance from all who are holding the line.', 'lot', 'rank', 'All who wait have the same chance.'),
    item('Tokens lie in a box, and the clerk draws one without looking.', 'lot', 'first', 'The draw does not depend on arrival or on need.'),
    item('Workers reach into a bin of mixed parts and take whichever comes to hand.', 'lot', 'last', 'Each part in the bin is as likely as another to be taken.'),
    item('In an emergency ward, a patient with a heart attack is seen before one with a cut finger.', 'rank', 'first', 'The need of the patient decides, not the time of arrival.'),
    item('A factory puts rush orders ahead of the ordinary ones.', 'rank', 'last', 'The kind of order decides. That it came late is not the reason.'),
    item('An airline lets families with small children board before the others.', 'rank', 'lot', 'A group is preferred.'),
    item('A toll plaza waves ambulances through while the cars wait.', 'rank', 'last', 'The ambulance goes first because of its task.'),
  ],
});

type Act = 'balk' | 'leave' | 'change' | 'stay';
const act = classifyTemplate<Act>({
  id: 'T17.name-the-behaviour',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    balk: { label: 'Balking', means: 'Balking is not joining the queue at all.' },
    leave: { label: 'Reneging', means: 'Reneging is joining the queue and leaving it before being served.' },
    change: { label: 'Jockeying', means: 'Jockeying is moving from one queue to another in the hope of being served sooner.' },
    stay: { label: 'Patient waiting', means: 'A patient customer joins the queue and stays until served.' },
  },
  ask: 'What is this called in the study of queues?',
  hints: ['Did the person join the queue, stay in it, change it, or leave it?'],
  items: [
    item('Farhan sees the long line at the ration shop and walks past.', 'balk', 'leave', 'Farhan never joined the line.'),
    item('A driver finds eleven cars before the car wash and drives on to another one.', 'balk', 'change', 'The driver did not join this queue. The other car wash is another business, not a second line.'),
    item('A caller hears “You are number 25 in the line” and hangs up at once.', 'balk', 'leave', 'The caller does not begin to wait.'),
    item('Neha looks through the window of a full restaurant and decides to come another day.', 'balk', 'stay', 'Neha does not enter the queue.'),
    item('After 20 minutes in the line for tickets, Joseph gives up and goes home.', 'leave', 'balk', 'Joseph had joined the line and left it before the service.'),
    item('A caller listens to music for ten minutes and then puts the phone down without having spoken to anybody.', 'leave', 'balk', 'The caller waited for a time and then left.'),
    item('A truck has stood at the dock since morning. At noon the driver leaves without unloading.', 'leave', 'balk', 'The truck was in the queue and left it unserved.'),
    item('Lakshmi takes a token at the bank, sits for half an hour, and leaves before the number is called.', 'leave', 'stay', 'Lakshmi waited but did not stay until the service.'),
    item('In a supermarket, Imran moves from till 3 to till 5, where the line is shorter.', 'change', 'leave', 'Imran still waits, but in another line.'),
    item('At a toll plaza, a car changes from lane 2 to lane 4 because lane 4 is moving faster.', 'change', 'balk', 'The car has changed the line within the same plaza.'),
    item('A passenger leaves the line at window A and joins the one at window B of the same hall.', 'change', 'leave', 'The passenger wants the same service and has only changed lines.'),
    item('Two friends stand in two lines. When one line gets ahead, the other friend comes over.', 'change', 'stay', 'One of them moves to the line that is faster.'),
    item('Meera joins the line at the post office and stays for 40 minutes until the parcel is sent.', 'stay', 'change', 'Meera remains until the service is done.'),
    item('A broken loom waits in the repair shop until the only fitter is free.', 'stay', 'leave', 'A machine cannot leave. It waits until it is repaired.'),
    item('Although the next line is shorter, Gopal stays in the first one until the clerk calls.', 'stay', 'change', 'Gopal neither leaves nor changes the line.'),
    item('A patient with an appointment waits for two hours and is then seen by the doctor.', 'stay', 'leave', 'The patient was served in the end.'),
  ],
});

const PARTS: Fact[] = [
  fact('A source is taken as infinite if one arrival more or less hardly changes the rate of further arrivals.', 'A source is taken as infinite if the queue may become as long as it likes.', 'The source is the group from which customers come. The length of the queue is another matter.'),
  fact('Ten machines that are looked after by one fitter are a finite source.', 'Ten machines that are looked after by one fitter are an infinite source.', 'When three are broken, only seven can still break down, so the rate of arrivals falls.'),
  fact('The people of a large city are treated as an infinite source for one of its shops.', 'The people of a large city are treated as a finite source for one of its shops.', 'A few customers in the shop do not change the number of those who may still come.'),
  fact('A family that enters a restaurant together is an arrival in a group.', 'A family that enters a restaurant together is a service in several phases.', 'Arrivals may come singly or in groups. Phases are steps of the service.'),
  fact('Channel is another word for a server.', 'Channel is another word for a waiting line.', 'Three clerks who do the same work are three channels, even with one line in front of them.'),
  fact('A service time of 4 minutes means a service rate of 15 an hour.', 'A service time of 4 minutes means a service rate of 4 an hour.', 'The rate is one divided by the time: 60 ÷ 4.'),
  fact('With random arrivals, the number arriving in an hour is often described by the Poisson law.', 'With random arrivals, the number arriving in an hour is the same in every hour.', 'The average is steady, but the single hours differ.'),
  fact('The simple model describes the service times by the exponential law.', 'The simple model takes all service times to be of the same length.', 'Many services are short and a few are very long. Equal times are a model of their own.'),
  fact('A queue can form although the server could serve more people than arrive.', 'A queue can form only if more people arrive than the server could serve.', 'People come at irregular times. Two who come together make a queue, however quick the server is.'),
  fact('People who work as one team on one job count as one server.', 'People who work as one team on one job count as as many servers as there are people.', 'What counts is how many customers can be served at the same time.'),
];
const trueParts = factTemplate({
  id: 'T17.true-about-the-parts',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'the parts of a queue',
  facts: PARTS,
  hints: ['Think of a ticket window: who may come, how they come, who serves, and how long it takes.'],
});

const MEASURES: Fact[] = [
  fact('In the simple model, the arrival rate must be below the service rate.', 'In the simple model, the arrival rate may equal the service rate.', 'With equal rates the queue grows without end, as lost minutes of the server are never made up.'),
  fact('Close to full use of the server, a few more arrivals lengthen the queue very much.', 'Close to full use of the server, a few more arrivals change the queue very little.', 'At 80% use, 4 are in the system on average. At 90% there are 9.'),
  fact('The average number in the system is the average number waiting plus the use of the server.', 'The average number in the system is the average number waiting plus one.', 'The server is not always busy. On average, only ρ people are being served.'),
  fact('The average time in the system is the average wait plus the average time of one service.', 'The average time in the system is the average wait plus the average time between two arrivals.', 'Each person first waits, perhaps for no time at all, and is then served.'),
  fact('The average number waiting is the arrival rate times the average wait.', 'The average number waiting is the service rate times the average wait.', 'This is Little’s law. While somebody waits, new people arrive at the arrival rate.'),
  fact('Little’s law holds for any steady queue, whatever the laws of arrival and service.', 'Little’s law holds only for Poisson arrivals and exponential service.', 'It only links averages with each other.'),
  fact('If every service takes the same time, the average queue is half as long as with exponential service times.', 'If every service takes the same time, no queue forms at all.', 'Arrivals are still irregular, so some waiting is left. This holds for the same average rates.'),
  fact('Appointments shorten queues, as they make the arrivals more regular.', 'Appointments shorten queues only if they also lower the number of arrivals.', 'Waiting comes from irregular times. The same number of people, evenly spread, wait less.'),
  fact('The share of time in which the server is idle is one less the use.', 'The share of time in which the server is idle is one less the average queue.', 'The server is either busy or idle: P(0) = 1 − ρ.'),
  fact('In a steady state the averages are stable, though the queue itself still changes.', 'In a steady state the number of people in the queue never changes.', 'People still come and go at irregular times. Only the averages settle.'),
  fact('The formulas do not suit the first minutes after opening, when nobody is there yet.', 'The formulas suit the first minutes after opening best, when nobody is there yet.', 'They hold for the steady state, which is reached after some time.'),
  fact('An average number in the system of 1.5 is possible.', 'An average number in the system is always a whole number.', 'It is an average over time, not a number seen at one moment.'),
];
const trueMeasures = factTemplate({
  id: 'T17.true-about-the-averages',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'one queue at one server',
  facts: MEASURES,
  hints: ['Test the statement on an easy case, such as 9 arrivals and 12 services an hour.'],
});
const tfMeasures = tfTemplate({ id: 'T17.tf-averages', conceptId: 'c5', difficulty: 'medium', facts: MEASURES, hints: ['Would it still be true if the server were busy nearly all the time?'] });

const COSTS: Fact[] = [
  fact('More servers raise the cost of service and lower the cost of waiting.', 'More servers lower both the cost of service and the cost of waiting.', 'The best number is where the two together cost least.'),
  fact('The best plan is the one with the lowest total of service cost and waiting cost.', 'The best plan is the one in which nobody ever has to wait.', 'To avoid all waiting, a firm would pay many servers to stand idle.'),
  fact('An idle server for part of the day can be a sign of a good plan.', 'An idle server for part of the day always shows that the firm pays too much for service.', 'Without some idle time, queues become very long.'),
  fact('A use of nearly 100% makes the server cheap for each customer but the queue very long.', 'A use of nearly 100% makes the server cheap for each customer and keeps the queue short.', 'Queues grow without limit as the use comes near 100%.'),
  fact('For the firm’s own workers, the cost of waiting is the pay and the output lost while they stand in the queue.', 'For the firm’s own workers, waiting costs nothing, as their wages are paid in any case.', 'The wages are paid for work, and that work is not done while they wait.'),
  fact('For customers, the cost of waiting lies in lost sales and lost goodwill, and it is hard to measure.', 'For customers, the cost of waiting is zero for the firm, as customers are not paid.', 'Those who wait too long do not come back.'),
  fact('If the time of an employee is lost during the service too, the average number in the system is multiplied by the cost of an hour.', 'If the time of an employee is lost during the service too, the average number waiting is multiplied by the cost of an hour.', 'The number in the system contains those who are being served.'),
  fact('A quicker worker with a higher wage can lower the total cost.', 'A quicker worker with a higher wage always raises the total cost.', 'The extra wage may be smaller than the value of the time that others no longer lose.'),
  fact('When each hour of waiting costs more, a second server pays sooner.', 'When each hour of waiting costs more, a second server pays later.', 'The saving on the waiting time is then larger, while the wage is the same.'),
  fact('Lowering the variation of the service times shortens the queue without a quicker server.', 'Lowering the variation of the service times leaves the queue as it was.', 'A few very long services block all who come after them.'),
];
const threeCosts = statementsTemplate({
  id: 'T17.three-statements-on-costs',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'the costs of waiting and of service',
  facts: COSTS,
  hints: ['Two costs move against each other. Which one does each statement speak of?'],
});

export const wordTemplates: Template[] = [shape, turn, act, trueParts, trueMeasures, tfMeasures, threeCosts].map((t) => twoMarks(t as Template));
