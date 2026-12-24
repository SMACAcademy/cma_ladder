/**
 * A86 Employee benefits, Ind AS 19 and AS 15: the topic pack. Four kinds of benefits, short-term benefits, two kinds of plans, projected unit
 * credit, plan assets and net interest, remeasurement, past service cost and gratuity under the Labour Codes, and the two standards compared.
 */
import { chargeUnderAs15, planYear, projectedUnitCredit, type PlanYear } from '@/engine/accounting/employeeBenefits';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A86';

const concepts: Concept[] = [
  { id: 'c1', title: 'Four kinds of employee benefits', oneLiner: 'Short-term, post-employment, other long-term, and termination benefits.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Short-term benefits, leave and bonus', oneLiner: 'Charge what is expected to be paid for the work of the year. No discounting.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Defined contribution, defined benefit', oneLiner: 'Who bears the risk: the staff, or the company?', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Projected unit credit', oneLiner: 'Each year of service earns its own part of the benefit, taken at present value.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Net liability and net interest', oneLiner: 'Obligation less plan assets. Net interest runs on it at the discount rate.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Remeasurement', oneLiner: 'Actuarial gains and losses: other comprehensive income under Ind AS 19.', links: ['c5', 'c8'] },
  { id: 'c7', title: 'Past service cost, and gratuity', oneLiner: 'A better plan for past years is a cost at once under Ind AS 19.', links: ['c4', 'c8'] },
  { id: 'c8', title: 'Ind AS 19 and AS 15 compared', oneLiner: 'They differ on gains and losses, return on plan assets, and past service cost.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the figures of the example

/** Three years at ₹ 1,21,000 each, paid at the end of the third, at 10%. */
export const credit = projectedUnitCredit(121_000, 10, 3);

/** Sharavati Ltd, year ended 31 March 2027. */
export const S: PlanYear = {
  rate: 7,
  obligation: { opening: 6_000_000, service: 700_000, paid: 400_000, closing: 6_900_000 },
  assets: { opening: 4_500_000, contributed: 600_000, paid: 400_000, closing: 5_100_000 },
};
export const year = planYear(S);
export const expectedReturn = (S.assets.opening * 8) / 100;
export const oldCharge = chargeUnderAs15(S, expectedReturn);

const n = (x: number) => (x === 0 ? 'Nil' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example, suppose the plan assets of Sharavati Ltd had stood at ₹ 49,00,000 on 31 March 2027, and not at ₹ 51,00,000. All else is the same. What changes in the accounts under Ind AS 19?',
    hints: ['Does net interest depend on what the plan assets earned?'],
    working: 'Expected plan assets: ₹ 50,15,000. At ₹ 49,00,000 there is a loss of ₹ 1,15,000, where there was a gain of ₹ 85,000. So the loss in other comprehensive income rises by ₹ 2,00,000 to ₹ 2,95,000.',
    explanation: 'Profit or loss takes interest at the discount rate, whatever the assets earn. A poor return goes into other comprehensive income.',
    choices: [
      ['The cost in profit or loss rises by ₹ 2,00,000', 'Sent the poor return to profit or loss.', 'Net interest uses the discount rate and does not change.', 'key'],
      ['Nothing, as the plan bears the loss', 'Took the plan for one with defined contributions.', 'The company has promised the benefit, so its net liability rises.'],
      'The loss in other comprehensive income rises by ₹ 2,00,000',
      ['The net liability falls by ₹ 2,00,000', 'Turned the effect round.', 'Fewer plan assets leave more for the company to pay.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Suppose Sharavati Ltd had also raised its gratuity for past years on 31 March 2027. This adds ₹ 3,00,000 to the obligation: ₹ 1,20,000 for vested benefits, and ₹ 1,80,000 for benefits that vest after three years on average. What does this add to the cost in profit or loss for 2026-27 under Ind AS 19?',
    hints: ['Does Ind AS 19 ask whether benefits have vested?'],
    working: 'Past service cost: ₹ 1,20,000 + ₹ 1,80,000 = ₹ 3,00,000, all in 2026-27.',
    explanation: 'Ind AS 19 charges past service cost in full when the plan is changed. Under AS 15 the ₹ 1,80,000 would be spread over the three years to come.',
    choices: [
      ['₹ 1,20,000', 'Took the vested part only.', 'This is the charge of 2026-27 under AS 15.', 'key'],
      ['₹ 1,80,000', 'Took the part that has not vested only.', 'Both parts are past service cost.'],
      '₹ 3,00,000',
      ['Nothing, as it goes into other comprehensive income', 'Took a change of the plan for a remeasurement.', 'Past service cost is a part of the service cost.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four kinds of benefits**',
      'Staff work now, and get some of their reward later. The accounts have to show the cost in the year of the work. **Ind AS 19** and **AS 15** both sort benefits into four kinds:',
      '- **Short-term:** wages, bonus and leave settled within twelve months after the year.',
      '- **Post-employment:** gratuity, pensions and provident fund.',
      '- **Other long-term:** a reward after 20 years of service, or leave saved up for many years.',
      '- **Termination:** paid for leaving, and not for work.',
      '',
      '**Short-term benefits**',
      'Charge what the company expects to pay for the work of the year. Nothing is discounted.',
      '- **Leave that can be carried forward** is a cost of the year in which it is earned. Provide for the days that are expected to be used or paid out.',
      '- **Leave that lapses** is a cost only when it is taken.',
      '- **Bonus and shares of profit** are a liability if the company has no realistic choice but to pay. Allow for staff who will leave before they get it.',
      '',
      '**Two kinds of plans for the time after employment**',
      '- **Defined contribution:** the company pays fixed sums into a fund and owes nothing more. The cost of the year is the contribution for the year.',
      '- **Defined benefit:** the company promises the benefit itself. If the money is short, the company has to find it. Gratuity based on the last salary is of this kind.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Projected unit credit: ₹ 1,21,000 earned in each of three years, all paid at the end of the third, discount rate 10%',
      head: ['Year', 'Opening obligation ₹', 'Interest ₹', 'Current service cost ₹', 'Closing obligation ₹'],
      rows: credit.map((y) => [String(y.year), n(Math.round(y.opening)), n(Math.round(y.interest)), n(Math.round(y.service)), n(Math.round(y.closing))]),
    },
  },
  {
    type: 'text',
    md: [
      '**How to read the table**',
      'Each year of service earns one unit of ₹ 1,21,000. The unit of the first year is paid two years later, so it costs 1,21,000 ÷ 1.10² = ₹ 1,00,000. This is **current service cost**. The obligation then grows by **interest** as payment comes nearer. After three years it is 3 × 1,21,000 = ₹ 3,63,000.',
      'In practice an actuary also allows for salary rises, for staff who leave and for how long people live. The discount rate for plans in rupees comes from the market yield on government bonds.',
      '',
      '**The balance sheet**',
      '**Net liability** = present value of the obligation − fair value of the plan assets. Plan assets are held by a separate fund and may be used only for the benefits. A surplus is an asset only up to the **asset ceiling**: the present value of refunds and lower contributions that the company can get.',
      '',
      '**The year under Ind AS 19**',
      '- **Profit or loss:** service cost, and **net interest**. Net interest is the opening net liability × the discount rate, adjusted for payments during the year.',
      '- **Other comprehensive income:** **remeasurements**. These are actuarial gains and losses on the obligation, the return on plan assets above or below the interest income, and changes in the effect of the ceiling. They are not moved to profit or loss later.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one year of a gratuity plan',
    md: [
      `Sharavati Ltd follows Ind AS. On 1 April 2026 its gratuity obligation is ${r(S.obligation.opening)} and the plan assets are ${r(S.assets.opening)}. The discount rate is 7%. The current service cost of 2026-27 is ${r(S.obligation.service)}. On 31 March 2027 the company pays ${r(S.assets.contributed)} into the plan, and the plan pays ${r(S.assets.paid)} to staff who retire. The actuary then puts the obligation at ${r(S.obligation.closing)}. The plan assets are worth ${r(S.assets.closing)}.`,
      '',
      `- **Interest:** 60,00,000 × 7% = ${n(year.interestCost)} on the obligation, and 45,00,000 × 7% = ${n(year.interestIncome)} on the plan assets. Net interest is ${n(year.netInterest)}.`,
      `- **Cost in profit or loss:** 7,00,000 + 1,05,000 = **${n(year.profitOrLoss)}**.`,
      '- **Expected closing obligation:** 60,00,000 + 4,20,000 + 7,00,000 − 4,00,000 = 67,20,000. It is 69,00,000, so there is an actuarial loss of 1,80,000.',
      '- **Expected closing plan assets:** 45,00,000 + 3,15,000 + 6,00,000 − 4,00,000 = 50,15,000. They are 51,00,000, so there is a gain of 85,000.',
      `- **Loss in other comprehensive income:** 1,80,000 − 85,000 = **${n(year.oci)}**.`,
    ].join('\n'),
    table: {
      caption: 'Net liability of Sharavati Ltd, 2026-27',
      head: ['Step', 'Amount ₹'],
      rows: [
        ['Net liability on 1 April 2026: 60,00,000 − 45,00,000', n(year.openingLiability)],
        ['Add: cost in profit or loss', n(year.profitOrLoss)],
        ['Add: loss in other comprehensive income', n(year.oci)],
        ['Less: contribution', n(S.assets.contributed)],
        ['**Net liability on 31 March 2027: 69,00,000 − 51,00,000**', `**${n(year.closingLiability)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The same year under AS 15**',
      `AS 15 deducts the **expected return** on plan assets, and takes actuarial gains and losses to profit and loss at once. Suppose 8% was expected: 45,00,000 × 8% = ${n(expectedReturn)}. The plan assets earned ${n(year.actualReturn)}, so there is a gain of 40,000. The charge is 7,00,000 + 4,20,000 − 3,60,000 + 1,80,000 − 40,000 = **${n(oldCharge)}**. This is the sum of 8,05,000 and 95,000, so only the place differs.`,
      '',
      '**Past service cost**',
      'A plan may be changed for years that have passed. The rise in the obligation is **past service cost**. Ind AS 19 charges all of it when the plan is changed. AS 15 charges the part for vested benefits at once and spreads the rest evenly until it vests. A new assumption is something else: it brings an actuarial gain or loss.',
      '',
      '**Gratuity under the Labour Codes**',
      'Four Labour Codes have been in force in India since 21 November 2025. The Code on Social Security, 2020 now governs gratuity:',
      '- 15 days’ wages for each year of service, on the wages last drawn. A last part of more than six months counts as a year. There is an upper limit, set by notification.',
      '- Five years of service are needed. For staff on a fixed term one year is enough, and they get a share in proportion.',
      '- Wages are basic pay, dearness allowance and retaining allowance. If the payments that are left out come to more than one half of the total pay, the excess is added to wages.',
      '',
      'For many companies this raised the obligation for past years. A law had changed the plan, so the rise was past service cost, and no actuarial loss. It belongs to **2025-26**, the year in which the Codes came into force:',
      '- **Ind AS 19** charged all of it in 2025-26. The accounts for 2026-27 bear nothing more of it.',
      '- **AS 15** charged the vested part in 2025-26. The rest is spread until it vests, so 2026-27 and later years bear a share.',
      '- The rise in the obligation for **leave** that can be kept for years was charged at once under both standards.',
      '- A pay rise above what the actuary had assumed is not caused by the law. It is an actuarial loss.',
      '- Accounts of a year that ended before 21 November 2025, but were approved after it, keep their figures. The effect is disclosed if it is material.',
      '',
      '**Termination benefits**',
      'Under Ind AS 19 they are recorded when the offer can no longer be withdrawn, or with the costs of a related restructuring if that is earlier.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not charge gratuity when it is paid?**',
      'Think of a young firm with 200 staff, all aged 25. For many years nobody retires, and its accounts show no gratuity at all. Its prices look fine and its profits look high. Then a whole group retires, and every year brings a heavy cost for work that was done long ago.',
      'The work of today earns the gratuity of tomorrow. So its cost belongs next to the income that this work brings in. The sum is an estimate. But a careful estimate tells the owners more than a zero.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ind AS 19 and AS 15 compared',
      head: ['Point', 'Ind AS 19', 'AS 15'],
      rows: [
        ['Actuarial gains and losses of post-employment plans', 'Other comprehensive income', 'Profit and loss, at once'],
        ['Return on plan assets in profit or loss', 'Interest at the discount rate', 'Expected return'],
        ['Past service cost of such plans', 'At once', 'Vested: at once. The rest is spread until it vests'],
        ['Short-term benefit', 'Expected to be settled wholly within twelve months after the year', 'Falls due wholly within twelve months after the year'],
        ['Termination benefits', 'When the offer can no longer be withdrawn, or with a related restructuring', 'When there is a present duty, a probable payment and a reliable estimate'],
        ['Other long-term benefits', 'All changes in profit or loss', 'The same'],
        ['Small and medium-sized companies', 'No relief', 'Relief from some rules, but the obligation is still provided for'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Four kinds of benefits', 'Short-term, post-employment, other long-term, and termination.', 'Wages; gratuity; a reward after 20 years; pay for leaving early.', 'Calling every payment at the end a termination benefit.'),
  card('c1', 'Termination benefit', 'Given in exchange for the end of the employment, and not for work.', 'Pay for accepting an offer to leave early.', 'Taking gratuity on retirement for one.'),
  card('c1', 'Other long-term benefit', 'Paid during the employment, but later than twelve months after the year. All changes go to profit or loss.', 'Three months’ pay after 20 years.', 'Sending its actuarial losses to other comprehensive income.'),
  card('c2', 'Leave carried forward', 'A cost of the year in which it is earned. Provide for the days expected to be used or paid out.', '100 staff × 2 days × ₹ 1,000 = ₹ 2,00,000.', 'Providing for days that will lapse.'),
  card('c2', 'Bonus with a condition of staying', 'Provide for what is expected to be paid, after allowing for leavers.', '5% of profit in full, 4.5% expected: charge 4.5%.', 'Waiting until the bonus is paid.'),
  card('c3', 'Defined contribution plan', 'Fixed sums into a fund, and nothing more. Cost = contribution for the year.', '10% of wages into a pension fund.', 'Making good a loss of the fund in the accounts.'),
  card('c3', 'Defined benefit plan', 'The company promises the benefit and bears the risk.', 'Gratuity on the last salary.', 'Charging the contribution as the cost.'),
  card('c4', 'Projected unit credit', 'Each year of service earns one unit of the benefit, on the expected last salary, at present value.', '1,21,000 due in two years at 10%: ₹ 1,00,000.', 'Working on the salary of today.'),
  card('c4', 'Discount rate', 'Plans in rupees: market yield on government bonds, for a time like that of the benefits.', '7% on 1 April, for a plan with 12 years to run.', 'Using the return that the plan assets earn.'),
  card('c5', 'Net liability', 'Present value of the obligation − fair value of the plan assets.', '60,00,000 − 45,00,000 = ₹ 15,00,000.', 'Showing both sums in the balance sheet.'),
  card('c5', 'Net interest', 'Opening net liability × discount rate, adjusted for payments in the year.', '15,00,000 × 7% = ₹ 1,05,000.', 'Deducting what the plan assets earned.'),
  card('c5', 'Asset ceiling', 'A surplus is an asset only up to the present value of refunds and lower contributions.', 'Surplus 30,00,000, ceiling 12,00,000: ₹ 12,00,000.', 'Showing the whole surplus.'),
  card('c6', 'Actuarial gain or loss', 'From new assumptions, and from events that differed from the old ones.', 'Expected 67,20,000, in fact 69,00,000: loss ₹ 1,80,000.', 'Calling a change of the plan an actuarial loss.'),
  card('c6', 'Remeasurement under Ind AS 19', 'Other comprehensive income. Never moved to profit or loss later.', 'Loss 1,80,000 less gain 85,000: ₹ 95,000.', 'Adding it to the cost in profit or loss.'),
  card('c7', 'Past service cost', 'Ind AS 19: all at once. AS 15: vested part at once, the rest spread until it vests.', '6,00,000 vested, 3,00,000 over 3 years: AS 15 charges ₹ 7,00,000 in the first year.', 'Sending it to other comprehensive income.'),
  card('c7', 'Wages for gratuity under the Labour Codes', 'Basic pay, dearness and retaining allowance, plus other payments beyond one half of the total.', 'Wages 35,000 of 1,00,000: worked on ₹ 50,000.', 'Leaving out all allowances however large.'),
  card('c7', 'Labour Codes: in which year is the rise charged?', 'In force since 21 November 2025. Ind AS 19: all in 2025-26. AS 15: vested part in 2025-26, the rest spread over later years too.', 'Rest of ₹ 12,00,000 over three years: AS 15 charges ₹ 4,00,000 in 2026-27, and Ind AS 19 nothing.', 'Charging the whole rise again in 2026-27.'),
  card('c8', 'Charge under AS 15', 'Service cost + interest − expected return ± actuarial gains and losses.', '7,00,000 + 4,20,000 − 3,60,000 + 1,40,000 = ₹ 9,00,000.', 'Leaving gains and losses out of profit and loss.'),
  card('c8', 'Small companies under AS 15', 'Relief from many rules. An actuary still works out the obligation with projected unit credit, and it is provided for.', 'A small company with 30 staff provides for gratuity.', 'Charging gratuity when it is paid.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company gives 12 days of paid sick leave a year. Days that are not used lapse on 31 March and are not paid out. On 31 March 2027 its staff have 900 unused days. What is recorded for them?',
    hints: ['What does the company still owe for these days on 1 April?'],
    working: 'The days lapse, so nothing will be paid for them. Liability: nil.',
    explanation: 'Leave that cannot be carried forward creates no liability. Its cost is the pay for the days that are in fact taken.',
    choices: [
      ['A liability for 900 days of pay', 'Provided for days that lapse.', 'Nobody can use them any more.', 'key'],
      ['A contingent liability in the notes', 'Looked for a possible duty.', 'There is no duty left at all.'],
      'Nothing, as the days lapse',
      ['An expense, shown in other comprehensive income', 'Took unused leave for a remeasurement.', 'There is no expense, and short-term benefits never go there.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A company has two plans. Under plan P it pays 10% of wages into a fund, and the staff get whatever the fund is worth when they retire. Under plan Q staff get half of their last salary as a pension. The investments of both funds lose value. What follows for the company?',
    hints: ['Which plan promises a fixed benefit?'],
    working: 'P: defined contribution, so the staff bear the loss. Q: defined benefit, so the company bears it.',
    explanation: 'In a defined benefit plan the company has to provide the benefit, whatever the fund earns. Its net liability rises.',
    choices: [
      ['Its liability rises under both plans', 'Took both for defined benefit plans.', 'Under P the company owes only its 10%.', 'key'],
      ['Its liability rises under plan P only', 'Turned the two round.', 'P promises a contribution, and Q promises a benefit.'],
      'Its liability rises under plan Q only',
      ['Nothing under either, as the funds are separate', 'Looked at who holds the assets.', 'What counts is who has to find the money that is missing.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'An employee will leave after exactly three years and will then get ₹ 1,45,200 for each year of service. The discount rate is 10%. What is the obligation at the end of the second year, by the projected unit credit method?',
    hints: ['How many units have been earned? How far away is the payment?'],
    working: 'Two units: ₹ 2,90,400. Paid one year later: ₹ 2,90,400 ÷ 1.10 = ₹ 2,64,000.',
    explanation: 'The obligation holds the units earned so far, at their present value on that day.',
    choices: [
      ['₹ 2,90,400', 'Did not discount.', 'Payment is still one year away.', 'key'],
      ['₹ 2,40,000', 'Discounted over two years.', 'At the end of the second year one year is left.'],
      '₹ 2,64,000',
      ['₹ 3,96,000', 'Took all three units.', 'The unit of the third year has not been earned.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Two companies have the same gratuity plan and the same figures for 2026-27: service cost ₹ 5,00,000, interest on the obligation ₹ 2,40,000, interest on plan assets at the discount rate ₹ 1,60,000, expected return ₹ 2,00,000, actual return ₹ 2,00,000, and an actuarial loss on the obligation of ₹ 90,000. P follows Ind AS and Q follows AS 15 in full. What do they charge to profit or loss?',
    hints: ['What does each standard deduct for the plan assets? Where does the loss go?'],
    working: 'P: 5,00,000 + 2,40,000 − 1,60,000 = ₹ 5,80,000. Q: 5,00,000 + 2,40,000 − 2,00,000 + 90,000 = ₹ 6,30,000.',
    explanation: 'P also shows a loss of ₹ 90,000 less a gain of ₹ 40,000 in other comprehensive income. The total of ₹ 6,30,000 is the same.',
    choices: [
      ['P ₹ 5,40,000, Q ₹ 6,30,000', 'Deducted the expected return under Ind AS 19.', 'Ind AS 19 takes interest at the discount rate.', 'key'],
      ['P ₹ 6,70,000, Q ₹ 5,40,000', 'Turned the place of the actuarial loss round.', 'AS 15 charges it to profit and loss. Ind AS 19 does not.'],
      'P ₹ 5,80,000, Q ₹ 6,30,000',
      ['P ₹ 6,30,000, Q ₹ 6,30,000', 'Took all changes to profit or loss for both.', 'P sends remeasurements to other comprehensive income.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On 31 March 2027 the gratuity obligation of a company under Ind AS rises by ₹ 14,00,000. Of this, ₹ 9,00,000 comes from a new agreement that raises gratuity for past years. The rest comes from a lower discount rate. How is the rise treated?',
    hints: ['Which part changes the plan, and which an assumption?'],
    working: 'New agreement: past service cost of ₹ 9,00,000 in profit or loss. Lower discount rate: actuarial loss of ₹ 5,00,000 in other comprehensive income.',
    explanation: 'The two causes are kept apart, as they go to different places.',
    choices: [
      ['₹ 14,00,000 in other comprehensive income', 'Took the change of the plan for a remeasurement.', 'The new agreement brings past service cost.', 'key'],
      ['₹ 14,00,000 in profit or loss', 'Took the lower discount rate for a cost of service.', 'A new assumption brings an actuarial loss.'],
      '₹ 9,00,000 in profit or loss, ₹ 5,00,000 in other comprehensive income',
      ['₹ 5,00,000 in profit or loss, ₹ 9,00,000 in other comprehensive income', 'Turned the two round.', 'The cost of the new agreement is past service cost.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: work now, pay later'),
  cardsLevel(T, 2, 'Cards: benefits, plans, costs'),
  questionLevel(T, 3, 'recognition', 'Kinds of benefits and plans', 10, 0.8, { templateIds: ['A86.match-terms', 'A86.kind-of-benefit', 'A86.true-of-the-two-plans', 'A86.tf-short-term-benefits'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A86.leave-carried-forward', 'A86.share-of-profit-for-staff', 'A86.contribution-to-a-fund', 'A86.surplus-or-deficit'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 5, 'guided', 'A plan, step by step', 8, 0.7, { templateIds: ['A86.current-service-cost', 'A86.net-interest', 'A86.actuarial-gain-or-loss'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Returns, better plans and wages', 10, 0.7, { templateIds: ['A86.return-above-the-discount-rate', 'A86.better-plan-for-past-years', 'A86.wages-for-gratuity', 'A86.net-interest'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Rules, and AS 15 compared', 10, 0.7, { templateIds: ['A86.where-does-it-go', 'A86.pick-the-benefit', 'A86.true-of-gratuity', 'A86.compared-with-as-15'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Defined contribution plan', definition: 'A plan in which the company pays fixed sums into a fund and owes nothing more.' },
  { term: 'Defined benefit plan', definition: 'A plan in which the company promises a benefit and bears the risk that it costs more.' },
  { term: 'Gratuity', definition: 'A lump sum that an employer pays when an employee leaves after enough years of service.' },
  { term: 'Projected unit credit method', definition: 'A method that gives each year of service its own part of the final benefit and takes it at present value.' },
  { term: 'Current service cost', definition: 'The rise in the obligation through the work of the current year.' },
  { term: 'Past service cost', definition: 'The change in the obligation for work of earlier years when a plan is introduced, changed or cut back.' },
  { term: 'Actuarial gains and losses', definition: 'Changes in the obligation from new assumptions, or because events differed from the old ones.' },
  { term: 'Plan assets', definition: 'Assets held by a separate fund, or certain insurance policies, that may be used only for the benefits of the plan.' },
  { term: 'Net interest', definition: 'The change in the net liability through the passage of time, worked at the discount rate.' },
  { term: 'Asset ceiling', definition: 'The present value of refunds and lower contributions that a company can get from a plan.' },
  { term: 'Vested benefit', definition: 'A benefit that an employee keeps even if the employment ends now.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Employee benefits: Ind AS 19 and AS 15',
    summary:
      'What a company owes its staff for work already done. Leave, bonus and contributions. Gratuity and pensions with the projected unit credit method, plan assets, net interest and remeasurement. Past service cost and gratuity under the Labour Codes. Where Ind AS 19 and AS 15 differ.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
