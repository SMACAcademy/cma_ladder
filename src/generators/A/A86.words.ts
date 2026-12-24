/** A86 word templates: four kinds of benefits, two kinds of plans, where each cost goes, the Labour Codes, and Ind AS 19 against AS 15. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

const TERMS: [string, string][] = [
  ['Defined contribution plan', 'The company pays fixed sums into a fund and owes nothing more'],
  ['Defined benefit plan', 'The company promises a benefit and bears the risk of its cost'],
  ['Current service cost', 'Rise in the obligation through the work of this year'],
  ['Past service cost', 'Change in the obligation for earlier years when a plan is changed'],
  ['Actuarial gain or loss', 'Effect of new assumptions, or of events that differed from the old ones'],
  ['Plan assets', 'Assets of a fund that may be used only for the benefits'],
  ['Net interest', 'Discount rate times the net liability at the start of the year'],
  ['Asset ceiling', 'Limit up to which a surplus of a plan is shown as an asset'],
  ['Vested benefit', 'It is kept even if the employee leaves today'],
  ['Projected unit credit', 'A method that gives each year of service its own part of the benefit'],
];

// ---------------------------------------------------------------- c1: four kinds of benefits

type Kind = 'short' | 'post' | 'long' | 'end';
const KINDS = {
  short: { label: 'A short-term employee benefit', means: 'It is expected to be settled within twelve months after the end of the year of service.' },
  post: { label: 'A post-employment benefit', means: 'It is payable after the employment has ended, for service that has been given.' },
  long: { label: 'Another long-term employee benefit', means: 'It is payable during the employment, but more than twelve months after the year of service.' },
  end: { label: 'A termination benefit', means: 'It is given in exchange for the end of the employment, and not for service.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('Salary for March, paid on 5 April', 'short', 'long', 'It is settled a few days after the month of service.'),
  item('A share of the profit of the year, paid three months after its end', 'short', 'long', 'It is settled within twelve months after the year.'),
  item('Free meals in the canteen of the works', 'short', 'long', 'Benefits in kind for present staff are settled at once.'),
  item('Paid leave that has to be used within the next year', 'short', 'long', 'It is settled within twelve months after the year of service.'),
  item('Gratuity paid when an employee retires after 25 years', 'post', 'end', 'It is paid for service, after the employment has ended.'),
  item('A monthly pension after retirement', 'post', 'long', 'It is payable after the employment.'),
  item('Hospital costs that a company pays for its retired staff', 'post', 'long', 'It is given after the employment, for service that was given before.'),
  item('Life insurance cover that goes on after retirement', 'post', 'long', 'It is a benefit after the employment.'),
  item('A gold coin and three months’ pay after 20 years of service', 'long', 'post', 'The employee still works for the company when it is given.'),
  item('Six months of paid leave after every ten years of service', 'long', 'short', 'It is earned over many years and taken during the employment.'),
  item('A bonus for this year that is paid after three years to those who still work there', 'long', 'short', 'It is settled more than twelve months after the year.'),
  item('Leave that may be saved up for many years and used at any time', 'long', 'short', 'It is not expected to be settled within twelve months.'),
  item('Payment to workers who accept an offer to leave five years early', 'end', 'post', 'It is given in exchange for leaving.'),
  item('Compensation to staff whose posts end as a plant is closed', 'end', 'post', 'The decision to end the employment creates the duty.'),
  item('An offer of 18 months’ pay to all who resign by June', 'end', 'short', 'It is given for the end of the employment.'),
];

// ---------------------------------------------------------------- c6: where each sum goes

type Where = 'pl' | 'oci' | 'none' | 'out';
const WHERES = {
  pl: { label: 'In profit or loss', means: 'Service cost and net interest go there.' },
  oci: { label: 'In other comprehensive income', means: 'Remeasurements go there.' },
  none: { label: 'In neither, as it only moves or settles sums', means: 'Contributions and payments of benefits change the plan without being income or cost.' },
  out: { label: 'Outside Ind AS 19 altogether', means: 'Ind AS 19 does not deal with payments based on shares, or with the accounts of the plan itself.' },
} as const;
const WHERE_ITEMS: Item<Where>[] = [
  item('The rise in the obligation through the work of this year', 'pl', 'oci', 'This is current service cost.'),
  item('Interest on the net liability at the start of the year', 'pl', 'oci', 'This is net interest.'),
  item('The cost of a better plan for years of service that have passed', 'pl', 'oci', 'This is past service cost, which is charged in full when the plan is changed.'),
  item('The loss when a part of the plan is settled for more than its obligation', 'pl', 'oci', 'A gain or loss on settlement is a part of the service cost.'),
  item('A loss because staff live longer than was assumed', 'oci', 'pl', 'This is an actuarial loss.'),
  item('A gain because the discount rate at the end of the year is higher', 'oci', 'pl', 'A change in an assumption brings an actuarial gain or loss.'),
  item('Return on plan assets above the discount rate', 'oci', 'pl', 'Interest at the discount rate is in profit or loss. The rest is a remeasurement.'),
  item('A loss because salaries rose more than was assumed', 'oci', 'pl', 'An event that differs from an assumption brings an actuarial loss.'),
  item('The yearly payment of the company into the plan', 'none', 'pl', 'It raises the plan assets and lowers the net liability.'),
  item('Pensions paid out of the plan assets', 'none', 'pl', 'They lower the obligation and the plan assets by the same sum.'),
  item('Shares given to staff in return for their work', 'out', 'pl', 'Ind AS 102 deals with them.'),
  item('The accounts that the pension fund itself draws up', 'out', 'none', 'Ind AS 19 is for the employer, and does not deal with the report of a plan.'),
];

// ---------------------------------------------------------------- facts

const PLANS: Fact[] = [
  fact('In a defined contribution plan the staff bear the risk of poor investments.', 'In a defined contribution plan the company bears the risk of poor investments.', 'The company pays its fixed sum and owes nothing more.'),
  fact('In a defined benefit plan the company bears the risk that benefits cost more.', 'In a defined benefit plan the staff bear the risk that benefits cost more.', 'The company has promised the benefit, and not a contribution.'),
  fact('A defined contribution plan needs no actuarial assumptions.', 'A defined contribution plan needs assumptions about how long people live.', 'The cost of the year is the contribution for the year.'),
  fact('Gratuity based on the last salary is a defined benefit.', 'Gratuity based on the last salary is a defined contribution.', 'The amount depends on salary and years of service, and the company has to find it.'),
  fact('A company that has to make good the losses of a fund has a defined benefit plan.', 'A company that has to make good the losses of a fund has a defined contribution plan.', 'It owes more than its fixed contribution.'),
  fact('An unpaid contribution for the year is a liability.', 'An unpaid contribution for the year is left out until it is paid.', 'The staff have done their work, so the contribution is owed.'),
  fact('The obligation of a defined benefit plan is a present value.', 'The obligation of a defined benefit plan is shown without discounting.', 'Benefits may be paid many years later.'),
];

const CODES: Fact[] = [
  fact('The Code on Social Security, 2020 has been in force since 21 November 2025.', 'The Payment of Gratuity Act, 1972 still governs the gratuity of those who retire in 2027.', 'The four Labour Codes came into force on 21 November 2025, and the Payment of Gratuity Act, 1972 was repealed.'),
  fact('An employee with a fixed term can get gratuity after one year of service.', 'An employee with a fixed term gets gratuity only after five years of service.', 'The five years are not needed if a fixed term comes to its end. The labour ministry explains that one year of service is enough.'),
  fact('A permanent employee who resigns needs five years of service for gratuity.', 'A permanent employee who resigns needs one year of service for gratuity.', 'The Labour Codes have not changed the five years for permanent staff.'),
  fact('Payments left out of wages count as wages beyond one half of the total pay.', 'Payments left out of wages are left out however large they are.', 'So wages for gratuity come to at least one half of the total pay.'),
  fact('A rise in the obligation for earlier years through the Labour Codes is past service cost.', 'A rise in the obligation for earlier years through the Labour Codes is an actuarial loss.', 'A new law on the benefit changes the plan. It is not a new assumption.'),
  fact('Under AS 15 a rise of 2025-26 through the Labour Codes may still bring a charge in 2026-27.', 'Under Ind AS 19 a rise of 2025-26 through the Labour Codes is spread over 2026-27 and later years.', 'AS 15 spreads the part for benefits that have not vested. Ind AS 19 charged the whole rise in 2025-26.'),
  fact('A rise in the obligation for leave through the Labour Codes is charged at once under AS 15 too.', 'A rise in the obligation for leave through the Labour Codes is spread under AS 15 until the leave vests.', 'Leave that can be kept for years is an other long-term benefit. Past service cost on such benefits is not spread.'),
  fact('Under Ind AS 19 past service cost goes into profit or loss at once.', 'Under Ind AS 19 past service cost goes into other comprehensive income.', 'It is a part of the service cost.'),
  fact('Under AS 15 past service cost of a gratuity plan is spread as far as benefits have not vested.', 'Under AS 15 past service cost of a gratuity plan is charged at once as far as benefits have not vested.', 'The part for vested benefits is charged at once.'),
];

const COMPARE: Fact[] = [
  fact('Ind AS 19 takes actuarial gains and losses of a pension plan to other comprehensive income.', 'AS 15 takes actuarial gains and losses of a pension plan to other comprehensive income.', 'AS 15 takes them to the statement of profit and loss at once.'),
  fact('Ind AS 19 uses the discount rate for the interest on plan assets.', 'AS 15 uses the discount rate for the return on plan assets.', 'AS 15 works with the return that is expected from the assets.'),
  fact('Ind AS 19 charges past service cost at once, vested or not.', 'AS 15 charges past service cost of a pension plan at once, vested or not.', 'AS 15 spreads the part for benefits that have not vested.'),
  fact('AS 15 frees small and medium-sized companies from a part of its rules.', 'Ind AS 19 frees small and medium-sized companies from a part of its rules.', 'Under AS 15 such companies still have to provide for the obligation by the projected unit credit method.'),
  fact('Both standards use the projected unit credit method.', 'AS 15 leaves the choice of the actuarial method to the company.', 'The method is the same in both.'),
  fact('Both standards take the discount rate for plans in rupees from government bonds.', 'Ind AS 19 takes the discount rate for plans in rupees from bonds of companies.', 'High quality corporate bonds are used under Ind AS 19 only for some other currencies.'),
  fact('Both standards count duties that come from informal practice.', 'AS 15 counts duties under law and contract only.', 'AS 15 also covers a practice that a company cannot stop without harm to its relations with the staff.'),
  fact('Both standards limit the asset for a surplus to refunds and lower contributions.', 'AS 15 shows the whole surplus of a plan as an asset without any limit.', 'A surplus that the company can never use is worth nothing to it.'),
];

const SHORT: Fact[] = [
  fact('Short-term benefits are not discounted.', 'Short-term benefits are shown at present value.', 'They are settled soon after the work, so time matters little.'),
  fact('Leave that can be carried forward is a cost of the year in which it is earned.', 'Leave that can be carried forward is a cost of the year in which it is taken.', 'The work of the year gives the right to the leave.'),
  fact('Leave that lapses at the year-end is a cost only when it is taken.', 'Leave that lapses at the year-end is provided for on the last day.', 'Nothing is owed for it once the year is over.'),
  fact('A bonus that a company always pays can be a liability without a contract.', 'A bonus is a liability only if a contract or a law asks for it.', 'If its practice leaves no realistic choice, the company has a duty.'),
  fact('A share of the profit for staff is an expense.', 'A share of the profit for staff is deducted from equity like a dividend.', 'It is paid for work, and not to owners.'),
  fact('Wages for building a machine for own use are a part of its cost.', 'All wages of a year are expenses of that year.', 'Another standard may ask for employee costs to go into an asset.'),
  fact('Expected leavers lower the liability for a bonus that needs service until June.', 'Expected leavers are left out of account for a bonus that needs service until June.', 'The company provides for what it expects to pay.'),
];

// ---------------------------------------------------------------- cases

const SCENES: Scene[] = [
  {
    stem: 'A company pays 12% of basic wages into a provident fund that it runs through its own trust. If the trust earns less than the rate of interest declared by the government, the company has to make up the difference. What kind of plan is it?',
    correct: 'A defined benefit plan, as the company bears a risk',
    wrong: [
      err('A defined contribution plan, as the rate of 12% is fixed', 'Looked at the contribution alone.', 'The company may have to pay more than its 12%.', true),
      err('A short-term benefit, as it is paid every month', 'Looked at the date of payment into the fund.', 'The staff get the money when the employment ends.'),
      err('No plan of the company, as the trust is a separate body', 'Looked at the legal form.', 'What counts is the duty that is left with the company.'),
    ],
    why: 'In a defined contribution plan the company owes nothing beyond its contribution. Here it guarantees a rate of interest.',
  },
  {
    stem: 'On 1 January 2027 a company under Ind AS raised the pensions of its staff for all past years of service. The obligation rose by ₹ 24,00,000, and two-thirds of this is for benefits that have not vested. What is right for 2026-27?',
    correct: '₹ 24,00,000 is charged to profit or loss',
    wrong: [
      err('₹ 8,00,000 is charged, and the rest is spread until it vests', 'Used the rule of AS 15.', 'Ind AS 19 does not spread past service cost.', true),
      err('₹ 24,00,000 goes into other comprehensive income', 'Took a change of the plan for a remeasurement.', 'Past service cost is a part of the service cost.'),
      err('Nothing, as the work was done in earlier years', 'Looked for the year of the work.', 'The duty arises when the plan is changed.'),
    ],
    why: 'Past service cost is charged when the plan is changed, vested or not.',
  },
  {
    stem: 'The four Labour Codes came into force on 21 November 2025. For a company under Ind AS, wages for gratuity had been 35% of total pay and now have to be at least half of it. The obligation for past service rose on that day. How was the rise treated in 2025-26?',
    correct: 'As past service cost, charged to profit or loss at once',
    wrong: [
      err('As an actuarial loss, in other comprehensive income', 'Took a change of the benefit for a new assumption.', 'The law changed what the plan has to pay.', true),
      err('As a prior period item, with 2024-25 restated', 'Took a new law for an old error.', 'The duty did not exist before the Codes were in force.'),
      err('As a contingent liability, in the notes only', 'Took a present duty for a possible one.', 'The Codes are in force, and the rise can be measured.'),
    ],
    why: 'A law that changes the benefits of a plan works like an amendment of the plan. The rise for years already served is past service cost.',
  },
  {
    stem: 'Before 31 March 2027 a company under Ind AS offered its staff 15 months’ pay if they resign by 30 June 2027. It can withdraw the offer at any time. On 31 March nobody has accepted, and no restructuring is planned. What is recorded on that day?',
    correct: 'Nothing, as the company can still withdraw the offer',
    wrong: [
      err('A liability for all the staff who may accept', 'Provided for an offer that binds nobody.', 'The duty arises when the company can no longer withdraw it.', true),
      err('A liability spread over the service that is left', 'Took pay for leaving for pay for work.', 'A termination benefit is not earned by service.'),
      err('An actuarial loss on the gratuity plan', 'Mixed two kinds of benefits.', 'The offer is not a change in an assumption.'),
    ],
    why: 'Under Ind AS 19 a termination benefit is recorded at the earlier of two dates: when the offer can no longer be withdrawn, and when the costs of a related restructuring are recorded.',
  },
  {
    stem: 'A small company that follows AS 15 has 30 employees with a right to gratuity. As it is a small and medium-sized company, its accountant wants to charge gratuity only when it is paid. What is right?',
    correct: 'It provides for the obligation by the projected unit credit method',
    wrong: [
      err('It charges gratuity when paid, as small companies are freed from AS 15', 'Took a part of a relief for the whole.', 'The relief is from some rules only. The accrued liability is still provided for.', true),
      err('It charges one-thirtieth of the final gratuity of each employee every year', 'Invented a simple rule.', 'AS 15 names the method and the source of the discount rate.'),
      err('It discloses the gratuity in the notes and charges nothing', 'Took a present duty for a possible one.', 'The staff have earned the gratuity by their work.'),
    ],
    why: 'AS 15 lets such a company leave out many rules on defined benefit plans. It still has to have the accrued liability worked out by an actuary with this method and a discount rate from government bonds.',
  },
  {
    stem: 'The plan assets of a company under Ind AS earned 14% in 2026-27, while the discount rate was 7%. The chief executive wants to show the whole return in profit or loss. What is right?',
    correct: 'Interest at 7% goes into profit or loss, and the rest into other comprehensive income',
    wrong: [
      err('The whole return goes into profit or loss, as it was earned in the year', 'Left out the split of the return.', 'Only interest at the discount rate is a part of net interest.', true),
      err('The whole return goes into other comprehensive income, as it belongs to the plan', 'Sent the interest to the wrong place.', 'Interest at the discount rate lowers the cost in profit or loss.'),
      err('Nothing is shown, as the assets are not those of the company', 'Left out the return.', 'It changes the net liability of the company.'),
    ],
    why: 'Net interest uses the discount rate for both sides of the plan. What the assets earn above it is a remeasurement.',
  },
  {
    stem: 'For ten years a company has paid a bonus of one month’s pay at Diwali, although no contract asks for it. The staff count on it, and stopping it would badly harm relations with them. For the year ended 31 March 2027 nothing has been paid yet. What is right on that day?',
    correct: 'A liability, as the practice leaves no realistic choice',
    wrong: [
      err('No liability, as no contract asks for the bonus', 'Looked at contracts alone.', 'A settled practice can create a duty too.', true),
      err('No liability, as it will be paid in the next year', 'Went by the date of payment.', 'It is paid for the work of this year.'),
      err('A contingent liability, as the staff may protest', 'Took a present duty for a possible one.', 'The company has no realistic way to avoid the payment.'),
    ],
    why: 'Both standards count a duty that comes from practice, if the company has no realistic choice but to pay.',
  },
  {
    stem: 'A pension plan of a company under Ind AS has a surplus of ₹ 30,00,000. By its rules the company can never get money back, and the only use is lower contributions, worth ₹ 12,00,000 today. What does the balance sheet show?',
    correct: 'An asset of ₹ 12,00,000',
    wrong: [
      err('An asset of ₹ 30,00,000', 'Left out the asset ceiling.', 'An asset is worth no more than what the company can get out of it.', true),
      err('An asset of ₹ 18,00,000', 'Took the part above the ceiling.', 'This is the part that is not shown.'),
      err('No asset, as the money belongs to the plan', 'Left out the lower contributions.', 'They are a benefit to the company.'),
    ],
    why: 'The asset is the lower of the surplus and the asset ceiling, which is the present value of refunds and lower contributions.',
  },
  {
    stem: 'A company under Ind AS changed its estimate of future salary rises from 6% to 8% a year. This raised its gratuity obligation by ₹ 11,00,000 on 31 March 2027. The rules of the plan are as before. Where does this go?',
    correct: 'Into other comprehensive income, as an actuarial loss',
    wrong: [
      err('Into profit or loss, as past service cost', 'Took a new assumption for a change of the plan.', 'The benefits promised are the same as before.', true),
      err('Into profit or loss, spread over the service that is left', 'Spread a remeasurement.', 'It is recorded in full in the year in which it arises.'),
      err('Nowhere, until the salaries have in fact risen', 'Waited for the event.', 'The obligation is measured with the best assumptions of the last day.'),
    ],
    why: 'If the plan is changed, it is past service cost. If only an assumption is changed, it is an actuarial gain or loss.',
  },
  {
    stem: 'When the Labour Codes came into force on 21 November 2025, they raised the gratuity obligation of a company under AS 15 by ₹ 36,00,000 for past years. Of this, ₹ 24,00,000 was for vested benefits. The rest vests after three years on average. What is charged for this rise in 2026-27?',
    correct: '₹ 4,00,000, as the part that had not vested is spread',
    wrong: [
      err('Nothing, as the whole rise was charged in 2025-26', 'Used the rule of Ind AS 19.', 'AS 15 charges only the part for vested benefits at once.', true),
      err('₹ 12,00,000, as the part that had not vested follows a year later', 'Charged the rest in one sum.', 'It is spread evenly until the benefits vest.'),
      err('₹ 12,00,000, as one-third of the whole rise falls in each year', 'Spread the vested part as well.', 'The vested part was charged in 2025-26.'),
    ],
    why: 'AS 15 charged ₹ 24,00,000 in 2025-26 and spreads ₹ 12,00,000 evenly over three years from 21 November 2025. The year 2026-27 lies wholly within them, so it bears one-third.',
  },
  {
    stem: 'In December 2025 a company had still not approved its accounts for 2024-25. The Labour Codes had come into force on 21 November 2025 and raised its gratuity obligation. What was right for the accounts for 2024-25?',
    correct: 'The figures stay, and a material effect is disclosed',
    wrong: [
      err('The rise is charged in 2024-25, as the accounts are still open', 'Took a new law for news on an old state of things.', 'On 31 March 2025 the Codes were not in force.', true),
      err('The rise is taken from retained earnings on 1 April 2024', 'Restated an earlier year for a new law.', 'The duty arose on 21 November 2025, and not before.'),
      err('The figures stay, and nothing is said about the Codes', 'Left out the disclosure.', 'Readers should learn of a material event before the approval.'),
    ],
    why: 'The Codes changed the plan after the year had ended. This is a non-adjusting event for 2024-25. The rise belongs to 2025-26.',
  },
  {
    stem: 'Staff of a company under AS 15 may keep leave for many years and use it later. Leave is paid at the rate of wages, and the Labour Codes raised this obligation by ₹ 5,00,000 on 21 November 2025. How was the rise treated?',
    correct: 'All of it was charged to profit and loss in 2025-26',
    wrong: [
      err('The vested part was charged, and the rest is spread until it vests', 'Used the rule for gratuity.', 'Spreading is only for post-employment benefits such as gratuity.', true),
      err('All of it went to reserves, as it concerns the work of earlier years', 'Took a new law for an old error.', 'It is a cost of the year in which the law changed the benefit.'),
      err('Nothing was done, as leave is charged when it is used', 'Waited for the payment.', 'The staff have earned the leave by work already done.'),
    ],
    why: 'Leave that can be kept for years is an other long-term benefit. AS 15 charges its past service cost at once, and so does Ind AS 19.',
  },
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'A86.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term on employee benefits with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  classifyTemplate({ id: 'A86.kind-of-benefit', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'What is this under Ind AS 19?', hints: ['When is it settled? Is it paid for work, or for leaving?'] }),
  factTemplate({ id: 'A86.true-of-the-two-plans', conceptId: 'c3', difficulty: 'easy', about: 'plans for the time after employment', facts: PLANS, hints: ['Who has to pay if the fund is too small?'] }),
  classifyTemplate({ id: 'A86.where-does-it-go', conceptId: 'c6', difficulty: 'medium', cats: WHERES, items: WHERE_ITEMS, ask: 'Where does this go in the accounts of an employer under Ind AS?', hints: ['Service cost, net interest, or a remeasurement?'] }),
  pickTemplate({
    id: 'A86.pick-the-benefit', conceptId: 'c1', difficulty: 'medium', cats: KINDS, items: KIND_ITEMS,
    asks: { short: 'Which of these is a short-term employee benefit?', post: 'Which of these is a post-employment benefit?', long: 'Which of these is an “other long-term” employee benefit?', end: 'Which of these is a termination benefit?' },
    hints: ['Ask when it is settled, and what it is given for.'],
  }),
  factTemplate({ id: 'A86.true-of-gratuity', conceptId: 'c7', difficulty: 'medium', about: 'gratuity and the Labour Codes', facts: CODES, hints: ['The Codes have been in force since November 2025.'] }),
  factTemplate({ id: 'A86.compared-with-as-15', conceptId: 'c8', difficulty: 'medium', about: 'Ind AS 19 and AS 15', facts: COMPARE, hints: ['Look for actuarial gains and losses, the return on plan assets, and past service cost.'] }),
  sceneTemplate({ id: 'A86.judge-the-case', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Has the plan been changed, or only an assumption? Which standard applies?'] }),
  statementsTemplate({ id: 'A86.statements-on-differences', conceptId: 'c8', difficulty: 'complex', about: 'Ind AS 19 and AS 15', facts: COMPARE, hints: ['Take each statement by itself. Which of the two standards does it speak of?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A86.tf-short-term-benefits', conceptId: 'c2', difficulty: 'easy', facts: SHORT, hints: ['In which year was the work done, and what does the company expect to pay?'] }))];
