/** U10.d1: four cases on rights, duties and liabilities, with one question of theory. */
import { point, type Part } from './U01.kit';
import { caseUnit, kase, type Case } from './U08.kit';

const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('The board lets the auditor see the books only in the last month of the year.', 'not allowed', 'The auditor has access to books and vouchers at all times. No resolution can limit a right given by the Act.', 'access at all times'),
    kase('The vouchers are kept at a factory, and the manager there says that the auditor’s right ends at the registered office.', 'manager is wrong', 'Access covers books and vouchers at the registered office and at any other place.', 'access at any place'),
    kase('A director refuses to explain a payment, as “the auditor may ask the accounts staff only”.', 'director is wrong', 'The auditor may ask every officer for information and explanations, and a director is an officer.', 'explanations from all officers'),
    kase('A subsidiary refuses its records to the auditor of the holding company, who needs them for the consolidated accounts.', 'not allowed', 'The auditor of a holding company has access to the records of its subsidiaries and associates for the consolidation.', 'records of subsidiaries'),
  ],
  [
    kase('The auditor’s qualification on stock is printed in the report. The chair decides not to read it out at the general meeting.', 'not allowed', 'Section 145 orders that qualifications and adverse remarks are read out and open to inspection by members.', 'remarks are read out'),
    kase('The audit firm sends a trainee to the annual general meeting as its representative.', 'not allowed', 'The representative has to be qualified to be an auditor.', 'qualified representative'),
    kase('The members have exempted the auditor from attending the general meeting. The auditor stays at home.', 'in order', 'Attendance is a duty unless the company has exempted the auditor.', 'exemption by the company'),
    kase('At the annual general meeting the auditor asks to answer a member who has attacked the audit report. The chair refuses.', 'not allowed', 'The auditor may be heard on any part of the business that concerns the auditor as such.', 'right to be heard'),
  ],
  [
    kase('A cashier stole ₹ 40 lakh. The auditor reported this to the audit committee on the next day, but not to the Central Government.', 'in order', 'A fraud below ₹ 1 crore is reported to the audit committee or the board, within two days.', 'smaller fraud, audit committee'),
    kase('A purchase head cheated the company of ₹ 3 crore. The auditor told only the audit committee and closed the matter.', 'not enough', 'A fraud of ₹ 1 crore or more by an officer or employee is reported to the Central Government as well.', 'large fraud, Central Government'),
    kase('The auditor reported a fraud of ₹ 2 crore. The managing director wants damages for the breach of secrecy.', 'no breach', 'A report made in good faith under section 143(12) breaks no duty of the auditor.', 'good faith protects'),
    kase('Two separate frauds of ₹ 60 lakh and ₹ 70 lakh by two clerks came to light. The auditor reported both to the audit committee only.', 'in order', 'The limit of ₹ 1 crore is tested for each fraud by itself.', 'each fraud by itself'),
  ],
  [
    kase('One partner of the audit firm took part in the directors’ fraud. The firm says that it owes nothing.', 'firm is wrong', 'For money, the partner concerned and the firm are liable jointly and severally.', 'joint and several liability'),
    kase('One partner of the audit firm took part in the directors’ fraud. The prosecutor asks for prison for all five partners.', 'not possible', 'Criminal liability other than a fine falls only on the partners who took part.', 'prison only for those who took part'),
    kase('A clever forgery deceived the auditor, who had worked with due care and followed the standards. The company claims the loss.', 'claim fails', 'An audit gives reasonable assurance and no guarantee. Without a fault there is no liability.', 'no fault, no liability'),
    kase('Members want to claim damages for a misleading audit report by a class action. The auditor says that only the company can sue.', 'auditor is wrong', 'Under section 245 members or depositors, in the number laid down, may claim damages from the auditor before the Tribunal.', 'class action'),
  ],
];

const THEORY: readonly Part[] = [
  {
    ask: 'Name six matters into which section 143(1) orders the auditor to inquire.',
    title: 'Matters for the inquiry',
    points: [
      point('Loans', 'are loans on security properly secured and on fair terms, and are loans wrongly shown as deposits?', 'loans on security; loans shown as deposits'),
      point('Entries and sales', 'do deals that exist only as book entries harm the company, and were securities sold for less than their cost?', 'book entries; securities sold below cost'),
      point('Costs and shares', 'were personal expenses charged to revenue, and did cash really come in for shares said to be issued for cash?', 'personal expenses; cash for shares'),
    ],
  },
  {
    ask: 'What punishment does section 147 provide for an auditor who breaks section 144? Deal with an honest mistake, with a wilful breach and with what follows a conviction.',
    title: 'Section 147',
    points: [
      point('Honest mistake', 'a fine from ₹ 25,000 up to ₹ 5 lakh or four times the remuneration, whichever is less.', 'fine up to ₹ 5 lakh or four times the pay'),
      point('Wilful breach to deceive', 'prison for up to one year, and a fine from ₹ 50,000 up to ₹ 25 lakh or eight times the remuneration, whichever is less.', 'prison up to one year, fine up to ₹ 25 lakh or eight times the pay'),
      point('After a conviction', 'the auditor refunds the remuneration and pays damages for losses from wrong or misleading statements in the report.', 'refund and damages'),
    ],
  },
  {
    ask: 'Distinguish the civil, the criminal and the professional liability of an auditor. Give one example of each.',
    title: 'Three kinds of liability',
    points: [
      point('Civil', 'the auditor pays for a loss that somebody has suffered through the auditor’s fault, such as damages for a misleading report.', 'civil: damages, with an example'),
      point('Criminal', 'the State punishes an offence with a fine or prison, such as a statement that the auditor knows to be false.', 'criminal: punishment, with an example'),
      point('Professional', 'ICAI acts against misconduct, such as gross negligence or the disclosure of a client’s secrets.', 'professional: misconduct, with an example'),
    ],
  },
];

export const officeUnit = caseUnit('U10', 1, 'Cases: may they do this?', 'Four short cases on access, meetings, frauds and liability, and one question of theory', {
  story: (company) => `The following cases come from the audits of ${company} and of other companies. Take each case by itself.`,
  ask: 'Decide each case, and give the rule.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['A right that comes from the Act cannot be cut down by the board or by the members.', 'For a fraud ask three things: **who** did it, **how much** is it, and **who** is told first.', 'Keep money and prison apart. The firm answers for money, and only the person who took part goes to prison.'],
});
