/** T22.d1 and T22.d2: theory. Total quality in a firm that relies on inspection, and ISO 9001 with its certificate. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

// ---------------------------------------------------------------- d1: from inspection to total quality

interface Firm {
  firm: string;
  does: string;
  /** What the final inspection finds, and what happens to it. */
  found: string;
  /** What customers say that nobody has asked about. */
  wish: string;
  ask: string;
  /** Where a fault could be seen first. */
  source: string;
  /** What two departments hide from each other. */
  between: string;
  team: string;
  /** The supplier. */
  supply: string;
  partner: string;
  /** A small trial. */
  trial: string;
}
const FIRMS: Firm[] = [
  { firm: 'Sitara Shirts', does: 'sews shirts', found: 'one shirt in twelve is sent back to be sewn again', wish: 'that the sleeves are too short', ask: 'ask shops and wearers about size and wash', source: 'each sewer looks at the own seam before the shirt goes on', between: 'The cutting room sends cloth without size marks, and the sewing room guesses', team: 'cutters and sewers agree on clear marks', supply: 'buttons come from whoever is cheapest that month', partner: 'one or two makers of buttons learn which buttons break and why', trial: 'try a new guide for the needle on two machines for a week and count the open seams' },
  { firm: 'Mandakini Dairy', does: 'fills milk and yoghurt', found: 'four cups in a hundred leak and are thrown away', wish: 'that the lids are hard to open', ask: 'ask buyers how they open and store the cups', source: 'each operator checks the seal of a cup every ten minutes', between: 'The filling room changes the speed without telling the sealing room', team: 'both rooms fix one speed for each kind of cup', supply: 'lids come from five makers in turn', partner: 'one maker of lids sees how its lids behave under heat', trial: 'run one line with a hotter seal for three days and count the leaks' },
  { firm: 'Gagan Bicycles', does: 'builds bicycles', found: 'one bicycle in ten needs its brakes set again', wish: 'that the saddle turns while riding', ask: 'ask riders after the first month', source: 'each fitter tests the own brake before the bicycle goes on', between: 'The paint shop leaves paint in the threads, and the fitters blame the screws', team: 'painters and fitters look at the threads together', supply: 'cables are bought by price alone', partner: 'one maker of cables gets the results of all brake tests', trial: 'cover the threads of fifty frames before painting and compare them with fifty others' },
  { firm: 'Vachan Books', does: 'prints and binds school books', found: 'three books in a hundred have a page in the wrong place', wish: 'that the print is too small', ask: 'ask teachers and pupils before the next print', source: 'each worker at the folding machine checks one sheet in each pile', between: 'The office changes pages late and does not tell the bindery', team: 'office and bindery fix a last day for changes', supply: 'paper comes from a new mill each season', partner: 'one mill learns which paper jams in the machine', trial: 'mark the piles with colours on one line for two weeks and count the wrong pages' },
  { firm: 'Uttam Stoves', does: 'makes gas stoves', found: 'one stove in fifteen fails the test of its valves', wish: 'that the knobs get hot', ask: 'watch cooks at work and ask them', source: 'each assembler tests the own joint with soap water', between: 'The stamping shop leaves sharp edges, and the assemblers file them off without a word', team: 'both shops look for the cause of the edges', supply: 'valves come from three makers with different threads', partner: 'one maker of valves visits the assembly line', trial: 'use a new tool for the joints at one table for ten days and count the leaks' },
];

const change = (x: Firm): Part => ({
  ask: '(a) Explain four changes by which the firm could move from final inspection to total quality. Use the facts of the case. (4 marks)',
  title: '(a) Four changes towards total quality',
  points: [
    `**Begin with the customer.** Quality is what the user needs. Customers say ${x.wish}, and no inspector looks for this. The firm should ${x.ask}.`,
    `**Check at the source.** Whoever does the work should check it: ${x.source}. A fault costs least where it arises, and the worker can stop it at once.`,
    `**See the next department as a customer.** ${x.between}. In a team, ${x.team}. Such faults lie between departments, so no department can remove them alone.`,
    `**Make suppliers partners.** Now, ${x.supply}. It is better if ${x.partner}. Good material from the start prevents faults later.`,
  ],
  guide: ['Customer needs as the measure of quality, with the wish from the case', 'Quality at the source, with who checks what', 'Internal customer and team across departments, with the case', 'Lasting work with suppliers, with the case'],
});

const NEXT: Record<'circle' | 'costs' | 'lead', (x: Firm) => Part> = {
  circle: (x) => ({
    ask: '(b) Show with an example from the firm how the circle plan, do, check, act works. (3 marks)',
    title: '(b) The circle with an example',
    points: [
      '**Plan.** The firm counts its faults, picks the most frequent one, looks for its cause, and sets an aim in figures, for example half as many.',
      `**Do.** It tries the change on a small scale. Here it could ${x.trial}. If the idea is wrong, little harm is done.`,
      '**Check and act.** The result is compared with the aim and with the old way. If the change helps, it becomes the rule for all and is taught. If not, another cause is tried. In both cases the circle starts again.',
    ],
    guide: ['Plan: facts, cause and aim', 'Do: a small trial from the case', 'Check and act: compare, make it the rule, start again'],
  }),
  costs: (x) => ({
    ask: '(b) A director fears that total quality will only raise costs. Answer with the help of the kinds of costs of quality. (3 marks)',
    title: '(b) Will costs rise?',
    points: [
      '**Costs that rise.** Training, better tools and work with suppliers are prevention costs. They come first, and the firm must be ready to pay them.',
      `**Costs that fall in the works.** At present ${x.found}. This is an internal failure cost. With fewer faults it falls, and less inspection is needed in time.`,
      '**Costs that fall outside.** Returns, free repairs and lost customers are external failure costs. They are the dearest, as the fault has reached the buyer. In most firms, prevention saves more than it costs, but the figures should be collected month by month.',
    ],
    guide: ['Prevention costs rise first', 'Internal failure and later appraisal costs fall, with the case', 'External failure costs fall, and the total is what counts'],
  }),
  lead: () => ({
    ask: '(b) A year after such a start, many firms are back at their old ways. Give three reasons, and say how each can be avoided. (3 marks)',
    title: '(b) Why such a start often fails',
    points: [
      '**The top does not live it.** If faulty goods are shipped to close the month, nobody believes the words. Top managers must decide for quality even if it costs something.',
      '**People have neither skill nor time.** Charts and teams do not work by themselves. The firm must train its people and keep some hours free for improvement.',
      '**It is taken for a project with an end.** Gains are lost if the new way is not written down and no new aim follows. Each good change should become the rule, and results should be shown regularly.',
    ],
    guide: ['Missing leadership and its cure', 'Missing training and time, and the cure', 'No standard and no next aim, and the cure'],
  }),
};

function buildFirm(rng: Rng): DeskSheet {
  const x = rng.pick(FIRMS);
  const [a, b] = [change(x), NEXT[rng.pick(['circle', 'costs', 'lead'] as const)](x)];
  return {
    prompt: {
      text: `${x.firm} ${x.does}. All goods are inspected at the end, where ${x.found}. Workers say: “The inspectors will find it.” ${x.between}. For parts and material, ${x.supply}. Customers say ${x.wish}, but nobody has asked them.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Use the case. General words on quality earn little.',
      'More inspectors are not total quality. They find faults and leave the causes.',
      'Total quality has no last day. Say how the improvement goes on.',
    ],
  };
}
const verifyFirm = (s: DeskSheet): boolean => {
  const x = FIRMS.find((f) => s.prompt.text.startsWith(`${f.firm} `));
  return x !== undefined && sevenPoints(s) && [x.ask, x.source, x.team, x.partner].every((t) => s.answer[0]?.text.includes(t));
};

// ---------------------------------------------------------------- d2: ISO 9001 and its certificate

interface Seeker {
  firm: string;
  does: string;
  buyer: string;
  /** The wrong claim that the head of sales would like to make. */
  claim: string;
  thing: string;
  /** An example for each of three principles. */
  process: string;
  evidence: string;
  relation: string;
  /** Effects on the environment. */
  effects: string;
  aim: string;
}
const SEEKERS: Seeker[] = [
  { firm: 'Varuna Pumps', does: 'makes pumps for farms', buyer: 'a state water board', claim: '“Pump certified to ISO 9001”', thing: 'pump', process: 'follow an order from the first call to the working pump, with one person who answers for the whole way', evidence: 'count the reasons for returned pumps before the design is changed', relation: 'share its plans for the season with the foundry that casts its housings', effects: 'metal waste, oil and paint fumes', aim: 'a third less oil in the waste water within a year' },
  { firm: 'Tulsi Medical', does: 'makes bandages', buyer: 'a chain of hospitals', claim: '“Bandage tested by ISO”', thing: 'bandage', process: 'treat weaving, bleaching, cutting and packing as one chain, in which each step knows what the next one needs', evidence: 'measure how much liquid the bandages take up before a new yarn is chosen', relation: 'work for years with the same spinning mill and visit it regularly', effects: 'bleach in the waste water and much used heat', aim: 'a quarter less water for each kilogram of cloth' },
  { firm: 'Sarathi Transport', does: 'carries goods by truck', buyer: 'a maker of glass', claim: '“ISO guarantees undamaged delivery”', thing: 'single delivery', process: 'look at loading, driving and unloading as one process with clear hand-overs', evidence: 'compare the damage by route and kind of load before trucks are changed', relation: 'agree with its garages on dates for the service of the trucks', effects: 'fuel, exhaust and old tyres', aim: 'five per cent less fuel for each 100 kilometres' },
  { firm: 'Chitra Paints', does: 'makes paints', buyer: 'a builder of flats', claim: '“ISO 9001 paint, lasts ten years”', thing: 'tin of paint', process: 'link buying, mixing, testing and filling, so that no batch waits without a decision', evidence: 'use the test results of all batches to choose the mixing time', relation: 'learn from painters how the paint behaves on the wall', effects: 'solvents in the air and leftover paint', aim: 'half of the paints made with water in place of solvent within two years' },
  { firm: 'Anvita Foods', does: 'cooks meals for schools', buyer: 'a group of schools', claim: '“Meals approved by ISO”', thing: 'meal', process: 'plan buying, cooking, transport and serving together, as a delay in one step cools the food in the next', evidence: 'measure the heat of the food on arrival before new boxes are bought', relation: 'talk with parents, schools and farmers twice a year', effects: 'food waste, gas and packing', aim: 'a third less food waste by the end of the school year' },
];

const system = (x: Seeker): Part => ({
  ask: '(a) Advise the firm on ISO 9001: what the standard is; how the firm gets a certificate; what the certificate proves, with a view on the words planned by the sales head; and whether it is worth having. (4 marks)',
  title: '(a) ISO 9001 and its certificate',
  points: [
    '**What it is.** ISO 9001, last renewed in 2026, holds the requirements for a quality management system, for firms of any kind and size. ISO 9000 explains the terms, and ISO 9004 gives further guidance. Neither of these is used for certificates.',
    '**How to get the certificate.** The firm builds up its system, works by it, and tests it in an internal audit. Then an independent certification body examines it. ISO itself certifies nobody. The body returns for regular visits, usually over three years, before the next full audit.',
    `**What it proves.** It shows that the system of the firm meets the requirements. It says nothing about a ${x.thing}. So the words ${x.claim} would be wrong and must not be used. The firm may say that its quality management system is certified, for the activities named on the certificate.`,
    `**Is it worth it?** The standard is voluntary, but ${x.buyer} asks for it, and others may follow. Clear processes can also lower the number of faults. Against this stand fees, training and the time of the staff.`,
  ],
  guide: ['What ISO 9001 is: requirements for a system, apart from ISO 9000 and ISO 9004', 'Own system, internal audit, independent body and later visits', 'System and not product, so the planned words are wrong', 'Voluntary; gain from buyers and better work against its costs'],
});

const MORE: Record<'principles' | 'green' | 'myths', (x: Seeker) => Part> = {
  principles: (x) => ({
    ask: '(b) Explain three of the seven principles of quality management, each with an example for this firm. (3 marks)',
    title: '(b) Three of the seven principles',
    points: [
      `**Process approach.** Activities are managed as linked processes and not as separate tasks. The firm could ${x.process}.`,
      `**Evidence-based decision making.** Decisions rest on data that one can trust. The firm should ${x.evidence}.`,
      `**Relationship management.** The firm looks after its relations with suppliers and other interested parties. It could ${x.relation}.`,
    ],
    guide: ['First principle with an example', 'Second principle with an example', 'Third principle with an example'],
  }),
  green: (x) => ({
    ask: '(b) The buyer also asks for ISO 14001. Explain in three points what this standard asks of the firm and what it does not do. (3 marks)',
    title: '(b) ISO 14001 in three points',
    points: [
      `**Another subject.** ISO 14001 holds requirements for an environmental management system. The firm must know its effects on the environment, here above all ${x.effects}, and its legal duties.`,
      `**Aims and improvement.** The firm sets its own aims and checks them, for example ${x.aim}. It must also be ready for accidents.`,
      '**What it does not do.** It contains no limits for smoke, water or waste. These come from the law, which must be kept with or without the standard. As it is built like ISO 9001, one system and one audit can serve both.',
    ],
    guide: ['System for the environment, with the effects of this firm', 'Own aims, checks and readiness for accidents', 'No limits and no replacement of the law; fits together with ISO 9001'],
  }),
  myths: () => ({
    ask: '(b) The works manager objects: “It is for large factories. It means piles of paper. And after the audit we have peace.” Answer the three objections. (3 marks)',
    title: '(b) Three objections',
    points: [
      '**Only for large factories?** No. The requirements speak of processes and customers, which exist in small firms and in services as well. The effort is fitted to the size.',
      '**Piles of paper?** No. The standard asks for the information that the firm needs to work well, on paper or on screen. Forms that nobody uses should be dropped.',
      '**Peace after the audit?** No. The body comes back, internal audits go on, and improvement is a requirement. If serious faults are not put right, the certificate can be withdrawn.',
    ],
    guide: ['Any size and kind of organisation', 'Only useful information, in any form', 'Later audits, improvement, and the certificate can be lost'],
  }),
};

function buildSeeker(rng: Rng): DeskSheet {
  const x = rng.pick(SEEKERS);
  const [a, b] = [system(x), MORE[rng.pick(['principles', 'green', 'myths'] as const)](x)];
  return {
    prompt: {
      text: `${x.firm} ${x.does}. A large order from ${x.buyer} is open only to firms with a certificate to ISO 9001. The head of sales has already planned a label with the words ${x.claim}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Keep the numbers apart: 9000 explains, 9001 demands, 9004 advises, 14001 is for the environment.',
      'A certificate speaks about a system and never about a product.',
      'There are seven principles today. Eight is the old number.',
    ],
  };
}
const verifySeeker = (s: DeskSheet): boolean => {
  const x = SEEKERS.find((f) => s.prompt.text.startsWith(`${f.firm} `));
  return x !== undefined && sevenPoints(s) && [x.claim, x.thing, x.buyer].every((t) => s.answer[0]?.text.includes(t));
};

const unit = unitsFor('T22');
export const qualityUnit = unit(1, 'Theory: from inspection to total quality', 'Four changes for a firm that relies on its inspectors, then three points on a second question', { build: buildFirm, verify: verifyFirm });
export const isoUnit = unit(2, 'Theory: a certificate to ISO 9001', 'What the standard and its certificate mean for a firm, then three points on principles, environment or objections', { build: buildSeeker, verify: verifySeeker });
