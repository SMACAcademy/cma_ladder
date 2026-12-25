/**
 * R08 Interest rate and credit default swaps: the topic pack. The plain swap and its uses, the gain from relative cost with
 * and without a bank, the net payment of a date, the value of a running swap, other kinds, and protection against default.
 */
import { fixedSide, floatingSide, netOfFixedPayer, protectionPayment, protectionPremium, swapGain } from '@/engine/markets/swaps';
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { bankPicture, protectionPicture } from './R08.drawing';

const T = 'R08';
const CR = 1_00_00_000;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const rs = (x: number) => formatRupees(roundTo(x, 0));
const cr = (x: number, dp = 4) => `₹ ${toDecimals(Math.abs(x) / CR, dp)} crore`;
const pc = (x: number) => `${toDecimals(Math.abs(x), 2)}%`;

const concepts: Concept[] = [
  { id: 'c1', title: 'What an interest rate swap is', oneLiner: 'Two parties exchange interest on the same sum: one pays a fixed rate, the other a floating one.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The gain from relative cost', oneLiner: 'The gap between the gaps is what two borrowers can save together.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Building a swap, with a bank between', oneLiner: 'Put down what goes out and what comes in. The reference rate cancels out.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'The net payment on each date', oneLiner: 'Difference of the rates × principal × days ÷ days in the year.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'The value of a running swap', oneLiner: 'One bond less the other: fixed side against floating side.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Uses and other kinds of swaps', oneLiner: 'Change a loan or an investment without touching it. The form follows the need.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'How a credit default swap works', oneLiner: 'A regular premium against payment of the loss after a credit event.', links: ['c8'] },
  { id: 'c8', title: 'Protection: cost, use and limits', oneLiner: 'It covers default and nothing else, and only as well as the seller can pay.', links: ['c7', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

const DAIRY = { fixed: 8.2, margin: 0.3 };
const BRICKS = { fixed: 9.8, margin: 0.9 };
export const GAIN = swapGain(DAIRY, BRICKS);
const KEEP = 0.2;
export const EACH = (GAIN.total - KEEP) / 2;
/** What the bank pays to the dairy, and what the brick maker pays to the bank. */
export const TO_DAIRY = DAIRY.fixed - DAIRY.margin + EACH;
export const FROM_BRICKS = BRICKS.fixed - EACH - BRICKS.margin;
export const SUM = 50 * CR;
export const FIRST_NET = netOfFixedPayer(SUM, FROM_BRICKS, 7.1, 182);

export const FACTORS = [0.9346, 0.8734, 0.8163] as const;
const F_SUM = FACTORS.reduce((a, b) => a + b, 0);
export const FIXED = fixedSide(SUM, (SUM * FROM_BRICKS) / 100, FACTORS);
export const FLOATING = floatingSide(SUM, (SUM * 7) / 100, FACTORS[0]);
export const VALUE = FLOATING - FIXED;

export const PREMIUM = protectionPremium(20 * CR, 150, 365);
export const PAID_OUT = protectionPayment(20 * CR, 40);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Company M can borrow at 8.6% fixed or at the reference rate + 0.5%. Company N pays 9.2% fixed or the reference rate + 1.6%. M wants a floating rate, N a fixed rate. What do they gain from a swap?',
    hints: ['Where is each of them relatively better off? Is this the market that it wants anyway?'],
    working: 'Gaps: fixed 0.6%, floating 1.1%. The lead of M is larger in the floating market, and M wants a floating rate.',
    explanation: 'Nothing. Each of them already borrows where it is relatively better off. The gaps differ by 0.5%, but this is a gain only for two companies that want the opposite.',
    choices: [
      ['0.5% a year together', 'Compared the gaps, but not the wishes.', 'This would be the saving if M wanted a fixed and N a floating rate.', 'key'],
      ['1.7% a year together', 'Added the gaps.', 'What counts is their difference, and only if the wishes fit.'],
      ['0.6% a year for N alone', 'Took the lead of M for a gain of N.', 'M would not lend its better standing for nothing.'],
      'Nothing, as each should take the loan that it wants',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A fund holds bonds of a paper mill and has bought protection on them for their full face value. Which of these losses stays with the fund?',
    hints: ['When does the seller of the protection pay?'],
    working: 'The seller pays after a credit event of the paper mill. A rise of market rates is no credit event.',
    explanation: 'A fall in price that comes from higher market rates. For this risk there are other tools, such as an interest rate swap in which the fund pays the fixed rate.',
    choices: [
      ['The loss of face value if the paper mill goes bankrupt', 'Named the loss that is covered.', 'This is what the premium is paid for.', 'key'],
      ['The loss of face value if the paper mill cannot repay the bonds', 'Named the loss that is covered.', 'A failure to pay is the most common credit event.'],
      'The loss if market rates rise and the bonds fall in price',
      ['The loss of face value if a court closes down the paper mill', 'Named the loss that is covered.', 'Bankruptcy is among the usual credit events.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Exchange the interest, keep the loan**',
      'A brick maker has a loan with a floating rate and would sleep better with a fixed one. It need not repay the loan. In an **interest rate swap** it agrees with a bank: “I pay you a fixed rate, you pay me the floating rate, both on ₹ 50 crore, for five years.” What comes in goes on to the lender. What stays is a fixed cost.',
      '- **Notional principal:** the ₹ 50 crore only serves to reckon the interest. Nobody pays them over.',
      '- **Reference rate:** a published market rate that sets the floating payments. In India most swaps follow an overnight rate. In December 2026 the best known is MIBOR, for overnight loans between banks without security. Since July 2025 there is also SORR, for loans against securities. Our questions simply say “reference rate”.',
      '- **LIBOR in older books:** it has ended. SOFR has taken its place for the dollar and SONIA for the pound. The Indian rate built on LIBOR, MIFOR, ended on 30 June 2023. Its successor is called modified MIFOR. The sums are worked in the same way with each of them.',
      '- **Netting:** on each date only the difference is paid.',
      '- **Who gains?** The payer of the fixed rate gains if rates rise. The receiver gains if they fall.',
      '',
      '**Can a swap make loans cheaper?**',
      'Sometimes. A weak borrower pays more than a strong one in every market, but often not by the same margin. If the gap is 1.6% for fixed loans and 0.6% for floating ones, the two can save 1.0% together. Each borrows **where it is relatively better off**, and a swap gives each the kind of rate that it wants. If both gaps are equal, or if each wants the loan in which it is better off anyway, there is nothing to share.',
      '',
      'Such savings are rarely a gift. A floating rate loan may have to be renewed at a higher margin, and the other party of the swap may fail.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two loans and a bank',
    md: [
      'Vaitarna Dairy wants a floating rate, Kosi Bricks a fixed rate, each for ₹ 50 crore. A bank arranges the swaps, keeps 0.20% a year, and the companies share the rest equally.',
      '',
      `**Gaps:** fixed ${pc(GAIN.fixedGap)}, floating ${pc(GAIN.floatGap)}. **Saving:** ${pc(GAIN.total)}, less ${pc(KEEP)} for the bank, so **${pc(EACH)} for each** company.`,
      '**Loans:** the lead of the dairy is larger in the fixed market. So the dairy borrows fixed, and the brick maker floating.',
      `**Dairy:** it should end at the reference rate + 0.30% − ${pc(EACH)} = reference rate − 0.10%. It pays 8.20% to its lender and the reference rate to the bank. So it must receive 8.20% + 0.10% = **${pc(TO_DAIRY)}**.`,
      `**Brick maker:** it should end at 9.80% − ${pc(EACH)} = 9.40%. Its lender gets 0.90% above the reference rate. So it pays 9.40% − 0.90% = **${pc(FROM_BRICKS)}** to the bank and receives the reference rate.`,
      `**Bank:** ${pc(FROM_BRICKS)} − ${pc(TO_DAIRY)} = ${pc(KEEP)}.`,
      '',
      `**First payment of the brick maker:** the reference rate was set at 7.10%, and 182 days have passed. The fixed rate is higher, so Kosi Bricks pays ₹ 50 crore × (8.50% − 7.10%) × 182 ÷ 365 = **${rs(FIRST_NET)}** to the bank. Its loan costs 8.00% for this time, and both together 9.40%.`,
    ].join('\n'),
    table: { caption: 'What the two companies would pay', head: ['Borrower', 'Fixed rate', 'Floating rate'], rows: [['Vaitarna Dairy', '8.20%', 'reference rate + 0.30%'], ['Kosi Bricks', '9.80%', 'reference rate + 0.90%']] },
  },
  {
    type: 'diagram',
    svg: bankPicture({ left: 'Dairy', right: 'Bricks', toLeft: pc(TO_DAIRY), fromRight: pc(FROM_BRICKS), ownLeft: '8.20% fixed', ownRight: 'floating + 0.90%' }),
    alt: 'A bank stands between the dairy and the brick maker. It pays 8.30% fixed to the dairy and gets the floating reference rate from it. It gets 8.50% fixed from the brick maker and pays it the floating reference rate. The dairy pays 8.20% fixed to its own lender. The brick maker pays the floating rate + 0.90% to its own lender.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What is a running swap worth?**',
      'On the first day about nil. Later, take it for two bonds. The payer of the fixed rate **owes a fixed rate bond** and **holds a floating rate bond**. The principals cancel out at the end, so nothing is changed by adding them.',
      '- **Fixed side:** fixed payments × sum of the factors + principal × last factor.',
      '- **Floating side:** (principal + next payment) × factor of the next date. Right after that date, a floating rate bond is worth its principal again.',
      '- **Fair swap rate:** (1 − last factor) ÷ sum of the factors. With it, a new swap is worth nil.',
      '',
      '**Who uses which swap?**',
      '- **Borrowers** turn a floating loan into a fixed one, or the reverse. **Investors** do the same with their income. **Banks** match fixed loans with floating deposits.',
      '- **Basis swap:** floating against floating. **Forward swap:** starts later. **Amortising swap:** the principal shrinks along with a loan. **Swaption:** a right to enter into a swap, for a premium.',
      '- **Callable swap:** the payer of the fixed rate may end it early. **Puttable swap:** the receiver may. **Zero-coupon swap:** the whole fixed side is paid in one sum at the end.',
      '- Swaps in two currencies follow in the topic “Currency futures, options and swaps”.',
      '',
      '**Swaps against a default**',
      'In a **credit default swap** the buyer of protection pays a premium, the **spread**. After a **credit event** of the named borrower, such as bankruptcy or failure to pay, the seller makes good the loss.',
      '- **Cash settlement:** notional amount × (1 − recovery rate). **Physical settlement:** the bonds against the full notional amount.',
      '- **Rough rule:** spread = chance of default in a year × part that is lost.',
      '- **Not covered:** a fall in price from higher market rates, an event that the terms do not name, a default after the contract has ended.',
      '- **The seller may fail too.** Protection from a weak seller, or from one tied to the borrower, is worth little.',
      '- **In India** (rules in force since 25 June 2026), banks and other large financial firms sell protection. Individuals may not buy it. Smaller companies may buy it only to hedge a debt that they hold, for no more than its face value, and must leave the contract within a month once the debt is gone. No contract is allowed on a borrower that is tied to one of the two parties.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is the floating side so easy to value?**',
      'Nobody knows the floating rates of the coming years. So how can a row of unknown payments have a clear worth today?',
      '',
      'Think of ₹ 50 crore that you lend for one year at the market rate, and then again and again. At the start of each year your money is worth exactly ₹ 50 crore: you just made a fair loan. A floating rate bond does the same. **Whatever the later rates are, they will be fair on the day when they are set.** Only the payment that is already fixed can be above or below the market. That is why we look no further than the next date.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: leaving a swap, and a bond with protection',
    md: [
      'Two years later, new rates are lower. Kosi Bricks has just made a payment, and three yearly payments are left (from now on its swap pays once a year). It pays 8.50% on ₹ 50 crore. The floating rate for the coming year has been set at 7.00%.',
      '',
      `**Fixed side:** 4.25 × ${toDecimals(F_SUM, 4)} + 50 × ${toDecimals(FACTORS[2], 4)} = **${cr(FIXED)}**.`,
      `**Floating side:** (50 + 3.5) × ${toDecimals(FACTORS[0], 4)} = **${cr(FLOATING)}**.`,
      `**Worth to Kosi Bricks:** it holds the floating side and owes the fixed one, a **loss of ${cr(VALUE)}**. To leave the swap today, it must pay about this sum.`,
      `**Quick check:** it pays 1.50% more than the market, or ₹ 0.75 crore a year. 0.75 × ${toDecimals(F_SUM, 4)} = ₹ ${toDecimals(0.75 * F_SUM, 4)} crore.`,
      'Was the swap a mistake? No. The loan has become cheaper by just as much. The company wanted a level cost, and it has one.',
      '',
      '**Protection:** a fund holds bonds with a face value of ₹ 20 crore and buys protection at 150 basis points, paid once a year.',
      `**Premium:** ₹ 20 crore × 1.50% = **${rs(PREMIUM)} a year**.`,
      `**After a default** with a recovery of 40%, the seller pays ₹ 20 crore × 60% = **${rs(PAID_OUT)}**. The bonds are still worth ₹ 8 crore, so the face value is complete.`,
    ].join('\n'),
    table: { caption: 'Discount factors two years later', head: ['Paid after', 'Factor'], rows: FACTORS.map((f, i) => [`${i + 1} year${i > 0 ? 's' : ''}`, toDecimals(f, 4)]) },
  },
  { type: 'diagram', svg: protectionPicture(), alt: 'The protection buyer holds bonds of a borrower: it has lent money and gets interest and principal. It pays a premium to the protection seller. After a credit event the seller pays the loss on the face value. The borrower is not a party to the contract.' },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Interest rate swap', 'Two parties exchange interest payments on the same notional principal, mostly fixed against floating.', 'Pay 8.5%, receive the reference rate, on ₹ 50 crore.', 'Thinking that the principal is paid over.'),
  card('c1', 'Payer of the fixed rate', 'Gains if market rates rise, loses if they fall.', 'Floating rate goes from 7% to 9%: more comes in, the same goes out.', 'Mixing up payer and receiver.'),
  card('c1', 'Swap and loan', 'Two separate contracts. The loan goes on, and so does the swap if the loan is repaid early.', 'Loan repaid after two years, swap for six: four years left open.', 'Expecting the swap to end with the loan.'),
  card('c2', 'Whole gain from relative cost', '|gap in the fixed market − gap in the floating market|.', '1.6% − 0.6% = 1.0%.', 'Adding the two gaps.'),
  card('c2', 'Who borrows where?', 'Each borrows where it is relatively better off: the strong one where its lead is larger.', 'Lead of 1.6% fixed, 0.6% floating: strong one borrows fixed.', 'Sending both to the market that they want.'),
  card('c2', 'When there is no gain', 'Both gaps are equal, or each wants the loan in which it is relatively better off anyway.', 'Dearer by 1.5% in both markets: nothing to share.', 'Taking a better rating for a gain.'),
  card('c3', 'Cost after a swap', 'Own interest + what the swap pays − what it brings.', '(reference rate + 0.9%) + 8.5% − reference rate = 9.4%.', 'Forgetting the margin above the reference rate.'),
  card('c3', 'Margin of the bank', 'Fixed rate received − fixed rate paid, plus any gap on the floating sides.', '8.50% − 8.30% = 0.20%.', 'Counting the principal of both swaps.'),
  card('c3', 'Why a bank in the middle?', 'It finds both parties, fits sums and dates, and bears the risk that one of them fails.', 'The companies need not know each other.', 'Thinking that it takes a view on rates.'),
  card('c4', 'Net payment', 'Principal × (fixed − floating) × days ÷ 365. Above nil: the payer of the fixed rate pays.', '₹ 50 crore × 1.4% × 182 ÷ 365 = ₹ 34,90,411.', 'Taking a full year.'),
  card('c4', 'Set first, paid later', 'With a three-month or six-month rate, the payment is set at the start of the period and paid at its end.', 'Set on 1 April, paid on 1 July.', 'Using the rate of the payment day.'),
  card('c4', 'Overnight rate', 'It is compounded from day to day over the period. So the payment is known only at the end.', '(1 + r₁ × d₁ ÷ 365) × (1 + r₂ × d₂ ÷ 365) − 1.', 'Adding the rates without interest on interest.'),
  card('c5', 'Fixed side as a bond', 'Fixed payment × sum of the factors + principal × last factor.', '4.25 × 2.6243 + 50 × 0.8163 = 51.97.', 'Leaving out the principal.'),
  card('c5', 'Floating side as a bond', '(Principal + next payment) × factor of the next date.', '(50 + 3.5) × 0.9346 = 50.00.', 'Forecasting all later rates.'),
  card('c5', 'Fair swap rate', '(1 − last factor) ÷ sum of the factors.', '(1 − 0.8163) ÷ 2.6243 = 7.00%.', 'Dividing by the number of years.'),
  card('c5', 'Leaving a swap', 'The party for whom the swap is worth more than nil is paid by the other.', 'Pays 8.5%, market 7.0%: this party has to pay.', 'Expecting to leave for nothing.'),
  card('c6', 'Swap for a bank with fixed loans', 'Pay fixed, receive floating. The margin over floating deposits is then safe.', 'Loans at 9%, deposits that move.', 'Receiving fixed, which doubles the risk.'),
  card('c6', 'Basis swap', 'Floating against floating, on two reference rates.', 'Three-month bill rate against overnight rate.', 'Looking for a fixed rate in it.'),
  card('c6', 'Swaption', 'A right, but no duty, to enter into a swap. The premium is the price of the choice.', 'For a bid that may be lost.', 'Mixing it up with a forward swap, which binds both.'),
  card('c7', 'Credit default swap', 'Premium until the end or until a credit event, against payment of the loss.', '150 basis points on ₹ 20 crore: ₹ 30 lakh a year.', 'Thinking that the borrower has to agree.'),
  card('c7', 'Cash settlement', 'Notional amount × (1 − recovery rate). The buyer keeps the bonds.', '₹ 20 crore × 60% = ₹ 12 crore.', 'Multiplying by the recovery rate.'),
  card('c7', 'Physical settlement', 'The buyer hands over the bonds and gets the full notional amount.', '₹ 20 crore against bonds worth ₹ 8 crore.', 'Keeping the bonds as well.'),
  card('c8', 'Spread and chance of default', 'Spread ÷ (1 − recovery rate) gives a rough yearly chance of default.', '2.4% ÷ 60% = 4% a year.', 'Dividing by the recovery rate.'),
  card('c8', 'What protection leaves open', 'Higher market rates, events not named, the time after the end, and the failure of the seller.', 'Seller from the same group as the borrower.', 'Calling a protected bond free of risk.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A cinema chain pays 8.9% fixed on a loan. It could also have borrowed at the reference rate + 0.8%. A bank offers a swap in which the chain receives 8.4% fixed and pays the reference rate. The chain would like a floating rate. How does loan plus swap compare with the floating rate loan?',
    hints: ['Put together the two payments that go out and the one that comes in.'],
    working: '8.9% + reference rate − 8.4% = reference rate + 0.5%. This is 0.3% below the reference rate + 0.8%.',
    explanation: 'It is cheaper by 0.3% a year. What the swap leaves of the fixed loan is a margin of 0.5% over the reference rate.',
    choices: [
      ['It is dearer by 0.5% a year, as 8.9% goes out and 8.4% comes in', 'Compared the two fixed rates only.', 'The 0.5% is the margin over the reference rate. Set it against the 0.8% of the other loan.', 'key'],
      ['It is cheaper by 0.5% a year, as only this margin is left over', 'Took the margin for the saving.', 'The saving is the difference between the two margins.'],
      'It is cheaper by 0.3% a year, at the reference rate + 0.5%',
      ['It is dearer by 1.3% a year, at the reference rate + 1.3%', 'Added both margins.', 'The 0.8% belongs to a loan that is not taken.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company has paid 7.8% fixed in a five-year swap for two years. In this time the reference rate was far lower, and the company paid net sums on every date. Today a new swap for three years costs 7.8% again, with the same dates. The payment of today has been made. What is the old swap worth now?',
    hints: ['What would the company have to pay for a new swap that does the same?'],
    working: 'Old swap: pay 7.8% for three years. New swap: pay 7.8% for three years, worth nil.',
    explanation: 'About nil. The value looks at payments that are still to come. What was paid in the past is gone, and made up for by a cheaper loan.',
    choices: [
      ['A loss, as the company has paid on every date so far', 'Counted the past.', 'The value depends on future payments only.', 'key'],
      ['A gain, as the net payments must turn round from now on', 'Expected a balance over the whole life.', 'Nothing makes good what was paid. The market expects no gain from here on.'],
      'About nil, as a new swap would cost just the same',
      ['The notional principal, as it is still owed by the bank', 'Took the principal for a debt.', 'It is only there to reckon the interest.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A finance firm sold protection on ₹ 10 crore of bonds at 200 basis points a year, paid at the end of each year. After three premiums the borrower defaults, and 30% of face value is recovered. The contract is settled in cash. What is the result of the finance firm over the three years, leaving out interest?',
    hints: ['Three premiums came in. What goes out?'],
    working: 'Premiums: 3 × ₹ 20 lakh = ₹ 0.6 crore. Payment: 10 × 70% = ₹ 7 crore. 0.6 − 7 = −6.4.',
    explanation: 'A loss of ₹ 6.4 crore. The seller earns little in good years and loses much in a bad one, just like a holder of the bonds.',
    choices: [
      'A loss of ₹ 6.4 crore',
      ['A loss of ₹ 2.4 crore', 'Paid out the recovery.', 'The seller pays the 70% that is lost, and not the 30% that is recovered.', 'key'],
      ['A loss of ₹ 9.4 crore', 'Paid the full notional amount.', 'With cash settlement the recovery stays with the buyer and is taken off.'],
      ['A gain of ₹ 0.6 crore', 'Left out the payment after the default.', '₹ 7 crore goes out.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In a swap on ₹ 100 crore, a company pays 8.0% a year fixed and receives the six-month reference rate. Payments are made every half-year. The next one is due in 3 months, the last one in 9 months. The floating rate for the running period was set at 7.6% a year. Discount factors are 0.9827 for 3 months and 0.9453 for 9 months. What is the swap worth to the company today?',
    hints: ['Take each side as a bond. What is the floating side worth right after the next payment?'],
    working: 'Fixed: 4 × 0.9827 + 104 × 0.9453 = 102.2420. Floating: (100 + 3.8) × 0.9827 = 102.0043. 102.0043 − 102.2420 = −0.2377.',
    explanation: 'A loss of about ₹ 0.24 crore. The factors already hold the time to each payment, here 3 and 9 months. It makes no difference whether they were worked out with yearly or with continuous interest.',
    choices: [
      ['A gain of ₹ 0.24 crore', 'Turned the two sides round.', 'The company owes the fixed side, which is worth more.', 'key'],
      ['A loss of ₹ 2.24 crore', 'Took the floating side at its principal today.', 'It is worth its principal right after the next payment, and not three months before.'],
      'A loss of ₹ 0.24 crore',
      ['A loss of ₹ 3.97 crore', 'Left out the next floating payment.', 'In three months the company also receives ₹ 3.8 crore of interest.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A company has a swap on ₹ 100 crore with a finance firm. Today the finance firm fails. A net payment of ₹ 0.4 crore to the company was due today. New swaps show that the rest of the swap is worth ₹ 2.1 crore to the company. How much is at risk for the company?',
    hints: ['What would it cost to replace the swap, and what else is owed?'],
    working: '0.4 + 2.1 = 2.5.',
    explanation: '₹ 2.5 crore, and less if collateral was given. If the swap were worth more to the finance firm, the company would lose nothing by the failure.',
    choices: [
      ['₹ 102.5 crore', 'Added the notional principal.', 'It was never paid over, so it cannot be lost.', 'key'],
      ['₹ 0.4 crore', 'Counted the payment of today only.', 'The later payments have a worth of ₹ 2.1 crore, and are lost as well.'],
      '₹ 2.5 crore',
      ['₹ 1.7 crore', 'Took the payment off the value.', 'Both are owed to the company.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A housing finance company lends at fixed rates and borrows at a floating rate. It enters into a swap and pays fixed. A year later, half of its borrowers repay early because market rates have fallen. What is its problem with the swap?',
    hints: ['What did the swap protect, and what is left of it?'],
    working: 'The swap still costs the old fixed rate on the full principal. The loans that were to pay for it are half gone.',
    explanation: 'The swap is now too large, and it has lost worth, since rates have fallen. Borrowers repay just when it hurts most. A swap with a falling principal, or a right to end it, would have fitted better.',
    choices: [
      ['None, as the swap shrinks by itself when loans are repaid', 'Tied the swap to the loans.', 'It is a contract of its own on a principal that was agreed.', 'key'],
      'It pays the old fixed rate on a sum for which half of the loans are gone',
      ['It gets the old fixed rate on a sum that is larger than its loans', 'Turned the two sides round.', 'It pays the fixed rate and receives the floating one.'],
      ['It has to pay the notional principal of the loans that were repaid', 'Took the principal for a real debt.', 'It is never paid over.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: exchange the interest, keep the loan'),
  cardsLevel(T, 2, 'Cards: swaps, values and protection'),
  questionLevel(T, 3, 'recognition', 'Terms, kinds and first sums', 10, 0.8, { templateIds: ['R08.match-parts-of-swaps', 'R08.which-kind-of-swap', 'R08.tf-interest-rate-swaps', 'R08.whole-gain-from-relative-cost'] }),
  questionLevel(T, 4, 'practice', 'Costs, payments and premiums', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From two loans to one swap', 8, 0.7, { templateIds: ['R08.who-borrows-where-before-a-swap', 'R08.cost-after-the-gain-is-shared', 'R08.yearly-income-of-the-bank-in-the-middle', 'R08.interest-of-a-period-on-loan-and-swap'], handwrittenIds: hwIds(T, 1) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Values and uses', 10, 0.7, { templateIds: ['R08.value-of-the-floating-side', 'R08.fair-fixed-rate-of-a-new-swap', 'R08.income-of-an-investor-after-a-swap', 'R08.three-statements-on-swaps', 'R08.interest-of-a-period-on-loan-and-swap'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 7, 'medium', 'Protection against a default', 10, 0.7, { templateIds: ['R08.what-each-party-has-after-settlement', 'R08.loss-with-protection-for-a-part', 'R08.three-statements-on-credit-default-swaps', 'R08.what-is-left-after-paying-for-protection'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Interest rate swap', definition: 'A contract in which two parties exchange interest payments on the same notional principal, mostly a fixed rate against a floating one.' },
  { term: 'Notional principal', definition: 'The sum on which the payments of a contract are reckoned. It is not paid over.' },
  { term: 'Reference rate', definition: 'A published market rate that sets the floating payments of a contract.' },
  { term: 'Reset date', definition: 'The day on which the floating rate for the next period is set.' },
  { term: 'Swap rate', definition: 'The fixed rate at which a new swap is worth nil to both parties.' },
  { term: 'Netting', definition: 'Paying over only the difference when two sums are due between the same parties on one day.' },
  { term: 'Relative cost advantage', definition: 'The position of a borrower that is better off in one loan market than in another, compared with a second borrower.' },
  { term: 'Basis swap', definition: 'A swap in which both parties pay a floating rate, each with another reference rate.' },
  { term: 'Basis risk', definition: 'The risk that two rates or prices that should move together drift apart.' },
  { term: 'Amortising swap', definition: 'A swap whose notional principal falls by an agreed plan.' },
  { term: 'Swaption', definition: 'An option that gives the right to enter into a swap at an agreed fixed rate.' },
  { term: 'Credit default swap', definition: 'A contract in which a seller of protection makes good the loss after a credit event of a named borrower, in return for a regular premium.' },
  { term: 'Reference entity', definition: 'The borrower whose credit events set off the payment in a credit default swap.' },
  { term: 'Credit event', definition: 'An event named in the contract, such as bankruptcy or failure to pay, after which the seller of protection has to pay.' },
  { term: 'Recovery rate', definition: 'The part of the face value of a debt that its holders still get after a default.' },
  { term: 'Credit spread', definition: 'The yearly premium for protection, or the extra yield of a bond for its risk of default. It is given in basis points.' },
  { term: 'Counterparty risk', definition: 'The risk that the other party to a contract does not meet its duties.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Interest rate and credit default swaps',
    summary: 'The plain swap of a fixed against a floating rate; the gain from a difference in relative cost and how it is shared, with and without a bank; the net payment on each date; the value of a running swap as the difference of two bonds and the fair swap rate; uses for borrowers, investors and banks, and other kinds of swaps; and credit default swaps with premium, settlement, use and limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
