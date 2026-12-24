/** U07.d3: theory. The parts of an automated environment, four ways to test a control in it, and what the computer brings to the client and the auditor. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const PARTS: readonly Point[] = [
  point('Application software', 'it does a task of the business, such as billing, pay or accounting.'),
  point('Databases', 'they hold the data in an ordered form.'),
  point('Operating systems', 'they run the machines and the programs on them.'),
  point('Networks', 'they join the computers, with switches, routers and firewalls.'),
  point('Hardware and storage', 'servers, disks and tapes on which programs run and data lie.'),
  point('Physical surroundings', 'the room with its locks, cooling and protection from fire.'),
];
/** Each way with cases, words by which the check finds them again, and how strong it is. */
const WAYS: readonly { name: string; cases: readonly string[]; mark: RegExp; note: string }[] = [
  { name: 'Inquiry', cases: ['The auditor asks the IT head who can create a new user.', 'A clerk is asked what happens when the system refuses a bill.'], mark: /asks the IT head|is asked what happens/, note: 'it is quick, but never enough by itself.' },
  { name: 'Observation', cases: ['The auditor sits beside a clerk and follows how a receipt is entered.', 'The auditor sees whether the door of the server room is held open for others.'], mark: /sits beside a clerk|held open/, note: 'it shows one moment, and people take care when they are watched.' },
  { name: 'Inspection', cases: ['The auditor reads a print of the limits that are set for payments.', 'The auditor looks through the signed approvals for ten changes of programs.'], mark: /print of the limits|signed approvals/, note: 'it shows what is set or signed, though not yet that it works.' },
  { name: 'Reperformance', cases: ['The auditor makes the list of late debtors again from the same data and compares it with that of the client.', 'The auditor makes the bank reconciliation of June again, without help.'], mark: /late debtors again|reconciliation of June again/, note: 'it is the strongest of the four ways, but takes the most time.' },
];
interface Note { ask: string; title: string; points: readonly Point[] }
const NOTES: readonly Note[] = [
  { ask: 'State two advantages of an automated environment for a business.', title: 'Advantages', points: [point('Speed and volume', 'many transactions are handled quickly, and the sums are right.'), point('Built-in control', 'limits and rights work in the same way each time, and the parts of the business share the same data.')] },
  { ask: 'State two new risks that come with books kept by computer.', title: 'Risks', points: [point('Error in a program', 'a wrong rule makes the same error in each entry of that kind.'), point('Unseen changes', 'a person with too many rights can change data or programs without a trace.')] },
  { ask: 'Name two tasks in which the computer helps the auditor.', title: 'Use to the auditor', points: [point('Tests on whole files', 'all entries can be searched for repeats, gaps and odd amounts, and samples can be drawn.'), point('Planning and papers', 'programmes, ratios, comparisons and working papers can be prepared and kept up to date.')] },
];

function build(rng: Rng): DeskSheet {
  const parts = rng.shuffle(PARTS).slice(0, 4);
  const found = rng.shuffle(WAYS).slice(0, 3);
  const note = rng.pick(NOTES);
  return sheet({
    parts: [
      { ask: 'Name four parts of an automated environment, with a few words on each.', title: 'Parts of the environment', points: parts.map((p) => ({ ...p, marks: 0.5 as const })), after: 'Any four of the known parts earn the marks.' },
      { ask: 'Name the way of testing a control in each case, and say how much it is worth as evidence.', items: found.map((x) => rng.pick(x.cases)), title: 'Tests of controls', points: found.map((x) => point(x.name, x.note, `${low(x.name)}, with its worth`)) },
      { ask: note.ask, title: note.title, points: note.points },
    ],
    watch: [
      'The aim of the audit stays the same. Only the way of working changes.',
      'An answer to a question has to be joined with one of the other three ways.',
      'Sitting beside the clerk is observation. Doing the work again is reperformance.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const cases = [...s.prompt.text.matchAll(/^\((?:i|ii|iii)\) (.+)$/gm)].map((m) => m[1] as string);
  const names = [...(s.answer[1]?.text ?? '').matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]);
  const note = NOTES.find((n) => s.prompt.text.includes(n.ask));
  return cases.length === 3 && note !== undefined && cases.every((c, i) => WAYS.filter((x) => x.mark.test(c)).map((x) => x.name).join() === names[i]) && note.points.every((p) => (s.answer[2]?.text ?? '').includes(p.text));
}

export const environmentUnit = theoryUnit('U07', 3, 'Theory: the automated environment', 'Four parts, three ways of testing a control, and a note on gains, risks or tools', build, check);
