/** A87 word templates: terms, when shares count, rules on dilution, Ind AS 33 against AS 20, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

const TERMS: [string, string][] = [
  ['Basic earnings per share', 'Earnings for equity holders over the average number of shares'],
  ['Diluted earnings per share', 'The lower figure if potential shares had been shares already'],
  ['Potential equity share', 'A contract that may give its holder a share later'],
  ['Dilution', 'A fall in earnings per share if more shares come in'],
  ['Anti-dilution', 'A rise in earnings per share if a contract is converted'],
  ['Weighted average number of shares', 'Shares outstanding, each counted for its part of the year'],
  ['Theoretical ex-rights price', 'What a share should be worth just after a rights issue'],
  ['Cumulative preference dividend', 'Owed for each year, whether it is declared or not'],
  ['Earnings per incremental share', 'What a conversion adds to earnings for each share it adds'],
];

// ---------------------------------------------------------------- c3: when shares count

type When = 'date' | 'back' | 'dil' | 'none';
const WHEN = {
  date: { label: 'In both figures, from its date only', means: 'This is for shares that bring in money, assets or services, or settle a debt.' },
  back: { label: 'In both figures, for all years shown', means: 'This is for changes in number that bring in nothing, such as a bonus.' },
  dil: { label: 'In the diluted figure only', means: 'This is for contracts that may become shares and would lower earnings per share.' },
  none: { label: 'In neither of the two figures', means: 'This is for contracts that would raise earnings per share if they became shares.' },
} as const;
const WHEN_ITEMS: Item<When>[] = [
  item('Shares issued for cash at the market price', 'date', 'back', 'The new money earns profit from the date of issue.'),
  item('Shares issued to the seller of a machine, in place of a payment', 'date', 'back', 'They count from the day on which the machine is recorded.'),
  item('Shares given to a lender to settle a loan', 'date', 'dil', 'They count from the day of the settlement.'),
  item('Shares issued to the old owners of a business that was bought in July', 'date', 'back', 'The profits of that business come in from the date on which it was acquired, and so do the shares.'),
  item('Bonus shares given out of reserves', 'back', 'date', 'No money comes in, so nothing but the number of shares changes.'),
  item('The larger number of shares after each share of ₹ 10 is split into five of ₹ 2', 'back', 'date', 'A split changes the number of shares and nothing else.'),
  item('The smaller number of shares after five shares are made into one, with nothing paid out', 'back', 'date', 'The money in the company stays as it was.'),
  item('The bonus part of a rights issue made below the market price', 'back', 'date', 'The low price gives something for nothing, just as a bonus does.'),
  item('Debentures not yet converted, whose conversion would lower earnings per share', 'dil', 'none', 'They may become shares later, and holders are warned of the effect.'),
  item('Options outstanding all year, at a price below the average market price', 'dil', 'none', 'Some of the shares under option would be given for nothing.'),
  item('Preference shares not yet converted, whose conversion would lower earnings per share', 'dil', 'date', 'Until the conversion they are potential shares.'),
  item('Partly paid shares that get no dividend yet, with the balance payable below the market price', 'dil', 'date', 'They are treated like options until they take part in dividends.'),
  item('Options outstanding all year, at a price above the average market price', 'none', 'dil', 'Nobody would pay more than the market price, so the options would add no free shares.'),
  item('Debentures not yet converted, whose interest after tax for each new share is above basic earnings per share', 'none', 'dil', 'Conversion would raise earnings per share, so it is not assumed.'),
  item('Put options that the company has bought on its own shares', 'none', 'dil', 'They would be used only when this raises earnings per share, so they are left out.'),
];

// ---------------------------------------------------------------- facts

const GENERAL: Fact[] = [
  fact('Basic and diluted earnings per share are shown with equal prominence.', 'The diluted figure is shown in the notes only.', 'Readers should see both figures side by side in the statement of profit and loss.'),
  fact('A loss per share is shown in the statement of profit and loss.', 'No figure per share is shown in a year of loss.', 'The rule on presentation holds for negative figures too.'),
  fact('A bonus share is counted from the start of the earliest year shown.', 'A bonus share is counted from the day on which it is given.', 'It brings in no money, so it is carried back.'),
  fact('An equity dividend does not change basic earnings per share.', 'An equity dividend lowers basic earnings per share.', 'It is paid out of the earnings that the figure measures.'),
  fact('Shares bought back count up to the day of the buy-back.', 'Shares bought back in the year are left out for the whole year.', 'Until that day the money of these holders worked in the company.'),
  fact('Arrears of cumulative preference dividend paid now do not lower the earnings of this year.', 'Arrears of cumulative preference dividend are deducted in the year in which they are paid.', 'They were deducted in the year to which they belong.'),
  fact('An undeclared dividend on non-cumulative preference shares is not deducted from earnings.', 'An undeclared dividend on non-cumulative preference shares is deducted from earnings.', 'On such shares nothing is owed until a dividend is declared.'),
  fact('A rights issue below the market price holds a bonus part.', 'A rights issue below the market price is treated as a cash issue in full.', 'The low price gives holders some value for nothing.'),
  fact('Bonus shares given after the year-end, but before the accounts are approved, change the number of shares used.', 'Bonus shares given after the year-end are left for the next year.', 'The figures would otherwise rest on a number of shares that no longer exists.'),
  fact('Dividends on preference shares classified as liabilities are not deducted again from profit.', 'Dividends on preference shares classified as liabilities are deducted from profit after tax.', 'They are already in profit or loss as a finance cost.'),
];

const DILUTION: Fact[] = [
  fact('Each series of potential shares is tested by itself.', 'All potential shares are tested together as one group.', 'One series may lower the figure while another raises it.'),
  fact('The series that adds the least earnings for each extra share is tested first.', 'The series that adds the most earnings for each extra share is tested first.', 'This order gives the lowest diluted figure.'),
  fact('Options are usually tested first, as they add nothing to earnings.', 'Options are usually tested last, as they add nothing to earnings.', 'A series that adds shares and no earnings dilutes the most.'),
  fact('The test for dilution looks at profit from continuing operations.', 'The test for dilution looks at profit with discontinued operations included.', 'What has been given up says nothing about earnings to come.'),
  fact('When continuing operations make a loss, options are left out of the diluted figure.', 'When continuing operations make a loss, options are still taken into the diluted figure.', 'More shares would lower the loss per share, and this is anti-dilution.'),
  fact('Debentures issued in the year are taken as converted from the day of their issue.', 'Debentures issued in the year are taken as converted from the first day of the year.', 'They were not there before, and charged no interest.'),
  fact('Options that lapsed in the year count for the months in which they were outstanding.', 'Options that lapsed in the year are left out for the whole year.', 'Up to that day they were potential shares.'),
  fact('If a holder has a choice of terms, the terms best for the holder are used.', 'If a holder has a choice of terms, the terms best for the company are used.', 'The holder will choose, and the figure is a warning to the other holders.'),
  fact('For options, the average market price of the period is used.', 'For options, the market price on the last day is used.', 'Earnings are those of the whole period, and so is the price.'),
  fact('Last year’s diluted figure is not changed for a new average market price.', 'Last year’s diluted figure is worked again with the new average market price.', 'It is restated for a bonus or a split, and not for a new assumption.'),
];

const COMPARE: Fact[] = [
  fact('AS 20 lets small and medium-sized companies leave out diluted earnings per share.', 'Ind AS 33 lets small and medium-sized companies leave out diluted earnings per share.', 'The relief is found in AS 20 alone.'),
  fact('AS 20 also asks for earnings per share without extraordinary items.', 'Ind AS 33 also asks for earnings per share without extraordinary items.', 'Under Ind AS no item may be shown as extraordinary.'),
  fact('Ind AS 33 asks for earnings per share from continuing operations as a separate figure.', 'AS 20 asks for earnings per share from continuing operations as a separate figure.', 'AS 20 uses profit from continuing ordinary activities to test for dilution, and asks for no figure per share of it.'),
  fact('Under Ind AS 33, shares from a converted loan count from the day on which interest stops.', 'Under AS 20, shares from a converted loan count from the day on which interest stops.', 'AS 20 names the date of conversion for this case.'),
  fact('AS 20 has a rule on application money that is used in the business before allotment.', 'Ind AS 33 has a rule on application money that is used in the business before allotment.', 'AS 20 treats such money like dilutive potential shares.'),
  fact('Under Ind AS 33, shares that must come from a compulsory conversion count in the basic figure from the date of the contract.', 'Under Ind AS 33, shares that must come from a compulsory conversion count in the diluted figure only.', 'Their issue is certain, so the basic figure does not wait for it. AS 20 has no such rule.'),
  fact('Ind AS 33 asks companies to name potential shares left out as anti-dilutive.', 'AS 20 asks companies to name potential shares left out as anti-dilutive.', 'They may dilute in later years, so Ind AS 33 wants readers to know of them.'),
  fact('AS 20 itself asks for the face value of the shares beside the figures per share.', 'Ind AS 33 itself asks for the face value of the shares beside the figures per share.', 'It is on the list of disclosures in AS 20.'),
  fact('Ind AS 33 has rules for put options that a company has written on its own shares.', 'AS 20 has rules for put options that a company has written on its own shares.', 'AS 20 deals with options that give a right to acquire shares.'),
  fact('Both standards restate earlier years for a bonus issue.', 'Only Ind AS 33 restates earlier years for a bonus issue.', 'On changes in number that bring in no money the two standards agree.'),
];

// ---------------------------------------------------------------- cases

const SCENES: Scene[] = [
  {
    stem: 'A company made a loss of ₹ 40,00,000 from its continuing operations. It has 10,00,000 equity shares. Options outstanding all year would add 50,000 shares for no consideration. What is shown as diluted earnings per share?',
    correct: 'A loss of ₹ 4.00 a share, the same as the basic figure',
    wrong: [
      err('A loss of ₹ 3.81 a share, as the options add 50,000 shares', 'Took in shares that make the loss per share smaller.', 'This is anti-dilution, so the options are left out.', true),
      err('A loss of ₹ 4.21 a share, as dilution has to raise the loss', 'Took the shares off instead of adding them.', 'Options can only add shares. As this would lower the loss per share, they are left out.'),
      err('No figure, as there are no earnings to be diluted', 'Left the figure out.', 'A loss per share is shown, both basic and diluted.'),
    ],
    why: 'More shares would spread the loss and make it look smaller. So the options are not taken in, and both figures are ₹ 40,00,000 ÷ 10,00,000.',
  },
  {
    stem: 'Preference shares of ₹ 50,00,000 have to be redeemed in cash, and a company under Ind AS classifies them as a liability. Their dividend of ₹ 5,00,000 is charged as a finance cost. Profit after tax is ₹ 80,00,000. What are the earnings for basic earnings per share?',
    correct: '₹ 80,00,000, as the dividend has been charged already',
    wrong: [
      err('₹ 75,00,000, as preference dividends are always deducted', 'Deducted the same dividend twice.', 'It was charged in arriving at the profit of ₹ 80,00,000.', true),
      err('₹ 85,00,000, as a dividend is not an expense of the company', 'Added back a finance cost.', 'The shares are a liability, so what is paid on them is a cost.'),
      err('₹ 30,00,000, as the redemption comes before equity', 'Deducted the capital to be redeemed.', 'Paying back a liability is not a charge against profit.'),
    ],
    why: 'Only dividends on preference shares classified as equity are taken off profit after tax. Those on a liability are in profit or loss already.',
  },
  {
    stem: 'Earnings for equity holders in the year ended 31 March 2027 are ₹ 60,00,000, on 10,00,000 shares. On 20 May 2027 the company gives one bonus share for each share held. The board approves the accounts on 10 June 2027. What does it show?',
    correct: '₹ 3.00 for the year, with last year restated as well',
    wrong: [
      err('₹ 6.00 for the year, as the bonus belongs to 2027-28', 'Left the bonus for the next year.', 'It came before the accounts were approved, so the new number of shares is used.', true),
      err('₹ 6.00 for the year, with a note on the new number', 'Used a note in place of the new number.', 'That is right for a cash issue after the year-end, and not for a bonus.'),
      err('₹ 3.00 for the year, with last year left as it was', 'Restated one year only.', 'All years shown rest on the new number, or they cannot be compared.'),
    ],
    why: 'A bonus or a split between the year-end and approval changes the number of shares for all periods shown. The company says that it has done so.',
  },
  {
    stem: 'On 1 October 2026 a company under Ind AS issues debentures that will be turned into 2,00,000 equity shares on 1 October 2028 in every case. When do these shares enter basic earnings per share?',
    correct: 'From 1 October 2026, the date of the contract',
    wrong: [
      err('From 1 October 2028, the date of conversion', 'Waited for the shares to be issued.', 'Neither side can stop the conversion, so Ind AS 33 counts the shares from the contract.', true),
      err('Never, as they enter the diluted figure only', 'Treated a certain issue as a possible one.', 'That holds for debentures whose holders have a choice.'),
      err('From 1 April 2026, the start of the year', 'Carried the shares back like a bonus.', 'Money came in for them on 1 October 2026.'),
    ],
    why: 'If conversion is compulsory, the shares are sure to come. Ind AS 33 takes them into the basic figure from the date of the contract.',
  },
  {
    stem: 'Under a scheme approved by the Tribunal, a company under Ind AS charges ₹ 6,00,000 to a reserve, though Ind AS would treat the sum as an expense of the year. Profit after tax is ₹ 90,00,000, and there are no preference shares. What earnings does it use for basic earnings per share?',
    correct: '₹ 84,00,000, as the sum is deducted from profit',
    wrong: [
      err('₹ 90,00,000, as profit or loss was not charged', 'Let the choice of account decide.', 'Ind AS 33 deducts such a sum, so that the figure per share does not depend on where it was charged.', true),
      err('₹ 96,00,000, as the sum is added to profit', 'Added a cost.', 'It is an expense that has not lowered the profit yet.'),
      err('₹ 90,00,000, with ₹ 6,00,000 taken off the capital', 'Looked for the effect in the number of shares.', 'The sum changes the earnings, and not the number of shares.'),
    ],
    why: 'The Indian text of the standard has this rule of its own. An expense charged to reserves is deducted when earnings per share is worked out.',
  },
  {
    stem: 'A company follows the Accounting Standards (AS) and is a small and medium-sized company as defined in the rules. It has convertible debentures. What does AS 20 ask of it?',
    correct: 'Basic earnings per share. The diluted figure may be left out',
    wrong: [
      err('Nothing at all, as small companies are outside AS 20', 'Took a relief for a full exemption.', 'AS 20 applies to all companies. The relief is for the diluted figure.', true),
      err('Both figures, as AS 20 gives no relief of any kind', 'Overlooked the relief.', 'Small and medium-sized companies need not give the diluted figure, though they are encouraged to.'),
      err('The diluted figure alone, as it is the more careful one', 'Turned the relief round.', 'The basic figure is asked of every company.'),
    ],
    why: 'AS 20 is mandatory for all companies, but a small and medium-sized company may leave out diluted earnings per share.',
  },
  {
    stem: 'A company bought a business and will give its seller 50,000 more shares if a licence is granted by 31 March 2028. On 31 March 2027 the licence has not been granted. Where do these shares count for 2026-27?',
    correct: 'In neither figure, as the licence is not yet there',
    wrong: [
      err('In the diluted figure, as the licence may still come', 'Took in shares on a hope.', 'The test is whether they would be issued if the year-end were the last day of the contract.', true),
      err('In both figures, from the date on which it was agreed', 'Overlooked the condition.', 'The shares are owed only if the licence is granted.'),
      err('In the basic figure, and not in the diluted one', 'Turned the two figures round.', 'Basic earnings per share waits until all conditions are met.'),
    ],
    why: 'Shares that depend on an event enter the basic figure once the event has happened. For the diluted figure the state of things at the end of the year is taken as final.',
  },
  {
    stem: 'A parent company under Ind AS presents consolidated and separate financial statements. The group earned ₹ 12.00 a share and the parent alone ₹ 7.50. What does it show?',
    correct: '₹ 12.00 in the consolidated and ₹ 7.50 in the separate accounts',
    wrong: [
      err('₹ 12.00 in the consolidated accounts, and no figure in the others', 'Asked for one figure only.', 'The Indian standard asks for earnings per share in both sets.', true),
      err('₹ 12.00 in both, as the group figure is the more useful one', 'Put a figure into accounts to which it does not belong.', 'Each set uses the information of its own statements.'),
      err('Both figures side by side in each of the two sets of accounts', 'Mixed the two sets.', 'Neither set may show the figure of the other.'),
    ],
    why: 'Each set of statements carries earnings per share worked from its own figures.',
  },
  {
    stem: 'A lender agreed to take shares for a loan. Interest stopped on 1 January 2027. The shares were issued on 1 March 2027. From which date does a company under Ind AS count them in basic earnings per share?',
    correct: '1 January 2027, when interest stopped',
    wrong: [
      err('1 March 2027, when the shares were issued', 'Took the date of issue.', 'From 1 January the lender earned no interest, so profit was already free of the cost of the loan.', true),
      err('1 April 2026, when the year began', 'Carried the shares back to the start.', 'Until January the loan cost interest.'),
      err('31 March 2027, when the year ended', 'Took the year-end.', 'The year-end has no bearing on the date.'),
    ],
    why: 'The number of shares follows the earnings. Once the interest ends, the lender takes part as a shareholder.',
  },
  {
    stem: 'On 1 January 2027 a company split each equity share of ₹ 10 into five shares of ₹ 2. Its year ends on 31 March 2027. How do the additional shares count in basic earnings per share?',
    correct: 'For the whole of 2026-27, and 2025-26 is worked out again',
    wrong: [
      err('For three months of 2026-27, as they came on 1 January', 'Treated a split like an issue for cash.', 'A split brings no money, so it is treated as if it had always been in place.', true),
      err('For the whole of 2026-27, while 2025-26 stays as reported', 'Left two years that cannot be compared.', 'The earlier year is put on the new number of shares as well.'),
      err('Not at all, as the company got no money for them', 'Left the new shares out.', 'Earnings are now shared among five times as many shares.'),
    ],
    why: 'A split changes the number of shares and nothing else. So it is carried back to the start of the earliest period shown.',
  },
  {
    stem: 'A company under Ind AS earned ₹ 48,00,000 from continuing operations and lost ₹ 60,00,000 on discontinued ones, so the year shows a loss. It has 10,00,000 shares, and options would add 2,00,000 for no consideration. Which number is used for diluted earnings per share?',
    correct: '12,00,000 for all figures, as continuing operations earned a profit',
    wrong: [
      err('10,00,000 for all figures, as the year ended with a loss', 'Tested dilution on the wrong figure.', 'The test is made on profit from continuing operations.', true),
      err('12,00,000 for continuing operations, and 10,00,000 for the total', 'Used two numbers of shares.', 'What passes the test for continuing operations counts in every figure.'),
      err('10,00,000 for continuing operations, and 12,00,000 for the total', 'Turned the test round.', 'The options lower the earnings per share from continuing operations.'),
    ],
    why: 'Profit from continuing operations is the control number. If potential shares dilute it, they are used in all diluted figures, even if they lower a loss per share for the year.',
  },
  {
    stem: 'A company had 12,00,000 equity shares on 1 April 2026. On 1 December 2026 it bought back 1,20,000 of them at the market price. Its year ends on 31 March 2027. How do these 1,20,000 shares count in basic earnings per share?',
    correct: 'For eight months, up to the day of the buy-back',
    wrong: [
      err('Not at all, as they are gone on 31 March 2027', 'Used the number at the year-end.', 'Until December the money of their holders was at work in the company.', true),
      err('For the whole year, as they existed on 1 April 2026', 'Used the number at the start.', 'After the buy-back neither the shares nor the money were there.'),
      err('For four months, from the day of the buy-back', 'Counted the wrong part of the year.', 'This is the time in which they no longer existed.'),
    ],
    why: 'Shares are weighed by the time for which they were outstanding: here from April to November.',
  },
  {
    stem: 'Options outstanding all year allow staff of a company to buy 1,00,000 shares at ₹ 150, for services already given. The average market price of a share in the year was ₹ 120, and the price on 31 March 2027 was ₹ 170. How do the options affect diluted earnings per share?',
    correct: 'Not at all, as the average price is below ₹ 150',
    wrong: [
      err('They add shares, worked out with the price of 31 March', 'Used the price of the last day.', 'The treasury method takes the average price of the year.', true),
      err('They add all 1,00,000 shares, as they can be used now', 'Overlooked the money that comes in.', 'Only shares given for no consideration are added.'),
      err('They lower the number of shares by 25,000', 'Worked the formula to the end.', 'Options that would raise earnings per share are left out.'),
    ],
    why: 'At an average price of ₹ 120, nobody would pay ₹ 150. The options are not dilutive for the year.',
  },
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'A87.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term on earnings per share with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Look for the words that speak of earnings, of shares, or of a price.'] }),
  classifyTemplate({ id: 'A87.when-do-shares-count', conceptId: 'c3', difficulty: 'easy', cats: WHEN, items: WHEN_ITEMS, ask: 'Where does this change enter earnings per share?', hints: ['Did anything come into the company?', 'Is it a share already, or a contract that may become one?'] }),
  factTemplate({ id: 'A87.true-of-dilution', conceptId: 'c8', difficulty: 'medium', about: 'diluted earnings per share', facts: DILUTION, hints: ['The diluted figure is a warning: the lowest that the holders may have to expect.'] }),
  factTemplate({ id: 'A87.compared-with-as-20', conceptId: 'c1', difficulty: 'medium', about: 'Ind AS 33 and AS 20', facts: COMPARE, hints: ['The way of working is much the same. Most differences lie in disclosure and in special cases.'] }),
  sceneTemplate({ id: 'A87.judge-the-case', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['Ask what is already in the profit, and what came into the company with the shares.'] }),
  statementsTemplate({ id: 'A87.statements-on-earnings-and-shares', conceptId: 'c2', difficulty: 'complex', about: 'basic earnings per share', facts: GENERAL, hints: ['Take each statement by itself. Does it speak of earnings or of the number of shares?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A87.tf-earnings-per-share', conceptId: 'c1', difficulty: 'easy', facts: [...GENERAL, ...DILUTION], hints: ['Did money come in, and is the contract a share already?'] }))];
