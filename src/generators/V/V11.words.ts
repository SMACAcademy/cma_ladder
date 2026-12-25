/** V11 word templates: which method answers a question, what a margin says, sums behind the factors, tax and life, limits, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V10.shared';

type Way = 'one' | 'case' | 'runs' | 'steps';
const WAYS: Record<Way, Category> = {
  one: { label: 'Sensitivity analysis', means: 'It changes one factor at a time and looks for the point at which the decision turns.' },
  case: { label: 'Scenario analysis', means: 'It works out a few whole cases in which all factors fit together.' },
  runs: { label: 'Monte Carlo simulation', means: 'It draws all uncertain factors at random, thousands of times, and shows how often each result comes up.' },
  steps: { label: 'Decision tree', means: 'It shows choices that follow each other, with chances between them.' },
};
const QUESTIONS: Item<Way>[] = [
  item('A bus firm asks how far the price of diesel may rise before a new route stops paying.', 'one', 'case', 'One factor moves, and its limit is wanted.'),
  item('A dairy wants to know which of its six estimates deserves a second look before the board meets.', 'one', 'runs', 'The estimate with the smallest margin needs the most care.'),
  item('A buyer of a machine wants to see how much dearer it could become without spoiling the plan.', 'one', 'steps', 'The outlay alone is moved until the NPV is nil.'),
  item('A hotel asks what its NPV would be in a slump, with fewer guests, lower room prices and a later sale of the building, all at once.', 'case', 'one', 'Several factors move together because one story links them.'),
  item('A cement firm works out its project for “road programme goes on” and for “road programme is stopped”.', 'case', 'steps', 'Each story gives a full set of figures. Nothing is decided on the way.'),
  item('A bank asks for the NPV if everything goes badly, as planned, or well.', 'case', 'runs', 'Worst, base and best case are three scenarios.'),
  item('A mining firm wants to know how likely a loss is when ore price, output and wages all swing by themselves.', 'runs', 'case', 'A chance of loss from many moving factors calls for many random runs.'),
  item('An insurer wants a picture of all possible results of a project, with the share of each.', 'runs', 'case', 'Three cases give three points. Thousands of runs give the whole spread.'),
  item('A power firm has a range and a chance for each of nine inputs and wants the spread of the NPV.', 'runs', 'one', 'Nine uncertain inputs give far too many mixtures to work out one by one.'),
  item('A seed firm will first test a field. Only if the test goes well will it decide on the factory.', 'steps', 'case', 'A later choice hangs on an earlier result.'),
  item('A film maker may stop after the script, after the casting or after the first week of filming.', 'steps', 'runs', 'There are decisions along the way, each after some news.'),
  item('A port must choose between a large quay now and a small one that may be made longer after two years.', 'steps', 'case', 'The second choice comes later, when more is known.'),
  item('A tea firm asks how many kilos less it could sell each year and still cover its cost of capital.', 'one', 'case', 'Only the volume moves, down to the point where the NPV is nil.'),
];

const MARGIN: Fact[] = [
  fact('A small margin means that the NPV reacts strongly to this factor.', 'A small margin means that the NPV hardly reacts to this factor.', 'A small change is then enough to use up the whole NPV.'),
  fact('The margin of the price is the NPV as a share of the present value of the sales receipts.', 'The margin of the price is the NPV as a share of the outlay.', 'The price moves the receipts, so the NPV is set against them.'),
  fact('With cash costs as they are, the price has a smaller margin than the number of units.', 'With cash costs as they are, the price has a larger margin than the number of units.', 'A lower price costs the firm the full difference. Fewer units also save variable costs.'),
  fact('At the switching value of a factor the NPV is nil.', 'At the switching value of a factor the profit of the first year is nil.', 'The decision turns where the project just earns the cost of capital.'),
  fact('A sensitivity test keeps all other factors at their planned level.', 'A sensitivity test lets all factors get worse by the same share.', 'This is why it shows the effect of one factor alone.'),
  fact('For a project with a negative NPV, the test shows how much a factor must improve.', 'For a project with a negative NPV, the test cannot be made.', 'The same sum then gives the change that would bring the NPV up to nil.'),
  fact('A margin says nothing about how likely the change is.', 'A margin of 5% means that the project fails with a chance of 5%.', 'It is a distance and not a probability.'),
  fact('If the NPV doubles and all else stays the same, each margin doubles.', 'If the NPV doubles and all else stays the same, each margin is halved.', 'The NPV stands on top of the fraction.'),
  fact('The margin of the outlay is NPV ÷ outlay if tax is left out.', 'The margin of the outlay is outlay ÷ NPV if tax is left out.', 'The question is which share of the outlay the NPV amounts to.'),
  fact('An item with a small present value has a large margin.', 'An item with a small present value has a small margin.', 'The NPV is a large part of a small sum.'),
  fact('A test can also change each factor by the same 10% and compare the new NPVs.', 'A test must always bring the NPV to nil. Other changes are not allowed.', 'Both ways give the same ranking when the effects are straight lines.'),
  fact('For one project, the ranking of the factors by margin can change when the plan changes.', 'For one project, the ranking of the factors by margin stays the same whatever the plan is.', 'It depends on the present values behind the factors, and these change with the plan.'),
];

const AFTER_TAX: Fact[] = [
  fact('After tax, a fall in the price costs the firm less than the full receipts lost.', 'After tax, a fall in the price costs the firm more than the full receipts lost.', 'Less profit also means less tax, as long as there is profit to tax.'),
  fact('A higher outlay is partly paid for by the tax saved on more depreciation.', 'A higher outlay has the same effect on the NPV with and without tax.', 'The saving comes over the years, so its present value counts.'),
  fact('With tax, the margin of the outlay is wider than NPV after tax ÷ outlay.', 'With tax, the margin of the outlay is narrower than NPV after tax ÷ outlay.', 'One more rupee of outlay costs less than a rupee once tax savings are counted.'),
  fact('An NPV after tax has to be set against a line after tax.', 'An NPV after tax has to be set against a line before tax.', 'Both parts of the fraction must be measured in the same way.'),
  fact('A project that makes no profit gains nothing at once from a tax loss, unless the firm has other profits.', 'A project that makes no profit always gets back tax in the same year.', 'Without other profits the loss is carried forward and saves tax later.'),
  fact('With level cash flows, losing the last year of a project costs less than losing any earlier year.', 'With level cash flows, losing the last year of a project costs more than losing any earlier year.', 'The last cash flow has the smallest present value.'),
  fact('The life at which the NPV is nil is the discounted payback period.', 'The life at which the NPV is nil is the payback period without discounting.', 'The outlay must come back together with the cost of capital.'),
  fact('The rate at which the NPV is nil is the internal rate of return.', 'The rate at which the NPV is nil is the cost of capital of the firm.', 'The distance between the two is the room for the cost of capital.'),
  fact('A higher cost of capital hurts a project with late receipts more than one with early receipts.', 'A higher cost of capital hurts a project with early receipts more than one with late receipts.', 'Late cash flows are discounted over more years.'),
  fact('A delay of all receipts lowers the NPV, even if no rupee is lost.', 'A delay of all receipts leaves the NPV as it is if no rupee is lost.', 'Money that comes later is worth less today.'),
  fact('The scrap value at the end of a long life usually has a wide margin.', 'The scrap value at the end of a long life usually has the narrowest margin of all.', 'Its present value is small, so it could vanish without changing the decision.'),
  fact('If tax is left out, working capital that comes back in full has a wider margin than an equal outlay on a machine without scrap value.', 'If tax is left out, working capital that comes back in full has a narrower margin than an equal outlay on a machine without scrap value.', 'Only the interest on it is lost, not the capital itself.'),
];

const LIMITS: Fact[] = [
  fact('Sensitivity analysis treats factors as if they moved one by one.', 'Sensitivity analysis shows what happens when several linked factors move together.', 'In truth a lower price may bring more units, and a slump may hit several factors.'),
  fact('Scenario analysis looks at a few points out of very many possible ones.', 'Scenario analysis covers every possible result.', 'What lies between or beyond the chosen cases stays unseen.'),
  fact('The worst case is the worst that the planners thought of.', 'The worst case is the lowest NPV that can ever happen.', 'Events that nobody thought of can be worse still.'),
  fact('A worst case in which every factor is at its worst at once is often very unlikely.', 'A worst case in which every factor is at its worst at once has the same chance as the base case.', 'If the factors do not hang together, it is rare that all go wrong together.'),
  fact('Neither method says by itself whether the project should be accepted.', 'Both methods give a clear rule for accepting a project.', 'They show where the danger lies. The board must weigh it.'),
  fact('Chances are not needed for a sensitivity test.', 'A sensitivity test needs a chance for each value of each factor.', 'It only asks how far a factor may go.'),
  fact('An expected NPV of the scenarios can be found only if each case has a chance.', 'An expected NPV of the scenarios is always the NPV of the base case.', 'The base case is the most likely one or the plan, not the average.'),
  fact('A project with a loss in the worst case can still be a good one.', 'A project with a loss in the worst case must be refused.', 'It depends on how likely the case is and on whether the firm could bear the loss.'),
  fact('A factor that the firm can influence calls for control. One that it cannot influence may call for cover.', 'A factor that the firm cannot influence should be left out of the test.', 'The board needs to know such dangers too. Contracts or insurance may limit them.'),
  fact('Three scenarios are more useful if each one tells a story that could happen.', 'Three scenarios are more useful if each factor is simply moved by 10% up and down.', 'A story keeps the figures of a case in line with each other.'),
  fact('Different cases may lead to different decisions within the project.', 'In every scenario the firm must go on with the project exactly as planned.', 'In a bad case it may stop early. Leaving this out makes the case look worse than it is.'),
  fact('A sensitivity test is made before the decision to find weak estimates. It does not make them better.', 'A sensitivity test makes the estimates of a project more exact.', 'Better figures come from more research, and the test shows where research pays.'),
];

const match = matchTemplate({
  id: 'V11.match-factor-and-sum',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'To find how far a factor may move, the NPV is set against a sum. Match each factor with this sum.',
  heads: ['Factor', 'Sum or figure'],
  pairs: [
    ['Selling price, no tax', 'Present value of the sales receipts'],
    ['Number of units sold', 'Present value of the contribution'],
    ['Material cost per unit', 'Present value of the material costs'],
    ['Yearly net cash flow as a whole', 'Present value of the net cash flows'],
    ['Outlay, no tax', 'Outlay as planned'],
    ['Selling price, with tax', 'Present value of the sales receipts after tax'],
    ['Outlay, with tax', 'Outlay less the present value of the tax it saves'],
    ['Scrap value', 'Present value of the money from selling the machine'],
    ['Working capital set free at the end', 'Capital paid in less the present value of its return'],
  ],
  hints: ['Which money moves in step with the factor?'],
});

const FAULTS: Scene[] = [
  {
    stem: 'A report says: “The margin of the price is 4%, that of the wages 30%. So the price is a risk of 4% and the wages are a risk of 30%.” What is wrong?',
    correct: 'A smaller margin means more danger, and a margin is no chance',
    wrong: [
      err('Only the percentages: the two margins have to add up to 100%', 'Made up a rule.', 'Each margin is a distance of its own.', true),
      err('Nothing: wages can go wrong by 30% and are the larger danger', 'Took a wide margin for a danger.', 'Wages may rise by 30% before the NPV is nil. This is much room.'),
      err('Wages do not belong in a sensitivity test', 'Shut out a cost.', 'Each cash item can be tested.'),
    ],
    why: 'The margin tells how far a factor may move before the NPV is nil. At 4% the price has little room. How likely such a fall is has to be judged separately.',
  },
  {
    stem: 'A margin of 6% was found for the price and one of 9% for the oil that a plant burns. The price is fixed by a contract with the state. The price of oil moved by 25% last year. What should the board look at first?',
    correct: 'Oil, since it can easily move beyond its margin',
    wrong: [
      err('The price, since it has the smallest margin', 'Went by the margin alone.', 'The contract keeps the price where it is.', true),
      err('Both alike, since both margins are below 10%', 'Made up a limit.', 'What counts is how far each factor may really move.'),
      err('Neither, since both margins are above nil', 'Took a positive margin for safety.', 'Every project with a positive NPV has positive margins.'),
    ],
    why: 'Set the margin beside what may really happen. The price cannot move. Oil needs only 9% to end the NPV and has just moved by 25%.',
  },
  {
    stem: 'An analyst finds that the price may fall by 8% and the units by 14%. The report says: “If the price falls by 8% and the units fall by 14%, the NPV is nil.” What is right?',
    correct: 'Each change alone brings the NPV to nil; both together bring a loss',
    wrong: [
      err('Both together bring the NPV to nil, as the report says', 'Read two single tests as one.', 'Each margin was found with everything else as planned.', true),
      err('Both together leave a positive NPV, since the changes offset each other', 'Took two bad changes for opposites.', 'Both hurt the project.'),
      err('Nothing can be said, since two factors never change together', 'Took a limit of the test for a fact of life.', 'They can change together. Then the NPV has to be worked out anew.'),
    ],
    why: 'A margin holds only as long as all other factors stay as planned. After the first change nothing is left for a second one.',
  },
  {
    stem: 'In a firm’s “best case” the price is at its highest, the number of units at its highest and the cost at its lowest. A director doubts it. Which doubt is the strongest?',
    correct: 'A high price and a high number of units seldom go together',
    wrong: [
      err('A best case is never needed, since good news does no harm', 'Dropped half of the picture.', 'The board also wants to see what can be gained.', true),
      err('A best case must have a chance of 50%', 'Made up a rule.', 'A chance can be any share. It has to be judged.'),
      err('Costs may not be changed in a scenario', 'Mixed it up with a test of one factor.', 'In a scenario all factors may change.'),
    ],
    why: 'A scenario should tell a story that can happen. A higher price usually costs some buyers, so the two highest figures do not fit together.',
  },
  {
    stem: 'A plan has an NPV of ₹ 12 crore. In the worst case it is −₹ 40 crore, with a chance of 10%. The firm’s own funds are ₹ 35 crore. What follows?',
    correct: 'The loss could ruin the firm, so the plan must be changed first',
    wrong: [
      err('Accept, since the NPV of the plan is positive', 'Looked at the plan alone.', 'A loss of ₹ 40 crore would use up all funds.', true),
      err('Accept, since a chance of 10% may be left out', 'Rounded a danger away.', 'One case in ten is not rare, and the harm would be final.'),
      err('Refuse, since a plan with a loss in any case is never taken', 'Asked for certainty.', 'Nearly every plan has a bad case. It matters whether the firm can bear it.'),
    ],
    why: 'Scenario analysis shows whether the firm can live with the bad case. Here it cannot. A cover against the loss, a partner or a smaller plant could help.',
  },
  {
    stem: 'A test moves each factor by 10%. The outlay changes the NPV by ₹ 9 lakh, the cost of capital by ₹ 5 lakh, the units by ₹ 16 lakh. The NPV of the plan is ₹ 12 lakh. What can be said?',
    correct: 'Only a fall in units of 10% would bring the NPV below nil',
    wrong: [
      err('A rise of the outlay by 10% would bring the NPV below nil', 'Did not compare with the NPV.', '₹ 12 lakh − ₹ 9 lakh leaves ₹ 3 lakh.', true),
      err('None of the changes brings the NPV below nil', 'Overlooked the units.', '₹ 12 lakh − ₹ 16 lakh is a loss of ₹ 4 lakh.'),
      err('The units have the widest margin', 'Took a strong effect for a wide margin.', 'The stronger the effect, the smaller the margin.'),
    ],
    why: 'Compare each effect with the NPV of ₹ 12 lakh. Only ₹ 16 lakh is larger. The units have a margin of 12 ÷ 16 × 10% = 7.5%.',
  },
  {
    stem: 'A project has an NPV of ₹ 3 lakh. Its scrap value in year 10 has a margin of 85%. A manager wants to spend ₹ 1 lakh on a study to estimate the scrap value better. What is the best advice?',
    correct: 'Do not: a large error here would not turn the decision',
    wrong: [
      err('Do it: a margin of 85% shows a very uncertain estimate', 'Took the margin for a doubt about the figure.', 'It says how much the value may fall before the NPV is nil.', true),
      err('Do it: every estimate should be checked at the same cost', 'Spread the effort evenly.', 'Research pays where a small error would turn the decision.'),
      err('Do not: a scrap value never belongs in an NPV', 'Left out a cash flow.', 'It belongs there, with its small present value.'),
    ],
    why: 'The scrap value could fall by 85% and the project would still pay. Money for research is better spent on factors with small margins.',
  },
  {
    stem: 'One planner says: “Base case NPV ₹ 20 lakh, so on average we earn ₹ 20 lakh.” The worst case is −₹ 60 lakh with a chance of 30%, the best ₹ 40 lakh with 20%. What is the best reply?',
    correct: 'The average is nil, since the bad case pulls it down',
    wrong: [
      err('Right, since the base case is the most likely one', 'Took the most likely case for the average.', 'The other cases count as well, each with its chance.', true),
      err('The average is ₹ 18 lakh, since the base case counts with 50% and the best with 20%', 'Left out the worst case.', '0.3 × −₹ 60 lakh = −₹ 18 lakh belongs in the sum.'),
      err('An average cannot be found from three cases', 'Gave up too early.', 'With their chances it can.'),
    ],
    why: '0.3 × (−60) + 0.5 × 20 + 0.2 × 40 = −18 + 10 + 8 = 0. A base case above nil can hide an average of nil.',
  },
  {
    stem: 'A plant’s fuel cost and its selling price both follow the price of crude oil. A sensitivity test gives fuel a margin of 5%. The board is alarmed. What should the analyst add?',
    correct: 'Price and fuel rise together, so both should be tested at once',
    wrong: [
      err('Fuel can be left out, since the price makes up for it exactly', 'Took a link for a perfect balance.', 'How far one makes up for the other has to be worked out.', true),
      err('The margin of 5% should be doubled, since two factors are linked', 'Made up a rule.', 'The joint effect follows from the figures of both.'),
      err('Nothing, since a sensitivity test already contains all links', 'Trusted the test too far.', 'It moves fuel alone and leaves the price where it was.'),
    ],
    why: 'A test of one factor misses links. Here a scenario “crude oil up by 20%”, with both fuel and price changed, gives a truer picture.',
  },
  {
    stem: 'After a ranking of factors, the selling price has the smallest margin. Which step makes the project itself safer?',
    correct: 'Sign a contract at a fixed price with a large buyer',
    wrong: [
      err('Raise the price in the plan until its margin is large enough', 'Changed the estimate instead of the risk.', 'A figure on paper does not bind any buyer.', true),
      err('Leave the price out of the next report to the board', 'Hid the danger.', 'It is still there.'),
      err('Test the price again with a lower cost of capital', 'Chose a rate that makes the plan look better.', 'The danger of a lower price stays the same.'),
    ],
    why: 'The test points to the factor that needs action. A contract limits how far the price can fall. New figures on paper do not.',
  },
  {
    stem: 'Two projects have the same NPV of ₹ 10 lakh. For X the smallest margin is 2%, for Y it is 15%. Costs of capital and sizes are alike, and all estimates are equally uncertain. What can be said?',
    correct: 'Y can bear larger errors in its estimates, so it is the safer one',
    wrong: [
      err('X is better, since it is closer to its limits and earns more', 'Read a danger as a gain.', 'Both have the same NPV. X loses it with a change of 2%.', true),
      err('Both are equally risky, since the NPV is the same', 'Looked at the NPV only.', 'The same NPV can rest on firm or on shaky ground.'),
      err('Y has a chance of loss of 15%, X one of 2%', 'Took margins for chances.', 'They are distances to an NPV of nil.'),
    ],
    why: 'With the same doubt about all figures, small margins are used up more easily. The NPV alone does not show this.',
  },
  {
    stem: 'A project’s worst case has an NPV of −₹ 25 lakh. It supposes that the firm runs the plant at a loss for all eight years. The plant could be sold for a good price after year 2. What should be changed?',
    correct: 'The firm should sell the plant in this case once losses are clear',
    wrong: [
      err('Nothing, since a worst case must be as bad as possible', 'Made the case worse than it can be.', 'Nobody would run a plant at a loss for eight years if it could be sold.', true),
      err('The case should be dropped, since the plant can be sold', 'Threw out the danger.', 'There may still be a loss, only a smaller one.'),
      err('The sale price should be added to all three cases', 'Added a sale where the plant runs well.', 'In the good cases the firm keeps the plant.'),
    ],
    why: 'A scenario should contain what the firm would do in it. The right to sell limits the loss. The topic “Real options” shows what it is worth.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V11.method-for-the-question', conceptId: 'c6', difficulty: 'easy', cats: WAYS, items: QUESTIONS, ask: 'Which method answers this question best?', hints: ['Does one factor move, or a whole story, or everything at random? Or are there choices on the way?'] }),
  factTemplate({ id: 'V11.true-of-a-margin', conceptId: 'c1', difficulty: 'easy', about: 'the sensitivity of an NPV', ask: 'either', facts: MARGIN, hints: ['Margin = NPV ÷ the sum that moves with the factor.'] }),
  match,
  tfTemplate({ id: 'V11.tf-tax-rate-and-life', conceptId: 'c4', difficulty: 'medium', facts: AFTER_TAX, hints: ['What does the firm itself bear, and when?'] }),
  statementsTemplate({ id: 'V11.three-statements-on-the-limits', conceptId: 'c6', difficulty: 'complex', about: 'sensitivity and scenario analysis', facts: LIMITS, hints: ['How many factors move, and does anyone say how likely it is?'] }),
  sceneTemplate({ id: 'V11.what-the-board-should-hear', conceptId: 'c7', difficulty: 'complex', scenes: FAULTS, hints: ['What does a margin say, and what does it leave open?'] }),
].map((t) => twoMarks(t as Template));
