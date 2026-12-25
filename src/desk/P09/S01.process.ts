/** S01.d2: the four elements of strategic management in one firm, then operational management, red and blue oceans, or the aims of strategic management. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  scan: string;
  form: string;
  impl: string;
  evalu: string;
  /** A daily task of this firm. */
  daily: string;
  red: string;
  blue: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Saanvi Toys', opening: 'Saanvi Toys makes wooden toys. Its owner decides on everything alone and only when trouble has already come.',
    scan: 'news on birth rates, safety rules, plastic toys and the skills of its own carvers', form: 'to become the first choice of nursery schools, with safe toys that last', impl: 'a budget for a paint without lead, a programme for visits to schools, and a procedure for safety tests', evalu: 'the number of schools that order, against the 200 planned',
    daily: 'which batch of toys is painted first today', red: 'lower prices than other sellers of wooden cars', blue: 'toys that grandparents with weak hands can use together with children',
  },
  {
    name: 'Vaigai Printers', opening: 'Vaigai Printers prints books and leaflets. Its orders shrink from year to year, and nobody in the firm has the task of looking ahead.',
    scan: 'news on readers who turn to screens, on paper prices, on new machines and on the firm’s own idle hours', form: 'to print small numbers within a day for authors and schools', impl: 'the purchase of a digital press, training for eight printers and a new way to take orders by phone', evalu: 'the share of orders that leave within a day, against the 95% planned',
    daily: 'who works at the cutting machine this afternoon', red: 'a discount to take leaflets away from the press across the road', blue: 'a family’s own cookbook, printed from messages on a phone',
  },
  {
    name: 'Aravali Tours', opening: 'Aravali Tours takes groups to forts and lakes. Five other firms run the same tours, and each year one of them cuts its price.',
    scan: 'news on what guests write about tours, on new roads, on rules for lakes and on the languages that its guides speak', form: 'to serve small groups of families with children under ten', impl: 'a programme for training guides in games, a budget for small buses and a rule of twelve guests for each guide', evalu: 'the share of families that book again, against the 30% planned',
    daily: 'which driver takes the bus to the lake tomorrow', red: 'the fort tour for ₹ 200 less than the five others', blue: 'tours for people who cannot see, led by sound, touch and smell',
  },
  {
    name: 'Tulsi Dairy', opening: 'Tulsi Dairy sells milk in one town. It has a thick yearly budget, but no idea where it wants to be in ten years.',
    scan: 'news on tastes, on large dairies that come closer, on the health of cattle and on its own fast cooling chain', form: 'to be known for curd and cheese made on the same day', impl: 'a new cheese room, a contract with forty farms and a procedure for deliveries before seven', evalu: 'sales of cheese in kilograms, against the plan for each quarter',
    daily: 'how many litres go to the bus station this morning', red: 'one rupee less for each litre than the large dairies', blue: 'a cheese for people who cannot stand milk and so far bought none',
  },
  {
    name: 'Lohit Tools', opening: 'Lohit Tools makes hammers and spanners. The managers meet each week and speak of late orders and broken machines. They never speak of the future of the firm.',
    scan: 'news on cheap imports, on young people who no longer mend things, and on the firm’s own skill with hard steel', form: 'to make special tools for wind farms', impl: 'a hall for long spanners, a budget for tests and a programme that teaches the staff the new standards', evalu: 'the number of wind farms that buy, against the eighteen planned',
    daily: 'which furnace is lit first on Monday', red: 'a hammer at the price of the cheapest import', blue: 'a tool kit for people who have never mended anything, with one tool for ten jobs',
  },
  {
    name: 'Bageshri Music', opening: 'Bageshri Music runs classes in singing and tabla. Pupils leave for lessons on the internet. The founder says that a good school needs no strategy.',
    scan: 'news on online lessons, on school timetables, on what parents pay and on the fame of its own teachers', form: 'to teach groups that make music together, which a screen cannot offer', impl: 'a hall for groups, a budget for concerts and a plan of lessons for each term', evalu: 'the share of pupils who stay for a second year, against the 80% planned',
    daily: 'which room the singing class uses tonight', red: 'a lower fee than the school in the next street', blue: 'singing for people over seventy who have never sung before',
  },
];

const elements = (f: Firm): Part => ({
  ask: `(a) Explain the four elements of strategic management, and show for each what ${f.name} could do. (4 marks)`,
  title: '(a) Four elements of strategic management',
  points: [
    `**Environmental scanning** gathers news from outside and inside the firm and brings it to those who decide. ${f.name} could collect ${f.scan}.`,
    `**Strategy formulation** settles the mission, the objectives, the strategy and the main policies, in the light of strengths, weaknesses, opportunities and threats. ${f.name} could choose ${f.form}.`,
    `**Strategy implementation** puts the choice into practice by programmes, budgets and procedures. Here this could mean ${f.impl}.`,
    `**Evaluation and control** compares results with aims and leads to corrections, or to a new start of the process. ${f.name} could watch ${f.evalu}.`,
  ],
  guide: ['Environmental scanning, with an example', 'Strategy formulation, with an example', 'Strategy implementation, with an example', 'Evaluation and control, with an example'],
});

const daily = (f: Firm): Part => ({
  ask: '(b) Distinguish strategic from operational management in three points. (3 marks)',
  title: '(b) Strategic and operational management',
  points: [
    `**Scope.** Operational management looks after one area, for example ${f.daily}. Strategic management looks at the firm as a whole and at how its departments work together.`,
    '**Kind of task.** Operational tasks are known and repeat, so rules help. Strategic questions are open and seldom come back in the same form, so there is no ready answer.',
    '**Time and aim.** Operational management keeps today’s work in good order. Strategic management looks years ahead and wants to win and keep an advantage.',
  ],
  guide: ['Scope: one area against the whole firm', 'Tasks: known and repeated against open and new', 'Time and aim: today’s work against a lasting advantage'],
});

const seas = (f: Firm): Part => ({
  ask: `(b) Compare a red ocean with a blue ocean strategy in three points, with an example of each for ${f.name}. (3 marks)`,
  title: '(b) Red and blue oceans',
  points: [
    `**Market.** A red ocean is a known and crowded market. Example: ${f.red}. A blue ocean is a market that nobody serves yet. Example: ${f.blue}.`,
    '**Buyers and rivals.** In a red ocean, firms fight for buyers whom the industry already has, and the aim is to beat rivals. In a blue ocean, a firm wins people who did not buy before, and rivals matter little.',
    '**Value and cost.** In a red ocean, a firm chooses between differentiation, that is, something special, and low cost. In a blue ocean, it seeks both by leaving out what buyers do not value and adding something new.',
  ],
  guide: ['Known, crowded market against a new one, with examples', 'Fight for present buyers against winning non-buyers', 'Trade-off between value and cost accepted, or broken'],
});

const aims = (f: Firm): Part => ({
  ask: `(b) The head of ${f.name} says: “Strategic management costs time and brings nothing.” Answer with three of its aims. (3 marks)`,
  title: '(b) Three aims of strategic management',
  points: [
    `**See and use opportunities.** It helps to notice openings early and to fit the resources of the firm to them. ${f.name} could think of ${f.blue}.`,
    '**Win and keep an advantage.** It asks what the firm must do especially well, such as working with less cost, better quality, new ideas or a better response to customers, and how rivals can be kept from catching up.',
    '**Overcome old habits.** Firms tend to go on as before. Regular scanning and evaluation force them to look up from daily work and to change in good time.',
  ],
  guide: ['Aim 1: see opportunities and fit resources to them', 'Aim 2: win and keep an advantage', 'Aim 3: overcome inertia, or answer to stakeholders and changes'],
});

export const processUnit = sceneUnit<Firm>('S01', 2, {
  title: 'Strategic management in a small firm',
  asks: 'Four elements with examples, then three points on operations, on oceans or on the aims',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: elements,
  seconds: [daily, seas, aims],
  own: (f) => [f.scan, f.form, f.impl, f.evalu],
  watch: [
    'Formulation chooses, implementation carries out. The budget for a chosen strategy belongs to implementation.',
    'Scanning looks inside the firm as well as outside.',
    'Say that the process is a cycle: evaluation can lead back to the first element.',
  ],
  convention: 'Give each point two or three sentences. Other sensible examples are as good as those shown.',
});
