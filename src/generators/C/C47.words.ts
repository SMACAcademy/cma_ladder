/**
 * C47 word templates: what economic value added says (c1), its adjustments and the ways to raise it (c4), the
 * balanced scorecard (c5), its chain of causes (c6) and pay that depends on it (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const VALUE: Fact[] = [
  fact('Economic value added is what is left of operating profit after tax once all the capital has been paid for.', 'Economic value added is what is left of operating profit after tax once interest has been paid.', 'Shareholders’ money has a cost too, although no bill arrives for it.'),
  fact('A company can report a net profit and still have a negative economic value added.', 'A company that reports a net profit always has a positive economic value added.', 'The net profit may be smaller than what the shareholders could have earned elsewhere at the same risk.'),
  fact('The cost of equity is charged in economic value added, though it does not appear in the income statement.', 'The cost of equity is charged both in economic value added and in the income statement.', 'The accounts show interest as a cost, but not the return that shareholders expect.'),
  fact('Economic value added is an amount of money for a period.', 'Economic value added is a percentage of the capital employed.', 'It is a surplus in rupees. The percentage return on capital is a different measure.'),
  fact('Economic value added is a form of residual income with the profit taken after tax and some accounts adjusted.', 'Economic value added has nothing in common with residual income.', 'Both take a charge for capital off the profit.'),
  fact('If a firm earns exactly its cost of capital, its economic value added is nil.', 'If a firm earns exactly its cost of capital, its economic value added equals its profit.', 'The charge for capital then uses up the whole operating profit after tax.'),
  fact('Two firms with equal operating profit after tax can differ in economic value added.', 'Two firms with equal operating profit after tax have equal economic value added.', 'One may need far more capital, or dearer capital, to earn the same profit.'),
  fact('A falling economic value added that is still positive means that less new value is created than before.', 'A falling economic value added that is still positive means that value is being destroyed.', 'Value is destroyed only when the figure is below nil.'),
];
const value = factTemplate({ id: 'C47.true-economic-value-added', conceptId: 'c1', difficulty: 'easy', about: 'economic value added', facts: VALUE, hints: ['Which costs does it charge that ordinary accounts leave out?'] });

// ---------------------------------------------------------------- c4

const drivers = classifyTemplate({
  id: 'C47.how-does-it-raise-value-added',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    run: { label: 'More profit from the capital already in use', means: 'That is so when operating profit after tax rises while the capital stays as it is.' },
    grow: { label: 'New capital that earns more than it costs', means: 'That is so when more money is put in and its return is above the cost of capital.' },
    free: { label: 'Capital set free from poor uses', means: 'That is so when money is taken out of assets that do not earn the cost of capital.' },
    fund: { label: 'A lower average cost of capital', means: 'That is so when the business stays as it is but its funds cost less.' },
  },
  ask: 'By which road does this step raise economic value added?',
  conventions: ['The cost of capital is 12% unless the step itself changes it. Look at the main effect.'],
  hints: ['Does the step change the profit, the amount of capital or the price of capital?'],
  items: [
    item('A laundry changes its night shift so that the same machines wash 15% more linen.', 'run', 'grow', 'No new money is put in, and profit rises.'),
    item('A dairy cuts the milk it spills from 4% to 1%.', 'run', 'free', 'Less waste means more profit from the same plant.'),
    item('A school-bag maker finds that a small price rise loses no customers, and keeps it.', 'run', 'fund', 'Each bag now leaves more profit, and nothing else changes.'),
    item('A bus company spends ₹ 40,00,000 on new routes that will earn 17% a year after tax.', 'grow', 'run', 'The new money earns 17% and costs 12%.'),
    item('A clinic buys a scanner whose yearly profit after tax will be 20% of its price.', 'grow', 'run', 'Capital grows, but it earns more than its charge.'),
    item('A sweet maker opens a second shop with fresh capital. It earns 15% after tax.', 'grow', 'free', 'The added profit is larger than the added charge.'),
    item('A steel trader sells a warehouse that earned 5% on its value and pays the money back to investors.', 'free', 'fund', 'The charge falls by 12% of the value, and the profit by only 5%.'),
    item('A garage cuts its stock of spare parts by half without losing any job, and repays funds with the money.', 'free', 'run', 'Less capital is tied up, so the charge is smaller.'),
    item('A publisher closes a magazine that earned 3% on the capital locked up in it, and recovers that capital.', 'free', 'grow', 'The capital was earning less than it cost.'),
    item('A firm with hardly any debt replaces some equity by a cheap loan, and the risk to its owners stays modest.', 'fund', 'free', 'After tax the loan costs less than equity, so the average falls. The business itself is unchanged.'),
    item('Better credit standing lets a company replace a 13% loan by one at 9%.', 'fund', 'run', 'The same capital is used, but part of it now costs less.'),
    item('A firm issues bonds at 8% to repay costlier loans of the same amount.', 'fund', 'grow', 'No capital is added. Only its price changes.'),
  ],
});

const ADJUST: Fact[] = [
  fact('Research that will pay off for years is often added back to profit and treated as an investment.', 'Research that will pay off for years is always charged in full against the profit of one year when finding economic value added.', 'Charging it at once makes managers cut it just when they want a good figure.'),
  fact('When research is treated as an investment, the capital employed goes up as well.', 'When research is treated as an investment, the capital employed goes down.', 'What is no longer an expense becomes an asset, and it has to earn its cost.'),
  fact('If a firm spends the same on research every year, the adjusted profit is in time the same as the reported one.', 'If a firm spends the same on research every year, the adjusted profit always stays above the reported one.', 'After some years the parts written off add up to the spending of the year. Only the capital then stays larger.'),
  fact('Interest is added back, net of tax, when the start is made from net profit.', 'Interest is never added back when the start is made from net profit.', 'The capital charge already pays the lenders. Without the addition they would be paid twice.'),
  fact('Many adjustments make economic value added harder to explain to the staff.', 'The more adjustments are made, the easier economic value added is to explain to the staff.', 'Firms therefore keep to a few that matter.'),
  fact('A project adds to economic value added if its return after tax is above the cost of capital.', 'A project adds to economic value added only if its return after tax is above the present return of the firm.', 'The charge is made at the cost of capital, not at the rate now being earned.'),
  fact('Selling an asset at book value raises economic value added if it earned less than the cost of capital.', 'Selling an asset at book value always lowers economic value added, because its earnings are lost.', 'The charge falls by more than the profit does.'),
  fact('A part of the firm that has its own profit and capital can be made an EVA centre.', 'Only a whole company can work out its economic value added.', 'Divisions, products and even large customers can be measured, if their profit and capital can be told apart.'),
  fact('Economic value added of one year can still tempt managers to put off useful spending.', 'Economic value added of one year leaves managers no reason to put off useful spending.', 'It covers a single year. Spending whose gains come later still lowers it now, unless accounts are adjusted.'),
];
const adjustments = statementsTemplate({ id: 'C47.three-statements-on-adjustments', conceptId: 'c4', difficulty: 'medium', about: 'working with economic value added (EVA)', facts: ADJUST, hints: ['Ask for each step what happens to the profit and what happens to the charge.'] });

// ---------------------------------------------------------------- c5

const perspectives = classifyTemplate({
  id: 'C47.which-perspective',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    fin: { label: 'Financial perspective', means: 'It looks at results for the owners, in money or returns.' },
    cus: { label: 'Customer perspective', means: 'It looks at the firm through the eyes of those who buy.' },
    pro: { label: 'Internal process perspective', means: 'It looks at how well the work inside the firm is done.' },
    learn: { label: 'Learning and growth perspective', means: 'It looks at the skills, systems and spirit from which later gains will come.' },
  },
  ask: 'To which perspective of the balanced scorecard does this measure belong first of all?',
  hints: ['Who feels it first: the owners, the buyers, those who run the work, or the staff who learn?'],
  items: [
    item('Economic value added of the year', 'fin', 'pro', 'It states the surplus for the owners in rupees.'),
    item('Growth in operating profit over last year', 'fin', 'cus', 'Profit is a result for the owners.'),
    item('Cash flow from operations', 'fin', 'pro', 'It is a figure of money taken from the accounts.'),
    item('Share of buyers who come back within a year', 'cus', 'fin', 'Coming back is a decision of the buyer.'),
    item('Complaints per 1,000 bills', 'cus', 'pro', 'It shows how the firm looks from outside.'),
    item('Rating given by guests of a hotel after their stay', 'cus', 'learn', 'The guests judge the service.'),
    item('Pieces that pass inspection at the first try', 'pro', 'cus', 'It measures the quality of the work inside, before the buyer sees anything.'),
    item('Hours from receiving material to finishing the product', 'pro', 'cus', 'It measures the speed of the firm’s own work.'),
    item('Machine hours lost through breakdowns', 'pro', 'learn', 'It shows how smoothly the works run.'),
    item('Share of the staff who have learnt a second job', 'learn', 'pro', 'New skills are the ground for later gains.'),
    item('Yearly survey of how content the staff are', 'learn', 'cus', 'Willing people are needed before anything else can improve.'),
    item('Suggestions from the staff that were put to use', 'learn', 'pro', 'It shows how well the firm learns from its own people.'),
  ],
});

const questions = matchTemplate({
  id: 'C47.match-scorecard-words',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Match each part of a balanced scorecard with its meaning.',
  heads: ['Part', 'Meaning'],
  pairs: [
    ['Objective', 'What the firm wants to reach, such as “be the most punctual courier”'],
    ['Measure', 'The figure by which progress is read, such as the share of parcels on time'],
    ['Target', 'The level to be reached by a date, such as 97% by March'],
    ['Initiative', 'The project that will bring the change, such as new route software'],
    ['Lead indicator', 'A figure that moves early and points to later results'],
    ['Lag indicator', 'A figure that shows the outcome of what was done before'],
    ['Strategy map', 'A drawing of how aims in one perspective support those in another'],
  ],
  hints: ['Is it the aim, the yardstick, the level or the work to be done?'],
});

const innerProcess = classifyTemplate({
  id: 'C47.which-inner-process',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    innovate: { label: 'Innovation process', means: 'That covers finding out what buyers need and developing new goods or services for them.' },
    operate: { label: 'Operations process', means: 'That covers making and delivering the goods and services that the firm already has.' },
    service: { label: 'Service after the sale', means: 'That covers help for the buyer once the goods have been handed over, such as repairs.' },
    other: { label: 'None: it belongs to another perspective', means: 'That covers results for owners, the views of buyers, and the skills and spirit of the staff.' },
  },
  ask: 'The internal process perspective covers three processes. To which of them does this measure belong?',
  hints: ['Does it happen before the goods exist, while they are made and delivered, or after the sale?'],
  items: [
    item('Months from the idea for a mixer to its first sale', 'innovate', 'operate', 'The time measures how fast a new product is developed.'),
    item('Number of new flavours tested by a biscuit maker in a year', 'innovate', 'operate', 'Testing new flavours is development, not daily baking.'),
    item('Patents applied for by a maker of batteries', 'innovate', 'other', 'A patent protects something that the firm has newly developed.'),
    item('Metres of cloth wasted for each 1,000 shirts', 'operate', 'service', 'Waste arises while the present goods are made.'),
    item('Cost of making one bicycle', 'operate', 'other', 'The figure shows how well the present work is done inside the firm.'),
    item('Orders that leave the works on the planned day', 'operate', 'service', 'Dispatch of present goods is a part of operations.'),
    item('Hours until a broken lift is running again', 'service', 'operate', 'The lift has been sold, and the buyer needs help.'),
    item('Repairs under guarantee that hold at the first visit', 'service', 'operate', 'Repairs come after the goods have been handed over.'),
    item('Days needed to settle a claim for a refund', 'service', 'operate', 'A refund is dealt with after the sale.'),
    item('Share of buyers who recommend the firm to friends', 'other', 'service', 'It shows what buyers think: the customer perspective.'),
    item('Days of training for each worker in a year', 'other', 'operate', 'Skills belong to the learning and growth perspective.'),
    item('Growth of sales over last year', 'other', 'innovate', 'It is a result for the owners: the financial perspective.'),
  ],
});

// ---------------------------------------------------------------- c6

const CHAIN: Fact[] = [
  fact('Every measure on a good scorecard is linked by cause and effect to the strategy.', 'A good scorecard holds as many measures as the firm can collect.', 'A long list hides what matters. Each measure should be a step towards the aims of the firm.'),
  fact('Hours of training are a lead indicator, and the profit of the year is a lag indicator.', 'Hours of training are a lag indicator, and the profit of the year is a lead indicator.', 'Training comes first and shows in the profit much later.'),
  fact('A balanced scorecard keeps financial measures and adds others to them.', 'A balanced scorecard replaces financial measures by others.', 'In a business, the other three perspectives should in the end lead to financial results.'),
  fact('Two firms with different strategies need different scorecards.', 'One standard scorecard fits all firms of the same trade.', 'A firm that sells cheaply and one that sells the finest quality must watch different things.'),
  fact('If better service does not lead to better profit in time, the firm should question the link that it assumed.', 'If better service does not lead to better profit in time, the firm should stop measuring profit.', 'The chain of causes is an assumption about the business. Results may prove it wrong.'),
  fact('A scorecard can be passed down, so that departments have measures of their own that support those of the firm.', 'A scorecard is only for the board, and departments should not have one.', 'People can act only on what they influence, so the aims are broken down step by step.'),
  fact('In a public hospital the needs of those served may stand at the top of the scorecard, above money.', 'In a public hospital the financial perspective must stand at the top of the scorecard.', 'For bodies that do not work for profit, money is a means. The service is the aim.'),
  fact('Managers must often accept a trade-off between measures, and the scorecard makes it visible.', 'A balanced scorecard makes sure that all measures improve together.', 'Shorter delivery times, for example, may cost money at first.'),
  fact('Measures that are hard to put in figures, such as the spirit of the staff, can still have a place on the scorecard.', 'Only figures from the books of account may be used on the scorecard.', 'Surveys and counts are used where the accounts say nothing.'),
];
const chain = tfTemplate({ id: 'C47.tf-chain-of-causes', conceptId: 'c6', difficulty: 'medium', facts: CHAIN, hints: ['Think of the scorecard as the story of how the firm means to succeed.'] });
const chainFacts = factTemplate({ id: 'C47.false-about-scorecards', conceptId: 'c6', difficulty: 'easy', about: 'the balanced scorecard', ask: 'either', facts: CHAIN, hints: ['Think of the scorecard as the story of how the firm means to succeed.'] });

const BREAKS: Scene[] = [
  {
    stem: 'A courier firm trained all its drivers. Parcels now arrive on time in 98% of cases, against 90% before. Yet customers are no happier and do not come back more often. Where does the chain of causes break?',
    correct: 'Between internal process and customer',
    wrong: [
      err('Between learning and internal process', 'Doubted the training.', 'The training did its work: parcels come on time.', true),
      err('Between customer and financial', 'Looked too far down the chain.', 'The customers have not reacted at all, so nothing can reach the profit.'),
      err('It does not break: more time is needed', 'Took every failure as a delay.', 'Customers notice punctual parcels at once. They seem to care about something else, such as price or damage.'),
    ],
    why: 'Better work has not made customers happier. The firm has improved something that its customers do not value much.',
  },
  {
    stem: 'A chain of salons pays more for training. Its stylists now know the new cuts, but waiting times and mistakes are the same as before. Where does the chain of causes break first?',
    correct: 'Between learning and internal process',
    wrong: [
      err('Between internal process and customer', 'Looked one step too far.', 'The work itself has not improved, so customers have nothing to react to.', true),
      err('Between customer and financial', 'Began at the end of the chain.', 'The first link that fails is the one to mend first.'),
      err('Before learning: the training failed', 'Read the scene as failed training.', 'The stylists did learn the new cuts.'),
    ],
    why: 'New skills are there, but they do not show in the work. Perhaps the training did not deal with what causes waiting and mistakes.',
  },
  {
    stem: 'A furniture shop won a prize for service. Its customers are delighted and buy again and again. Its profit falls all the same, because free delivery and repairs cost more than the extra sales bring. Where does the chain break?',
    correct: 'Between customer and financial',
    wrong: [
      err('Between internal process and customer', 'Looked at a link that holds.', 'The service reaches the customers, and they reward it by coming back.', true),
      err('Between learning and internal process', 'Looked at the start of the chain.', 'Nothing in the scene shows a lack of skill.'),
      err('Nowhere: happy customers are the final aim', 'Forgot the last perspective.', 'In a business, happy customers should in the end bring a profit.'),
    ],
    why: 'Customers are pleased, but each sale costs too much. The firm must choose which service its customers would pay for.',
  },
  {
    stem: 'A maker of water filters wants more repeat orders. It thinks that staff who know the product answer calls better, and that good answers bring customers back. Which measure would warn it **earliest** that the plan is not working?',
    correct: 'Staff who pass the product test',
    wrong: [
      err('Calls answered fully at the first try', 'Took the second link as the first.', 'It moves only after the staff have learnt the product.', true),
      err('Customers who order again within a year', 'Chose the aim itself.', 'It shows the outcome, months later.'),
      err('Profit from repeat orders in the year', 'Chose a lag indicator.', 'It is the last of all to move.'),
    ],
    why: 'The chain runs from knowledge to calls, to repeat orders, to profit. The first link gives the first warning.',
  },
  {
    stem: 'A hotel group measures 46 things every month: 41 from the accounts, 3 from guests, 2 from the staff. The board calls it a balanced scorecard. What is the main objection?',
    correct: 'Too many measures, and nearly all financial',
    wrong: [
      err('Too few measures for so large a group', 'Took a long list as a good one.', 'With 46 measures nobody knows what matters.', true),
      err('Measures from guests do not belong there', 'Left out a perspective.', 'The customer perspective is one of the four.'),
      err('It should be drawn up once a year only', 'Objected to the rhythm.', 'Monthly reports are common and useful.'),
    ],
    why: 'It is neither balanced nor focused. A few measures in each perspective, linked to the strategy, would say more.',
  },
  {
    stem: 'To cut costs, a phone company halves the time allowed for each service call. Calls per hour rise by 40%. Six months later more customers leave than ever before. What would a balanced scorecard have shown?',
    correct: 'A gain in process bought with a loss in customers',
    wrong: [
      err('A gain in both process and customer measures', 'Took faster calls as better service.', 'Customers wanted their problem solved, not a short call.', true),
      err('A loss in process measures from the first month', 'Expected the wrong measure to warn.', 'Calls per hour rose, so the process measure looked fine.'),
      err('Nothing useful, as the loss came months later', 'Forgot the lead indicators.', 'Ratings and unsolved calls would have fallen long before customers left.'),
    ],
    why: 'One perspective alone looked fine. Side by side, the four show that one was improved at the cost of another.',
  },
  {
    stem: 'A bakery chain lists these aims: bake with fewer rejects; raise profit; teach every baker the new ovens; sell fresher bread. In what order do they form a chain of causes?',
    correct: 'Teach, fewer rejects, fresher bread, profit',
    wrong: [
      err('Teach, fresher bread, fewer rejects, profit', 'Put the customer before the process.', 'Good baking comes first. Then the customer notices it.', true),
      err('Profit, teach, fewer rejects, fresher bread', 'Began with the result.', 'Profit is the outcome of the other three.'),
      err('Fewer rejects, teach, fresher bread, profit', 'Put the process before the skill.', 'Bakers must know the ovens before rejects can fall.'),
    ],
    why: 'Skill improves the work, better work pleases the customers, and pleased customers bring profit: learning, process, customer, financial.',
  },
  {
    stem: 'Two airlines draw up scorecards. Airline K sells the cheapest seats. Airline L sells comfort to business travellers. Which measure belongs on the scorecard of K rather more than on that of L?',
    correct: 'Minutes that a plane stands between two flights',
    wrong: [
      err('Rating of meals by passengers', 'Chose a measure for comfort.', 'Buyers of the cheapest seats do not come for the food.', true),
      err('Space between the rows of seats', 'Chose a measure for comfort.', 'More space means fewer seats, which works against low fares.'),
      err('Hours of training in personal service', 'Chose a measure for comfort.', 'Personal service is what L sells.'),
    ],
    why: 'Low fares are possible only if each plane flies as many hours as it can. The measures must fit the strategy.',
  },
];
const breaks = sceneTemplate({ id: 'C47.where-the-chain-breaks', conceptId: 'c6', difficulty: 'complex', scenes: BREAKS, hints: ['The usual chain is learning and growth, internal process, customer, financial.', 'Follow the scene link by link, and keep the aim of the firm in mind.'] });

// ---------------------------------------------------------------- c7

const PAY: Fact[] = [
  fact('Variable pay rises and falls with results, while basic salary does not.', 'Variable pay is another name for a yearly rise in basic salary.', 'A bonus must be earned again each year. A rise in salary stays for good.'),
  fact('Bonuses based on several perspectives make it harder to win by neglecting customers or staff.', 'Bonuses based on several perspectives make managers care about profit alone.', 'What is lost on one measure shows up in the total.'),
  fact('Below the threshold of a bonus plan, no bonus is paid.', 'Below the threshold of a bonus plan, half of the target bonus is paid.', 'The threshold is the least result that earns anything.'),
  fact('A cap on the bonus may tempt a manager to stop trying, or to move sales to next year, once it is reached.', 'A cap on the bonus makes managers try harder once it is reached.', 'Beyond the cap, more effort brings the manager nothing this year.'),
  fact('The weights in a bonus plan tell managers what the firm values most.', 'The weights in a bonus plan have no effect on what managers do.', 'People put their effort where the points are.'),
  fact('Linking pay to a new scorecard at once is risky, because its measures have not been tested.', 'Pay should be linked to a new scorecard at once, before its measures have been tested.', 'If a measure is wrong or can be manipulated, the firm pays for the wrong things.'),
  fact('A manager should be paid by results that the manager can influence.', 'A manager should be paid by results whether or not the manager can influence them.', 'Pay for luck, or for the work of others, does not guide effort.'),
  fact('Holding back a part of each bonus lets a later bad year count as well.', 'Paying each bonus out in full at once makes a later bad year count as well.', 'Money that is already paid out can hardly be called back.'),
];
const pay = factTemplate({ id: 'C47.true-variable-pay', conceptId: 'c7', difficulty: 'easy', about: 'bonus plans and variable pay', facts: PAY, hints: ['Think of how a sensible manager would react to the plan.'] });

const PLANS: Scene[] = [
  {
    stem: 'A bank pays its branch heads a bonus for each new account opened. Thousands of accounts are opened for people who never use them. Which change goes to the root of the trouble?',
    correct: 'Reward accounts that are still in use after a year',
    wrong: [
      err('Raise the bonus for each new account', 'Made the wrong signal stronger.', 'More of the same would bring still more unused accounts.', true),
      err('Raise the number of accounts to be opened', 'Kept the faulty measure.', 'A higher target makes the pressure greater, not the accounts better.'),
      err('Pay the bonus each month and not each year', 'Changed only the date of payment.', 'The branch heads would still be paid for accounts that nobody uses.'),
    ],
    why: 'People do what is counted. The measure must stand for what the bank really wants: customers who use it.',
  },
  {
    stem: 'The bonus of a factory head depends only on output. Output is up 12%, but rejects have doubled and two skilled foremen have left. What does this show about the plan?',
    correct: 'It pays for one result and ignores the harm to others',
    wrong: [
      err('It sets the target for output too low', 'Looked at the level of the target.', 'A higher target for output would make the rejects worse.', true),
      err('It works, as output is what a factory is for', 'Accepted the single measure.', 'Rejected goods and lost skill cost the firm more than extra pieces bring.'),
      err('It should pay the foremen and not the head', 'Changed who is paid, not what for.', 'The same measure would lead the foremen the same way.'),
    ],
    why: 'With measures from several perspectives, the loss in quality and in staff would have cost the head some of the bonus.',
  },
  {
    stem: 'A firm gives its cooks a bonus that depends on the economic value added of the whole group of 60 hotels. The cooks say that it does not change how they work. What is the best explanation?',
    correct: 'They hardly influence the figure that is measured',
    wrong: [
      err('Economic value added is not a financial measure', 'Named a fault that is not there.', 'It is a financial measure. The trouble is its distance from the kitchen.', true),
      err('Cooks do not react to money at all', 'Blamed the people.', 'They may well react to a measure of their own work.'),
      err('The bonus should be paid as a fixed amount', 'Took away the link to results.', 'A fixed amount would say nothing about their work either.'),
    ],
    why: 'One kitchen cannot move the result of 60 hotels. Waste, taste or the rating of guests would be closer to the cooks.',
  },
  {
    stem: 'A sales head reaches the maximum bonus in January. The year ends in March. In February the head asks customers to send their orders in April. Which feature of the plan causes this?',
    correct: 'The cap on the bonus',
    wrong: [
      err('The threshold of the bonus', 'Chose the wrong end of the scale.', 'The threshold matters to those who have hardly sold anything.', true),
      err('The weight of customer measures', 'Looked at a feature that the scene does not name.', 'Nothing in the scene depends on weights.'),
      err('The basic salary of the head', 'Looked outside the plan.', 'The salary is the same in February and April.'),
    ],
    why: 'More sales now bring no more bonus, and the same sales count again next year. The cap makes waiting pay.',
  },
  {
    stem: 'A company wants a manager’s effort for profit, for service and for the training of staff. It can give only one of these bonus plans. Which one fits best?',
    correct: 'Bonus on a weighted score, each part above a minimum',
    wrong: [
      err('Bonus on profit, with a prize for service now and then', 'Kept a single measure.', 'Training is left out, and service hardly counts.', true),
      err('Bonus on whichever of the three turns out best', 'Let the manager choose.', 'The manager could neglect two of the aims.'),
      err('Equal bonus for all managers of the company', 'Cut the link between pay and results.', 'Nobody would gain by doing better in any of the three.'),
    ],
    why: 'Weights show how much each aim counts, and the minimum stops a manager from giving up one of them.',
  },
  {
    stem: 'A town library wants to pay its head partly by results. It is not run for profit. Which measure should have the largest weight?',
    correct: 'Residents who use the library in a year',
    wrong: [
      err('Surplus of income over cost', 'Used the measure of a business.', 'The library is there to serve, not to earn. Cost matters only as a limit.', true),
      err('Fines collected for late books', 'Chose a measure that rewards bad service.', 'The head could raise it by making it hard to return books.'),
      err('Number of books on the shelves', 'Counted what is there, not what it does.', 'Books that nobody reads serve no one.'),
    ],
    why: 'For a body that serves the public, the aim itself, use by residents, comes first. Money is a means.',
  },
  {
    stem: 'Two bonus plans cost a firm the same this year. Plan M adds 8% to the basic salary for good. Plan N pays 8% of salary once, for this year’s results. Why might the firm prefer N?',
    correct: 'Next year’s bonus has to be earned again',
    wrong: [
      err('Plan N is cheaper in the first year', 'Overlooked what the question says.', 'Both cost the same this year.', true),
      err('Plan M pays nothing for this year’s results', 'Misread plan M.', 'M may also reward this year. Its trouble is that it goes on for ever.'),
      err('Plan N raises the pension of the staff', 'Exchanged the two plans.', 'Payments that depend on basic salary rise under M, not under N.'),
    ],
    why: 'A rise in salary is paid every year whatever the results. A single payment keeps the link between pay and results alive.',
  },
  {
    stem: 'A division head is paid by this year’s economic value added alone. In March the head cancels a course for sales staff, to be held that month, that would pay off next year. Which change to the plan deals with this best?',
    correct: 'Treat training as an investment and pay part of the bonus later',
    wrong: [
      err('Use net profit in place of economic value added', 'Changed to a measure with the same fault.', 'Net profit also rises when a course is cancelled.', true),
      err('Raise the share of value added that is paid out', 'Made the temptation larger.', 'The head would gain even more by cancelling the course.'),
      err('Leave March out when the bonus is worked out', 'Moved the problem.', 'The head could cancel courses in February.'),
    ],
    why: 'If the course is written off over some years, cancelling it gains little this year. A bonus held back depends on next year as well.',
  },
];
const payScenes = sceneTemplate({ id: 'C47.what-the-bonus-plan-does', conceptId: 'c7', difficulty: 'complex', scenes: PLANS, hints: ['What would you do if you were paid by this plan?', 'What does the firm really want?'] });

export const wordTemplates: Template[] = [value, drivers, adjustments, perspectives, innerProcess, questions, chain, chainFacts, breaks, pay, payScenes].map((t) => twoMarks(t as Template));
