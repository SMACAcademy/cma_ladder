/** U07.d1 and U07.d2: theory. Controls and computer tools with three checks to be named; and the audit trail, with a company whose edit log has gaps. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

const FIRMS = ['Pushkar Garments Ltd.', 'Alaka Metals Ltd.', 'Vaigai Yarns Ltd.', 'Mandovi Tiles Ltd.', 'Barak Plywood Ltd.'] as const;

// ---------------------------------------------------------------- d1

/** The situations at the screen, with words by which the check finds them again. */
const INPUT: readonly { check: string; why: string; cases: readonly string[]; mark: RegExp }[] = [
  { check: 'Range check', why: 'the amount lies outside a set limit', cases: ['A pay entry of 290 hours in a week is turned back.', 'The system refuses a discount of 65%, as the highest is 20%.'], mark: /290 hours|65%/ },
  { check: 'Compatibility check', why: 'two fields of the entry do not fit each other', cases: ['A date of delivery before the date of the order is not accepted.', 'The GST keyed in does not fit the value and rate of the bill, and a warning appears.'], mark: /before the date of the order|does not fit the value/ },
  { check: 'Validity check', why: 'the code is not on the list of allowed codes', cases: ['The branch code “QZ” is refused, as there is no such branch.', 'An item cannot be sold if its code is not in the item file.'], mark: /no such branch|item file/ },
  { check: 'Sequence check', why: 'a number is missing or comes up twice in a run of numbers', cases: ['Voucher 311 follows 309, and the system asks for 310.', 'Invoice 745 is keyed in a second time and is refused as a repeat.'], mark: /asks for 310|as a repeat/ },
  { check: 'Control total', why: 'a total made before keying differs from the total in the system', cases: ['Forty bills were added up by hand first. The system reaches another sum and holds them back.', 'The slip on a bundle says 52 vouchers. The system counts 51 and stops.'], mark: /by hand first|says 52 vouchers/ },
  { check: 'Check digit', why: 'the last figure does not fit the other figures of the number', cases: ['Two figures of an account number were exchanged. Its last figure, worked out from the others, shows the slip.', 'A customer number is refused, since its last figure does not agree with a sum made from the first six.'], mark: /worked out from the others|sum made from the first six/ },
];
const KINDS: readonly Point[] = [
  point('General controls', 'they protect all programs and data, whatever the task. Examples are passwords and rights, approval of changes to programs, and back-up.', 'general controls, with an example'),
  point('Application controls', 'they belong to one task, such as billing or pay, and cover input, processing, output and master files. An example is a limit on the amount keyed in.', 'application controls, with an example'),
];
const TOOLS: readonly Point[] = [
  point('Test data', 'made-up entries, some of them wrong on purpose, are put through the client’s program to see whether it treats them as it should.'),
  point('Audit software', 'a program of the auditor reads the client’s real data. It adds them up again, searches for repeats and gaps, and draws samples.'),
  point('Parallel simulation', 'the client’s real data are run again through a program of the auditor, and the two results are compared.'),
  point('Built-in audit module', 'a routine in the live system picks out certain transactions for the auditor as they happen.'),
];

function buildControls(rng: Rng): DeskSheet {
  const found = rng.shuffle(INPUT).slice(0, 3);
  return sheet({
    story: `${rng.pick(FIRMS)} keeps its books in a computer system.`,
    parts: [
      { ask: 'Distinguish general controls from application controls in such a system, with an example of each.', title: 'Two levels of control', points: KINDS },
      { ask: 'Name the check on input that is at work in each case, and give the reason.', items: found.map((x) => rng.pick(x.cases)), title: 'Checks on input', points: found.map((x) => point(x.check, `${x.why}.`, `${x.check.toLowerCase()}, with the reason`)) },
      { ask: 'Explain two computer-assisted audit techniques.', title: 'Two techniques', points: rng.shuffle(TOOLS).slice(0, 2), after: 'Any two of the known techniques earn the marks.' },
    ],
    watch: [
      'Application controls can be trusted only if the general controls are good.',
      'A check on input shows that an entry is possible. It does not show that the entry is true.',
      'Test data are made up. Audit software reads real data.',
    ],
  });
}
function checkControls(s: DeskSheet): boolean {
  const cases = [...s.prompt.text.matchAll(/^\((?:i|ii|iii)\) (.+)$/gm)].map((m) => m[1] as string);
  const names = [...(s.answer[1]?.text ?? '').matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]);
  return cases.length === 3 && cases.every((c, i) => INPUT.filter((x) => x.mark.test(c)).map((x) => x.check).join() === names[i]);
}

// ---------------------------------------------------------------- d2

interface Question { head: string; good: readonly string[]; bad: readonly (readonly [fact: string, finding: string])[] }
/** The second to fourth question of Rule 11(g). The first, whether the feature is there, is answered with yes in the story. */
const ASKED: readonly Question[] = [
  {
    head: 'Operated all year for all transactions',
    good: ['The log ran from 1 April to 31 March for all entries.', 'The log was never stopped in the year and covers all kinds of entries.'],
    bad: [['The log was switched on only on 1 July.', 'not in order. From April to June nothing was recorded.'], ['Journal entries are not covered by the log.', 'not in order. The log leaves out one kind of transaction.'], ['The log was stopped for two weeks in October to make the system faster.', 'not in order. For two weeks nothing was recorded.']],
  },
  {
    head: 'Not tampered with',
    good: ['Tests show no sign that anybody interfered with the log.', 'No user has the right to change the log, and tests confirm it.'],
    bad: [['A user with special rights took 40 lines out of the log in May.', 'not in order. Lines were taken out of the log.'], ['Dates in the log were altered after the year end.', 'not in order. The log itself was altered.']],
  },
  {
    head: 'Preserved as the law asks',
    good: ['The logs of earlier years are on file and can be read.', 'The logs of all years since the rule began have been kept.'],
    bad: [['The log of the year before was deleted to save space.', 'not in order. The log has to be kept as long as the books, which is eight financial years.'], ['The logs of earlier years were lost when the server was changed.', 'not in order. The logs have to be kept as long as the books, which is eight financial years.']],
  },
];
const GOOD: Record<string, string> = {
  'Operated all year for all transactions': 'in order. The log ran all year and covers all entries.',
  'Not tampered with': 'in order. There is no sign of interference.',
  'Preserved as the law asks': 'in order. The earlier logs are still there.',
};
const BENEFITS: readonly Point[] = [
  point('One benefit', 'every change can be traced to a user, so people work with more care.', 'a benefit, such as changes that can be traced to a user'),
  point('One benefit', 'late or odd changes, for example after the year end, can be found quickly.', 'a benefit, such as late changes that are found quickly'),
  point('One benefit', 'events can be put together again step by step after an error or an attack.', 'a benefit, such as events that can be put together again'),
];

function buildTrail(rng: Rng): DeskSheet {
  const wrong = rng.shuffle([0, 1, 2]).slice(0, rng.pick([1, 1, 2]));
  const facts = ASKED.map((q, i) => (wrong.includes(i) ? rng.pick(q.bad) : ([rng.pick(q.good), GOOD[q.head] as string] as const)));
  const year = rng.pick(['2024-25', '2025-26', '2026-27']);
  return sheet({
    story: `${rng.pick(FIRMS)} keeps its books in accounting software that has an edit log. The auditor finds for the year ${year}:\n- ${facts.map((f) => f[0]).join('\n- ')}\n\nTests of the entries by other means show that the accounts give a true and fair view.`,
    parts: [
      {
        ask: 'What must accounting software used by a company be able to do under the rule on the audit trail?',
        title: 'What the rule asks of the software',
        points: [
          point('Record', 'it records an audit trail of each and every transaction.', 'an audit trail of each transaction'),
          point('Log the changes', 'it makes an edit log of each change in the books, with the date of the change.', 'an edit log of each change, with its date'),
          point('No switch', 'the audit trail cannot be disabled.', 'the trail cannot be disabled'),
        ],
        after: 'The rule is the proviso to Rule 3(1) of the Companies (Accounts) Rules, 2014. It applies to financial years that begin on or after 1 April 2023.',
      },
      {
        ask: 'Which four points does the auditor cover in the report on the audit trail, and what is found on each of them here?',
        title: 'The four points of Rule 11(g)',
        points: [
          point('Feature present', 'in order. The software has an edit log.', 'the feature is there', 0.5),
          ...ASKED.map((q, i) => point(q.head, (facts[i] as readonly [string, string])[1], `${q.head.toLowerCase()}: ${wrong.includes(i) ? 'not in order' : 'in order'}`, 0.5)),
        ],
      },
      { ask: 'Can the opinion on the accounts still be clean?', title: 'The opinion', points: [point('Yes', 'the remark on the trail and the opinion on the accounts answer different questions. Other evidence shows that the accounts are true and fair.', 'yes, with the reason')] },
      { ask: 'State one benefit of an audit trail for a company.', title: 'Benefit', points: [rng.pick(BENEFITS)] },
    ],
    watch: [
      'The company has to use the right software. The auditor reports on it.',
      'A trail that ran for a part of the year has to be reported, even if the accounts are right.',
      'An audit trail shows changes. It does not prove that the entries are true.',
    ],
  });
}
/** Reads each finding again by its own words and compares it with the answer. */
export const trailFaults = (story: string): [operated: boolean, tampered: boolean, kept: boolean] => [
  /only on 1 July|not covered by the log|stopped for two weeks/.test(story),
  /took 40 lines|were altered/.test(story),
  /was deleted|were lost/.test(story),
];
function checkTrail(s: DeskSheet): boolean {
  const faults = trailFaults(s.prompt.text);
  const lines = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return lines.length === 4 && faults.some(Boolean) && faults.every((f, i) => (lines[i + 1] as string).includes(': not in order.') === f);
}

export const systemUnit = theoryUnit('U07', 1, 'Theory: controls and tools in a computer system', 'General and application controls, three checks to be named, and two techniques', buildControls, checkControls);
export const trailUnit = theoryUnit('U07', 2, 'Theory: the audit trail and the report on it', 'What the software must do, the four points of the report, and a company with gaps in its log', buildTrail, checkTrail);
