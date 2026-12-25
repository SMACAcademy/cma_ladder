/** V31 word templates: steps, kinds of allocation, rebalancing, shapes of the plans, active and passive, and cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './V28.shared';

type Stage = 'policy' | 'mix' | 'pick' | 'review';
const stages = classifyTemplate<Stage>({
  id: 'V31.which-step-is-this',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    policy: { label: 'Setting goals and limits', means: 'What is the money for, when is it needed, and which loss can be borne?' },
    mix: { label: 'Dividing the money among classes', means: 'Which part goes into shares, bonds, gold and deposits?' },
    pick: { label: 'Choosing the single holdings', means: 'Which shares, bonds or funds fill each class?' },
    review: { label: 'Watching and putting right', means: 'Have weights, goals or facts changed, and is a trade called for?' },
  },
  ask: 'Which step of investing is this?',
  hints: ['First the goal, then the classes, then the names, and then the watch over it all.'],
  items: [
    item('A couple writes down that the school fees fall due in six years and that a loss of 15% is the most they can bear.', 'policy', 'mix', 'A date and a limit for losses are set. No class of holdings has been named yet.'),
    item('A trust notes that its deed forbids shares of tobacco firms and that it needs ₹ 8 lakh in cash each year.', 'policy', 'pick', 'Duties, needs and bans belong to the frame in which all later choices are made.'),
    item('An adviser asks how safe the client’s job is and whether other savings exist.', 'policy', 'review', 'This tells how much risk can be borne.'),
    item('The board decides on 55% shares, 35% bonds and 10% gold.', 'mix', 'pick', 'Classes get their parts. Single names come later.'),
    item('A planner compares expected return and risk of 40:60 and 60:40 in shares and bonds.', 'mix', 'policy', 'The parts of the classes are being chosen.'),
    item('A saver with thirty years to go puts four fifths into shares and one fifth into deposits.', 'mix', 'policy', 'The money is divided among classes to fit the time.'),
    item('For the share part, a wide index fund with a low charge is taken.', 'pick', 'mix', 'The part of the class is already fixed. Now it is filled.'),
    item('Out of six bonds with the same risk, the officer takes the one with the highest yield to maturity.', 'pick', 'mix', 'A single bond is chosen within its class.'),
    item('An analyst looks for firms whose shares seem cheap against their profits.', 'pick', 'review', 'This is the search for single names.'),
    item('Shares have grown from 60% to 68% of the money, and the officer sells some of them.', 'review', 'mix', 'The policy stays. The holdings are brought back to it.'),
    item('Once a year the fund is held against a fitting index, and the reasons for the gap are written down.', 'review', 'pick', 'Results are measured, so that the next decisions are better.'),
    item('After a birth in the family, the adviser checks whether the old goals still hold.', 'review', 'policy', 'The watch over the plan has found a new fact. It may lead back to the first step.'),
  ],
});

type Kind = 'integrated' | 'strategic' | 'tactical' | 'insured';
const kinds = classifyTemplate<Kind>({
  id: 'V31.which-kind-of-allocation',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    integrated: { label: 'Integrated: market outlook and the investor’s position are both worked in anew', means: 'Forecasts for the markets and the goals, wealth and limits of the investor decide together.' },
    strategic: { label: 'Strategic: a lasting mix from long-run figures, restored from time to time', means: 'The mix rests on long-run returns, risks and covariances. Short-term views do not count.' },
    tactical: { label: 'Tactical: a passing shift on a view of the market', means: 'The investor is as before, but the manager expects one class to do better for a while.' },
    insured: { label: 'Insured: the part in shares moves with the money left above a floor', means: 'More wealth, more shares. Less wealth, fewer shares. No forecast is made.' },
  },
  ask: 'Which kind of asset allocation is this?',
  hints: ['What makes the mix change: a view of the market, the wealth above a floor, both sides together, or nothing but drift?'],
  items: [
    item('A fund reviews its forecasts for shares and bonds and, at the same time, the new duties of its owners. Out of both it works out a new mix.', 'integrated', 'tactical', 'Both sides are used: the markets and the owners.'),
    item('The trust has grown richer, and bonds promise more than before. The adviser puts both facts into one calculation of the best mix.', 'integrated', 'insured', 'A change of the owner and a change of the markets are weighed together.'),
    item('Each year, risk tolerance, wealth, expected returns and covariances are all estimated again, and the mix follows from all of them.', 'integrated', 'strategic', 'Nothing is held fixed. All inputs are renewed.'),
    item('From thirty years of figures a pension fund works out a mix of 60:40 and goes back to it every April.', 'strategic', 'integrated', 'Long-run figures give the mix, and drift is put right.'),
    item('The board holds on to 50% shares, whatever the newspapers say about next year.', 'strategic', 'tactical', 'The lasting mix is not touched by short-term views.'),
    item('Shares have risen to 66%. As the policy says 60%, some are sold. Nobody has a view on prices.', 'strategic', 'tactical', 'This restores the target. It is no bet.'),
    item('The manager expects a cut in interest rates and holds 10 points more in bonds for six months.', 'tactical', 'strategic', 'A view on the market leads to a shift for a limited time.'),
    item('Shares look dear against profits, so the fund goes from 60% to 52% until prices are lower.', 'tactical', 'insured', 'The reason is a view on prices, and not the wealth of the owner.'),
    item('Policy allows 50% to 70% in shares. The manager uses this room when one class looks cheap.', 'tactical', 'integrated', 'The room is there for views on the markets. The policy itself stays.'),
    item('After each fall of prices, shares are sold so that the fund cannot drop below ₹ 80 lakh.', 'insured', 'tactical', 'The floor decides. No forecast is needed.'),
    item('The sum in shares is always three times the money above a protected level.', 'insured', 'strategic', 'This is a constant proportion plan, the best-known rule of this kind.'),
    item('As the fund has grown well above its floor, the rule calls for more shares.', 'insured', 'integrated', 'More money above the floor means more room for risk.'),
  ],
});

const REBALANCE: Fact[] = [
  fact('Rebalancing back to a fixed mix sells what has risen most.', 'Rebalancing back to a fixed mix buys more of what has risen most.', 'What has risen has too large a weight.'),
  fact('Without rebalancing, the part of shares tends to grow over many years.', 'Without rebalancing, the part of shares tends to shrink over many years.', 'Shares are expected to earn more than bonds, so their weight creeps up, and the risk with it.'),
  fact('A wider band leads to fewer trades.', 'A wider band leads to more trades.', 'The weight may drift further before anything is done.'),
  fact('New savings can be used to restore the mix without selling.', 'The mix can only be restored by selling something.', 'Put the new money into the class that has fallen behind. This saves tax and dealing costs.'),
  fact('The main aim of rebalancing is to keep the risk at the planned level.', 'The main aim of rebalancing is to raise the return in every market.', 'In a long rise of shares, rebalancing lowers the return.'),
  fact('Tax on gains is a reason to rebalance less often.', 'Tax on gains is a reason to rebalance more often.', 'Each sale at a gain may cost tax.'),
  fact('Classes that are costly to trade call for wider bands.', 'Classes that are costly to trade call for narrower bands.', 'The gain in control must be worth the cost of the trade.'),
  fact('With a yearly date, the weights can drift far within the year.', 'With a yearly date, the weights can never leave a band.', 'A date does not watch the weights. Many investors use both: a date for the look and a band for the trade.'),
  fact('After a sharp fall of shares, a fixed mix calls for buying shares.', 'After a sharp fall of shares, a fixed mix calls for selling shares.', 'Their weight is now below the target.'),
  fact('A class that swings more reaches the edge of its band sooner.', 'A class that swings more reaches the edge of its band later.', 'Larger moves carry the weight further in the same time.'),
  fact('Going back only to the edge of the band costs less than going back to the middle.', 'Going back only to the edge of the band costs more than going back to the middle.', 'The trade is smaller. But the next one may come sooner.'),
  fact('A change of the goals calls for a new mix and not just for rebalancing.', 'A change of the goals calls for rebalancing to the old mix.', 'Rebalancing serves the old target. New goals need a new target.'),
];

const SHAPES: Fact[] = [
  fact('Buy and hold keeps at least the money that was put into treasury bills.', 'Buy and hold can lose all the money, also with a part in treasury bills.', 'Even worthless shares leave the bills untouched.'),
  fact('A constant mix buys shares after a fall.', 'A constant mix sells shares after a fall.', 'Their weight has dropped below the target.'),
  fact('A constant proportion plan with a multiple above 1 sells shares after a fall.', 'A constant proportion plan with a multiple above 1 buys shares after a fall.', 'The cushion has shrunk by more, in percent, than the shares.'),
  fact('A constant mix does best in a market that swings up and down without a trend.', 'A constant mix does best in a market with a long trend.', 'It buys low and sells high, and each turn pays.'),
  fact('A constant proportion plan does best in a market with a long trend.', 'A constant proportion plan does best in a market that swings up and down without a trend.', 'It follows the trend. Every turn costs it money.'),
  fact('Buy and hold is a constant proportion plan with a multiple of 1 and the treasury bills as its floor.', 'Buy and hold is a constant mix with a multiple of 1.', 'Shares = 1 × (total − bills), whatever the prices do.'),
  fact('A higher multiple brings more shares and a smaller fall that can be survived overnight.', 'A higher multiple brings more shares and a larger fall that can be survived overnight.', 'The limit is 1 ÷ multiple.'),
  fact('A constant mix fits someone whose appetite for risk does not change with wealth, as a percentage.', 'A constant mix fits someone who can bear no loss below a fixed sum.', 'It has no floor. It keeps on buying while prices fall.'),
  fact('A constant proportion plan fits someone who must not fall below a certain sum.', 'A constant proportion plan fits someone who wants the same percentage of shares at any wealth.', 'Its floor is the reason for the plan.'),
  fact('Compared with buy and hold, a constant mix gives up some gain in a strong rise.', 'Compared with buy and hold, a constant mix gains more in a strong rise.', 'It sells shares on the way up.'),
  fact('If a constant proportion plan has reached its floor, all money is in safe assets.', 'If a constant proportion plan has reached its floor, all money is in shares.', 'The cushion is nil, and so is the sum in shares. A later rise is missed.'),
  fact('Not everybody can hold a constant proportion plan: for each seller after a fall there must be a buyer.', 'If everybody held a constant proportion plan, falls would be smaller.', 'If all want to sell into a fall, the price drops further and the floor may fail.'),
];

const ACTIVE: Fact[] = [
  fact('Before costs, all active investors together earn the return of the market.', 'Before costs, all active investors together earn more than the market.', 'Active and passive investors make up the market. The passive part earns its return, so the rest does too.'),
  fact('Passive investing rests on the view that prices already hold most of what is known.', 'Passive investing rests on the view that prices are mostly wrong.', 'If prices are fair, the search for cheap shares cannot pay for its cost.'),
  fact('Active investing rests on the view that some prices are wrong and that this can be found out.', 'Active investing rests on the view that all prices are right.', 'In a market where all prices are right there would be nothing to gain from research.'),
  fact('An index fund carries the full risk of its market.', 'An index fund removes the risk of its market.', 'If the market falls, the fund falls with it. Only the risk of single firms is spread away.'),
  fact('An index fund returns a little less than its index.', 'An index fund returns exactly as much as its index.', 'The index has no charges, no cash in hand and no dealing costs. The fund has.'),
  fact('Tracking error measures how much the gap between fund and index swings.', 'Tracking error measures the yearly charge of the fund.', 'It is the standard deviation of the gap between the two returns.'),
  fact('In a core and satellite portfolio, the larger part copies an index and smaller parts are run actively.', 'In a core and satellite portfolio, the larger part is run actively and a smaller part copies an index.', 'The cheap core gives the market return. The satellites try to add to it.'),
  fact('An active fund that holds nearly the same shares as the index must still earn its higher charge.', 'An active fund that holds nearly the same shares as the index has little to lose from its charge.', 'With so little that differs, a lead over the index after costs is hardly possible.'),
  fact('Market timing, change of sectors and choice of shares are ways of active investing.', 'Market timing, change of sectors and choice of shares are ways of passive investing.', 'All three depart from the market on the strength of a view.'),
  fact('A fund can be passive in the choice of shares and still change its part in shares.', 'A fund that holds index funds cannot take any active decision.', 'Moving between a share index fund and a bond index fund on a view of the market is an active step.'),
  fact('Good results of last year alone do not show that an active manager has skill.', 'Good results of last year are proof that an active manager has skill.', 'Among many managers, some are ahead by luck in any one year.'),
  fact('Passive investors profit from the research of active ones, which keeps prices near their worth.', 'Passive investors keep prices near their worth by their own research.', 'If nobody searched for wrong prices, prices would soon be wrong, and research would pay again.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A retired teacher aged 70 lives on savings of ₹ 60 lakh. An adviser suggests 90% shares, as “shares have always won over twenty years”. What is wrong with this advice?',
    correct: 'It starts from the market and not from the needs of this person',
    wrong: [
      err('Nothing, as the long record of shares speaks for itself', 'Took a record for a plan.', 'Money is drawn every year. After a deep fall, shares would have to be sold at low prices.', true),
      err('It should be 100%, as a small safe part has no use', 'Went even further.', 'The safe part pays for the next years and gives shares time to recover.'),
      err('Savings at the age of 70 should never hold any shares', 'Took age for the only fact.', 'The savings may have to last for twenty years, and some shares can help against rising prices.'),
    ],
    why: 'First come goals, dates and the loss that can be borne. The mix follows from them. The money for the next few years does not belong in shares.',
  },
  {
    stem: 'A fund follows a constant mix of 60:40. Share prices fall in five steps by about 10% each, without any rise. The board asks why it did worse than a fund with the same start that never traded. What is the answer?',
    correct: 'It bought more shares after each fall, and prices fell on',
    wrong: [
      err('It sold shares after each fall and locked in the losses', 'Mixed it up with a constant proportion plan.', 'A constant mix buys after a fall.', true),
      err('Its share part had grown above 60% by itself', 'Turned the drift round.', 'After a fall the share part shrinks.'),
      err('Such a mix always does worse than buy and hold', 'Took one market for all.', 'If prices had turned, it would have been ahead.'),
    ],
    why: 'A constant mix trades against the move. In a long trend this costs money, and in a swinging market it pays.',
  },
  {
    stem: 'A constant proportion plan has a multiple of 5. Prices open 24% lower one morning. The floor was ₹ 80 lakh, and the plan is now worth less than that. What went wrong?',
    correct: 'The fall was larger than 1 ÷ 5, and nobody could trade in time',
    wrong: [
      err('The multiple was too low for such a fall', 'Turned the multiple round.', 'A lower multiple would have survived: with 4, the limit is 25%.', true),
      err('The floor was too low, so the plan held too few shares', 'Turned the floor round.', 'A lower floor means a larger cushion and more shares.'),
      err('Nothing, as the floor holds only at the end of a year', 'Invented a rule.', 'The plan is meant to stay above the floor at all times.'),
    ],
    why: 'The sum in shares is 5 × the cushion. A fall of 20% of the shares eats the whole cushion. The plan needs time to sell on the way down.',
  },
  {
    stem: 'An active fund charges 1.8% a year. Its holdings differ from the index only in a tenth of the money. Its adviser says: “We are close to the index, so you take little risk with us.” What should an investor reply?',
    correct: 'Then this tenth must beat the index by 18 points to pay for the charge',
    wrong: [
      err('That is fair, as little risk is worth a charge of 1.8%', 'Paid for what an index fund gives for less.', 'An index fund stays even closer, at a fraction of the charge.', true),
      err('Then the fund should charge more, as it is so safe', 'Took closeness for safety.', 'It has the full risk of the market.'),
      err('Then the whole fund must beat the index by 18 points', 'Applied the figure to the wrong part.', 'The whole must earn 1.8 points more. The tenth that differs must earn ten times as much.'),
    ],
    why: 'Nine tenths earn just what the index earns. The charge falls on all the money, so 1.8 ÷ 0.1 = 18 points are asked from the active tenth.',
  },
  {
    stem: 'A manager moves 15 points from shares to bonds in January. In the year, shares gain 14% and bonds 7%. The whole fund earns 10%, and the manager praises the result. How should the shift be judged?',
    correct: 'It cost about 1 point against the policy mix',
    wrong: [
      err('It was good, as the fund earned 10%', 'Judged the shift by the whole result.', 'With the policy mix the fund would have earned about 11%.', true),
      err('It cost 7 points, the gap between shares and bonds', 'Applied the gap to all the money.', 'Only 15% of the money was moved.'),
      err('It cannot be judged, as risk was lower with fewer shares', 'Left the question open.', 'The lower risk is worth a remark. But the cost of the shift can still be worked out.'),
    ],
    why: '0.15 × (14 − 7) = 1.05 points. A tactical shift is always measured against the mix that it departs from.',
  },
  {
    stem: 'Two friends each have ₹ 50 lakh. For one, ₹ 45 lakh are needed for a flat next year. The other has a safe pension and no plans for the money. Which plans fit?',
    correct: 'A high floor for the first friend, a constant mix for the second',
    wrong: [
      err('The same mix for both, as they have the same sum', 'Went by the sum alone.', 'The money has a different task in each case.', true),
      err('A constant mix for the first friend, a high floor for the second', 'Exchanged the two.', 'The first friend must not fall below ₹ 45 lakh. The second one can wait.'),
      err('Shares only for both, as they bring the highest return', 'Looked at the return only.', 'For the first friend a fall of 10% would already be too much.'),
    ],
    why: 'A floor serves someone who needs a certain sum. A constant mix serves someone who can bear the same percentage of risk at any wealth.',
  },
  {
    stem: 'A trust brings its mix back to the target every single day. It pays 0.4% of each trade. A new officer suggests a band of 5 points in place of the daily trades. What speaks for this?',
    correct: 'Much lower costs, while the risk stays near the plan',
    wrong: [
      err('A higher risk, which always brings a higher return', 'Took drift for a source of return.', 'The band keeps the drift small. Its purpose is to save costs.', true),
      err('The weights would then no longer move at all', 'Misread the band.', 'They move freely within it.'),
      err('The daily trades are against the idea of a target', 'Took exactness for a fault.', 'They follow the target closely. They just cost too much.'),
    ],
    why: 'Small gaps between weight and target hardly change the risk. Each trade costs money. A band trades only when the gap matters.',
  },
  {
    stem: 'Over ten years, an index fund returned 11.6% a year and the average active fund for the same shares 10.4%. An active manager says: “This proves that professionals have no skill.” Is this the right reading?',
    correct: 'No: the average shows costs, while a few may have skill',
    wrong: [
      err('Yes: with skill, the average would beat the index', 'Expected the average to beat itself.', 'Active investors as a group are the market, apart from the passive part. Costs come off.', true),
      err('Yes: a skilled person would never invest actively', 'Went beyond the figures.', 'The figures say nothing about single managers.'),
      err('No: ten years are too short for costs to show', 'Took costs for a matter of chance.', 'Costs are certain and show every year.'),
    ],
    why: 'The gap of 1.2 points is about the size of the extra costs. Whether one manager has skill needs a longer look, as “Measures of portfolio performance” shows.',
  },
  {
    stem: 'A pension fund with ₹ 500 crore pays 1.2% for active management of all its shares. It believes in two of its eight managers. Which change fits this belief best?',
    correct: 'A large index core, and satellites with the two managers',
    wrong: [
      err('An index fund for all the money, as skill does not exist', 'Did not use the belief of the fund.', 'The fund trusts two managers. The core and satellite form uses this trust and cuts the costs.', true),
      err('Equal parts for all eight managers, to spread the risk', 'Mixed up spreading and paying.', 'Eight active managers together hold nearly the market, but cost 1.2%.'),
      err('All the money with the two managers it believes in', 'Went all the way.', 'If the belief is wrong, the whole fund suffers.'),
    ],
    why: 'The core brings the market return at low cost. The active risk is taken only where a lead is expected.',
  },
  {
    stem: 'In a constant proportion plan, share prices fall by 12%, then rise by 14% to just above the start. The plan is worth less than at the start. A trustee suspects a slip. Is there one?',
    correct: 'No: the plan sold after the fall and missed a part of the rise',
    wrong: [
      err('Yes: if prices are back, the plan must be back as well', 'Forgot the trades.', 'This would hold for buy and hold.', true),
      err('Yes: a plan with a floor cannot lose money', 'Took the floor for the first sum.', 'The floor lies below the first sum. Between them, losses are possible.'),
      err('No: the plan bought after the fall, and this costs money', 'Turned the trade round.', 'It sells after a fall. That is why the rise works on fewer shares.'),
    ],
    why: 'Every turn of prices costs a constant proportion plan some money. This is the price of the protection.',
  },
  {
    stem: 'An investor keeps ₹ 100 in total, with a protected level of ₹ 75 and a multiple of 1. Prices of shares double. What does the plan do?',
    correct: 'Nothing, as the shares have grown just as the cushion has',
    wrong: [
      err('It buys shares, as the cushion has grown', 'Used the rule for a multiple above 1.', 'The cushion is now ₹ 50, and shares worth ₹ 50 are already held.', true),
      err('It sells shares, as they have become dear', 'Used the rule of a constant mix.', 'There is no fixed percentage in this plan.'),
      err('It raises the multiple, as there is more to protect', 'Changed the rule on the way.', 'The multiple is fixed at the start.'),
    ],
    why: 'With a multiple of 1, shares = total − floor. This is buy and hold, with ₹ 75 in safe assets.',
  },
  {
    stem: 'An index fund for a wide share index returned 13.4% in a year in which the index returned 13.7%. A holder complains that the fund “did not do its job”. What is the fair view?',
    correct: 'A small gap is normal, as the fund has costs and some cash',
    wrong: [
      err('The complaint is right, as the return must be the same', 'Took fund and index for one thing.', 'An index is a figure without costs. A fund has to buy shares and pay its staff.', true),
      err('The fund did badly, as it should have beaten the index', 'Gave it a task that it does not have.', 'An index fund wants to follow the index, not to beat it.'),
      err('The fund must have chosen the wrong shares', 'Looked for a choice of shares.', 'It holds the shares of the index by weight.'),
    ],
    why: 'What counts is a small and steady gap. 0.3 points a year can be explained by charges, dealing costs and cash in hand.',
  },
];

const shapes = statementsTemplate({ id: 'V31.three-statements-on-the-plans', conceptId: 'c6', difficulty: 'medium', about: 'plans for the part in shares, with treasury bills for the rest', facts: SHAPES, hints: ['Ask for each plan: does it buy or sell after a fall?'] });
const active = factTemplate({ id: 'V31.true-of-active-and-passive', conceptId: 'c7', difficulty: 'medium', about: 'active and passive investing', facts: ACTIVE, hints: ['Think of the whole market: who holds it, and who pays the costs?'] });
const rebalance = tfTemplate({ id: 'V31.tf-rebalancing', conceptId: 'c3', difficulty: 'medium', facts: REBALANCE, hints: ['The trade goes back to the target. Each trade has its price.'] });
const cases = sceneTemplate({ id: 'V31.judge-this-plan', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['What is the money for, and what does the rule do when prices move?'] });

export const wordTemplates: Template[] = [stages, kinds, shapes, active, rebalance, cases].map((t) => twoMarks(t as Template));
