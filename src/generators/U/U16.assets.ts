/** U16 templates, first part: confirmations of debtors under SA 505 (c1), the value of debts (c2), cash and bank (c3), investments and loans given (c4). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const K = 1_000;

// ---------------------------------------------------------------- c1

const CONFIRM: Fact[] = [
  fact('The auditor chooses the customers who are asked, and posts the requests personally.', 'The client chooses the customers who are asked, and posts the requests for the auditor.', 'SA 505 wants the auditor to keep control. Otherwise letters could be held back or changed.'),
  fact('A customer sends the reply straight to the auditor.', 'A customer sends the reply to the client, who hands it on.', 'A reply that has passed through the client could have been altered.'),
  fact('A positive request asks for an answer in any case.', 'A positive request asks for an answer only if the customer disagrees.', 'It asks whether the balance is right, or which balance the customer has in the books.'),
  fact('A negative request asks for an answer only if the customer disagrees.', 'A negative request asks the customer to refuse any payment.', 'Silence counts as consent here, so it is weaker evidence than a positive reply.'),
  fact('If a customer does not answer a positive request, the auditor uses other tests.', 'If a customer does not answer a positive request, the balance is taken as confirmed.', 'Receipts in April and dispatch notes can prove the debt.'),
  fact('A reply that confirms a balance is good evidence that the debt exists.', 'A reply that confirms a balance is good evidence that the debt will be paid.', 'A customer may admit a debt and still be unable to pay it.'),
  fact('A difference reported by a customer has to be looked into.', 'A difference reported by a customer is split equally between the two books.', 'It may be a payment on its way, or an error, or a fraud.'),
  fact('If the management forbids a request, the auditor asks for the reason and tests whether it is sound.', 'If the management forbids a request, the auditor has to send it in secret.', 'A real dispute may be a good reason. If the reason is not sound, SA 505 leads to the board and to the opinion.'),
];
const confirmTrue = factTemplate({ id: 'U16.true-of-confirmations', conceptId: 'c1', difficulty: 'easy', about: 'external confirmations under SA 505', facts: CONFIRM, hints: ['The value of a reply lies in its independence from the client.'] });
const confirmTf = tfTemplate({ id: 'U16.tf-confirmations', conceptId: 'c1', difficulty: 'easy', facts: CONFIRM, hints: ['Who could change the letter on its way?'] });

const kind = classifyTemplate({
  id: 'U16.which-confirmation',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    positive: { label: 'Send a positive request', means: 'A positive request suits large, old, disputed or doubtful balances, as an answer is wanted in any case.' },
    negative: { label: 'A negative request can be enough', means: 'A negative request suits many small balances with low risk, good controls and few differences expected.' },
    other: { label: 'Use other tests, such as later receipts', means: 'Other tests take over if no reply comes, or if a reply could not be relied on.' },
    follow: { label: 'Look into the difference that was reported', means: 'A reported difference has to be explained before the balance can be accepted.' },
  },
  ask: 'What suits this case best under SA 505?',
  hints: ['Is a request still to be sent, or has one already been answered, or not?'],
  items: [
    item('Three customers owe four fifths of all trade receivables. No request has been sent yet.', 'positive', 'negative', 'The amounts are large, so silence would not be enough.'),
    item('A debt of ₹ 40 lakh is a year old, and the customer’s account has seen no movement. No request has been sent yet.', 'positive', 'other', 'An old and large balance needs a clear answer.'),
    item('Controls over sales are weak, and the auditor plans the first letters to customers.', 'positive', 'negative', 'With high risk, silence proves nothing.'),
    item('A water company has 80,000 households with small bills. Controls are strong, and hardly any difference turned up in the past.', 'negative', 'positive', 'Many small and similar balances with low risk are the case for negative requests.'),
    item('A magazine has 30,000 subscribers who owe about ₹ 300 each. Controls were tested and work well.', 'negative', 'positive', 'The balances are small, alike and of low risk.'),
    item('A customer has not answered a positive request, nor a reminder.', 'other', 'follow', 'Receipts in April, dispatch notes and orders can prove the debt.'),
    item('A government department writes that it never confirms balances to auditors.', 'other', 'positive', 'The debt has to be proved in another way.'),
    item('The auditor doubts that a customer, a firm of the sales manager’s family, would answer truthfully.', 'other', 'positive', 'A reply that cannot be relied on needs other evidence beside it.'),
    item('A customer replies: “We owe ₹ 6 lakh, not ₹ 9 lakh.”', 'follow', 'other', 'The reply has come. Now the ₹ 3 lakh have to be explained.'),
    item('A customer replies that goods for ₹ 2 lakh were sent back in February.', 'follow', 'negative', 'If this is right, a credit note is missing in the books.'),
    item('A customer replies that the balance was paid by cheque on 25 March.', 'follow', 'other', 'The cheque may have been on its way, or someone may have kept it.'),
  ],
});

const CASES: Scene[] = [
  scene('The client’s cashier offers to post the auditor’s letters to customers together with the usual mail. What should the auditor do?', 'Decline, and post the letters personally', 'Control over the letters is the heart of SA 505. Someone who has taken money from customers would hold back the letters to them.', ['Accept, since postage is a cost of the client', 'Thought of the cost.', 'The client may pay the postage, but may not handle the letters.'], ['Accept, if the cashier promises to be careful', 'Relied on a promise.', 'The danger is not a lack of care.'], ['Decline, and send no letters to customers at all', 'Gave up a strong test.', 'The auditor can post them.']),
  scene('A reply comes by e-mail from an address that does not belong to the customer’s firm. What is the right step?', 'Check the source, for instance by a call to the firm', 'SA 505 asks the auditor to follow up doubts about the reliability of a reply.', ['Accept it, as every written reply is reliable', 'Trusted the form.', 'Anyone can write an e-mail.'], ['Throw it away and treat the debt as unpaid', 'Drew a conclusion too fast.', 'The reply may be real.'], ['Forward it to the client for a signature', 'Let the client confirm its own claim.', 'The evidence has to come from outside.']),
  scene('The management asks the auditor not to write to one customer, “because we are in a legal dispute”. What does SA 505 suggest first?', 'Ask for evidence of the dispute and judge the reason', 'If it is sound, other tests are made. If not, the auditor informs those charged with governance and considers the effect on the opinion.', ['Accept the wish, since customers belong to the client alone', 'Gave up without a question.', 'Such a wish can hide a false balance.'], ['Write to the customer at once without telling the client', 'Went behind the client’s back.', 'The reason has to be examined first.'], ['Give an adverse opinion, since the client hides something', 'Took a doubt for a proof.', 'The dispute may be real.']),
  scene('A customer confirms owing ₹ 12 lakh. In April the customer is declared insolvent. What does the confirmation prove?', 'That the debt exists, but not that it can be collected', 'Existence and valuation are two claims. The insolvency calls for an allowance.', ['That the debt exists and will be collected in full', 'Took one claim for two.', 'An insolvent customer pays little or nothing.'], ['Nothing, as the customer is now insolvent', 'Rejected a true reply.', 'The debt existed on 31 March.'], ['That the sale was made in the right year', 'Read cut-off into it.', 'The date of the sale needs a test of its own.']),
  scene('Forty letters went out. Thirty-two replies agree, five report differences, three did not come. When is the test complete?', 'When all eight are explained or proved otherwise', 'Every selected balance needs evidence. The errors found also say something about the balances that were not selected.', ['Now, since four in five customers agree', 'Counted a majority.', 'The other eight may hold the errors.'], ['When eight other customers have been written to instead', 'Exchanged the difficult cases.', 'The missing ones may be the false ones.'], ['When the client has agreed to change all five balances', 'Changed the books without a reason.', 'A difference may lie in the customer’s books.']),
  scene('Balances were confirmed as on 28 February, a month before the year end. Can this be used for 31 March?', 'Yes, with tests of the sales and receipts of March', 'SA 330 allows tests at an earlier date if the time up to the year end is covered by further work.', ['Yes, without any more work, as a month is short', 'Left a gap of one month.', 'Many false entries are made just before the year end.'], ['No, as letters may only be dated 31 March', 'Invented a rule.', 'An earlier date is allowed with further tests.'], ['No, unless the customers sign a second letter', 'Asked for too much.', 'Tests of the movements are enough.']),
  scene('Why does an auditor include some customers with a nil balance in the requests?', 'To find debts or credits that the books leave out', 'A nil balance can hide an amount that was collected and kept. The test looks for what is missing.', ['To raise the number of replies that agree', 'Thought of good figures.', 'The aim is evidence.'], ['To thank customers for paying so punctually', 'Saw a courtesy.', 'An audit letter has another aim.'], ['To give the client a list for its advertising', 'Did it as a service.', 'The letters are audit evidence.']),
  scene('Which test proves best that a debt of 31 March existed, if the customer does not reply?', 'The money that the customer paid in April', 'Payment by the customer shows both that the debt was there and that it was good.', ['A copy of the invoice made by the client', 'Relied on a paper of the client.', 'The client could write an invoice for a sale that never took place.'], ['A letter of the sales manager to the auditor', 'Relied on a person inside.', 'Outside evidence is stronger.'], ['The balance of the same customer a year ago', 'Used old figures.', 'They say nothing of this year’s sales.']),
  scene('An auditor fears that customers sign confirmation letters without looking at their books. Which kind of letter helps most?', 'One in which the customer has to fill in the amount', 'An empty line forces the customer to look it up. Fewer replies may come, but they are worth more.', ['One that asks for a reply only if the amount is wrong', 'Chose the weakest kind.', 'Silence would then count as a yes.'], ['One that shows the amount in large and bold figures', 'Changed the look.', 'The customer could still sign without checking.'], ['One that the client’s sales manager hands over in person', 'Let the client step in.', 'The auditor keeps control over the letters.']),
  scene('A customer replies, “We owe nothing. We paid the ₹ 5 lakh by cheque on 20 March.” The client’s books show no receipt. What does the auditor do?', 'Trace the cheque to the account that received it', 'The bank shows where the money went. Someone may have kept it back or recorded it late.', ['Ask the customer to pay the same amount once more', 'Punished the customer.', 'It says that it has paid.'], ['Write the debt off, as the customer denies it', 'Hid the question.', 'Money may be missing.'], ['Keep the debt, as the client’s books are complete', 'Took the books for proof.', 'They are what is being tested.']),
  scene('To which suppliers should an auditor write in order to find liabilities that are missing from the books?', 'To those with large purchases in the year, even at a low balance', 'The danger lies in what is left out. A main supplier with a balance of nil deserves a question.', ['To those with the largest balances in the client’s list', 'Used the approach for debtors.', 'Large recorded balances show existence and not what is missing.'], ['To those who have sent the most reminders in the past', 'Went by the noise.', 'The reminders are already a sign that the client knows the debt.'], ['To those who are not suppliers of the client any more', 'Looked at the past.', 'Current suppliers are more likely to be left out.']),
  scene('An auditor writes to 600 small customers and asks for a reply only if the balance is wrong. Twenty reply. What do the other 580 prove?', 'Less than replies would, as silence can have many reasons', 'A letter may be lost or ignored. SA 505 lets such requests stand alone only if risk is low and few errors are expected.', ['That all of the 580 balances are right', 'Took silence for a yes.', 'Some may not have read the letter.'], ['That all of the 580 balances are wrong', 'Took silence for a no.', 'Nothing points to errors either.'], ['That the 580 customers do not exist', 'Drew a conclusion too fast.', 'A real customer may stay silent as well.']),
];
const cases = sceneTemplate({ id: 'U16.confirmation-cases', conceptId: 'c1', difficulty: 'medium', scenes: CASES, hints: ['Independent, direct, and complete: which of the three is in danger?'] });

const BOOKS = 'Balance in the client’s books on 31 March';
const LETTER = 'Balance according to the customer';
const TIMING = ['Goods sent on 30 March, which reached the customer on 3 April', 'Cheque posted by the customer on 31 March, received on 2 April'] as const;
const ERRORS = ['Goods returned in February, for which no credit note was entered by the client', 'Invoice of January, entered twice in the client’s books', 'Discount agreed in writing, but not entered by the client'] as const;
const letter = figureTemplate({
  id: 'U16.debtor-letter',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [e1, e2] = rng.shuffle(ERRORS).slice(0, 2) as [string, string];
    const [t1, t2] = TIMING;
    const [a, b, x, y] = [rng.int(8, 60) * K, rng.int(6, 45) * K, rng.int(20, 90) * K, rng.int(15, 80) * K];
    const books = rng.int(350, 900) * K;
    const customer = books - a - b - x - y;
    const answer = books - a - b;
    if (new Set([a, b, x, y]).size < 4 || customer <= 0 || a + b === x || a + b === y || x + y === a + b) return null;
    return {
      text: `A customer of ${rng.pick(COMPANIES)} Ltd. does not agree with the balance that the auditor asked to confirm. The auditor finds four reasons for the difference. At what amount should the debt stand in the client’s accounts on 31 March 2026?`,
      tables: [money([[BOOKS, books], [LETTER, customer], ...rng.shuffle([[e1, a], [e2, b], [t1, x], [t2, y]] as [string, number][])], ['Point', '₹'])],
      conventions: ['Goods belong to the customer from the moment they are handed to the carrier.'],
      hints: ['Which differences are only a matter of days in the post?', 'Only errors in the client’s books change its balance.'],
      working: [
        { title: 'On its way', text: `Goods of ${rupees(x)} and a cheque of ${rupees(y)} were on their way on 31 March. The client’s books are right in both.` },
        { title: 'Errors of the client', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)} have to be taken off.` },
        { title: 'Right balance', text: `${rupees(books)} − ${rupees(a + b)} = ${rupees(answer)}.` },
      ],
      explanation: `The debt stands at ${rupees(answer)}.`,
      answer,
      errors: [
        err(customer, 'Took over the customer’s balance.', 'Goods and a cheque that were on their way explain a part of the difference, and there the client is right.', true),
        ...rng.shuffle([err(books, 'Kept the balance in the client’s books.', 'Two of the four reasons are errors of the client.'), err(books - a - b - y, 'Took off the cheque in the post.', 'It arrived on 2 April and is a receipt of April.'), err(books - a, `Overlooked “${e2}”.`, 'This is an error in the client’s books.')]).slice(0, 2),
      ],
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s - (ERRORS.some((e) => e === r[0]) ? val(q, r[0] as string) : 0), val(q, BOOKS)),
});

// ---------------------------------------------------------------- c2

const DEBTS: Scene[] = [
  scene('An ageing list shows a debt as “30 days old”. The auditor finds that the invoice is 14 months old and was given a new date last month. What is the danger?', 'That the allowance for doubtful debts is too low', 'Ageing decides how much is provided. New dates make bad debts look young.', ['That the total of the debtors does not agree', 'Looked at the total.', 'The amount is unchanged. Its age is false.'], ['That the customer has been charged twice', 'Read a second sale into it.', 'There is one invoice with a new date.'], ['That the sale has been entered in the wrong account', 'Moved to another error.', 'The account is right.']),
  scene('Which evidence best shows that a debt of 31 March was good?', 'The money received from the customer in May', 'What has been paid needs no allowance. Receipts after the year end are therefore a strong test of value.', ['The invoice that the client sent in January', 'Took existence for value.', 'An invoice does not show whether the customer can pay.'], ['The confirmation that the customer signed', 'Took existence for value.', 'A customer may admit a debt and never pay it.'], ['The credit limit that the client granted', 'Relied on an old judgement.', 'The limit was set before the customer ran into trouble.']),
  scene('Bad debts of ₹ 6 lakh were written off. The cashier signed the entry alone. What does the auditor do?', 'Ask who may approve write-offs, and test the debts concerned', 'A write-off can hide money that was collected and kept. It needs the approval of someone who does not handle receipts.', ['Accept it, as a write-off lowers the profit', 'Took caution for honesty.', 'A lower profit can hide a theft.'], ['Accept it, as the cashier knows the customers', 'Relied on the person at risk.', 'The cashier handles the money that is said to be lost.'], ['Reverse it, as debts may never be written off', 'Forbade what is needed.', 'Bad debts have to be written off, with approval.']),
  scene('A customer owes ₹ 10 lakh. The client also owes this customer ₹ 4 lakh for goods. The client shows a debtor of ₹ 6 lakh. When is this right?', 'Only if there is a right to set off, and it is meant to be used', 'Without it, a debtor of ₹ 10 lakh and a creditor of ₹ 4 lakh are shown. Setting off hides both.', ['Always, as the net amount is what counts', 'Took it for a general rule.', 'Assets and liabilities are shown separately as a rule.'], ['Never, as debtors may not be reduced', 'Took it for a ban.', 'With an agreement and the intention, it can be right.'], ['Only if the customer is a relative of a director', 'Invented a condition.', 'That matters for disclosure and not for set-off.']),
  scene('A debt due from a firm in which a director is a partner is included in “trade receivables”. What does the auditor check besides its value?', 'Its separate disclosure under Schedule III', 'Debts of directors, officers and their firms or private companies are stated separately in the notes.', ['Its removal, as such debts are forbidden', 'Took disclosure for a ban.', 'A sale to such a firm can be lawful with the approvals that the Act asks for.'], ['Its transfer to the capital of the firm', 'Mixed two sets of books.', 'The debt stays an asset of the company.'], ['Its payment within one week of the audit', 'Invented a rule.', 'The credit terms decide.']),
  scene('A client always provides 2% of all debts. This year its largest customer, with ₹ 50 lakh of ₹ 200 lakh, went bankrupt in March. What does the auditor say?', 'The lost debt needs its own allowance, besides the general rate', 'A fixed rate reflects ordinary losses. A known loss is judged by itself.', ['The rate of 2% is enough, as it was enough before', 'Let a habit stand for a judgement.', '₹ 4 lakh cannot cover a loss of ₹ 50 lakh.'], ['The rate of 2% has to be raised for each debtor', 'Spread one loss over all.', 'The others have not become worse.'], ['The rate does not matter, as the loss belongs to April', 'Moved the loss.', 'The customer went bankrupt in March.']),
  scene('In March sales to one dealer doubled. In April most of these goods came back. What does the auditor suspect?', 'Sales made up to raise the profit of the year', 'Goods pushed out before the year end and taken back later were no real sales. The March entries have to be examined and corrected.', ['A good market in March and a poor one in April', 'Accepted the easy reason.', 'A return of most goods points to an agreement.'], ['A mistake of the dealer in counting the goods', 'Looked for an accident.', 'The pattern fits the year end too well.'], ['A theft of the goods on the way to the dealer', 'Looked for a thief.', 'The goods came back.']),
  scene('Trade receivables turn over in 41 days, last year in 40. In the list, however, customers in one state take 120 days. What follows?', 'These customers are looked at separately', 'An average can hide a weak part. Analytical tests work better on parts than on totals.', ['The receivables are in order, as the average is stable', 'Stopped at the average.', 'Slow payers in one state are hidden by quick payers elsewhere.'], ['The average has to be raised to 120 days', 'Took a part for the whole.', 'The other customers pay in time.'], ['The sales in that state have to be cancelled', 'Went too far.', 'The question is whether the debts are good.']),
  scene('In the list of debtors, some customers have credit balances of ₹ 7 lakh in all, since they paid in advance. The balance sheet shows debtors after deducting them. What is right?', 'The ₹ 7 lakh are shown among the liabilities', 'The company owes goods or money to these customers. Deducted from the debts of others, the amount is hidden.', ['The ₹ 7 lakh stay deducted, as they are in the same list', 'Went by the list.', 'They are owed to other persons than those who owe.'], ['The ₹ 7 lakh are shown as income of the year', 'Took an advance for income.', 'Nothing has been delivered yet.'], ['The ₹ 7 lakh are added to the debtors once more', 'Counted them on the wrong side.', 'They are no claim of the company.']),
  scene('A customer’s bill of ₹ 10 lakh was discounted with a bank. It falls due in May. If the customer fails, the company has to pay. What does the auditor look for in the accounts to 31 March?', 'A note on the contingent liability', 'The money has been received, but the company may have to give it back. Readers should know.', ['A second debt of the customer for ₹ 10 lakh', 'Counted the claim twice.', 'The bank now holds the bill.'], ['A gain on the bill as income of the year', 'Invented a gain.', 'Discounting costs money.'], ['An expense of ₹ 10 lakh for the whole bill', 'Took a possible loss for a certain one.', 'Nothing suggests that the customer will fail.']),
  scene('The sales head says that an old debt of ₹ 9 lakh is safe, as the customer has promised in writing to pay. Two cheques of this customer have bounced. What does the auditor think?', 'An allowance is needed, as facts weigh more than a promise', 'Bounced cheques show that the customer cannot pay. The written promise proves only that the debt exists.', ['No allowance is needed, as the promise is in writing', 'Took the debt for its value.', 'A letter does not bring money.'], ['No allowance is needed, as the sales head knows the customer', 'Relied on a person who made the sale.', 'The sales head has an interest in the answer.'], ['The sale has to be cancelled, as the cheques bounced', 'Went too far.', 'The goods were sold, and the debt exists.']),
  scene('The auditor finds that a cheque of customer B was credited to customer A, whose own payment never reached the bank. A week later a cheque of C was credited to B. What is going on?', 'One payment covers what was taken from another', 'Someone keeps money back and fills each gap with the next receipt. A surprise check of receipts, cheques and accounts stops it.', ['The three customers have agreed to pay for each other', 'Looked for a harmless reason.', 'The customers would hardly know of it.'], ['The bank has mixed up the accounts of the three', 'Blamed the bank.', 'The client’s own ledger holds the entries.'], ['The clerk has made two slips that balance each other', 'Took a pattern for an accident.', 'The gap moves on from one customer to the next.']),
];
const debts = sceneTemplate({ id: 'U16.value-of-debts', conceptId: 'c2', difficulty: 'medium', scenes: DEBTS, hints: ['Does the case touch existence, or the amount that will come in?'] });

const BANDS = ['Up to 90 days', '91 to 180 days', 'Over 180 days'] as const;
const LOST = 'Customer declared insolvent, nothing will be paid';
const HAVE = 'Allowance in the draft accounts';
const allowance = figureTemplate({
  id: 'U16.allowance-put-right',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c, lost] = [rng.int(20, 60) * 50 * K, rng.int(6, 24) * 50 * K, rng.int(2, 10) * 50 * K, rng.int(1, 6) * 25 * K];
    const [p, q, r] = [rng.pick([1, 2]), rng.pick([5, 10]), rng.pick([20, 30, 40])];
    const general = (a * p + b * q + c * r) / 100;
    const need = general + lost;
    const have = Math.round((need * rng.int(35, 75)) / 100 / K) * K;
    const answer = need - have;
    if (!Number.isInteger(need) || general <= have || answer === lost || answer === have) return null;
    const wrongs = [err(need, 'Gave the whole allowance.', `${rupees(have)} is already in the accounts.`), err(general - have, 'Left out the insolvent customer.', 'A known loss gets an allowance of its own.', true), err(need - (c * r) / 100 - have, 'Left out the oldest group.', 'The oldest debts carry the highest risk.'), err(need + (lost * r) / 100 - have, 'Provided for the insolvent customer twice.', 'This debt is not a part of the three groups.')];
    const small = wrongs[2]!;
    const list = [wrongs[1]!, ...rng.shuffle([wrongs[0]!, wrongs[3]!, ...(Number(small.value) > 0 ? [small] : [])]).slice(0, 2)];
    if (new Set([answer, ...list.map((w) => Number(w.value))]).size < 4 || list.some((w) => Number(w.value) <= 0)) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. tests the allowance for doubtful debts on 31 March 2026. By how much does it have to be raised?`,
      tables: [{ caption: 'Trade receivables', head: ['Group', 'Amount ₹', 'Expected loss'], rows: [[BANDS[0], rupees(a), `${p}%`], [BANDS[1], rupees(b), `${q}%`], [BANDS[2], rupees(c), `${r}%`], [LOST, rupees(lost), '100%'], [HAVE, rupees(have), '–']] }],
      conventions: ['The debt of the insolvent customer is not included in the three groups.'],
      hints: ['Work out the loss of each group and add the lost debt.', 'What is already in the accounts?'],
      working: [
        { title: 'Allowance needed', text: `${rupees((a * p) / 100)} + ${rupees((b * q) / 100)} + ${rupees((c * r) / 100)} + ${rupees(lost)} = ${rupees(need)}.` },
        { title: 'Still missing', text: `${rupees(need)} − ${rupees(have)} = ${rupees(answer)}.` },
      ],
      explanation: `The allowance has to be raised by ${rupees(answer)}, and the profit falls by the same amount.`,
      answer,
      errors: list,
    };
  },
  check: (q: McqQuestion) => [...BANDS, LOST].reduce((s, b) => s + (val(q, b) * val(q, b, 2)) / 100, 0) - val(q, HAVE),
});

// ---------------------------------------------------------------- c3

const evidence = matchTemplate({
  id: 'U16.match-item-and-evidence',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each balance with the evidence that proves best that it exists.',
  heads: ['Balance', 'Evidence'],
  hints: ['Who outside the client knows the balance?'],
  pairs: [
    ['Cash in hand', 'A surprise count, with the cashier present'],
    ['Balance at the bank', 'A letter from the bank to the auditor'],
    ['Trade receivables', 'Replies of customers to letters of the auditor'],
    ['Shares held in electronic form', 'A statement of the depository participant'],
    ['Term loan taken', 'A letter from the lender with the balance, the terms and the security'],
    ['Stock with a job worker', 'A confirmation by the person who holds the goods'],
    ['Pending court cases', 'A letter from the lawyer of the client'],
    ['Share capital', 'The register of members and the returns of allotment'],
  ],
});

const CASH: Fact[] = [
  fact('Cash is counted by surprise and in the presence of the cashier.', 'Cash is counted after a week’s notice and without the cashier.', 'With notice, a shortage can be covered with borrowed money. The cashier’s presence avoids a later dispute.'),
  fact('If a client has several cash boxes, all of them are counted at the same time.', 'If a client has several cash boxes, one is counted each day.', 'Otherwise the same notes could be moved from box to box.'),
  fact('Slips for advances to staff that lie in the cash box are not cash.', 'Slips for advances to staff that lie in the cash box are counted as cash.', 'The money has gone out. The slips show advances, or a shortage.'),
  fact('The auditor asks the bank directly for a confirmation of all balances, loans and securities.', 'The auditor asks the client’s cashier for a confirmation of all balances, loans and securities.', 'A bank is independent, and its letter also brings to light accounts and loans that the books leave out.'),
  fact('Items in a bank reconciliation are traced to the bank statement of the next month.', 'Items in a bank reconciliation are accepted, since they explain the difference.', 'A deposit that never reaches the bank was perhaps never made.'),
  fact('Cheques written in March but kept in a drawer until May have not been paid on 31 March.', 'Cheques written in March but kept in a drawer until May have been paid on 31 March.', 'They make creditors and the bank balance look smaller than they are.'),
  fact('A fixed deposit that is security for a loan is disclosed as not freely available.', 'A fixed deposit that is security for a loan is left out of the balance sheet.', 'It belongs to the client, but readers have to know that it cannot be used.'),
  fact('An unusually large cash balance calls for questions about its need and its safety.', 'An unusually large cash balance shows that the business is healthy.', 'It may exist on paper only, or be used for other ends.'),
];
const cashTrue = factTemplate({ id: 'U16.true-of-cash', conceptId: 'c3', difficulty: 'easy', about: 'the audit of cash and bank balances', facts: CASH, hints: ['How could someone hide a shortage here?'] });

const BANK: Scene[] = [
  scene('At a surprise count the cash is short by ₹ 45,000. The cashier says, “The manager took it this morning for a trip”, but shows no slip. What does the auditor do?', 'Note the shortage, have the cashier sign the count, and follow it up', 'The signed count fixes the facts. The manager and the records then show whether the story is true.', ['Add ₹ 45,000 to the cash, as the money will come back', 'Counted money that is not there.', 'Cash is what lies in the box.'], ['Pay in ₹ 45,000 so that the count agrees with the books', 'Repaired the client’s cash.', 'The auditor reports and does not fill gaps.'], ['Leave the matter out, as the cashier has explained it', 'Accepted a story without proof.', 'A shortage of cash is a warning sign.']),
  scene('A reconciliation of 31 March lists a deposit of ₹ 8 lakh “not yet credited”. The bank statement for April never shows it. What is likely?', 'The deposit was never made, and the balance is too high', 'Real deposits reach the account within days. An item that never clears may hide missing money.', ['The bank is slow, and the item can stay in the list', 'Waited without an end.', 'A month is far too long.'], ['The deposit belongs to creditors, and the balance is right', 'Moved the item elsewhere.', 'It was listed as cash paid into the bank.'], ['The balance is too low, as the bank owes ₹ 8 lakh', 'Turned the effect round.', 'The books count money that the bank never got.']),
  scene('Two branches bank with different banks. On 31 March branch A books a transfer of ₹ 20 lakh received from B. B books the payment on 2 April. What is the effect on 31 March?', 'The money is counted twice, and cash is too high by ₹ 20 lakh', 'A transfer has to be recorded on both sides on the same day. Playing with the dates is known as kiting.', ['There is no effect, as both belong to one company', 'Overlooked the different dates.', 'On 31 March both branches count the same money.'], ['The money is counted nowhere, and cash is too low', 'Turned the effect round.', 'It is in A’s books already, and still in B’s.'], ['Only the profit is too high, and cash is right', 'Moved it to profit.', 'A transfer between branches is no income.']),
  scene('A bank account with a balance of ₹ 200 has not moved for two years. Should the auditor ask that bank for a confirmation?', 'Yes, as the letter may show loans or guarantees', 'All banks with which the client deals are asked. A small balance can stand beside a large liability.', ['No, as ₹ 200 is not material', 'Looked at the balance only.', 'What the books leave out can be material.'], ['No, as an account without movement has been closed', 'Guessed.', 'It still exists.'], ['Yes, but only if the bank pays interest on it', 'Added a condition.', 'Interest is not the point.']),
  scene('In the books, cheques of ₹ 30 lakh to suppliers are entered on 31 March. They lie signed in the drawer and will go out in May, when money comes in. How should 31 March look?', 'Bank and creditors are both higher by ₹ 30 lakh', 'Nothing has left the company. The entries are reversed, and the creditors are still owed.', ['As booked, as a signed cheque is a payment', 'Took a signature for a payment.', 'A payment needs delivery to the supplier.'], ['Bank is higher, but the creditors stay as booked', 'Reversed one side only.', 'The suppliers have not been paid.'], ['Creditors are higher, but the bank stays as booked', 'Reversed one side only.', 'The money is still in the bank.']),
  scene('The client’s cash book shows ₹ 3 crore in a foreign currency account at the rate of the day of deposit. What does the auditor check?', 'That it is restated at the rate of the balance sheet date', 'Money items in a foreign currency are carried at the closing rate. The difference is a gain or loss.', ['That it stays at the old rate until it is used', 'Kept an old rate.', 'It would not show what the money is worth on 31 March.'], ['That it is restated at the average rate of the year', 'Used the rate for income.', 'A balance is taken at the closing rate.'], ['That it is left out, as it is no Indian money', 'Dropped an asset.', 'The client owns the money.']),
  scene('Why does an auditor look at receipts and payments of the last days of March and the first days of April?', 'To see whether the cash book was held open or closed early', 'A client may enter receipts of April in March to look better, or put off payments.', ['To see which days are the busiest for the cashier', 'Asked about work.', 'The aim is cut-off.'], ['To find the average daily cash for the next budget', 'Did planning for the client.', 'The aim is evidence.'], ['To check whether the bank was open on those days', 'Tested the bank.', 'The books of the client are tested.']),
  scene('The auditor receives a “bank confirmation” as a scan from the client. The bank has sent nothing itself. How strong is this evidence?', 'Weak, as the client could have changed it', 'The auditor writes to the bank and has the reply sent straight to the audit office, or uses a safe electronic way.', ['Strong, as the paper bears the logo of a bank', 'Trusted a picture.', 'Logos can be copied in a minute.'], ['Strong, as banks never make mistakes', 'Answered another question.', 'The doubt is about the way the letter took.'], ['Useless, as letters from banks are no evidence', 'Threw out a good test.', 'A letter that comes directly is strong evidence.']),
  scene('A fixed deposit of ₹ 50 lakh is pledged to a bank for the loan of another company. The client shows it as free cash. What does the auditor ask for?', 'A note on the pledge, and a new look at the heading', 'The money cannot be used while the pledge lasts. The guarantee behind it needs a note as well.', ['The removal of the deposit from the balance sheet', 'Dropped an asset.', 'The company still owns it.'], ['The entry of the other company’s loan as its own', 'Took over a debt of others.', 'The client is only liable if the other fails.'], ['Nothing, as the bank has confirmed the ₹ 50 lakh', 'Stopped at the amount.', 'The letter of the bank would show the pledge too.']),
  scene('A customer’s cheque for ₹ 6 lakh came on 30 March and was entered as money in the bank. It was paid in on 2 April and returned unpaid on 5 April. How should 31 March look?', 'The amount is a debt of the customer, and may need an allowance', 'The cheque was never money. That it bounced shows what the customer’s position was on 31 March.', ['The amount is money in the bank, as the cheque was there', 'Took a cheque for money.', 'The bank never credited it for good.'], ['The amount is an expense of April, when it came back', 'Moved it to the next year.', 'The cheque was worthless in March.'], ['The amount is a debt of the bank to the company', 'Blamed the bank.', 'The customer had no cover for it.']),
  scene('In the bank reconciliation of 31 March there is a cheque to a supplier that was issued fourteen months ago and never presented. What does the auditor suggest?', 'To cancel it and show the debt to the supplier again', 'A cheque is good for three months. The bank balance and the creditors are both too low.', ['To leave it in the list until it is presented', 'Waited for ever.', 'No bank will honour it any more.'], ['To enter the amount as income of the year', 'Took a debt for a gain.', 'The supplier can still claim the money.'], ['To deduct it from the bank balance once more', 'Counted it twice.', 'The books have deducted it already.']),
  scene('The cash book shows a balance of minus ₹ 80,000 on six days in January. What does this tell the auditor?', 'Receipts are missing, or payments have been entered too early', 'No one can pay out more cash than there is. Cash sales or a loan may have been left out.', ['The cashier has paid suppliers with a cheque', 'Moved to the bank.', 'Cheques do not pass through the cash box.'], ['The company has made a loss of ₹ 80,000 in January', 'Took cash for profit.', 'A loss can arise with cash in the box.'], ['The cash box was counted by two persons at once', 'Named a control.', 'A count does not make a balance negative.']),
];
const bank = sceneTemplate({ id: 'U16.cash-and-bank-cases', conceptId: 'c3', difficulty: 'medium', scenes: BANK, hints: ['What was really there on 31 March?'] });

const CONFIRMED = 'Balance in the letter of the bank';
const OUTGOING = 'Cheques sent to suppliers in March, paid by the bank in April';
const PAIDIN = 'Cheques paid in on 31 March, credited by the bank on 2 April';
const DRAWER = 'Cheques to suppliers entered in March, but still in the drawer on 31 March';
const bankRight = figureTemplate({
  id: 'U16.bank-balance-put-right',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [b, o, d, h] = [rng.int(300, 900) * K, rng.int(40, 180) * K, rng.int(30, 160) * K, rng.int(25, 150) * K];
    if (new Set([o, d, h]).size < 3 || Math.abs(d - o) === h || h === o * 2) return null;
    const answer = b + d - o;
    const pool = [err(b + o - d, 'Exchanged the two kinds of cheques.', 'Cheques paid in are added to the balance of the bank, and cheques sent out are taken off.'), err(b, 'Took over the balance of the bank.', 'Cheques were on their way in both directions.'), err(b + d - o + h, 'Added the cheques in the drawer to the bank balance.', 'The bank has not paid them, so its balance needs no change for them.')];
    const errors = [err(answer - h, 'Took off the cheques in the drawer as well.', 'They had not been handed over, so nothing was paid by 31 March.', true), ...rng.shuffle(pool).slice(0, 2)];
    if (new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. has a letter from the bank and the client’s bank reconciliation. What bank balance should the balance sheet of 31 March 2026 show?`,
      tables: [money([[CONFIRMED, b], ...rng.shuffle([[OUTGOING, o], [PAIDIN, d], [DRAWER, h]] as [string, number][])], ['Point', '₹'])],
      hints: ['Start from the letter of the bank.', 'Has a cheque in a drawer been paid?'],
      working: [
        { title: 'On the way', text: `Add the cheques paid in, ${rupees(d)}, and take off the cheques sent out, ${rupees(o)}.` },
        { title: 'In the drawer', text: `Cheques of ${rupees(h)} are no payments yet. The client reverses the entries, and the creditors rise again.` },
        { title: 'Balance', text: `${rupees(b)} + ${rupees(d)} − ${rupees(o)} = ${rupees(answer)}.` },
      ],
      explanation: `The balance sheet shows ${rupees(answer)}.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => val(q, CONFIRMED) + val(q, PAIDIN) - val(q, OUTGOING),
});

// ---------------------------------------------------------------- c4

const invest = classifyTemplate({
  id: 'U16.investment-entries',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    cost: { label: 'Part of the cost of the investment', means: 'The cost holds the price and the charges paid to buy the investment.' },
    income: { label: 'Income of the year', means: 'Dividend and interest that were earned while the client held the investment are income.' },
    less: { label: 'Taken off the cost of the investment', means: 'What the client gets back of the price it paid, such as dividend out of profits before the purchase, reduces the cost.' },
    none: { label: 'No entry of an amount; only the number of shares changes', means: 'Bonus shares cost nothing. More shares share the same cost.' },
  },
  ask: 'How should the auditor expect this to be treated under AS 13?',
  hints: ['Was it paid to buy the investment, earned by holding it, or a return of the price?'],
  items: [
    item('Brokerage paid on the purchase of shares', 'cost', 'income', 'It was paid to acquire the shares.'),
    item('Price paid for rights shares that were taken up', 'cost', 'none', 'More money has been invested.'),
    item('Fees and duty paid to buy debentures', 'cost', 'less', 'They were paid to acquire the debentures.'),
    item('Dividend for a year in which the client held the shares all the time', 'income', 'less', 'It was earned by holding the shares.'),
    item('Interest on bonds for the six months after they were bought', 'income', 'cost', 'It was earned by holding the bonds.'),
    item('Dividend out of profits that were made before the client bought the shares', 'less', 'income', 'The client paid for these profits in the price and now gets a part back.'),
    item('Interest received that had already accrued when bonds were bought with interest', 'less', 'income', 'It was a part of the price and comes back.'),
    item('One bonus share received for every two shares held', 'none', 'income', 'The client paid nothing and has the same share of the company.'),
    item('Bonus shares received on shares bought in the same year', 'none', 'cost', 'No price is paid for a bonus share.'),
    item('A split of each share of ₹ 10 into five shares of ₹ 2', 'none', 'income', 'The same investment is cut into more pieces.'),
  ],
});

const HOLD: Scene[] = [
  scene('Share certificates are kept in two bank lockers. Why does the auditor want to inspect both on the same day?', 'So that certificates cannot be moved from one to the other', 'Seen on two days, the same certificate could be shown twice, or could be borrowed.', ['So that the bank charges the locker rent only once', 'Thought of the cost.', 'The aim is evidence of existence.'], ['So that the market price is the same for all of them', 'Thought of value.', 'Prices are taken for the balance sheet date.'], ['So that the directors need to sign only one paper', 'Thought of convenience.', 'The aim is evidence of existence.']),
  scene('Shares are held in electronic form. What replaces the inspection of certificates?', 'A statement that the depository participant sends to the auditor', 'It shows the holder, the number of shares and whether they are pledged.', ['A screenshot that the client’s treasurer has made', 'Took evidence from inside.', 'A picture can be changed.'], ['The newspaper with the share prices of 31 March', 'Took value for existence.', 'Prices say nothing about the holder.'], ['The contract note of the day of purchase alone', 'Took the past for the present.', 'The shares may have been sold since then.']),
  scene('Long-term shares cost ₹ 40 lakh. On 31 March the market price is ₹ 34 lakh, after a short fall of the whole market. Under AS 13, what does the auditor expect?', '₹ 40 lakh, if the fall is not other than temporary', 'Long-term investments are carried at cost and written down only for a decline that is not temporary.', ['₹ 34 lakh, since the lower amount is always taken', 'Used the rule for current investments.', 'They are carried at the lower of cost and fair value.'], ['₹ 37 lakh, as the average of the two amounts', 'Looked for a compromise.', 'AS 13 knows no average.'], ['Nil, since the shares may fall still further', 'Went by fear.', 'The shares have a value.']),
  scene('A company gave a loan of ₹ 2 crore to a private company of its director’s brother-in-law, without interest. What does the auditor look at first?', 'The law on such loans, the approvals and the disclosure', 'Sections 185 and 186 set limits, and section 186 asks for a minimum rate of interest. CARO asks about them too.', ['The profit that the borrower has made in the past year', 'Went to value before legality.', 'Whether the loan was allowed at all comes first.'], ['The age of the borrower and the number of its staff', 'Looked at side matters.', 'The Act does not ask for them.'], ['The interest that the company itself pays to its bank', 'Compared rates.', 'The question of legality comes before the rate.']),
  scene('The auditor finds loans to employees from which no instalment has been deducted for ten months. What is in doubt?', 'Whether the loans will be recovered at their full amount', 'Silence for ten months suggests that nobody expects a payment. Some may be hidden pay.', ['Whether the employees really work for the company', 'Moved to the payroll.', 'The loans are in question.'], ['Whether the company has recorded its own debts', 'Turned the sides round.', 'The company is the lender.'], ['Whether the loans were given in the right currency', 'Looked at a side matter.', 'Nothing points to it.']),
  scene('An insurance claim of ₹ 15 lakh for a fire is shown as an asset. The insurer has rejected it, and no legal step has been taken. What does the auditor say?', 'It may not stand as an asset', 'Only claims that are accepted, or as good as certain, are assets. A rejected claim is a hope.', ['It may stand, as the fire really happened', 'Took the loss for a claim.', 'The insurer has refused to pay.'], ['It may stand at half of the amount for safety', 'Looked for a compromise.', 'Half of a rejected claim is as doubtful as the whole.'], ['It is shown as income received in advance', 'Chose the wrong side.', 'Nothing has been received.']),
  scene('Bonds were bought on 1 June for ₹ 10,30,000, including ₹ 30,000 of interest accrued since the last payment. The client shows a cost of ₹ 10,30,000. What is right?', 'Cost ₹ 10,00,000, as the interest is paid back later', 'The accrued interest is a claim that is settled with the next payment. It is no cost of the bond.', ['Cost ₹ 10,30,000, as this amount was paid', 'Took the payment for the cost.', 'A part of it buys interest that was already earned by the seller.'], ['Cost ₹ 10,60,000, as interest is added again', 'Added in place of taking off.', 'The interest is contained in the price.'], ['Cost ₹ 9,70,000, as interest is taken off twice', 'Took it off twice.', 'Once is enough.']),
  scene('A subsidiary of the client is losing money year after year and has negative net worth. The client carries its shares at cost of ₹ 5 crore. What does the auditor ask for?', 'A test whether the decline in value is lasting', 'Shares in a subsidiary are long-term. If the decline is not temporary, they are written down.', ['Nothing, as shares in a subsidiary stay at cost for ever', 'Overlooked the exception.', 'A lasting decline has to be recorded.'], ['The sale of the subsidiary before the report is signed', 'Took over the management.', 'The auditor judges the accounts.'], ['A new valuation at the price of last year’s profit', 'Used a figure without meaning.', 'The subsidiary makes losses.']),
  scene('A company means to sell some shares within a few months. They cost ₹ 12 lakh and are worth ₹ 15 lakh on 31 March. At what amount does AS 13 carry them?', '₹ 12 lakh', 'Current investments are carried at the lower of cost and fair value. The gain waits for the sale.', ['₹ 15 lakh', 'Took a gain before the sale.', 'Fair value counts only if it is the lower one.'], ['₹ 13.50 lakh', 'Took the average of the two.', 'AS 13 knows no average.'], ['₹ 3 lakh', 'Took the difference.', 'This is the gain that is not yet earned.']),
  scene('A company paid for shares in another company, but they are held in the name of its finance director. Which rule does the auditor think of?', 'Section 187, which asks for the company’s own name', 'Investments are held in the name of the company, with a few exceptions such as nominees in a subsidiary, where the number of members requires it.', ['Section 148, which deals with cost records', 'Named a rule on another matter.', 'Shares have no cost records.'], ['Section 52, which deals with securities premium', 'Named a rule for the company that issues.', 'Here the company is the buyer.'], ['No rule, as the finance director can be trusted', 'Relied on trust.', 'The name shows who can sell the shares.']),
  scene('An advance of ₹ 20 lakh was paid to a supplier two years ago. No goods have come, and the supplier has closed down. What does the auditor expect?', 'A write-down, as neither goods nor money will come', 'An advance is an asset only as long as something can be expected for it.', ['No change, as the payment was really made', 'Took the payment for value.', 'It proves that the money has gone.'], ['A transfer to purchases, as goods were ordered', 'Recorded goods that never came.', 'An order is no purchase.'], ['A transfer to stock, as the goods may yet arrive', 'Counted goods that do not exist.', 'The supplier has closed down.']),
  scene('A company lent money at 12%. For two years the borrower has paid neither interest nor principal, and its business has failed. The client enters ₹ 24 lakh of interest as income. What does the auditor say under AS 9?', 'It has to wait, as it is uncertain that the interest will come', 'Interest grows with time, but it is entered only if there is no real doubt about its collection. The loan needs a write-down too.', ['It is right, as interest grows with time in any case', 'Used half of the rule.', 'The doubt about payment stops the entry.'], ['It is right, if the interest is added to the loan', 'Moved the amount.', 'A claim that will not be paid only grows larger.'], ['It has to be entered at half of the amount for caution', 'Looked for a compromise.', 'A real doubt about payment stops the whole of it.']),
];
const hold = sceneTemplate({ id: 'U16.investments-and-loans-given', conceptId: 'c4', difficulty: 'medium', scenes: HOLD, hints: ['Is it there, is it lawful, and what is it worth?'] });

export const assetTemplates = asTwoMarks(confirmTrue, confirmTf, kind, cases, letter, debts, allowance, evidence, cashTrue, bank, bankRight, invest, hold);
