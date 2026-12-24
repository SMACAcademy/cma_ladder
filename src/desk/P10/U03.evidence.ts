/** U03.d3: theory. Ways of getting audit evidence: cases to be named with the weak point of each way, enough and suitable evidence, and a short note. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

/** Each way with cases, words by which the check finds them again, and the point at which the way is weak. */
const WAYS: readonly { name: string; cases: readonly string[]; mark: RegExp; weak: string }[] = [
  { name: 'Inspection', cases: ['The auditor reads the lease contract of a warehouse.', 'The auditor looks over a new press and notes its number.'], mark: /lease contract|new press/, weak: 'a paper may be forged, and a thing that is there may belong to somebody else.' },
  { name: 'Observation', cases: ['The auditor watches the staff while they count the stock.', 'The auditor stands at the gate and sees whether each lorry is weighed.'], mark: /while they count|stands at the gate/, weak: 'it shows one moment only, and people take more care when they are watched.' },
  { name: 'Inquiry', cases: ['The auditor asks the storekeeper how damaged goods are dealt with.', 'The auditor talks with the plant head about machines that stand idle.'], mark: /asks the storekeeper|talks with the plant head/, weak: 'an answer is only words, and needs support from other evidence.' },
  { name: 'External confirmation', cases: ['The bank states in a letter to the auditor what securities it holds for the client.', 'Customers write straight to the auditor what they owe on 31 March.'], mark: /what securities it holds|write straight to the auditor/, weak: 'some do not reply, and a debt that is admitted may still never be paid.' },
  { name: 'Recalculation', cases: ['The auditor adds up the stock sheets again.', 'The auditor works out the depreciation for the year again, at the rates of the client.'], mark: /adds up the stock sheets|works out the depreciation/, weak: 'the sums may be right although the figures that go into them are false.' },
  { name: 'Reperformance', cases: ['The auditor makes the bank reconciliation of March afresh.', 'The auditor matches order, receipt note and invoice, as the clerk of the client had to do.'], mark: /reconciliation of March afresh|matches order/, weak: 'it takes much time, so only a few items can be done.' },
  { name: 'Analytical procedures', cases: ['The auditor compares the wage bill with the number of workers and their average pay.', 'The auditor sets the freight of this year beside the tonnes that were sent out.'], mark: /compares the wage bill|sets the freight/, weak: 'a figure that looks sensible is not proved, and the data used for comparison must be reliable.' },
];
interface Note { ask: string; title: string; points: readonly Point[] }
const NOTES: readonly Note[] = [
  { ask: 'Audit evidence has to be sufficient and appropriate. Explain the two words.', title: 'Sufficient and appropriate', points: [point('Sufficient', 'it is about quantity. More is needed where the risk is higher, and less where the evidence is of good quality.', 'quantity, depending on risk and quality'), point('Appropriate', 'it is about quality. The evidence must be reliable and must bear on the point that is to be proved.', 'quality: reliable and to the point')] },
  { ask: 'Distinguish tests of controls from substantive procedures, with an example of each.', title: 'Two groups of tests', points: [point('Tests of controls', 'they show whether a control of the client worked all through the period. Example: 40 payments are examined for the second signature.', 'tests of controls, with an example'), point('Substantive procedures', 'they look for misstatements in the amounts themselves, by tests of details and analytical procedures. Example: customers are asked to confirm what they owe.', 'substantive procedures, with an example')] },
  { ask: 'Write a short note on the audit note book: what goes into it, and what it is good for.', title: 'Audit note book', points: [point('Contents', 'questions that came up, missing vouchers, explanations that were given, and points to be taken up later or next year.', 'contents, with examples'), point('Use', 'nothing is forgotten when the report is written, work can be handed to another person, and it is evidence of what was done.', 'its use to the auditor')] },
];

function build(rng: Rng): DeskSheet {
  const found = rng.shuffle(WAYS).slice(0, 4);
  const note = rng.pick(NOTES);
  return sheet({
    parts: [
      { ask: 'Name the way of getting audit evidence in each case, and state one weak point of it.', items: found.map((x) => rng.pick(x.cases)), title: 'Four ways', points: found.map((x) => point(x.name, x.weak, `${low(x.name)}, with a weak point`)) },
      { ask: note.ask, title: note.title, points: note.points },
      { ask: 'Why does the auditor use more than one of these ways for an important balance?', title: 'Several ways together', points: [point('Reason', 'each way proves something else. A count shows that stock is there, an invoice what it cost, and later sales whether it can be sold at that price.', 'each way answers another question, with an example')] },
    ],
    watch: [
      'Ask who does what: does the auditor look at a thing, or watch other people at work?',
      'Sums done again are a recalculation. A whole control done again is a reperformance.',
      'An answer in writing from an outsider is a confirmation. An answer from the staff is an inquiry.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const cases = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.+)$/gm)].map((m) => m[1] as string);
  const names = [...(s.answer[0]?.text ?? '').matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]);
  const note = NOTES.find((n) => s.prompt.text.includes(n.ask));
  return cases.length === 4 && note !== undefined && cases.every((c, i) => WAYS.filter((x) => x.mark.test(c)).map((x) => x.name).join() === names[i]) && note.points.every((p) => (s.answer[1]?.text ?? '').includes(p.text));
}

export const waysUnit = theoryUnit('U03', 3, 'Theory: ways of getting evidence', 'Four cases to be named, the weak point of each way, and a short note', build, check);
