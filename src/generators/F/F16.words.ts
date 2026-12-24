/** F16 word templates: what cost of capital means, what moves it, which approach fits, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const COST_FACTS: Fact[] = [
  fact('The cost of capital is the least return that a company must earn on the money it uses.', 'The cost of capital is the highest return that a company can earn on the money it uses.', 'If it earns less, those who supplied the money get less than they could get elsewhere for the same risk.'),
  fact('Interest saves income tax, but a dividend does not.', 'Interest and dividends both save income tax.', 'Interest is an expense of the business. A dividend is a share of the profit left after tax.'),
  fact('Equity costs more than debt of the same company, as its holders bear more risk.', 'Equity costs less than debt of the same company, as no dividend has to be paid.', 'Lenders are paid first and at a fixed rate, so shareholders ask for more.'),
  fact('Issue costs raise the cost of new capital, as the company gets less than investors pay.', 'Issue costs lower the cost of new capital, as they are paid out of the money raised.', 'The same yearly payment is then set against a smaller sum.'),
  fact('For a decision made now, the cost that counts is what new money would cost now.', 'For a decision made now, the cost that counts is what the old money cost when it was raised.', 'Past rates are settled. The new project will be judged against what investors ask today.'),
  fact('The after-tax cost of debt falls when the rate of income tax rises, if the company has profits to tax.', 'The after-tax cost of debt rises when the rate of income tax rises, if the company has profits to tax.', 'Each rupee of interest then saves more tax.'),
  fact('An explicit cost comes from payments that the company makes to those who supplied the money.', 'An explicit cost comes from the return that shareholders give up when profit is kept.', 'What is given up is an implicit cost. Nobody is paid, but something is lost.'),
  fact('A company that has no tax to pay, now or later, bears the whole of its interest.', 'A company that has no tax to pay, now or later, bears only a part of its interest.', 'Interest saves tax only where there is a taxable profit for it to reduce.'),
  fact('The cost of capital holds a riskless rate, a premium for business risk and a premium for financial risk.', 'The cost of capital holds a riskless rate and nothing more, as risk is the concern of shareholders alone.', 'Those who supply money ask for more when operating profit is unsteady, and more again when the company has borrowed much.'),
  fact('The specific cost of a source is the cost of that source alone.', 'The specific cost of a source is the average cost of all sources.', 'The average of all sources is the overall, or weighted average, cost.'),
];

const SOURCE_FACTS: Fact[] = [
  fact('Retained earnings have a cost, though the company pays nobody for them.', 'Retained earnings are free, as the company pays nobody for them.', 'Shareholders could have invested the money elsewhere if it had been paid out.'),
  fact('Retained earnings cost a little less than new shares, as no issue costs are paid.', 'Retained earnings cost a little more than new shares, as they carry no fixed dividend.', 'Both must give shareholders the same return, but a new issue brings in less than its price.'),
  fact('Equity has a cost even if the company pays no dividend this year.', 'Equity has no cost in a year in which no dividend is paid.', 'Shareholders still expect a return. If they do not get it, the share price falls.'),
  fact('The dividend growth approach holds only if the cost of equity is above the rate of growth.', 'The dividend growth approach holds only if the rate of growth is above the cost of equity.', 'With growth as high as the cost, the sum of all future dividends would have no limit.'),
  fact('The asset pricing model counts only the risk that cannot be spread away.', 'The asset pricing model counts all the risk of a share, spread or not.', 'Holders of many shares are not troubled by events that hit one company alone.'),
  fact('A share with a beta of 1 is expected to give the return of the market.', 'A share with a beta of 1 is expected to give the risk-free rate.', 'It moves with the market, so it earns the whole market premium. A beta of nil gives the risk-free rate.'),
  fact('The realised yield approach takes the return that shareholders in fact earned in past years as the cost of equity.', 'The realised yield approach takes the return that directors plan for the coming years as the cost of equity.', 'It looks back at the dividends received and the change in the share price, and so it suits only a company whose risk and returns stay much the same.'),
  fact('The dividend and price approach assumes that dividends stay the same.', 'The dividend and price approach assumes that dividends grow at a steady rate.', 'It has no term for growth. The dividend growth approach adds one.'),
  fact('The gap between redemption value and net proceeds is a part of the cost of debt that is repaid.', 'The gap between redemption value and net proceeds is left out of the cost of debt that is repaid.', 'The company gives back more, or less, than it received.'),
  fact('For debentures that are already in the market, the present cost is worked on their market price.', 'For debentures that are already in the market, the present cost is worked on their issue price.', 'The market price shows what lenders ask for today.'),
];

type Move = 'up' | 'down' | 'none' | 'open';
const whatMoves = classifyTemplate<Move>({
  id: 'F16.what-moves-the-cost-of-new-debt',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    up: { label: 'It rises', means: 'The cost rises when lenders ask for more, when the company gets less, or when interest saves less tax.' },
    down: { label: 'It falls', means: 'The cost falls when lenders ask for less, when the company gets more, or when interest saves more tax.' },
    none: { label: 'It stays the same', means: 'This is right when the payments, the money received and the tax saved are all as before.' },
    open: { label: 'It may rise or fall', means: 'This is right when two changes pull in opposite directions and their sizes are not known.' },
  },
  ask: 'What happens to the after-tax cost of the company’s new debentures?',
  hints: ['Look for a change in the interest, in the money received, or in the tax saved.'],
  conventions: ['The company makes taxable profits unless the case says otherwise. Nothing else changes.'],
  items: [
    item('The rate of income tax on companies is cut from 30% to 25%.', 'up', 'down', 'Each rupee of interest saves less tax, so the company bears more of it.'),
    item('The rate of income tax on the company goes up.', 'down', 'up', 'Each rupee of interest saves more tax.'),
    item('Bankers raise their fee for handling the issue.', 'up', 'none', 'The company gets less for the same yearly interest.'),
    item('The debentures can be sold at a premium of 4% and not at par, with the same interest.', 'down', 'up', 'The company gets more for the same yearly interest.'),
    item('Interest rates on debt of this kind go up throughout the market.', 'up', 'none', 'Lenders to this company will ask for more too.'),
    item('A rating agency lifts the company’s debt to a better grade.', 'down', 'none', 'Lenders see less risk and accept a lower rate.'),
    item('Debentures of ₹ 1,000 are split into units of ₹ 100, on the same terms for each rupee.', 'none', 'down', 'Interest, price and costs all shrink together, so the rate is the same.'),
    item('The company will use a different method of depreciation in its books. Its tax return is not affected.', 'none', 'down', 'Neither the payments to lenders nor the tax has changed.'),
    item('The company expects losses for many years and will have no tax to pay.', 'up', 'none', 'The interest will save no tax, so the company bears all of it.'),
    item('Lenders ask for a higher rate, and the rate of income tax goes up as well.', 'open', 'up', 'Dearer interest raises the cost, and a larger tax saving lowers it.'),
    item('The interest rate is lowered by a point, but the debentures will have to be sold at a larger discount.', 'open', 'down', 'Lower interest helps, and a lower price hurts. The sizes decide.'),
    item('The debentures will be repaid at a premium and not at par, on terms that are otherwise the same.', 'up', 'none', 'The company gives back more than before.'),
  ],
});

type Way = 'yield' | 'growth' | 'earnings' | 'capm';
const whichApproach = classifyTemplate<Way>({
  id: 'F16.approach-that-fits-the-facts',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    yield: { label: 'Dividend and price', means: 'This approach suits a dividend that is expected to stay the same.' },
    growth: { label: 'Dividend and growth', means: 'This approach suits a dividend that is expected to rise at a steady rate.' },
    earnings: { label: 'Earnings and price', means: 'This approach sets the earnings of a share, paid out or not, against its price.' },
    capm: { label: 'Asset pricing model', means: 'This approach needs a risk-free rate, the return of the market and a beta.' },
  },
  ask: 'Which approach to the cost of equity do these facts call for?',
  hints: ['Look at what is known about the share, and at what is expected of its dividend.'],
  items: [
    item('A company pays ₹ 8 a share every year and is expected to go on doing so. The share sells at ₹ 64.', 'yield', 'growth', 'The dividend is level, so dividend ÷ price is enough.'),
    item('An old utility keeps a part of its profit only to replace worn plant. Its earnings are not given. Nobody expects its dividend to change, and the market price is known.', 'yield', 'growth', 'A level dividend for ever is just what this approach assumes.'),
    item('For twenty years a tea company has paid the same dividend, and it plans no change. The price of the share is quoted daily.', 'yield', 'capm', 'Only a level dividend and a price are given.'),
    item('The next dividend will be ₹ 6, and dividends rise by 7% each year. The share sells at ₹ 150.', 'growth', 'yield', 'A steady rise has to be added to the yield.'),
    item('A company keeps 40% of its earnings and puts them to work at 15%, year after year. The next dividend and the price are known.', 'growth', 'earnings', 'Keeping 40% at 15% makes the dividend grow by 6% a year.'),
    item('Over ten years the dividend of a medicine maker has risen steadily, and analysts expect the same rate to go on.', 'growth', 'yield', 'The expected growth is a part of what shareholders get.'),
    item('Each share earns ₹ 20, and the market price is ₹ 160. Investors look at profit, whether it is paid out or kept.', 'earnings', 'yield', 'Earnings for each share are set against the price.'),
    item('The finance head has the profit after tax, the preference dividend, the number of shares and the price of a share. No dividend is mentioned.', 'earnings', 'yield', 'These figures give the earnings per share and nothing on dividends.'),
    item('Shares sell at 8 times what they earn, and earnings are expected to stay level.', 'earnings', 'growth', 'Turned round, 8 times earnings is a return of 12.5% on the price.'),
    item('A new company has never paid a dividend, and its earnings swing widely. Its shares move 1.3 times as much as the market.', 'capm', 'growth', 'The figure of 1.3 is a beta, and no dividend is needed.'),
    item('Treasury bills give 6.5%, the market gives 13%, and the share has been measured against the market index.', 'capm', 'earnings', 'These are the three figures that the model needs.'),
    item('The board wants a cost of equity that reflects only the risk that investors cannot spread away.', 'capm', 'earnings', 'Beta measures that risk and no other.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);

const RETAINED: Scene[] = [
  {
    stem: 'The board of Lohit Ltd says: “We shall use last year’s profit for the new plant. It is our own money, so the plant need not earn anything.” What is the right reply?',
    correct: 'It must earn what shareholders could earn elsewhere at equal risk',
    wrong: [wrong('It must earn the rate of interest that the company pays on its debt', 'Used the cost of another source.', 'The money belongs to shareholders, and they bear more risk than lenders.', true), wrong('It must earn the dividend rate that the company declared last year', 'Took the dividend rate for the cost.', 'Shareholders also expect growth, and they look at the market price and not at face value.'), wrong('It must earn nothing now, but a return once a dividend is declared', 'Tied the cost to a payment.', 'The cost lies in what shareholders give up from the start.')],
    why: 'Had the profit been paid out, shareholders could have invested it. What they give up is the cost.',
  },
  {
    stem: 'Two analysts work on one company. The first puts the cost of new shares at 15.4%. The second puts the cost of retained earnings at 15%. Nobody has made a slip, and both left out the taxes of shareholders. What explains the gap?',
    correct: 'New shares bring in less than their price, after issue costs',
    wrong: [wrong('New shareholders bear more risk than the shareholders of old', 'Took new shares for riskier ones.', 'Old and new shares have the same rights and the same risk.', true), wrong('Retained earnings save income tax for the company, as interest does', 'Gave kept profit a tax saving.', 'Profit is kept after tax has been paid.'), wrong('Retained earnings have to pay a return only when they are paid out', 'Took kept profit as free for a time.', 'Shareholders give up a return for the whole time.')],
    why: 'Both must earn what shareholders ask. For new shares, that return has to be earned on the smaller sum that the company gets.',
  },
  {
    stem: 'Shareholders of Tawa Ltd ask 16%. Would they rather have ₹ 10 lakh paid out, or kept by the company in a project that gives 18% at the same risk? Leave out taxes and costs.',
    correct: 'Kept, as they could earn only 16% on it elsewhere',
    wrong: [wrong('Paid out, as cash in hand has no cost at all', 'Forgot what the cash would be used for.', 'Once paid out, the money would earn 16%, and the project gives 18%.', true), wrong('Paid out, as a project may earn less than its plan', 'Brought in a risk that the case has settled.', 'The risk is the same as that of other shares at 16%.'), wrong('Either, as kept profit costs the company nothing', 'Took kept profit as free.', 'Its cost is 16%, and it is because the project beats 16% that keeping it is better.')],
    why: 'The cost of retained earnings is 16%, and the project earns more than that.',
  },
  {
    stem: 'A company’s cost of equity is 14%. Its analyst allows for the income tax and the brokerage that shareholders would pay on a dividend, and gets 10.8% for retained earnings. What is the weak point of this method when shareholders are many?',
    correct: 'Their rates of tax differ, so no single rate fits all of them',
    wrong: [wrong('Brokerage is paid by the company, and not by its shareholders', 'Gave the cost to the wrong party.', 'It is the shareholder who would buy other shares.', true), wrong('The tax to be used is the income tax that the company pays', 'Mixed up two taxes.', 'The method is about what a holder would keep from a dividend.'), wrong('The cost of equity should go up for tax, and not come down', 'Turned the adjustment round.', 'A holder would have less to invest after tax, so less is given up.')],
    why: 'One holder may pay 30% and another nothing. For this reason many companies simply use the cost of equity for retained earnings.',
  },
  {
    stem: 'Barak Ltd can fund a project from retained earnings or from new debentures at 8% after tax. The project will earn 11%, with the usual risk of the business. Equity costs 15%. The manager says: “Use the debentures, for then 11% beats 8%.” What is wrong with this?',
    correct: 'A project should be tested against the cost of all the capital',
    wrong: [wrong('A project should be tested against the cost of equity alone', 'Swapped one source for another.', 'The company uses a mix, and no single source tells the whole cost.', true), wrong('Debentures should be compared before tax, at a higher rate', 'Went for the tax and missed the point.', 'After-tax figures are right for an after-tax return.'), wrong('Nothing is wrong, as 11% is higher than the cost of the debt', 'Accepted the argument.', 'Debt used now leaves less room to borrow later, when dearer equity will have to be used.')],
    why: 'Debt is cheap only because equity stands behind it. Judging each project by the source picked for it would accept 11% this year and refuse 14% the next.',
  },
  {
    stem: 'The shares of Gomati Ltd have a face value of ₹ 10 and sell at ₹ 200. The dividend is ₹ 8 a share, and it is not expected to change. A director says: “Our equity costs us 80%.” What is the cost by the dividend and price approach?',
    correct: '4%, as the dividend is set against the market price',
    wrong: [wrong('80%, as the dividend is set against the face value', 'Used face value.', 'Nobody can buy the share at ₹ 10 now. Investors get ₹ 8 on ₹ 200.', true), wrong('Nil, as the company is not bound to pay a dividend', 'Took equity as free.', 'If the dividend stops, the price falls, and shareholders bear the loss.'), wrong('8%, as the dividend is set against ₹ 100 by custom', 'Used a round base.', 'The figure of ₹ 100 does not appear in the case.')],
    why: '₹ 8 ÷ ₹ 200 = 4%. So low a figure also hints that the market does expect growth, and that the approach may not fit.',
  },
  {
    stem: 'Falgu Ltd uses the dividend growth approach. The next dividend is ₹ 5, the price is ₹ 50, and its chairman expects dividends to grow at 30% a year for ever. What should the finance head say?',
    correct: 'No company can grow for ever so much faster than the economy',
    wrong: [wrong('The cost of equity is then 40%, and all projects must earn that', 'Put an impossible figure into the formula.', 'The result can be no better than the growth rate put in.', true), wrong('Growth should be left out, as it brings no cash to shareholders', 'Threw out growth altogether.', 'Rising dividends are cash, and shareholders pay for them.'), wrong('The next dividend should be raised by a further 30% first', 'Went for the timing.', '₹ 5 is the next dividend already.')],
    why: 'The approach needs a rate that can go on for ever. Quick growth for some years has to be valued year by year, with a modest rate after that.',
  },
  {
    stem: 'Jhelum Ltd raised debentures at 9% six years ago. Similar debt would now cost it 12%, before tax. It is weighing a new plant. Which rate belongs in the cost of capital for the plant?',
    correct: '12%, less the tax saved on interest',
    wrong: [wrong('9%, less the tax saved on interest', 'Used the cost of the past.', 'The plant needs money now, and lenders now ask 12%.', true), wrong('10.5%, the average of the old and the new', 'Averaged a past rate with a present one.', 'No lender offers 10.5%.'), wrong('12%, as tax does not touch interest', 'Left out the tax saving.', 'Interest lowers taxable profit.')],
    why: 'Cost of capital looks forward. New money would cost 12% before tax.',
  },
  {
    stem: 'The figures of Penna Ltd give a cost of equity of 13% by the dividend growth approach and 16% by the asset pricing model. What does the gap show?',
    correct: 'Each approach rests on its own estimates, so results differ',
    wrong: [wrong('One of the sums must contain a slip in the arithmetic', 'Expected the approaches to agree.', 'With perfect markets and perfect estimates they might. Growth and beta are both estimates.', true), wrong('The company has two kinds of equity, with two costs', 'Split one source into two.', 'All its equity shares carry the same risk.'), wrong('The lower figure is right, as companies seek cheap money', 'Chose by wish.', 'The cost is what investors ask, and not what the company would like.')],
    why: 'One uses expected growth, and the other uses beta and the market premium. A careful analyst checks the estimates and may use more than one approach.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F16.true-statements-on-the-cost-of-capital', conceptId: 'c1', difficulty: 'easy', about: 'the cost of capital', facts: COST_FACTS, hints: ['Ask what those who supply the money expect, and what the company really bears.'] }),
    whatMoves,
    whichApproach,
    statementsTemplate({ id: 'F16.three-statements-on-the-sources', conceptId: 'c8', difficulty: 'medium', about: 'equity, retained earnings and debt', facts: SOURCE_FACTS, hints: ['Take each statement alone. Does it fit a case you can work out?'] }),
    sceneTemplate({ id: 'F16.advice-on-cost', conceptId: 'c8', difficulty: 'complex', scenes: RETAINED, hints: ['Ask what the money could earn elsewhere, now, at the same risk.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F16.tf-cost-of-capital', conceptId: 'c1', difficulty: 'medium', facts: [...COST_FACTS, ...SOURCE_FACTS], hints: ['Is this true of what investors ask, or only of what the company pays in cash?'] }),
];
