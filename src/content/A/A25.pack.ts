/**
 * A25 Four frameworks of accounting and forms of organisation: the topic pack. The conceptual, legal, institutional and
 * regulatory frameworks behind Indian accounts, and what each form of organisation means for the accounts.
 */
import { formatRupees as r } from '@/engine/math/money';
import { packKit } from '@/generators/A/A25.packkit';
import { fact } from '../facts';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A25';
const { card, mcq } = packKit(T);

/** Interest a year on a partner’s loan when the deed is silent, as a percentage. */
const LOAN_PCT = Number(fact('partnerLoanInterestPct', '2026-12-23'));
/** The hand-written question on a silent deed: a loan of ₹ 1,00,000 and a profit of ₹ 86,000 before its interest. */
const INTEREST = 1000 * LOAN_PCT;
const SHARE = (86000 - INTEREST) / 2;

const concepts: Concept[] = [
  { id: 'c1', title: 'The four frameworks together', oneLiner: 'Accounts rest on basic ideas, on Acts, on the standards of institutes and on the directions of regulators, all at the same time.', links: ['c2', 'c3', 'c4', 'c5'] },
  { id: 'c2', title: 'Conceptual framework', oneLiner: 'The aims of financial statements, the meaning of their elements and the qualities that make information useful.', links: ['c4'] },
  { id: 'c3', title: 'Legal framework', oneLiner: 'Acts, and rules made under them, that say which accounts an organisation keeps and in what form.', links: ['c5', 'c6', 'c7'] },
  { id: 'c4', title: 'Institutional framework', oneLiner: 'Accounting Standards and Cost Accounting Standards developed by professional institutes.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Regulatory framework', oneLiner: 'Directions from the regulator of a market or sector, such as the RBI, SEBI or IRDAI.', links: ['c3'] },
  { id: 'c6', title: 'Sole proprietorship and partnership', oneLiner: 'One owner has one capital account; partners have an account each and a statement that divides the profit.', links: ['c7', 'c3'] },
  { id: 'c7', title: 'LLP and company', oneLiner: 'Both are legal persons with limited liability, but each has its own Act, its own words and its own statements.', links: ['c6', 'c3'] },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One bank, four sets of guidance**',
      'Tenzin has joined the accounts team of a bank whose shares are traded on the stock exchange. On the first day four questions come up.',
      '',
      'What makes a loan an asset at all? How should the balance sheet be laid out? How is depreciation on the branch computers shown? When must a loan that is not being repaid be called non-performing?',
      '',
      'Each answer comes from a different place: a basic idea, an Act, a standard and a regulator. These four sources are the **frameworks of accounting**: conceptual, legal, institutional and regulatory. They do not compete. The bank follows all four in the same set of accounts.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The four frameworks',
      head: ['Framework', 'Where it comes from', 'What it gives', 'Example'],
      rows: [
        ['Conceptual', 'Basic ideas of financial reporting', 'Aims, definitions, qualities of information', 'What is an asset?'],
        ['Legal', 'The legislature, and rules under an Act', 'Books to keep, forms, special treatments', 'Schedule III to the Companies Act, 2013'],
        ['Institutional', 'Professional institutes', 'Standards for financial and cost accounting', 'The accounting standard on inventories'],
        ['Regulatory', 'The regulator of a market or sector', 'Directions that shape figures and disclosure', 'RBI norms on bad loans'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why are four needed?**',
      'Ideas alone cannot be enforced, and an Act cannot foresee every transaction. Standards fill in the detail between the two. A sector such as banking or insurance holds other people’s money, so it also has a regulator watching it closely.',
      'Take away any one of them and the accounts lose something: meaning, authority, detail or supervision.',
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson', 1, {
      concept: 'c5', difficulty: 'easy',
      prompt: 'The Banking Regulation Act, 1949 fixes the form of a bank’s balance sheet. To which framework of accounting does this Act belong?',
      hints: ['Who makes an Act?'],
      working: [['Source', 'An Act is passed by the legislature, whatever word its title contains.']],
      explanation: 'An Act belongs to the legal framework. The directions the RBI gives to banks are the regulatory framework.',
      right: 'Legal framework', at: 1,
      wrong: [
        ['Regulatory framework', 'Went by the word regulation in the title.', 'A title does not change the source: this is an Act.'],
        ['Institutional framework', 'Took an Act for a standard.', 'Institutes develop standards; they do not pass Acts.'],
        ['Conceptual framework', 'Took a fixed form for a basic idea.', 'Concepts explain aims and meanings, not the form of a statement.'],
      ],
    }),
  },
  {
    type: 'table',
    table: {
      caption: 'What the form of organisation means for the accounts',
      head: ['Form', 'Main Act', 'Owners’ claim', 'Who gets the profit', 'Yearly statements'],
      rows: [
        ['Sole proprietorship', 'None of its own', 'One Capital Account less drawings', 'The owner, whole', 'Trading, Profit and Loss, Balance Sheet'],
        ['Partnership firm', 'Indian Partnership Act, 1932', 'A Capital Account for each partner', 'Partners, through an appropriation account', 'The same, with a Profit and Loss Appropriation Account'],
        ['LLP', 'LLP Act, 2008', 'Partners’ contribution', 'Partners, as their agreement says', 'Accounts, with a Statement of Account and Solvency'],
        ['Company', 'Companies Act, 2013', 'Share capital and reserves', 'Shareholders, when a dividend is declared', 'Statement of Profit and Loss, Balance Sheet, and a Cash Flow Statement unless exempt'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: one profit, three forms',
    md: [
      'Three toy shops each earn a net profit of ₹ 3,00,000. Follow the profit after it is found.',
      '',
      '**Leela’s shop** has one owner. The ₹ 3,00,000 is added to Leela’s Capital Account. The ₹ 40,000 Leela took home during the year is drawings, and is deducted there.',
      '',
      '**Manoj and Ritika’s firm** has a deed: a salary of ₹ 60,000 to Ritika, and the rest shared equally. The salary is not an expense. The Profit and Loss Appropriation Account gives Ritika ₹ 60,000, and the remaining ₹ 2,40,000 goes ₹ 1,20,000 to each.',
      '',
      '**Chinar Toys Private Limited** is a company. The ₹ 3,00,000 belongs to the company and goes to its reserves. The shareholders receive something only when a dividend is declared.',
    ].join('\n'),
    table: {
      head: ['Form', 'Profit goes first to', 'Then to'],
      rows: [
        ['Sole proprietorship', 'Capital Account ₹ 3,00,000', 'Nowhere else'],
        ['Partnership firm', 'Appropriation Account ₹ 3,00,000', 'Ritika ₹ 1,80,000; Manoj ₹ 1,20,000'],
        ['Company', 'Reserves ₹ 3,00,000', 'Dividend, if declared'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Placing a source or a business',
    steps: [
      { title: 'Ask who is speaking', md: 'A basic idea is conceptual; an Act or a rule under it is legal; a standard is institutional; a direction from a sector’s regulator is regulatory.' },
      { title: 'Do not go by the title', md: 'The Banking Regulation Act is law. A circular of the RBI is regulation.' },
      { title: 'Count the owners', md: 'One owner without shares is a sole trader. Several owners are partners or shareholders.' },
      { title: 'Ask about liability', md: 'Partners with limited liability form an LLP; partners with unlimited liability form an ordinary firm.' },
      { title: 'If a deed is silent, use the Act', md: `Profit is shared equally, a partner’s loan earns ${LOAN_PCT}% a year, and there is no salary and no interest on capital.` },
    ],
  },
  {
    type: 'check',
    question: mcq('lesson', 2, {
      concept: 'c6', difficulty: 'medium',
      prompt: 'Harish puts ₹ 5,00,000 and Zoya ₹ 1,00,000 into a partnership firm. Their deed does not mention how profit is shared. The profit is ₹ 1,20,000. What is Zoya’s share?',
      conventions: ['The Indian Partnership Act, 1932 applies.'],
      hints: ['What does the Act say when the deed is silent?'],
      working: [['Share', '₹ 1,20,000 ÷ 2 = ₹ 60,000']],
      explanation: 'With no agreement, the Act divides profit equally, whatever the capitals are.',
      right: '₹ 60,000', at: 2,
      wrong: [
        ['₹ 20,000', 'Shared the profit in the ratio of capital, 5:1.', 'Capital decides the shares only if the partners have agreed so.'],
        ['₹ 1,00,000', 'Gave Zoya the larger share.', 'Neither partner gets a larger share when the deed is silent.'],
        ['₹ 24,000', 'Split the profit 4:1.', 'No such ratio is agreed, so the shares are equal.'],
      ],
    }),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Name the four frameworks of accounting.', 'Conceptual, legal, institutional and regulatory.', 'A listed bank uses all four in one set of accounts.', 'Thinking a business picks one framework and leaves the others.'),
  card(2, 'c1', 'What does a framework of accounting do?', 'It gives a common basis for recognising, measuring, presenting and disclosing items, so that accounts can be compared.', 'Two shops that value stock on the same basis can be compared.', 'Thinking it fixes layout and nothing more.'),
  card(3, 'c2', 'What is in the conceptual framework?', 'The aims of financial statements, the definitions of their elements and the qualities that make information useful.', 'The meaning of “liability” comes from it.', 'Calling it an accounting standard. It lies behind the standards.'),
  card(4, 'c2', 'When does a preparer turn to the conceptual framework?', 'When no standard covers an item, or when a standard leaves a choice of policy.', 'A new kind of deal is tested against the definition of an asset.', 'Leaving the item out because there is no standard for it.'),
  card(5, 'c3', 'What makes up the legal framework of accounting?', 'Acts, and the rules made under them.', 'Schedule III to the Companies Act, 2013 fixes the form of a company’s balance sheet.', 'Leaving out rules because they are not in the Act itself.'),
  card(6, 'c3', 'Which Act governs an ordinary firm, an LLP and a company?', 'Firm: Indian Partnership Act, 1932. LLP: LLP Act, 2008. Company: Companies Act, 2013.', 'A business whose name ends in LLP looks to the Act of 2008.', 'Applying the Act of 1932 to an LLP.'),
  card(7, 'c3', 'Which businesses have a special Act as well?', 'Banks have the Banking Regulation Act, 1949; insurers have the Insurance Act, 1938.', 'A bank’s balance sheet uses the form in the Act of 1949.', 'Placing these Acts in the regulatory framework because of their titles.'),
  card(8, 'c4', 'What is the institutional framework of accounting?', 'Standards developed by professional institutes.', 'The Institute of Cost Accountants of India develops Cost Accounting Standards.', 'Placing the standards of institutes with the directions of regulators.'),
  card(9, 'c4', 'Which institute develops which standards in India?', 'The Institute of Chartered Accountants of India: accounting standards. The Institute of Cost Accountants of India: Cost Accounting Standards.', 'A standard on material cost in a cost statement is a Cost Accounting Standard.', 'Thinking there are no standards for cost statements.'),
  card(10, 'c4', 'How do standards for companies get the force of law?', 'The Central Government notifies them as rules under the Companies Act.', 'Ind AS were notified for certain companies in this way.', 'Thinking the institutional and legal frameworks never meet.'),
  card(11, 'c5', 'What is the regulatory framework of accounting?', 'Directions from the regulator of a market or sector that affect the accounts.', 'RBI norms decide when a bank’s loan is non-performing.', 'Thinking it replaces the Companies Act. It adds to it.'),
  card(12, 'c5', 'Match RBI, SEBI, IRDAI and PFRDA with their fields.', 'RBI: banks and the money market. SEBI: securities market. IRDAI: insurance. PFRDA: pension funds.', 'A listed insurer answers to IRDAI and to SEBI.', 'Sending an insurer to SEBI for its insurance returns.'),
  card(13, 'c6', 'What marks the accounts of a sole proprietorship?', 'One Capital Account, a Drawings Account and no appropriation of profit. No Act of its own fixes the form of the accounts.', 'Net profit ₹ 3,00,000 goes straight to the owner’s capital.', 'Recording the owner’s withdrawals as salary.'),
  card(14, 'c6', 'What marks the accounts of a partnership firm?', 'A Capital Account for each partner and a Profit and Loss Appropriation Account that divides the profit.', 'An agreed salary to a partner appears in the appropriation account.', 'Charging a partner’s salary as an expense in the Profit and Loss Account.'),
  card(15, 'c6', 'A partnership deed is silent. What does the Act of 1932 give?', `Equal shares of profit, ${LOAN_PCT}% a year on a partner’s loan, no salary and no interest on capital.`, `A loan of ₹ 2,00,000 by a partner earns ${r(2000 * LOAN_PCT)} a year.`, `Allowing ${LOAN_PCT}% on capital. The ${LOAN_PCT}% is for a loan.`),
  card(16, 'c7', 'How does an LLP differ from an ordinary firm?', 'It is a legal person apart from its partners, their liability is limited and it follows the LLP Act, 2008.', 'An LLP prepares a Statement of Account and Solvency each year.', 'Treating an LLP as a firm under the Act of 1932.'),
  card(17, 'c7', 'How is the owners’ stake shown in a company?', 'As share capital and reserves. Profit reaches shareholders as dividend when it is declared.', 'A company has no Drawings Account for its shareholders.', 'Treating dividend as an expense in finding the profit.'),
];

const handwritten: Question[] = [
  mcq('hw', 1, {
    concept: 'c1', difficulty: 'medium',
    prompt: 'Coral Bank Limited is listed on a stock exchange. Its accountant has used the Banking Regulation Act, 1949, an RBI circular on bad loans, SEBI’s rules for listed entities and the accounting standard on depreciation. How many of the four frameworks do these sources stand for?',
    hints: ['Name the framework of each source, then count the different names.'],
    working: [['Sort the sources', 'The Act is legal; the RBI circular and SEBI’s rules are both regulatory; the standard is institutional.'], ['Count', 'Legal, regulatory and institutional: three']],
    explanation: 'Two of the four sources come from regulators, so there are three frameworks. The conceptual framework is not named, though the standard rests on it.',
    right: 'Three', at: 2,
    wrong: [
      ['Four', 'Counted sources and not frameworks.', 'The RBI circular and SEBI’s rules belong to the same framework.'],
      ['Two', 'Put the Act with the regulators’ directions.', 'The Banking Regulation Act is law, so it stands apart from the directions of the RBI and SEBI.'],
      ['One', 'Treated every rule for a bank as regulation.', 'An Act, a standard and a regulator’s direction have different sources.'],
    ],
  }),
  mcq('hw', 2, {
    concept: 'c4', difficulty: 'medium',
    prompt: 'Accounting standards are developed by an institute, and the Central Government then notifies them for companies. What does this show about the frameworks of accounting?',
    hints: ['Which two frameworks are at work?'],
    working: [['Two sources', 'The institute gives the institutional framework; notification under the Companies Act gives the backing of law.']],
    explanation: 'The institutional and legal frameworks work together: a standard developed by an institute gets legal force for companies.',
    right: 'The institutional and legal frameworks support each other', at: 0,
    wrong: [
      ['The institutional framework is a part of the regulatory one', 'Took the government’s notice for a regulator’s direction.', 'The notice is made as rules under an Act, which is legal and not regulatory.'],
      ['Standards stop being institutional once they are notified', 'Thought legal force changes who developed a standard.', 'The standard is still the work of the institute; the law now requires it as well.'],
      ['The conceptual framework is no longer needed', 'Thought law replaces basic ideas.', 'Standards are built on concepts, notified or not.'],
    ],
  }),
  mcq('hw', 3, {
    concept: 'c6', difficulty: 'complex',
    prompt: 'Pooja and Deepak are partners in an ordinary firm. The deed is silent on every money matter. Pooja has lent the firm ₹ 1,00,000 for the whole year. The profit before any interest on this loan is ₹ 86,000. What is the total amount Pooja gets for the year?',
    conventions: ['The Indian Partnership Act, 1932 applies.', 'Interest on a partner’s loan is charged before profit is divided.'],
    hints: ['Find the interest on the loan first.', 'Then share what is left.'],
    working: [['Interest on loan', `₹ 1,00,000 × ${LOAN_PCT}% = ${r(INTEREST)}`], ['Share of profit', `(₹ 86,000 − ${r(INTEREST)}) ÷ 2 = ${r(SHARE)}`], ['Total', `${r(INTEREST)} + ${r(SHARE)} = ${r(INTEREST + SHARE)}`]],
    explanation: `The Act allows ${LOAN_PCT}% a year on the loan. The remaining ${r(2 * SHARE)} is shared equally, so Pooja gets ${r(INTEREST)} + ${r(SHARE)}.`,
    right: r(INTEREST + SHARE), at: 1,
    wrong: [
      ['₹ 43,000', 'Allowed no interest on the loan.', `The deed is silent, but the Act itself allows ${LOAN_PCT}% a year on a partner’s loan.`],
      [r(INTEREST + 43000), 'Shared the profit before taking off the interest.', `Interest on the loan is charged first; only ${r(2 * SHARE)} is left to share.`],
      [r(SHARE), 'Left out the interest Pooja receives.', 'Pooja gets the interest as a lender and the share as a partner.'],
    ],
  }),
  mcq('hw', 4, {
    concept: 'c7', difficulty: 'complex',
    prompt: 'Which of these would you expect to find in the accounts of a company but not in those of an LLP?',
    hints: ['Which word belongs to shares?'],
    working: [['Compare the claims', 'A company’s owners hold shares; an LLP’s partners make a contribution.']],
    explanation: 'Only a company has shares, so only a company can pay a dividend on them.',
    right: 'Dividend declared on shares', at: 3,
    wrong: [
      ['Profit of a body that is a separate legal person', 'Thought an LLP is not a separate legal person.', 'Both are legal persons, so this is found in both.'],
      ['Owners whose liability is limited', 'Thought partners of an LLP have unlimited liability.', 'Limited liability is found in both.'],
      ['A balance sheet at the end of the year', 'Thought an LLP prepares no balance sheet.', 'Every form of business can show a balance sheet; an LLP must prepare yearly accounts.'],
    ],
  }),
  mcq('hw', 5, {
    concept: 'c2', difficulty: 'easy',
    prompt: 'Which of these questions is answered by the conceptual framework and not by an Act?',
    hints: ['Look for a question about meaning.'],
    working: [['Sort the questions', 'A form, a penalty and a filing date are fixed by law. The meaning of an element is a concept.']],
    explanation: 'The definitions of the elements of financial statements are part of the conceptual framework.',
    right: 'What makes an amount a liability?', at: 1,
    wrong: [
      ['In what form is a company’s balance sheet shown?', 'Took a legal form for a concept.', 'Schedule III to the Companies Act fixes this form.'],
      ['What is the penalty for not keeping books?', 'Took a penalty for a concept.', 'Only law can impose a penalty.'],
      ['By what date must an LLP file its accounts?', 'Took a filing date for a concept.', 'The date is fixed under the LLP Act.'],
    ],
  }),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:0${n}`);
const ids = (...names: string[]) => names.map((n) => `${T}.${n}`);

const ladder = [
  lessonLevel(T, 1, 'Four sources, four forms'),
  cardsLevel(T, 2, 'Key ideas'),
  questionLevel(T, 3, 'recognition', 'Name the framework or form', 10, 0.8, { difficulty: ['easy'], handwrittenIds: hw(5) }),
  questionLevel(T, 4, 'practice', 'The four frameworks', 8, 0.7, { conceptIds: ['c1', 'c2', 'c3', 'c4', 'c5'], difficulty: ['easy', 'medium'], handwrittenIds: hw(1, 2) }),
  questionLevel(T, 5, 'guided', 'Forms of organisation', 6, 0.7, { conceptIds: ['c6', 'c7'], difficulty: ['easy', 'medium'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Law, standards and regulators', 6, 0.7, { templateIds: ids('legal-role', 'institutional-role', 'law-regulation-or-standard', 'conceptual-use') }),
  questionLevel(T, 7, 'complex', 'Two statements and matched pairs', 8, 0.7, { difficulty: ['complex'], handwrittenIds: hw(3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 10, 0.7, { difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge', 10, 0.6, { difficulty: ['medium', 'complex'] }),
];

const glossary = [
  { term: 'Framework of accounting', definition: 'The shared ideas and rules that guide how items are recognised, measured, presented and disclosed.' },
  { term: 'Conceptual framework', definition: 'The aims, definitions and qualities on which financial statements and accounting standards rest.' },
  { term: 'Legal framework', definition: 'Acts, and rules under them, that affect the books and statements of an organisation.' },
  { term: 'Institutional framework', definition: 'The standards that professional institutes develop for financial and cost accounting.' },
  { term: 'Regulatory framework', definition: 'Directions of the regulator of a market or sector that affect accounts and reports.' },
  { term: 'Accounting standard', definition: 'A statement of how a kind of item is recognised, measured and disclosed.' },
  { term: 'Cost Accounting Standard', definition: 'A standard for cost statements and cost records, developed by the Institute of Cost Accountants of India.' },
  { term: 'Schedule III', definition: 'The part of the Companies Act, 2013 that gives the form of a company’s financial statements.' },
  { term: 'CERC', definition: 'Central Electricity Regulatory Commission, which sets the terms for tariffs of power supplied across States.' },
  { term: 'IRDAI', definition: 'Insurance Regulatory and Development Authority of India, the regulator of insurers.' },
  { term: 'PFRDA', definition: 'Pension Fund Regulatory and Development Authority, the regulator of pension funds.' },
  { term: 'Partnership deed', definition: 'The written agreement of the partners of a firm. Where it is silent, the Act of 1932 applies.' },
  { term: 'Profit and Loss Appropriation Account', definition: 'The account of a partnership that divides the net profit among the partners.' },
  { term: 'Contribution', definition: 'What the partners of an LLP put into it.' },
  { term: 'Statement of Account and Solvency', definition: 'A yearly statement that an LLP prepares under the LLP Act, 2008.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Four frameworks of accounting and forms of organisation',
    theory: true,
    summary:
      'Where the rules behind a set of accounts come from: basic concepts, Acts, the standards of professional institutes and the directions of regulators. Then how a sole proprietorship, a partnership firm, an LLP and a company differ in their capital, their division of profit and their yearly statements.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
