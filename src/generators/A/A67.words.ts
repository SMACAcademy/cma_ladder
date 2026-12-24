/** A67 word templates: terms of an option scheme, the entry that an event calls for, conditions of the law, true statements on the cost, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const terms = matchTemplate({
  id: 'A67.match-the-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of an employee option scheme with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Grant date', 'Day on which the company gives the options'],
    ['Vesting period', 'Time in which employees earn the options'],
    ['Vesting date', 'Day from which the options may be used'],
    ['Exercise price', 'Sum that the employee pays for a share'],
    ['Exercise period', 'Time in which vested options may be used'],
    ['Intrinsic value', 'Market price of the share less the exercise price'],
    ['Lapse', 'End of an option that was not earned or not used'],
  ],
  hints: ['Put the days in order first: the options are given, then earned, then used.'],
});

type E = 'cost' | 'shares' | 'reserve' | 'none';
const entries = classifyTemplate<E>({
  id: 'A67.entry-for-an-event',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    cost: { label: 'Debit employee cost, credit Share Options Outstanding', chosen: 'Took it for the yearly cost.', means: 'This entry records work done by employees in the vesting period.' },
    shares: { label: 'Debit Bank and Share Options Outstanding, credit share capital and premium', chosen: 'Took it for an issue of shares.', means: 'This entry needs employees who pay and get shares.' },
    reserve: { label: 'Debit Share Options Outstanding, credit General Reserve', chosen: 'Took it for vested options that expired.', means: 'This entry clears options that were earned and then not used.' },
    none: { label: 'No entry', chosen: 'Thought that no entry is needed.', means: 'That fits events that change neither the work received nor the shares.' },
  },
  ask: 'A company measures its options at fair value on the grant date. Which entry does this event call for?',
  hints: ['Has work been done, have shares been issued, or have earned options ended unused?'],
  items: [
    item('The first year of a vesting period of three years ends.', 'cost', 'none', 'One year of work has been received, so a third of the cost is recorded.'),
    item('The last year before the vesting date ends, and most of the employees are still there.', 'cost', 'shares', 'The last part of the cost is recorded. Shares come only when options are used.'),
    item('Half of the vesting period has passed by the end of the accounting year.', 'cost', 'none', 'The work of that time is a cost of the year.'),
    item('Managers use their vested options and pay the exercise price.', 'shares', 'cost', 'The company issues shares. Cash and the value of the options pay for them.'),
    item('An engineer pays ₹ 60 a share and receives 200 shares under the scheme.', 'shares', 'cost', 'Options have been used, so shares are issued.'),
    item('On the last day allowed, 40 employees hand in their options with a cheque.', 'shares', 'reserve', 'The options were used in time, so shares are issued.'),
    item('The exercise period ends, and 500 vested options have not been used.', 'reserve', 'cost', 'The cost stays charged, and the balance moves within equity.'),
    item('Vested options end unused because the share price stayed below the exercise price.', 'reserve', 'none', 'Share Options Outstanding still holds their value, and it has to be cleared.'),
    item('A former employee lets vested options run out.', 'reserve', 'none', 'The options had been earned. Their value moves to General Reserve.'),
    item('The market price of the share rises a month after the grant.', 'none', 'cost', 'The value was fixed on the grant date.'),
    item('The company signs the grant today. The options vest after three years of service.', 'none', 'cost', 'No work has been done for them yet, so the cost starts to build up from now on.'),
    item('Employees are told that they may use their vested options from tomorrow.', 'none', 'shares', 'Nobody has paid or received a share so far.'),
  ],
});

const LAW_FACTS: Fact[] = [
  fact('The members have to approve an option scheme by a special resolution.', 'The Board may start an option scheme without asking the members.', 'New shares for employees lower the share of the present members, so they decide.'),
  fact('At least one year has to pass between the grant and the vesting of an option.', 'An option may vest on the day on which it is granted.', 'The rules under the Companies Act set a least period of one year.'),
  fact('An independent director may not be given stock options.', 'An independent director may be given stock options like any employee.', 'A stake in the share price could weaken the independence of that director.'),
  fact('The holder of an option gets no dividend before the shares are issued.', 'The holder of an option gets the dividend on the shares from the grant date.', 'Until then the holder is not a shareholder and has no vote either.'),
  fact('An employee may not transfer stock options to another person.', 'An employee may sell stock options to another person.', 'The options are meant to tie this employee to the company.'),
  fact('The company may decide whether shares issued on exercise have to be held for some time.', 'The Companies Act fixes a holding period of three years for shares issued on exercise.', 'For options the lock-in is left to the company. A fixed period of three years belongs to sweat equity shares.'),
  fact('A company that is not a start-up may not give options to an employee who is a promoter.', 'A company that is not a start-up may give options to an employee who is a promoter.', 'The rules shut promoters out, and only start-ups have an exception for some years.'),
];
const lawStatements = statementsTemplate({ id: 'A67.statements-on-the-rules', conceptId: 'c1', difficulty: 'medium', about: 'employee stock options under the Companies Act and its rules', facts: LAW_FACTS, hints: ['Options are a reward for staying. They also cost the present members a part of their share.'] });

const COST_FACTS: Fact[] = [
  fact('The cost of options is spread over the vesting period.', 'The cost of options is charged in the year in which they are used.', 'Employees earn the options by working up to the vesting date.'),
  fact('The value of an option settled in shares is fixed on the grant date.', 'The value of an option settled in shares is worked out again at each year end.', 'On that day both sides agree on the reward. Later changes in the share price do not alter it.'),
  fact('A lower number of options expected to vest lowers the cost to date.', 'A lower number of options expected to vest leaves the cost to date as it was.', 'Only options that will be earned are a cost.'),
  fact('Share Options Outstanding is shown within equity.', 'Share Options Outstanding is shown as a current liability.', 'The company will settle these options with its own shares, not with cash.'),
  fact('The yearly cost of options lowers profit but not the cash of the company.', 'The yearly cost of options lowers the cash of the company.', 'The company pays with a right to shares. Cash moves only on exercise, and then it comes in.'),
  fact('When vested options expire, the cost charged in earlier years stays charged.', 'When vested options expire, the cost charged in earlier years is credited to profit.', 'The work was done. The balance only moves from one part of equity to another.'),
  fact('For options lost before vesting, no cost is left in the end.', 'For options lost before vesting, the full cost stays charged.', 'The employee did not serve up to the vesting date, so the options were never earned.'),
  fact('A company bound by Ind AS measures its options at fair value.', 'A company bound by Ind AS may choose intrinsic value for its options as a policy.', 'The choice of intrinsic value is in the guidance note for companies outside Ind AS. Ind AS 102 keeps it for rare cases in which fair value cannot be estimated reliably.'),
];
const costFacts = factTemplate({ id: 'A67.true-on-the-cost', conceptId: 'c3', difficulty: 'medium', about: 'the cost of employee stock options settled in shares', facts: COST_FACTS, hints: ['Think of the options as pay for work done between grant and vesting.'] });
const costTf = tfTemplate({ id: 'A67.tf-cost', conceptId: 'c3', difficulty: 'easy', facts: COST_FACTS, hints: ['When do employees earn the options, and what does the company give for the work?'] });

const SCENES: Scene[] = [
  {
    stem: 'Options vested in March 2025 after a cost of ₹ 6,00,000 had been charged. The share price then fell, and in March 2026 all of them expired unused. The accountant wants to credit ₹ 6,00,000 to the profit of the year. What is right?',
    correct: 'Move ₹ 6,00,000 to General Reserve and leave profit alone',
    wrong: [
      err('Credit ₹ 6,00,000 to profit, as no shares were issued', 'Looked at the shares and not at the work.', 'The employees earned the options, so the cost stands.', true),
      err('Open the accounts of the vesting period and take the cost out', 'Treated the cost as an error.', 'It was right when it was charged.'),
      err('Leave ₹ 6,00,000 in Share Options Outstanding for good', 'Kept a balance for options that are gone.', 'No one can use them any more, so the account is cleared.'),
    ],
    why: 'The employees did the work up to the vesting date. That they gained nothing from it later does not undo the cost.',
  },
  {
    stem: 'A company grants 3,000 options. One third vest after one year, one third after two and one third after three. The accountant takes the total cost and charges one third of it in each year. How should the cost be spread?',
    correct: 'Each lot on its own, over one, two and three years',
    wrong: [
      err('Evenly over three years, as the accountant does', 'Treated three lots as one grant.', 'The first lot is earned within one year.', true),
      err('All of it over the two years that are the average', 'Used an average period.', 'Each lot has a vesting date of its own.'),
      err('The cost of each lot in the year in which it vests', 'Charged nothing before a vesting date.', 'The second and third lots are being earned from the first day.'),
    ],
    why: 'Each vesting date makes a separate grant. So the first year bears the whole first lot, half of the second and a third of the third.',
  },
  {
    stem: 'After the first of three years a company expected 1,000 options worth ₹ 30 each to vest and charged ₹ 10,000. After the second year it expects only 800. What does it record in the second year?',
    correct: 'A cost of ₹ 6,000',
    wrong: [
      err('A cost of ₹ 8,000', 'Took a third of the new total cost.', 'The first year was charged on 1,000 options. The surplus is taken off now.', true),
      err('A cost of ₹ 16,000', 'Forgot the cost of the first year.', 'That is the cost to date for two years.'),
      err('A cost of ₹ 10,000', 'Kept to the first estimate.', 'The company now expects fewer options to vest.'),
    ],
    why: 'Cost to date: 800 × ₹ 30 × 2 ÷ 3 = ₹ 16,000. Less ₹ 10,000 charged before. The accounts of the first year are not changed.',
  },
  {
    stem: 'Options were granted when their fair value was ₹ 40. A year later the share price has doubled, and the same option would be worth ₹ 95. The options are settled in shares, and their terms have not changed. Which value is used for the second year?',
    correct: '₹ 40, the value on the grant date',
    wrong: [
      err('₹ 95, the value at the year end', 'Measured the options again.', 'That is done for awards settled in cash.', true),
      err('₹ 67.50, the average of the two values', 'Took a middle value.', 'The value is fixed on one day.'),
      err('₹ 55, the rise since the grant date', 'Took the gain of the employees.', 'The cost is the value of what the company gave on the grant date.'),
    ],
    why: 'For options settled in shares the value is fixed on the grant date. Only the number expected to vest is looked at again.',
  },
  {
    stem: 'Employees buy shares at ₹ 70 under a stock purchase scheme. The shares may not be sold for three years, but an employee who leaves may keep them. Because of the bar on selling, the fair value is ₹ 90 and not the market price of ₹ 100. How is the cost of each share charged?',
    correct: '₹ 20 at once',
    wrong: [
      err('₹ 20 spread over the three years', 'Took the bar on selling for a vesting period.', 'No service is asked for, so nothing is left to be earned.', true),
      err('₹ 30 at once', 'Used the market price.', 'A share that may not be sold is worth less.'),
      err('₹ 30 spread over the three years', 'Used the market price, and took the bar on selling for a vesting period.', 'The fair value is ₹ 90, and no service is asked for.'),
    ],
    why: 'The bar on selling lowers the fair value. It does not make the employee work for the shares, so the whole gap is a cost of the year of issue.',
  },
  {
    stem: 'A company that prepares its accounts under Ind AS wants to record its options at intrinsic value, because this gives a lower cost. The fair value can be estimated reliably. What applies?',
    correct: 'It has to use fair value on the grant date',
    wrong: [
      err('It may choose, if it tells the reader what fair value would give', 'Used the guidance note for companies outside Ind AS.', 'Ind AS 102 gives no such choice.', true),
      err('It may use intrinsic value for options that vest in lots', 'Linked the value to the way of vesting.', 'Lots change the spreading, not the basis of the value.'),
      err('It records no cost until the options are used', 'Waited for the exercise.', 'The cost belongs to the vesting period.'),
    ],
    why: 'Under Ind AS 102 intrinsic value is kept for rare cases in which fair value cannot be estimated reliably.',
  },
  {
    stem: 'A company under the Companies Act plans to grant options in June that vest in December of the same year. The members have passed the special resolution. What is wrong with the plan?',
    correct: 'At least one year must pass before the options vest',
    wrong: [
      err('Nothing, as the members have agreed', 'Thought that the resolution is enough.', 'The members cannot shorten the period set by the rules.', true),
      err('The options must vest in three lots', 'Took a common practice for a rule.', 'A single vesting date is allowed.'),
      err('The approval of a tribunal is missing', 'Added a step that the rules do not have.', 'A special resolution is what the rules ask for.'),
    ],
    why: 'The rules ask for at least one year between grant and vesting.',
  },
  {
    stem: 'A director says: “Our options cost us nothing. No cash leaves the company, and in the end the holders even pay us.” What is the best answer?',
    correct: 'The company pays for work with a right to its shares, and that has a value',
    wrong: [
      err('That is right, so options need only a note in the accounts', 'Took cost for cash.', 'Work has been received and used up, so there is a cost.', true),
      err('That is right until the options are used, when the cost arises', 'Put the cost in the wrong year.', 'The work is done in the vesting period.'),
      err('The cost is the exercise price that the holders pay', 'Took a receipt for a cost.', 'The exercise price comes in. The cost is the value given away.'),
    ],
    why: 'Without the options the company would have had to pay higher salaries. The present members bear the cost, as they share the company with new holders.',
  },
  {
    stem: 'In the first of three years a company charged ₹ 90,000 for options. In the second year a branch closes, and only a fourth of these options is still expected to vest. The cost to date is now ₹ 45,000. What is recorded in the second year?',
    correct: 'A credit of ₹ 45,000 to employee cost',
    wrong: [
      err('Nothing, as cost once charged is never taken back', 'Used the rule for vested options.', 'Before vesting the cost follows the number expected to vest.', true),
      err('A cost of ₹ 45,000', 'Took the cost to date for the cost of the year.', '₹ 90,000 has been charged already, which is more than the cost to date.'),
      err('A credit of ₹ 45,000 to General Reserve', 'Treated the options as vested ones that expired.', 'These options were never earned, so the cost itself is reversed.'),
    ],
    why: 'Share Options Outstanding has to fall from ₹ 90,000 to ₹ 45,000. As the options had not vested, the difference lowers the employee cost.',
  },
];
const scenes = sceneTemplate({ id: 'A67.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Ask what the employees have earned by their work, and on which day the value was fixed.'] });

export const wordTemplates: Template[] = [terms, entries, lawStatements, costFacts, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(costTf)];
