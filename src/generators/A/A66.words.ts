/** A66 word templates: who gets the shares and what they pay, the law on rights, bonus and sweat equity issues, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const issueMatch = matchTemplate({
  id: 'A66.match-the-issue',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each way of issuing shares with the people who get them.',
  heads: ['Issue', 'Who gets the shares'],
  pairs: [
    ['Rights issue', 'Present holders, in proportion, for a price'],
    ['Bonus issue', 'Present holders, in proportion, for no payment'],
    ['Public offer', 'Anyone who applies after reading a prospectus'],
    ['Sweat equity issue', 'Directors or employees, for know-how or value added'],
    ['Preferential allotment', 'Chosen persons, after a special resolution and a valuation'],
    ['Conversion of debentures', 'Lenders, who give up their debt in return'],
  ],
  hints: ['Two of these go to the present shareholders. Only one of the two asks for money.'],
});

type I = 'rights' | 'bonus' | 'sweat' | 'call';
const effects = classifyTemplate<I>({
  id: 'A66.which-step-was-taken',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    rights: { label: 'A rights issue', chosen: 'Chose a rights issue.', means: 'A rights issue brings in cash from the present shareholders.' },
    bonus: { label: 'A bonus issue of fully paid shares', chosen: 'Chose a bonus issue.', means: 'A bonus issue adds new shares and brings in nothing.' },
    sweat: { label: 'An issue of sweat equity shares', chosen: 'Chose an issue of sweat equity shares.', means: 'Sweat equity shares go to people who work for the company.' },
    call: { label: 'Partly paid shares made fully paid from reserves', chosen: 'Chose the step for partly paid shares.', means: 'In that step paid-up capital grows on the shares already issued.' },
  },
  ask: 'Which step did the company take?',
  hints: ['Look at three things: was cash paid, did the number of shares change, and who was given something?'],
  items: [
    item('Holders of 400 shares were each offered 100 new shares below the market price. Many of them sold the offer to others.', 'rights', 'bonus', 'An offer in proportion to the holding, for a price, that may be passed on to others.'),
    item('Cash and share capital rose. Every new share was first offered to those who already held shares.', 'rights', 'sweat', 'Money came in, and the present holders were asked first.'),
    item('The company raised ₹ 40 lakh from its own members, who had 21 days to accept.', 'rights', 'bonus', 'A sum was raised from members through an offer that was open for a fixed time.'),
    item('The number of shares doubled. The company received no money, and its total funds stayed the same.', 'bonus', 'rights', 'Reserves became share capital, spread over new shares.'),
    item('Capital Redemption Reserve was debited, and each member received new shares without a payment.', 'bonus', 'call', 'This reserve may be used for fully paid bonus shares only.'),
    item('Each member now holds six shares instead of five, and none of them has paid anything.', 'bonus', 'rights', 'New shares were given without a payment.'),
    item('A chemist who had worked out a new formula for the company was given shares for a part of their value.', 'sweat', 'rights', 'Shares were given for know-how that an employee brought.'),
    item('Employee cost was debited and share capital credited, as the design team had been given shares.', 'sweat', 'bonus', 'The shares were pay for the team’s work.'),
    item('Two directors got shares at a low price for the patent they had brought. The shares are locked in for three years.', 'sweat', 'rights', 'Such shares are given for know-how or rights in a property, and are locked in.'),
    item('Paid-up capital rose by ₹ 2 a share. The number of shares did not change, and no holder paid anything.', 'call', 'bonus', 'A call was made and met from free reserves.'),
    item('General Reserve was used to meet the final call for the members.', 'call', 'rights', 'The company paid up what the holders still owed on their shares.'),
    item('Shares with ₹ 75 paid became shares with ₹ 100 paid, and the General Reserve fell.', 'call', 'bonus', 'No new share was issued. The old ones were paid up.'),
  ],
});

const RIGHTS_FACTS: Fact[] = [
  fact('The notice of a rights offer keeps the offer open for at least 7 days and at most 30.', 'The notice of a rights offer keeps the offer open for at least 30 days and at most 60.', 'Section 62 and the rules made under it set these limits.'),
  fact('A shareholder may pass a rights offer on to another person unless the articles forbid it.', 'A shareholder may never pass a rights offer on to another person.', 'The offer carries a right to renounce, and the notice has to say so.'),
  fact('Shares that no member takes up may be disposed of by the Board in a way that does not harm the members or the company.', 'Shares that no member takes up must be cancelled at once by the Board.', 'Section 62 leaves this to the Board, within that limit.'),
  fact('A rights offer goes to equity shareholders in proportion to the paid-up capital on their shares.', 'A rights offer goes to equity shareholders in equal numbers, whatever they hold.', 'The aim is that each member can keep the same part of the company.'),
  fact('A rights issue brings cash into the company.', 'A rights issue moves reserves to Share Capital without any cash.', 'The new shares are paid for, often at a price below the market.'),
  fact('A member who neither accepts nor sells the right loses its value.', 'A member who neither accepts nor sells the right is paid its value by the company.', 'The price of the shares held falls after the issue, and nothing makes up for it.'),
  fact('A rights issue at a price above face value adds to securities premium.', 'A rights issue at a price above face value adds to Capital Reserve.', 'It is recorded like any other issue for cash.'),
  fact('A company may offer new shares to outsiders before its members if a special resolution allows it and a registered valuer has set the price.', 'A company may offer new shares to outsiders before its members on the word of the Board alone.', 'Section 62 allows this only after a special resolution and a valuation.'),
];
const rightsFacts = factTemplate({ id: 'A66.true-on-rights-issues', conceptId: 'c1', difficulty: 'medium', about: 'a rights issue under the Companies Act, 2013', facts: RIGHTS_FACTS, hints: ['The offer protects the present members. What can each of them do with it?'] });

type S = 'free' | 'full' | 'none';
const sources = pickTemplate<S>({
  id: 'A66.pick-the-reserve',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    free: { label: 'A free reserve', chosen: 'Chose a free reserve.', means: 'Free reserves may be used for both purposes.' },
    full: { label: 'For fully paid bonus shares only', chosen: 'Chose a reserve that may pay up fully paid bonus shares only.', means: 'It may not meet a call on shares already issued.' },
    none: { label: 'Not open to either use', chosen: 'Chose a reserve that is open to neither use.', means: 'It is not a source of bonus shares.' },
  },
  asks: {
    free: 'Which of these can a company use to make its partly paid shares fully paid?',
    full: 'Which of these can pay up fully paid bonus shares, but not a call on partly paid shares?',
    none: 'Which of these may NOT be used in any way for a bonus to shareholders?',
  },
  hints: ['Section 63 allows free reserves, securities premium and capital redemption reserve for fully paid bonus shares.'],
  items: [
    item('General Reserve, built from the profits of past years', 'free', 'full', 'General Reserve can be used for any purpose, so it can pay up a call.'),
    item('The surplus in the Statement of Profit and Loss', 'free', 'full', 'Undistributed profit is a free reserve.'),
    item('A Dividend Equalisation Reserve that the Board no longer needs', 'free', 'none', 'Profit set aside by choice stays free.'),
    item('Premium received in cash on an issue of shares', 'full', 'free', 'Section 52 speaks of fully paid bonus shares, so premium may not pay a call.'),
    item('The reserve set up when preference shares were redeemed out of profits', 'full', 'free', 'This is Capital Redemption Reserve, which may be used for fully paid bonus shares only.'),
    item('The reserve set up at face value when shares were bought back out of free reserves', 'full', 'free', 'Section 69 calls for Capital Redemption Reserve here, and allows it for fully paid bonus shares only.'),
    item('The gain from putting a higher value on land that the company still owns', 'none', 'free', 'Section 63 bars a reserve made by revaluing assets.'),
    item('The unrealised gain on investments carried at fair value', 'none', 'free', 'A gain that has not been realised is not a free reserve.'),
    item('Money received for shares that have not yet been allotted', 'none', 'full', 'This is a debt to the applicants, not a reserve.'),
  ],
});

const BONUS_FACTS: Fact[] = [
  fact('A company may not give bonus shares in place of a dividend.', 'A company may give bonus shares in place of a dividend that it has declared.', 'Section 63 says so. A declared dividend is a debt that has to be paid in cash.'),
  fact('The articles must allow a bonus issue.', 'A bonus issue needs no power in the articles.', 'It is the first condition in section 63.'),
  fact('Members approve a bonus issue in general meeting, on the advice of the Board.', 'The Board alone may approve a bonus issue.', 'Section 63 asks for both: the Board recommends and the members decide.'),
  fact('Partly paid shares must be made fully paid before bonus shares are given.', 'Bonus shares may be given while some shares are still partly paid.', 'Section 63 has this among its conditions.'),
  fact('A bonus issue leaves the total of capital and reserves unchanged.', 'A bonus issue raises the total of capital and reserves.', 'It moves a sum from reserves to Share Capital, and no money comes in.'),
  fact('A company that has failed to repay its deposits on time may not make a bonus issue.', 'A company that has failed to repay its deposits on time may still make a bonus issue.', 'Section 63 bars a company in default on deposits or debt securities.'),
  fact('Once the Board has announced its advice for a bonus issue, the company cannot withdraw it.', 'The company can withdraw a bonus issue at any time before the shares are given.', 'The rules on share capital say so, as the market has acted on the news.'),
  fact('After a bonus issue each member holds the same part of the company as before.', 'After a bonus issue each member holds a larger part of the company than before.', 'Everyone’s holding grows in the same proportion.'),
];
const bonusStatements = statementsTemplate({ id: 'A66.statements-on-bonus-issues', conceptId: 'c3', difficulty: 'medium', about: 'bonus issues under the Companies Act, 2013', facts: BONUS_FACTS, hints: ['Is anything of value really given to the members?'] });
const bonusTf = tfTemplate({ id: 'A66.tf-bonus-issues', conceptId: 'c3', difficulty: 'easy', facts: BONUS_FACTS, hints: ['Ask what moves in the Balance Sheet, and who must agree.'] });

const SWEAT_FACTS: Fact[] = [
  fact('Sweat equity shares may be issued at a discount.', 'Sweat equity shares may not be issued below face value.', 'Section 54 is an exception to section 53.'),
  fact('Sweat equity shares go to directors or employees.', 'Sweat equity shares go to any shareholder who applies.', 'They reward know-how, rights in an intellectual property, or other value added.'),
  fact('An issue of sweat equity shares needs a special resolution.', 'An issue of sweat equity shares needs a decision of the Board alone.', 'The resolution states the number of shares, the price and the class of directors or employees.'),
  fact('Sweat equity shares of an unlisted company are locked in for three years from allotment.', 'Sweat equity shares of an unlisted company may be sold on the day after allotment.', 'The rules on share capital lay this down, and the lock-in is noted on the share certificate.'),
  fact('Shares given to an employee for no asset are treated as pay at their fair value, less any cash received.', 'Shares given to an employee for no asset are treated as a loss on issue of shares.', 'The company has received work in place of cash.'),
  fact('Sweat equity shares have the same rights and limits as other equity shares.', 'Sweat equity shares carry no right to vote.', 'Section 54 gives their holders equal rank with other equity shareholders.'),
  fact('The value of the know-how received is found by a registered valuer.', 'The value of the know-how received is fixed by the employee who brings it.', 'The rules want a valuer’s report, both for the shares and for what is received.'),
  fact('A resolution for sweat equity shares is good for allotments made within 12 months.', 'A resolution for sweat equity shares stays good for as long as the company exists.', 'After that the members have to approve the issue again.'),
];
const sweatFacts = factTemplate({ id: 'A66.true-on-sweat-equity', conceptId: 'c6', difficulty: 'medium', about: 'sweat equity shares', facts: SWEAT_FACTS, hints: ['Think of what the company gets, and of how the other members are protected.'] });

const SCENES: Scene[] = [
  {
    stem: 'A company has ₹ 50 lakh in a Revaluation Reserve on its land and ₹ 5 lakh in General Reserve. It has no other reserves. Its articles allow bonus issues. It wants to give bonus shares with a face value of ₹ 20 lakh. What is the position?',
    correct: 'The issue can go up to ₹ 5 lakh',
    wrong: [
      err('The issue can go ahead in full if the members agree', 'Thought that the members can approve any source.', 'Section 63 bars the Revaluation Reserve, whatever the members say.', true),
      err('The issue can go ahead if a valuer confirms the value of the land', 'Took a sure value for a realised gain.', 'The land has not been sold, so the gain is not a free reserve.'),
      err('No bonus can be given while there is a Revaluation Reserve', 'Took the bar on one reserve for a bar on the issue.', 'The other reserves can still be used.'),
    ],
    why: 'Bonus shares may not be paid up from a reserve made by revaluing assets. Only the General Reserve is left.',
  },
  {
    stem: 'A company declared a dividend of ₹ 2 a share last week. It is now short of cash, and the Board proposes to settle the dividend with bonus shares of the same value. All reserves are free. What should the company secretary say?',
    correct: 'The dividend has to be paid in cash',
    wrong: [
      err('The plan is fine if the articles allow a bonus issue', 'Checked only one condition.', 'Section 63 also bars bonus shares in place of a dividend.', true),
      err('The plan is fine if every share is fully paid', 'Checked only one condition.', 'Fully paid shares do not lift the bar on bonus shares in place of a dividend.'),
      err('The plan is fine if the shares are valued at the market price', 'Looked at the price only.', 'The value of the shares is not the point. A dividend was declared.'),
    ],
    why: 'Bonus shares may not be issued in lieu of a dividend. Once declared, a dividend is a debt.',
  },
  {
    stem: 'A company wants to make its shares of ₹ 10 each, ₹ 7 paid, fully paid without a payment by the holders. It has ₹ 9 lakh in Securities Premium and ₹ 9 lakh in General Reserve. The sum needed is ₹ 6 lakh. Which reserve should be debited?',
    correct: 'General Reserve, for the whole ₹ 6 lakh',
    wrong: [
      err('Securities Premium, for the whole ₹ 6 lakh', 'Used the premium for a call.', 'The law lets it pay up new, fully paid bonus shares, not a call on old ones.', true),
      err('Each of the two reserves, for ₹ 3 lakh', 'Shared the sum between both reserves.', 'One of them may not be used for this at all.'),
      err('Neither, as only the holders may pay a call', 'Thought that reserves cannot pay a call.', 'A company may capitalise free reserves for this if its articles allow it.'),
    ],
    why: 'Only free reserves may be used to pay up shares that are partly paid.',
  },
  {
    stem: 'Leela holds 500 shares. A rights issue of one new share for every five held, at ₹ 60, has a theoretical price of ₹ 100 after the issue. Leela has no money for new shares and plans to let the offer lapse. What is the best advice?',
    correct: 'Sell the rights, which are worth about ₹ 4,000',
    wrong: [
      err('Let it lapse, as the shares held keep their price', 'Overlooked the fall in the price.', 'New shares at ₹ 60 pull the price of the old shares down.', true),
      err('Let it lapse, as the company pays for rights not used', 'Expected money from the company.', 'It has no such duty in an ordinary rights issue.'),
      err('Sell the rights, which are worth about ₹ 20,000', 'Counted a right to one new share for each share held.', 'Leela may take 100 new shares, each with a gain of ₹ 40.'),
    ],
    why: 'Leela may take 100 new shares, and each right is worth ₹ 100 − ₹ 60. If the offer lapses, that value goes to others.',
  },
  {
    stem: 'A company gives its chief engineer 10,000 shares of ₹ 10 each for ₹ 10 a share. Their fair value is ₹ 70. In return it also gets a patent valued at ₹ 4,00,000, which it records as an asset. The accountant debits the patent with ₹ 6,00,000. What is wrong?',
    correct: '₹ 2,00,000 of this is employee cost',
    wrong: [
      err('Nothing, as the shares were worth ₹ 6,00,000 more than was paid', 'Let the asset take the whole gap.', 'An asset is recorded at its valued amount and no higher.', true),
      err('The patent should be debited with ₹ 1,00,000', 'Valued the patent at the cash paid for the shares.', 'The valuer puts it at ₹ 4,00,000.'),
      err('All of the ₹ 6,00,000 is employee cost', 'Left out the patent.', '₹ 4,00,000 has come in as an asset.'),
    ],
    why: 'The fair value above the cash is ₹ 6,00,000. The patent matches ₹ 4,00,000 of it, and the rest rewards the engineer for work.',
  },
  {
    stem: 'A company gave one bonus share for each share held. A member says: “My 200 shares at ₹ 90 are now 400 shares, so my holding is worth ₹ 36,000.” Nothing else has changed in the market. What is the better view?',
    correct: 'It is worth about ₹ 18,000, as the price halves',
    wrong: [
      err('It is worth ₹ 36,000, as the new shares were free', 'Took free shares for new value.', 'The company has the same assets as before, spread over twice as many shares.', true),
      err('It is worth about ₹ 9,000, as reserves have been used up', 'Took the fall in reserves for a loss.', 'The sum has moved to Share Capital and is still in the company.'),
      err('It is worth about ₹ 20,000, as each new share adds its face value of ₹ 10', 'Added the face value of the new shares.', 'The holders paid nothing in, so no value was added.'),
    ],
    why: 'A bonus issue brings nothing into the company. In theory the price falls to ₹ 45, and 400 × ₹ 45 is ₹ 18,000.',
  },
  {
    stem: 'A company sent its members a rights offer that stayed open for four days. A member who was abroad missed it. The offer had no word on passing the right to others. What is wrong with it?',
    correct: 'Both the time and the missing words on renouncing',
    wrong: [
      err('Only the time, as the right to renounce need not be stated', 'Overlooked one duty.', 'Unless the articles say otherwise, the notice has to state this right.', true),
      err('Only the missing words, as the Board may set any time', 'Overlooked the least time.', 'The offer has to be open for at least 7 days.'),
      err('Nothing, as a member who is away bears the risk', 'Took the offer as it stood.', 'The law protects members with a least time and a clear notice.'),
    ],
    why: 'Section 62 and its rules want the offer open for 7 to 30 days, and a notice that states the right to renounce unless the articles forbid it.',
  },
  {
    stem: 'A company bought back shares two years ago and holds ₹ 8 lakh in Capital Redemption Reserve. Its General Reserve is ₹ 10 lakh. It plans a fully paid bonus of ₹ 8 lakh and would like to pay the highest possible dividends later. Which reserve should it use?',
    correct: 'Capital Redemption Reserve, for the whole sum',
    wrong: [
      err('General Reserve, as only free reserves may be used', 'Left out one source that the law allows.', 'Sections 63 and 69 allow Capital Redemption Reserve for fully paid bonus shares.', true),
      err('Half from each, as the law fixes this order', 'Took a habit of practice for a rule.', 'The law names the sources and leaves the choice to the company.'),
      err('Neither, as the reserve belongs to the shares bought back', 'Tied the reserve to shares that no longer exist.', 'It keeps the capital of the company whole, and may become share capital again.'),
    ],
    why: 'Capital Redemption Reserve cannot pay a dividend, so using it leaves the whole General Reserve free for that.',
  },
];
const scenes = sceneTemplate({ id: 'A66.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Is a reserve allowed for this use? Does any value come into the company?'] });

export const wordTemplates: Template[] = [issueMatch, effects, sources, rightsFacts, bonusStatements, sweatFacts, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(bonusTf)];
