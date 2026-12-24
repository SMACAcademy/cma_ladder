/**
 * A35 word templates: time and days (c1), the account credited as a bill moves on (c2), renewal and retirement in the
 * books of both parties (c3, c4), accommodation bills (c5) and insolvency (c7).
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A36.shared';

// ---------------------------------------------------------------- c1: time

const TIME_FACTS: Fact[] = [
  fact('A bill payable after sight runs from the day on which it is accepted.', 'A bill payable after sight runs from the day on which it is drawn.', 'The drawee has to see the bill first. For a bill after date, the date of the bill counts.'),
  fact('A bill payable at sight has no days of grace.', 'A bill payable at sight has three days of grace.', 'It is payable as soon as it is shown to the drawee.'),
  fact('A due date on a public holiday moves to the business day before it.', 'A due date on a public holiday moves to the business day after it.', 'The holiday is known in advance, so the drawee can pay a day earlier.'),
  fact('A term in months is counted in calendar months, long or short.', 'A term in months is counted as thirty days for each month.', 'Two months from 9 March end on 9 May, whatever number of days lies between.'),
  fact('A term in days leaves out the day on which the bill is dated.', 'A term in days includes the day on which the bill is dated.', 'The counting begins on the next day.'),
  fact('Discount is charged for the time from discounting to the due date.', 'Discount is charged for the time from drawing to the due date.', 'The bank waits for its money only during that time.'),
  fact('A bill of 30 November for three months ends its term on the last day of February.', 'A bill of 30 November for three months ends its term on the second day of March.', 'February has no 30th, so the last day of the month is taken. Days of grace come after it.'),
  fact('Days of grace are added before looking whether the due date is a holiday.', 'Days of grace are added after looking whether the due date is a holiday.', 'Only the final date matters for the holiday rule.'),
];

const trueTime = factTemplate({
  id: 'A35.true-time-and-days', conceptId: 'c1', difficulty: 'easy', about: 'the time for which a bill runs', facts: TIME_FACTS,
  hints: ['When does the time begin, and which day is looked at in the end?'],
});

// ---------------------------------------------------------------- c2: the account credited

const credited = classifyTemplate<'receivable' | 'bank' | 'supplier' | 'collection'>({
  id: 'A35.credited-when-a-bill-moves-on',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    receivable: { label: 'Bills Receivable', means: 'Bills Receivable is credited when a bill that was in the drawer’s hands leaves them.' },
    bank: { label: 'Bank', means: 'Bank is credited when the drawer has to pay, or the bank takes money back.' },
    supplier: { label: 'The supplier’s account', means: 'The supplier is credited when a bill given to the supplier has failed, and the debt to the supplier returns.' },
    collection: { label: 'Bills for Collection', means: 'Bills for Collection is credited when the fate of a bill sent to the bank for collection is known.' },
  },
  ask: 'Which account does the drawer credit with the amount of the bill?',
  hints: ['Where was the bill just before this event?'],
  items: [
    item('A bill kept by the drawer is dishonoured on its due date.', 'receivable', 'bank', 'The bill was in hand. The customer is debited again.'),
    item('A bill in hand is cancelled, and the customer accepts a new one.', 'receivable', 'collection', 'The old bill disappears from the bills in hand. The new one is a second entry.'),
    item('The customer pays a bill two months early, and the drawer allows a rebate.', 'receivable', 'bank', 'The whole bill leaves. Bank is debited with the money and Rebate with the allowance.'),
    item('The drawer hands a bill to the bank, which will only collect it.', 'receivable', 'bank', 'The bill moves from the bills in hand to Bills for Collection. No money has come.'),
    item('The bank buys a bill from the drawer for slightly less than its amount.', 'receivable', 'bank', 'The bill is discounted. Bank and Discount are debited, together with the full amount.'),
    item('A discounted bill is not met by the customer.', 'bank', 'receivable', 'The bank takes the money back from the drawer. The bill had left Bills Receivable earlier.'),
    item('A customer fails on a bill for which the bank had paid the drawer in advance.', 'bank', 'collection', 'The bank had paid when the bill was discounted, and now recovers its money.'),
    item('The bank reports that a bill it had discounted came back unpaid.', 'bank', 'collection', 'The bank debits the drawer in its books. In the drawer’s books, Bank is credited.'),
    item('A bill endorsed to a supplier is not met by the customer.', 'supplier', 'receivable', 'The supplier has not been paid after all, and is a creditor again.'),
    item('The supplier returns a bill that the customer has refused to pay.', 'supplier', 'bank', 'The debt that the bill had settled comes back.'),
    item('A bill that had been passed on to pay for goods is dishonoured.', 'supplier', 'receivable', 'The seller of those goods is owed the money again.'),
    item('The customer pays a bill that the bank was asked to collect.', 'collection', 'receivable', 'Bank is debited. The bill had been moved to Bills for Collection when it was sent.'),
    item('A bill sent to the bank for collection comes back unpaid.', 'collection', 'bank', 'The bank had paid nothing for it, so Bank is not touched. The customer is debited.'),
    item('The bank writes that it has received the money for a bill it was collecting.', 'collection', 'receivable', 'Bank is debited and the bill leaves Bills for Collection.'),
  ],
});

const everyParty = matchTemplate({
  id: 'A35.match-party-and-entry-on-dishonour',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Asha drew a bill on Dev, who accepted it. Dev does not pay, and the bill is noted. Match each case with the entry for the bill and the noting charges.',
  heads: ['Whose books, and where the bill was', 'Entry'],
  pairs: [
    ['Asha, who had kept the bill', 'Dev Dr. To Bills Receivable, To Bank'],
    ['Asha, who had discounted the bill', 'Dev Dr. To Bank'],
    ['Asha, who had endorsed the bill to Rohan', 'Dev Dr. To Rohan'],
    ['Asha, who had sent the bill to the bank for collection', 'Dev Dr. To Bills for Collection, To Bank'],
    ['Rohan, who had received the bill from Asha and kept it', 'Asha Dr. To Bills Receivable, To Bank'],
    ['Rohan, who had received the bill from Asha and discounted it', 'Asha Dr. To Bank'],
    ['Dev, who had accepted the bill', 'Bills Payable Dr., Noting Charges Dr. To Asha'],
  ],
  hints: ['Each party claims from the one who gave the bill to that party. Who holds the bill, and who has paid money for it?'],
});

// ---------------------------------------------------------------- c3 and c4: renewal and retirement

const EARLY_FACTS: Fact[] = [
  fact('A rebate on retirement is an income of the acceptor.', 'A rebate on retirement is an income of the drawer.', 'The acceptor pays less than the bill, as a reward for paying early.'),
  fact('Interest on renewal is an expense of the acceptor.', 'Interest on renewal is an expense of the drawer.', 'The acceptor keeps the money longer and pays for the time.'),
  fact('A renewal cancels the old bill and replaces it by a new one.', 'A renewal writes a later due date on the old bill.', 'The old bill leaves the books of both parties, and a new one is recorded.'),
  fact('A rebate depends on the time that a bill still has to run.', 'A rebate depends on the time that a bill has already run.', 'It pays for the time by which the money comes early.'),
  fact('Interest on renewal may be paid at once or included in the new bill.', 'Interest on renewal must always be included in the new bill.', 'The parties decide. A question has to say which way was chosen.'),
  fact('Noting charges are paid by the holder and recovered from the acceptor.', 'Noting charges are paid by the holder and borne by the holder.', 'The acceptor caused them by not paying.'),
  fact('A bill can be retired only if the holder agrees.', 'A bill can be retired even if the holder objects.', 'The holder has a right to the money on the due date, and to interest until then.'),
  fact('After a part payment, interest on renewal is charged on the rest of the debt.', 'After a part payment, interest on renewal is charged on the old bill in full.', 'The part that is paid is no longer lent.'),
];

const trueEarly = factTemplate({
  id: 'A35.true-renewal-and-retirement', conceptId: 'c3', difficulty: 'easy', about: 'the renewal and retirement of bills', facts: EARLY_FACTS,
  hints: ['Who gains time, and who gives up time?'],
});

const acceptorsBooks = matchTemplate({
  id: 'A35.match-event-and-entry-of-the-acceptor',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'Kavita has accepted a bill drawn by Rohan. Match each event with its entry in the books of Kavita.',
  heads: ['Event', 'Entry'],
  pairs: [
    ['Kavita accepts the bill', 'Rohan Dr. To Bills Payable'],
    ['Kavita pays the full bill on the due date', 'Bills Payable Dr. To Bank'],
    ['Kavita pays early and is allowed something off', 'Bills Payable Dr. To Bank, To Rebate Received'],
    ['Kavita does not pay, and Rohan has the bill noted', 'Bills Payable Dr., Noting Charges Dr. To Rohan'],
    ['Interest is agreed for a longer time to pay', 'Interest Dr. To Rohan'],
    ['Kavita gives a cheque for a part of the debt', 'Rohan Dr. To Bank'],
    ['Kavita, insolvent, pays a part, and Rohan loses the rest', 'Rohan Dr. To Bank, To Deficiency'],
    ['The old bill is cancelled before a new one is accepted', 'Bills Payable Dr. To Rohan'],
  ],
  hints: ['Bills Payable is debited whenever the bill comes to an end. What takes its place?'],
});

// ---------------------------------------------------------------- c5: accommodation

const FRIEND_FACTS: Fact[] = [
  fact('An accommodation bill is accepted without any sale or debt behind it.', 'An accommodation bill is accepted in settlement of goods bought.', 'It is a way to borrow from a bank on the good names of two people.'),
  fact('Discount on a shared accommodation bill is borne in the ratio of the proceeds.', 'Discount on a shared accommodation bill is borne by the drawer alone.', 'Each pays for the money that each has used.'),
  fact('Before the due date each party finds a share of the full bill.', 'Before the due date each party finds a share of the proceeds.', 'The bank collects the whole amount of the bill.'),
  fact('The acceptor must pay the bank even without having received any money.', 'The acceptor need not pay the bank without having received any money.', 'The bank paid value for the bill in good faith, and may claim from every party who signed it.'),
  fact('The drawer debits the acceptor with the money sent and the share of discount.', 'The drawer debits the acceptor with the money sent, but not the share of discount.', 'Together they make the acceptor’s share of the full bill.'),
  fact('An accommodation bill is recorded in Bills Receivable like a trade bill.', 'An accommodation bill is kept out of Bills Receivable, unlike a trade bill.', 'The entries for accepting, discounting and paying are the same. Only sharing is added.'),
  fact('If the whole benefit is for one party, that party bears all the discount.', 'If the whole benefit is for one party, the other still bears half the discount.', 'Discount follows the use of the money.'),
  fact('When both parties accept bills for each other, each must meet the bill accepted.', 'When both parties accept bills for each other, the two bills cancel each other.', 'Each bill is held by a bank, which will present it to its acceptor.'),
];

const threeFriend = statementsTemplate({
  id: 'A35.three-statements-accommodation-bills', conceptId: 'c5', difficulty: 'complex', about: 'accommodation bills', facts: FRIEND_FACTS,
  hints: ['How much does the bank collect, and who has used the money?'],
});

// ---------------------------------------------------------------- c7: insolvency

const FAIL_FACTS: Fact[] = [
  fact('A bill in hand on an insolvent acceptor is treated as dishonoured.', 'A bill in hand on an insolvent acceptor is kept as an asset until its due date.', 'It will not be paid in full, so the acceptor is debited and the claim is made now.'),
  fact('The loss from an insolvent acceptor is a bad debt of the drawer.', 'The loss from an insolvent acceptor is a deficiency of the drawer.', 'Bad debt is the word of the one who is owed. Deficiency is used in the books of the one who cannot pay.'),
  fact('In the books of the insolvent, the unpaid part goes to Deficiency Account.', 'In the books of the insolvent, the unpaid part goes to Bad Debts Account.', 'The insolvent has lost nothing by a customer. The account shows what could not be paid.'),
  fact('Noting charges are a part of the claim against the estate.', 'Noting charges are left out of the claim against the estate.', 'The acceptor owes them like the bill itself.'),
  fact('The bank recovers a discounted bill from the drawer when the acceptor fails.', 'The bank bears the loss on a discounted bill when the acceptor fails.', 'The drawer signed the bill too, and answers for it.'),
  fact('A dividend of 40 paise in the rupee leaves a bad debt of 60 per cent.', 'A dividend of 40 paise in the rupee leaves a bad debt of 40 per cent.', 'For each rupee owed, 40 paise come in and 60 paise are lost.'),
  fact('If a drawer fails, the acceptor of an accommodation bill still pays the bank.', 'If a drawer fails, the acceptor of an accommodation bill is free of the bank.', 'The acceptor has signed. The loss lies in the part that the drawer should have sent.'),
  fact('A bill met before the insolvency is not a part of the claim.', 'A bill met before the insolvency is claimed again from the estate.', 'It has been paid. Only what is still owed can be claimed.'),
];

const tfFail = tfTemplate({ id: 'A35.tf-insolvency', conceptId: 'c7', difficulty: 'easy', facts: FAIL_FACTS, hints: ['Who has signed the bill, and who is owed what?'] });

export const wordTemplates: Template[] = [trueTime, credited, everyParty, trueEarly, acceptorsBooks, threeFriend, tfFail].map((t) => twoMarks(t as Template));
