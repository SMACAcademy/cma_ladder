/**
 * U10 Rights, duties and liabilities of the auditor: the topic pack. Sections 143, 145, 146, 147 and 245 as in force
 * in December 2026. What the audit report contains is taught in its own topic; here it is only named.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U10';

const concepts: Concept[] = [
  { id: 'c1', title: 'Access to books and answers', oneLiner: 'Books at all times and at any place, and answers from every officer.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Six matters to look into', oneLiner: 'Loans, entries, sales below cost, names, private costs, shares for cash.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Signature and general meeting', oneLiner: 'The auditor signs, attends, and may be heard. Remarks are read out.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Reporting a fraud', oneLiner: 'From ₹ 1 crore to the Central Government, below it to the audit committee or board.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Fines and prison', oneLiner: 'A mistake costs a fine. A wilful breach to deceive can also mean prison.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Damages and class action', oneLiner: 'Who is harmed by a fault can claim. For money the firm stands beside the partner.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Contract, secrecy and conduct', oneLiner: 'Duties also come from the engagement and from the profession.', links: ['c6', 'c1'] },
];

/** The worked example: days of the report on a large fraud. */
export const CASE = { learnt: '2026-03-02', told: '2026-03-04', replyBy: '2026-04-18', replied: '2026-04-10', governmentBy: '2026-04-25' };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The directors of Vaigai Foods Ltd. want the auditor to look at the books in April only. What is right?',
    hints: ['Where does the right of access come from?'],
    working: 'Section 143(1) gives access at all times to books and vouchers, wherever they are kept. A right given by the Act cannot be cut down by the directors.',
    explanation: 'The auditor may see the books at any time of the year.',
    choices: [
      ['The auditor has to wait, as the directors run the company', 'Set the directors above the Act.', 'The right is given by law.', 'key'],
      'The auditor may see the books at any time of the year',
      ['The auditor may come earlier, if a member asks for it', 'Added a condition.', 'The right belongs to the auditor.'],
      ['The auditor has to wait, unless the Registrar has agreed', 'Added a step.', 'The Act asks for no such approval.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A branch manager cheated Vaigai Foods Ltd. of ₹ 65 lakh. The company has an audit committee. What does the auditor have to do under section 143(12)?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['Is it above or below ₹ 1 crore?'],
    working: 'The fraud was committed by an employee. ₹ 65 lakh is below ₹ 1 crore. So the auditor reports it to the audit committee, at once and not later than two days after learning of it. The company discloses it in the board’s report.',
    explanation: 'Report to the audit committee within two days.',
    choices: [
      ['Report to the Central Government within 60 days', 'Treated it as a large fraud.', 'The Central Government is told from ₹ 1 crore on.', 'key'],
      ['Mention it in the audit report at the year end only', 'Waited too long.', 'The committee has to be told within two days.'],
      ['Report to the police and end the audit at once', 'Named steps that the section does not ask for.', 'The report goes to the audit committee.'],
      'Report to the audit committee within two days',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Rights that nobody can take away**',
      'The auditor needs three things from the company: papers, answers and a voice. The Act gives all three, and neither the board nor the members can cut them down.',
      '',
      '- **Papers.** Access to books and vouchers **at all times**, at the registered office and **at any other place**. The auditor of a holding company can also see the records of its **subsidiaries and associates**, for the consolidated accounts.',
      '- **Answers.** Every **officer**, and so every director too, has to give the information and explanations that the auditor finds necessary. If something is refused, the report tells the members.',
      '- **A voice.** The company sends the auditor each notice of a **general meeting**. The auditor **attends**, in person or through a representative who is also qualified, unless the company has exempted the auditor. There the auditor may be **heard** on matters of the audit, but has no vote.',
      '',
      'The auditor **signs** the report. Qualifications and remarks on matters that harm the company are **read out** at the general meeting, and members may inspect them.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Six matters into which the auditor inquires (section 143(1))',
      head: ['Matter', 'Question', 'Sign of trouble'],
      rows: [
        ['Loans on security', 'Are they properly secured, on fair terms?', '₹ 40 lakh lent on a flat worth ₹ 9 lakh'],
        ['Book entries', 'Do deals without papers or cash harm the company?', 'A claim disappears by a journal entry'],
        ['Securities sold', 'Was the price below their cost? (not for banks and investment companies)', 'Shares sold cheaply to a director’s firm'],
        ['Deposits', 'Is a loan hidden under this name?', 'A “deposit” with interest and repayment dates'],
        ['Personal expenses', 'Were private costs charged to revenue?', 'A family holiday among the travel costs'],
        ['Shares for cash', 'Did the cash really come in?', 'Money that leaves again on the next day'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'The Act says **inquire**. If the answers are good, nothing has to be reported on these six. If they are not, the auditor thinks about the effect on the report.',
      '',
      '**A fraud from inside**',
      'Suppose the auditor has **reason to believe** that an **officer or employee** has cheated the company. Then the size decides who is told:',
      '- **below ₹ 1 crore**: the audit committee, or the board where there is no committee. The company discloses the matter in the board’s report.',
      '- **₹ 1 crore or more**: first the committee or the board, then the **Central Government** in Form **ADT-4**, which is filed online since 14 July 2025.',
      '',
      'Each fraud is measured **by itself**. A report in good faith breaks no duty of secrecy. Silence costs a penalty: ₹ 5 lakh in a listed company, ₹ 1 lakh in others. The **cost auditor** and the **secretarial auditor** have the same duty.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a fraud and its calendar',
    md: [
      'On 2 March 2026 the auditor of Vaigai Foods Ltd. learns that the purchase head has taken ₹ 3 crore. The auditor writes to the audit committee on 4 March. The committee answers on 10 April.',
      '',
      '- ₹ 3 crore is not below ₹ 1 crore, so the Central Government has to be told.',
      '- First report: 2 days from 2 March, so by **4 March**. It was in time.',
      '- Reply: the committee had 45 days from 4 March, so until **18 April**. It was in time.',
      '- Central Government: 15 days from the reply of 10 April, so by **25 April**, with the reply and the auditor’s comments.',
      '',
      'If no reply had come by 18 April, the auditor would have sent the report with a note that says so.',
    ].join('\n'),
    table: { caption: 'Three times, three starting points', head: ['Step', 'Days', 'Counted from'], rows: [['Report inside the company', '2', 'the day of knowledge'], ['Reply of committee or board', '45', 'the report'], ['Report to the Central Government', '15', 'the reply']] },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When the auditor is at fault**',
      'There are three separate roads, and one mistake can lead down all of them.',
      '',
      '- **Criminal: the State punishes.** For a breach of sections 139, 144 or 145: a fine of up to ₹ 5 lakh or **four** times the pay, **whichever is less**. If the auditor acted **wilfully to deceive**: prison for up to one year, and a fine of up to ₹ 25 lakh or **eight** times the pay, whichever is less. After a conviction the pay is refunded. A false statement made knowingly is punished as fraud.',
      '- **Civil: a loss is paid.** The company, authorities, members or creditors can get damages for a misleading report. So can people who bought shares on a prospectus with the auditor’s wrong statement in it. In a **winding up** the Tribunal can order somebody whose breach of duty cost the company money to pay it back. This is called **misfeasance** (section 340). **Members or depositors** can join in a **class action** before the Tribunal (section 245). Needed are 100 members or 5% of them, whichever is less, or members with a certain share of the capital.',
      '- **Professional: ICAI acts.** Gross negligence or giving away a client’s secrets is misconduct, even if nobody lost money.',
      '',
      '**Partner or firm?** For **money**, the partner who took part and the **firm** are liable together. To **prison** goes only the partner who took part.',
      '',
      '**Contract.** In a private audit, a letter can limit the work. Without a letter, a complete audit is expected. In a company the Act decides, and no contract can cut it down.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is an auditor not liable for every hidden error?**',
      'An auditor tests, and does not see every paper. A forger who works with care can deceive the best of tests. If the auditor had to pay for each such case, no one would take the work, or the fee would be higher than the profit of the company.',
      '',
      'So the question is never, “Was there an error?” It is, **“Did the auditor work with the care and skill that a good auditor shows, and does the loss come from the lack of it?”** That is why the working papers are so precious. They are the proof of care.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Right of access', 'Books and vouchers, at all times, at the registered office and any other place.', 'Vouchers in a rented store in another town.', 'Thinking that the board can limit it.'),
  card('c1', 'Information and explanations', 'From every officer, as far as the auditor finds it necessary.', 'A director explains a payment without a paper.', 'Asking the accounts staff only.'),
  card('c1', 'Holding company', 'Its auditor can see the records of subsidiaries and associates for the consolidation.', 'Stock records of an 80% subsidiary.', 'Accepting “you are not our auditor”.'),
  card('c2', 'Six matters of section 143(1)', 'Secured loans, book entries, securities sold below cost, loans shown as deposits, personal expenses, shares for cash.', 'A family holiday among the travel costs.', 'Mentioning each in the report though all is well.'),
  card('c2', 'Who is left out of “sold below cost”?', 'Investment companies and banking companies.', 'A bank sells securities every day.', 'Asking the question in a bank.'),
  card('c3', 'General meetings', 'The auditor gets every notice, attends unless exempted, and may be heard. No vote.', 'The auditor answers a member who attacks the report.', 'Sending a trainee as representative.'),
  card('c3', 'What is read out at the meeting?', 'Qualifications and remarks on matters with an adverse effect on the company.', 'A qualification on stock.', 'Leaving it out because it is printed.'),
  card('c4', 'Fraud of ₹ 1 crore or more', 'By officers or employees: audit committee or board first, then the Central Government.', 'Form ADT-4, filed online since 14 July 2025.', 'Going to the Government without asking for a reply.'),
  card('c4', 'Smaller fraud', 'Audit committee, or board, within two days. Disclosed in the board’s report.', 'A cashier takes ₹ 40 lakh.', 'Keeping it for the year-end report.'),
  card('c4', '2, 45, 15', 'Days for the first report, for the reply, and for sending both to the Central Government.', 'Known on 2 March, told by 4 March.', 'Counting all three from the same day.'),
  card('c4', 'Good faith', 'A report of a fraud in good faith breaks no duty of the auditor.', 'The managing director threatens to sue.', 'Putting secrecy above the duty to report.'),
  card('c5', 'Breach without intent (section 147)', 'Fine up to ₹ 5 lakh or four times the pay, whichever is less.', 'Pay ₹ 90,000: at most ₹ 3,60,000.', 'Taking the larger amount.'),
  card('c5', 'Wilful breach to deceive', 'Prison up to one year, and a fine up to ₹ 25 lakh or eight times the pay, whichever is less.', 'Pay ₹ 2 lakh: at most ₹ 16 lakh.', 'Giving a choice between prison and fine.'),
  card('c6', 'Firm and partner', 'Money: the partner concerned and the firm together. Prison: only the partner who took part.', 'One of five partners helped the directors.', 'Letting the firm go free.'),
  card('c6', 'Class action', 'Members or depositors claim damages before the Tribunal for a misleading audit report.', '1,000 members: 5% are 50, so 50 are enough.', 'Thinking that only the company can sue.'),
  card('c7', 'No letter about the extent', 'A complete audit is expected.', 'Only cash was checked, and stock was stolen.', 'Relying on what was meant but not said.'),
  card('c7', 'Secrecy', 'Nothing learnt in the work is disclosed without the client’s consent, unless the law orders it.', 'A plan to buy a rival, told at dinner.', 'Thinking that it ends with the audit.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The auditor of Tapi Mills Ltd. cannot come to the annual general meeting. Whom may the auditor send?',
    hints: ['What does section 146 ask of the representative?'],
    working: 'The auditor attends in person or through an authorised representative. This person has to be qualified to be an auditor as well.',
    explanation: 'An authorised person who is qualified to be an auditor.',
    choices: [
      ['The senior clerk of the audit office', 'Overlooked the qualification.', 'The representative must be qualified to be an auditor.', 'key'],
      ['The finance head of Tapi Mills Ltd.', 'Chose an officer of the company.', 'An officer cannot be an auditor of the company.'],
      'A person who is qualified as auditor',
      ['A member of the company who agrees', 'Chose an outsider to the audit.', 'Membership is no qualification.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An auditor with a remuneration of ₹ 1,30,000 broke section 144 by an honest mistake. What is the highest fine under section 147(2)?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['Four times or eight times?', 'Whichever is less.'],
    working: 'Without the aim to deceive, the fine goes up to ₹ 5 lakh or four times the remuneration, whichever is less. 4 × ₹ 1,30,000 = ₹ 5,20,000. ₹ 5,00,000 is less.',
    explanation: 'The smaller of ₹ 5,00,000 and ₹ 5,20,000.',
    choices: [
      '₹ 5,00,000',
      ['₹ 5,20,000', 'Took the larger amount.', 'The Act says whichever is less.', 'key'],
      ['₹ 10,40,000', 'Took eight times the remuneration.', 'Eight times is for a wilful breach.'],
      ['₹ 25,00,000', 'Took the amount for a wilful breach.', 'This was an honest mistake.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The auditor of an unlisted company without an audit committee reports a fraud of ₹ 2 crore by the cashier to the board on 3 June. By 18 July no reply has come. What should the auditor do now?',
    conventions: ['The day of the event itself is not counted.', 'The law is taken as in December 2026.'],
    hints: ['How many days did the board have?', 'What does the rule say about a missing reply?'],
    working: '45 days from 3 June end on 18 July. The fraud is above ₹ 1 crore, so the Central Government has to be told. Without a reply, the report goes there with a note on the earlier report and the missing reply.',
    explanation: 'Send the report in ADT-4 with a note that the board has not replied.',
    choices: [
      ['Wait for 15 days more, as the board may still reply', 'Gave the board more time.', 'The 15 days run from a reply that has come.', 'key'],
      ['Close the matter, as an unlisted company is left out', 'Limited the duty to listed companies.', 'It holds in every company.'],
      ['Call a general meeting, as the board has failed', 'Named a step that the rule does not know.', 'The auditor reports to the Central Government.'],
      'Send the report with a note on the missing reply',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A partner of Firm Q helped the directors of a company to hide losses. The other two partners knew nothing. Which sentence is right for damages and for prison?',
    hints: ['Take money first, and then prison.'],
    working: 'Section 147(5) makes the partner concerned and the firm liable jointly and severally. Criminal liability other than a fine falls only on the partner who took part.',
    explanation: 'The firm and the partner pay, and only this partner can go to prison.',
    choices: [
      ['This partner pays alone, and only this partner can go to prison', 'Let the firm go free.', 'For money the firm is liable too.', 'key'],
      ['The firm pays, and all three partners can go to prison', 'Punished those who knew nothing.', 'Prison is for the partner who took part.'],
      'The firm and this partner pay, and only this partner can go to prison',
      ['The directors pay, and nobody in the firm can go to prison', 'Let the auditors go free.', 'Whoever helps in a fraud is liable for it.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Tapi Mills Ltd. shows ₹ 60 lakh under “deposits with others”. The papers name a rate of interest and a repayment date in three years. The receiver is a firm of a director. Which matter of section 143(1) is touched first?',
    hints: ['What is it in truth, and what is it called?'],
    working: 'Money given for three years with interest and a date of repayment is a loan. The name “deposit” hides it. Section 143(1) asks whether loans and advances have been shown as deposits.',
    explanation: 'A loan has been shown as a deposit.',
    choices: [
      ['Personal expenses charged to revenue', 'Thought of the director only.', 'Nothing was charged to revenue.'],
      'A loan that is shown as a deposit',
      ['Securities sold for less than their cost', 'Named a sale.', 'Nothing was sold here.'],
      ['Shares that were not paid for in cash', 'Named an issue of shares.', 'No shares were issued.', 'key'],
    ],
  },
];

const glossary = [
  { term: 'Right of access', definition: 'The auditor’s right to see books and vouchers at all times, wherever they are kept.' },
  { term: 'Voucher', definition: 'A paper that supports an entry, such as an invoice or a receipt.' },
  { term: 'Personal expense', definition: 'A private cost of a director or employee that the company does not owe.' },
  { term: 'Fraud', definition: 'An act, omission or abuse of position meant to deceive, to gain an undue advantage or to harm others.' },
  { term: 'Form ADT-4', definition: 'The auditor’s report to the Central Government on a fraud of ₹ 1 crore or more.' },
  { term: 'Good faith', definition: 'Honest belief, without a wish to harm.' },
  { term: 'Negligence', definition: 'A lack of the care and skill that a careful person in the same work would show.' },
  { term: 'Civil liability', definition: 'The duty to pay for a loss that one’s fault has caused.' },
  { term: 'Criminal liability', definition: 'The duty to bear a punishment, such as a fine or prison, for an offence.' },
  { term: 'Jointly and severally', definition: 'Together and each for the whole, so that the claim can be made against any of them.' },
  { term: 'Misfeasance', definition: 'A breach of duty or trust towards a company through which it loses money or property. It is dealt with in the winding up.' },
  { term: 'Class action', definition: 'A case that some members or depositors bring for all of them.' },
  { term: 'Professional misconduct', definition: 'Conduct of a chartered accountant for which ICAI can take disciplinary action.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Rights, duties and liabilities of the auditor',
    summary: 'Access to books and answers, the six matters to look into, the signature and the general meeting, the report of a fraud with its days, and what an auditor at fault has to answer for: fines, prison, damages, class action and professional action.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: papers, answers and a voice',
    cards: 'Cards: rights, frauds, fines',
    know: ['Name the right and the matter', ['which-right', 'which-matter', 'true-of-access'], [1]],
    practise: ['Signature, fraud and liability', ['true-of-signing', 'true-of-fraud-reports', 'which-liability', 'tf-rights-and-duties']],
    guided: ['A fraud and its calendar', ['whom-to-tell', 'last-day-in-a-fraud', 'inquiry-cases'], [5]],
    medium: ['Rights at work', ['access-cases', 'meeting-cases', 'members-for-a-class-action'], [2]],
    more: ['Contract, secrecy and sections', ['contract-and-secrecy', 'match-section', 'whom-to-tell', 'inquiry-cases']],
    complexWritten: [3, 4],
  }),
  glossary,
});
