/** F02 word templates: why money has a time value, which tool fits a stream, loans, growing streams, and growth rates. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './F02.shared';

const TIME_FACTS: Fact[] = [
  fact('A rupee today is worth more than a rupee due in a year, even if prices do not rise.', 'If prices do not rise, a rupee due in a year is worth as much as a rupee today.', 'Money in hand can earn a return. Inflation is one more reason, and not the only one.'),
  fact('Sums of different years can be added only after they are moved to one date.', 'Sums of different years can be added as they stand if they are in the same currency.', 'Each date gives a rupee another worth, so one date has to be chosen first.'),
  fact('Two streams compared at their value today rank the same as when compared at their value in the last year.', 'Two streams may rank one way at their value today and the other way at their value in the last year, at one and the same rate.', 'Moving both to another date multiplies both by the same factor.'),
  fact('The higher the discount rate, the lower the present value of a sum due later.', 'The higher the discount rate, the higher the present value of a sum due later.', 'A high rate means that a small sum today would grow to the same amount.'),
  fact('The discount rate stands for what the money could earn elsewhere at the same risk.', 'The discount rate stands for the rate at which prices rise, and for nothing else.', 'It is the cost of giving up another use of the money. Expected inflation is only one part of it.'),
  fact('With interest compounded more than once a year, the effective rate is above the nominal rate.', 'With interest compounded more than once a year, the effective rate is below the nominal rate.', 'Interest added during the year earns interest itself.'),
  fact('A high discount rate cuts the value of distant sums much more than that of near ones.', 'A high discount rate cuts the value of near and of distant sums by the same percentage.', 'The rate works once for each year of waiting.'),
  fact('If a lender takes off a fee when paying out the loan, the true cost is above the stated rate.', 'If a lender takes off a fee when paying out the loan, the true cost is still the stated rate.', 'The borrower pays for the fee and has less money to use.'),
  fact('The real rate shows how fast buying power grows after inflation.', 'The real rate shows how fast the number of rupees grows before inflation.', 'It is found by dividing the growth of money by the growth of prices.'),
];

const LOAN_FACTS: Fact[] = [
  fact('In a loan with equal instalments, the interest part falls from year to year.', 'In a loan with equal instalments, the interest part is the same in every year.', 'Interest runs on the balance, and each instalment brings the balance down.'),
  fact('In a loan with equal instalments, the part that repays the loan grows from year to year.', 'In a loan with equal instalments, the part that repays the loan falls from year to year.', 'The instalment stays level while the interest in it shrinks.'),
  fact('The balance of a loan is the present value of the instalments still to come, at the rate of the loan.', 'The balance of a loan is the plain sum of the instalments still to come.', 'The instalments to come contain interest for years that have not passed yet.'),
  fact('With equal instalments, less than half of the loan is repaid when half of the instalments are paid.', 'With equal instalments, exactly half of the loan is repaid when half of the instalments are paid.', 'Early instalments go largely on interest.'),
  fact('A longer term lowers the yearly instalment and raises the total interest.', 'A longer term lowers the yearly instalment and the total interest as well.', 'Less is repaid each year, so interest runs on a larger balance for longer.'),
  fact('If equal parts of the loan are repaid each year, the yearly payment falls over time.', 'If equal parts of the loan are repaid each year, the yearly payment is level over time.', 'The part of the loan is the same each year, but the interest on the balance falls.'),
  fact('If a payment is smaller than the interest of the year, the loan grows.', 'If a payment is smaller than the interest of the year, the loan falls a little.', 'The unpaid interest is added to what is owed.'),
  fact('At the rate of the loan, all its instalments together are worth the sum borrowed.', 'At the rate of the loan, all its instalments together are worth more than the sum borrowed.', 'The instalment is worked out so that both sides are equal on the day of the loan.'),
];

const GROW_FACTS: Fact[] = [
  fact('The value of a growing perpetuity is the next payment ÷ (rate − growth).', 'The value of a growing perpetuity is the next payment ÷ (rate + growth).', 'Growth makes the stream worth more, so it must make the divisor smaller.'),
  fact('The formula for a growing perpetuity needs a rate above the growth.', 'The formula for a growing perpetuity works for any growth, even one above the rate.', 'If payments grew as fast as the rate, or faster, the sum of their present values would have no limit.'),
  fact('A level perpetuity is a growing perpetuity with a growth of nil.', 'A level perpetuity is a growing perpetuity whose growth equals the rate.', 'With no growth the divisor is the rate alone.'),
  fact('If the last payment has just been made, it must be raised by the growth before the formula is used.', 'If the last payment has just been made, it goes into the formula as it stands.', 'The formula starts from the next payment, one year from now.'),
  fact('Rent that falls by 2% a year for ever is valued by dividing the next rent by the rate plus 2%.', 'Rent that falls by 2% a year for ever is valued by dividing the next rent by the rate less 2%.', 'A fall is a negative growth, so taking it off the rate adds 2%. The value comes out lower than for a level rent.'),
  fact('A growing annuity is worth less than a growing perpetuity with the same first payment, rate and growth.', 'A growing annuity is worth more than a growing perpetuity with the same first payment, rate and growth.', 'The perpetuity has all the payments of the annuity, and more after them.'),
  fact('If payments grow at exactly the discount rate, each of them has the same present value.', 'If payments grow at exactly the discount rate, later payments have a lower present value.', 'Growth raises each payment by just what one more year of discounting takes away.'),
  fact('A small change in the growth assumed can move the value of a growing perpetuity a great deal.', 'A small change in the growth assumed hardly moves the value of a growing perpetuity.', 'The divisor is a small difference. From 10% − 5% to 10% − 6% it shrinks by a fifth.'),
];

const GROWTH_FACTS: Fact[] = [
  fact('The compound annual growth rate depends only on the first figure, the last figure and the number of years between them.', 'The compound annual growth rate depends on every figure of the years in between.', 'It asks which steady rate leads from the first figure to the last.'),
  fact('If yearly rates differ, the compound rate is below their plain average.', 'If yearly rates differ, the compound rate is above their plain average.', 'Gains and losses work on changing bases. The two agree only when every year has the same rate.'),
  fact('A fall of 50% followed by a rise of 50% leaves a loss.', 'A fall of 50% followed by a rise of 50% leaves the value unchanged.', '₹ 100 falls to ₹ 50 and rises to ₹ 75.'),
  fact('A compound annual growth rate says nothing about ups and downs on the way.', 'A compound annual growth rate shows how much the figures moved up and down on the way.', 'Two firms may share the rate, one with steady growth and one with wild swings.'),
  fact('From the figure of 2020-21 to that of 2025-26 there are five years of growth.', 'From the figure of 2020-21 to that of 2025-26 there are six years of growth.', 'There are six figures, and five steps between them.'),
  fact('A very low first year makes the compound rate look high.', 'A very low first year makes the compound rate look low.', 'The rate measures the climb from the first figure, so a weak start flatters it.'),
  fact('The rule of 72 gives about 8 years for money to double at 9% a year.', 'The rule of 72 gives about 11 years for money to double at 9% a year.', 'Divide 72 by the rate: 72 ÷ 9 = 8.'),
  fact('Near a rate of 8% a year, the rules of 72 and 69 both give about nine years for money to double.', 'Near a rate of 8% a year, the rule of 72 is wrong by more than a year.', 'Money needs 9.01 years at 8%. The rules give 9.0 and 8.98 years.'),
  fact('The rule of 69 adds 0.35 after dividing 69 by the rate.', 'The rule of 69 takes away 0.35 after dividing 69 by the rate.', 'The small addition corrects for interest that is compounded once a year.'),
];

type Tool = 'deferred' | 'growing' | 'forever' | 'due' | 'uneven';
const whichStream = classifyTemplate<Tool>({
  id: 'F02.what-kind-of-stream-is-it',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    deferred: { label: 'A deferred annuity', means: 'A deferred annuity has equal payments that begin only after some empty years.' },
    growing: { label: 'A growing annuity', means: 'A growing annuity has payments that rise at a steady rate and stop at a set date.' },
    forever: { label: 'A perpetuity', means: 'A perpetuity has payments that never stop.' },
    due: { label: 'An annuity due', means: 'An annuity due has equal payments at the start of each period, the first one today.' },
    uneven: { label: 'An uneven stream', means: 'An uneven stream has payments that follow no steady pattern, so each is discounted by itself.' },
  },
  ask: 'What kind of stream is this, seen from today?',
  hints: ['When does the first payment come, are the payments alike, and do they ever stop?'],
  items: [
    item('Asha will get ₹ 60,000 at the end of each year for ten years. The first payment comes six years from now.', 'deferred', 'due', 'The payments are equal, and five years pass without one.'),
    item('A bank asks for nothing in the first two years. After that, a loan is repaid in eight equal yearly instalments.', 'deferred', 'uneven', 'Equal payments start after a wait.'),
    item('An orchard gives no crop for four years. A buyer has promised ₹ 3 lakh for each of the twelve crops after that.', 'deferred', 'growing', 'The sums are equal and start late.'),
    item('Rent starts at ₹ 2 lakh a year and rises by 6% every year until the lease ends after nine years.', 'growing', 'deferred', 'The rate of rise is steady and there is a last payment.'),
    item('An engineer signs for seven years. The yearly fee is ₹ 8 lakh at first and goes up by 10% each year.', 'growing', 'uneven', 'The fees differ, but by one steady rate, so a formula fits.'),
    item('Royalty on a patent is ₹ 5 lakh for the next year. It should fall by 5% a year until the patent ends in year 11.', 'growing', 'uneven', 'A steady fall is a negative growth, and there is a last payment.'),
    item('A temple trust gives ₹ 1,00,000 to a school at the end of every year, with no end date.', 'forever', 'growing', 'Equal payments go on without an end.'),
    item('An old government bond pays ₹ 9 at the end of every year. The sum lent will never be paid back.', 'forever', 'deferred', 'There is no last payment.'),
    item('A firm pays insurance of ₹ 40,000 today and the same sum at the start of each of the next four years.', 'due', 'deferred', 'The first payment is made today.'),
    item('Shop rent of ₹ 25,000 is payable on the first day of each month for a year, beginning today.', 'due', 'growing', 'Equal sums fall at the start of each period.'),
    item('A mine should give ₹ 12 lakh, ₹ 30 lakh, ₹ 18 lakh and ₹ 4 lakh over the next four years.', 'uneven', 'growing', 'No single rate links one sum to the next.'),
    item('A film brings in ₹ 90 lakh in its first year, ₹ 20 lakh in the second and ₹ 14 lakh in the third.', 'uneven', 'growing', 'The sums fall by a different rate each year.'),
  ],
});

const timeFacts = factTemplate({ id: 'F02.true-of-money-over-time', conceptId: 'c1', difficulty: 'easy', about: 'the time value of money', facts: TIME_FACTS, hints: ['What could the money do in the meantime?'] });
const loanFacts = factTemplate({ id: 'F02.true-of-equal-instalments', conceptId: 'c4', difficulty: 'easy', about: 'the repayment of loans that carry interest', facts: LOAN_FACTS, hints: ['On what sum does the interest of a year run?'] });
const growFacts = statementsTemplate({ id: 'F02.three-statements-on-growing-streams', conceptId: 'c5', difficulty: 'complex', about: 'streams of payments that grow, discounted at a rate above nil', facts: GROW_FACTS, hints: ['Try each one with a first payment of ₹ 100, a rate of 10% and a growth of 5%.'] });
const growthTf = tfTemplate({ id: 'F02.tf-growth-rates', conceptId: 'c7', difficulty: 'medium', facts: GROWTH_FACTS, hints: ['Try it with ₹ 100.'] });

const matchTools = matchTemplate({
  id: 'F02.match-need-and-factor',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Interest is earned once a year at rate r. Match each need with the step that meets it.',
  heads: ['Need', 'Step'],
  hints: ['Is the unknown a single sum or a yearly sum, and is it wanted today or later?'],
  pairs: [
    ['The yearly deposit that builds up a known sum', 'Sum ÷ future value factor of an annuity'],
    ['The yearly instalment that repays a loan', 'Loan ÷ present value factor of an annuity'],
    ['The single deposit today that grows to a known sum', 'Sum ÷ future value factor of a single sum'],
    ['The balance after some instalments', 'Instalment × present value factor of the years left'],
    ['What equal yearly deposits will grow to', 'Deposit × future value factor of an annuity'],
    ['The value of a level payment that never ends', 'Payment ÷ r'],
    ['The value of a payment that rises at rate g for ever', 'Next payment ÷ (r − g)'],
    ['The value of equal payments that begin after k empty years', 'Payment × (annuity factor of all the years − that of k years)'],
  ],
});

export const wordTemplates: Template[] = [timeFacts, whichStream, loanFacts, matchTools, growFacts, growthTf].map((t) => twoMarks(t as Template));
