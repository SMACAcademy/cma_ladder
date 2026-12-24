/**
 * C29 templates, second half: the four stages of its history (c5), older and newer techniques (c6), the
 * functions of the management accountant (c7) and the changing role (c8).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c5

const stages = classifyTemplate({
  id: 'C29.which-stage',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    first: { label: 'First stage, up to 1950', means: 'In the first stage the aim was to find product cost and to control money.' },
    second: { label: 'Second stage, 1950 to 1965', means: 'In the second stage the aim was to give managers information for planning and control.' },
    third: { label: 'Third stage, 1965 to 1985', means: 'In the third stage the aim was to cut waste in the processes of the business.' },
    fourth: { label: 'Fourth stage, from 1985', means: 'In the fourth stage the aim is to create value through good use of resources.' },
  },
  ask: 'Which stage in the history of management accounting does this describe best?',
  hints: ['The focus moved from cost, to information, to waste, to value.'],
  items: [
    item('The main question is what one unit costs, and production is simple and driven by hand work.', 'first', 'second', 'Finding cost was the whole task.'),
    item('Products are few and much alike, so tracing material and labour to them is easy.', 'first', 'third', 'Simple goods and processes belong to the earliest stage.'),
    item('Accounting is seen as a technical task that finds costs and watches over money.', 'first', 'fourth', 'Cost finding and financial control mark the first stage.'),
    item('Accountants, as staff to the line managers, supply figures for plans and for control by responsibility.', 'second', 'first', 'Information for planning and control is the mark of this stage.'),
    item('Reports help managers to plan and to follow the firm’s own production, but say little about markets and rivals.', 'second', 'fourth', 'Information for planning and control came first here. The view outwards followed later.'),
    item('Rising world competition makes firms look for work that adds nothing and remove it.', 'third', 'second', 'Cutting waste of resources is the mark of this stage.'),
    item('Robots and computers in production let firms raise quality and cut cost at the same time.', 'third', 'first', 'New processes and the fight against waste came together at this stage.'),
    item('Value for customers and owners, and new ideas, are the test of how well resources are used.', 'fourth', 'third', 'Creating value goes beyond removing waste.'),
    item('Accounting looks at rivals, markets and strategy as well as at the firm itself.', 'fourth', 'second', 'The view outwards and ahead marks the latest stage.'),
  ],
});

const HISTORY: Fact[] = [
  fact('Each new stage added to the earlier ones; cost finding did not stop when planning began.', 'Each new stage put an end to the work of the stage before.', 'A firm today still finds costs, plans, cuts waste and creates value.'),
  fact('The focus moved from cost, to information for planning and control, to cutting waste, to creating value.', 'The focus moved from creating value, to cutting waste, to planning, to cost.', 'The view became wider with time, from the unit of product to the whole purpose of the firm.'),
  fact('In the second stage accountants acted as staff, giving line managers information.', 'In the second stage accountants took the place of line managers.', 'They advised and informed. Line managers went on deciding.'),
  fact('Large factories with many processes created the first need for cost information inside the firm.', 'The first need for cost information inside the firm came with the internet.', 'It goes back to the Industrial Revolution, when work was brought into factories.'),
  fact('By the 1980s critics said that methods had hardly changed for decades and no longer fitted new ways of production.', 'By the 1980s critics said that methods had changed so fast that nobody could follow them.', 'The criticism is known as the loss of relevance. It led to many of the newer techniques.'),
  fact('In the later stages managing resources became part of every manager’s work, and staff and line grew closer.', 'In the later stages accountants had less and less contact with other managers.', 'Information is now a resource used by all, and accountants work in teams with others.'),
  fact('Cutting waste and creating value are different: the second also asks what customers want.', 'Cutting waste and creating value are two names for the same aim.', 'A firm can work without waste and still make something that nobody wants.'),
  fact('Competition across borders was a main force behind the third stage.', 'The third stage came about because competition grew weaker.', 'Efficient firms abroad made others look hard at their own waste.'),
  fact('Early management accounting paid little attention to markets and rivals.', 'Early management accounting was mainly a study of markets and rivals.', 'Up to the second stage it looked at the firm’s own costs and production.'),
];
const history = factTemplate({ id: 'C29.true-of-its-history', conceptId: 'c5', difficulty: 'medium', about: 'the history of management accounting', facts: HISTORY, hints: ['Follow the change of focus from stage to stage.'] });
const historyStatements = statementsTemplate({ id: 'C29.statements-on-its-history', conceptId: 'c5', difficulty: 'complex', about: 'how management accounting has developed', facts: HISTORY, hints: ['Did the later stages replace the earlier ones?'] });

// ---------------------------------------------------------------- c6

const age = pickTemplate({
  id: 'C29.older-or-newer-technique',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    older: { label: 'Traditional technique', means: 'It has been in use since the first stages, and looks mainly at cost and at the firm itself.', chosen: 'Chose one of the older techniques.' },
    newer: { label: 'Contemporary technique', means: 'It came with later stages, and looks at quality, time, customers or strategy.', chosen: 'Chose one of the newer techniques.' },
  },
  asks: { older: 'Which of these is a traditional technique of management accounting?', newer: 'Which of these is a contemporary technique of management accounting?' },
  hints: ['Older techniques deal with cost and budgets inside the firm.'],
  items: [
    item('Budgeting', 'older', 'newer', 'Plans in figures belong to the long-used tools of planning and control.'),
    item('Standard costing', 'older', 'newer', 'Setting standards and finding variances goes back to the early stages.'),
    item('Marginal costing', 'older', 'newer', 'Splitting cost into fixed and variable is a long-used tool.'),
    item('Absorption costing', 'older', 'newer', 'Charging all production cost to units is among the oldest methods.'),
    item('Cost-volume-profit analysis', 'older', 'newer', 'Break-even study is a long-used tool for short-term decisions.'),
    item('Analysis of financial statements', 'older', 'newer', 'Ratios and trends drawn from the accounts have long been used.'),
    item('Balanced scorecard', 'newer', 'older', 'It sets customers, processes and learning beside money.'),
    item('Target costing', 'newer', 'older', 'It starts from the price that the market will pay.'),
    item('Value chain analysis', 'newer', 'older', 'It follows value from suppliers through to customers.'),
    item('Benchmarking', 'newer', 'older', 'It measures the firm against the best performers.'),
    item('Total quality management', 'newer', 'older', 'It makes quality the concern of everybody at every step.'),
    item('Kaizen costing', 'newer', 'older', 'It seeks small, steady improvements while the product is being made.'),
  ],
});

const ideas = matchTemplate({
  id: 'C29.match-technique-and-idea',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each technique with its main idea.',
  heads: ['Technique', 'Main idea'],
  hints: ['Begin with the technique you know best and rule out options.'],
  pairs: [
    ['Target costing', 'Cost must fit the price that buyers will pay'],
    ['Benchmarking', 'Compare the firm with the best performer'],
    ['Kaizen', 'Many small improvements, all the time'],
    ['Just in time', 'Make and receive goods only when they are needed'],
    ['Balanced scorecard', 'Look at money, customers, processes and learning together'],
    ['Theory of constraints', 'Work on the one point that holds everything up'],
    ['Life cycle costing', 'Add up all costs from design to withdrawal'],
    ['Value chain analysis', 'Follow the steps by which value reaches the customer'],
    ['SWOT analysis', 'Weigh strengths and weaknesses, openings and dangers'],
    ['Total quality management', 'Do the work right the first time, at every step'],
  ],
});

const TOOLS: Scene[] = [
  {
    stem: 'A maker of mixers knows that buyers will pay no more than ₹ 2,500 and wants a profit of ₹ 500. The product is still on the drawing board. Which technique fits best?',
    correct: 'Target costing: design the mixer to cost no more than ₹ 2,000',
    wrong: [
      err('Standard costing: compare the actual cost with a standard each month', 'Chose a tool for goods already in production.', 'Most of the cost is settled at the design stage. Later control can change little.', true),
      err('Absorption costing: add a share of all overhead and then a profit', 'Let cost decide the price.', 'Here the market has already set the price.'),
      err('Ratio analysis: study the profit ratios of the last five years', 'Looked at the past of the whole firm.', 'It says nothing about the design of this mixer.'),
    ],
    why: 'Price less desired profit gives the cost that may be allowed. This has to be reached while the design can still be changed.',
  },
  {
    stem: 'A garment works has ten sewing lines, but only one ironing table. Half-finished shirts pile up before it. Money for improvement is short. Which approach fits best?',
    correct: 'Theory of constraints: raise the output of the ironing table first',
    wrong: [
      err('Budgeting: allow every section 5% more money for the year', 'Spread the money over sections that do not hold up the work.', 'Faster sewing would only add to the pile before the table.', true),
      err('Benchmarking: compare the sewing lines with those of the best firm', 'Looked at a part that is not the problem.', 'Sewing is already faster than ironing.'),
      err('Life cycle costing: add up the cost of a shirt from design to end', 'Chose a tool for product planning.', 'The question is about flow through the works.'),
    ],
    why: 'Output of the whole works is limited by its slowest step. Money spent anywhere else brings no more finished shirts.',
  },
  {
    stem: 'A bank’s profit is at a record, but queues are longer, staff leave and the app often fails. The board sees only profit figures. Which technique would show the danger in time?',
    correct: 'Balanced scorecard: measure customers, processes and learning beside money',
    wrong: [
      err('Cash flow analysis: add a statement of cash to the profit figures', 'Added another measure in money.', 'Cash too may look good until customers begin to leave.', true),
      err('Marginal costing: divide the costs of the bank into fixed and variable', 'Chose a tool for short-term decisions on volume.', 'It would not show queues or failures of the app.'),
      err('Zero-based budgeting: ask each branch to justify all its spending', 'Chose a tool for spending.', 'It might cut cost, but would not warn the board.'),
    ],
    why: 'Profit reports the past. Service, processes and people point to the profit of coming years.',
  },
  {
    stem: 'A courier firm wants to know why a rival, well known as the best in the trade, delivers in one day what takes this firm two. Which technique fits best?',
    correct: 'Benchmarking: compare its own steps with those of the best performer',
    wrong: [
      err('Variance analysis: compare its delivery cost with its own budget', 'Compared the firm only with itself.', 'A firm can meet its own budget and still be slow.', true),
      err('Break-even analysis: find the number of parcels that covers its costs', 'Answered another question.', 'It says nothing about the time a parcel takes.'),
      err('Target costing: subtract the desired profit from the price of a parcel', 'Chose a tool for the cost of new products.', 'The question here is how the best performer works.'),
    ],
    why: 'A yardstick from outside shows what is possible. The aim is to learn how the best do it and then to do it.',
  },
  {
    stem: 'A washing machine sells well for four years. Spare parts must then be kept for ten more, and old machines taken back. Yearly reports show high profit in the early years. What gives the truest view of the product?',
    correct: 'Life cycle costing: set all its costs, early and late, against all its sales',
    wrong: [
      err('Marginal costing: take off only the variable cost of each machine sold', 'Left out the costs of design, spares and taking back.', 'These costs are caused by the product, although they do not vary with each unit.', true),
      err('Absorption costing: value the stock of machines at full production cost', 'Looked at stock in one period.', 'Costs after the last sale would still be missing.'),
      err('Yearly budgets: compare the profit of each year with its plan', 'Judged the product year by year.', 'The early years look good because the later costs are not there yet.'),
    ],
    why: 'Costs before the first sale and after the last may decide whether a product was worth making. Yearly reports cut the story into pieces.',
  },
  {
    stem: 'A car parts maker holds material for sixty days, “to be safe”. Much of it rusts or goes out of date. Its suppliers are close by and can be relied upon. Which approach fits best?',
    correct: 'Just in time: have suppliers deliver small lots as they are needed',
    wrong: [
      err('Absorption costing: add the cost of storing to the cost of each part', 'Charged the waste to the product and left it in place.', 'The material would go on rusting.', true),
      err('Budgeting: allow for the loss of material in next year’s plan', 'Planned for the waste and did not remove it.', 'A loss that can be prevented should not be built into the budget.'),
      err('SWOT analysis: list the strong and weak points of the firm', 'Chose a tool for broad strategy.', 'It may name the problem but does not deal with stock.'),
    ],
    why: 'Large stocks tie up money and hide problems. Near and dependable suppliers are just what makes small lots possible.',
  },
  {
    stem: 'A tea exporter earns little, though tea sells at a high price abroad. Growers, brokers, shippers, blenders and shops all take a part. The firm wants to know where it could earn more. Which technique fits best?',
    correct: 'Value chain analysis: see how much value and cost each step adds',
    wrong: [
      err('Standard costing: set a standard cost for each kilogram that is packed', 'Looked only at the firm’s own step.', 'The firm wants to compare its step with those before and after it.', true),
      err('Cost-volume-profit analysis: find how many tonnes must be exported', 'Took the present business as given.', 'The question is whether another step would earn more.'),
      err('Kaizen: improve the packing of the tea a little every month', 'Improved the present step without asking whether it is the right one.', 'Small gains in packing do not show where the value lies.'),
    ],
    why: 'The chain runs from grower to cup. Knowing where value arises shows whether the firm should blend, brand or sell by itself.',
  },
  {
    stem: 'A biscuit plant has made the same product for years. No large change is planned, but managers believe that workers know dozens of small ways to save. Which approach fits best?',
    correct: 'Kaizen: collect and carry out small improvements all through the year',
    wrong: [
      err('Target costing: set the cost of the biscuit before it is designed', 'Chose a tool for the design stage.', 'The product and its process have been settled for years.', true),
      err('Capital budgeting: plan a new plant with the latest machines', 'Answered with a large investment.', 'The managers are thinking of small steps with the present plant.'),
      err('Ratio analysis: compare the profit ratio with that of last year', 'Measured the result and did not look for improvement.', 'A ratio does not bring out what workers know.'),
    ],
    why: 'Steady small gains, found by the people who do the work, suit a product already in production.',
  },
];
const tools = sceneTemplate({ id: 'C29.which-technique-fits', conceptId: 'c6', difficulty: 'complex', scenes: TOOLS, hints: ['What is the real question of the firm: design, flow, quality, rivals or time?'] });

// ---------------------------------------------------------------- c7

const work = classifyTemplate({
  id: 'C29.function-of-the-accountant',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    plan: { label: 'Planning', means: 'Planning sets out in figures what the firm intends to do.' },
    control: { label: 'Controlling', means: 'Controlling compares results with plans and standards and follows up the gaps.' },
    coordinate: { label: 'Coordinating', means: 'Coordinating brings the plans and acts of departments into line with each other.' },
    outside: { label: 'Judging outside effects', means: 'This function studies how laws, policy and the economy may affect the firm.' },
    protect: { label: 'Protecting assets', means: 'This function guards assets through registers, checks and insurance.' },
  },
  ask: 'Which function of the management accountant is at work here?',
  hints: ['Is it about the plan, the gap, the fit between departments, the world outside, or the safety of assets?'],
  items: [
    item('The accountant prepares a forecast of sales and profit for the next three years.', 'plan', 'outside', 'Intentions for the future are being put into figures.'),
    item('Together with the managers, the accountant works out which projects the capital budget can hold.', 'plan', 'protect', 'Choosing projects ahead of time is planning.'),
    item('The accountant compares material used with the standard and asks for the reasons for the excess.', 'control', 'plan', 'Results are held against a standard and followed up.'),
    item('A monthly report shows which departments spent more than their budgets.', 'control', 'coordinate', 'The gap between plan and result is being watched.'),
    item('Sales plans 9,000 units but production only 7,000. The accountant brings both heads together before the budget is final.', 'coordinate', 'plan', 'The plans of two departments are being made to fit.'),
    item('The accountant sees that purchases are timed so that they suit both the production plan and the cash plan.', 'coordinate', 'control', 'Three plans have to work together.'),
    item('A new duty on imports is announced, and the accountant reports what it would do to costs.', 'outside', 'plan', 'The effect of a change in policy is being judged.'),
    item('The accountant explains to the board how a rise in interest rates would affect the firm.', 'outside', 'protect', 'The economy outside is the subject.'),
    item('A register of machines is kept, and each one is checked against it every year.', 'protect', 'control', 'The purpose is to see that no asset is lost.'),
    item('The accountant sees that stocks and buildings are insured for their full value.', 'protect', 'outside', 'Insurance guards the firm against loss of its assets.'),
  ],
});

const ACT: Scene[] = [
  {
    stem: 'The variance report shows that the paint shop overspent by ₹ 3 lakh. What should the management accountant do next?',
    correct: 'Look for the causes with the head of the shop, and report them with the figure',
    wrong: [
      err('Send the bare figure to the board, since figures speak for themselves', 'Stopped at the number.', 'The board cannot act on ₹ 3 lakh without knowing its cause.', true),
      err('Cut the budget of the paint shop by ₹ 3 lakh for the next year', 'Acted without knowing the cause and without authority.', 'The overspending may come from more output or dearer paint.'),
      err('Take the head of the shop off the job, as the result is so poor', 'Took a decision that belongs to the managers.', 'The accountant reports and advises.'),
    ],
    why: 'Reporting means finding the real reason and telling it to those who can act.',
  },
  {
    stem: 'Managers can now see all cost data on their own screens. A manager asks why the firm still needs a management accountant. What is the best answer?',
    correct: 'To explain what the figures mean and to help managers to use them',
    wrong: [
      err('To type the figures into the system each night', 'Described work that machines now do.', 'Collecting data is no longer the heart of the work.', true),
      err('To keep managers from seeing figures that they might not like', 'Turned the role into its opposite.', 'The accountant opens up information and does not hide it.'),
      err('To sign the yearly accounts, as the law requires', 'Mixed up the role with that of directors and auditors.', 'The role in question is inside the firm.'),
    ],
    why: 'When data are easy to get, the value lies in reading them well, asking the right question and supporting decisions.',
  },
  {
    stem: 'The marketing head and the production head each blame the other for large unsold stocks. What can the management accountant best contribute?',
    correct: 'One shared set of figures that links the sales plan with the production plan',
    wrong: [
      err('A ruling on which of the two heads is to blame for the stocks', 'Took the part of a judge.', 'It would not bring the plans together for the next quarter.', true),
      err('Two separate reports, so that each head sees only one side', 'Kept the departments apart.', 'The trouble arose because their plans did not meet.'),
      err('A higher value for the stocks, so that the profit looks better', 'Covered the problem up.', 'The goods would still be unsold.'),
    ],
    why: 'Coordination is one of the functions of the management accountant. A common plan shows where the two departments part ways.',
  },
  {
    stem: 'A new law will charge firms for each tonne of waste from next year. The works manager has not heard of it. What should the management accountant do?',
    correct: 'Estimate its effect on cost now, and tell the managers in time to act',
    wrong: [
      err('Enter the charge in the books when the first bill arrives', 'Waited until nothing could be done.', 'Waste can be cut only if managers know in time what it will cost.', true),
      err('Leave the matter to the lawyers, as it is not about accounting', 'Drew the work too narrowly.', 'The effect on cost is just what managers need to know.'),
      err('Add the charge to general overhead without a word', 'Hid a cost that could be managed.', 'Nobody would then try to reduce the waste.'),
    ],
    why: 'Judging the effect of changes outside the firm is part of the work, and it is of use only before they take effect.',
  },
  {
    stem: 'A director asks the management accountant to raise the sales forecast by 30%, so that a bank will lend more. There is no reason to expect such sales. What is the proper answer?',
    correct: 'Refuse, explain why, and offer a forecast with its assumptions stated',
    wrong: [
      err('Agree, since a forecast is only an opinion and cannot be false', 'Used uncertainty as an excuse.', 'A forecast known to have no basis misleads the bank.', true),
      err('Agree, but tell nobody outside who asked for the change', 'Joined in and hid it.', 'Silence does not make the figure honest.'),
      err('Raise it by 15%, as a fair middle way between the two views', 'Split the difference between true and false.', 'Half of an unfounded rise is still unfounded.'),
    ],
    why: 'Trust in the figures is the base of the profession. An honest forecast with clear assumptions serves the firm better, too.',
  },
  {
    stem: 'A firm plans a new product. The design team works alone and will pass the finished design to the accountant “for costing”. What should the accountant propose?',
    correct: 'To join the team now, as most of the cost is settled by the design',
    wrong: [
      err('To wait, since there are no actual costs to record as yet', 'Took costing for recording.', 'After the design is fixed, only a small part of the cost can still be changed.', true),
      err('To cost the design only after a year of production and sales', 'Went even further from the time of decision.', 'By then the costs will have been built in.'),
      err('To let the design team decide on prices and costs by itself', 'Stepped back from the task.', 'Designers need cost information while they choose.'),
    ],
    why: 'Costs are committed at the design stage long before they are spent. Early advice has the greatest effect.',
  },
  {
    stem: 'The board of a school trust has no member with training in accounts. It must choose between building a hostel and buying buses. How should the management accountant present the study?',
    correct: 'In plain words, with the main figures, the risks and what each choice means',
    wrong: [
      err('In full technical detail, so that nothing can be called missing', 'Protected the writer and not the reader.', 'The board could not follow it and would have to guess.', true),
      err('As a single figure for each choice, without any explanation', 'Went too far the other way.', 'The board must know on what the figures rest.'),
      err('By telling the board which choice to approve, and leaving out the other', 'Took the choice away from the board.', 'A fair study shows both sides, even if it ends in advice.'),
    ],
    why: 'Interpretation means putting figures into words that the reader can use. The decision stays with the board.',
  },
  {
    stem: 'A firm overpaid suppliers four times last year because one clerk ordered, received and paid for goods. What should the management accountant recommend?',
    correct: 'Split the three tasks among different people, and check payments to orders',
    wrong: [
      err('Allow for overpayments in next year’s budget as a normal cost', 'Accepted a loss that can be prevented.', 'A budget line does not stop the mistake or the theft.', true),
      err('Ask the same clerk to check the work a second time each week', 'Let people check themselves.', 'People seldom find, or report, their own mistakes.'),
      err('Pay all suppliers in cash, so that no bills are needed any more', 'Removed the evidence.', 'Cash without papers is even harder to control.'),
    ],
    why: 'Protecting assets rests on internal checks. Splitting duties means that one person’s mistake is seen by another.',
  },
];
const act = sceneTemplate({ id: 'C29.what-the-accountant-should-do', conceptId: 'c7', difficulty: 'medium', scenes: ACT, hints: ['The accountant informs, explains and advises. Others decide.'] });

// ---------------------------------------------------------------- c8

const forces = classifyTemplate({
  id: 'C29.which-change-outside',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    world: { label: 'Competition across borders', means: 'Trade across borders brings in strong rivals and opens new markets.' },
    life: { label: 'Shorter product lives', means: 'Products are replaced sooner, so there is less time to earn back their cost.' },
    computers: { label: 'Information technology', means: 'Computers give managers and buyers direct access to information.' },
    green: { label: 'Care for the environment', means: 'Law and public opinion ask firms to measure and reduce the harm they do to nature.' },
    free: { label: 'Deregulation and privatisation', means: 'Fixed prices and protected monopolies come to an end, so firms must know what earns money.' },
  },
  ask: 'Which change in the business world is mainly behind this?',
  hints: ['Look for the first cause and not for its effects.'],
  items: [
    item('Import duties fall, and a local tile maker now meets firms from four countries in its own town.', 'world', 'free', 'The new rivals come from abroad.'),
    item('A maker of valves must match the quality of the best firm anywhere, because its buyers can order from there.', 'world', 'computers', 'The market has become worldwide.'),
    item('A phone model is out of date after ten months, so its cost has to be right from the first day.', 'life', 'computers', 'There is little time to improve cost or to earn back the design.'),
    item('Models are replaced so quickly that being first to sell counts most, and firms spend more on research and design.', 'life', 'world', 'With so little time to sell a model, a late start cannot be made good.'),
    item('Managers call up costs on their own screens, and accountants spend their time on what the figures mean.', 'computers', 'free', 'Direct access to data has changed the work.'),
    item('Buyers compare twenty sellers in a minute before they order.', 'computers', 'world', 'It is the online market that lets them do so.'),
    item('A paper mill begins to report the water it uses, the waste it leaves and what both of them cost.', 'green', 'free', 'The harm to nature is being measured and managed.'),
    item('Investors ask a power company about its emissions and the safety of its people before they put in money.', 'green', 'world', 'Such questions belong to environmental, social and governance reporting.'),
    item('A telephone department that had no rivals becomes a company in an open market. For the first time it asks which services pay.', 'free', 'world', 'The end of its protected position made it look at its costs.'),
    item('Air fares are no longer fixed by the state, and airlines study the cost of every route.', 'free', 'life', 'Free prices make it vital to know one’s costs.'),
  ],
});

const TODAY: Fact[] = [
  fact('The role has moved from gathering and processing figures towards explaining them and supporting decisions.', 'The role has moved from supporting decisions back to gathering and processing figures.', 'Managers can call up data themselves. What they need is help in using it.'),
  fact('Strategic management accounting looks at markets and rivals as well as at the firm’s own costs.', 'Strategic management accounting leaves markets and rivals out of its reports.', 'A strategy is a plan to do better than others, so facts about others are needed.'),
  fact('With short product lives, cost has to be managed mainly at the design stage.', 'With short product lives, cost can be put right after some years of production.', 'The product may be off the market before such corrections bear fruit.'),
  fact('Customer satisfaction depends on cost, quality, reliability, delivery and new products.', 'Customer satisfaction depends on price alone.', 'A cheap product that comes late or breaks does not keep customers.'),
  fact('Environmental costs can be large, and nobody manages them while they lie hidden in overhead.', 'Environmental costs are always too small to be worth measuring.', 'Waste, water, energy and fines can add up to a large sum in many industries.'),
  fact('Controlling cost is still part of the work, but it is no longer the whole of it.', 'Controlling cost is no longer any part of the work.', 'Low cost allows better prices. Creating value for customers comes on top of it.'),
  fact('Assets such as brands, skills and software are hard to measure but too important to ignore.', 'Assets such as brands, skills and software need no attention, as they cannot be touched.', 'They make up a growing part of the worth of many firms.'),
  fact('The accountant now works in teams with designers, sellers and engineers.', 'The accountant now works apart from other departments, so as to stay neutral.', 'Good support for a decision needs an understanding of the business.'),
];
const today = statementsTemplate({ id: 'C29.statements-on-the-role-today', conceptId: 'c8', difficulty: 'complex', about: 'the management accountant today', facts: TODAY, hints: ['What has been added to the role, and what has stayed?'] });

export const roleTemplates: Template[] = [stages, age, work, history, ideas, act, forces, historyStatements, tools, today].map((t) => twoMarks(t as Template) as Template);
