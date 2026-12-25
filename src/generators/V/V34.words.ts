/** V34 word templates: which beta to use, terms, debt and tax, comparable firms, changes in debt, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V34.shared';

type K = 'asset' | 'mixed' | 'share' | 'debt';
const BETAS: Record<K, Category> = {
  asset: { label: 'Asset beta, without any debt', means: 'It measures the risk of the business alone.' },
  mixed: { label: 'Asset beta, geared for the new mix', means: 'It is the equity beta that belongs to a new mix of debt and equity.' },
  share: { label: 'Equity beta of the share as it is', means: 'It holds the business and the debt of the firm as they are today.' },
  debt: { label: 'Debt beta', means: 'It measures the market risk that lenders bear.' },
};
const USES: Item<K>[] = [
  item('An investor asks what a listed share should return next year. The firm plans no change.', 'share', 'asset', 'The investor bears the business and the debt as they are.'),
  item('A fund adds up the market risk of the listed shares that it holds.', 'share', 'asset', 'Each share brings its own debt with it.'),
  item('A trader wants to protect a holding of one listed share with index futures.', 'share', 'mixed', 'The movement of this share today is what has to be covered.'),
  item('A firm builds a second plant just like its first one, with its present mix of debt and equity, and needs the rate for equity.', 'share', 'mixed', 'Neither the trade nor the mix changes, so nothing has to be cleared.'),
  item('An analyst wants to compare the business risk of two sugar mills. One has much debt, the other none.', 'asset', 'share', 'The equity betas differ through debt as well.'),
  item('A firm without debt pays for a plan in a new trade with equity alone, and takes the beta from listed peers.', 'asset', 'mixed', 'There is no debt in the plan, so none may be in its beta.'),
  item('A student takes the average of five peers, before the mix of the project has been fixed.', 'asset', 'share', 'Only betas without debt can be compared and averaged.'),
  item('A plan is first valued as if it had no debt. The value of the tax saved is added later as a sum of its own.', 'asset', 'mixed', 'The effect of debt comes in by the second sum and may not be counted twice.'),
  item('An unlisted firm with debt : equity of 1 : 2 wants to know what its owners should require. It knows the betas of listed peers.', 'mixed', 'asset', 'The owners bear the risk of the trade and that of their own debt.'),
  item('A group sets the rate for equity of its new hospital division, which will carry 40% debt.', 'mixed', 'share', 'The trade comes from peers and the mix from the division.'),
  item('A firm will borrow for good to buy back shares, and the board asks how risky the shares will be then.', 'mixed', 'share', 'The business stays, but the mix changes.'),
  item('A weighted average rate is needed for a plan in another trade, with a third of its value in debt.', 'mixed', 'asset', 'The rate for equity in that average has to match the third of debt.'),
  item('Someone asks why lenders to a weak airline demand a rate far above that of the state, as they too lose in a slump.', 'debt', 'share', 'Part of their extra rate is pay for market risk.'),
  item('A formula leaves a term out, because it treats the claims of lenders as safe. Which figure was set at nil?', 'debt', 'asset', 'For strong firms this is a small error.'),
  item('A firm has borrowed so much that lenders now share the risk of its business. Which figure has risen from about nil?', 'debt', 'asset', 'The business is the same, so its own beta has not moved.'),
  item('An analyst weighs the claims on a firm. The shares have a beta of 1.6. Which figure stands beside the other claims?', 'debt', 'mixed', 'Equity beta and this figure, weighted by value, give the asset beta.'),
];

const TAX_FACTS: Fact[] = [
  fact('Without tax, the asset beta is the average of equity beta and debt beta, weighted by value.', 'Without tax, the asset beta is the sum of equity beta and debt beta.', 'Shareholders and lenders together hold the whole business.'),
  fact('With safe debt, the equity beta of a firm in debt is above its asset beta.', 'With safe debt, the equity beta of a firm in debt is below its asset beta.', 'The same risk falls on a smaller sum of equity.'),
  fact('Tax makes the effect of debt on the equity beta smaller.', 'Tax makes the effect of debt on the equity beta larger.', 'The state bears a part of the interest.'),
  fact('A firm without debt has an equity beta equal to its asset beta.', 'A firm without debt has an equity beta of nil.', 'The shareholders own the business alone.'),
  fact('The factor 1 − tax rate stands beside the debt, as the debt is taken as a lasting sum.', 'The factor 1 − tax rate stands beside the equity, as dividends save tax.', 'Interest lowers the taxable profit, and dividends do not.'),
  fact('For the formulas, debt and equity are taken at market value.', 'For the formulas, debt and equity are taken at book value.', 'Betas come from market prices, so the weights have to match them.'),
  fact('The usual short formula takes the debt beta as nil.', 'The usual short formula takes the debt beta as equal to the asset beta.', 'This fits firms with a strong rating.'),
  fact('If lenders bear market risk, the short formula gives an asset beta that is too low.', 'If lenders bear market risk, the short formula gives an asset beta that is too high.', 'It leaves out the part of the risk that lenders carry.'),
  fact('The asset beta depends on the trade and on the share of fixed costs.', 'The asset beta depends on the rate of dividend and on the number of shares.', 'Fixed costs make profit swing more, and so the business is riskier.'),
  fact('If a firm holds debt at a fixed part of its value, many analysts leave the tax factor out.', 'If a firm holds debt at a fixed part of its value, the tax factor has to be used twice.', 'Then the tax saving rises and falls with the business and is as risky as the business.'),
  fact('The ratio in the formula is debt ÷ equity.', 'The ratio in the formula is debt ÷ (debt + equity).', 'A debt share of 40% means a ratio of 40 ÷ 60.'),
  fact('With an equity beta of 1.5, no tax and equal sums of safe debt and equity, the asset beta is 0.75.', 'With an equity beta of 1.5, no tax and equal sums of safe debt and equity, the asset beta is 3.', 'Half of 1.5, as half of the firm bears all the risk.'),
];

const PEER_FACTS: Fact[] = [
  fact('A good comparable firm works in the trade of the project and in little else.', 'A good comparable firm has the same size and the same city as the investing firm.', 'Beta should bring the risk of the trade.'),
  fact('Each peer is cleared with its own debt and its own tax rate.', 'Each peer is cleared with the debt and the tax rate of the project.', 'Its equity beta holds its own debt. That of the project is put in later.'),
  fact('The average is taken of the asset betas of the peers.', 'The average is taken of the equity betas of the peers.', 'Equity betas hold different amounts of debt.'),
  fact('Several peers are better than one, as errors in single betas partly cancel out.', 'One peer is better than several, as averages hide the risk.', 'Each beta is an estimate from past prices.'),
  fact('A project with less debt than its peers has a lower equity beta than they have.', 'A project with less debt than its peers has a higher equity beta than they have.', 'The risk of the trade is the same, and less risk from debt is added.'),
  fact('The beta of the investing firm does not enter the beta of a project in another trade.', 'The beta of the investing firm is averaged with the beta of a project in another trade.', 'The risk belongs to the use of the money.'),
  fact('A peer that also runs other trades has to be split, or left out.', 'A peer that also runs other trades can be used as it is.', 'Its beta is an average over all its trades.'),
  fact('Much idle cash in a peer makes its asset beta lower than the beta of the trade.', 'Much idle cash in a peer makes its asset beta higher than the beta of the trade.', 'Cash has a beta of about nil.'),
  fact('A rate from a project beta is used for the flows of that project only.', 'A rate from a project beta replaces the rate of the firm for all its plans.', 'Each plan has the rate of its own risk.'),
  fact('If a project has higher fixed costs than its peers, their beta may be too low for it.', 'If a project has higher fixed costs than its peers, their beta may be too high for it.', 'High fixed costs make its profit swing more.'),
  fact('The debt put into the project beta is the debt that the project can carry for good.', 'The debt put into the project beta is the loan that happens to be raised for it this year.', 'One plan may be paid for with a loan and the next with shares. The firm as a whole keeps its mix.'),
  fact('After clearing, peers of one trade show betas that lie closer together.', 'After clearing, peers of one trade show betas that lie further apart.', 'A good part of the spread came from debt.'),
];

const CHANGE_FACTS: Fact[] = [
  fact('If a firm borrows to buy back shares, its equity beta rises.', 'If a firm borrows to buy back shares, its asset beta rises.', 'The business stays as it is. Only the split of its risk changes.'),
  fact('If a firm issues shares to repay debt, its equity beta falls.', 'If a firm issues shares to repay debt, its equity beta rises.', 'The risk of the business is spread over more equity.'),
  fact('With tax and lasting debt, the average rate of capital falls as safe debt is added.', 'With tax and lasting debt, the average rate of capital rises as safe debt is added.', 'The tax saving goes to the owners of the firm.'),
  fact('Without tax, more debt raises the rate for equity but leaves the average rate as it was.', 'Without tax, more debt raises the rate for equity and the average rate as well.', 'Cheap debt and dearer equity balance each other.'),
  fact('Higher earnings per share after a buy-back can go with an unchanged share price.', 'Higher earnings per share after a buy-back always lift the share price.', 'Holders bear more risk and apply a higher rate to the earnings.'),
  fact('To find the beta after a change in debt, go back to the asset beta first.', 'To find the beta after a change in debt, multiply the old equity beta by the new ratio of debt.', 'The old debt is in the equity beta already.'),
  fact('A past beta is out of date if the firm changed its debt during the years it was taken from.', 'A past beta stays valid if the firm changed its debt during the years it was taken from.', 'It is an average over the old and the new mix.'),
  fact('If a share price falls sharply, the equity beta tends to rise, although the firm has borrowed nothing.', 'If a share price falls sharply, the equity beta stays as it was, as long as the firm borrows nothing.', 'At market value, debt ÷ equity has gone up.'),
  fact('If a group sells its riskiest division and holds the money in cash, its equity beta falls.', 'If a group sells its riskiest division and holds the money in cash, its equity beta rises.', 'Cash with a beta of nil takes the place of a risky business.'),
  fact('Paying out idle cash as a dividend raises the beta of the share.', 'Paying out idle cash as a dividend lowers the beta of the share.', 'The calm part of the mix is gone.'),
  fact('As debt becomes very high, lenders carry a part of the market risk.', 'As debt becomes very high, lenders carry none of the market risk.', 'In a slump they may not be paid in full. The debt beta is then above nil.'),
  fact('Two firms with the same asset beta and the same debt : equity have the same equity beta, if tax is equal too.', 'Two firms with the same asset beta have the same equity beta, whatever their debt.', 'Debt adds its own part to the equity beta.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A paper maker without debt has a beta of 0.7. It plans a chain of cinemas, paid for with equity. Listed cinemas have an average equity beta of 1.6 and a good deal of debt. A manager proposes 0.7, another 1.6. What do you advise?',
    correct: 'Neither: take the 1.6 and clear it of the debt of the cinemas',
    wrong: [
      err('Take 0.7, as the money comes from the shareholders of the paper maker', 'Looked at the source of the money.', 'The rate follows the use of the money.', true),
      err('Take 1.6, as it is the beta of the new trade', 'Forgot the debt in the equity beta.', 'The project has no debt, so its beta is lower than that of the listed shares.'),
      err('Take the average of 1.15, as the firm will be in both trades', 'Mixed the two trades.', 'The average fits the whole firm later on, but neither of its trades.'),
    ],
    why: 'The trade comes from the cinemas, and the mix of debt and equity from the project.',
  },
  {
    stem: 'A steel group uses its own rate of 13% for a new software unit. Peers suggest that 17% fits software. The unit promises 15%. The finance head says: “15% beats our cost, so it adds value.” What is right?',
    correct: 'The unit destroys value, as money at its risk should earn 17%',
    wrong: [
      err('The unit adds value, as 15% is above the 13% that the group pays', 'Used the rate of the group.', 'The 13% is the pay for the risk of steel.', true),
      err('The unit adds value, as it lowers the risk of the group by spreading', 'Counted spreading as a gain.', 'Shareholders can spread their money themselves.'),
      err('Nothing can be said before the loans for the unit are signed', 'Waited for the wrong thing.', 'The risk of the trade is known from peers.'),
    ],
    why: 'With one rate for all plans, a group takes too many risky plans and too few safe ones.',
  },
  {
    stem: 'A board plans to borrow and buy back a third of the shares. Earnings per share will rise by 20%. The chairperson says: “So the share is worth 20% more.” There is no tax. What do you reply?',
    correct: 'The price should stay, as beta and the required return rise too',
    wrong: [
      err('The price rises by 20%, as the same ratio of price to earnings applies', 'Kept the old ratio.', 'Riskier earnings are worth a lower multiple.', true),
      err('The price falls, as debt is always a burden for shareholders', 'Forgot the higher earnings.', 'Without tax, the two effects balance each other at a fair price.'),
      err('The price stays, as earnings per share cannot change through a buy-back', 'Got the right end by a wrong way.', 'They do rise. What changes as well is the risk.'),
    ],
    why: 'A buy-back at a fair price splits the same business differently. Only tax or a wrong price would give a gain.',
  },
  {
    stem: 'An analyst clears the beta of a retail firm. Its balance sheet shows equity of ₹ 50 crore, but its shares are worth ₹ 400 crore. The debt is ₹ 100 crore. Which ratio of debt to equity belongs in the formula?',
    correct: '100 ÷ 400, as beta comes from market prices',
    wrong: [
      err('100 ÷ 50, as the balance sheet has been audited', 'Preferred the figure that was checked.', 'It shows past costs and not what the shares are worth.', true),
      err('100 ÷ 500, as debt is a part of the whole firm', 'Used the share of debt in the whole.', 'The formula takes debt ÷ equity.'),
      err('100 ÷ 225, the average of both values', 'Split the difference.', 'Two different ideas of value cannot be averaged into a true one.'),
    ],
    why: 'With 100 ÷ 50 the asset beta would come out far too low.',
  },
  {
    stem: 'For a plan in port services, an analyst finds three peers: a pure port firm, a group with ports and hotels, and a port firm that is being taken over. Whose beta is the soundest base?',
    correct: 'That of the pure port firm, although one firm alone is a thin base',
    wrong: [
      err('The average of all three, as more firms always give a better figure', 'Counted heads.', 'Two of the three measure something else.', true),
      err('That of the group, as it is the largest and best known', 'Took size for likeness.', 'Hotels are a part of its beta.'),
      err('That of the firm in the takeover, as its price is the most recent news', 'Trusted a price that is tied to a bid.', 'It follows the offer and hardly the market, so its beta is close to nil.'),
    ],
    why: 'It is better to add ports abroad, or to split the group by value, than to mix in betas that do not fit.',
  },
  {
    stem: 'A firm holds 30% of its value in treasury bills and has no debt. Its share has a beta of 0.84. It plans a second plant in its own trade, without cash beside it. Which beta fits the plant?',
    correct: '1.2, as the share is a mix of the business and calm bills',
    wrong: [
      err('0.84, as the plant belongs to the same trade as the firm', 'Forgot the bills in the mix.', 'The trade is the same, but the share is not all trade.', true),
      err('0.59, as 30% of the risk has to be taken off', 'Took cash out in the wrong direction.', 'Without cash, the rest is riskier than the mix.'),
      err('1.14, as the 30% is added to the beta', 'Added a share of value to a beta.', '0.84 ÷ 0.7 is the way back.'),
    ],
    why: '0.7 × 1.2 + 0.3 × 0 = 0.84.',
  },
  {
    stem: 'A division for toys asks for a low hurdle rate, since it could raise a loan of 90% of its value at 9% with a guarantee of the group. What is the right answer?',
    correct: 'The guarantee uses up the credit of the group, so the rate must follow the risk of toys',
    wrong: [
      err('Agree, as the loan at 9% pays for nearly all of the division', 'Took the loan for the cost of the division.', 'The other divisions stand behind the loan and bear its risk.', true),
      err('Agree, if the bank confirms the rate of 9% in writing', 'Checked the paper and not the reason.', 'The low rate is the pay for a claim on the whole group.'),
      err('Refuse, as a division may never carry any debt of its own', 'Made up a rule.', 'A division can be given the mix that its own business can carry.'),
    ],
    why: 'Asset beta from toy makers, and a mix of debt that toys could carry without help.',
  },
  {
    stem: 'A trainee clears a peer with the short formula. The peer is an airline close to failure. Its debt has a market price of 60% of its face value. Which warning do you give?',
    correct: 'Its lenders bear market risk, so a debt beta of nil is not sound here',
    wrong: [
      err('The formula cannot be used, as a firm close to failure has no beta', 'Went too far.', 'Its share still moves with the market, and strongly.'),
      err('The debt should be taken at face value, as this is what is owed', 'Used the claim and not its worth.', 'All values in the formula are market values.', true),
      err('The tax factor should be raised, as interest on weak debt is higher', 'Mixed up two effects.', 'The factor follows the tax rate. A firm with losses may even save no tax at all.'),
    ],
    why: 'It is best to look for a healthier peer. If this one must be used, a debt beta above nil belongs in the formula.',
  },
  {
    stem: 'Peers in a trade have equity betas of 1.0, 1.4 and 1.9. A manager says: “This is too wide to be of use.” Without debt they are 0.86, 0.90 and 0.93. What do you conclude?',
    correct: 'The trade has a clear beta of about 0.9, and debt caused the spread',
    wrong: [
      err('The trade has no beta of its own, as the three shares differ too much', 'Stopped at the equity betas.', 'Without debt they lie close together.', true),
      err('The trade has a beta of about 1.43, the average of the three shares', 'Averaged before clearing.', 'This holds the average debt of three other firms.'),
      err('The firm with 1.0 should be used, as it has the safest shares', 'Picked the wished figure.', 'Its low beta shows little debt and no safer trade.'),
    ],
    why: 'That is just why betas are cleared before they are compared.',
  },
  {
    stem: 'A plan is judged with an equity beta of 1.5 at debt : equity of 1 : 1. Then the board decides to pay for it with equity alone, but keeps the beta of 1.5 “to be careful”. What is the effect?',
    correct: 'The rate for equity is too high, so a sound plan may be refused',
    wrong: [
      err('None, as the trade of the plan has not changed', 'Forgot the debt inside the beta.', 'Half of the money was to come from lenders.', true),
      err('The rate is too low, as equity is riskier than debt', 'Turned the effect round.', 'Without debt, the shareholders bear less risk per rupee.'),
      err('The plan is safer than before, so care costs nothing', 'Took a refusal for free.', 'A good plan that is turned down is lost value.'),
    ],
    why: 'Without debt the asset beta applies. Care belongs in the flows and in tests of the plan, not in a wrong rate.',
  },
  {
    stem: 'A share had a beta of 1.1 over the past five years. Last month the firm repaid all its debt, which had been about as large as its equity. Which beta should a buyer use for the years ahead?',
    correct: 'One below 1.1, found by clearing the old debt out',
    wrong: [
      err('1.1, as five years of prices are better than one month', 'Trusted the longer record.', 'The record belongs to a firm with debt.', true),
      err('One above 1.1, as the firm has lost its tax saving', 'Mixed up value and risk.', 'The lost saving lowers the value. The beta falls with the debt.'),
      err('Nil, as a firm without debt bears no risk', 'Took debt for the only risk.', 'The risk of the business remains.'),
    ],
    why: 'The past five years show the business with debt. The asset beta is what is left.',
  },
  {
    stem: 'A group with a tea and a hotel division has an equity beta of 1.2. The board wants one hurdle rate from it “to keep things simple”. Tea has an asset beta of 0.6 and hotels of 1.3. What will happen over the years?',
    correct: 'Too many hotels are built, and good tea estates are turned down',
    wrong: [
      err('Too many tea estates are bought, as tea is the safer trade', 'Turned the effect round.', 'The single rate is too high for tea and too low for hotels.', true),
      err('Nothing, as errors in the two divisions cancel out', 'Trusted in balance.', 'Both errors lower value: a bad plan taken and a good one lost.'),
      err('The beta of the group falls, as one rate brings order', 'Mixed up a rule and a risk.', 'With more hotels, the risk of the group rises.'),
    ],
    why: 'Each division needs a rate from its own asset beta and its own mix.',
  },
];

export const wordTemplates: Template[] = [
  matchTemplate({
    id: 'V34.match-terms-of-geared-beta',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Asset beta', 'Market risk of the business, without any debt'],
      ['Equity beta', 'Market risk of the shares, with business and debt'],
      ['Debt beta', 'Market risk that lenders bear'],
      ['Ungearing', 'Taking the effect of debt out of the beta of a share'],
      ['Regearing', 'Putting a chosen mix of debt into an asset beta'],
      ['Pure play', 'Listed firm that works in one trade only'],
      ['Business risk', 'Swings of operating profit, whoever pays for the firm'],
      ['Financial risk', 'Extra swings for shareholders, caused by debt'],
      ['Hurdle rate', 'Least return that a division or a plan has to earn'],
      ['Tax shield', 'Tax saved because interest lowers taxable profit'],
    ],
    hints: ['Which terms name a risk, and which name a step in the working?'],
  }),
  factTemplate({ id: 'V34.true-of-debt-tax-and-beta', conceptId: 'c2', difficulty: 'easy', about: 'debt, tax and beta', ask: 'either', facts: TAX_FACTS, hints: ['Who bears the risk of the business?'] }),
  classifyTemplate({ id: 'V34.which-beta-is-meant', conceptId: 'c7', difficulty: 'easy', cats: BETAS, items: USES, ask: 'Which beta is needed?', hints: ['Whose risk is asked for? Does the mix of debt and equity change?'] }),
  statementsTemplate({ id: 'V34.three-statements-on-comparable-firms', conceptId: 'c4', difficulty: 'medium', about: 'a project beta from comparable firms', facts: PEER_FACTS, hints: ['Trade from the peers, mix from the project.'] }),
  tfTemplate({ id: 'V34.tf-changes-in-debt', conceptId: 'c5', difficulty: 'medium', facts: CHANGE_FACTS, hints: ['Does the business change, or only the split of its risk?'] }),
  sceneTemplate({ id: 'V34.advice-on-betas-and-rates', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Trade of the project, mix of the project.'] }),
].map((t) => twoMarks(t as Template));
