/**
 * A35 Bills of exchange, renewal, retirement, accommodation and insolvency: the topic pack. Time and days, what the
 * drawer records as a bill moves on, renewal after part payment, retirement under rebate, accommodation bills with
 * shared proceeds, a second bill that pays the first, and an acceptor who cannot pay.
 */
import { forMonths, renewedBill, secondBill } from '@/engine/accounting/bills';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A35';

const concepts: Concept[] = [
  { id: 'c1', title: 'Due dates and days of discount', oneLiner: 'The time runs from date or from acceptance; add three days, then look at the holidays.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Held, discounted, endorsed or sent', oneLiner: 'Where the bill is decides whose account is credited, and who asks for money if it fails.', links: ['c1', 'c3', 'c7'] },
  { id: 'c3', title: 'Renewal after a part payment', oneLiner: 'Old bill and noting charges, less what is paid now, plus interest on the rest.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Retirement under rebate', oneLiner: 'Paying early earns a rebate for the months that the bill still had to run.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Accommodation bills', oneLiner: 'No sale stands behind them. Proceeds and discount are shared, and so is the full bill.', links: ['c6'] },
  { id: 'c6', title: 'Two bills between two parties', oneLiner: 'Bills drawn on each other, or a second bill that pays the first.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Insolvency of a party', oneLiner: 'Every unpaid bill becomes a claim. The estate pays a part, and the rest is a bad debt.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Rohan and Kavita, sharing 2 : 1. Checked by hand in the pack test. */
export const ONE = { bill: 30_000, discount: 900 } as const;
export const TWO = { bill: 45_000, discount: 1350 } as const;
export const SHARE = 2 / 3;
const whole = (x: number) => Math.round(x);
const sent1 = whole((ONE.bill - ONE.discount) * (1 - SHARE));
export const NEXT = secondBill(ONE.bill, TWO.bill, TWO.discount, SHARE);
export const PAISE = 40;
const owed = whole(NEXT.owed);
export const DIVIDEND = (owed * PAISE) / 100;

/** The renewal in the second table. */
export const OLD = { bill: 40_000, noting: 200, paid: 10_200, rate: 12, months: 3 } as const;
export const NEW = renewedBill(OLD.bill + OLD.noting, OLD.paid, OLD.rate, OLD.months);
const rest = OLD.bill + OLD.noting - OLD.paid;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Three bills on the same customer are dishonoured: one in hand, one discounted, and one sent to the bank for collection. For which of them does the bank take money out of the drawer’s account, apart from charges?',
    hints: ['For which bill had the bank already paid the drawer?'],
    working: 'The bank paid for the discounted bill only. It recovers that money. For the bill sent for collection it had paid nothing.',
    explanation: 'Only for the discounted bill. For the others the bill itself is written back to the account of the customer.',
    choices: [
      ['For the discounted bill and the one sent for collection', 'Treated collection like discounting.', 'A bank that collects pays only after the customer has paid.', 'key'],
      'For the discounted bill only',
      ['For all three, since the customer is the same', 'Looked at the customer in place of the holder.', 'What matters is who held the bill and who had paid for it.'],
      ['For none, because the customer must pay the bank', 'Forgot that the drawer signed the bill.', 'The drawer answers to the bank, and claims from the customer.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the worked example Rohan kept ${r(ONE.bill - ONE.discount - sent1)} of the first proceeds. How much must Rohan find for the first bill on its due date?`,
    hints: ['The bank collects the full bill.'],
    working: `Two-thirds of ${r(ONE.bill)} = ${r(20_000)}: the money kept, ${r(19_400)}, and two-thirds of the discount, ${r(600)}.`,
    explanation: `${r(20_000)}, which is two-thirds of the full bill.`,
    choices: [
      [r(19_400), 'Returned only what was received.', 'Then nobody would have paid Rohan’s part of the discount.', 'key'],
      [r(30_000), 'Took the whole bill.', 'Kavita had the use of one-third of the money.'],
      [r(10_000), 'Took the part of Kavita.', 'Rohan kept two-thirds.'],
      r(20_000),
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know already**',
      'A bill is a written order to pay. The seller draws it, and the buyer accepts it and so promises to pay on a fixed day. The drawer can keep it, discount it, endorse it to a creditor, or send it to the bank for collection.',
      '',
      '**First, the date**',
      '- **After date** runs from the date of the bill. **After sight** runs from the day of acceptance.',
      '- Months are calendar months. If the last month has no such date, its last day is taken.',
      '- Add three days of grace. A bill payable at sight or on demand has none.',
      '- If the result is a public holiday, the bill falls due on the business day before. A holiday declared suddenly is usually taught the other way: the next business day.',
      '',
      '**Discount by days.** A bank that counts days charges from the day after discounting up to the due date: amount × rate × days ÷ 365.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The bill is dishonoured: entries of the drawer, noting charges included',
      head: ['Where the bill was', 'Entry', 'Who paid the noting charges'],
      rows: [
        ['In hand', 'Customer Dr. To Bills Receivable, To Bank (noting)', 'The drawer'],
        ['Discounted', 'Customer Dr. To Bank', 'The bank, which recovers them'],
        ['Endorsed', 'Customer Dr. To Supplier', 'The supplier, who claims them'],
        ['Sent for collection', 'Customer Dr. To Bills for Collection, To Bank (noting)', 'The bank, which recovers them'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The books of the others.** Each party claims from the one who gave the bill to that party.',
      '- The supplier who holds an endorsed bill: Drawer Dr. To Bills Receivable, To Bank (noting).',
      '- The acceptor: Bills Payable Dr., Noting Charges Dr. To Drawer.',
      '',
      '**A bill given in full settlement.** Suppose a bill of ₹ 20,000 was endorsed to settle a debt of ₹ 21,000. If the bill fails, the discount of ₹ 1,000 is usually taken back, and the supplier is owed ₹ 21,000 and the noting charges. The drawer enters: Customer Dr. (bill and noting), Discount Received Dr. To Supplier.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'More time, or less: renewal and retirement',
    steps: [
      { title: 'Renewal: bring the debt back', md: `The old bill is cancelled. A bill of ${r(OLD.bill)} with noting charges of ${r(OLD.noting)} gives a debt of ${r(OLD.bill + OLD.noting)}.` },
      { title: 'Renewal: take off what is paid now', md: `The customer pays ${r(OLD.paid)}. The rest is ${r(rest)}.` },
      { title: 'Renewal: add interest', md: `At ${OLD.rate}% for ${OLD.months} months: ${r(rest)} × ${OLD.rate}% × ${OLD.months} ÷ 12 = ${r(NEW - rest)}. New bill: **${r(NEW)}**. If the interest is paid in cash, the new bill is for ${r(rest)} only.` },
      { title: 'Retirement: count the months left', md: `A bill of ${r(60_000)} at 5 months is paid after 2 months. Three months are left.` },
      { title: 'Retirement: give the rebate', md: `At 8%: ${r(60_000)} × 8% × 3 ÷ 12 = ${r(forMonths(60_000, 8, 3))}. The customer pays ${r(60_000 - forMonths(60_000, 8, 3))}. The rebate is a cost of the holder and an income of the acceptor.` },
      { title: 'Insolvency: claim everything', md: 'Bring every unpaid bill of the acceptor back to the account: discounted, endorsed, in hand, due or not yet due. Add noting charges and the open balance. The estate pays a dividend on the total, and the rest is a bad debt.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: bills between two friends in business',
    md: [
      `Rohan and Kavita both need money. Rohan draws a bill for ${r(ONE.bill)} on Kavita, who accepts it. No goods are sold. Rohan discounts it and loses ${r(ONE.discount)}. They share everything 2 : 1.`,
      `**Sharing:** proceeds ${r(ONE.bill - ONE.discount)}. Rohan sends Kavita one-third, ${r(sent1)}. In Rohan’s books Kavita is debited with ${r(sent1)} and with ${r(ONE.discount / 3)} of the discount, together ${r(ONE.bill / 3)}.`,
      '',
      `**On the due date** Rohan should send ${r(whole(NEXT.ownPartOfFirst))}, but has no money. Rohan accepts a second bill, for ${r(TWO.bill)}. Kavita discounts it and loses ${r(TWO.discount)}, and pays the first bill of ${r(ONE.bill)}.`,
      `**Sharing again:** two-thirds of ${r(TWO.bill - TWO.discount)} is ${r(whole((TWO.bill - TWO.discount) * SHARE))}. Of this, ${r(whole(NEXT.ownPartOfFirst))} covers Rohan’s part of the first bill. Kavita sends the remaining **${r(whole(NEXT.remitted))}**.`,
      '',
      `**Then Rohan becomes insolvent.** Rohan owes Kavita ${n(whole(NEXT.ownPartOfFirst))} + ${n(whole(NEXT.remitted))} + ${n(TWO.discount * SHARE)} of discount = ${r(owed)}. That is two-thirds of the second bill, as it must be. The estate pays ${PAISE} paise in the rupee: ${r(DIVIDEND)}. Kavita has to pay the bank ${r(TWO.bill)} and loses **${r(owed - DIVIDEND)}**.`,
    ].join('\n'),
    table: {
      caption: 'Rohan’s account in the books of Kavita',
      head: ['Particulars', 'Dr ₹', 'Cr ₹'],
      rows: [
        ['To Bills Payable (first bill)', n(ONE.bill), '—'],
        ['By Bank and Discount (one-third received)', '—', n(ONE.bill / 3)],
        ['By Bills Receivable (second bill)', '—', n(TWO.bill)],
        ['To Bank (sent) and Discount', n(whole(NEXT.remitted + TWO.discount * SHARE)), '—'],
        ['To Bank (second bill dishonoured)', n(TWO.bill), '—'],
        ['By Bank (dividend)', '—', n(DIVIDEND)],
        ['By Bad Debts', '—', n(owed - DIVIDEND)],
        ['Total', n(ONE.bill + whole(NEXT.remitted + TWO.discount * SHARE) + TWO.bill), n(ONE.bill / 3 + TWO.bill + owed)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Rules for accommodation bills**',
      '- The entries for drawing, accepting and discounting are those of any other bill. The sharing of proceeds and discount is added to them.',
      '- The due date is found as for any other bill. The Negotiable Instruments Act gives three days of grace to every bill that is not payable on demand, at sight or on presentment, and makes no exception for accommodation bills. If a problem gives another rule, follow the problem.',
      '- One bill may serve one party only. Then that party takes all the money and bears all the discount.',
      '- Two parties may draw on each other at the same time. Each discounts one bill and meets the other.',
      '- The bank does not care who had the money. Whoever has signed must pay.',
      '',
      '**Contingent liability.** Until a discounted or endorsed bill is met, the drawer may have to pay it. This is shown in a note to the balance sheet, not as a debt.',
      '',
      '**Bad Debts and Deficiency.** The unpaid part is a bad debt in the books of the one who is owed. In the books of the insolvent, it goes to Deficiency Account.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the drawer still answer for a bill that somebody else has accepted?**',
      'A bank or a supplier takes a bill because of the names on it. The drawer has signed as well, and has received value for passing the bill on. If the acceptor does not pay, the holder can turn to the drawer, and the drawer to the acceptor.',
      '',
      'This makes a bill easy to pass on, like money. It also explains why accommodation bills are dangerous: two weak names can hold each other up for some time, and then fall together.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'After date and after sight: from when does the time run?', 'After date: from the date of the bill. After sight: from the day of acceptance.', 'Drawn 1 May, accepted 6 May, two months after sight: 6 July, with grace 9 July.', 'Counting an after-sight bill from the date of drawing.'),
  card('c1', 'The due date falls on 2 October. When must the bill be paid?', 'On the business day before, normally 1 October.', 'Holiday known in advance: go back. Grace is added first.', 'Moving to 3 October.'),
  card('c1', 'For how many days does the bank charge discount?', 'From the day after discounting to the due date, days of grace included.', 'Discounted 2 April, due 13 June: 28 + 31 + 13 = 72 days.', 'Taking the whole term of the bill.'),
  card('c2', 'A bill sent for collection is dishonoured. Entry?', 'Customer Dr. To Bills for Collection. Noting charges paid by the bank: Customer Dr. To Bank.', 'The bank had paid nothing for the bill.', 'Crediting Bank with the bill, as if it had been discounted.'),
  card('c2', 'Which bills make a contingent liability?', 'Those discounted or endorsed and not yet due.', 'Discounted ₹ 30,000 and endorsed ₹ 12,000, both running: ₹ 42,000.', 'Including bills in hand or sent for collection.'),
  card('c2', 'An endorsed bill is dishonoured, and the supplier paid the noting charges. Entry of the drawer?', 'Customer Dr. To Supplier, with bill and noting charges.', 'Bill ₹ 12,000 and noting ₹ 150: ₹ 12,150.', 'Crediting Bills Receivable, which the bill left long ago.'),
  card('c2', 'An endorsed bill had settled a larger debt, and is dishonoured. What does the drawer owe the supplier?', 'The bill, the discount that is taken back, and the noting charges.', 'Bill ₹ 20,000 for a debt of ₹ 21,000, noting ₹ 150: ₹ 21,150.', 'Crediting the supplier with the bill and noting charges only.'),
  card('c2', 'An endorsed bill is dishonoured. Entry of the supplier who holds it?', 'Drawer Dr. To Bills Receivable, To Bank (noting charges).', 'The supplier claims from the party who gave the bill.', 'Debiting the acceptor, who owes the supplier nothing for goods.'),
  card('c3', 'Amount of the new bill on renewal', 'Old bill + noting − paid now + interest on the rest for the new term.', '40,000 + 200 − 10,200 + 900 = ₹ 30,900.', 'Charging interest on the part that is paid at once.'),
  card('c3', 'Entries of the drawer on renewal', 'Customer Dr. To Bills Receivable; Customer Dr. To Interest; Bank Dr. and Bills Receivable Dr. To Customer.', 'Three steps: old bill out, interest in, money and new bill received.', 'Changing the date on the old bill without any entry.'),
  card('c4', 'Rebate on a bill retired early', 'Amount × rate × months still to run ÷ 12.', '₹ 60,000 at 8% with 3 months left: ₹ 1,200.', 'Using the months that have passed.'),
  card('c4', 'Entry of the acceptor who retires a bill', 'Bills Payable Dr. To Bank, To Rebate Received.', 'Bill 60,000: Bank 58,800, Rebate 1,200.', 'Debiting Bills Payable with the money paid only.'),
  card('c5', 'What is an accommodation bill?', 'A bill accepted without a debt behind it, so that one or both parties can raise money from a bank.', 'Two traders share the proceeds 2 : 1.', 'Taking the acceptor for a customer.'),
  card('c5', 'Does an accommodation bill have days of grace?', 'Yes. The Act gives them to every bill not payable on demand, at sight or on presentment.', 'Drawn 1 May for three months: due 4 August.', 'Making an exception that the Act does not make.'),
  card('c5', 'Who bears the discount on an accommodation bill?', 'Those who use the money, in the ratio in which they share it.', 'Discount ₹ 900, sharing 2 : 1: ₹ 600 and ₹ 300.', 'Leaving all of it with the drawer.'),
  card('c5', 'How much must the drawer send before the due date?', 'The drawer’s share of the full bill.', 'Bill ₹ 30,000, share two-thirds: ₹ 20,000.', 'Sending back only the money that was kept.'),
  card('c6', 'A second bill pays the first. What is sent to the party who accepted it?', 'That party’s share of the new proceeds, less that party’s share of the first bill.', '29,100 − 20,000 = ₹ 9,100.', 'Sending the whole share and forgetting the first bill.'),
  card('c6', 'Two parties draw on each other. Who pays which bill?', 'Each pays the bill that each has accepted, that is, the one drawn by the other.', 'Asha’s bill on Dev is paid by Dev.', 'Letting each pay the bill drawn.'),
  card('c7', 'What belongs to the claim against an insolvent acceptor?', 'All unpaid bills, also those not yet due, noting charges and the open balance.', '₹ 30,000 + ₹ 20,000 + ₹ 150 + ₹ 4,850 = ₹ 55,000.', 'Claiming only the bill that has just been dishonoured.'),
  card('c7', 'Bad Debts or Deficiency?', 'Bad Debts in the books of the creditor. Deficiency in the books of the insolvent.', '40 paise on ₹ 30,000: ₹ 12,000 paid, ₹ 18,000 lost.', 'Writing Bad Debts in the books of the insolvent.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Asha discounts two bills on the same day at the same rate. Both are for ₹ 50,000 and were drawn on that day at three months. The first is payable after date. The second is payable after sight and will be accepted only a week later. For which does the bank wait longer?',
    hints: ['When does the time of each bill begin?'],
    working: 'After date: the time begins today. After sight: it begins a week later, on acceptance.',
    explanation: 'For the second, by about a week, because its three months begin only when it is accepted.',
    choices: [
      ['For the first, which has the days of grace', 'Gave days of grace to one bill only.', 'Both kinds have three days of grace.', 'key'],
      ['For neither, as both run for three months', 'Looked at the length and not at the start.', 'The start of the two terms differs.'],
      'For the second, which starts to run later',
      ['For the first, which was drawn earlier', 'Read the dates wrongly.', 'Both were drawn on the same day.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Dev owes ₹ 24,000 on a bill that falls due today. Dev offers either to accept a new bill for ₹ 24,720 at three months, or to pay ₹ 24,000 with money borrowed at 15% a year for three months. Which costs Dev less, and by how much?',
    hints: ['What is the cost of the loan for three months?'],
    working: 'New bill: ₹ 720 of interest, which is 12% a year. Loan: ₹ 24,000 × 15% × 3 ÷ 12 = ₹ 900. Difference ₹ 180.',
    explanation: 'The renewal is cheaper by ₹ 180. It charges 12% a year against 15%.',
    choices: [
      'The renewal, by ₹ 180',
      ['The renewal, by ₹ 2,880', 'Took a full year of interest on the loan.', 'The loan would run for three months only.', 'key'],
      ['The loan, by ₹ 180', 'Turned the comparison round.', 'The loan costs ₹ 900, and the renewal ₹ 720.'],
      ['The loan, by ₹ 720', 'Forgot the interest on the loan.', 'Borrowed money costs 15% a year.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Asha holds a bill of ₹ 80,000 with three months still to run. The acceptor offers to retire it now under a rebate of 9% a year. The bank would discount the same bill at 8% a year, by months. Asha needs the money today. Which is better for Asha, looking at the money received?',
    hints: ['Work out both deductions for three months.'],
    working: 'Retirement: ₹ 80,000 × 9% × 3 ÷ 12 = ₹ 1,800, so ₹ 78,200. Bank: ₹ 1,600, so ₹ 78,400.',
    explanation: 'The bank pays ₹ 200 more. But then Asha stays liable until the bill is met, while a retired bill is finished.',
    choices: [
      ['Retirement, which brings ₹ 200 more', 'Took the higher rate for the higher receipt.', 'The rate is a deduction, so the higher rate brings less.', 'key'],
      ['Both bring the same amount of money', 'Took both rates as equal.', 'Rates of 9% and 8% give ₹ 1,800 and ₹ 1,600.'],
      ['The bank, which brings ₹ 800 more', 'Took the difference for a full year.', 'Only three months are left.'],
      'The bank, which brings ₹ 200 more',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Dev accepted a bill of ₹ 36,000 for the sole benefit of Asha, who discounted it for ₹ 35,100 and kept the money. Before the due date Asha becomes insolvent and pays 25 paise in the rupee. What does this cost Dev?',
    hints: ['Who has to pay the bank?', 'How much should Asha have sent to Dev?'],
    working: 'Dev pays the bank ₹ 36,000 and claims all of it from Asha, who bears the whole discount. Dividend ₹ 9,000; loss ₹ 27,000.',
    explanation: 'Dev loses ₹ 27,000, though Dev never had any of the money.',
    choices: [
      ['Nothing, since Dev never had any of the money', 'Thought that the bank must look to the user of the money.', 'Dev has signed the bill, and the bank may claim it from Dev.', 'key'],
      '₹ 27,000, the part of ₹ 36,000 that Asha does not pay',
      ['₹ 26,325, the part of ₹ 35,100 that Asha does not pay', 'Claimed only the money received by Asha.', 'Asha must find the full bill, because all the discount is Asha’s.'],
      ['₹ 13,500, half of the part that Asha does not pay', 'Shared the bill equally.', 'It served Asha alone.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Asha and Dev draw bills of ₹ 40,000 on each other for the same term. Each discounts the bill drawn at the same rate and keeps the money. On the due date Asha cannot pay. What is the position of Dev?',
    hints: ['Which bill has Dev accepted, and which has Dev drawn?'],
    working: 'Dev must pay the bill drawn by Asha, ₹ 40,000. The bank also returns the bill that Asha accepted, and Dev, as its drawer, must pay ₹ 40,000 more.',
    explanation: 'Dev pays ₹ 80,000 to the banks and has a claim of ₹ 40,000 on Asha. Dev’s own bill was a debt of Dev in any case.',
    choices: [
      ['Dev pays ₹ 40,000 and has no claim on Asha', 'Saw only the bill that Dev accepted.', 'As drawer, Dev also answers for the bill that Asha accepted.', 'key'],
      ['Dev pays nothing, as the two bills cancel', 'Set the bills off against each other.', 'They are held by banks, which are not parties to the bargain.'],
      'Dev pays ₹ 80,000 and claims ₹ 40,000 from Asha',
      ['Dev pays ₹ 80,000 and claims ₹ 80,000 from Asha', 'Claimed Dev’s own bill as well.', 'Dev has had the money of the bill that Dev drew, and owes for one bill.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a bill that does not go to plan'),
  cardsLevel(T, 2, 'Cards: time, entries and sharing'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['A35.true-time-and-days', 'A35.true-renewal-and-retirement', 'A35.tf-insolvency', 'A35.due-date-after-sight'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries, step by step', 8, 0.7, {
    templateIds: ['A35.credited-when-a-bill-moves-on', 'A35.match-party-and-entry-on-dishonour', 'A35.match-event-and-entry-of-the-acceptor', 'A35.contingent-liability-for-bills', 'A35.debt-back-after-an-endorsed-bill-fails'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Discount, renewal and retirement', 10, 0.7, {
    templateIds: ['A35.discount-for-the-days-left', 'A35.new-bill-after-part-payment', 'A35.paid-to-retire-three-bills', 'A35.credited-when-a-bill-moves-on'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Accommodation and insolvency', 10, 0.7, {
    templateIds: ['A35.money-sent-before-the-due-date', 'A35.two-bills-drawn-on-each-other', 'A35.dividend-on-the-whole-claim', 'A35.money-sent-from-the-proceeds'],
  }),
  questionLevel(T, 8, 'complex', 'Long stories', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'After sight', definition: 'Payable a fixed time after the drawee has accepted the bill.' },
  { term: 'Days of grace', definition: 'Three days added to the term of a bill that is not payable at sight or on demand.' },
  { term: 'Noting charges', definition: 'The fee of a notary for recording that a bill was dishonoured. The acceptor bears it.' },
  { term: 'Bills for Collection', definition: 'An account for bills handed to the bank only to be collected.' },
  { term: 'Renewal', definition: 'Cancelling a bill and accepting a new one, usually with interest for the extra time.' },
  { term: 'Retirement', definition: 'Paying a bill before its due date, by agreement with the holder.' },
  { term: 'Rebate', definition: 'The reduction for paying a bill early. An income of the acceptor and a cost of the holder.' },
  { term: 'Accommodation bill', definition: 'A bill accepted without any debt, so that one or both parties can raise money on it.' },
  { term: 'Contingent liability', definition: 'A debt that arises only if something happens, such as the failure of the acceptor of a discounted bill.' },
  { term: 'Dividend from an estate', definition: 'The part of each rupee that an insolvent person’s estate pays to those who are owed.' },
  { term: 'Deficiency Account', definition: 'The account in which an insolvent person records the debts that cannot be paid.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M2',
    unitTitle: 'Bills of exchange, consignment and joint venture',
    title: 'Bills of exchange: renewal, retirement, accommodation and insolvency',
    summary:
      'Due dates after date and after sight, holidays, and discount by days; bills held, discounted, endorsed and sent for collection, and what happens on dishonour; contingent liability; renewal after a part payment with interest; retirement under rebate; accommodation bills with shared proceeds and discount; a second bill that pays the first; and the insolvency of an acceptor.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
