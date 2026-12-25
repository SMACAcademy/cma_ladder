/** F12 word templates: which score answers which question, which version fits which firm, what each index and point means, and how far a score can be trusted. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F10.shared';

const MODEL = {
  altman: { label: 'Altman’s Z-score', means: 'It joins ratios into one figure that shows how close a firm is to financial distress.' },
  beneish: { label: 'Beneish’s M-score', means: 'It joins eight indices into one figure that shows how likely it is that profit was managed.' },
  piotroski: { label: 'Piotroski’s F-score', means: 'It gives up to nine points for signs of financial strength and improvement.' },
  none: { label: 'None of the three', means: 'This is for a question that needs another tool.' },
} as const;
const model = classifyTemplate({
  id: 'F12.which-score',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: MODEL,
  ask: 'Which score was made for this question?',
  hints: ['One is about failure, one about managed profit, and one about growing strength.'],
  items: [
    item('Might this company become unable to pay its debts within the next two years?', 'altman', 'piotroski', 'The Z-score was built by comparing firms that failed with firms that did not.'),
    item('A bank wants one figure for the risk that a listed steel maker goes bankrupt.', 'altman', 'beneish', 'The Z-score is a measure of the risk of failure.'),
    item('A supplier asks how far a tyre maker is from financial distress.', 'altman', 'piotroski', 'The zones of the Z-score answer this.'),
    item('Do the accounts show signs that sales were booked too early and costs were put off?', 'beneish', 'altman', 'Its indices watch debtors, margins, soft assets and accruals.'),
    item('An auditor wants to rank clients by the risk that their profit has been dressed up.', 'beneish', 'piotroski', 'The M-score is a warning sign for managed earnings.'),
    item('Debtors have shot up and profit is far above cash. Does the pattern look like that of known manipulators?', 'beneish', 'altman', 'This is the pattern on which the M-score was built.'),
    item('In how many of nine ways did the company get stronger since last year?', 'piotroski', 'altman', 'Each of the nine signs earns one point.'),
    item('Which of the companies with a low market price beside their book value have improving accounts?', 'piotroski', 'beneish', 'The F-score was made to tell strong firms from weak ones in this group.'),
    item('How much cash will the company need next month for wages?', 'none', 'altman', 'This needs a cash budget.'),
    item('Below what sales does the company make a loss?', 'none', 'piotroski', 'This needs a break-even analysis.'),
  ],
});

const VERSION = {
  public: { label: 'The original model, with the market value of equity', means: 'It was built on manufacturers whose shares are listed.' },
  private: { label: 'The version with the book value of equity and five ratios', means: 'It was made for manufacturers whose shares have no market price.' },
  general: { label: 'The version with four ratios and no sales ratio', means: 'It was made for firms that are not manufacturers.' },
  none: { label: 'No version, as the balance sheet is of another kind', means: 'Banks and other financial firms live on borrowed money, so the ratios mean something else for them.' },
} as const;
const version = classifyTemplate({
  id: 'F12.which-version-of-altman',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: VERSION,
  ask: 'Which version of Altman’s model fits this firm?',
  hints: ['Ask two things: does it make goods, and are its shares listed?'],
  items: [
    item('A maker of cars whose shares are traded every day', 'public', 'private', 'It makes goods, and its equity has a market price.'),
    item('A listed cement company', 'public', 'general', 'It makes goods, and its equity has a market price.'),
    item('A listed maker of medicines', 'public', 'private', 'It makes goods, and its equity has a market price.'),
    item('A family company that makes bicycles', 'private', 'public', 'It makes goods, but its shares have no market price.'),
    item('A private limited company that weaves cloth', 'private', 'general', 'It makes goods, but its shares have no market price.'),
    item('A chain of restaurants', 'general', 'public', 'It is a service firm, so its sales ratio cannot be compared with that of a factory.'),
    item('A software company', 'general', 'public', 'It is not a manufacturer.'),
    item('A wholesale trader in grain', 'general', 'private', 'It buys and sells and makes nothing. Its sales are very high beside its assets.'),
    item('A bank that takes deposits', 'none', 'general', 'Deposits are its raw material, so heavy borrowing is normal.'),
    item('An insurance company', 'none', 'public', 'Its liabilities to policyholders are a part of its trade.'),
  ],
});

const GROUP = {
  profit: { label: 'Profitability', means: 'Its four signs are a positive profit, positive operating cash, a better return, and cash above profit.' },
  funding: { label: 'Funding and liquidity', means: 'Its three signs are less long-term debt, a better current ratio, and no new shares.' },
  work: { label: 'Operating efficiency', means: 'Its two signs are a better gross margin and a better asset turnover.' },
  none: { label: 'Not among the nine signs', means: 'The F-score looks only at signs in the accounts, and only at nine of them.' },
} as const;
const group = classifyTemplate({
  id: 'F12.group-of-the-sign',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: GROUP,
  ask: 'To which group of Piotroski’s F-score does this sign belong?',
  hints: ['Four signs, three signs and two signs make up the nine.'],
  items: [
    item('Operating cash is larger than net profit.', 'profit', 'funding', 'It tests the quality of the profit.'),
    item('Net profit ÷ opening total assets is higher than last year.', 'profit', 'work', 'It is the change in the return on assets.'),
    item('Net cash from operations is positive.', 'profit', 'funding', 'It stands beside the test of a positive profit.'),
    item('Long-term debt ÷ average total assets is lower than last year.', 'funding', 'profit', 'Less debt means less risk.'),
    item('Current assets ÷ current liabilities is higher than last year.', 'funding', 'work', 'It is the test of liquidity.'),
    item('No new equity shares were issued in the year.', 'funding', 'profit', 'The firm could pay its way without asking its owners for more.'),
    item('Gross profit ÷ sales is higher than last year.', 'work', 'profit', 'Though it is about profit, this sign stands in the group on how well the firm works.'),
    item('Sales ÷ opening total assets is higher than last year.', 'work', 'funding', 'The same assets bring in more sales.'),
    item('The share price is higher than last year.', 'none', 'profit', 'The signs come from the accounts and not from the market.'),
    item('The dividend is higher than last year.', 'none', 'funding', 'Dividends earn no point.'),
  ],
});

const indices = matchTemplate({
  id: 'F12.match-the-index-of-beneish',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each index of Beneish’s model with what a figure above 1 says.',
  heads: ['Index', 'Above 1 it says'],
  pairs: [
    ['Days’ sales in receivables', 'Debtors grew faster than sales'],
    ['Gross margin', 'The gross margin got worse'],
    ['Asset quality', 'More of the assets are neither current nor plant'],
    ['Sales growth', 'Sales are higher than last year'],
    ['Depreciation', 'Assets are written off more slowly'],
    ['Selling, general and administrative expenses', 'These expenses grew faster than sales'],
    ['Leverage', 'Debt is a larger share of total assets'],
  ],
  hints: ['The name tells what is compared. In most indices this year is divided by last year.'],
});

const ALTMAN_FACTS: Fact[] = [
  fact('In Altman’s original model, a higher score means a lower risk of failure.', 'In Altman’s original model, a higher score means a higher risk of failure.', 'Above 2.99 is the safe zone, and below 1.81 is the distress zone.'),
  fact('Altman’s original model uses the market value of equity.', 'Altman’s original model uses the book value of equity.', 'It sets the market value against total liabilities. The later versions use the book value.'),
  fact('Altman’s version for firms that are not manufacturers leaves out the sales ratio.', 'Altman’s version for firms that are not manufacturers leaves out the profit ratio.', 'Sales ÷ total assets depends too much on the trade.'),
  fact('In Altman’s original model, the profit ratio has the largest weight.', 'In Altman’s original model, the working capital ratio has the largest weight.', 'Profit before interest and tax ÷ total assets has a weight of 3.3.'),
  fact('A score in Altman’s grey zone gives no clear answer.', 'A score in Altman’s grey zone means that the firm will fail.', 'In this zone the model made mistakes in both directions, so more has to be looked at.'),
  fact('Altman’s models were not made for banks.', 'Altman’s models fit banks better than any other firm.', 'Heavy borrowing is a normal part of banking, so the ratios mean something else.'),
  fact('Altman’s weights were found by statistics, from firms that failed and firms that did not.', 'Altman’s weights were fixed by a vote among bankers.', 'The method looks for the mix of ratios that separates the two groups best.'),
  fact('Altman’s profit ratio uses profit before interest and tax.', 'Altman’s profit ratio uses profit after interest and tax.', 'It shows what the assets earn, whoever paid for them.'),
];

const BENEISH_FACTS: Fact[] = [
  fact('An M-score of −1.50 is a stronger warning than one of −2.50.', 'An M-score of −2.50 is a stronger warning than one of −1.50.', 'The cut-off is −1.78, and scores above it are the warning.'),
  fact('An M-score above the cut-off is a reason to look closer.', 'An M-score above the cut-off proves that the accounts are false.', 'It speaks of likelihood. Honest firms that grow fast can score high too.'),
  fact('Beneish’s index of receivables rises if debtors grow faster than sales.', 'Beneish’s index of receivables rises if sales grow faster than debtors.', 'Sales that nobody has paid for may have been booked too early.'),
  fact('In Beneish’s gross margin index, last year stands above the line.', 'In Beneish’s gross margin index, this year stands above the line.', 'So a figure above 1 shows a worse margin, which puts managers under pressure.'),
  fact('In Beneish’s model, a profit far above operating cash raises the score.', 'In Beneish’s model, a profit far above operating cash lowers the score.', 'Accruals have the largest weight, and it is positive.'),
  fact('Beneish’s model uses the accounts of two years.', 'Beneish’s model needs the accounts of one year only.', 'Most of its figures compare this year with last year.'),
  fact('In Beneish’s model, a depreciation index above 1 shows a slower write-off.', 'In Beneish’s model, a depreciation index above 1 shows a faster write-off.', 'Last year’s rate stands above the line. A lower charge raises the profit.'),
  fact('In Beneish’s model, sales growth is a sign of pressure and not of guilt.', 'In Beneish’s model, sales growth is by itself a proof of false accounts.', 'Fast growth creates targets that are hard to keep up.'),
];

const F_FACTS: Fact[] = [
  fact('The F-score runs from 0 to 9.', 'The F-score runs from 1 to 10.', 'There are nine signs, and each earns 1 or 0.'),
  fact('In the F-score, an issue of new equity shares costs a point.', 'In the F-score, an issue of new equity shares earns a point.', 'It can mean that the firm does not bring in enough cash by itself.'),
  fact('In the F-score, a small rise in the current ratio earns as much as a large one.', 'In the F-score, a large rise in the current ratio earns more than a small one.', 'Each sign is a yes or a no.'),
  fact('In the F-score, a fall in the long-term debt ratio earns a point.', 'In the F-score, a rise in the long-term debt ratio earns a point.', 'Less long-term debt means less risk.'),
  fact('In the F-score, four of the nine signs are about profitability.', 'In the F-score, all nine signs are about profitability.', 'Three are about funding and liquidity, and two about efficiency.'),
  fact('In the F-score, operating cash above net profit earns a point.', 'In the F-score, net profit above operating cash earns a point.', 'Profit that has come in as cash is of better quality.'),
  fact('In the F-score, a net loss can go with a point for positive operating cash.', 'In the F-score, a firm with a net loss earns no points at all.', 'The signs are tested one by one.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'The Z-score of a listed steel maker fell from 3.2 to 2.1 within a year. All its accounting ratios are the same as before. What must have happened?',
    correct: 'The market value of its shares has fallen sharply in the year',
    wrong: [
      w('Its retained earnings were paid out to the owners as dividends', 'Named a figure of the accounts.', 'That would change an accounting ratio, and none has changed.', true),
      w('Its sales have fallen sharply while its total assets stayed the same', 'Named a figure of the accounts.', 'That would lower the sales ratio.'),
      w('Its working capital was used up to buy new plant and machinery', 'Named a figure of the accounts.', 'That would lower the working capital ratio.'),
    ],
    why: 'Only one of the five ratios looks at the market. The market may know something that the accounts do not show yet, or it may be in a panic.',
  },
  {
    stem: 'A young software company has grown by 80%. Its M-score is −1.60. The auditor finds that its largest customer pays every bill after 90 days, as agreed. What is the best conclusion?',
    correct: 'The score called for a closer look, and it found a fair reason',
    wrong: [
      w('The score has proved that the profit of the company is false', 'Took a warning for a proof.', 'The score is about likelihood. Fast growth and longer credit raise it.', true),
      w('The score shows no warning, as every figure below nil is safe', 'Used nil as the cut-off.', 'The cut-off is −1.78, and −1.60 lies above it.'),
      w('The score is useless, as it has pointed at a company that is honest', 'Threw the tool away.', 'A test that sometimes warns for nothing is still useful.'),
    ],
    why: 'High growth and more debtors both raise the score. The evidence decides, not the score.',
  },
  {
    stem: 'A trader uses Altman’s original model for a grain business. Sales are 6 times the total assets, and the score is 7.4. The trader says that no firm could be safer. What is wrong?',
    correct: 'The model is for manufacturers, and the sales ratio swamps it',
    wrong: [
      w('Nothing is wrong, as any score above 2.99 is in the safe zone', 'Did not ask whether the model fits.', 'The limits hold only for the firms for which the model was built.', true),
      w('The score is too low, as a trader should reach a score of 10', 'Made up a limit.', 'There is no such limit. The version is the wrong one.'),
      w('The sales ratio should be left out, and the old limits kept', 'Mixed two versions.', 'The version without the sales ratio has weights and limits of its own.'),
    ],
    why: 'Of the 7.4, the sales ratio alone gives 6. The version without it has to be used here.',
  },
  {
    stem: 'Company A has an F-score of 8 and company B one of 5. B earns 22% on its assets and has done so for years. A went from a return of 1% to one of 3%. What does the comparison show?',
    correct: 'A improved in more ways, but B is still the more profitable one',
    wrong: [
      w('A is the more profitable one, as it has three points more than B', 'Took points for the size of the profit.', 'Most points are given for improvement, not for level.', true),
      w('B is close to failure, as its score lies in the middle of the scale', 'Used the F-score as a test of failure.', 'It was not made for that. The return of B is high and steady.'),
      w('The scores are wrong, as the better company must score higher', 'Did not see what the score measures.', 'A steady company earns few points for improvement.'),
    ],
    why: 'A company that is already very good can hardly improve on every sign each year.',
  },
  {
    stem: 'A company has a Z-score of 3.4 and an M-score of −1.2. A lender reads the first and is content. What should be said?',
    correct: 'If the profit was dressed up, the Z-score rests on false figures',
    wrong: [
      w('The two scores contradict each other, so one was worked out wrongly', 'Took them for answers to one question.', 'One is about failure and the other about managed profit.', true),
      w('The Z-score counts for more, as it is the older of the two scores', 'Ranked the scores by age.', 'Age is no test. The M-score casts doubt on the figures behind the Z-score.'),
      w('The M-score is below nil, so the lender has no reason to worry', 'Used nil as the cut-off.', 'The cut-off is −1.78, and −1.2 lies above it.'),
    ],
    why: 'Every score is only as good as the accounts below it. Look into the warning first.',
  },
  {
    stem: 'A maker of toys has a Z-score of 1.6, in the distress zone. It has just signed an order that will double its sales, and its owners have promised new capital. What is the fairest reading?',
    correct: 'It is a serious warning, but it sees only past accounts',
    wrong: [
      w('The company will be bankrupt within two years, whatever it does', 'Took a likelihood for a certainty.', 'Many firms in this zone recover, above all if they act.', true),
      w('The score can be ignored, as a large order has now been signed', 'Dropped the warning too soon.', 'A large order needs working capital, which may be what is missing.'),
      w('The score must be raised by the value of the new order at once', 'Changed the model.', 'The model has five ratios from the accounts and no place for orders.'),
    ],
    why: 'A score starts the questions. Is the new capital certain? Can the company finance the order?',
  },
  {
    stem: 'A company earned its F-score point for “no new equity shares”. In the same year it took a large long-term loan to build a second plant. What should an analyst note?',
    correct: 'It will lose the point for debt, but the plant may be a good step',
    wrong: [
      w('It earns both points, as a loan is not an issue of equity shares', 'Forgot the sign on long-term debt.', 'If long-term debt rises faster than total assets, that point is lost.', true),
      w('It loses both points, as any new money from outside is a bad sign', 'Merged two signs into one.', 'They are tested one by one. No equity shares were issued.'),
      w('It is in distress, as firms borrow only when they have losses', 'Judged without evidence.', 'Firms also borrow to grow. The score cannot tell the two cases apart.'),
    ],
    why: 'The score gives the same mark to a loan that covers losses and to one that builds a plant.',
  },
  {
    stem: 'Two analysts give the same company Z-scores of 2.4 and 3.1. Both sums are right. One used the original model, and the other the version for unlisted manufacturers. How should the scores be compared?',
    correct: 'Each only with the limits of its own version, not with the other',
    wrong: [
      w('The average of 2.75 should be used, as it is fair to both analysts', 'Averaged figures on two scales.', 'The weights and the limits of the two versions differ.', true),
      w('The higher one should be used, as it holds more of the good news', 'Chose the pleasant figure.', 'The version is chosen by the kind of firm, not by the result.'),
      w('The lower one should be used, as caution is always the better rule', 'Chose by caution and not by fit.', 'The version that fits the company is the right one.'),
    ],
    why: 'First settle whether the shares are listed. That decides the version, and the version decides the limits.',
  },
  {
    stem: 'For three years a company’s M-score was near −2.6. This year it is −1.9, still below the cut-off. Accruals have gone from 1% to 7% of total assets. What is the best next step?',
    correct: 'Ask why profit has moved away from cash, limit or no limit',
    wrong: [
      w('Do nothing, as the score is still on the safe side of the cut-off', 'Looked at the limit and not at the movement.', 'The change is large, and its cause is known: accruals.', true),
      w('Report the company, as its score has moved closer to the cut-off', 'Took a movement for a proof.', 'There may be a sound reason. Ask first.'),
      w('Praise the company, as a score that rises shows growing strength', 'Read the direction the wrong way round.', 'In this score a rise is a worse sign.'),
    ],
    why: 'A cut-off is a line drawn for convenience. A large movement deserves a question on either side of it.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    model,
    version,
    group,
    indices,
    factTemplate({ id: 'F12.true-altman', conceptId: 'c4', difficulty: 'medium', about: 'Altman’s Z-score', facts: ALTMAN_FACTS, hints: ['Think of the direction of the score, its ratios, and the firms for which it was made.'] }),
    factTemplate({ id: 'F12.true-beneish', conceptId: 'c6', difficulty: 'medium', about: 'Beneish’s M-score', facts: BENEISH_FACTS, hints: ['The cut-off is −1.78. On which side lies the warning?'] }),
    factTemplate({ id: 'F12.true-piotroski', conceptId: 'c7', difficulty: 'easy', about: 'Piotroski’s F-score', facts: F_FACTS, hints: ['Each of the nine signs is a yes or a no.'] }),
    statementsTemplate({ id: 'F12.three-statements-scores', conceptId: 'c8', difficulty: 'complex', about: 'the three scores', facts: [...ALTMAN_FACTS, ...BENEISH_FACTS, ...F_FACTS], hints: ['Take each statement by itself.'] }),
    sceneTemplate({ id: 'F12.how-far-a-score-goes', conceptId: 'c8', difficulty: 'complex', scenes: SCENES, hints: ['Does the model fit the firm? What does it measure, and what can it not see?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F12.tf-scores', conceptId: 'c1', difficulty: 'easy', facts: [...ALTMAN_FACTS.slice(0, 4), ...BENEISH_FACTS.slice(0, 3), ...F_FACTS.slice(0, 4)], hints: ['Which way does this score point?'] }),
];
