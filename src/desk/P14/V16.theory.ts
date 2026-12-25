/** V16.d3: a case of words. Four remarks on securitisation and on the rules in India, each to be judged with a reason and an example. */
import { remarksUnit, type Remark } from './V13.kit';

const REMARKS: Remark[] = [
  { say: 'If our company fails, the holders of the certificates stand in line with our other creditors.', verdict: 'Wrong', reason: 'After a true sale the loans belong to the trust. They are out of reach of the lender’s creditors, and the holders go on being paid out of the pool. This holds only if the sale is real and the money collected is kept apart.', example: 'A finance company fails. The borrowers of the pool pay to a new servicer, and the certificates run on.', look: 'the trust owns the loans, so the failure of the lender does not touch them', show: 'a lender that fails and a pool that goes on' },
  { say: 'With securitisation the lender gets rid of all risk.', verdict: 'Wrong', reason: 'The RBI’s rules make the lender keep a part, 5% or 10% of the book value. As a rule, the first 5% of this stand first in line for losses. It also keeps its good name at stake, and often the work of collecting.', example: 'Car loans of ₹ 100 crore given for five years: at least ₹ 10 crore of risk stay with the lender.', look: 'a part must be kept, and it bears losses', show: 'a pool and the part that is kept' },
  { say: 'The senior class is safe, as it has the best grade.', verdict: 'Partly right', reason: 'This class loses only after all cushions are used up, and few pools lose so much. But the grade rests on past losses. If many borrowers fail at the same time, the cushions may be too thin. A grade also says nothing about early repayment.', example: 'Cushions of 20% hold against a loss of 12%, but not against one of 25%.', look: 'safe up to the size of the cushions, and the grade is only a judgement', show: 'a cushion and two sizes of loss' },
  { say: 'We should securitise our bad loans first. Then our books look better.', verdict: 'Wrong', reason: 'Under the RBI’s directions only standard loans may go into such a deal. Loans in default take another road: they are sold to an asset reconstruction company, which issues security receipts.', example: 'A loan with instalments unpaid for 120 days cannot go into a pool of car loans.', look: 'standard loans only, and asset reconstruction companies for the others', show: 'a loan in default' },
  { say: 'When rates fall, holders of pass-through certificates gain like holders of any bond.', verdict: 'Partly right', reason: 'Later payments are worth more at a lower rate, so the price rises. But borrowers repay early to borrow at the lower rate. Money comes back when it can only be placed at less, and so the price rises less than that of a bond with fixed dates.', example: 'A pool at 11%, market at 8%: half of the loans are repaid, and the holder places this money at 8%.', look: 'a gain from the lower rate, cut down by early repayment', show: 'an old rate, a new rate and loans repaid early' },
  { say: 'An excess spread is a gift to the lender.', verdict: 'Wrong, as a rule', reason: 'The spread bears the first losses of the pool. Only what is left after losses goes back to the lender. The RBI’s rules also forbid it to book this income as a profit before it is received in cash.', example: 'Spread of ₹ 5 crore and losses of ₹ 4 crore: ₹ 1 crore is left for the lender.', look: 'first cushion against losses, and income only when received', show: 'a spread and a loss set against it' },
  { say: 'By paying class A first, we also make it safer as time goes by.', verdict: 'Right', reason: 'Class A shrinks with each payment while the classes below stay as they are. So they make up a growing share of the pool. With payment in proportion, this share stays the same.', example: 'Classes of 80 and 20. After 40 have been paid to class A, the cushion is 20 of 60, one third.', look: 'the lower classes become a larger share of what is left', show: 'sizes before and after a payment' },
  { say: 'Our card dues would make a fine pool. Card customers pay high interest.', verdict: 'Wrong', reason: 'In India, dues of revolving credit may not be securitised. The sum owed goes up and down as customers spend and repay, so there is no fixed pool with a plan of payments. Older books and foreign cases still name card dues.', example: 'A customer owes ₹ 40,000 today, nothing next week, and ₹ 25,000 a month later.', look: 'revolving credit is ruled out in India', show: 'a sum owed that changes with each purchase' },
  { say: 'Extra loans in the pool protect investors better than a guarantee by a bank.', verdict: 'Partly right', reason: 'Extra loans are there from the first day and depend on no one else. A guarantee is worth only as much as the bank behind it. But extra loans can fail as well, and just when the others do. And they tie up the lender’s money.', example: 'The bank’s grade is cut, and so is the grade of the certificates, though all borrowers pay.', look: 'no dependence on a third party, but the extra loans share the risks of the pool', show: 'a guarantor that becomes weaker, or extra loans that fail' },
  { say: 'Even a small lender with loans of ₹ 5 crore should securitise. It is always cheaper than a bank loan.', verdict: 'Wrong', reason: 'Trust, rating, lawyers and trustee cost much the same for a small pool as for a large one. On a small pool they eat up the gain from cheaper money. Small lenders may do better with a plain sale of loans to a bank.', example: 'One-time costs of ₹ 40 lakh and a saving of 1% a year: a pool of ₹ 5 crore saves only ₹ 5 lakh a year.', look: 'fixed costs need a large pool', show: 'one-time costs against the yearly saving' },
  { say: 'The lender may collect the instalments even after it has sold the loans.', verdict: 'Right', reason: 'The lender is then the servicer and gets a fee for the work. It knows the borrowers, and for them nothing changes. But it acts for the trust and has to pass the money on without delay.', example: 'Fee of 0.5% a year on a pool of ₹ 100 crore: ₹ 50 lakh.', look: 'servicer for a fee, acting for the trust', show: 'a servicer and its fee' },
];

export const theoryUnit = remarksUnit({
  topic: 'V16',
  n: 3,
  title: 'Four remarks on pools and certificates',
  asks: 'Four remarks on true sale, risk, classes, early repayment and the rules in India, each judged with a reason and an example, and who may take part',
  openings: [
    'The board of Tapti Finance, a finance company under the RBI, talks about its first securitisation.',
    'At a course for young bankers, the last hour is given to securitisation.',
    'The credit committee of Revanta Bank reads a proposal to sell a pool of loans.',
    'Two directors of Shefali Vehicle Credit do not agree on whether to securitise.',
    'A newspaper reports on certificates backed by loans. Readers send letters.',
  ],
  remarks: REMARKS,
  last: {
    task: 'Then name four parties to a securitisation, with the task of each',
    head: 'Who does what',
    text: 'The originator makes the loans and sells them. The trust holds the pool and issues the certificates. The servicer collects the instalments. The trustee watches over the rights of the investors. (The rating agency, the arranger and the giver of a guarantee count as well.)',
    look: 'Four parties, each with its own task',
  },
});
