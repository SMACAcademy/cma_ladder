/** U02.d1 and U02.d2: theory. How the standards are made and what binds the auditor; and the standards that apply to five events of one audit. */
import { byNo } from '@/generators/U/U02.standards';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, up, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

const STEPS: readonly Point[] = [
  point('Subject', 'the Auditing and Assurance Standards Board finds the areas in which a standard is needed, and a study group prepares a first draft.', 'the Board chooses the subject, and a study group makes the first draft'),
  point('Exposure draft', 'the Board sends out the proposed text, and members and others comment on it.', 'exposure draft and comments'),
  point('Issue', 'the Board settles the final draft in the light of the comments, and the Council of ICAI considers and issues the standard.', 'final draft by the Board, issue by the Council'),
];

interface Choice { key: string; ask: string; title: string; points: readonly Point[] }
const SECOND: readonly Choice[] = [
  {
    key: 'board', ask: 'State two tasks of the Auditing and Assurance Standards Board (AASB).', title: 'Tasks of the Board',
    points: [
      point('Drafting standards', 'the Board finds the subjects that need a standard, and drafts it with the help of a study group, close to the international one.', 'finding subjects and drafting standards'),
      point('Keeping them of use', 'the Board reviews older standards and prepares guidance notes and answers to questions on their use.', 'review of older standards, and guidance'),
    ],
  },
  {
    key: 'purpose', ask: 'Give two reasons why auditing standards are needed.', title: 'Why standards are needed',
    points: [
      point('Common minimum', 'readers cannot watch the auditor at work. A common minimum lets them trust reports of different auditors in the same way.'),
      point('Guide and protection', 'the auditor and the staff know what is expected, and the file can later show that the work was done with care.'),
    ],
  },
  {
    key: 'limits', ask: 'Distinguish an auditing standard from an accounting standard and from a Guidance Note.', title: 'Two distinctions',
    points: [
      point('Accounting standard', 'it tells the company how to prepare its accounts, while an auditing standard tells the auditor how to examine them.'),
      point('Guidance Note', 'it helps members in applying standards or in a special field, while an auditing standard sets requirements.'),
    ],
  },
  {
    key: 'quality', ask: 'Distinguish SQC 1 from SA 220, and give an example for each.', title: 'Quality in the firm and in one audit',
    points: [
      point('SQC 1', 'it asks for a system of quality in the whole firm, for all its services. Example: rules on training and on accepting clients.', 'SQC 1: the firm as a whole, with an example'),
      point('SA 220', 'it deals with the quality of one audit, for which the engagement partner answers. Example: the partner reviews the file before signing.', 'SA 220: one audit, with an example'),
    ],
  },
];

interface Remark { said: string; right: boolean; points: readonly [Point, Point] }
const REMARKS: readonly Remark[] = [
  {
    said: 'The government has notified no auditing standard on this subject, so I am free to work as I like', right: false,
    points: [
      point('Conclusion', 'the auditor is wrong. Section 143(9) of the Companies Act, 2013 orders every auditor of a company to comply with auditing standards.', 'the auditor is wrong: section 143(9) binds every company auditor'),
      point('Reason', 'under the proviso to section 143(10), the standards specified by ICAI count as the auditing standards until others are notified.', 'the standards of ICAI count until a notification'),
    ],
  },
  {
    said: 'My client is a small private company, so the auditing standards do not concern me', right: false,
    points: [
      point('Conclusion', 'the auditor is wrong. Section 143(9) of the Companies Act, 2013 speaks of every auditor and makes no exception for small companies.', 'the auditor is wrong: section 143(9) makes no exception for size'),
      point('Reason', 'size affects the amount of work, not the standards. A small client needs fewer tests and shorter papers under the same rules.', 'size changes the amount of work, not the standards'),
    ],
  },
  {
    said: 'One required step would have been useless in this case. I reached its aim by another test and wrote the reason in the file', right: true,
    points: [
      point('Conclusion', 'the auditor has acted correctly. In a rare case a required step may be replaced by another test that reaches the same aim.', 'the auditor is right: a departure is possible in a rare case'),
      point('Reason', 'SA 230 asks for a record of the reason and of how the other test met the aim, and this record was made.', 'the reason and the other test must be recorded'),
    ],
  },
  {
    said: 'The members of the company have released me from the auditing standards by a resolution', right: false,
    points: [
      point('Conclusion', 'the auditor is wrong. The duty to comply stands in section 143(9) of the Companies Act, 2013, and members cannot set the Act aside.', 'the auditor is wrong: members cannot waive section 143(9)'),
      point('Reason', 'the standards protect all readers of the report, such as lenders, and not the members alone.', 'the standards protect all who rely on the report'),
    ],
  },
];

function buildForce(rng: Rng): DeskSheet {
  const second = rng.pick(SECOND);
  const r = rng.pick(REMARKS);
  return sheet({
    parts: [
      { ask: 'Describe in three steps how a Standard on Auditing is made in India.', title: 'Making of a standard', points: STEPS, after: 'International standards, Indian law and business usage are taken into account.' },
      { ask: second.ask, title: second.title, points: second.points },
      { ask: `The auditor of a company says: “${r.said}.” Discuss.`, title: 'The auditor’s remark', points: r.points },
    ],
    watch: [
      'The Board drafts, the Council issues, and the government may prescribe. Keep the three apart.',
      'Name the section of the Act in part (c), and then apply it to the case.',
      'Comments come before a standard is issued, not after.',
    ],
  });
}
function checkForce(s: DeskSheet): boolean {
  const r = REMARKS.find((x) => s.prompt.text.includes(x.said));
  const second = SECOND.find((x) => s.prompt.text.includes(x.ask));
  // The one correct remark is the one in which a reason was written down.
  const right = /wrote the reason in the file/.test(s.prompt.text);
  const last = s.answer[2]?.text ?? '';
  return r !== undefined && second !== undefined && r.right === right && last.includes(right ? 'has acted correctly' : 'the auditor is wrong') && second.points.every((p) => (s.answer[1]?.text ?? '').includes(p.text));
}

// ---------------------------------------------------------------- d2

/** Things that happen in one audit: the standard, and what the auditor should do about it. */
interface Event { no: number; text: string; act: string }
const EVENTS: readonly Event[] = [
  { no: 210, text: 'No letter on the scope of the audit has yet been exchanged with the client.', act: 'agree the terms in writing before the work begins' },
  { no: 299, text: 'A second firm has been appointed to audit the company together with yours.', act: 'divide the work between the firms and write the division down' },
  { no: 265, text: 'The same clerk can add a supplier and release a payment to that supplier.', act: 'report this serious weakness of control in writing to the board and the management' },
  { no: 402, text: 'Wages are worked out by an outside payroll company.', act: 'understand the controls at the provider that affect the wages of the client' },
  { no: 501, text: 'Stock makes up 40% of the assets, and the count is fixed for 31 March.', act: 'attend the count, watch how it is done and make test counts' },
  { no: 505, text: 'You want the bank to state the balance and the securities held.', act: 'send the letter yourself and have the reply sent straight to you' },
  { no: 510, text: 'Last year’s accounts were audited by another firm.', act: 'get evidence that the opening balances are right and follow the same policies' },
  { no: 540, text: 'The allowance for doubtful debts was halved this year.', act: 'test the method, the data and the assumptions behind the new estimate' },
  { no: 550, text: 'All transport is bought from a firm owned by a director’s family.', act: 'examine the terms and the approval, and see that the tie is disclosed' },
  { no: 560, text: 'A warehouse burned down in May, before you signed the report.', act: 'consider whether the event calls for a change or a note in the accounts' },
  { no: 570, text: 'The bank will not renew a loan that is larger than all the cash of the company.', act: 'examine the plans of the management and judge whether the company can carry on' },
  { no: 610, text: 'The internal audit department has already tested the stores.', act: 'judge its objectivity, skill and method before using any of its work' },
  { no: 620, text: 'The value of a stock of rare gems has to be judged.', act: 'engage a valuer, and judge the skill, the independence and the findings of that expert' },
  { no: 720, text: 'The chairperson’s letter shows a profit that differs from the accounts.', act: 'ask the management to clear up the difference and to correct what is wrong' },
];
const CLIENTS = ['Godavari Tools Ltd.', 'Vindhya Cables Ltd.', 'Periyar Foods Ltd.', 'Satluj Garments Ltd.', 'Mahanadi Paints Ltd.'] as const;

interface Pair { ask: string; points: readonly Point[]; title: string }
const PAIRS: readonly Pair[] = [
  { ask: 'Distinguish the work asked for by SA 315 from that asked for by SA 330.', title: 'SA 315 and SA 330', points: [point('SA 315', 'the auditor gets to know the entity and its controls, and so finds and assesses the risks of material misstatement.', 'SA 315 finds and assesses the risks'), point('SA 330', 'the auditor answers these risks with suitable tests, for instance a larger sample or a surprise count.', 'SA 330 answers them with tests')] },
  { ask: 'Distinguish the use of materiality under SA 320 from that under SA 450.', title: 'SA 320 and SA 450', points: [point('SA 320', 'amounts that would matter to users are set while the audit is planned, and are changed if new facts call for it.', 'SA 320 sets the amounts in planning'), point('SA 450', 'the misstatements found are added up and judged against these amounts, and the management is asked to correct them.', 'SA 450 judges what was found')] },
  { ask: 'Distinguish the effect on the opinion of a matter under SA 705 from that of a matter under SA 706.', title: 'SA 705 and SA 706', points: [point('SA 705', 'the opinion is qualified, adverse or disclaimed, because of a material misstatement or missing evidence.', 'SA 705 modifies the opinion'), point('SA 706', 'the opinion stays clean. A paragraph only points to a matter that is properly shown, or that helps to understand the audit.', 'SA 706 leaves the opinion as it is')] },
];

function buildEvents(rng: Rng): DeskSheet {
  const client = rng.pick(CLIENTS);
  const events = rng.shuffle(EVENTS).slice(0, 5).sort((a, b) => a.no - b.no);
  const shown = rng.shuffle(events);
  const pair = rng.pick(PAIRS);
  return sheet({
    story: `You are the statutory auditor of ${client}`,
    parts: [
      {
        ask: 'Name the Standard on Auditing that guides you most directly in each case, and say in one sentence what you will do.',
        items: shown.map((e) => e.text),
        title: 'Standards and steps',
        points: shown.map((e) => point(`SA ${e.no}`, `${byNo(e.no).title} | ${up(e.act)}`, `SA ${e.no}, and to ${e.act}`)),
        table: { caption: 'The five cases, in the order of the question', head: ['Standard', 'Title', 'What to do'] },
      },
      { ask: pair.ask, title: pair.title, points: pair.points },
    ],
    conventions: ['Short titles of the standards are enough.', 'One sentence for each step is enough.'],
    watch: [
      'Half of each mark in part (a) is for the standard, the other half for the step.',
      'If you forget a number, write the subject. It is better than a wrong number.',
      'Say what **you** will do in this company. A general description of the standard is not enough.',
    ],
  });
}
function checkEvents(s: DeskSheet): boolean {
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const items = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv|v)\) (.+)$/gm)].map((m) => m[1]);
  return rows.length === 5 && items.length === 5 && items.every((t, i) => {
    const e = EVENTS.find((x) => x.text === t);
    return e !== undefined && rows[i]?.[0] === `SA ${e.no}` && rows[i]?.[1] === byNo(e.no).title && rows[i]?.[2] === up(e.act);
  });
}

export const forceUnit = theoryUnit('U02', 1, 'Theory: making and force of the standards', 'The steps to a standard, a distinction or purpose, and an auditor’s remark', buildForce, checkForce);
export const eventsUnit = theoryUnit('U02', 2, 'Theory: which standard guides you?', 'Five events in one audit, then two standards set side by side', buildEvents, checkEvents);
