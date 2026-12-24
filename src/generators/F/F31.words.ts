/** F31 word templates: terms, the law on dividends, kinds of policy, the theories, bonus issues and splits, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const TERMS: [string, string][] = [
  ['Payout ratio', 'Dividend ÷ earnings'],
  ['Dividend yield', 'Dividend per share ÷ market price'],
  ['Interim dividend', 'A dividend that the board declares between two yearly meetings'],
  ['Record date', 'The day on which the company looks up who its holders are'],
  ['Ex-dividend date', 'The first day on which a buyer does not get the dividend'],
  ['Scrip dividend', 'A written promise to pay the dividend later'],
  ['Property dividend', 'A dividend paid in assets other than money'],
  ['Liquidating dividend', 'A return of the capital that shareholders put in'],
];

/** The Companies Act, 2013, sections 63, 123, 124 and 127, as in force in December 2026. */
const LAW_FACTS: Fact[] = [
  fact('A dividend may come from the profit of the year, after depreciation, or from undistributed profits of earlier years.', 'A dividend may come from the profit of the year only, and never from profits of earlier years.', 'Both sources are open, as long as depreciation has been provided for.'),
  fact('Losses and depreciation of earlier years must be set off before a dividend is declared.', 'Losses of earlier years do not matter if there is a profit this year.', 'A dividend out of a profit that only fills an old hole would be paid out of capital.'),
  fact('A gain from a revaluation of land cannot be used for a dividend.', 'A gain from a revaluation of land can be used for a dividend.', 'Unrealised and notional gains are left out of the profit from which a dividend may come.'),
  fact('If a dividend is paid out of reserves, only free reserves may be used.', 'If a dividend is paid out of reserves, securities premium may be used first.', 'Securities premium is not a free reserve. The law allows it for other uses, such as bonus shares.'),
  fact('The money for a dividend must go into a separate bank account within five days of the declaration.', 'The money for a dividend must go into a separate bank account within thirty days of the declaration.', 'The separate account keeps the money safe for the shareholders. An interim dividend is treated alike.'),
  fact('A declared dividend must reach the shareholders within thirty days.', 'A declared dividend must reach the shareholders within six months.', 'Later than that, the company owes interest, and directors who knew of the delay may be punished.'),
  fact('A dividend unclaimed for seven years after its transfer to the unpaid dividend account goes to the Investor Education and Protection Fund.', 'A dividend unclaimed for seven years after its transfer to the unpaid dividend account goes back into the profits of the company.', 'The company may not take it back. The owner can still claim it from the Fund.'),
  fact('A company may not issue bonus shares in place of a dividend.', 'A company may issue bonus shares in place of a dividend that it has declared.', 'A dividend is payable in cash. A bonus issue is a separate step that capitalises reserves.'),
  fact('An interim dividend is declared by the board of directors.', 'An interim dividend is declared by the shareholders in their yearly meeting.', 'The final dividend is proposed by the board and declared in the yearly meeting.'),
];

const THEORY_FACTS: Fact[] = [
  fact('By Walter’s model, a company that earns more than its cost of equity should keep all its profit.', 'By Walter’s model, a company that earns more than its cost of equity should pay out all its profit.', 'The company can do more with a rupee than its shareholders can.'),
  fact('By Walter’s model, the payout does not matter if return and cost of equity are the same.', 'By Walter’s model, a payout of one half is best if return and cost of equity are the same.', 'A kept rupee is then worth just as much as a rupee paid out.'),
  fact('Gordon’s model holds only if the cost of equity is above the rate of growth.', 'Gordon’s model holds only if the rate of growth is above the cost of equity.', 'Otherwise the formula gives a price below zero or none at all.'),
  fact('In Gordon’s model, growth = part of profit kept × return on investment.', 'In Gordon’s model, growth = part of profit paid out × return on investment.', 'Only money that stays in the company can make it grow.'),
  fact('The “bird in the hand” argument says that investors rate a dividend now above a gain that may come later.', 'The “bird in the hand” argument says that investors rate a gain that may come later above a dividend now.', 'A distant gain is less sure, so shareholders ask for a higher return if the company pays little.'),
  fact('Walter and Gordon both take it that the company has no outside finance.', 'Walter and Gordon both take it that the company borrows for its new projects.', 'In these models each rupee of dividend means a rupee less for investment.'),
  fact('Walter and Gordon both take the return on kept profit as the same, however much is kept.', 'Walter and Gordon both take it that the return on kept profit falls as more is kept.', 'In real life the best projects are used up first, so the next rupee may earn less.'),
  fact('Modigliani and Miller hold that value depends on what the company earns, and not on what it pays out.', 'Modigliani and Miller hold that value depends on what the company pays out, and not on what it earns.', 'A dividend is made good by new shares, and the investments are carried out in any case.'),
  fact('Taxes and issue costs weaken the result of Modigliani and Miller on dividends.', 'Taxes and issue costs do not affect the result of Modigliani and Miller on dividends.', 'With such costs it is no longer the same whether money is kept, or paid out and raised again.'),
];

type Policy = 'steady' | 'ratio' | 'left' | 'extra';
const whichPolicy = classifyTemplate<Policy>({
  id: 'F31.which-dividend-policy',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    steady: { label: 'Stable dividend per share', means: 'This policy keeps the amount per share level from year to year.' },
    ratio: { label: 'Constant payout ratio', means: 'This policy pays the same part of the profit each year, so the dividend swings with profit.' },
    left: { label: 'Residual dividend', means: 'This policy pays what is left once all good projects have been paid for.' },
    extra: { label: 'Low regular dividend plus extra', means: 'This policy pays a small sure amount, and something on top in good years.' },
  },
  ask: 'Which dividend policy is this?',
  hints: ['What is fixed in advance: an amount, a part of the profit, or the list of projects?'],
  items: [
    item('A company has paid ₹ 6 a share for eight years, in good years and in weak ones.', 'steady', 'ratio', 'The amount is the same although profits were not.'),
    item('A board raises the dividend only when it is sure that the higher amount can be kept up.', 'steady', 'extra', 'It guards the level of the dividend, and avoids a later cut.'),
    item('Pensioners hold many of the shares and count on the same cheque each year. The board sees to it that they get it.', 'steady', 'left', 'An even income is what this policy offers.'),
    item('A company pays out 40% of its profit each year, whatever the profit is.', 'ratio', 'steady', 'The part is fixed, and the amount is not.'),
    item('Profit per share fell from ₹ 20 to ₹ 10, and the dividend fell from ₹ 5 to ₹ 2.50, as laid down by the board.', 'ratio', 'left', 'Both dividends are a quarter of the profit.'),
    item('Shareholders of a company with uneven profits see their dividend rise and fall in step with them.', 'ratio', 'steady', 'The dividend mirrors the profit.'),
    item('A board first lists the projects worth doing, sets aside profit for them, and pays out the rest.', 'left', 'ratio', 'Investment comes first, and the dividend last.'),
    item('In a year full of good projects a company paid nothing. In the next year it had none and paid out nearly all its profit.', 'left', 'extra', 'The dividend follows the need for funds.'),
    item('A company avoids new shares because of their cost. So dividends wait until all investment is paid for.', 'left', 'steady', 'Saving issue costs is the main reason for this policy.'),
    item('A company pays ₹ 2 a share each year, and a special dividend whenever profit is unusually high.', 'extra', 'steady', 'The special part carries no promise for later years.'),
    item('A maker of coolers has very uneven profits. It promises little, and shares out more after a hot summer.', 'extra', 'ratio', 'The small promise can be kept even in a poor year.'),
    item('A board calls a part of its dividend “one-time”, so that nobody counts on it next year.', 'extra', 'left', 'Naming the extra part apart keeps the regular one believable.'),
  ],
});

const BONUS_FACTS: Fact[] = [
  fact('A bonus issue moves reserves into share capital.', 'A bonus issue moves share capital into reserves.', 'Total funds of the shareholders stay the same.'),
  fact('A share split leaves share capital as it was.', 'A share split adds to share capital.', 'There are more shares, each with a smaller face value.'),
  fact('After a bonus issue each shareholder holds the same part of the company as before.', 'After a bonus issue each shareholder holds a greater part of the company than before.', 'Everybody gets new shares in proportion to those held.'),
  fact('No cash leaves the company in a bonus issue.', 'Cash leaves the company in a bonus issue, just as with a dividend.', 'Reserves are booked over to capital, and nothing is paid out.'),
  fact('Earnings per share fall after a split if profit stays the same.', 'Earnings per share stay the same after a split if profit stays the same.', 'The same profit is divided by more shares.'),
  fact('Face value stays the same in a bonus issue and changes in a split.', 'Face value changes in a bonus issue and stays the same in a split.', 'A bonus adds shares of the same kind. A split cuts each share into smaller ones.'),
  fact('A bonus issue by itself does not make shareholders richer.', 'A bonus issue by itself makes shareholders richer by the price of the new shares.', 'The price of each share goes down as the number goes up.'),
  fact('A reverse split raises the price of each share.', 'A reverse split lowers the price of each share.', 'Several shares are joined into one, so each stands for more of the company.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const ADVICE: Scene[] = [
  {
    stem: 'A company earns 9% on new projects, while its shareholders can get 13% elsewhere at the same risk. The board wants to keep all profit “to grow”. What does Walter’s model say?',
    correct: 'Pay out, as shareholders can earn more elsewhere',
    wrong: [w('Keep it, as growth always adds to the share price', 'Took growth for value.', 'Growth at 9% destroys value when 13% is asked.', true), w('Keep half of it, as a balance serves everyone best', 'Chose a middle way.', 'In this model the best payout is full if the return is below the cost.'), w('It makes no difference, as only earnings matter', 'Used the view of Modigliani and Miller.', 'Walter’s model finds that the payout does matter here.')],
    why: 'Each kept rupee counts for only 9 ÷ 13 of a rupee. So a higher payout raises the price of the share.',
  },
  {
    stem: 'A company cuts its dividend to pay for a very good project. The share price falls at once, though the project is sound. What explains this best?',
    correct: 'Investors read the cut as a sign of weak profits',
    wrong: [w('Investors know that good projects lower the value', 'Turned the effect of the project round.', 'A good project adds value once investors know of it.', true), w('Investors must sell their shares after any such cut', 'Made up a rule.', 'Nobody is forced to sell.'), w('Investors lose the dividends of all earlier years', 'Mixed up past and future.', 'Dividends already paid stay with the shareholders.')],
    why: 'Boards seldom cut a dividend without need, so a cut looks like bad news. The board should explain the project before it cuts, or raise the money elsewhere.',
  },
  {
    stem: 'Profit doubles in one year because of a single large order. By Lintner’s findings, what will the board most likely do with the dividend?',
    correct: 'Raise it a little, as the profit may not last',
    wrong: [w('Double it, to keep the payout ratio the same', 'Took the payout ratio as fixed each year.', 'The ratio is a target for the long run, and dividends move slowly towards it.', true), w('Leave it for good, as dividends never change', 'Took slow for never.', 'Dividends do follow lasting changes in profit.'), w('Cut it, as the company now has more to invest', 'Turned the direction round.', 'The dividend moves towards the target, which has gone up.')],
    why: 'Managers dislike an increase that they may have to take back. So dividends are smoother than profits.',
  },
  {
    stem: 'Two companies differ only in their payout. By Modigliani and Miller, both have the same value. In real life, new shares cost 6% of the money raised. What follows?',
    correct: 'Keeping profit is cheaper than paying and issuing',
    wrong: [w('Paying out is cheaper, as new money comes in', 'Forgot what the new money costs.', 'A part of each rupee raised is lost in issue costs.', true), w('Nothing changes, as the costs fall on new holders', 'Kept to the model in spite of the costs.', 'The model assumes that there are no issue costs.'), w('Neither can be done, as the values must be equal', 'Took the result of a model for a rule.', 'Companies are free to do either.')],
    why: 'If a dividend is paid and the same money is raised again, the company ends up with less. That is one reason for the residual policy.',
  },
  {
    stem: 'A company has a large profit in its books, but almost all of it is tied up in stock and debtors. A shareholder demands a high dividend. What is the first question for the board?',
    correct: 'Is there cash to pay it when it falls due?',
    wrong: [w('Is the profit greater than the dividend?', 'Looked at profit alone.', 'Profit is plainly there. A dividend is paid in cash.', true), w('Is the share price above its face value?', 'Asked something that does not matter here.', 'The price has no bearing on the power to pay.'), w('Is the bonus issue ready to replace it?', 'Mixed up a bonus issue and a dividend.', 'By law bonus shares may not take the place of a dividend.')],
    why: 'Profit gives the right to declare a dividend, and cash the power to pay it. Once declared, it must be paid within a short time that the law sets.',
  },
  {
    stem: 'A share sells at ₹ 9,000, and small investors find it hard to buy. The company needs its cash for new projects, and wants its reserves to stay as they are. What suits it best?',
    correct: 'A share split',
    wrong: [w('A bonus issue', 'Chose a step that uses reserves.', 'A bonus issue lowers the price too, but it moves reserves into capital.', true), w('A cash dividend', 'Chose a step that costs cash.', 'The company needs its cash, and the price would hardly move.'), w('A reverse split', 'Turned the effect round.', 'It would make the price even higher.')],
    why: 'A split lowers the price of each share, uses no cash and leaves share capital and reserves unchanged.',
  },
  {
    stem: 'A loan agreement says that no dividend may be paid while current ratio is below 1.3. It is now 1.1, and profit is high. What should the board do?',
    correct: 'Pay none until the ratio is met or the lender agrees',
    wrong: [w('Pay as usual, as the law allows it out of profit', 'Looked at the law alone.', 'The company has bound itself by contract as well.', true), w('Pay an interim dividend, as it needs no meeting', 'Looked for a way round.', 'An interim dividend is a dividend like any other.'), w('Pay in full first, and tell the lender afterwards', 'Broke the agreement.', 'The lender could then ask for the whole loan at once.')],
    why: 'Limits on dividends come from the law and from contracts. A breach could make the loan fall due.',
  },
  {
    stem: 'A young company has more good projects than money, all of them earning well above its cost of equity. New shares would be costly. Which dividend policy fits?',
    correct: 'Little or none, with a clear word to investors',
    wrong: [w('A high and stable one, to please the market', 'Copied the policy of a mature company.', 'Each rupee paid out would have to be raised again at a cost.', true), w('A constant share of one half of the profit', 'Chose a fixed ratio without a reason.', 'It would starve projects that add value.'), w('A high one now, paid for by short-term loans', 'Paid a dividend with borrowed money.', 'The loans fall due soon, while the projects wait.')],
    why: 'Kept profit is worth most where returns are high. Investors who know the plan will look for growth and not for income.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    matchTemplate({ id: 'F31.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort them first: ratios, dates, and forms of dividend.'] }),
    factTemplate({ id: 'F31.true-statements-on-the-law', conceptId: 'c2', difficulty: 'easy', about: 'dividends and the Companies Act, 2013 (position in December 2026)', facts: LAW_FACTS, hints: ['The law protects lenders: capital must not leak out in the form of dividends.'] }),
    whichPolicy,
    statementsTemplate({ id: 'F31.three-statements-on-the-theories', conceptId: 'c4', difficulty: 'medium', about: 'the theories of dividend', facts: THEORY_FACTS, hints: ['Compare what the company earns on kept profit with what shareholders ask.'] }),
    sceneTemplate({ id: 'F31.what-should-the-board-do', conceptId: 'c6', difficulty: 'complex', scenes: ADVICE, hints: ['Think of the projects, the cash, the law and what investors read into the step.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F31.tf-bonus-and-split', conceptId: 'c7', difficulty: 'medium', facts: BONUS_FACTS, hints: ['Picture the same cake cut into more pieces.'] }),
];
