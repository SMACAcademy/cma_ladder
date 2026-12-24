/** A68 word templates: sources of a buy-back, limits and times, ways that are open or barred, entries, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const limits = matchTemplate({
  id: 'A68.match-limits-and-times',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each rule on buy-back of equity shares with its figure.',
  heads: ['Rule', 'Figure'],
  pairs: [
    ['Equity capital that may be bought back in a year', 'At most 25% of it'],
    ['Buy-back decided by the Board alone', 'At most 10% of equity capital and free reserves'],
    ['Debts after the buy-back', 'At most twice capital and free reserves'],
    ['Time to destroy the shares after the last day', 'Seven days'],
    ['Time to file the return with the Registrar', 'Thirty days'],
    ['Time without a fresh issue of the same kind', 'Six months'],
    ['Time to complete the buy-back after the resolution', 'One year'],
  ],
  hints: ['The two shortest times come after the buy-back is complete.'],
});

type S = 'free' | 'premium' | 'issue' | 'no';
const sources = classifyTemplate<S>({
  id: 'A68.source-of-the-money',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    free: { label: 'Yes, as free reserves', chosen: 'Took it for a free reserve.', means: 'Free reserves are profits that could be paid out as dividend.' },
    premium: { label: 'Yes, as securities premium', chosen: 'Took it for securities premium.', means: 'Securities premium is what holders paid above face value.' },
    issue: { label: 'Yes, as proceeds of an issue of another kind', chosen: 'Took it for the proceeds of an issue of another kind.', means: 'This source is a new issue of securities other than the kind now bought back.' },
    no: { label: 'No, the law does not allow it', chosen: 'Thought that the law bars it.', means: 'The law bars any source outside its list of three.' },
  },
  ask: 'A company plans to buy back equity shares. Is this an allowed source?',
  hints: ['Section 68 lists three sources. Does this one fit any of them?'],
  items: [
    item('Profits of earlier years that were put into General Reserve', 'free', 'issue', 'General Reserve can be paid out as dividend, so it is free.'),
    item('The undistributed surplus of the last five years', 'free', 'premium', 'Undistributed profit is a free reserve.'),
    item('A reserve for expansion that the Board set up by choice and has now released', 'free', 'no', 'A reserve made by choice is free again once it is released.'),
    item('What shareholders paid above face value when the company went public', 'premium', 'free', 'Section 52 names buy-back among the uses of the premium.'),
    item('The excess over ₹ 10 received on each share of ₹ 10 in last year’s rights issue', 'premium', 'issue', 'It stands in Securities Premium, which may be used for a buy-back.'),
    item('A balance of ₹ 40 lakh that arose when shares of ₹ 100 were issued at ₹ 150', 'premium', 'free', 'This is the premium on an issue of shares.'),
    item('Money from preference shares issued this month for the purpose', 'issue', 'no', 'Preference shares are of another kind than the equity shares bought back.'),
    item('Money from debentures issued for the purpose', 'issue', 'no', 'Debentures are securities of another kind.'),
    item('The sum received on convertible debentures issued two months ago for this plan', 'issue', 'premium', 'They are securities, and of another kind than equity shares.'),
    item('Money from an earlier issue of equity shares made for this purpose', 'no', 'issue', 'Money raised by selling the same kind of shares is barred, whenever the sale was made.'),
    item('A gain recorded when the company put a higher value on its factory', 'no', 'free', 'A gain on revaluation has not been realised and is not a free reserve.'),
    item('A loan from a bank, taken for this purpose', 'no', 'issue', 'The rules bar money borrowed from banks and financial institutions.'),
  ],
});

type W = 'open' | 'barred';
const ways = pickTemplate<W>({
  id: 'A68.pick-a-way-to-buy-back',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    open: { label: 'Allowed', chosen: 'Chose something that the law allows.', means: 'It is allowed.' },
    barred: { label: 'Barred', chosen: 'Chose something that the law bars.', means: 'It is barred.' },
  },
  asks: {
    open: 'Which of these does the Companies Act allow?',
    barred: 'Which of these does the Companies Act bar?',
  },
  hints: ['Section 68 says how a company may buy back. Section 70 says when it may not.'],
  items: [
    item('Buying from all present holders in proportion to their holdings', 'open', 'barred', 'Section 68 names an offer to present holders on a proportionate basis.'),
    item('Buying shares that were given to employees as sweat equity or under an option scheme', 'open', 'barred', 'Section 68 names this way.'),
    item('Buying in the open market on a stock exchange, as far as the listing rules let it', 'open', 'barred', 'Section 68 names the open market. For listed companies SEBI adds its own rules.'),
    item('Giving bonus shares three months after the buy-back', 'open', 'barred', 'The bar of six months on new shares of the same kind has an exception for bonus shares.'),
    item('Allotting shares under an old option scheme two months after the buy-back', 'open', 'barred', 'Shares due under existing obligations, such as options and conversions, are exempt from the bar of six months.'),
    item('Buying through a subsidiary of the company', 'barred', 'open', 'Section 70 bars a buy-back through a subsidiary, the company’s own ones included.'),
    item('Buying back while a debenture instalment is overdue', 'barred', 'open', 'Section 70 bars a buy-back while a default on debentures continues, and for three years after it has ended.'),
    item('Buying back shares on which ₹ 2 is still unpaid', 'barred', 'open', 'All shares bought back must be fully paid.'),
    item('Making a second offer eight months after the last one closed', 'barred', 'open', 'One year has to pass between the close of one offer and the next.'),
    item('Selling the shares bought back to a new investor', 'barred', 'open', 'They have to be extinguished and physically destroyed. They cannot be sold again.'),
    item('Making a rights issue of equity shares two months after the buy-back', 'barred', 'open', 'For six months no new shares of the same kind may be issued, bonus shares and existing obligations apart.'),
  ],
});

const RULE_FACTS: Fact[] = [
  fact('The articles must allow the buy-back.', 'A buy-back needs no power in the articles.', 'It is the first condition in section 68.'),
  fact('A buy-back above 10% of equity capital and free reserves needs a special resolution.', 'A buy-back above 10% of equity capital and free reserves needs only a decision of the Board.', 'The Board may decide alone up to 10%. Above that the members must agree.'),
  fact('For the limits of section 68, free reserves include securities premium.', 'For the limits of section 68, free reserves leave out securities premium.', 'The section says so in an explanation of its own.'),
  fact('Before the buy-back the directors declare that the company can pay its debts for a year.', 'After the buy-back the auditor declares that the company can pay its debts for ten years.', 'The declaration of solvency is filed before the buy-back.'),
  fact('Only fully paid shares may be bought back.', 'Partly paid shares may be bought back if the members agree.', 'Buying partly paid shares would free the holder from a debt to the company.'),
  fact('The company has to complete the buy-back within a year of the resolution.', 'The company may take five years over the buy-back after the resolution.', 'After a year a new resolution is needed.'),
  fact('The shares bought back are extinguished within seven days of the end of the buy-back.', 'The shares bought back are kept as an investment of the company.', 'A company may not hold its own shares, so they are destroyed.'),
  fact('The Government may notify a higher ratio of debt for a class of companies.', 'The members may fix a higher ratio of debt by a special resolution.', 'Section 68 has 2 : 1, and leaves changes to the Central Government.'),
];
const ruleStatements = statementsTemplate({ id: 'A68.statements-on-conditions', conceptId: 'c2', difficulty: 'medium', about: 'the conditions for a buy-back under section 68', facts: RULE_FACTS, hints: ['The rules protect lenders first, and the members next.'] });

const ENTRY_FACTS: Fact[] = [
  fact('Equity Share Capital is debited with the face value of the shares bought back.', 'Equity Share Capital is debited with the price paid for the shares bought back.', 'The account held the face value. What is paid above it is a premium.'),
  fact('Capital Redemption Reserve may be used to issue fully paid bonus shares.', 'Capital Redemption Reserve may be used to pay a dividend.', 'Section 69 allows only this use, so the sum stays in the company.'),
  fact('The premium paid on a buy-back may be charged to Securities Premium.', 'The premium paid on a buy-back is recorded as an asset.', 'Section 52 names buy-back among the uses of the premium.'),
  fact('No Capital Redemption Reserve is needed for the part paid from the proceeds of new shares.', 'Capital Redemption Reserve is needed for the full face value even if new shares pay for all of it.', 'New share capital takes the place of the old, so the capital is kept whole.'),
  fact('The transfer to Capital Redemption Reserve equals the face value of shares bought back out of free reserves or securities premium.', 'The transfer to Capital Redemption Reserve equals the premium paid on shares bought back out of free reserves or securities premium.', 'The reserve takes the place of the share capital that is gone.'),
  fact('A transfer to Capital Redemption Reserve leaves the total of reserves unchanged.', 'A transfer to Capital Redemption Reserve lowers the total of reserves.', 'One reserve falls and another rises by the same sum.'),
  fact('Money from debentures issued for a buy-back does not lower the transfer to Capital Redemption Reserve.', 'Money from debentures issued for a buy-back lowers the transfer to Capital Redemption Reserve.', 'On the usual reading only new share capital replaces what is gone. Debentures are debt.'),
  fact('A buy-back does not give rise to a profit or loss of the company.', 'A buy-back at a price above face value gives rise to a loss of the company for the year.', 'It is a dealing with owners. The premium is taken from reserves.'),
];
const entryFacts = factTemplate({ id: 'A68.true-on-the-entries', conceptId: 'c6', difficulty: 'medium', about: 'the entries for a buy-back', facts: ENTRY_FACTS, hints: ['Lenders look to the capital. What keeps it whole after some of it has been paid back?'] });
const entryTf = tfTemplate({ id: 'A68.tf-entries', conceptId: 'c5', difficulty: 'easy', facts: ENTRY_FACTS, hints: ['Split the price into face value and premium.'] });

const SCENES: Scene[] = [
  {
    stem: 'A company has equity capital of ₹ 40 lakh and free reserves of ₹ 60 lakh. Its Board decides, without asking the members, to spend ₹ 15 lakh on a buy-back. The articles allow buy-backs, and there are no debts. What is the position?',
    correct: 'A special resolution is needed for this sum',
    wrong: [
      err('It is in order, as the sum is within 25% of ₹ 100 lakh', 'Used the limit that needs a special resolution.', 'The Board alone may go up to 10%, which is ₹ 10 lakh.', true),
      err('It is in order, as a company without debts has no limit', 'Dropped the limits for want of debts.', 'The limits on money and on shares hold for every company.'),
      err('It is barred, even if the members agree to it', 'Went too far.', 'With a special resolution the limit is ₹ 25 lakh.'),
    ],
    why: 'The Board alone may decide up to 10% of paid-up equity capital and free reserves: ₹ 10 lakh. Up to 25% the members decide.',
  },
  {
    stem: 'A company bought back 20,000 equity shares of ₹ 10 each at ₹ 30. It paid ₹ 2,00,000 of the price from an issue of debentures and the rest from General Reserve. The accountant plans no transfer to Capital Redemption Reserve, as the debentures cover the face value. On the usual view that the reserve makes up for share capital paid back, what is right?',
    correct: '₹ 2,00,000 has to go to Capital Redemption Reserve',
    wrong: [
      err('No transfer is needed, as the debentures cover the face value', 'Took debt for new share capital.', 'Only new shares can replace share capital.', true),
      err('₹ 4,00,000 has to go to Capital Redemption Reserve', 'Took the premium paid.', 'The reserve is for the face value.'),
      err('₹ 6,00,000 has to go to Capital Redemption Reserve', 'Took the whole price.', 'The reserve is for the face value.'),
    ],
    why: 'Lenders lose the cover of ₹ 2,00,000 of share capital, and the debentures add to debt. So the full face value has to be kept back in the reserve.',
  },
  {
    stem: 'After a planned buy-back a company would have paid-up capital of ₹ 30 lakh, free reserves of ₹ 20 lakh, Capital Redemption Reserve of ₹ 10 lakh and debts of ₹ 110 lakh. No special ratio has been notified. Is the limit on debts met?',
    correct: 'No, as debts may be ₹ 100 lakh at the most',
    wrong: [
      err('Yes, as debts may be up to ₹ 120 lakh', 'Counted Capital Redemption Reserve.', 'It is not a free reserve.', true),
      err('No, as debts may be ₹ 50 lakh at the most', 'Used a ratio of 1 : 1.', 'Debts may be twice capital and free reserves.'),
      err('Yes, as this limit looks at the time before the buy-back', 'Took the wrong date.', 'The ratio has to hold after the buy-back.'),
    ],
    why: 'Capital and free reserves come to ₹ 50 lakh, and twice that is ₹ 100 lakh. Capital Redemption Reserve does not count.',
  },
  {
    stem: 'A listed company closed a buy-back on 31 May. On 15 August it wants to issue equity shares to a new investor, and on 1 September to give shares to holders of debentures who have a right to convert. What does section 68 allow?',
    correct: 'Only the shares for the holders of debentures',
    wrong: [
      err('Only the shares for the new investor, as they bring in cash', 'Turned the rule round.', 'A new issue of the same kind is what the law wants to stop for six months.', true),
      err('Both, as each of them is an issue of a small size', 'Looked at size.', 'The bar of six months does not depend on the number of shares.'),
      err('Neither, as six months have not passed', 'Left out the exceptions.', 'Shares due under existing obligations, such as a conversion, may be issued.'),
    ],
    why: 'For six months the company may issue no shares of the same kind, except bonus shares and those that meet existing obligations.',
  },
  {
    stem: 'A company may buy 24,000 shares under the limit on the number of shares, 30,000 under the limit on money, and 18,000 under the limit on debts. It would like to buy 24,000. What could make this possible under section 68?',
    correct: 'Repaying a part of its debts first',
    wrong: [
      err('A special resolution for 24,000 shares', 'Thought that the members can set the limit on debts aside.', 'The limit holds whatever the members decide.', true),
      err('Offering a higher price for each share', 'Made the problem worse.', 'A higher price lowers capital and free reserves further.'),
      err('Moving General Reserve to Capital Redemption Reserve before the buy-back', 'Took a free reserve out of the base.', 'That lowers the free reserves and tightens the limit.'),
    ],
    why: 'The limit on debts is the lowest one. With less debt, less capital and free reserves have to stay, so more shares can be bought.',
  },
  {
    stem: 'Before a buy-back a company has 1,00,000 shares and a profit of ₹ 8,00,000. It buys back 20,000 shares with cash that earned nothing. Its accountant says: “Earnings per share have gone up from ₹ 8 to ₹ 10, so the company has become more profitable.” What is the better view?',
    correct: 'The profit is the same, shared by fewer shares',
    wrong: [
      err('The company is more profitable, as each share earns more', 'Took a rise a share for a rise in profit.', 'The profit is still ₹ 8,00,000.', true),
      err('Earnings per share cannot change when the profit stays the same', 'Overlooked the number of shares.', '₹ 8,00,000 ÷ 80,000 is ₹ 10.'),
      err('Earnings per share fall, as cash has left the company', 'Mixed up cash and earnings.', 'This cash earned nothing, so the profit does not fall.'),
    ],
    why: 'The buy-back changed the number of shares, not the profit.',
  },
  {
    stem: 'A company has a term loan instalment that has been overdue since March. In June it has large free reserves and wants to buy back shares within all three limits of section 68. The members have agreed. What applies?',
    correct: 'The buy-back is barred because of the default',
    wrong: [
      err('It may go ahead, as all three limits are met', 'Checked the limits only.', 'Section 70 adds cases in which no buy-back is allowed.', true),
      err('It may go ahead if the bank is told in advance', 'Looked for a way round.', 'A notice to the bank does not end the default.'),
      err('It may go ahead up to 10% of capital and free reserves', 'Used the limit for the Board.', 'With a default there is no limit within which it is allowed.'),
    ],
    why: 'Section 70 bars a buy-back during a default on a term loan to a bank or financial institution. Once it is made good, three years have to pass.',
  },
  {
    stem: 'A company has ample free reserves but only ₹ 3 lakh in the bank. It wants to spend ₹ 20 lakh on a buy-back of equity shares. All limits are met. Which of these plans fits the rules on the source of the money?',
    correct: 'Raise the cash by issuing debentures for the purpose',
    wrong: [
      err('Raise the cash by a loan from a bank for the purpose', 'Took one kind of debt for another.', 'The rules bar money borrowed from banks and financial institutions.', true),
      err('Raise the cash by a rights issue of equity shares', 'Used an issue of the same kind.', 'Equity shares cannot pay for a buy-back of equity shares.'),
      err('Pay later, as large free reserves are as good as cash', 'Mixed up reserves and cash.', 'Reserves are not money. The holders have to be paid.'),
    ],
    why: 'Section 68 allows the proceeds of an issue of securities of another kind, and debentures are such securities.',
  },
];
const scenes = sceneTemplate({ id: 'A68.judge-the-case', conceptId: 'c2', difficulty: 'complex', scenes: SCENES, hints: ['Check who has decided, which limits apply, and whether anything bars the plan.'] });

export const wordTemplates: Template[] = [limits, sources, ways, ruleStatements, entryFacts, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(entryTf)];
