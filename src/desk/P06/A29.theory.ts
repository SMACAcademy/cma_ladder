/** A29.d2: theory. Principles behind treatments, the source of the rule, and a reply to a director. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Point {
  /** The case as printed in the question. */
  says: string;
  point: string;
  guide: string;
}

export const CASES: Point[] = [
  { says: 'A customer pays in March for goods that will be sent in May.', point: '**Advance in March: realisation concept.** Nothing has been delivered, so no income has been earned. The money is shown as a liability until the goods leave in May.', guide: 'the advance is a liability until delivery, by the realisation concept' },
  { says: 'The company’s goods carry a guarantee for a year. Repairs for the sales of this year are expected next year.', point: '**Guarantee: matching concept.** The sales of this year cause the repairs. Their expected cost is provided for this year, and prudence supports this. The estimate rests on experience.', guide: 'the expected repairs are provided for with the sales, by matching' },
  { says: 'The chairman’s private flat was repaired, and the company paid the bill.', point: '**Private repairs: entity concept.** The company and its chairman are separate. The amount is not an expense of the company but is owed by the chairman, unless it was agreed as part of the pay.', guide: 'the private bill is kept apart from the expenses, by the entity concept' },
  { says: 'Stock cost ₹ 8 lakh and can be sold for ₹ 6 lakh after the costs of selling.', point: '**Stock: prudence.** The stock is shown at ₹ 6 lakh, the lower of cost and net realisable value. The loss of ₹ 2 lakh is expected and is charged now.', guide: 'the stock is written down to its net realisable value, by prudence' },
  { says: 'A director expects that land bought for ₹ 40 lakh would now fetch ₹ 65 lakh. The company uses the cost model.', point: '**Land: cost concept.** The land stays at ₹ 40 lakh, a price that can be checked. The rise of ₹ 25 lakh has not been realised. A revaluation would need a change of policy for the whole class of assets.', guide: 'the land stays at cost, and the rise is not a realised gain' },
  { says: 'Two hundred staplers were bought for the offices. They will last five years.', point: '**Staplers: materiality.** By strict matching their cost would be spread over five years. The amount cannot influence any reader, so it is charged at once.', guide: 'the staplers are charged at once, by materiality' },
  { says: 'The company has signed a contract to buy a machine next year. Nothing has been delivered or paid.', point: '**Contract: full disclosure.** There is no asset and no debt yet, as neither side has performed. A material commitment of this kind is disclosed in the notes.', guide: 'the open contract is not entered but disclosed in the notes' },
];

export const SOURCES: Point[] = [
  { says: 'which form the Balance Sheet must have', point: '**Form of the Balance Sheet: legal framework.** Schedule III to the Companies Act, 2013 gives the form. The company cannot choose a layout of its own.', guide: 'form of the Balance Sheet: the Companies Act, a part of the legal framework' },
  { says: 'how to measure its stock', point: '**Measuring stock: institutional framework.** An accounting standard deals with it. Standards are developed by the professional body and get legal force for companies through Rules under the Act.', guide: 'measuring stock: an accounting standard, a part of the institutional framework' },
  { says: 'what else it must report because its shares are listed', point: '**Duties of a listed company: regulatory framework.** SEBI regulates the capital market. Its requirements come on top of the Act.', guide: 'duties from the listing: SEBI, a part of the regulatory framework' },
  { says: 'how to treat a transaction on which there is no standard', point: '**A gap in the rules: conceptual framework.** Its aims and definitions, together with standards on similar matters, lead to a policy that gives useful information.', guide: 'a gap in the rules: the aims and definitions of the conceptual framework' },
];

export const REPLIES: { says: string; points: { point: string; guide: string }[] }[] = [
  {
    says: 'This was a splendid year. Let us value the stock at half its cost, so that something is left for a bad year. That is prudence.',
    points: [
      { point: '**Prudence is not a free hand.** It asks for care where facts are uncertain. Here the stock can be sold above cost, so there is no loss to expect. AS 2 puts it at cost.', guide: 'prudence deals with uncertain facts, and here no loss is expected' },
      { point: '**A hidden reserve misleads.** The profit of this year is too low, and that of the next is too high, because cheap stock enters its costs. Readers would not see the bad year when it comes.', guide: 'the hidden reserve lowers this profit and raises the next, and misleads the readers' },
    ],
  },
  {
    says: 'Consistency only gets in the way. We should be free to change our method of valuing stock each year, as it suits the result.',
    points: [
      { point: '**Without consistency, years cannot be compared.** A higher profit might come from better trade or only from the new method. The reader could not tell which.', guide: 'the years could no longer be compared, as trade and method would be mixed' },
      { point: '**A change needs a reason and a note.** Consistency does not forbid a change. A law, a standard or a better presentation can justify it, and a material effect has to be disclosed. A wish for a certain result is no reason.', guide: 'a change is possible for a proper reason, and its material effect is disclosed' },
    ],
  },
];

function build(rng: Rng): DeskSheet {
  const cases = rng.shuffle(CASES).slice(0, 3);
  const sources = rng.shuffle(SOURCES).slice(0, 2);
  const reply = rng.pick(REPLIES);
  return {
    prompt: {
      text: [
        'A company whose shares are listed on an SME exchange prepares its accounts for the year to 31 March 2026. It is not required to follow Ind AS. It follows the Companies Act and the Accounting Standards.',
        `(a) State how each of these facts is treated, and name the principle behind it. (3 marks)\n${cases.map((c, i) => `${i + 1}. ${c.says}`).join('\n')}`,
        `(b) The company asks where to find the rule on two questions: ${sources[0]?.says}, and ${sources[1]?.says}. Name the framework of accounting that answers each question, and explain it. (2 marks)`,
        `(c) A director says: “${reply.says}” Reply in two points. (2 marks)`,
      ].join('\n\n'),
    },
    conventions: ['Give each point two or three sentences.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Treatment and principle**', ...cases.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      { text: ['**(b) Where the rule is found**', ...sources.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      { text: ['**(c) Reply to the director**', ...reply.points.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
    ],
    guide: [...cases.map((c) => step(1, `Part (a): ${c.guide}`)), ...sources.map((c) => step(1, `Part (b): ${c.guide}`)), ...reply.points.map((c) => step(1, `Part (c): ${c.guide}`))],
    watch: ['In part (a) say what is done as well as the name of the principle. A name alone answers half of the question.', 'In part (b) link each question to one framework. A list of all four does not answer it.', 'In part (c) answer what the director said, and do not only define the convention.'],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const raised = REPLIES.filter((o) => s.prompt.text.includes(o.says));
  const asked = CASES.filter((c) => s.prompt.text.includes(c.says));
  const found = SOURCES.filter((c) => s.prompt.text.includes(c.says));
  const said = (x: { point: string }) => points.some((p) => p.endsWith(x.point));
  return s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && raised.length === 1 && asked.length === 3 && found.length === 2 && [...asked, ...found, ...(raised[0]?.points ?? [])].every(said);
}

export const theoryUnit = unitsFor('A29')(2, 'Principles, sources and a reply to a director', 'Treatment of three facts, where to find two rules, and a reply', { build, verify });
