/** U11.d1: four cases on branch audit, joint audit and the audit committee, with one question of theory. */
import { point, type Part } from './U01.kit';
import { caseUnit, kase, type Case } from './U08.kit';

const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('A branch in Oman is audited by a local accountant who is qualified under the law of Oman and is no member of ICAI.', 'in order', 'A branch abroad may be audited by a person who is qualified under the law of that country.', 'law of that country'),
    kase('A branch in Lucknow is audited by a retired tax officer without any other qualification.', 'not allowed', 'In India a branch auditor has to be qualified as a company auditor under the Act.', 'qualified under the Act'),
    kase('The auditor of the company audits all nine branches as well. A member says that each branch needs an auditor of its own.', 'member is wrong', 'The accounts of a branch may be audited by the company’s auditor.', 'company’s auditor may do it'),
    kase('A chartered accountant who owes the company ₹ 9 lakh is to audit its branch in Salem.', 'not allowed', 'A debt above ₹ 5 lakh disqualifies an auditor, and a branch auditor needs the same qualification.', 'debt above ₹ 5 lakh'),
  ],
  [
    kase('A branch auditor sends the report to the members of the company by post.', 'not correct', 'The branch auditor sends the report to the company’s auditor, who deals with it in the report on the company.', 'report goes to the company’s auditor'),
    kase('The company’s auditor has read a branch report with a grave remark, and does not say a word on it to anybody.', 'not correct', 'The auditor’s report has to say how the reports of branch auditors were dealt with.', 'own report says how it was dealt with'),
    kase('A branch manager refuses to show the vouchers to the branch auditor, “who is not the real auditor”.', 'not allowed', 'For the branch, the branch auditor has the rights of section 143(1) to (4).', 'same rights for the branch'),
    kase('A branch auditor keeps silent about a fraud of ₹ 2 crore by the branch manager, “as only the main auditor reports frauds”.', 'not correct', 'The duty to report a fraud covers the branch auditor as far as the branch is concerned.', 'fraud duty covers the branch auditor'),
  ],
  [
    kase('One of three joint auditors disagrees with the other two on the value of stock. The two tell the third to sign their report.', 'not allowed', 'A joint auditor is not bound by the majority and gives a separate report.', 'no majority rule, separate report'),
    kase('Two joint auditors divided the work by word of mouth and told nobody.', 'not correct', 'SA 299 (Revised) asks for a paper that all of them sign and that is sent to those in charge of the company.', 'signed paper, communicated'),
    kase('Joint auditor A never tested the work of joint auditor B, which was properly divided. A member calls that careless.', 'member is wrong', 'A joint auditor may assume that the others have followed the standards, and need not review their work.', 'no review of the other’s work'),
    kase('Joint auditor A finds a paper that shows an error in the part of B, and mentions it to B only after the report was signed.', 'not correct', 'Relevant matters are communicated in writing before the audit is completed.', 'in writing before completion'),
  ],
  [
    kase('An unlisted public company with a turnover of ₹ 130 crore has no audit committee, “as its capital is only ₹ 2 crore”.', 'not allowed', 'One limit is enough, and a turnover of ₹ 100 crore or more is one of them.', 'turnover limit reached'),
    kase('An audit committee has six members, and three of them are independent directors.', 'not allowed', 'Independent directors have to form the majority, so four of six are needed.', 'majority is four of six'),
    kase('The auditor asks to be heard when the audit committee discusses the audit report. The chairperson refuses.', 'not allowed', 'Section 177(7) gives the auditor a right to be heard, though no vote.', 'right to be heard'),
    kase('The board rejects a recommendation of its audit committee and does not tell the members.', 'not allowed', 'The board’s report discloses such a case together with the reasons.', 'disclosed with reasons'),
  ],
];

const THEORY: readonly Part[] = [
  {
    ask: 'State three advantages of a joint audit for a large company.',
    title: 'Advantages of a joint audit',
    points: [
      point('Time', 'several firms share the work, so a large audit is finished in time.', 'shared work, finished in time'),
      point('Knowledge', 'each firm brings its own experience of a trade or a place.', 'more knowledge and experience'),
      point('Quality', 'the firms discuss difficult questions with each other, so that fewer errors remain.', 'discussion improves the quality'),
    ],
  },
  {
    ask: 'State three tasks of an audit committee under section 177(4) that concern the audit or the accounts.',
    title: 'Tasks of the audit committee',
    points: [
      point('Choice of the auditor', 'it recommends the auditor, the remuneration and the terms.', 'recommends the auditor and the terms'),
      point('Watch over the audit', 'it reviews the auditor’s independence and performance, and whether the audit works.', 'independence and performance'),
      point('Accounts', 'it examines the financial statements and the auditor’s report on them.', 'financial statements and audit report'),
    ],
  },
  {
    ask: 'Distinguish a branch auditor from a joint auditor in three points.',
    title: 'Branch auditor and joint auditor',
    points: [
      point('Extent', 'a branch auditor looks at one branch, and joint auditors are together responsible for the audit of the whole company.', 'one branch, or the whole company'),
      point('Report', 'a branch auditor reports to the company’s auditor, and joint auditors report to the members.', 'to the company’s auditor, or to the members'),
      point('Responsibility', 'a branch auditor answers for the branch, and joint auditors answer together for all that was not divided.', 'for the branch, or together for undivided work'),
    ],
  },
];

export const officeUnit = caseUnit('U11', 1, 'Cases: branch, joint audit, committee', 'Four short cases to decide with the rule, and one question of theory', {
  story: (company) => `The following cases come from the audits of ${company} and of other companies.`,
  ask: 'Decide each case, and give the rule.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['Ask first **to whom the report goes**: branch auditor to company’s auditor, joint auditors to the members.', 'A majority is **more than half**. Three of six are not enough.', 'The audit committee recommends. The members appoint.'],
});
