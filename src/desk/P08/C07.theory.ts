/** C07.d4: theory. The papers of a purchase in order, then stock records or just-in-time buying. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('C07');

interface Scene {
  firm: string;
  makes: string;
  item: string;
  trouble: string;
}

const SCENES: Scene[] = [
  { firm: 'Kaveri Tractors', makes: 'tractors', item: 'hydraulic hoses', trouble: 'a bill was paid for hoses that never arrived' },
  { firm: 'Malwa Pumps', makes: 'water pumps', item: 'pump shafts', trouble: 'two departments ordered the same shafts in one week' },
  { firm: 'Sahyadri Scooters', makes: 'scooters', item: 'headlamps', trouble: 'cracked headlamps were taken into stock and paid for' },
  { firm: 'Ganga Furniture', makes: 'office furniture', item: 'drawer locks', trouble: 'locks were bought at a price that nobody had agreed' },
  { firm: 'Narmada Coolers', makes: 'air coolers', item: 'fan motors', trouble: 'motors were ordered though forty lay unused in the store' },
  { firm: 'Tapti Looms', makes: 'power looms', item: 'shuttles', trouble: 'a supplier was paid twice for one lot of shuttles' },
  { firm: 'Vaigai Printers', makes: 'printing machines', item: 'ink rollers', trouble: 'rollers of the wrong size were accepted at the gate' },
  { firm: 'Arunodaya Lifts', makes: 'goods lifts', item: 'steel cables', trouble: 'cable was drawn from the store with no record of the job' },
];

const records = (x: Scene) => ({
  ask: `(b) ${x.firm} counts its whole store once a year. Give three advantages of keeping perpetual records with continuous stocktaking instead. (3 marks)`,
  title: '(b) Perpetual records with continuous stocktaking',
  points: [
    `**The balance is always known.** Every receipt and issue is entered at once, so the store knows on any day how many ${x.item} it has and when to order more.`,
    '**Work does not stop.** A few items are counted each day by turns, so the store need not close for a yearly count.',
    '**Losses come to light early.** A gap between the record and the goods is found soon after it arises, when its cause can still be traced. Since nobody knows which item is next, the staff also stay careful.',
  ],
  guide: [
    'Says that the stock balance is known at any time, which helps ordering and interim accounts',
    'Says that counting is spread over the year, so work is not held up',
    'Says that errors, losses or theft are found early and discouraged',
  ],
});

const jit = (x: Scene) => ({
  ask: `(b) A director of ${x.firm} suggests buying ${x.item} just-in-time. Explain one benefit, one condition that must be met, and one risk. (3 marks)`,
  title: `(b) Buying ${x.item} just-in-time`,
  points: [
    `**Benefit.** The ${x.item} would come in small lots as they are needed. Hardly any stock is held, so less money and space are tied up and less goes out of date.`,
    '**Condition.** The supplier must be fully reliable in time, quantity and quality, and demand must be steady enough to plan deliveries. Few suppliers with long contracts suit this better than many.',
    `**Risk.** There is no cushion of stock. One late or faulty delivery of ${x.item} stops the making of ${x.makes}, and the cost of that may be greater than the saving.`,
  ],
  guide: [
    'Explains a benefit: less stock, so less money and space tied up',
    'Explains a condition: reliable suppliers and steady demand',
    'Explains the risk: with no cushion, a late or faulty lot stops work',
  ],
});

const PAPERS = [
  '**Purchase requisition.** The storekeeper writes it when stock falls to the reorder level, and a department head does so for a special item. It tells the buyers what is needed, how much and by when. Nothing should be bought without it.',
  '**Purchase order.** After comparing quotations, the buying department sends it to the chosen supplier. It fixes quantity, quality, price, place and date, and commits the firm to take goods that meet these terms.',
  '**Goods received note.** The receiving section writes it when the goods come in. Inspection adds how many were accepted and how many rejected. The stock record is written up from it.',
  '**Supplier’s invoice.** The accounts department compares it with the order for price and terms, and with the received note for the quantity accepted. Only then is it passed for payment.',
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const b = rng.pick([records, jit])(x);
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes} and buys ${x.item} from outside. Last year ${x.trouble}. The board wants every purchase to follow proper papers.\n\n(a) Name, in the order in which they arise, four papers that take a purchase of ${x.item} from the first need to the payment. Say who prepares each one and what it is for. (4 marks)\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The papers of a purchase**', ...PAPERS.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      { text: [`**${b.title}**`, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): purchase requisition, from the store or a department to the buyers, asking for goods'),
      step(1, 'Part (a): purchase order, from the buyers to the supplier, fixing the terms and binding the firm'),
      step(1, 'Part (a): goods received note, from the receiving section, showing what came and was accepted'),
      step(1, 'Part (a): invoice, checked by accounts with the order and the received note before payment'),
      ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
    ],
    watch: [
      'Keep the papers in the order of events. The order comes before the received note, and payment comes last.',
      'A **material** requisition draws goods from the store. It is not the paper that starts a purchase.',
      'Part (b) asks for explained points. A bare heading earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. \*\*/.test(l));
  return (
    x !== undefined &&
    s.prompt.text.includes(x.trouble) &&
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    (s.answer[1]?.text.includes(x.item) ?? false)
  );
}

export const theoryUnit = unitOf(4, 'Theory: papers of a purchase, and stock records or just-in-time', 'Seven explained points in two parts', { build, verify });
