/** C13.d2: theory. Four doubtful items placed under the standards with reasons, and a short note. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr, pickFirm, step, unitsFor } from './kit';

interface Doubt {
  text: (amount: string) => string;
  name: string;
  answer: string;
  guide: string;
}

const DOUBTS: Doubt[] = [
  { name: 'Retirement scheme', text: (a) => `${a} paid to workers who left under a voluntary retirement scheme. Wages will be lower for the next five years.`, answer: 'It is a separation cost under CAS 7. It is spread over the five years that benefit, and the part of the year is an indirect cost.', guide: 'Retirement scheme: spread over the years that benefit (CAS 7)' },
  { name: 'Wages of an earlier year', text: (a) => `${a} paid to workers under a court order, for wages of 2021-22.`, answer: 'It is pay for a past period. CAS 7 leaves it out of the employee cost of this year, so that the cost of present output is not raised by an old dispute.', guide: 'Wages of an earlier year: not employee cost of this year (CAS 7)' },
  { name: 'Exchange difference', text: (a) => `${a} lost because the dollar rose between the purchase of imported steel and the payment for it.`, answer: 'CAS 6 values an import at the exchange rate of the day it was bought. The later rise is a matter of finance and is not added to the material.', guide: 'Exchange difference: rate of the day of purchase is used, later change left out (CAS 6)' },
  { name: 'Subsidy', text: (a) => `${a} received from the government towards the cost of a raw material.`, answer: 'A subsidy is deducted from the cost to which it relates. Here it lowers the cost of that material (CAS 6), and the deduction is disclosed.', guide: 'Subsidy: deducted from the material it relates to, and disclosed (CAS 6)' },
  { name: 'Secondary packing', text: (a) => `${a} spent on wooden cases that are used only to send finished goods to depots.`, answer: 'The cases do not hold or preserve the product for its user. They are secondary packing, and CAS 9 makes them a distribution overhead.', guide: 'Wooden cases: secondary packing, a distribution overhead (CAS 9)' },
  { name: 'Major overhaul', text: (a) => `${a} spent on a major overhaul of a furnace, which is done once in four years.`, answer: 'It restores the furnace for four years. CAS 12 spreads the cost of a major overhaul on a rational basis, and does not charge one year with all of it.', guide: 'Overhaul: spread over the period it serves (CAS 12)' },
  { name: 'Stand-by generator', text: (a) => `${a} spent on the crew and upkeep of a generator that is kept ready for power failures. It hardly ran this year.`, answer: 'It is the committed cost of a stand-by utility. CAS 8 includes it in the cost of power, because the shops have the benefit of a sure supply.', guide: 'Stand-by generator: included in the cost of power (CAS 8)' },
  { name: 'Directors’ fees', text: (a) => `${a} paid as fees to directors who take no part in the daily work.`, answer: 'Non-executive directors are not employees. CAS 7 sends their fees to administrative overheads, which are dealt with by CAS 11.', guide: 'Fees of non-executive directors: administrative overheads (CAS 7 and 11)' },
];

const NOTES = [
  {
    ask: '(b) Explain installed, practical and normal capacity, and state what each is used for. (3 marks)',
    title: '(b) Three measures of capacity',
    points: [
      '**Installed capacity** is the most a plant can make, by its specification or an expert’s study. It is the base on which actual utilisation is stated as a percentage.',
      '**Practical capacity** is installed capacity less stoppages inside the plant that cannot be avoided, such as holidays, planned servicing and set-up time. It shows what can really be planned. A lack of orders is not deducted.',
      '**Normal capacity** is the average reached in several ordinary periods, without years disturbed by abnormal events. Fixed production overheads are absorbed on it, so the cost of a unit does not rise in a slack year.',
    ],
    guide: ['installed capacity, and its use as the base for utilisation', 'practical capacity, with unavoidable internal stoppages taken off', 'normal capacity as an average of ordinary periods, and its use for fixed overheads'],
  },
  {
    ask: '(b) State three matters that a cost statement has to disclose under the standards, and why a reader needs each. (3 marks)',
    title: '(b) Three matters to disclose',
    points: [
      '**What was left out**: abnormal costs, fines and penalties. The reader can then reconcile the statement with the books and see how large these events were.',
      '**The basis of assignment**, and any change of method with its effect. Without it, a change of method could be mistaken for a change of efficiency.',
      '**Dealings with related parties, and subsidies or recoveries deducted.** Prices between related parties may not be market prices, and a subsidy may end, so the reader must know how far the cost depends on them.',
    ],
    guide: ['abnormal costs and penalties left out, with the reason', 'the basis of assignment or a change of method, with the reason', 'related parties, subsidies or recoveries, with the reason'],
  },
  {
    ask: '(b) Give three reasons why Cost Accounting Standards are needed. (3 marks)',
    title: '(b) Why standards are needed',
    points: [
      '**Uniform methods.** Without common rules, two firms could treat interest or idle capacity in two ways, and their costs could not be compared.',
      '**Better decisions and control.** Consistent figures from year to year show whether a change in cost is real, which helps with prices, budgets and savings.',
      '**Trust of regulators and auditors.** Company law asks some companies for cost records and a cost audit. A standard gives the auditor and the government one yardstick.',
    ],
    guide: ['uniform methods that allow comparison', 'consistent figures for decisions and control', 'a common yardstick for regulators and cost audit'],
  },
];

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(DOUBTS).slice(0, 4);
  const note = rng.pick(NOTES);
  const amounts = four.map(() => inr(rng.step(40_000, 6_00_000, 10_000)));
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `The accountant of ${firm} is preparing a cost statement for the year ended 31 March 2026, and is not sure about four items:\n\n${four.map((d, i) => `${i + 1}. ${d.text(amounts[i] as string)}`).join('\n')}\n\n(a) State how the Cost Accounting Standards treat each item, with the reason. (4 marks)\n${note.ask}`,
    },
    conventions: ['Name the standard if you remember its number. The treatment and the reason matter more.', 'Two or three sentences for each point are enough.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Treatment of the four items**', ...four.map((d, i) => `${i + 1}. **${d.name}, ${amounts[i]}.** ${d.answer}`)].join('\n') },
      { text: [`**${note.title}**`, ...note.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...four.map((d) => step(1, `Part (a): ${d.guide}`)), ...note.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'State the treatment first, then the reason. “It is not correct” is not a treatment.',
      'Say where an item goes. “Left out” alone is not enough for an item that belongs under another head.',
      'Link each reason to the item in the question.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const lines = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const used = DOUBTS.filter((d) => s.answer[0]?.text.includes(d.answer));
  return s.checkpoints.length === 0 && lines.length === 7 && used.length === 4 && used.every((d) => s.guide.some((g) => g.text.endsWith(d.guide))) && NOTES.some((n) => s.prompt.text.endsWith(n.ask) && s.answer[1]?.text.includes(n.title)) && s.guide.length === 7;
}

export const theoryUnit = unitsFor('C13')(2, 'Theory: four doubtful items and a short note', 'Seven short points, each with a reason', { build, verify });
