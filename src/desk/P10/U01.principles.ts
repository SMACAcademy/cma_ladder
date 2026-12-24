/** U01.d3: theory. Principles that govern an audit, main and further aims, and a short note on the use of an audit or on a limited review. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const PRINCIPLES: readonly Point[] = [
  point('Integrity, objectivity and independence', 'the auditor is honest and fair, and has no interest that could sway the opinion. Shares in the client, for instance, are ruled out.'),
  point('Confidentiality', 'what is learnt about the client is not passed on without its consent or a legal duty.'),
  point('Skill and care', 'the work is done by trained people with due care, who keep up with changes in the law and the standards.'),
  point('Work done by others', 'the auditor may use the work of assistants, other auditors and experts, but goes on answering for the opinion.'),
  point('Documentation', 'important matters are written down, to show that the audit was done by the standards.'),
  point('Planning', 'the work is planned from a knowledge of the business, so that the risky areas get enough time.'),
  point('Audit evidence', 'enough suitable evidence is gathered, by tests of controls and by substantive procedures, before an opinion is formed.'),
  point('Conclusions and report', 'the results of the evidence are weighed, and a clear written opinion is given on the accounts.'),
];
const AIMS: readonly Point[] = [
  point('Main aim', 'an opinion on whether the accounts give a true and fair view, and a report of it to the owners.', 'the main aim: opinion and report'),
  point('Further aim', 'errors and frauds come to light, and people are kept from them by the knowledge that an audit will follow. The first duty to prevent them lies with the management.', 'the further aim: finding and discouraging errors and frauds'),
];
interface Note { ask: string; title: string; points: readonly Point[] }
const NOTES: readonly Note[] = [
  { ask: 'State two ways in which an audit is of use to the owners of a business who do not run it.', title: 'Use to the owners', points: [point('Trust', 'the owners get the view of an independent person on accounts that others have prepared.'), point('Discipline', 'the managers and the staff take more care, as they know that their work will be examined.')] },
  { ask: 'State two ways in which audited accounts are of use to people outside the business.', title: 'Use to outsiders', points: [point('Lenders and buyers', 'a bank or a buyer of the business can rely on the figures when it decides on a loan or a price.'), point('Tax and insurance', 'the figures are more readily accepted when taxes are assessed or a claim for a loss is settled.')] },
  { ask: 'Write a short note on a limited review, and say how it differs from an audit.', title: 'Limited review', points: [point('What it is', 'a check of unaudited results, such as those of a quarter, mainly by questions to the staff and by comparison of figures.', 'inquiry and analytical procedures on interim results'), point('Difference', 'fewer tests are made than in an audit, so the assurance is only moderate, and the report says that nothing has come to notice that makes the results wrong.', 'less evidence, less assurance, another form of report')] },
];

function build(rng: Rng): DeskSheet {
  const chosen = rng.shuffle(PRINCIPLES).slice(0, 3);
  const note = rng.pick(NOTES);
  return sheet({
    parts: [
      { ask: `Explain these three principles that govern an audit: ${chosen.map((p) => low(p.head)).join('; ')}.`, title: 'Three principles', points: chosen },
      { ask: 'Distinguish the main aim of an audit from its further aim.', title: 'Aims', points: AIMS },
      { ask: note.ask, title: note.title, points: note.points },
    ],
    watch: [
      'Say what the auditor **does** under each principle. Repeating its name earns nothing.',
      'The finding of fraud is never the main aim.',
      'A review is not a short audit with the same assurance.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const asked = /govern an audit: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split('; ') ?? [];
  const note = NOTES.find((n) => s.prompt.text.includes(n.ask));
  const said = s.answer.map((a) => a.text);
  return asked.length === 3 && note !== undefined && asked.every((h) => PRINCIPLES.some((p) => low(p.head) === h && (said[0] ?? '').includes(`**${p.head}**: ${p.text}`))) && note.points.every((p) => (said[2] ?? '').includes(p.text));
}

export const principlesUnit = theoryUnit('U01', 3, 'Theory: principles and aims of an audit', 'Three principles explained, the main and the further aim, and a short note', build, check);
