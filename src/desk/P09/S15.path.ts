/** S15.d1: data, process and whole firm in one case; then the strategic questions, the loop of data, or from when the digital way pays. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** What each stage was or would be. */
  data: string;
  process: string;
  whole: string;
  /** What is still missing in people or culture. */
  missing: string;
  /** Answers to the questions of business, customers and strengths. */
  business: string;
  customers: string;
  strength: string;
  /** Loop: what the market gives, the pattern, the offer. */
  gives: string;
  pattern: string;
  offer: string;
  /** Old and digital way for one deed. */
  deed: string;
  deeds: string;
  oldFixed: number;
  oldEach: number;
  newFixed: number;
  newEach: number;
  volume: number;
}

const FIRMS: Firm[] = [
  {
    name: 'Satluj Seeds', opening: 'Satluj Seeds sells seeds to large farms through 80 agents. Two years ago it had its order books typed into a database. Since last year agents have ordered by phone app, and orders reach the store within a minute. The managing director says: “Our digital transformation is complete.” The agents still work as before, and heads want every decision on paper.',
    data: 'typing the order books into a database', process: 'ordering by phone app, which replaced the slips of paper', whole: 'seeds, weather advice and a promise of yield as one paid service, with agents who have become advisers', missing: 'agents work as before, and decisions are still made on paper',
    business: 'besides seeds, the firm could enter the business of farm advice', customers: 'by app, small farmers could be served whom no agent has time to visit', strength: 'the order data of many years show which seed does well on which soil',
    gives: 'thousands of orders with place, date and kind of seed', pattern: 'farmers in dry districts reorder three weeks after sowing, as much of the first seed has failed', offer: 'a set of drought-proof seed with a sowing date by message', deed: 'order', deeds: 'orders', oldFixed: 60_000, oldEach: 45, newFixed: 420_000, newEach: 5, volume: 12_000,
  },
  {
    name: 'Rewa Library', opening: 'Rewa Library is a private chain of 25 lending libraries. It had its card index photographed. Since spring, readers have reserved books on a website and collected them at a counter. The chairperson calls this “our transformation”. The staff, however, still stamp each book by hand, and no branch lends out what another branch has.',
    data: 'photographing the card index', process: 'reserving books on a website instead of at the counter', whole: 'a monthly subscription for books, recordings and courses, with librarians as guides and all branches as one', missing: 'staff stamp by hand as before, and the branches do not work together',
    business: 'the chain could go into courses and recorded books', customers: 'people who can hardly leave their homes could be reached by recordings', strength: 'librarians who know their readers, and lending data of many years that no shop has',
    gives: 'lakhs of loans with title, date and age group', pattern: 'exam books are asked for six weeks before each exam and are then all lent out', offer: 'a paid package of exam books and evening courses at just the right time', deed: 'loan', deeds: 'loans', oldFixed: 90_000, oldEach: 18, newFixed: 540_000, newEach: 3, volume: 40_000,
  },
  {
    name: 'Alaknanda Hotels', opening: 'Alaknanda Hotels owns nine hotels in the hills. Three years ago the guest books were scanned. For a year guests have booked and paid on the phone. The owner tells a newspaper: “We are now a digital group.” In the hotels, each head decides alone, no one looks at the guest data, and new ideas are answered with “We have never done that.”',
    data: 'scanning the guest books', process: 'booking and paying on the phone', whole: 'journeys planned as a whole, with rides, guides and rooms, by teams across all nine hotels', missing: 'nobody uses the guest data, and new ideas are turned down',
    business: 'the group could plan whole journeys and not only sell rooms', customers: 'guests from abroad and people who work on their travels come within reach', strength: 'nine houses in places that nobody else has, and guests who come back',
    gives: 'bookings with date, length of stay and wishes', pattern: 'families stay away on weekdays while single guests with laptops stay for ten nights', offer: 'a quiet work room with meals for long stays on weekdays', deed: 'booking', deeds: 'bookings', oldFixed: 120_000, oldEach: 80, newFixed: 480_000, newEach: 20, volume: 5_000,
  },
  {
    name: 'Kosala Motors', opening: 'Kosala Motors repairs lorries in 14 workshops. The repair cards of ten years were typed into a table. Since January, drivers have reported a fault by app and got a date at once. The head of IT writes: “Transformation achieved.” Yet the fitters still guess at the fault, the workshops hide their figures from one another, and pay depends on the hours worked.',
    data: 'typing the repair cards into a table', process: 'reporting faults and fixing dates by app', whole: 'a monthly fee for lorries that never stand still, with sensors, planned repairs and new tasks for the fitters', missing: 'workshops hide their figures, and pay still rewards hours and not running lorries',
    business: 'the firm could sell uptime and not only repairs', customers: 'owners of a single lorry could be reached by app', strength: 'ten years of repair data that show which part fails when',
    gives: 'thousands of repairs with type of lorry, distance and part', pattern: 'brake pads of one type fail soon after 60,000 kilometres', offer: 'an exchange just before that point, at a fixed price, at night', deed: 'date', deeds: 'dates', oldFixed: 50_000, oldEach: 65, newFixed: 410_000, newEach: 5, volume: 7_500,
  },
  {
    name: 'Vindhya Milk', opening: 'Vindhya Milk collects milk from 6,000 farmers. The weights once written on slips are now sent by the scales as numbers. Since summer the farmers have been paid by phone within a day and no longer in cash after ten. “That is digital transformation,” says the president. The collection points still quarrel with the dairy, and the members of the board print out every mail.',
    data: 'sending the weights from the scales as numbers', process: 'paying the farmers by phone within a day', whole: 'milk, feed, vet and loans as one service for farmers, run by mixed teams with open data', missing: 'collection points and dairy still quarrel, and the board prints out every mail',
    business: 'the dairy could enter the business of feed and advice', customers: 'cheese makers and hotels could order directly by app', strength: 'daily figures on the milk of 6,000 farmers and their trust',
    gives: 'the amount and fat of each farmer’s milk every day', pattern: 'the milk of a cow falls two days before anyone sees that it is ill', offer: 'a warning by message together with a visit by the vet', deed: 'payment', deeds: 'payments', oldFixed: 100_000, oldEach: 14, newFixed: 700_000, newEach: 2, volume: 72_000,
  },
  {
    name: 'Nandini Tailors', opening: 'Nandini Tailors sews suits in 30 shops. Customers’ measures have been moved from booklets to a database. For six months customers have chosen cloth and cut on a screen, and the order goes straight to the cutting room. The founder is proud of “a transformed firm”. But the sellers send customers to the screen and walk away, and the shops compete for the same customers.',
    data: 'moving the measures from booklets to a database', process: 'choosing on a screen, with the order going straight to the cutting room', whole: 'a yearly wardrobe service with sellers as style advisers and one common customer file for all shops', missing: 'sellers do not advise, and the shops work against one another',
    business: 'the firm could offer a clothing service by the year and not only single suits', customers: 'people in towns without a shop could order with the stored measures', strength: 'the measures of lakhs of customers and thirty years of skill in cutting',
    gives: 'orders with measures, date and occasion', pattern: 'half of the customers order again five weeks before the wedding season', offer: 'a proposal by message seven weeks before the season, in the right size', deed: 'order', deeds: 'orders', oldFixed: 150_000, oldEach: 110, newFixed: 630_000, newEach: 30, volume: 8_000,
  },
];

const inr = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;
const point = (f: Firm) => (f.newFixed - f.oldFixed) / (f.oldEach - f.newEach);

const stages = (f: Firm): Part => ({
  ask: `(a) Distinguish digitisation, digitalisation and digital transformation with the example of ${f.name}. Is the transformation complete? (4 marks)`,
  title: '(a) Data, one process, the whole firm',
  points: [
    `**Digitisation.** Data on paper or dials are turned into digital form, and the work itself stays the same. Here this was ${f.data}. It is the basis for everything else.`,
    `**Digitalisation.** Digital data and tools change how a piece of the business is done. Here this is ${f.process}. The gain is real, but it concerns one process.`,
    `**Digital transformation.** Customer experience, processes, business model and culture change together, in the whole firm. Here it could mean ${f.whole}.`,
    `**Judgement.** The transformation is not complete. So far ${f.missing}. Besides, it is a journey: customers and technology go on changing, so there is no day on which it is finished.`,
  ],
  guide: ['Digitisation defined, with the step from the case', 'Digitalisation defined, with the step from the case', 'Transformation defined as a change of the whole firm, with an idea for the case', 'Clear judgement with evidence on people or culture'],
});

const questions = (f: Firm): Part => ({
  ask: `(b) Before the next step, ${f.name} should ask itself strategic questions about digital change. State three and answer each for this firm. (3 marks)`,
  title: '(b) Three strategic questions',
  points: [
    `**Does technology change the business we should be in?** Lines can vanish, and new ones can open up. Here ${f.business}.`,
    `**Does it change our target customers?** People who were too far away or too costly to serve can come within reach. Here ${f.customers}.`,
    `**Which of our strengths can it increase?** A tool that all can buy gives no lead. What counts is what sets the firm apart. Here this is ${f.strength}.`,
  ],
  guide: ['Question on the line of business, with an answer', 'Question on the target customers, with an answer', 'Question on value, offer or special strengths, with an answer'],
});

const loop = (f: Firm): Part => ({
  ask: `(b) Show how ${f.name} could turn its data into an advantage, in a loop from the market to the digital world and back to the market (the PDP loop). (3 marks)`,
  title: '(b) From the market and back',
  points: [
    `**From the market.** Daily business leaves data behind. Here these are ${f.gives}. They have to be gathered at the source, put in order and protected.`,
    `**In the digital world.** Software looks for patterns that no one would see on paper. Here it might turn out that ${f.pattern}.`,
    `**Back to the market.** The finding becomes an offer that is tested with customers. Here this could be ${f.offer}. The sales bring new data, and the loop begins again.`,
  ],
  guide: ['Data from daily business named and prepared', 'Pattern found by analysis, with an example', 'Offer back in the market, which gives new data'],
});

const pays = (f: Firm): Part => ({
  ask: `(b) For ${f.name}, the old way had a fixed cost of ${inr(f.oldFixed)} a year and ₹ ${f.oldEach} for each ${f.deed}. The digital way has ${inr(f.newFixed)} and ₹ ${f.newEach}. Only one of the two is used. From how many ${f.deeds} a year is the digital way at least as cheap, and what does it save at ${f.volume.toLocaleString('en-IN')} ${f.deeds}? What follows from this? (3 marks)`,
  title: '(b) From when does the digital way pay?',
  points: [
    `**Limit.** Additional fixed cost ${inr(f.newFixed - f.oldFixed)} ÷ saving of ₹ ${f.oldEach - f.newEach} for each ${f.deed} = ${point(f).toLocaleString('en-IN')} ${f.deeds} a year. At this number, both ways cost the same.`,
    `**Saving at ${f.volume.toLocaleString('en-IN')}.** Beyond the limit, each ${f.deed} saves ₹ ${f.oldEach - f.newEach}: (${f.volume.toLocaleString('en-IN')} − ${point(f).toLocaleString('en-IN')}) × ₹ ${f.oldEach - f.newEach} = ${inr((f.volume - point(f)) * (f.oldEach - f.newEach))} a year.`,
    '**What follows.** Digital ways have a high fixed cost and a low cost for each case, so they live on volume. This is the advantage of scale. The firm should win as many users as possible for the new way.',
  ],
  guide: ['Additional fixed cost divided by the saving on each', 'Saving at the given volume', 'Advantage of scale: the digital way needs volume'],
});

export const pathUnit = sceneUnit<Firm>('S15', 1, {
  title: 'Is this already a transformation?',
  asks: 'Digitisation, digitalisation and transformation kept apart in a case, then three points on strategic questions, on the loop of data or on the volume from which the digital way pays',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: stages,
  seconds: [questions, loop, pays],
  convention: 'Where figures are given, show your working. Give each other point two or three sentences.',
  own: (f) => [f.data, f.process, f.missing],
  watch: [
    'Do not call every new app a transformation.',
    'Give evidence for the judgement: what has not changed yet in people and culture?',
    'A list of tools does not answer the question. What counts is what they change.',
  ],
});
