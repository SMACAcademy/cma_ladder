/** U05.d3: theory. Risk-based internal audit against the older kind, and a note on its use, on SA 610 or on controls over financial reporting. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const ROWS: readonly (readonly [point: string, older: string, risk: string])[] = [
  ['Start of the plan', 'A fixed calendar: each area in its turn', 'A rating of the risks to the goals of the business'],
  ['Order of the areas', 'A risky area may have to wait for its turn', 'Risky areas come first and are visited more often'],
  ['What is looked for', 'Gaps in control and broken rules', 'Risks with too little control, and also areas with more control than they need'],
  ['Use of staff', 'Spread evenly over all areas', 'Put where loss is likely and large'],
  ['Talk with the managers', 'Often only at the end, when the findings are disputed', 'From the start, so that the steps to be taken are agreed sooner'],
  ['Assurance to the board', 'That controls are followed', 'That the large risks are known and kept within the limits that the board accepts'],
];
interface Note { ask: string; title: string; points: readonly Point[] }
const NOTES: readonly Note[] = [
  { ask: 'State two advantages that risk-based internal audit has for a company.', title: 'Advantages', points: [point('Time where it matters', 'staff and money go to the areas in which a loss would hurt most.'), point('Ready for change', 'the plan follows the risks, so it can be changed quickly when the business changes.')] },
  { ask: 'The statutory auditor wants to use the work of the internal auditors. Which matters are to be judged first, and who answers for the opinion?', title: 'Use of the work (SA 610)', points: [point('Matters to be judged', 'to whom the internal auditors report and how free they are, how skilled they are, and whether they plan, record and review their work with care.', 'objectivity, skill and a disciplined way of working'), point('Responsibility', 'the statutory auditor tests some of the work and answers alone for the opinion.', 'the statutory auditor alone')] },
  { ask: 'Distinguish internal financial controls from controls over financial reporting, with an example.', title: 'Two ranges of control', points: [point('Internal financial controls', 'the wider idea of section 134. It covers orderly and efficient business, safe assets and the prevention of fraud, as well as the records. Example: a rule against waste of power.', 'the wider idea, with an example'), point('Controls over financial reporting', 'the part that makes the accounts reliable. Example: the ledger of suppliers is compared with their statements.', 'the part on reliable accounts, with an example')] },
  { ask: 'A small thing goes wrong often, a large one hardly ever. Explain how the internal auditor rates the two risks.', title: 'Rating', points: [point('Two sides', 'a risk is rated by how likely the event is and by how much harm it would do.', 'chance and effect'), point('Result', 'a rare event that could stop the business may be rated above many small losses.', 'the rare but heavy risk may come first')] },
];
const MEANING: readonly Point[] = [
  point('Meaning', 'an internal audit that is tied to the way in which the business manages its risks. It tells the board whether these are managed well.', 'internal audit tied to risk management, for the assurance of the board'),
  point('Stages', 'planning from the rated risks, field work, a report with the findings in order of weight, and a follow-up.', 'planning, field work, report, follow-up'),
];

function build(rng: Rng): DeskSheet {
  const rows = rng.shuffle(ROWS).slice(0, 3);
  const note = rng.pick(NOTES);
  return sheet({
    parts: [
      { ask: 'What is risk-based internal audit? Name its stages in order.', title: 'Risk-based internal audit', points: MEANING },
      { ask: `Distinguish it from the older kind of internal audit on these three points: ${rows.map((r) => low(r[0])).join(', ')}.`, title: 'Old and new kind', points: rows.map((r) => point(r[0], `${r[1]} | ${r[2]}`)), table: { caption: 'Two kinds of internal audit', head: ['Point', 'Older kind', 'Risk-based'] } },
      { ask: note.ask, title: note.title, points: note.points },
    ],
    watch: [
      'The board decides how much risk to take. Internal audit looks at whether it is managed.',
      'Risk-based does not mean that no transactions are tested.',
      'The follow-up is a stage of its own. An audit does not end with the report.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const asked = /these three points: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split(', ') ?? [];
  const rows = s.answer[1]?.tables?.[0]?.rows ?? [];
  const note = NOTES.find((n) => s.prompt.text.includes(n.ask));
  return rows.length === 3 && rows.every((r, i) => low(r[0] as string) === asked[i] && ROWS.some((x) => x.join('|') === r.join('|'))) && note !== undefined && note.points.every((p) => (s.answer[2]?.text ?? '').includes(p.text));
}

export const riskAuditUnit = theoryUnit('U05', 3, 'Theory: risk-based internal audit', 'Meaning and stages, three differences from the older kind, and a short note', build, check);
