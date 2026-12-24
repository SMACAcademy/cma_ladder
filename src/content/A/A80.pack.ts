/**
 * A80 Accounts of an electricity company: the topic pack. The law and the regulators, deposits of consumers, contributions and
 * grants, depreciation, equity and loan for the tariff, the annual fixed cost, and the financial statements.
 */
import { loanInterest, released, returnOnEquity, securityDeposit } from '@/engine/accounting/electricityAccounts';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A80';

const concepts: Concept[] = [
  { id: 'c1', title: 'The law and the regulators', oneLiner: 'The Electricity Act, 2003, with a commission for the centre and one for each state.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Security deposits of consumers', oneLiner: 'Money held against unpaid bills. A liability that earns interest for the consumer.', links: ['c1', 'c3', 'c7'] },
  { id: 'c3', title: 'Contributions and grants', oneLiner: 'Money towards an asset that is not repaid. It goes to income with the depreciation.', links: ['c2', 'c4', 'c7'] },
  { id: 'c4', title: 'Depreciation for the tariff', oneLiner: 'Straight line at rates of the regulations, up to 90% of cost, without owned land.', links: ['c3', 'c5', 'c6'] },
  { id: 'c5', title: 'Equity and loan at 70 : 30', oneLiner: 'Up to 30% of the cost earns the return on equity. The rest earns interest.', links: ['c1', 'c4', 'c6'] },
  { id: 'c6', title: 'Fixed cost, fuel and incentive', oneLiner: 'Capacity charge for five fixed costs, energy charge for fuel, a reward for extra units.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Financial statements', oneLiner: 'The form of the Companies Act, with some lines that only this business has.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** A power station of Tejomay Power, in lakhs of rupees. */
export const S = { cost: 10_000, land: 400, added: 800, loan: 5600, dep: 5, roe: 15, interest: 10, om: 600, wc: 69 } as const;
export const depreciation = ((S.cost - S.land + S.added / 2) * S.dep) / 100;
export const equityReturn = returnOnEquity(S.cost * 0.3, S.added, S.roe);
export const loan = loanInterest(S.loan, S.added, depreciation, S.interest);
export const fixedCost = equityReturn + loan.interest + depreciation + S.om + S.wc;
/** A shop with a load of 10 kW, billed every 30 days. */
export const deposit = securityDeposit({ kw: 10, loadFactor: 50, days: 75, tariff: 8 });
/** A line of ₹ 500 lakh with a contribution of ₹ 200 lakh and a life of 25 years. */
export const toIncome = released(200, 500, 20);

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose Tejomay Power had paid ₹ 4,500 lakh of its first ₹ 10,000 lakh with equity. What would the return on equity for the year be?',
    hints: ['How much of the equity counts?'],
    working: 'Equity counts up to 30% of the cost, so nothing changes: 3,120 × 15% = ₹ 468 lakh.',
    explanation: 'The other ₹ 1,500 lakh counts as a loan and earns interest at the lower rate.',
    choices: [
      ['₹ 693 lakh', 'Counted all the equity.', 'Equity above 30% of the capital cost is treated as a loan.', 'key'],
      ['₹ 675 lakh', 'Took 15% of ₹ 4,500 lakh.', 'The limit is 30% of the cost.'],
      '₹ 468 lakh',
      ['₹ 450 lakh', 'Used the equity at the start of the year.', 'The return is on the average, with 30% of the new works.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Why is ₹ 400 lakh of the capital cost of Tejomay Power left out when depreciation is worked out?',
    hints: ['Which asset does not wear out?'],
    working: 'It is the cost of land that the company owns.',
    explanation: 'Land on lease is different. Its cost is written off, as the right to use it comes to an end.',
    choices: [
      ['It is the salvage value', 'Mixed up land and salvage value.', 'The salvage value sets the limit of 90%, not the base.', 'key'],
      'It is land owned by the company',
      ['It was paid with a loan', 'Looked at where the money came from.', 'Depreciation does not depend on how an asset was paid for.'],
      ['It was added during the year', 'Mixed up land and new works.', 'New works are depreciated from the time when they are in use.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A price that someone else fixes**',
      'A shop decides its prices itself. An electricity company often cannot. Everybody needs its product, and in most places only one line leads to the house. So a public body fixes the price, called the **tariff**. It looks at the cost of the company, and this is why accounts matter so much here.',
      '',
      '**The law.** The **Electricity Act, 2003** is in force. It replaced the Indian Electricity Act, 1910, the Electricity (Supply) Act, 1948 and the Electricity Regulatory Commissions Act, 1998.',
      '- The **Central Commission** regulates the tariff of central power stations and of transmission between states.',
      '- A **State Commission** fixes what consumers pay in its state.',
      '- The **Appellate Tribunal** hears appeals.',
      '',
      '**A look back.** Older books show electricity accounts on the double account system, with one account for capital and one general Balance Sheet, and a limit called clear profit. This is history. Today the Companies Act, 2013 gives the form.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Security deposits**',
      'Consumers use electricity first and pay later. The supplier may ask for a deposit (section 47 of the Act). A typical rule covers the use of one billing cycle and 45 more days:',
      '',
      '**Deposit = load × load factor × 24 hours × (billing cycle + 45 days) × tariff**',
      '',
      `A shop with a load of 10 kW, a load factor of 50%, bills every 30 days and a tariff of ₹ 8 a unit: 10 × 50% × 24 = 120 units a day, 120 × 75 × 8 = ₹ ${n(deposit)}.`,
      '',
      'The deposit is a **liability**. The supplier pays interest at the bank rate or more, as the State Commission lays down. In the accounts the interest is an expense. When it is set against a bill, the sale is still shown in full.',
      '- Received: Bank Dr., to Security Deposit.',
      '- Interest due: Interest Expense Dr., to Interest Accrued on Security Deposit.',
      '- Set against a bill: Interest Accrued on Security Deposit Dr., to Sale of Electricity.',
      '',
      '**Contributions and grants**',
      'A new consumer may have to pay for a part of the line. The State may give a grant for a substation. This money is **not repaid**. It is kept as capital reserve, and each year a part goes to income in step with the depreciation.',
      `A line costs ₹ 500 lakh, consumers pay ₹ 200 lakh, and it lasts 25 years. Depreciation is ₹ 20 lakh a year, and 20 × 200 ÷ 500 = ₹ ${toIncome} lakh goes to income. The company may also deduct the contribution from the cost of the line. The profit is the same. If a question describes another practice of the company, follow the question.`,
      '',
      'Some schemes give a **loan that turns into a grant** when the company has met certain conditions. Until then it stays a loan.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Two kinds of money from consumers',
      head: ['Question', 'Security deposit', 'Service line contribution'],
      rows: [
        ['What is it for?', 'Unpaid bills', 'Cost of the line'],
        ['Is it returned?', 'Yes, when supply ends', 'No'],
        ['Does it earn interest?', 'Yes', 'No'],
        ['Where does it stand?', 'Liabilities', 'Reserves and Surplus'],
        ['Does it become income?', 'Never', 'Year by year with depreciation'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How a tariff is built**',
      'The Central Commission’s regulations for the years 2024 to 2029 give a coal-fired station a tariff in two parts.',
      '',
      '**1. Capacity charge.** It recovers the **annual fixed cost**: return on equity, interest on loan, depreciation, interest on working capital, and operation and maintenance.',
      '**2. Energy charge.** It recovers the fuel.',
      '',
      '- **Equity and loan.** The ratio is 70 : 30. Equity above 30% of the cost counts as loan. If there is less equity, the actual equity counts. Grants are left out.',
      '- **Return on equity** is on the average equity of the year. The rate depends on the kind of station and on its age. A question states it.',
      '- **Interest on loan** is on the average loan. The repayment of the year is taken as equal to the **depreciation**.',
      '- **Depreciation** is by the straight-line method, up to 90% of the cost. Owned land is left out. For IT equipment the limit is 100%. The rates that the Central Commission notifies are used in the **accounts** too, and not the useful lives in Schedule II of the Companies Act, 2013.',
      '- **Working capital** follows rules, such as receivables for 45 days.',
      '- An **incentive** in paise is paid for units above the normative plant load factor.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: annual fixed cost of a power station of Tejomay Power',
    md: [
      'All figures are in ₹ lakh. On 1 April 2025 the capital cost is 10,000, with 400 for owned land. Equity is 30%. The loan still outstanding is 5,600. During the year new works of 800 are allowed. The question gives these rates: return on equity 15%, interest 10%, depreciation 5% on the average cost. Operation and maintenance 600, interest on working capital 69.',
      '',
      `Depreciation: 9,600 at the start, 10,400 at the end, average 10,000. 10,000 × 5% = ${n(depreciation)}.`,
      `Return on equity: 3,000 at the start, 3,000 + 800 × 30% = 3,240 at the end, average 3,120. 3,120 × 15% = ${n(equityReturn)}.`,
      `Interest: 5,600 + 800 × 70% − 500 = ${n(loan.closing)} at the end, average 5,630. 5,630 × 10% = ${n(loan.interest)}.`,
    ].join('\n'),
    table: {
      caption: 'Annual fixed cost, 2025-26 (₹ lakh)',
      head: ['Part', 'Amount'],
      rows: [
        ['Return on equity', n(equityReturn)],
        ['Interest on loan', n(loan.interest)],
        ['Depreciation', n(depreciation)],
        ['Operation and maintenance', n(S.om)],
        ['Interest on working capital', n(S.wc)],
        ['**Annual fixed cost**', `**${n(fixedCost)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The financial statements**',
      'An electricity company uses the form of Schedule III of the Companies Act, 2013, like other companies. Watch these lines:',
      '- Security deposits of continuing consumers: non-current liabilities.',
      '- Interest on these deposits: a current liability if it will be paid or credited within twelve months, as is usual. If a question says nothing about when it is due, many answers place it beside the deposits as non-current. State your reason.',
      '- Balance of contributions and grants: Reserves and Surplus, if the capital reserve method is used.',
      '- Plant, lines, transformers and meters: property, plant and equipment.',
      '',
      '**Replacing an asset.** The old asset leaves the books. What it is still worth there, less the scrap, is a loss. The full cost of the new asset is capital expenditure.',
      '',
      '**Other business.** A supplier that also earns money in another way, say by letting out its poles, keeps separate accounts for it (section 51).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the tariff not simply use the real loans and the real equity?**',
      'Equity earns more than a loan. If every rupee of equity earned the higher rate, a company would do well to pay for everything with equity, and all consumers would pay for this choice. With a limit of 30% there is nothing to be gained.',
      'The same thought stands behind the rule on repayment. Consumers pay depreciation through the tariff. This money is there to repay the loan, so the loan for the tariff falls by it, even if the company does something else with the money.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Law on electricity companies', 'The Electricity Act, 2003. It replaced the Acts of 1910, 1948 and 1998.', 'Accounts: Companies Act, 2013.', 'Using the double account system today.'),
  card('c1', 'Who fixes the tariff?', 'Central Commission: central stations and transmission between states. State Commission: consumers in the state.', 'Appeals go to the Appellate Tribunal.', 'Letting the company fix its price freely.'),
  card('c2', 'Security deposit of a consumer', 'Load × load factor × 24 × (billing cycle + 45 days) × tariff, where the rule covers 45 extra days.', '10 kW, 50%, 75 days, ₹ 8: ₹ 72,000.', 'Leaving out the billing cycle.'),
  card('c2', 'Interest on security deposits', 'An expense of the supplier, at the bank rate or more. It can be set against the next bill.', '₹ 72,000 at 8% for 6 months: ₹ 2,880.', 'Deducting it from sales.'),
  card('c2', 'Prepaid meter', 'The consumer pays first, so no security for bills may be asked for.', 'Section 47 of the Act.', 'Asking for a deposit all the same.'),
  card('c3', 'Service line contribution', 'Money of consumers towards a line. Not repaid. To income in step with depreciation.', '20 × 200 ÷ 500 = ₹ 8 lakh a year.', 'Taking all of it to income at once.'),
  card('c3', 'Two ways to show a grant for an asset', 'Keep it apart and release it with the depreciation, or deduct it from the cost. The profit is the same.', '20 − 8 = 12, or 300 ÷ 25 = 12.', 'Doing both at once.'),
  card('c4', 'Depreciable value for the tariff', '90% of the cost, without owned land. IT equipment: 100%.', '(7,200 − 200) × 90% = 6,300.', 'Leaving the land in.'),
  card('c4', 'Rates of depreciation in the accounts', 'Those notified by the Central Commission. They are used for the tariff and for the accounts.', 'Part B of Schedule II of the Companies Act lets a regulator’s lives come first.', 'Taking the useful lives of the Companies Act.'),
  card('c4', 'Weighted average rate of depreciation', 'Total depreciation ÷ total cost without owned land × 100.', '70 ÷ 1,000 = 7%.', 'Taking the simple average of the rates.'),
  card('c5', 'Debt-equity ratio for the tariff', '70 : 30. Equity above 30% counts as loan. Lower equity counts as it is.', 'Cost 1,000, equity 400: 300 counts.', 'Raising a low equity to 30%.'),
  card('c5', 'Return on equity', 'Average equity of the year × rate.', '3,120 × 15% = 468.', 'Using the equity at the end.'),
  card('c5', 'Interest on loan for the tariff', 'Average loan × weighted average rate. Repayment = depreciation.', '(5,600 + 5,660) ÷ 2 × 10% = 563.', 'Using the real repayment.'),
  card('c6', 'Five parts of the annual fixed cost', 'Return on equity, interest on loan, depreciation, interest on working capital, operation and maintenance.', '468 + 563 + 500 + 69 + 600 = 2,200.', 'Adding the fuel.'),
  card('c6', 'Capacity charge and energy charge', 'Capacity charge: fixed cost. Energy charge: fuel.', 'No units made: no energy charge.', 'Putting maintenance into the energy charge.'),
  card('c6', 'Incentive', 'Paise for each unit above the normative plant load factor.', '1,000 lakh extra units × 60 paise = ₹ 600 lakh.', 'Paying it on all units.'),
  card('c7', 'Deposits and contributions in the Balance Sheet', 'Deposits: liabilities. Contributions not yet released: Reserves and Surplus.', 'One is owed, the other is not.', 'Putting both on one line.'),
  card('c7', 'Interest due on security deposits', 'Payable within twelve months: current liability. The deposits themselves are non-current.', 'Year to March, credited in June: current.', 'Leaving out the reason when the question gives no date.'),
  card('c7', 'Replacing an asset', 'Old asset: value in the books less scrap is a loss. New asset: capital expenditure in full.', 'Book value 400, scrap 136: loss 264.', 'Capitalising only the higher price.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A family thinks that the tariff of its electricity supplier is too high. Which body fixed this tariff?',
    hints: ['It is supply to consumers within one state.'],
    working: 'The State Commission fixes the retail tariff.',
    explanation: 'The commission hears the public before it decides. Its order can be taken to the Appellate Tribunal.',
    choices: [
      ['The Central Commission', 'Took the body for central stations and lines between states.', 'Consumers of a state fall under its own commission.', 'key'],
      ['The board of directors of the supplier', 'Thought of an ordinary company.', 'The supplier can only ask for a tariff.'],
      ['The Appellate Tribunal', 'Took the body that hears appeals.', 'It acts only after a commission has decided.'],
      'The State Commission',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A supplier held deposits of ₹ 600 lakh throughout 2025-26 at 7% interest. The interest is credited to the bills of the next year. What does the Balance Sheet on 31 March 2026 show for these consumers?',
    hints: ['The interest is owed as well.'],
    working: 'Interest: 600 × 7% = 42. Owed in total: 600 + 42 = ₹ 642 lakh.',
    explanation: 'The deposits of ₹ 600 lakh are non-current for consumers who stay. The interest of ₹ 42 lakh is due soon.',
    choices: [
      ['A liability of ₹ 600 lakh only', 'Left out the interest.', 'It has accrued for the year and is owed.', 'key'],
      'Liabilities of ₹ 642 lakh in total',
      ['A liability of ₹ 558 lakh', 'Deducted the interest.', 'The supplier owes the interest on top.'],
      ['An asset of ₹ 642 lakh', 'Turned the relation round.', 'The money belongs to the consumers.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A new station cost ₹ 6,000 lakh, of which a government grant paid ₹ 1,000 lakh. The company has equity of ₹ 2,000 lakh and loans of ₹ 3,000 lakh. The ratio of 70 : 30 is applied to the cost without the grant. How much equity counts for the tariff?',
    hints: ['Take the grant off first.'],
    working: '(6,000 − 1,000) × 30% = ₹ 1,500 lakh. The actual equity of 2,000 is higher.',
    explanation: 'The owners earn no return on money that the State has given.',
    choices: [
      ['₹ 1,800 lakh', 'Left the grant in.', 'A grant is no part of the capital structure.', 'key'],
      ['₹ 2,000 lakh', 'Took the actual equity.', 'It is above 30%.'],
      '₹ 1,500 lakh',
      ['₹ 900 lakh', 'Took 30% of the loans.', 'The 30% is of the cost.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The annual fixed cost of a station is ₹ 2,400 lakh and its fuel costs ₹ 1.80 for each unit. How much do its buyers pay in a year in which it was fully available and they took 1,500 lakh units?',
    hints: ['One part does not depend on the units.'],
    working: '2,400 + 1,500 × 1.80 = 2,400 + 2,700 = ₹ 5,100 lakh.',
    explanation: 'With twice the units the bill would rise by the fuel only.',
    choices: [
      ['₹ 2,700 lakh', 'Took the energy charge only.', 'The capacity charge is paid as well.', 'key'],
      '₹ 5,100 lakh',
      ['₹ 4,320 lakh', 'Multiplied the fixed cost by the price of fuel.', 'The fuel price goes with the units.'],
      ['₹ 2,400 lakh', 'Took the capacity charge only.', 'The buyers also pay for the fuel.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'On 1 October 2025 a supplier puts a line into use that cost ₹ 900 lakh. Consumers paid ₹ 360 lakh towards it. It lasts 30 years. By how much does the line lower the profit of 2025-26, if the contribution is released with the depreciation?',
    hints: ['The line was in use for six months.'],
    working: 'Depreciation: 900 ÷ 30 × 6 ÷ 12 = 15. Released: 15 × 360 ÷ 900 = 6. Net: 15 − 6 = ₹ 9 lakh.',
    explanation: 'It is the depreciation on the ₹ 540 lakh that the supplier paid itself.',
    choices: [
      ['₹ 15 lakh', 'Left out the income from the contribution.', 'It covers the share of the consumers.', 'key'],
      ['₹ 18 lakh', 'Took a whole year.', 'The line was in use from October only.'],
      ['₹ 6 lakh', 'Took the part that was released.', 'It raises the profit. The net cost is asked for.'],
      '₹ 9 lakh',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the accounts of an electricity company'),
  cardsLevel(T, 2, 'Cards: deposits, contributions and tariff'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, { templateIds: ['A80.match-terms', 'A80.place-in-the-balance-sheet', 'A80.part-of-the-tariff', 'A80.tf-contributions'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A80.interest-on-a-deposit', 'A80.release-of-a-contribution', 'A80.depreciable-value', 'A80.loan-for-the-tariff', 'A80.annual-fixed-cost'] }),
  questionLevel(T, 5, 'guided', 'Tariff figures, step by step', 8, 0.7, { templateIds: ['A80.security-deposit', 'A80.balance-of-the-contribution', 'A80.return-on-equity', 'A80.interest-on-working-capital'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Law and rules', 10, 0.7, { templateIds: ['A80.true-on-the-law', 'A80.true-on-equity-and-loan', 'A80.place-in-the-balance-sheet', 'A80.loss-on-a-replaced-asset'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'Deposits, assets and charges', 10, 0.7, { templateIds: ['A80.incentive-for-extra-units', 'A80.return-on-equity', 'A80.loss-on-a-replaced-asset', 'A80.security-deposit'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Tariff', definition: 'Price of electricity, or of carrying it, as fixed or approved by a commission.' },
  { term: 'Distribution licensee', definition: 'Company with a licence to supply electricity to consumers in an area.' },
  { term: 'Load factor', definition: 'Average use of electricity as a percentage of the full load.' },
  { term: 'Unit', definition: 'One kilowatt-hour (kWh): the use of 1 kW for one hour.' },
  { term: 'Security deposit', definition: 'Money of a consumer that a supplier holds against unpaid bills.' },
  { term: 'Service line contribution', definition: 'Payment of a consumer towards the cost of a line. It is not returned.' },
  { term: 'Capital cost', definition: 'Cost of a station or line that the commission accepts as the base of the tariff.' },
  { term: 'Normative', definition: 'Taken from a rule and not from the books of the company.' },
  { term: 'Return on equity', definition: 'What the tariff allows the owners on their part of the capital cost.' },
  { term: 'Annual fixed cost', definition: 'Five costs that do not depend on the units made, recovered by the capacity charge.' },
  { term: 'Capacity charge', definition: 'Part of a tariff that pays for a station being ready to work.' },
  { term: 'Energy charge', definition: 'Part of a tariff that pays for the fuel used.' },
  { term: 'Plant load factor', definition: 'Units made as a percentage of what the station could make at full capacity.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M4',
    unitTitle: 'Accounts of banking, electricity and insurance companies',
    title: 'Accounts of an electricity company',
    summary:
      'What is special in the accounts of companies that make or supply electricity. The law and the regulators, security deposits and contributions of consumers, depreciation, equity and loan for the tariff, the annual fixed cost, and the lines to watch in the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
