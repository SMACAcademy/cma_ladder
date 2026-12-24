/**
 * U22 Audit of co-operative societies and local bodies: the topic pack, a theory topic with small sums. Both spend the
 * money of many people who cannot watch each day, so the law adds questions to the ordinary audit.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U22';

const concepts: Concept[] = [
  { id: 'c1', title: 'A society, its law and its auditor', oneLiner: 'First ask under which law the society is registered. The rest follows from it.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Special rules of a society', oneLiner: 'Loans to members, a limit on shares, borrowing and investing only as allowed.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Overdue debts and values', oneLiner: 'Who has not paid, since when, and what is it worth today?', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Surplus and reserves', oneLiner: 'Correct the profit, set aside the reserves, and only then share out.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Local bodies and who audits them', oneLiner: 'The State makes the law, a State officer usually audits, the CAG guides.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Kinds of public audit', oneLiner: 'Figures, rules, good sense in spending, and results.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Taxes, grants and works of a town', oneLiner: 'Compare the paper with the ground: houses, labourers, roads.', links: ['c6', 'c5'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A co-operative society has farmers of three States as members and works in all three. Under which law does its auditor work?',
    hints: ['Its objects reach beyond one State.'],
    working: 'A society that works in one State follows the co-operative law of that State. One that reaches beyond it is registered under the Act that Parliament made for this case.',
    explanation: 'Under the Multi-State Co-operative Societies Act, 2002.',
    choices: [
      ['The law of the State with the most members', 'Chose one State among three.', 'For societies beyond one State there is an Act of Parliament.', 'key'],
      ['The Companies Act, 2013', 'Took the society for a company.', 'It is a co-operative, registered as such.'],
      'The Multi-State Co-operative Societies Act, 2002',
      ['The Banking Regulation Act, 1949', 'Took the society for a bank.', 'It serves farmers and does no banking.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A town built a hall in line with all rules and at a fair price. Nobody uses it, as it lies far outside the town. Which audit brings this out?',
    hints: ['The rules and the price were in order. What was not?'],
    working: 'The aim of the hall was that people meet there. It is not reached. Whether a scheme reaches its aim is a question of effectiveness, and so of a performance audit.',
    explanation: 'A performance audit, which asks whether the aim was reached.',
    choices: [
      'A performance audit',
      ['An audit of regularity', 'Looked at the rules.', 'All rules were kept.', 'key'],
      ['A financial audit', 'Looked at the figures.', 'The hall may stand in the accounts at the right amount.'],
      ['A count of the cash', 'Chose one small step.', 'No money is missing.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Other people’s money, once more**',
      'In a co-operative society, many small members put their savings together. In a town or a village council, all citizens do so through taxes. Neither can watch each day what becomes of the money. So the law adds questions to the ordinary audit.',
      '',
      '**Co-operative societies: which law?**',
      '- **One State:** the co-operative law of that State. Many States have an Act of their own. The old central **Act of 1912** is the pattern for many of them.',
      '- **More than one State:** the **Multi-State Co-operative Societies Act, 2002**, changed in 2023.',
      '',
      '**Who audits?**',
      '- **Act of 1912, section 17:** the **Registrar** audits, or authorises somebody to audit, at least once a year. The audit includes an examination of **overdue debts** and a **valuation** of assets and liabilities.',
      '- **Act of 2002:** the **members** appoint a chartered accountant at each annual general meeting, from a panel approved by the Central Registrar. The report is due within six months of the year end. Somebody who works for the society, or owes it more than ₹ 1,000, may not be its auditor.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What is special in the audit of a society?**',
      '- **Bye-laws and register of members** come first. Who is a member, and what may the society do?',
      '- **Shares:** no single person may hold more than one-fifth of the share capital, under both Acts. The Act of 1912 sets this for societies with limited liability, and adds a second limit: an interest of **₹ 1,000** in the shares. A registered society that holds shares is free of these limits.',
      '- **Loans** go to members. Under the Act of 1912 a loan to another registered society needs the Registrar’s sanction.',
      '- **Borrowing:** under the Act of 1912, from outsiders only as far as the rules and the bye-laws allow. A multi-State society takes deposits **only from its voting members**.',
      '- **Investing** only in the places that the law names. Under the Act of 1912 these are the Government Savings Bank, the securities of the Trusts Act, shares and security of another registered society, a bank approved by the Registrar, and what the rules add.',
      '- **Overdue debts:** sort them by age. Look for old loans that were “repaid” with new ones, for interest that never comes in, and for borrowers who do not exist. Write to some of them.',
      '- **Surplus:** under both Acts at least **25%** of the net profit goes to the reserve fund before anything is paid to the members. A multi-State society also sets aside at least 10% for unforeseen losses and pays 1% to the co-operative education fund. If it was in profit for each of the three years before, it also pays 1%, but not more than ₹ 1 crore, to a **rehabilitation fund** for sick societies (section 63A, since August 2023). Under the Act of 1912, a gift to charity needs the Registrar’s sanction, and may reach 10% of what is left after the reserve.',
      '- **Breaches** of the Act, the rules and the bye-laws are reported, even if the society gained by them.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a surplus that shrinks',
    md: [
      'Shramik Credit Society, a multi-State society, shows a net profit of ₹ 40,00,000. It made a loss two years ago, so it owes nothing to the rehabilitation fund. The auditor finds:',
      '- Interest of ₹ 5,00,000 on overdue loans stands in the income, but is unlikely ever to come in.',
      '- Loans overdue for more than three years amount to ₹ 6,00,000. By the society’s rules they need a provision of 100%, and ₹ 1,00,000 is there. ₹ 5,00,000 is missing.',
      '',
      'Corrected net profit: ₹ 40,00,000 − ₹ 5,00,000 − ₹ 5,00,000 = **₹ 30,00,000**.',
      '- Reserve fund 25%: ₹ 7,50,000',
      '- Reserve for unforeseen losses 10%: ₹ 3,00,000',
      '- Education fund 1%: ₹ 30,000',
      '- Left for dividend and other uses: **₹ 19,20,000**',
      '',
      'On the old profit it would have been ₹ 25,60,000. The society would have paid out ₹ 6,40,000 too much, from the savings of its own members.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Local bodies**',
      'In the country there are the **Gram Panchayat** for a village, the **Panchayat Samiti** in between, and the **Zilla Parishad** for a district. In towns there are the **Nagar Panchayat** for an area that is changing from village to town, the **Municipal Council** for a smaller town and the **Municipal Corporation** for a large city. The 73rd and 74th Amendments gave them their place in the Constitution.',
      '',
      '**Who audits?** Articles 243J and 243Z leave this to the **law of each State**.',
      '- In most States the **local fund auditor**, an officer of the State.',
      '- In some States the **Examiner of Local Fund Accounts**, an officer of the Comptroller and Auditor General (CAG).',
      '- In many States the CAG gives **technical guidance and support**: training, advice and test checks. As a rule, these do not certify the accounts.',
      '- The CAG may also audit a body that lives on grants or loans, as the Act of 1971 lays down.',
      '',
      '**Points that need care:** taxes not claimed, waivers, casual labour, contracts cut into pieces, and grants. A grant is tied. The certificate on its use has to be true, and money in a deposit has not been used.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four questions about the same road',
      head: ['Kind of audit', 'Question', 'A finding'],
      rows: [
        ['Financial', 'Are the accounts right?', 'The road stands in the accounts twice'],
        ['Regularity', 'Were laws, rules and sanctions kept?', 'No tender was called for'],
        ['Propriety', 'Was it wise, and free of private benefit?', 'The road leads only to a councillor’s farm'],
        ['Performance: economy', 'Was the price of what was bought low for the quality?', 'Stone was bought at twice the market price'],
        ['Performance: efficiency', 'Was the most made of it?', 'The road roller stood idle for five months'],
        ['Performance: effectiveness', 'Was the aim reached?', 'The village still has no bus, as the bridge is missing'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is it not enough that every rule was kept?**',
      'You give a friend ₹ 1,000 to buy food for a picnic. There is one rule: bring a bill. The friend brings a bill for ₹ 1,000, for a single box of very dear chocolates. The bill is real, and the rule was kept. Are you content?',
      '',
      'You would ask more. Could it have been had for less (**economy**)? Was the money put to good use (**efficiency**)? Is everybody fed (**effectiveness**)? And is it by chance your friend’s favourite chocolate (**propriety**)?',
      '',
      'A shopkeeper who spends unwisely loses own money and soon stops. An officer who spends unwisely loses the money of others. That is why the audit of public money asks these further questions.',
    ].join('\n'),
  },
];

/** Figures of the worked example, checked in the tests. */
export const SHARE = { profit: 4_000_000, interest: 500_000, old: 600_000, held: 100_000, net: 3_000_000, reserve: 750_000, losses: 300_000, education: 30_000, left: 1_920_000, before: 2_560_000, over: 640_000 };

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Which law for a co-operative society?', 'One State: the law of that State. More than one: the Multi-State Act of 2002.', 'A dairy in Gujarat alone: the law of Gujarat.', 'Applying the Companies Act.'),
  card('c1', 'Audit under the Act of 1912', 'By the Registrar or a person whom the Registrar authorises, at least once a year.', 'It includes overdue debts and a valuation of assets and liabilities.', 'Thinking that the members appoint the auditor under this Act.'),
  card('c1', 'Auditor of a multi-State society', 'A chartered accountant from an approved panel, appointed by the members at each annual general meeting.', 'Debt to the society above ₹ 1,000: not allowed.', 'Taking the auditor for an officer of the Registrar.'),
  card('c2', 'Limit on shares', 'One person may hold at most one-fifth of the share capital. Under the Act of 1912 also an interest of at most ₹ 1,000, if liability is limited.', 'Multi-State society, capital ₹ 10 lakh: at most ₹ 2 lakh.', 'Using 25%, which is the rate for the reserve fund.'),
  card('c2', 'Loans of a society', 'To members. Under the Act of 1912, to other registered societies only with the Registrar’s sanction.', 'A loan to a shopkeeper who is no member: a breach, even if it is repaid.', 'Letting a good result cure the breach.'),
  card('c2', 'Deposits from outsiders', 'Act of 1912: only as far as the rules and bye-laws allow. Multi-State society: from voting members only.', 'A multi-State society takes ₹ 3 crore from the public: a breach.', 'Testing the limit on 31 March alone.'),
  card('c2', 'Bye-laws', 'The society’s own rules, on which the members joined.', 'Loans up to ten times a member’s shares.', 'Reading them after the vouchers.'),
  card('c3', 'Why sort overdue loans by age?', 'The longer a loan is overdue, the less will be repaid.', 'Rates by age: 10%, 30%, 100%.', 'Being content with a list by name.'),
  card('c3', 'Renewed loans', 'An old loan “repaid” out of a new one is still unpaid.', '₹ 1.2 crore overdue, ₹ 1.1 crore of new loans in March.', 'Praising the good recovery.'),
  card('c3', 'Letters to borrowers', 'Written questions to borrowers on their balance. They uncover loans in false names.', 'Eleven answer that they never borrowed.', 'Leaving the letters to the secretary.'),
  card('c4', 'Reserve fund of a society', 'At least 25% of the net profit, before anything goes to the members.', 'Net profit ₹ 30 lakh: ₹ 7.5 lakh.', 'Working it out before the corrections.'),
  card('c4', 'Three parts in a multi-State society', 'At least 25% reserve fund, at least 10% for unforeseen losses, 1% education fund.', 'Net profit ₹ 30 lakh: at most ₹ 19.2 lakh is left, if nothing is due to the rehabilitation fund.', 'Forgetting the 10% and the 1%.'),
  card('c4', 'Rehabilitation fund for sick societies', 'A multi-State society in profit for each of the three years before pays 1% of its net profit, but not more than ₹ 1 crore.', 'Net profit ₹ 30 lakh: ₹ 30,000.', 'Asking a society for it that made a loss in one of these years.'),
  card('c5', 'Three levels in the country', 'Gram Panchayat, Panchayat Samiti, Zilla Parishad.', 'Village, in between, district.', 'Counting the Municipal Council among them.'),
  card('c5', 'Three levels in towns', 'Nagar Panchayat for an area on its way from village to town, Municipal Council for a smaller town, Municipal Corporation for a large city.', 'Article 243Q, brought in by the 74th Amendment.', 'Taking the Nagar Panchayat for a village council.'),
  card('c5', 'Local fund auditor', 'An officer of the State who audits panchayats and municipalities in most States.', 'In some States the Examiner of Local Fund Accounts, an officer of the CAG, does so.', 'Thinking that the CAG audits each village directly.'),
  card('c5', 'Technical guidance by the CAG', 'Training, advice and test checks for the local auditors. As a rule, no certificate on the accounts.', 'The Accountant General looks at some local bodies each year.', 'Taking a test check for an opinion on the accounts.'),
  card('c6', 'Regularity and propriety', 'Regularity: rules kept? Propriety: spent wisely and without private benefit?', 'A sanctioned road to a councillor’s farm: regular but not proper.', 'Stopping when the sanctions are in order.'),
  card('c6', 'The three Es', 'Economy: low cost for the quality. Efficiency: much out of it. Effectiveness: aim reached.', 'Cheap toilets that nobody uses: economy yes, effectiveness no.', 'Mixing up efficiency and effectiveness.'),
  card('c7', 'Property tax test', 'Unpaid at the start + charged − waived − paid = what should still be unpaid.', 'Compare it with the list of unpaid tax.', 'Starting from the receipts alone, where new houses are missing.'),
  card('c7', 'Certificate on the use of a grant', 'It says how much was used for the purpose. Money in a deposit and advances for work not yet done are not use.', '₹ 6 crore received, ₹ 4 crore in a deposit: not fully spent.', 'Signing because the money is safe.'),
  card('c7', 'Casual labour', 'Attendance sheets against bank accounts, addresses and a visit without notice.', '80 names, 31 people.', 'Being content with thumbprints on a sheet.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'In which order do the rural local bodies stand, from the village up to the district?',
    hints: ['“Zilla” means district.'],
    working: 'The Gram Panchayat serves a village. The Panchayat Samiti stands in between. The Zilla Parishad serves the district. Municipal bodies belong to towns.',
    explanation: 'Gram Panchayat, Panchayat Samiti, Zilla Parishad.',
    choices: [
      ['Zilla Parishad, Gram Panchayat, Panchayat Samiti', 'Began with the district.', 'The Zilla Parishad is the highest of the three.'],
      'Gram Panchayat, Panchayat Samiti, Zilla Parishad',
      ['Gram Panchayat, Zilla Parishad, Panchayat Samiti', 'Exchanged the two upper levels.', 'The Samiti stands between village and district.', 'key'],
      ['Panchayat Samiti, Municipal Council, Zilla Parishad', 'Mixed in an urban body.', 'A Municipal Council runs a town.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The bye-laws of a society limit a loan to eight times the member’s shares. A member with shares of ₹ 25,000 has got ₹ 2,60,000. What does the auditor report?',
    hints: ['Work out the limit first.'],
    working: '8 × ₹ 25,000 = ₹ 2,00,000. ₹ 2,60,000 − ₹ 2,00,000 = ₹ 60,000 above the limit.',
    explanation: 'A loan ₹ 60,000 above the limit of the bye-laws.',
    choices: [
      ['No breach, as the member holds shares', 'Did not work out the limit.', 'Shares give a right to a loan only up to eight times their amount.'],
      ['A loan ₹ 2,35,000 above the limit', 'Compared the loan with the shares.', 'The limit is eight times the shares.', 'key'],
      ['A loan ₹ 32,500 above the limit', 'Divided the loan by eight.', '₹ 32,500 is the amount of shares that the loan would need.'],
      'A loan ₹ 60,000 above the limit',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A society under the Act of 1912 has a net profit of ₹ 12 lakh. The auditor finds that a provision of ₹ 4 lakh is missing. How much has to go to the reserve fund at least?',
    hints: ['On which profit is the reserve worked out?'],
    working: 'Corrected net profit: ₹ 12 lakh − ₹ 4 lakh = ₹ 8 lakh. One-fourth of it: ₹ 2 lakh.',
    explanation: 'One-fourth of the corrected profit of ₹ 8 lakh is ₹ 2 lakh.',
    choices: [
      '₹ 2 lakh',
      ['₹ 3 lakh', 'Used the profit before the correction.', 'The missing provision makes the profit smaller.', 'key'],
      ['₹ 4 lakh', 'Took one-fourth of the profit plus the provision.', 'The provision is taken off the profit, not added to it.'],
      ['₹ 80,000', 'Used 10%.', 'The Act of 1912 asks for one-fourth.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'All vouchers, sanctions and tenders of a town are in order. It has bought 40 tablets for councillors who already had new ones. Which kind of audit objects to this?',
    hints: ['No rule was broken, and the accounts are right.'],
    working: 'The audit of propriety goes beyond the rules. It asks whether a careful person would have spent own money in this way, and whether anybody gained privately.',
    explanation: 'The audit of propriety: a careful person would not have spent own money so.',
    choices: [
      ['The audit of regularity, as sanctions are missing', 'Overlooked the facts.', 'All sanctions are in order.', 'key'],
      ['The financial audit, as the tablets are not in the books', 'Added a fact.', 'Nothing says that they were left out.'],
      'The audit of propriety, as the need was missing',
      ['None, as an auditor may not question a purchase', 'Drew the line too early.', 'With public money the auditor does ask this.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A credit society has loans of ₹ 5 crore, of which ₹ 40 lakh is overdue. A year ago it was ₹ 90 lakh. Which fact should make the auditor doubt this good news most?',
    hints: ['How can an old loan vanish from the list without any repayment?'],
    working: 'If the borrowers had repaid, cash or bank balances would show it. New loans to the same people in the last days of the year point to old loans that were only renewed.',
    explanation: 'New loans went to the same borrowers just before the year end.',
    choices: [
      ['The society has fifty new members', 'Named a fact without bearing.', 'New members do not make old loans disappear.'],
      'The same borrowers got new loans in the last days of March',
      ['The interest rate on loans was lowered during the year', 'Named a fact that could help repayment.', 'It does not explain the fall by itself, and is no sign of a trick.', 'key'],
      ['The society has moved to a smaller office in April', 'Named a fact without bearing.', 'The office does not matter for the loans.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Co-operative society', definition: 'An association of people who run a business together to help each other, registered under a law on co-operatives.' },
  { term: 'Registrar of Co-operative Societies', definition: 'The officer of a State who registers co-operative societies and supervises them.' },
  { term: 'Central Registrar', definition: 'The officer of the Union who has these tasks for multi-State co-operative societies.' },
  { term: 'Bye-laws (of a society)', definition: 'The registered rules that a society makes for itself, within the law.' },
  { term: 'Overdue debt', definition: 'A loan or interest that has not been paid on the day on which it was due.' },
  { term: 'Reserve fund (of a society)', definition: 'The part of the profits that the law makes a society keep for bad times.' },
  { term: 'Gram Panchayat', definition: 'The elected council of a village or a group of villages.' },
  { term: 'Zilla Parishad', definition: 'The council for the rural parts of a district, the highest level of the panchayats.' },
  { term: 'Local fund auditor', definition: 'The officer of a State who audits its panchayats and municipalities.' },
  { term: 'Propriety audit', definition: 'An audit that asks whether public money was spent wisely and without private benefit, beyond the keeping of rules.' },
  { term: 'Performance audit', definition: 'An audit that asks for the economy, efficiency and effectiveness of a scheme.' },
  { term: 'Utilisation certificate', definition: 'A statement that a grant, or a part of it, was used for its purpose.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M8',
    unitTitle: 'Auditing of different types of undertakings',
    title: 'Audit of co-operative societies and local bodies',
    summary: 'Which law applies to a society and who audits it, its special rules on shares, loans and investments, overdue debts, reserves and surplus. Then panchayats and municipalities: who audits them, regularity, propriety and performance, and the audit of taxes, grants and works.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: the money of many',
    cards: 'Cards: societies and towns',
    know: ['Laws, levels and rules', ['tf-law-of-a-society', 'true-of-the-multi-state-auditor', 'match-body-and-role', 'true-of-the-rules-of-a-society'], [1]],
    practise: ['Kinds of audit and checks', ['which-kind-of-public-audit', 'match-area-and-check', 'which-law-and-which-auditor']],
    guided: ['Limits and provisions', ['shares-above-the-limit', 'provision-on-overdue-loans', 'which-e-was-missed']],
    medium: ['Surplus and the three Es', ['true-of-the-surplus', 'which-e-was-missed', 'which-law-and-which-auditor'], [2, 4]],
    more: ['Tax and overdue loans', ['tax-that-is-not-accounted-for', 'provision-on-overdue-loans', 'shares-above-the-limit']],
    complexWritten: [3, 5],
  }),
  glossary,
});
