/** T01.d2: theory. Three troubles of a firm and the modern approach that fits each, a feature of modern operations, a claim to be judged, and a measure of success. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

/** What each approach means, in a sentence. */
const APPROACH = {
  'Total quality management': 'Everybody works for quality in each step, with the customer in view, and improves it steadily.',
  'Lean production': 'Whatever adds no value for the customer is cut out: stock, waiting, needless moves and faults.',
  Agility: 'The firm becomes able to switch quickly to other products, numbers and wishes.',
  'Re-engineering': 'A process is designed anew from a blank sheet, in search of a jump and not of a step.',
  'Supply chain management': 'All firms from raw material to the last buyer are planned as one chain.',
  'Involvement of workers': 'People on the spot get more say, more skills and more responsibility.',
  'Care for the environment': 'Waste, energy and harm to nature are kept low, from design to disposal.',
} as const;
type Name = keyof typeof APPROACH;

interface Case {
  firm: string;
  does: string;
  /** Three troubles, each with the approach that fits best and what it would do here. */
  troubles: readonly (readonly [trouble: string, name: Name, here: string])[];
  fact: string;
  feature: string;
  featureWhy: string;
  claim: string;
  reply: string;
  measure: string;
}
const CASES: Case[] = [
  {
    firm: 'Meghna Footwear', does: 'makes sandals and school shoes',
    troubles: [
      ['half-finished shoes for nine days lie between the machines', 'Lean production', 'Machines are placed in the order of the work, and each step makes only what the next one needs. Shoes then pass through in a day or two.'],
      ['a new pattern takes seven months to reach the shops, when the fashion has gone', 'Agility', 'Design, tools and purchase work side by side, and small batches test a pattern before many are made.'],
      ['soles come off in every fiftieth pair, and each department blames the next', 'Total quality management', 'Gluing, sewing and design look for the cause together, and each step checks its own work.'],
    ],
    fact: 'for schools, it delivers any missing size within two days, and many schools stay with it for this reason', feature: 'Operations as a competitive advantage', featureWhy: 'The way of working, and not the shoe alone, keeps the customers.',
    claim: 'We buy a robot, and all three troubles are gone', reply: 'A robot may glue better. It does not shorten the design, and it does not clear away the stock between the machines. The approach has to fit the cause.',
    measure: 'days from cutting to dispatch, months from idea to shop, and pairs that come back',
  },
  {
    firm: 'Setu Insurance', does: 'insures cars and houses',
    troubles: [
      ['a claim passes over eleven desks and takes five weeks, while a rival pays within two days', 'Re-engineering', 'One team handles a claim from start to end. Only large or doubtful claims go to an expert.'],
      ['clerks see each day which forms confuse customers, but nobody asks them', 'Involvement of workers', 'Clerks meet each week, change the forms themselves within set limits, and learn to handle whole claims.'],
      ['one letter in twenty names a wrong sum', 'Total quality management', 'The causes are counted and removed one by one. Each clerk treats the next one in the line as a customer.'],
    ],
    fact: 'after a storm, its people help owners to find a roofer, and do not only pay', feature: 'Services go with the product', featureWhy: 'Customers get help around the policy, and this is what they remember.',
    claim: 'These approaches are for factories, and we make nothing', reply: 'An insurer has inputs, a conversion and outputs too. Claims wait in queues just as parts do. So the approaches can be used here as well.',
    measure: 'days until a claim is paid, letters with errors, and ideas of clerks that were carried out',
  },
  {
    firm: 'Kaling Steel Furniture', does: 'makes office cupboards and desks',
    troubles: [
      ['sheet steel for six weeks lies in the yard, as deliveries are never sure', 'Supply chain management', 'The mill, the carrier and the firm share their plans. When deliveries become reliable, the stock can fall.'],
      ['the paint shop lets fumes out over the village and burns much gas', 'Care for the environment', 'Powder takes the place of liquid paint, and warm air from the oven heats the washing bath.'],
      ['workers fetch tools from a store 200 metres away, many times a day', 'Lean production', 'Each place of work gets its own board of tools. The needless walk disappears.'],
    ],
    fact: 'with 60 people and two flexible machines, it makes orders of five cupboards as cheaply as a giant', feature: 'Small has become beautiful', featureWhy: 'Flexible machines let a small plant with small batches stand up to a large one.',
    claim: 'Lean means that we send home every third worker', reply: 'Lean cuts waste, and not people who add value. If hands become free, they can take on more orders. People who fear for their jobs will not point to waste.',
    measure: 'days of steel in stock, gas for each cupboard, and metres walked in a shift',
  },
  {
    firm: 'Rasoi Spices', does: 'grinds and packs 70 kinds of spices',
    troubles: [
      ['a change from chilli to turmeric takes four hours of cleaning, so small orders are refused', 'Agility', 'Quick locks and spare grinding heads cut the change to half an hour. Small orders become welcome.'],
      ['one packet in thirty is too light, and this is found only by customers', 'Total quality management', 'The packers weigh samples each hour, put the machine right themselves, and note the causes.'],
      ['farmers, dealers and the mill each guess the demand, and one has too much while another has none', 'Supply chain management', 'Sales of the shops are passed along the chain each week, and all plan from the same figures.'],
    ],
    fact: 'its halls are free of dust, workers wear light masks, and schools visit the works', feature: 'Clean and pleasant works', featureWhy: 'The dusty and noisy mill of the past has given way to a place where people like to work.',
    claim: 'More inspectors at the end of the line will solve the matter of light packets', reply: 'They would find more of them, but not prevent one. The cause sits in the filling, and there it has to be removed.',
    measure: 'minutes for a change, light packets in a thousand, and shops that ran out of a spice',
  },
  {
    firm: 'Pragati Printers', does: 'prints school books and brochures',
    troubles: [
      ['an order wanders through seven offices before the first sheet is printed', 'Re-engineering', 'Customers send their files to one place, and a single planner takes the order from price to delivery.'],
      ['a third of the paper ends up as waste, and much of it is burnt', 'Care for the environment', 'Sizes are planned to fit the sheet, trimmings go back to the mill, and nothing is burnt.'],
      ['printers know why the machine jams, but have to wait for an engineer each time', 'Involvement of workers', 'Printers are trained for small repairs and may stop the machine and put it right.'],
    ],
    fact: 'it now earns money with runs of 100 copies, which used to be a loss', feature: 'Small has become beautiful', featureWhy: 'With quick set-ups, small batches pay, and size is no longer the only way to low cost.',
    claim: 'We start with all three on Monday', reply: 'Too much at once confuses people, and nobody can tell what has helped. It is better to begin where customers are hurt most, and to go on from there.',
    measure: 'days from order to first sheet, share of paper wasted, and hours lost through jams',
  },
  {
    firm: 'Dhara Pumps', does: 'makes water pumps for farms',
    troubles: [
      ['castings arrive in lots of 5,000, though only 200 are used in a day', 'Supply chain management', 'The foundry and the firm agree on small lots at fixed days. Both can plan better, and stock falls in the whole chain.'],
      ['finished pumps wait for a week for their test, as testers work only in the morning', 'Lean production', 'Each pump is tested right after assembly. The waiting adds no value and is cut out.'],
      ['fitters have sent in 90 ideas, and none has been answered', 'Involvement of workers', 'Each idea gets an answer within two weeks, and teams may carry out small changes themselves.'],
    ],
    fact: 'it trains farmers, keeps spare parts for twelve years and sends a fitter within a day', feature: 'Services go with the goods', featureWhy: 'The farmer buys water in the field, and not only a pump.',
    claim: 'From tomorrow we order castings for a single day, and stock is gone', reply: 'If the foundry is not ready for it, the line will stop. First the deliveries must become reliable, then the lots can get smaller step by step.',
    measure: 'days of castings in stock, hours from assembly to dispatch, and ideas that were carried out',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const troubles = rng.shuffle(x.troubles);
  return {
    prompt: {
      text: `${x.firm} ${x.does}. The new operations manager has noted three troubles:\n${troubles.map(([t]) => `- ${t}`).join('\n')}\n\nThere is good news as well: ${x.fact}.\n\n(a) Name for each trouble the modern approach in operations management that fits it best. Explain the approach, and show what it would change here. (3 marks)\n(b) Which feature of modern operations does the good news show, and why? (1 mark)\n(c) One of the directors says: “${x.claim}.” Give your view. (1 mark)\n(d) By which figures could the firm see whether the approaches work? (1 mark)\n(e) What should come first, before any of these approaches is started? (1 mark)`,
    },
    conventions: ['Give each point two or three sentences.', 'Another approach may be named, if the reason fits the case.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Three troubles and three approaches**', ...troubles.map(([t, name, here], i) => `${i + 1}. **${name}**, as ${t}. ${APPROACH[name]} ${here}`)].join('\n') },
      { text: `**(b) and (c) The good news, and the claim**\n4. **${x.feature}.** ${x.featureWhy}\n5. **“${x.claim}.”** ${x.reply}` },
      { text: `**(d) and (e) Measures, and the first step**\n6. **Figures:** ${x.measure}. They are taken before the start as well, so that a change can be seen.\n7. **First step:** the firm settles what matters most to its customers, looks for the cause of each trouble, and explains the plan to its people. An approach that does not fit the cause, or that nobody supports, will not last.` },
    ],
    guide: [
      ...troubles.map(([, name]) => step(1, `Part (a): ${name.charAt(0).toLowerCase()}${name.slice(1)}, with its idea and its effect in this firm`)),
      step(1, 'Part (b): the feature of modern operations, with a reason'),
      step(1, 'Part (c): a view on the claim, with a reason from the case'),
      step(1, 'Part (d): figures that belong to the troubles, taken before and after'),
      step(1, 'Part (e): what customers want, the causes, and the support of the staff'),
    ],
    watch: [
      'Do not only name the approach. Show what it would change in this firm.',
      'Steady improvement by all and a fresh start from a blank sheet are two different things.',
      'A list of all modern approaches earns little. Three that fit are enough.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return [x.does, x.fact, x.claim].every((t) => s.prompt.text.includes(t)) && [x.feature, x.featureWhy, x.reply, x.measure].every((t) => answer.includes(t))
    && x.troubles.every(([t, name, here]) => s.prompt.text.includes(`- ${t}`) && answer.includes(`**${name}**, as ${t}. ${APPROACH[name]} ${here}`)) && new Set(x.troubles.map(([, name]) => name)).size === 3
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const trendsUnit = unitsFor('T01')(2, 'Theory: modern approaches for a firm in trouble', 'Three troubles and the approach that fits each, a modern feature, a claim to be judged, and measures of success', { build, verify });
