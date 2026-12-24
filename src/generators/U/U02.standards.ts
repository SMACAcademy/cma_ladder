/**
 * U02 data: the Standards on Auditing in force in India in December 2026, each with its short title and, in our
 * own words, what it is about. Lesson, templates and tests read this one list.
 */
export interface Standard {
  no: number;
  title: string;
  /** Finishes the sentence “SA 230 deals with ...”. */
  about: string;
  /** What it asks of the auditor, in one line. */
  asks: string;
  part: 'plan' | 'evidence' | 'report';
}

const s = (part: Standard['part'], no: number, title: string, about: string, asks: string): Standard => ({ no, title, about, asks, part });

export const STANDARDS: readonly Standard[] = [
  s('plan', 200, 'Overall objectives of the independent auditor', 'the aims of an audit and the way it is conducted as a whole', 'Get reasonable assurance, form an opinion and report'),
  s('plan', 210, 'Agreeing the terms of audit engagements', 'agreeing with the client, in writing, on what the audit will be', 'Record the agreed terms in a letter before the work begins'),
  s('plan', 220, 'Quality control for an audit of financial statements', 'the quality of one audit, for which its engagement partner answers', 'Direct, supervise and review the work of the team on this audit'),
  s('plan', 230, 'Audit documentation', 'the record of the work done, the evidence and the conclusions', 'Keep papers that an experienced auditor new to the job can follow'),
  s('plan', 240, 'The auditor’s responsibilities relating to fraud', 'the risk that fraud has made the accounts materially wrong', 'Look for signs of fraud, and never leave out override by managers'),
  s('plan', 250, 'Consideration of laws and regulations', 'laws and regulations whose breach may affect the accounts', 'Find out about breaches of law that may affect the accounts'),
  s('plan', 260, 'Communication with those charged with governance', 'what the auditor tells the board or the audit committee', 'Tell the board about the plan, the findings and any difficulties'),
  s('plan', 265, 'Communicating deficiencies in internal control', 'telling the board and the management about weak controls', 'Report significant weaknesses of control in writing'),
  s('plan', 299, 'Joint audit of financial statements', 'the audit of one entity by two or more auditors together', 'Divide the work among the auditors and write the division down'),
  s('plan', 300, 'Planning an audit of financial statements', 'the overall strategy and the detailed plan of the audit', 'Set a strategy and a plan, and change them when facts change'),
  s('plan', 315, 'Identifying and assessing the risks of material misstatement', 'learning about the entity and its controls, so as to find the risks', 'Understand the entity, and so find where misstatements may arise'),
  s('plan', 320, 'Materiality in planning and performing an audit', 'the size of misstatement that would matter to users', 'Set amounts above which misstatements would matter'),
  s('plan', 330, 'The auditor’s responses to assessed risks', 'the tests chosen in answer to the risks that were found', 'Choose tests that answer the risks already assessed'),
  s('plan', 402, 'Entities using a service organisation', 'a client that has some of its work, such as payroll, done by an outside provider', 'Understand the controls at the provider that affect the client'),
  s('plan', 450, 'Evaluation of misstatements identified during the audit', 'the effect of the misstatements that were found, singly and together', 'Add up the misstatements found and ask for their correction'),

  s('evidence', 500, 'Audit evidence', 'what counts as enough and suitable evidence, and how to get it', 'Get enough evidence that is relevant and reliable'),
  s('evidence', 501, 'Audit evidence for selected items', 'inventory, lawsuits and claims, and segment information', 'Attend the count of inventory, if inventory is material'),
  s('evidence', 505, 'External confirmations', 'replies that reach the auditor straight from outsiders, such as banks', 'Keep control over the letters sent out and the replies'),
  s('evidence', 510, 'Initial audit engagements: opening balances', 'the balances brought forward when an audit is taken on for the first time', 'Test the opening balances when the audit is new'),
  s('evidence', 520, 'Analytical procedures', 'judging figures by relationships that one may expect between them', 'Compare figures with what could be expected, and follow up gaps'),
  s('evidence', 530, 'Audit sampling', 'testing less than all the items, so as to judge all of them', 'Design a sample from which the whole can be judged'),
  s('evidence', 540, 'Auditing accounting estimates', 'figures that rest on judgement, such as fair values and allowances', 'Test how the management made its estimates'),
  s('evidence', 550, 'Related parties', 'dealings with persons and companies closely tied to the entity', 'Find dealings with those tied to the entity'),
  s('evidence', 560, 'Subsequent events', 'events after the date of the accounts', 'Look for events up to the date of the report'),
  s('evidence', 570, 'Going concern', 'whether the entity can carry on its business', 'Judge if the entity can carry on, and report grave doubt'),
  s('evidence', 580, 'Written representations', 'statements that the management gives to the auditor in writing', 'Get written confirmation from management, as support only'),

  s('report', 600, 'Using the work of another auditor', 'relying on the auditor of a branch, a division or a subsidiary', 'Judge how far another auditor’s work on a component will serve'),
  s('report', 610, 'Using the work of internal auditors', 'relying on work done by the internal audit function of the client', 'Judge the objectivity and skill of the client’s own audit staff'),
  s('report', 620, 'Using the work of an auditor’s expert', 'help from a specialist in another field, such as an engineer or a valuer', 'Judge the skill of a specialist from another field'),
  s('report', 700, 'Forming an opinion and reporting on financial statements', 'forming the opinion and the shape of the report', 'Form the opinion and write the report in its set form'),
  s('report', 701, 'Communicating key audit matters', 'the matters that needed most attention in the audit of the year', 'Describe the matters that mattered most in the audit'),
  s('report', 705, 'Modifications to the opinion', 'an opinion that is qualified, adverse or disclaimed', 'Change the opinion when the accounts or the evidence fall short'),
  s('report', 706, 'Emphasis of matter and other matter paragraphs', 'pointing to something that readers should notice, while the opinion stays clean', 'Draw attention to a point without changing the opinion'),
  s('report', 710, 'Comparative information', 'figures of the earlier year shown beside those of this year', 'See that last year’s figures beside this year’s are right'),
  s('report', 720, 'Responsibilities relating to other information', 'the rest of the annual report, outside the audited accounts', 'Read the rest of the annual report for contradictions'),
  s('report', 800, 'Accounts under special purpose frameworks', 'accounts drawn up under rules for a special purpose, such as a contract', 'Warn readers that the accounts serve a special purpose'),
  s('report', 805, 'Single financial statements and specific elements', 'the audit of one statement or one item, such as debtors alone', 'Report on one statement or one item only'),
  s('report', 810, 'Reports on summary financial statements', 'a short form of accounts taken from audited ones', 'Report whether a summary agrees with the audited accounts'),
];

export const byNo = (no: number): Standard => {
  const x = STANDARDS.find((v) => v.no === no);
  if (!x) throw new Error(`no SA ${no}`);
  return x;
};
/** 'SA 505, External confirmations' */
export const named = (no: number) => `SA ${no}, ${byNo(no).title}`;
