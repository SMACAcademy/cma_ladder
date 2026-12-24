/** A67.d6: theory. The rules for an option scheme, then the two values, lapses before and after vesting, or a purchase scheme. */
import { theoryOf } from './shares.theory';

export const theoryUnit = theoryOf('A67', 6, 'Theory: rules of an option scheme, and one more topic', 'Four points on the rules, then three on a second question', {
  why: 'It is an unlisted company outside Ind AS, and wants to give stock options to its staff.',
  main: {
    ask: 'Explain the main rules under the Companies Act, 2013 for an employee stock option scheme of an unlisted company.',
    title: 'Rules for the scheme',
    points: [
      '**Approval.** The members pass a special resolution, after a notice that explains the scheme. In a private company an ordinary resolution is enough.',
      '**Who may take part.** Employees and directors may, and so may those of a holding or subsidiary company. Independent directors, promoters, and directors who hold more than 10% of the equity shares may not. A start-up is free of the last two bars for its first ten years.',
      '**Time and price.** At least one year must lie between grant and vesting. The company sets the exercise price in line with its accounting policies, and may fix a lock-in for the shares.',
      '**Position of the employee.** An option cannot be transferred or pledged. It carries no dividend and no vote until shares are issued.',
    ],
    guide: ['Special resolution, with details in the notice', 'Who may and who may not take part', 'One year before vesting, freedom to set the price', 'No transfer, no dividend and no vote'],
  },
  seconds: [
    {
      ask: 'Distinguish the intrinsic value of an option from its fair value. Which may the company use?',
      title: 'Intrinsic value and fair value',
      points: [
        '**Intrinsic value.** It is the market price of the share less the exercise price on the grant date.',
        '**Fair value.** It is the worth of the option by a pricing model. The model also counts the time left and the chance that the share price rises further, so fair value is as a rule higher.',
        '**Choice.** The guidance note recommends fair value. A company outside Ind AS may choose intrinsic value, and then discloses the effect that fair value would have had. Under Ind AS 102 fair value is the rule.',
      ],
      guide: ['Market price less exercise price', 'Pricing model, with time and chance of a rise', 'Fair value recommended, intrinsic value with disclosure'],
    },
    {
      ask: 'How are options treated that lapse before vesting, and options that expire after vesting? Give the reason for the difference.',
      title: 'Two kinds of lapse',
      points: [
        '**Before vesting.** The number expected to vest is lowered, and the cost to date is worked again. The change goes into the employee cost of the current year.',
        '**After vesting.** The cost stays as it is. The balance for the expired options moves from Share Options Outstanding to General Reserve.',
        '**Reason.** Options are pay for service. If they were never earned, there is no cost. If they were earned, the company has had the service, even if the employee does not use the right.',
      ],
      guide: ['Before: number and cost to date worked again', 'After: balance moved to General Reserve', 'Reason: whether the service was received'],
    },
    {
      ask: 'Distinguish a stock option scheme from a stock purchase scheme.',
      title: 'Option scheme and purchase scheme',
      points: [
        '**What the employee gets.** An option is a right to buy a share later at a fixed price. In a purchase scheme the employee buys shares at once, below their value.',
        '**Cost.** The value of options is spread over the vesting period. The gap between fair value and price in a purchase scheme is charged at once, if no further service is asked for.',
        '**Accounts.** The cost of options is held in Share Options Outstanding until they are used or expire. In a purchase scheme share capital and premium are credited straight away.',
      ],
      guide: ['A right for later against shares now', 'Cost spread against cost at once', 'Share Options Outstanding against capital and premium'],
    },
  ],
  watch: [
    'Vesting and exercise are two steps. The rule of one year is about vesting.',
    'Independent directors are left out in every company, start-ups included.',
    'Do not write that options cost nothing because no cash is paid.',
  ],
});
