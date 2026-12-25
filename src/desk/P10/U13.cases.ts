/** U13.d1: four cases on the secretarial audit, with one question of theory. */
import { point, type Part } from './U01.kit';
import { caseUnit, kase, type Case } from './U08.kit';

const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('A private company with a turnover of ₹ 700 crore and no loans has no secretarial audit.', 'in order', 'The limits for capital and turnover hold for public companies only, and there are no bank loans.', 'turnover limit is for public companies'),
    kase('A private company owes ₹ 160 crore to banks and has no secretarial audit, “as we are private”.', 'not allowed', 'The limit of ₹ 100 crore for loans from banks and public financial institutions holds for every company.', 'bank loans of ₹ 100 crore or more'),
    kase('A listed company with a paid-up capital of ₹ 6 crore says that it is too small for a secretarial audit.', 'company is wrong', 'Every listed company needs a secretarial audit, whatever its size.', 'every listed company'),
    kase('An unlisted public company with a turnover of ₹ 250 crore waits “until we are above ₹ 250 crore”.', 'company is wrong', 'The duty begins at a turnover of ₹ 250 crore or more, so the limit is reached.', 'limit is reached at ₹ 250 crore'),
  ],
  [
    kase('A company appoints its own employed company secretary as secretarial auditor.', 'not allowed', 'Section 204 asks for a company secretary in practice, and an employee is none.', 'in practice, not employed'),
    kase('A listed company appoints a company secretary in practice who has no certificate of peer review.', 'not allowed', 'For listed companies the SEBI regulations ask for a peer-reviewed company secretary.', 'peer review is missing'),
    kase('A listed company appoints a peer-reviewed company secretary in practice, who also gives it investment advice.', 'not allowed', 'Investment advice is one of the services that SEBI excludes for a secretarial auditor.', 'excluded service'),
    kase('An unlisted public company with a capital of ₹ 90 crore, not tied to any listed company, appoints a company secretary in practice without a peer review.', 'in order', 'Section 204 asks for a company secretary in practice. The peer review is a condition of the SEBI regulations.', 'Act does not ask for a peer review'),
  ],
  [
    kase('An unlisted company appoints its secretarial auditor by a resolution at a board meeting, without asking the members.', 'in order', 'The rules ask for a resolution at a meeting of the board. The approval of the members is a rule for listed companies.', 'board appoints in an unlisted company'),
    kase('In 2026 the board of a listed company appoints a secretarial auditor for five years and never asks the members.', 'not allowed', 'Since 1 April 2025 the members of a listed company approve the appointment at the annual general meeting.', 'members approve in a listed company'),
    kase('In 2026 the members of a listed company appoint an individual as secretarial auditor for ten years at once.', 'not allowed', 'An individual can serve one term of five years. Only a firm has two terms.', 'individual: one term of five years'),
    kase('The secretarial auditor of a listed company died in May. The board filled the vacancy in July.', 'in order', 'The board has three months to fill a casual vacancy under the SEBI regulations.', 'three months for the vacancy'),
  ],
  [
    kase('The secretarial audit report has three remarks. The board’s report explains one of them.', 'not allowed', 'Section 204(3) asks the board to explain every qualification, observation or other remark in full.', 'each remark is explained'),
    kase('The company refuses its minute books to the secretarial auditor.', 'not allowed', 'Section 204(2) obliges the company to give all assistance for the audit of its records.', 'duty to assist'),
    kase('The secretarial auditor learns of a fraud of ₹ 5 crore by the purchase head and mentions it to nobody, “as this is no audit of accounts”.', 'not allowed', 'Section 143(14) extends the duty to report frauds to the company secretary who makes the secretarial audit.', 'fraud duty covers the secretarial auditor'),
    kase('A listed company gave its compliance report for the year ended 31 March 2026 to the stock exchanges on 20 June 2026.', 'not in time', 'The report was due within 60 days of the year end, by 30 May 2026.', 'due by 30 May 2026'),
  ],
];

const THEORY: readonly Part[] = [
  {
    ask: 'Name three groups of laws or rules on which the secretarial auditor reports in Form MR-3.',
    title: 'Laws in the report',
    points: [
      point('Company law', 'the Companies Act, 2013 with its rules, and the secretarial standards.', 'Companies Act and secretarial standards'),
      point('Securities', 'the laws on securities contracts and depositories, and the regulations of SEBI.', 'securities laws and SEBI regulations'),
      point('Others', 'the law on foreign exchange, and laws that apply specifically to the company.', 'foreign exchange and special laws'),
    ],
  },
  {
    ask: 'Distinguish the secretarial audit report from the secretarial compliance report of a listed company in three points.',
    title: 'Two reports',
    points: [
      point('Extent', 'the audit report covers all laws that apply, and the compliance report covers the rules of SEBI.', 'all laws, or SEBI rules'),
      point('Reader', 'the audit report is annexed for the members, and the compliance report goes to the stock exchanges.', 'members, or stock exchanges'),
      point('Who needs it', 'the audit report is needed by listed and some unlisted companies, and the compliance report by listed companies.', 'also unlisted, or listed only'),
    ],
  },
  {
    ask: 'What does Form MR-3 say on the board of directors? State three matters.',
    title: 'The board in the report',
    points: [
      point('Composition', 'whether the board is duly made up, and whether changes followed the Act.', 'composition and changes'),
      point('Notice', 'whether notice, agenda and notes were sent in good time.', 'notice and agenda in time'),
      point('Decisions', 'whether the majority decides, and whether views of those who disagree are recorded.', 'majority and dissent'),
    ],
  },
];

export const officeUnit = caseUnit('U13', 1, 'Cases: secretarial audit', 'Four short cases on company, person, appointment and report, and one question of theory', {
  story: (company) => `A company secretary in practice, who advises ${company} and other companies, meets the following cases.`,
  ask: 'Decide each case, and give the rule.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['Ask first: **listed or not?** For listed companies the SEBI regulations come on top of the Act.', 'The limits for capital and turnover are for public companies, and the limit for bank loans is for **every** company.', 'A remark in the report is explained by the board, and never removed by it.'],
});
