/** S15.d2: four elements of a digital strategy for a firm; then the people, the layers, or the four sources of advantage. */
import { sceneUnit, type Part } from './S01.kit';

interface House {
  name: string;
  opening: string;
  leader: string;
  attack: string;
  defend: string;
  /** The tool someone wants to buy; the use that has to be shown; the trial. */
  tool: string;
  doubt: string;
  trial: string;
  future: string;
  /** People: fear, training. */
  fear: string;
  train: string;
  /** Layers: data to gather and order; systems to join; what the user gets. */
  gather: string;
  join: string;
  front: string;
  /** Sources of advantage. */
  scale: string;
  speed: string;
  value: string;
}

const HOUSES: House[] = [
  {
    name: 'Godavari Books', opening: 'Godavari Books runs 40 bookshops. Online shops take sales of novels away each year, while school supplies with advice on the spot are growing. Five heads each have a digital project of their own. The head of advertising wants to buy a talking robot for every shop, “as one was on television”. The sellers fear that they will be replaced.',
    leader: 'five heads each run a project of their own, and nobody has the last word', attack: 'school supplies, where advice counts', defend: 'novels, where the online shops are stronger', tool: 'the talking robot', doubt: 'nobody can say which aim it would serve', trial: 'one robot in one shop for two months, with a count of what customers ask it', future: 'an online system in parts that can be exchanged one by one',
    fear: 'the sellers fear that they will be replaced', train: 'sellers learn to advise schools with the help of a tablet', gather: 'sales, stock and book lists of the schools', join: 'the new order page is linked with the stock program of all 40 shops', front: 'teachers get a page on which they order a whole class set with one touch',
    scale: 'one order page can serve ten or a thousand schools at nearly the same cost', speed: 'a new book list is on the page on the day it appears', value: 'schools pay a yearly fee for having their stock looked after',
  },
  {
    name: 'Chenab Bank', opening: 'Chenab Bank is a small bank in the hills. Newcomers without branches win young customers with an app for payments. Its advice for fruit growers, on the other hand, has no equal. The digital plan lies with a young employee whom no head has to listen to. The treasurer wants to introduce blockchain “before it is too late”. The cashiers worry about their posts.',
    leader: 'the plan lies with an employee whom no head has to listen to', attack: 'loans and advice for fruit growers, where the bank has no equal', defend: 'payments of young customers, for which a finished app can be bought', tool: 'blockchain', doubt: 'no problem of the bank has been named that it would solve', trial: 'a small test with one group of growers before any large sum is spent', future: 'a core system to which new services can be added without a rebuild',
    fear: 'the cashiers worry about their posts', train: 'cashiers learn to advise growers and to explain the app', gather: 'harvests, prices and loans of the growers', join: 'the new loan page is linked with the accounts of the bank', front: 'growers see on the phone how much they can borrow until the harvest',
    scale: 'the app can serve twice as many growers with the same staff', speed: 'a loan is decided on in an hour and not after nine days', value: 'harvest data can be used for a paid forecast for traders',
  },
  {
    name: 'Mandovi Ceramics', opening: 'Mandovi Ceramics makes tiles. Cheap plain tiles come from abroad and are sold on the internet, but architects love its hand-painted patterns. The managing director says: “Digital? Ask IT.” IT has no say in works or sales. The works head wants virtual reality glasses for all visitors. The painters are afraid that a printer will take over their work.',
    leader: 'the managing director leaves it to IT, which has no say in works or sales', attack: 'patterns for architects, who can design their own on a screen', defend: 'plain tiles, where cost has to fall by better planning of the kilns', tool: 'virtual reality glasses for visitors', doubt: 'visitors to the works buy hardly anything', trial: 'two pairs of glasses at a fair for architects, with a count of the orders', future: 'patterns stored in a form that any later machine can read',
    fear: 'the painters are afraid that a printer will take over', train: 'painters learn to draw on a tablet, so that their patterns can be varied', gather: 'patterns, colours and kiln temperatures', join: 'the design page is linked with the plan of the kilns', front: 'architects see their own pattern on a wall on the screen',
    scale: 'a pattern drawn once can be sold a thousand times', speed: 'a sample is ready in two days instead of six weeks', value: 'architects pay for the use of patterns even if others make the tiles',
  },
  {
    name: 'Tungabhadra Clinics', opening: 'Tungabhadra Clinics has six clinics for eyes. A chain with an app takes away simple eye tests, but nobody operates on difficult cases as well as Tungabhadra. Two heads quarrel over who may order software. One doctor has bought a costly machine with artificial intelligence “because a clinic abroad has it”. The nurses hear rumours about a “digital clinic” and are uneasy.',
    leader: 'two heads quarrel over who may decide', attack: 'difficult operations, for which patients can be advised from far away', defend: 'simple eye tests, with dates by app and without a wait', tool: 'a machine with artificial intelligence', doubt: 'nobody has examined whether it finds more than the doctors do', trial: 'the machine and a doctor look at the same 500 pictures, and the results are compared', future: 'pictures stored in a common form that later machines can use too',
    fear: 'the nurses hear rumours and are uneasy', train: 'nurses learn to advise patients on the screen after an operation', gather: 'pictures, findings and dates of all six clinics', join: 'the app is linked with the files and the plan of the operating rooms', front: 'patients see their date, their pictures and what they have to do next',
    scale: 'one expert can look at pictures from sixty towns', speed: 'a finding is there on the same day', value: 'small hospitals pay for a second opinion from afar',
  },
  {
    name: 'Banas Transport', opening: 'Banas Transport moves goods with 700 lorries. Platforms on the internet win plain loads by low prices. For medicine that must stay cold, Banas is known as the best. Each depot has bought software of its own, and no two talk to each other. The owner’s nephew wants drones. The planners ask in the canteen: “Will a program take our place?”',
    leader: 'each depot decides for itself, and no one leads the whole', attack: 'cold transport of medicine, with an unbroken record of the temperature', defend: 'plain loads, with better use of each trip', tool: 'drones', doubt: 'the loads weigh tonnes, and a drone carries a few kilograms', trial: 'at most a test with urgent medicine for one hospital in the hills', future: 'one common record of all trips that any later tool can use',
    fear: 'the planners ask whether a program will take their place', train: 'planners learn to check the proposals of the program and to look after difficult trips', gather: 'positions, temperatures and loads of all lorries', join: 'the systems of the depots are linked with one another and with the accounts', front: 'hospitals see on a page where their medicine is and how cold it is',
    scale: 'the same system can watch 700 or 7,000 lorries', speed: 'a delay is reported within a minute', value: 'makers of medicine pay for the proof that it stayed cold all the way',
  },
  {
    name: 'Narayani Coaching', opening: 'Narayani Coaching prepares pupils for exams in 25 halls. Free films on the internet draw away beginners. But no one corrects long answers as well as its teachers. Marketing, teachers and IT each have their own idea of “digital”. The founder has ordered 1,000 headsets with artificial worlds. The teachers are afraid of being replaced by films.',
    leader: 'marketing, teachers and IT each go their own way', attack: 'correction of long answers, which can be offered to pupils in the whole country', defend: 'courses for beginners, with the best films followed by an hour of questions', tool: 'headsets with artificial worlds', doubt: 'it is not clear which exam answer would get better by them', trial: 'twenty headsets in one course, with a comparison of the marks', future: 'a collection of tasks that can be used on any device to come',
    fear: 'the teachers are afraid of being replaced by films', train: 'teachers learn to correct on a screen and to speak in front of a camera', gather: 'answers, marks and typical mistakes of the pupils', join: 'the correction page is linked with the course plan and the fees', front: 'pupils see on the phone where they lose marks and what to practise',
    scale: 'a film made once serves 100 or 1,00,000 pupils', speed: 'an answer comes back corrected on the next day and not after two weeks', value: 'schools pay for the overview of typical mistakes',
  },
];

const elements = (h: House): Part => ({
  ask: `(a) Work out a digital strategy for ${h.name} by its four elements: leader, attack or defence, measured approach, readiness for the future. (4 marks)`,
  title: '(a) Four elements of the strategy',
  points: [
    `**Choose a leader.** At present ${h.leader}. One person must answer for the whole plan, with an influence as wide as the task. This may be the managing director or a chief digital officer.`,
    `**Attack or defend.** Threats and chances are weighed field by field. The firm should attack in ${h.attack}. It should defend ${h.defend}.`,
    `**Take a measured approach.** Before money goes into ${h.tool}, the use for the business must be shown. So far ${h.doubt}. Sensible would be ${h.trial}.`,
    `**Be ready for the future.** Today’s technology will be out of date in a few years. So the firm needs ${h.future}. Plans run in short steps with clear aims and are revised often.`,
  ],
  guide: ['Leader with influence that matches the task, tied to the case', 'Attack in one field and defence in another, with reasons', 'Technology tested for its use before it is bought', 'Ability to go on changing, with an example'],
});

const people = (h: House): Part => ({
  ask: `(b) At ${h.name}, the staff are worried. Name three measures that take people along on the way to a digital firm. (3 marks)`,
  title: '(b) Taking people along',
  points: [
    `**Speak openly.** Here ${h.fear}. The management should say early what will change, what will stay, and what will become of each task. Silence feeds rumours.`,
    `**Train and give new tasks.** New tools call for new skills, and whoever can use a tool fears it less. Here ${h.train}.`,
    '**Allow mistakes.** New ways are found only by trial. Whoever reports a failed trial early should be thanked and not punished. So a culture grows in which people propose changes themselves.',
  ],
  guide: ['Open words about the change and the posts', 'Training and new tasks, with an example', 'Room for trials and mistakes, change of culture'],
});

const layers = (h: House): Part => ({
  ask: `(b) A digital system is built in layers from raw data to the user. Show this for ${h.name} in three steps: data, joining of systems, user. (3 marks)`,
  title: '(b) From raw data to the user',
  points: [
    `**Data: gather and put in order.** The first layers collect data from reliable sources in digital form and sort them. Here these are ${h.gather}. Wrong or unlike data make all later layers useless.`,
    `**Work and systems: automate and join.** Software moves the work from step to step, and the new system is tied to the core systems. Here ${h.join}. Nothing then has to be typed twice.`,
    `**User: end to end and up to the screen.** The whole case runs through without a break and reaches the user’s device. Here ${h.front}. This layer comes last, although people like to begin with it.`,
  ],
  guide: ['Data aggregation and data management, with data from the case', 'Workflow automation and integration with core systems', 'End-to-end processing and front end for the user'],
});

const sources = (h: House): Part => ({
  ask: `(b) Everyone can buy software. Explain by scale, speed and new sources of value how ${h.name} could still gain an advantage. (3 marks)`,
  title: '(b) Where the advantage comes from',
  points: [
    `**Scale.** Digital services have a high fixed cost and little cost for each further user. Here ${h.scale}. The more users, the cheaper each one.`,
    `**Speed.** Whoever decides and delivers sooner wins customers. Here ${h.speed}. Rivals with paper and long ways cannot keep up.`,
    `**New sources of value.** Data and special knowledge can bring in money in new ways. Here ${h.value}. Because this rests on a strength of the firm, it is hard to copy.`,
  ],
  guide: ['Scale: low cost for each further user, with an example', 'Speed, with an example', 'New source of income, tied to a strength of the firm'],
});

export const planUnit = sceneUnit<House>('S15', 2, {
  title: 'A digital strategy for a firm',
  asks: 'Leader, attack or defence, measured approach and readiness for the future in a case, then three points on people, on the layers of a system or on sources of advantage',
  scenes: HOUSES,
  opening: (h) => h.opening,
  first: elements,
  seconds: [people, layers, sources],
  own: (h) => [h.leader, h.attack, h.defend, h.doubt],
  watch: [
    'Do not praise a technology before its use for this firm is clear.',
    'A firm need not attack everywhere. Say where it should attack and where it should defend.',
    'Tie each element to a fact from the case.',
  ],
});
