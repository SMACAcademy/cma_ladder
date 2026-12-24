/** F29 word templates: which view says what, the assumptions, the tax case, trade-off, pecking order and signals. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const BASIC_FACTS: Fact[] = [
  fact('The value of a company is the market value of its equity plus that of its debt.', 'The value of a company is the market value of its equity less that of its debt.', 'Shareholders and lenders both have a claim on the business.'),
  fact('Overall cost of capital = yearly operating profit ÷ value of the company, when profit is level and there is no tax.', 'Overall cost of capital = yearly operating profit ÷ value of the equity, when profit is level and there is no tax.', 'Operating profit pays lenders and shareholders together, so it is set against the value of both.'),
  fact('With the same yearly profit, the mix with the lowest overall cost gives the highest value.', 'With the same yearly profit, the mix with the highest overall cost gives the highest value.', 'The same profit is worth more when it is discounted at a lower rate.'),
  fact('The net income approach says that more debt always raises the value of a company.', 'The net income approach says that debt has no effect on the value of a company.', 'It takes both costs as fixed, so more of the cheaper source brings the overall cost down.'),
  fact('The net operating income approach takes the overall cost of capital as fixed.', 'The net operating income approach takes the cost of equity as fixed.', 'In this view the cost of equity rises with debt by just enough to keep the overall cost level.'),
  fact('The traditional view holds that there is a best mix of debt and equity.', 'The traditional view holds that every mix of debt and equity is as good as any other.', 'A moderate amount of debt lowers the overall cost, and too much of it raises the cost again.'),
  fact('Business risk is set by what the company does, and not by how it is financed.', 'Business risk is set by how the company is financed, and not by what it does.', 'The added risk that comes from debt is called financial risk.'),
  fact('The theories compare mixes of funds while the assets and the operating profit stay the same.', 'The theories compare mixes of funds while the assets grow with each new loan.', 'Debt is taken to buy back shares, or shares are sold to repay debt, so that only the mix changes.'),
];

const MM_FACTS: Fact[] = [
  fact('Without tax, Modigliani and Miller hold that the value of a company does not depend on its mix of funds.', 'Without tax, Modigliani and Miller hold that the value of a company is highest when it is all debt.', 'Value comes from what the assets earn. The mix only divides it among the holders.'),
  fact('Without tax, the cost of equity rises in step with debt ÷ equity.', 'Without tax, the cost of equity stays the same at any level of debt.', 'Shareholders ask for a premium, because debt makes their income less sure.'),
  fact('Arbitrage brings two like companies with different values back to the same value.', 'Arbitrage drives the values of two like companies further apart.', 'Investors sell the dearer shares and buy the cheaper ones, and the prices move towards each other.'),
  fact('Personal borrowing can take the place of company borrowing only if both pay the same rate.', 'Personal borrowing can take the place of company borrowing whatever rate each of them pays.', 'If a person must pay more than the company, the same income costs more and the proof breaks down.'),
  fact('Modigliani and Miller assume that dealing in shares costs nothing.', 'Modigliani and Miller allow for brokerage in dealing in shares.', 'With such costs, a small gap between two values may last, since closing it would not pay.'),
  fact('With tax on companies, Modigliani and Miller hold that debt adds to value.', 'With tax on companies, Modigliani and Miller hold that debt takes away from value.', 'Interest is allowed for tax and dividends are not, so less of the profit goes in tax.'),
  fact('With tax and permanent debt, the value added by debt is the tax rate × the debt.', 'With tax and permanent debt, the value added by debt is the tax rate × the interest of one year.', 'The tax is saved every year for ever, and the present value of all these savings is counted.'),
  fact('Without tax, Modigliani and Miller reach the same result as the net operating income approach.', 'Without tax, Modigliani and Miller reach the same result as the net income approach.', 'Both find a level overall cost. Modigliani and Miller add the proof by arbitrage.'),
];

const REAL_FACTS: Fact[] = [
  fact('In the trade-off theory, a company stops adding debt when the added cost of distress equals the added saving of tax.', 'In the trade-off theory, a company goes on adding debt until it has no more tax to save.', 'Beyond that point, each further loan costs more than it saves.'),
  fact('The pecking order starts with kept profit.', 'The pecking order starts with new shares.', 'Kept profit needs no issue costs, and nothing has to be explained to outsiders.'),
  fact('In the pecking order there is no target for the share of debt.', 'In the pecking order the target for the share of debt comes first.', 'The mix is simply the result of what was needed over the years and what profit was at hand.'),
  fact('The pecking order explains why many very profitable companies have little debt.', 'The pecking order explains why very profitable companies have the most debt.', 'They can pay for their projects out of profit, and so have no need to borrow.'),
  fact('By the signalling view, an issue of new shares is often read as bad news.', 'By the signalling view, an issue of new shares is always read as good news.', 'Managers know more than investors, and would rather sell shares when the price is high.'),
  fact('By the signalling view, a company that takes on debt shows trust in its future cash flows.', 'By the signalling view, a company that takes on debt admits that its cash flows are weak.', 'Interest must be paid in good and bad years, so a weak company would find the signal costly to copy.'),
  fact('A company with safe, solid assets can carry more debt than one whose value lies in ideas and people.', 'A company whose value lies in ideas and people can carry more debt than one with safe, solid assets.', 'Solid assets keep most of their value if things go wrong, so the cost of distress is lower.'),
  fact('A company with uneven sales should keep its fixed charges low.', 'A company with uneven sales should take on high fixed charges.', 'Interest is due in weak years too, and a sound mix leaves room to pay it.'),
  fact('A sound mix of funds leaves some room to borrow later.', 'A sound mix of funds uses up all power to borrow at once.', 'A good project or a bad year may come without warning. This is called flexibility.'),
  fact('Owners who do not want to share control will lean towards debt.', 'Owners who do not want to share control will lean towards new equity shares.', 'Lenders have no votes, while each new shareholder brings some.'),
  fact('A company with no taxable profit gains little from interest being allowed for tax.', 'A company with no taxable profit gains the most from interest being allowed for tax.', 'There is no tax to save, at least until it earns a profit.'),
];

type View = 'ni' | 'noi' | 'trad' | 'mmTax';
const whichView = classifyTemplate<View>({
  id: 'F29.which-view-is-this',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    ni: { label: 'Net income approach', means: 'This view keeps both the cost of debt and the cost of equity fixed at any mix.' },
    noi: { label: 'Net operating income approach', means: 'This view keeps the overall cost of capital fixed at any mix.' },
    trad: { label: 'Traditional view', means: 'This view sees an overall cost that first falls and later rises as debt grows.' },
    mmTax: { label: 'Modigliani and Miller with tax', means: 'This view adds the present value of the tax saved on interest to the all-equity value.' },
  },
  ask: 'Which view is this?',
  hints: ['Which cost is held fixed, and what happens to the overall cost as debt grows?'],
  items: [
    item('Lenders and shareholders ask for the same rates, however much debt there is. So the overall cost falls with each loan.', 'ni', 'mmTax', 'Fixed costs of both sources mean that the cheaper one always pulls the average down.'),
    item('The value of the equity is found first, by dividing what is left after interest by a fixed rate. The debt is then added.', 'ni', 'noi', 'The value is built up from net income.'),
    item('Even without any tax, the best mix would be almost all debt.', 'ni', 'mmTax', 'Without tax, only this view finds that debt adds value without limit.'),
    item('The company as a whole is valued first. The equity is what is left when the debt is taken off.', 'noi', 'ni', 'The value rests on operating profit and one overall rate.'),
    item('Cheap debt brings no gain, because shareholders raise their rate by just enough to use it up.', 'noi', 'trad', 'The two effects cancel out at every mix, so the overall cost is level.'),
    item('Every mix is as good as any other, as the market puts a value on operating profit alone.', 'noi', 'ni', 'The overall rate depends on business risk only.'),
    item('Some debt lowers the overall cost. Beyond a reasonable level, both lenders and shareholders take fright, and the cost goes up.', 'trad', 'noi', 'The overall cost has the shape of a saucer.'),
    item('There is a range of mixes at which the overall cost is lowest, and a board should look for it.', 'trad', 'ni', 'A best range in the middle is the mark of this view.'),
    item('Shareholders hardly react to the first loans, but they ask for much more once debt is heavy.', 'trad', 'noi', 'The cost of equity rises slowly at first and fast later on.'),
    item('Debt adds value for one reason only: interest is taken off before tax is worked out.', 'mmTax', 'ni', 'Apart from tax, the mix would make no difference in this view.'),
    item('The value is what an all-equity company would be worth, plus tax rate × permanent debt.', 'mmTax', 'noi', 'The second part is the present value of the tax saved for ever.'),
    item('Shareholders ask for more as debt grows, yet the overall cost falls, because the tax office bears a part of the interest.', 'mmTax', 'ni', 'The fall in the overall cost comes from tax alone.'),
  ],
});

const TERMS: [string, string][] = [
  ['Net income', 'Operating profit less interest'],
  ['Overall cost of capital', 'Operating profit ÷ value of debt and equity'],
  ['Arbitrage', 'Selling what is dear and buying its like where it is cheap'],
  ['Home-made leverage', 'Personal borrowing in place of borrowing by the company'],
  ['Tax shield', 'Tax saved because interest is allowed as an expense'],
  ['Costs of financial distress', 'What a company loses when it can hardly pay its debts'],
  ['Pecking order', 'Kept profit first, then debt, and new shares last'],
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const ADVICE: Scene[] = [
  {
    stem: 'Two companies have the same trade and the same operating profit. The one with debt is worth more. A trainee quotes Modigliani and Miller, without tax, and says the gap will last, as debt is cheap. What do they hold?',
    correct: 'The gap will close, as investors switch shares',
    wrong: [w('The gap will last, as debt is always cheaper', 'Gave the net income view.', 'Modigliani and Miller hold that cheap debt is offset by dearer equity.', true), w('The gap will grow, as more investors join in', 'Turned the effect of switching round.', 'Selling pulls the dearer share down, and buying lifts the cheaper one.'), w('The gap will close, as the debt is repaid', 'Named the wrong cause.', 'No debt has to be repaid. The prices of the shares move.')],
    why: 'Investors sell the dearer shares, borrow in person, and buy the cheaper ones. They get the same income for less money, until the two values meet.',
  },
  {
    stem: 'A maker of software has few machines, high profits that swing widely, and staff who could leave at any time. What does the trade-off theory suggest about its debt?',
    correct: 'Little debt, as distress would cost it dearly',
    wrong: [w('Much debt, as its high profits would save tax', 'Looked at one side of the trade-off.', 'Tax would be saved in good years, but trouble in a bad year could destroy the business.', true), w('Any amount, as value does not depend on debt', 'Gave the view of a world without tax and distress.', 'The trade-off theory brings both of these in.'), w('No debt at all, as interest saves it no tax', 'Denied the tax saving.', 'The company has profits, so interest does save tax. The saving is only outweighed.')],
    why: 'Its value lies in people and ideas, which vanish fast in a crisis. So the cost of distress outweighs the tax saved at a low level of debt.',
  },
  {
    stem: 'A listed company earns high profits, has almost no debt and pays for all its plants itself. Which theory explains this best?',
    correct: 'Pecking order, as kept profit is enough',
    wrong: [w('Trade-off, as high profits call for no debt', 'Turned the theory round.', 'By the trade-off, high profits would call for more debt, to save more tax.', true), w('Net income, as low debt gives the best value', 'Misread the theory.', 'The net income approach finds more value in more debt.'), w('Signalling, as low debt is the best message', 'Misread the signal.', 'By signalling, a strong company would show its strength by taking on debt.')],
    why: 'It uses kept profit first and has no need to go further down the list. Its low debt is a result, and not a target.',
  },
  {
    stem: 'A company announces a large issue of new shares, and its share price drops by 6% the same day, though nothing else is known. Which idea fits?',
    correct: 'Investors read the issue as a sign of a high price',
    wrong: [w('Investors expect that the overall cost must rise', 'Brought in a result that does not follow.', 'With less debt, risk to shareholders goes down.', true), w('Investors switch by arbitrage to a like company', 'Used the wrong theory.', 'Arbitrage needs two like companies with different values.'), w('Investors see more tax saved by the new shares', 'Mixed up shares and debt.', 'Dividends save no tax, and good news would raise the price.')],
    why: 'Managers know the company better than investors do. If they choose to sell shares, investors suspect that the price is too high.',
  },
  {
    stem: 'By Modigliani and Miller with tax, a company should be financed almost wholly by debt. Why do real companies stop far short of this?',
    correct: 'Heavy debt brings costs that the model leaves out',
    wrong: [w('Interest is allowed for tax only up to half of debt', 'Made up a rule.', 'No such general rule is part of the model or the reason.', true), w('Shareholders gain nothing from any tax that is saved', 'Denied the gain.', 'The tax saved belongs to the shareholders.'), w('Lenders are not paid for risk when the debt is heavy', 'Turned the behaviour of lenders round.', 'Lenders ask for more as debt grows, or refuse to lend.')],
    why: 'Lost customers, forced sales, legal costs and dearer loans all come with heavy debt. The model has only the gain from tax.',
  },
  {
    stem: 'An investor could earn more by arbitrage between two companies. But a bank asks the investor for 14%, while it lends to the companies at 9%. What follows?',
    correct: 'The switch may not pay, so the gap can last',
    wrong: [w('The gap closes just the same, as rates do not matter', 'Dropped an assumption of the proof.', 'The proof needs personal and company borrowing at the same rate.', true), w('The gap closes faster, as the bank earns more', 'Looked at the bank, and not at the investor.', 'It is the investor who has to gain from the switch.'), w('The gap must be a mistake, as prices are always right', 'Took the result for a fact of life.', 'The result holds only if arbitrage is open and cheap.')],
    why: 'Home-made leverage at 14% is not the same thing as company debt at 9%. The dearer loan may use up the gain.',
  },
  {
    stem: 'A company has losses brought forward and will pay no income tax for many years. An adviser urges a large loan, “as interest saves tax”. What is the best reply?',
    correct: 'There is no tax to save, but the risk is real',
    wrong: [w('The saving is just postponed, so borrow at once', 'Took a distant and uncertain saving for a present one.', 'It may come after many years, if at all, and is worth little today.', true), w('Interest is never allowed when there are losses', 'Mixed up two things.', 'It is allowed, but it only adds to the losses.'), w('The loan is right, as losses make equity too dear', 'Gave a reason that proves nothing.', 'Losses make lenders and shareholders alike more careful.')],
    why: 'The gain side of the trade-off is close to nil, while interest must be paid from the first year.',
  },
  {
    stem: 'By the traditional view, a company has a level of debt that gives the lowest overall cost. It now goes well beyond this level. What happens?',
    correct: 'Both costs rise, and the value of the company falls',
    wrong: [w('Both costs stay, and the value of the company rises', 'Gave the net income view.', 'There, both costs are fixed at any level of debt.', true), w('Only equity costs more, and the value is the same', 'Gave the net operating income view.', 'There, dearer equity just offsets cheap debt.'), w('Only debt costs more, and the value goes up', 'Forgot the shareholders, and turned the result round.', 'Shareholders bear the greater part of the added risk.')],
    why: 'Shareholders and lenders both ask for more. The overall cost goes up, and the same profit is worth less.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F29.true-statements-on-the-mix', conceptId: 'c1', difficulty: 'easy', about: 'the mix of funds and the value of a company', facts: BASIC_FACTS, hints: ['Think of the value of the whole company as a cake, cut between lenders and shareholders.'] }),
    whichView,
    matchTemplate({ id: 'F29.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Which of them are sums of money, and which are actions?'] }),
    statementsTemplate({ id: 'F29.three-statements-on-modigliani-and-miller', conceptId: 'c5', difficulty: 'medium', about: 'the theory of Modigliani and Miller', facts: MM_FACTS, hints: ['Ask of each statement whether it is the case with tax or without tax.'] }),
    sceneTemplate({ id: 'F29.theories-in-practice', conceptId: 'c8', difficulty: 'complex', scenes: ADVICE, hints: ['Recall what each theory takes as fixed, and what it leaves out.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F29.tf-debt-in-real-life', conceptId: 'c8', difficulty: 'medium', facts: REAL_FACTS, hints: ['Which theory speaks of a balance, which of an order, and which of a message?'] }),
];
