/**
 * U20 Audit of schools, hospitals and hotels: the topic pack, a theory topic with small sums. One idea runs through it:
 * find a record of the service that the cashier does not keep, and work out from it what the income should be.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U20';

const concepts: Concept[] = [
  { id: 'c1', title: 'Where the audit of an institution starts', oneLiner: 'Constitution, minutes, budget and internal control come before the figures.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'School fees, tested from the roll', oneLiner: 'Pupils times fee, less approved concessions, is what the books should show.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Funds, grants and deposits', oneLiner: 'Whose money is it, and what may it be used for?', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Expenses and assets', oneLiner: 'Really there, needed, approved, and in the right place.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Income of a hospital', oneLiner: 'From the register of patients to the bill, and from the store to the pharmacy’s sales.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'The rooms of a hotel', oneLiner: 'Occupancy times rate, less approved discounts and free nights.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Kitchen, banquets, staff and tickets', oneLiner: 'Compare what was used, or who came, with what was billed.', links: ['c4', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A school wants to know whether all its fees were recorded. Where should the test begin?',
    hints: ['Where would a pupil turn up whose fee was never recorded?'],
    working: 'A fee that was not recorded is missing in the ledger, the cash book and the bank. The pupil still sits in class and stands on the roll. So the test runs from the roll to the ledger.',
    explanation: 'At the roll of pupils, which the teachers keep.',
    choices: [
      'At the roll of pupils, which the teachers keep',
      ['At the fee ledger, which the cashier keeps', 'Started from what was recorded.', 'What was never recorded cannot be found there.', 'key'],
      ['At the bank statement, which the bank keeps', 'Started from the money that came in.', 'Stolen fees never reached the bank.'],
      ['At the pay sheet, which the office keeps', 'Started from an expense.', 'It says nothing about pupils.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A hotel has 50 rooms at ₹ 2,000. In a month of 30 days, 60% of the rooms were occupied, and 20 of these nights were given free with approval. What room income is to be expected?',
    hints: ['First the nights, then the money.'],
    working: 'Nights used: 50 × 30 × 60% = 900. Less 20 free nights: 880. 880 × ₹ 2,000 = ₹ 17,60,000.',
    explanation: '880 paid nights at ₹ 2,000 give ₹ 17,60,000.',
    choices: [
      ['₹ 18,00,000', 'Took the free nights as paid.', '20 nights brought nothing, with approval.', 'key'],
      ['₹ 29,60,000', 'Took all rooms as occupied.', 'Only 60% of the rooms were used.'],
      '₹ 17,60,000',
      ['₹ 12,00,000', 'Counted the empty rooms.', '40% of the rooms stood empty. The other 60% bring income.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Services leave no goods behind**',
      'When a shop sells a shirt, the shirt is gone and the stock shows it. When a school gives a lesson, a hospital a bed or a hotel a night, nothing is missing the next morning. If the money goes into a private pocket, the books look perfect.',
      '',
      'So the auditor looks for a **second record**, kept by somebody who does not touch the money, and works out from it what the income should be:',
      '- school: the **roll of pupils**, kept by the teachers;',
      '- hospital: the **register of patients**, kept by the nurses;',
      '- hotel: the **occupancy report**, kept by the housekeeping.',
      '',
      '**Where to start**',
      '- **Constitution:** a trust deed, the rules of a society, an Act, or the memorandum of a company. It says what the money is for, who decides, and who appoints the auditor. A charity may need an audit under the income-tax law as well.',
      '- **Minutes** of the governing body: fees, concessions, large purchases, investments.',
      '- **Budget:** where nobody watches a profit, the budget is the main check on spending.',
      '- **Internal control:** who receives the money, who records it, who approves a discount? These should be three people.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**A school: income**',
      '- **Fees:** pupils on the roll × fee, less approved concessions, compared with the books. Follow up fees that are still owed, and fees paid in advance (a liability).',
      '- **Concessions and fines:** each one approved or waived by the person whom the rules name.',
      '- **Admission fees:** many schools take them to the capital fund. The decision of the governing body counts.',
      '- **Caution money:** a deposit and thus a **liability**. Before it goes back, dues to the school and the hostel are settled.',
      '- **Grants:** compare the letter of sanction, the bank and the use. The money is tied to its purpose.',
      '- **Gifts and endowments:** receipts, letters of the givers, separate investment. The income of a prize fund pays the prizes.',
      '',
      '**A school: expenses and assets**',
      '- **Salaries** are the largest cost. Compare the pay sheet with appointments, attendance and bank accounts. Provident fund and tax taken off the pay are paid over in time.',
      '- **Library, laboratory, sports goods:** registers and counts, with approval of losses.',
      '- **Buildings:** a new wing is an asset, a repair is an expense.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: three houses, one method',
    md: [
      '**A school.** The fee is ₹ 3,000 a quarter. There are 400 pupils, and 10 of them are freed from all fees with approval. Expected for the year: 390 × 4 × ₹ 3,000 = **₹ 46,80,000**. The books show ₹ 45,60,000. The gap of **₹ 1,20,000** is the fee of ten pupils for a year. Who are they?',
      '',
      '**A hospital.** The pharmacy sells at cost plus 25%. Stock at the start ₹ 3,00,000, bought ₹ 20,00,000, used on the wards ₹ 2,00,000, stock at the end ₹ 5,00,000. Cost of what was sold: ₹ 16,00,000. Sales expected: ₹ 16,00,000 × 125% = **₹ 20,00,000**. The books show ₹ 19,40,000, so **₹ 60,000** needs an explanation.',
      '',
      '**A hotel.** The housekeeping made up 1,250 rooms in June, and the desk billed 1,200 nights at ₹ 3,000. The manager approved 15 free nights, and staff on night duty used 10. So 1,250 − 1,200 − 15 − 10 = 25 nights are open: **₹ 75,000**.',
      '',
      'A gap is not yet a fraud. It is a question. The auditor asks, tests the answer, and reports what stays open.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**A hospital**',
      '- **Patients:** from the register of admissions to the bills. Days of stay × approved rate. On 31 March, treatment given and not yet billed is income of the year, and advances are set against it.',
      '- **Free treatment and discounts:** approved by the person whom the rules name.',
      '- **Laboratory and X-ray:** the register of tests against the fees.',
      '- **Pharmacy:** purchases, stocks, issues to the wards, and medicines out of date.',
      '- **Visiting doctors:** their share follows the agreement, and the number follows the register of the operating theatre.',
      '- **Gifts and legacies** for a purpose are kept in a fund for that purpose.',
      '- **Large equipment:** tenders, approval, and reasons if the lowest offer was not taken.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'A hotel and its relatives',
      head: ['Area', 'What the auditor compares', 'Point to watch'],
      rows: [
        ['Rooms', 'Occupancy report, guest register and laundry with the bills', 'Discounts and free nights above the power of the desk'],
        ['Advances', 'Bookings with the ledger', 'A liability until the stay, or until a cancellation lets the hotel keep them'],
        ['Restaurant and bar', 'Order slips with bills, food used with sales', 'A food cost that rises without a reason'],
        ['Banquets', 'Contract, signed count of plates, bill', 'More guests than were billed'],
        ['Shops in the lobby', 'Leases with the rent received', 'Rent due and not booked'],
        ['Stores, linen, cutlery', 'Requests, registers, counts', 'Losses that nobody approved'],
        ['Casual workers', 'Daily list, gate record, wage sheet', 'Names of people who were not there'],
        ['Travel agency', 'Tickets sold with the statements of the airlines', 'Only the commission is income of an agent'],
        ['Cinema, amusement park', 'Stubs or turnstile with tickets sold', 'Seats taken without a ticket'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why start from the roll and not from the receipts?**',
      'You want to know whether every guest at a wedding got a sweet box. You could look at the empty boxes in the bin. Each of them belonged to somebody, so all seems well. But a guest who got nothing left no box.',
      '',
      'Ask at the entrance for the **list of guests**, and go from name to name. Now the missing box shows.',
      '',
      'It is the same with income. Receipts prove that recorded money is real. The list of those who should have paid proves that **nothing is missing**. For income, start from the list. For expenses, where the danger is that something was invented, turn round and start from the books.',
    ].join('\n'),
  },
];

/** Figures of the worked example, checked in the tests. */
export const HOUSES = {
  school: { fee: 3000, pupils: 400, free: 10, booked: 4_560_000, gap: 120_000 },
  pharmacy: { open: 300_000, bought: 2_000_000, wards: 200_000, close: 500_000, rate: 25, booked: 1_940_000, gap: 60_000 },
  hotel: { slept: 1250, billed: 1200, free: 15, staff: 10, tariff: 3000, gap: 75_000 },
};

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'First papers in the audit of an institution', 'Trust deed or rules, minutes, budget, and a description of the internal control.', 'The deed allows spending on girls’ education only.', 'Starting with the vouchers.'),
  card('c1', 'Why does a budget matter more in a charity?', 'Nobody watches a profit, so the budget is the main check on spending.', 'Travel: budget ₹ 2 lakh, spent ₹ 7 lakh. Why?', 'Treating a gap from the budget as an error in the books.'),
  card('c2', 'Fees to be expected', 'Pupils on the roll × fee, less approved concessions.', '390 paying pupils × 4 × ₹ 3,000 = ₹ 46,80,000.', 'Forgetting pupils who joined or left during the year.'),
  card('c2', 'Fees received in advance', 'A liability, because the lessons are still to be given.', 'Paid in March for the year from April.', 'Booking them as income in March.'),
  card('c2', 'Concession in fees', 'Income given up. Each one needs approval by the person whom the rules name.', 'The principal frees 10 pupils, and the minutes list them.', 'Accepting the list of the billing clerk.'),
  card('c3', 'Caution money', 'A deposit that is paid back when the pupil leaves and all dues are settled: a liability.', '600 pupils × ₹ 2,500 = ₹ 15 lakh.', 'Taking it to income.'),
  card('c3', 'Grant for a purpose', 'It may be used only as sanctioned. What is unspent is shown as such.', '₹ 40 lakh for a science block: no salaries out of it.', 'Showing the unspent part as a surplus.'),
  card('c3', 'Endowment', 'Money given to last. Only its income is spent, for the purpose named.', 'The interest on ₹ 5 lakh pays a yearly prize.', 'Spending the money itself.'),
  card('c4', 'Test for invented teachers', 'Pay sheet against appointment letters, attendance register and bank accounts.', 'Three names, one bank account.', 'Being content with a signed pay sheet.'),
  card('c4', 'Asset or expense in a hospital?', 'New and lasting: an asset. Keeping up what is there: an expense.', 'New beds: asset. Paint for old beds: expense.', 'Booking a new theatre under repairs.'),
  card('c5', 'Ward income', 'Days of stay × approved rate, less approved free days.', '1,000 days × ₹ 1,200 less 40 free days = ₹ 11,52,000.', 'Starting from the bills.'),
  card('c5', 'Sales of a hospital pharmacy', 'Cost of what left the store for patients, plus the profit on cost.', 'Cost ₹ 16 lakh + 25% = ₹ 20 lakh.', 'Counting medicines used on the wards as sold.'),
  card('c5', 'A visiting doctor’s share', 'Rate from the agreement, number from the register of the operating theatre.', 'Paid for 48 operations, 41 on the register.', 'Taking the number from the doctor’s own bill.'),
  card('c6', 'Room income to be expected', 'Rooms × days × occupancy × rate, less approved discounts and free nights.', '50 × 30 × 60% = 900 nights.', 'Taking all rooms as occupied.'),
  card('c6', 'Housekeeping report', 'It shows which beds were slept in, and is kept by people who do not touch the money.', '1,250 rooms made up, 1,200 billed.', 'Comparing the desk’s bills with the desk’s own list.'),
  card('c6', 'Advance for a room', 'A liability until the guest has stayed, or until the hotel may keep it after a cancellation.', 'Paid in March for May.', 'Taking it to income at once.'),
  card('c7', 'Food cost as a test', 'Food used by guests ÷ usual food cost in % gives the sales to be expected.', '₹ 6 lakh ÷ 30% = ₹ 20 lakh.', 'Multiplying by the rate in place of dividing.'),
  card('c7', 'Casual workers', 'Compare the wage sheet with the daily list of the department, the gate and the number of guests.', '40 names on an empty Monday.', 'Looking only at the total of the wages.'),
  card('c7', 'Income of a travel agency', 'As an agent it earns the commission and not the price of the ticket.', 'Tickets ₹ 90 lakh at 5%: income ₹ 4.5 lakh.', 'Showing ₹ 90 lakh as income.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A trust deed says that the trust shall run schools for deaf children. The trust bought a cinema and calls it a good investment. What should the auditor do?',
    hints: ['Which paper decides what the trust may do with its money?'],
    working: 'The deed names the purpose and usually the kinds of investment allowed. The auditor reads its clause on investments, asks for the decision of the trustees, and reports if the purchase goes beyond the deed.',
    explanation: 'See whether the deed allows such an investment, and report if it does not.',
    choices: [
      ['Accept it, as long as the cinema makes a profit', 'Let the profit decide.', 'The deed decides, whether the cinema pays or not.', 'key'],
      ['Ask the trust to show films for deaf children there', 'Tried to make the purchase fit.', 'The auditor reports on what was done.'],
      ['Value the cinema at a low figure, to be careful', 'Turned to a question that comes later.', 'First it has to be settled whether the purchase was allowed.'],
      'Read what the deed says on investments, and report a breach of it',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A school received ₹ 30 lakh from the State for a library building. By 31 March it has spent ₹ 11 lakh on it. How is the rest of ₹ 19 lakh shown?',
    hints: ['May the school spend it on anything else?'],
    working: 'The money is tied to the library building. It is kept in a fund for this purpose, or shown as a grant not yet used, until it is spent or returned.',
    explanation: 'As an unspent grant, tied to the building.',
    choices: [
      ['As a surplus of the year', 'Treated tied money as free.', 'The school may use it only for the library building.', 'key'],
      'As an unspent grant, tied to the building',
      ['As a loan taken from the State', 'Took a grant for a loan.', 'It is repaid only if the terms are not kept.'],
      ['As fees received in advance', 'Mixed up two kinds of receipt.', 'No pupil has paid this money.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A hospital pays a visiting surgeon 40% of each operation fee of ₹ 25,000. In June it paid ₹ 5,20,000. The register of the operating theatre lists 46 operations by this surgeon. By how much is the payment too high?',
    hints: ['What is the share for one operation?'],
    working: 'Share for one operation: ₹ 25,000 × 40% = ₹ 10,000. For 46 operations: ₹ 4,60,000. Paid: ₹ 5,20,000. The payment is too high by ₹ 60,000, which is the share for six operations.',
    explanation: '₹ 5,20,000 − 46 × ₹ 10,000 = ₹ 60,000.',
    choices: [
      ['Nothing', 'Accepted the amount as paid.', 'The register supports only 46 operations.'],
      ['₹ 1,50,000', 'Took the full fee for the six operations.', 'The surgeon gets 40% of the fee.', 'key'],
      '₹ 60,000',
      ['₹ 90,000', 'Took the share of the hospital.', 'The hospital keeps 60%. The payment to the surgeon is the question.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In a hotel, sales of the bar fell by a fifth, while purchases of drinks and the stock stayed the same as last year. Prices were not changed. What does this suggest?',
    hints: ['Where did the drinks go?'],
    working: 'The same quantity left the store as last year, and yet it brought less money. So drinks were served without a bill, given away, or taken.',
    explanation: 'Drinks left the store without being billed.',
    choices: [
      'Drinks left the store without being billed',
      ['Guests drank a fifth less than last year', 'Explained the sales alone.', 'Then purchases would be lower, or the stock higher.', 'key'],
      ['The hotel paid too little for its drinks', 'Looked at the price of buying.', 'It would not lower the sales.'],
      ['The stock was counted too high at the end', 'Turned the effect round.', 'Then even more drinks would have left the store, and sales should have been higher.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A hospital trust took the lowest of three offers for beds, at ₹ 18 lakh. The offer came a week after the closing date, and the two others had been opened by then. Is the auditor satisfied, as the price was the lowest?',
    hints: ['What could the late bidder have known?'],
    working: 'After the two offers had been opened, their prices could be passed on. The late bidder then had only to stay just below them. A tender works only if nobody knows the others’ prices, so the auditor asks who accepted the late offer and why.',
    explanation: 'No, the late bidder may have known the other prices.',
    choices: [
      ['Yes, the lowest price is what a tender is for', 'Looked only at the result.', 'A tender has to be fair, or future prices will suffer.', 'key'],
      ['Yes, a week is a short time for so many beds', 'Excused the delay.', 'The other bidders kept the date.'],
      'No, the late bidder may have known the other prices',
      ['No, a trust has to take the offer in the middle', 'Invented a rule.', 'As a rule the lowest suitable offer is taken.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Governing body', definition: 'The group of people who decide for a school, hospital or trust, such as trustees or a managing committee.' },
  { term: 'Concession (in fees)', definition: 'A reduction of a fee, or freedom from it, given to a pupil or patient with approval.' },
  { term: 'Caution money', definition: 'A deposit that a pupil pays on joining and gets back on leaving, less anything still owed.' },
  { term: 'Endowment fund', definition: 'Money given to an institution to last for good, of which only the income is spent.' },
  { term: 'Sanction letter (of a grant)', definition: 'The paper in which the giver of a grant states the amount, the purpose and the conditions.' },
  { term: 'Accession register', definition: 'The list in which a library enters each book that it gets, with a number of its own.' },
  { term: 'Legacy', definition: 'Money or property left to an institution by the will of a person who has died.' },
  { term: 'Tariff (of a hotel)', definition: 'The list of the approved prices of the rooms.' },
  { term: 'Occupancy', definition: 'The share of the rooms of a hotel that were used on a day or over a period.' },
  { term: 'Room night', definition: 'One room used for one night.' },
  { term: 'Food cost', definition: 'The cost of the food used for guests, often stated as a share of the restaurant’s sales.' },
  { term: 'Casual worker', definition: 'A person hired and paid by the day, without a permanent job.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M8',
    unitTitle: 'Auditing of different types of undertakings',
    title: 'Audit of schools, hospitals and hotels',
    summary: 'How to test the income of a house that sells services: fees from the roll, ward and pharmacy income from registers and stocks, room income from occupancy. Then tied funds, grants and deposits, salaries and other expenses, assets, and what to report.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: income that leaves no goods behind',
    cards: 'Cards: school, hospital, hotel',
    know: ['Papers, funds and tests', ['tf-where-to-start', 'match-paper-and-use', 'true-of-funds-and-grants', 'match-item-and-test'], [1]],
    practise: ['Registers and dangers', ['true-of-hospital-income', 'match-danger-and-control', 'where-does-the-receipt-go']],
    guided: ['What should the income be?', ['fees-that-the-roll-promises', 'room-income-from-occupancy', 'where-does-the-receipt-go']],
    medium: ['Fees, spending and the front desk', ['a-question-on-fees', 'true-of-expenses-and-assets', 'at-the-front-desk'], [2, 4]],
    more: ['Pharmacy and kitchen', ['sales-the-pharmacy-should-show', 'restaurant-sales-from-food-cost', 'at-the-front-desk']],
    complexWritten: [3, 5],
  }),
  glossary,
});
