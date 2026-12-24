/** K07 word templates: where a cost goes, the parts of the box score, principles and tools, and reports that mislead a lean firm. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

// ---------------------------------------------------------------- c2

const STREAM: Fact[] = [
  fact('A value stream takes in all steps from the order of a customer to the payment.', 'A value stream takes in only the machines of one department.', 'Sales, buying, making, sending and billing for one family of products belong together.'),
  fact('All costs of a value stream are treated as its direct costs.', 'Only material counts as a direct cost of a value stream.', 'Pay, machines, repairs and space of the stream are not spread by hours. They belong to it as a whole.'),
  fact('Costs of a value stream are usually added up each week.', 'Costs of a value stream are usually added up once a year.', 'People can act on a figure of last week. After a year, nobody remembers the cause.'),
  fact('Business-sustaining costs stay outside the value streams.', 'Business-sustaining costs are spread over the value streams by hours.', 'The people in a stream cannot change the cost of the board or of the yearly accounts.'),
  fact('A value stream is charged for the space that it really uses.', 'A value stream is charged for an equal part of all space.', 'Space that is set free then lowers its cost, so there is a reason to clear it.'),
  fact('The average cost of a stream is worked out for each unit sent to customers.', 'The average cost of a stream is worked out for each unit made, sold or not.', 'Units that go into the store would make the figure look better without any gain.'),
  fact('Value stream costing needs far fewer entries than job cards for each order.', 'Value stream costing needs a job card for each person and each order.', 'Costs are taken for the whole stream, so nobody has to note minutes by order.'),
  fact('An engineer who works only for one stream is a cost of this stream.', 'An engineer is always a cost of the whole firm.', 'What counts is for whom the work is done, not the name of the department.'),
  fact('Value stream costing works best when stock is low.', 'Value stream costing works best when stock is high.', 'With little stock, what is bought and paid in a week is close to what the sales of this week cost.'),
  fact('A family of products that passes the same steps can form one value stream.', 'Each single product must form a value stream of its own.', 'One stream for each product would bring back many small cost centres.'),
  fact('A value stream has a manager who answers for its whole result.', 'A value stream has no manager, as each department answers for its part.', 'One person looks at the whole way to the customer.'),
  fact('People are assigned to one stream as far as this is possible.', 'People are moved between all streams each hour, so that each is always busy.', 'The cost of a stream is then simple and plain to those who work in it.'),
];
const stream = factTemplate({ id: 'K07.true-of-value-stream-costs', conceptId: 'c2', difficulty: 'easy', about: 'value stream costing', facts: STREAM, hints: ['One family of products, all its steps, all its costs, and as little spreading as possible.'] });

type P = 'own' | 'firm' | 'other' | 'none';
const PLACES: Record<P, Category> = {
  own: { label: 'Cost of the value stream “Kettles”', means: 'It arises from the work for kettles.' },
  firm: { label: 'Business-sustaining cost', means: 'It serves the firm as a whole and is shown outside the streams.' },
  other: { label: 'Cost of another value stream', means: 'It arises from the work for other products.' },
  none: { label: 'No cost of the week', means: 'Money moves here, but nothing is used up in this week.' },
};
const COSTS: Item<P>[] = [
  item('Pay of the four people who put kettles together', 'own', 'firm', 'They work for kettles only.'),
  item('Repair of the press on which only kettles are made', 'own', 'firm', 'The press belongs to the stream, so its repair does, too.'),
  item('Pay of the buyer who orders steel for kettles and nothing else', 'own', 'firm', 'An office job, but for one stream only.'),
  item('Rent for the part of the hall in which kettles are made', 'own', 'firm', 'A stream is charged for the space that it uses.'),
  item('Fee for the audit of the yearly accounts of the firm', 'firm', 'own', 'No stream causes it, and none can lower it.'),
  item('Pay of the managing director and the office of the board', 'firm', 'own', 'This serves the firm as a whole.'),
  item('Yearly fee to the register of companies', 'firm', 'none', 'It falls due as long as the firm exists.'),
  item('Glass for lamps, a product with its own line and team', 'other', 'own', 'Lamps are another family of products.'),
  item('Pay of the engineer who works only on the new lamp', 'other', 'firm', 'The work is for the stream of lamps.'),
  item('Repayment of a part of the bank loan', 'none', 'firm', 'Paying back a debt is no cost. The interest would be one.'),
  item('Deposit for the lease of a hall, to be paid back at the end', 'none', 'own', 'The firm will get this money back.'),
  item('Tax collected from customers and passed on to the state', 'none', 'firm', 'It only passes through the firm.'),
];
const place = classifyTemplate({
  id: 'K07.where-the-cost-goes',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: PLACES,
  items: COSTS,
  ask: 'A firm makes kettles and lamps in two value streams. Where does this item go in the weekly statement of the stream “Kettles”?',
  hints: ['For whom is it done? And is anything used up at all?'],
});

// ---------------------------------------------------------------- c4

type B = 'work' | 'room' | 'money' | 'out';
const BOXES: Record<B, Category> = {
  work: { label: 'Operational part', means: 'It shows how well work flows to the customer.' },
  room: { label: 'Capacity part', means: 'It shows how the time of people and machines is used.' },
  money: { label: 'Financial part', means: 'It shows what the stream earns and costs.' },
  out: { label: 'Does not belong in a box score', means: 'It leads people away from flow, or concerns single orders and persons.' },
};
const LINES: Item<B>[] = [
  item('Share of orders that were sent on the promised day', 'work', 'money', 'It tells whether customers get what they were promised.'),
  item('Days from the arrival of steel to the sending of the goods', 'work', 'room', 'The time through the stream is a measure of flow.'),
  item('Units sold for each person of the stream', 'work', 'money', 'Output for each person is counted in units here, not in rupees.'),
  item('Share of units right the first time through all steps', 'work', 'out', 'It shows how smoothly work runs, without rework.'),
  item('Share of machine time spent on set-ups and rework', 'room', 'work', 'It is time used without anything being made for the customer.'),
  item('Share of people’s time that is free for more work', 'room', 'money', 'Free capacity is the heart of this part.'),
  item('Share of time in which people make what customers have ordered', 'room', 'work', 'This is the productive use of capacity.'),
  item('Sales of the stream in the week', 'money', 'work', 'It is the first line of what the stream earns.'),
  item('Cost of pay and machines of the stream in the week', 'money', 'room', 'It is what the stream costs apart from material.'),
  item('Value of the stock in the stream', 'money', 'work', 'It shows the money that is tied up.'),
  item('Overhead charged too little to order 4,711', 'out', 'money', 'A stream does not charge overhead to orders at all.'),
  item('Minutes by which a single worker was slower than the standard', 'out', 'room', 'A stream looks at the flow of the team, not at single persons.'),
];
const box = classifyTemplate({
  id: 'K07.part-of-the-box-score',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: BOXES,
  items: LINES,
  ask: 'In which part of the box score of a value stream does this figure stand?',
  hints: ['Flow, use of time, or money?'],
});

// ---------------------------------------------------------------- c7

const TOOLS = [
  ['Value stream map', 'shows all steps and waits today, and as they should be'],
  ['Box score', 'puts flow, capacity and money side by side for one stream'],
  ['Kaizen', 'many small improvements by those who do the work'],
  ['Plan, do, check, act', 'a loop for solving one problem after the other'],
  ['Hoshin planning', 'carries the few aims of the firm down to each level'],
  ['Transaction elimination matrix', 'lists which entries can go once the process is under control'],
  ['Visual board', 'shows goals and results at the place of work'],
  ['Target costing', 'starts from what a buyer would pay and takes off the profit'],
  ['Plain statement of results', 'shows sales and costs without variances and recovery'],
  ['Sales, operations and financial planning', 'brings orders, capacity and money together each month'],
] as const;
const tools = matchTemplate({
  id: 'K07.match-tool-and-use',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each tool of lean accounting with what it does.',
  heads: ['Tool', 'What it does'],
  pairs: TOOLS,
  hints: ['Begin with the names that say what they do.'],
});

type R = 'value' | 'better' | 'people' | 'against';
const RULES: Record<R, Category> = {
  value: { label: 'Customer value', means: 'Users inside the firm get the information that they need, right and in time.' },
  better: { label: 'Continuous improvement', means: 'Accounting makes its own processes and reports better and simpler.' },
  people: { label: 'Respect for people', means: 'Accounting looks for causes together with others and learns from them.' },
  against: { label: 'None: it works against lean accounting', means: 'It adds waste, comes too late or looks for someone to blame.' },
};
const DEEDS: Item<R>[] = [
  item('The team at a press gets its result each Monday at nine, in words that it uses itself, as it plans its week at ten.', 'value', 'better', 'The right information reaches its user just when it is needed.'),
  item('An accountant asks the head of sales which figures are used, and sends these three and no longer the other forty.', 'value', 'people', 'The report follows the need of its user.'),
  item('Before a price talk, buyers get the cost of the stream that is concerned within an hour, and not after the month has ended.', 'value', 'better', 'Relevant information comes in time for the decision.'),
  item('The month-end closing took nine days. The accounts team maps its steps and removes four waits. Now it takes five.', 'better', 'value', 'Accounting improves its own process.'),
  item('Each quarter, the accounts team picks one form that nobody needs and drops it.', 'better', 'people', 'Waste in the work of accounting is removed step by step.'),
  item('Bills for steel are now paid from the record of what has been used. Three matching steps are gone.', 'better', 'value', 'Entries that add nothing disappear.'),
  item('Costs of a stream have risen. The accountant goes to the shop floor and looks for the cause together with the operators.', 'people', 'value', 'Causes are looked for together, without blame.'),
  item('Fitters explain to the accountants why a set-up takes long, and the accountants change their view of the cost.', 'people', 'better', 'Accounting is willing to learn from those who do the work.'),
  item('A group from sales, stores and accounts studies wrong bills. Nobody is asked who did it, but how it could happen.', 'people', 'better', 'Work across departments aims at the root cause.'),
  item('Each worker notes every five minutes for which order the time was used. Nobody reads the notes.', 'against', 'better', 'These entries are waste.'),
  item('A list with the names of the slowest workers hangs at the gate.', 'against', 'people', 'It blames single persons and does not look for the cause.'),
  item('The report on March arrives in May and has eighty tables.', 'against', 'value', 'It is too late and too long to be used.'),
];
const rules = classifyTemplate({
  id: 'K07.which-principle',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: RULES,
  items: DEEDS,
  ask: 'Which principle of lean accounting does this show best?',
  hints: ['Is it about the user of a report, about the work of accounting, or about working and learning together?'],
});

// ---------------------------------------------------------------- c1

const MISLEAD: Scene[] = [
  {
    stem: 'A stamping shop is judged by the hours in which its machines run. Customers need 5,000 lids a week. The shop makes 9,000 and is praised. What does the measure lead to?',
    correct: 'Stock that nobody has ordered, as running counts and not selling',
    wrong: [
      err('Lower cost for the firm, as each lid carries less overhead', 'Took a lower charge for a lower cost.', 'The cost of the shop is not lower. A part of it now lies in the store.', true),
      err('Faster delivery, as customers find all lids in the store', 'Assumed that customers need more.', 'They need 5,000 a week, and these could be made in time.'),
      err('Better machines, as they are used and looked after more', 'Took use for care.', 'Machines wear out faster for lids that nobody buys.'),
    ],
    why: 'A lean firm makes what is needed. A machine that stands still, as nothing is needed, is no fault.',
  },
  {
    stem: 'A buyer is praised for each rupee below the standard price. The buyer orders steel for ten months at 4% less. What does the report **not** show?',
    correct: 'The cost of ten months of stock, which hides in other accounts',
    wrong: [
      err('The lower price, which is hidden in the cost of sales', 'Turned the report round.', 'The lower price is just what it shows.', true),
      err('The quality of the steel, which must be worse at this price', 'Guessed a fact that is not given.', 'Nothing in the case says that the steel is worse.'),
      err('The name of the supplier, which would explain the price', 'Looked for a detail.', 'It would not show whether the purchase was wise.'),
    ],
    why: 'Interest, space and steel that is no longer needed fall on others. The measure looks at one step of the stream only.',
  },
  {
    stem: 'In the last week of each month, a works makes whatever runs fastest, so that all overhead is “recovered”. In the first week of the next month, late orders are chased. What would a lean firm change first?',
    correct: 'It would stop judging the works by overhead recovered',
    wrong: [
      err('It would set a higher rate, so that more is recovered', 'Repaired the rate.', 'The rush at the end of the month would remain.', true),
      err('It would close the month a week later than it does now', 'Moved the date.', 'The rush would only come a week later.'),
      err('It would pay overtime, so that late orders come first', 'Paid for the effect.', 'The cause is a goal that rewards hours and not orders.'),
    ],
    why: 'Recovery depends on hours worked, needed or not. The goal should be what customers get on time.',
  },
  {
    stem: 'The cost report on a month comes on the 20th of the next one. It says that glue cost 12% more than planned. The people at the line cannot remember what happened. What fits a lean firm better?',
    correct: 'A plain cost of the stream each week, shown at the line',
    wrong: [
      err('The same report, but with a table for each kind of glue', 'Asked for more detail.', 'It would still come too late.', true),
      err('The same report on the 15th, with a reply from the line', 'Gained five days.', 'After two weeks, the cause is still forgotten.'),
      err('No cost report at all, as people at the line know best', 'Threw out all figures.', 'They need to know what their work costs.'),
    ],
    why: 'Information has a value only while something can still be done. Simple and quick beats exact and late.',
  },
  {
    stem: 'After a change to small lots, set-ups rise from 4 to 20 a week, and each takes 10 minutes in place of 60. The usual report shows “set-ups up fivefold” in red. How should it be read?',
    correct: 'Set-up time is lower, and stock can fall as lots are smaller',
    wrong: [
      err('Set-up time is five times as long, so the change has failed', 'Counted set-ups and not minutes.', '20 × 10 = 200 minutes, against 240 before.', true),
      err('Set-up time is unknown, as the report counts only their number', 'Overlooked the minutes.', 'The minutes for each set-up are given.'),
      err('Set-up time does not matter, as people are paid in any case', 'Gave up the measure.', 'Minutes saved can be used for customers.'),
    ],
    why: '4 × 60 = 240 minutes, 20 × 10 = 200. An old measure can show a success as a failure.',
  },
  {
    stem: 'Overhead is charged by the hours of direct workers. A stream improves its flow and needs 30% fewer of these hours. Its overhead charge falls by 30%, and the charge of the other stream rises. What has really been saved in overhead?',
    correct: 'Nothing yet: the same cost has been spread in another way',
    wrong: [
      err('30% of overhead: the stream now needs that much less', 'Took a charge for a cost.', 'Rent and pay of the offices are the same as before.', true),
      err('30% of direct pay: overhead always follows direct pay', 'Mixed up two kinds of cost.', 'Even the pay falls only if fewer hours are paid.'),
      err('Less than nothing: the other stream now costs much more', 'Took the other charge for a cost.', 'The other stream works just as before.'),
    ],
    why: 'Each stream should carry what it uses. Then a figure changes only when something has really changed.',
  },
  {
    stem: 'A standard allows 8% scrap. The line has 7% scrap, and the report shows a **good** variance. What does a lean firm say to this?',
    correct: '7% is still lost, and the standard makes it look like a gain',
    wrong: [
      err('7% is a success, and the standard should be set at 7% now', 'Moved the standard.', 'A standard of 7% would hide just as much.', true),
      err('7% is below 8%, and the line needs no further attention', 'Stopped at the standard.', 'Each scrapped piece costs material and time.'),
      err('7% is too low, and the line must have been working slowly', 'Guessed a cause.', 'Nothing in the case says so.'),
    ],
    why: 'A standard with waste inside makes peace with the waste. Lean work compares with zero and with last month.',
  },
  {
    stem: 'A plant bends, welds and paints. At each of 14 points, an order is scanned, so that its cost is known to the paisa. An order now takes two days, not six weeks as before. What should happen to the scans?',
    correct: 'Most can go, as an order is hardly in the plant before it is out',
    wrong: [
      err('More are needed, as an order now passes each point faster', 'Tied control to the number of entries.', 'With two days in all, a look at the shop floor shows where an order is.', true),
      err('All must stay, as the cost of an order is needed each time', 'Kept the old aim.', 'The cost of the stream is enough for running it.'),
      err('They should be done at night, so that nobody has to wait', 'Moved the waste.', 'The entries would still cost time and bring nothing.'),
    ],
    why: 'Many entries exist only as orders lie about for weeks. When the flow is quick, the reason for them is gone.',
  },
  {
    stem: 'A machine for ₹ 60 lakh is to be bought, as it saves two minutes a unit at a step that has free time already. The proposal values the minutes at pay plus overhead. What is wrong with it?',
    correct: 'No rupee is saved, as minutes are free at this step already',
    wrong: [
      err('Too little is saved, as the overhead rate should be higher', 'Raised a rate that is wrong in itself.', 'Neither pay nor overhead falls because of the machine.', true),
      err('Too much is saved, as only pay counts and not overhead', 'Went half the way.', 'The pay does not fall either.'),
      err('Nothing is wrong, as two minutes a unit add up in a year', 'Added up minutes without a use.', 'Free minutes are not scarce at this step.'),
    ],
    why: 'Ask what the box score of the whole stream would show after the purchase: the same sales, the same pay, and a machine to be paid for.',
  },
  {
    stem: 'Each department is judged by its own cost. The paint shop saves by painting only once a week, in large lots. Goods now wait for paint for four days on average. Who sees this loss in the usual report?',
    correct: 'Nobody, as the wait belongs to no department',
    wrong: [
      err('The paint shop, as its own cost has gone up', 'Overlooked that it saves.', 'Its report looks better than before.', true),
      err('The sales office, as it pays for the waiting', 'Named somebody who cannot act.', 'Its report shows no cost of waiting.'),
      err('The board, as it sees the sum of all shops', 'Trusted in the sum.', 'The sum even looks better, as the wait has no line of its own.'),
    ],
    why: 'What lies between departments is seen only by somebody who looks at the whole stream.',
  },
  {
    stem: 'A stream has made its flow so good that people are free for a day each week. The usual report shows “idle time” in red, so the head sends them to make parts for the store. What would be better?',
    correct: 'Use the day to improve, to train or for new orders',
    wrong: [
      err('Use the day for the parts, but record it as training', 'Changed the label.', 'The parts would still lie in the store.', true),
      err('Slow the work down, so that all five days are filled', 'Hid the gain.', 'The gain of the change would be lost.'),
      err('Split the pay, so that four days are paid and not five', 'Punished those who improved.', 'Nobody would help with the next change.'),
    ],
    why: 'Free capacity is the first fruit of lean work. A report that paints it red leads to stock.',
  },
  {
    stem: 'Sales staff get a bonus for sales by the end of the quarter. They give large discounts in the last week. The plant works overtime then and has little to do in the week after. What do lean ideas suggest?',
    correct: 'A bonus that does not depend on one date, and even orders',
    wrong: [
      err('A larger plant, so that the last week needs no overtime', 'Built for the peak.', 'It would stand still for most of the quarter.', true),
      err('A larger stock, built up in all of the other weeks', 'Covered the peak with stock.', 'The peak is made by the firm itself and can be avoided.'),
      err('A larger discount, so that the quarter ends still better', 'Fed the cause.', 'The peak would become higher.'),
    ],
    why: 'Customers need goods evenly. Here the firm’s own measure makes the waves.',
  },
];
const mislead = sceneTemplate({ id: 'K07.report-that-misleads', conceptId: 'c1', difficulty: 'medium', scenes: MISLEAD, hints: ['What do people do in order to look good? And what does the whole firm get from it?'] });

const CLASH: Fact[] = [
  fact('Overhead recovered by hours rewards output that nobody has ordered.', 'Overhead recovered by hours rewards only output that has been sold.', 'Each hour worked recovers overhead, whether the goods are sold or lie in the store.'),
  fact('Usual standard costing was built for large lots and long runs.', 'Usual standard costing was built for a flow of single pieces.', 'Its measures ask whether each step is busy, not whether the whole flows.'),
  fact('Lean accounting is also about removing waste from the work of accounting.', 'Lean accounting is only about the cost of machines.', 'Needless entries, reports and checks are waste as well.'),
  fact('To count each minute of each person by order can cost more than it tells.', 'To count each minute of each person by order costs nothing.', 'Writing, entering and checking take time that no customer pays for.'),
  fact('A good variance at one step can go with a loss for the whole stream.', 'A good variance at one step always helps the whole stream.', 'Large lots help one step and make all others wait.'),
  fact('Accountants of a lean firm advise the streams more and book less.', 'Accountants of a lean firm book more and advise less.', 'Time saved on entries is used for decisions and improvement.'),
  fact('A lean firm must still keep proper books for owners, tax and law.', 'A lean firm need not keep books for tax and law any more.', 'What changes is how the firm is run inside.'),
  fact('The first gain of lean work is often free time and not lower cost.', 'The first gain of lean work is always lower pay.', 'People are still paid. What the time is used for decides on the money.'),
  fact('Visual figures at the place of work can replace many reports.', 'Visual figures at the place of work are of use only to visitors.', 'Those who can act see at once what has happened.'),
  fact('Measures should be few and should follow the aims of the firm.', 'The more measures a stream has, the better it is run.', 'With forty figures, nobody knows which one counts.'),
  fact('Old controls should go only after the process is stable without them.', 'Old controls should be dropped on the first day of lean work.', 'While stock is high and faults are many, the entries are still needed.'),
  fact('Cost allocated by labour hours can make a machine-made product look too cheap.', 'Cost allocated by labour hours always shows the true cost of a product.', 'It has few labour hours and so carries little overhead, though it needs dear machines.'),
];
const clash = statementsTemplate({ id: 'K07.statements-on-lean-and-usual-accounting', conceptId: 'c1', difficulty: 'complex', about: 'lean accounting and the usual cost reports', facts: CLASH, hints: ['Test each statement with a firm that has much stock and one that has little.'] });

// ---------------------------------------------------------------- c5

const FALL: Fact[] = [
  fact('If stock falls, full costing charges fixed cost of earlier periods to this one.', 'If stock falls, full costing moves fixed cost of this period into the next one.', 'The fixed cost had been kept in the stock and comes out when it is sold.'),
  fact('Making more than is sold raises the profit under full costing.', 'Making more than is sold lowers the profit under full costing.', 'A part of the fixed cost of the period is kept in the stock.'),
  fact('Falling stock frees cash.', 'Falling stock ties up cash.', 'Less is bought and made than is sold.'),
  fact('The fall in reported profit ends when stock has reached its new, low level.', 'The fall in reported profit goes on for as long as stock is low.', 'Only the **change** in stock moves profit, not its level.'),
  fact('With marginal costing, a fall in stock does not move fixed cost between periods.', 'With marginal costing, a fall in stock brings fixed cost of earlier periods into this one.', 'Stock is valued without fixed cost there.'),
  fact('Owners and banks should be told of the effect before stock is cut.', 'Owners and banks should not be told, as the effect is only on paper.', 'A fall in profit that comes as a surprise costs trust.'),
  fact('A bonus on full-cost profit can tempt managers to build stock.', 'A bonus on full-cost profit keeps managers from building stock.', 'More output for the store raises this profit.'),
  fact('When stock is cut, goods that cannot be sold come to light.', 'When stock is cut, goods that cannot be sold gain in value.', 'They must be written down, which lowers the profit once more.'),
  fact('A value stream statement can show the effect of the change in stock on a line of its own.', 'A value stream statement must hide the effect of the change in stock.', 'The reader then sees what comes from the work and what from the stock.'),
  fact('Reported profit and cash can move in opposite directions while stock falls.', 'Reported profit and cash always move together.', 'Fixed cost of last year lowers the profit, but it was paid last year.'),
  fact('If sales and output are equal, full costing and marginal costing show the same profit, with cost rates unchanged.', 'If sales and output are equal, full costing always shows the higher profit.', 'No fixed cost goes into stock or comes out of it on balance.'),
  fact('Less stock also saves cost of storing, moving and interest later on.', 'Less stock raises the cost of storing, moving and interest.', 'These savings come slowly, while the effect on paper comes at once.'),
];
const fall = factTemplate({ id: 'K07.true-of-falling-stock', conceptId: 'c5', difficulty: 'medium', about: 'stock that falls, profit and cash', facts: FALL, hints: ['Fixed cost goes into stock when stock grows and comes out when it falls.'] });

const SHOWS: Scene[] = [
  {
    stem: 'In its first lean year, a firm sells as much as before at the same prices and costs. Stock falls by half. The profit in the accounts, at full cost, is ₹ 30 lakh lower, and there is more money in the bank. What explains both?',
    correct: 'Fixed cost of earlier years left the stock, and less was made than sold',
    wrong: [
      err('Lean work costs more than it saves, and the bank has lent more money', 'Invented a loan and a cost.', 'Costs are as before, and no loan is mentioned.', true),
      err('Sales on credit have fallen, and the profit has fallen along with them', 'Changed the sales.', 'They are the same as before.'),
      err('The accounts contain a mistake, as profit and cash must move together', 'Took profit for cash.', 'They part whenever stock changes.'),
    ],
    why: 'Fixed cost that was paid in earlier years lowers this year’s profit, but not this year’s cash.',
  },
  {
    stem: 'A lean firm’s profit at full cost has fallen, as stock has been cut. A director proposes: “Let us make 20% more next quarter, and the profit will be back.” Sales would not change. What would happen?',
    correct: 'Reported profit would rise, and cash would be tied up in stock',
    wrong: [
      err('Reported profit would fall, and cash would rise with the output', 'Turned both effects round.', 'Output for the store costs cash and takes fixed cost out of the result.', true),
      err('Reported profit would rise, and cash would rise by as much', 'Believed the profit.', 'Nobody pays for goods in the store.'),
      err('Nothing would happen, as profit depends only on what is sold', 'Thought of marginal costing.', 'At full cost, output counts, too.'),
    ],
    why: 'The proposal repairs the figure and harms the firm. It is just what lean work wants to end.',
  },
  {
    stem: 'A works manager gets a bonus on the full-cost profit of the works. The board wants stock to fall by a third this year. What should the board do about the bonus?',
    correct: 'Tie it to figures that do not fall just because stock falls',
    wrong: [
      err('Leave it as it is, as a good manager puts the firm first', 'Relied on good will.', 'The manager would lose money by doing what the board wants.', true),
      err('Raise it, so that the manager is more eager to earn it', 'Made the wrong pull stronger.', 'More pay for this profit is more reason to build stock.'),
      err('Pay it for stock as well, a rupee for each rupee in the store', 'Rewarded stock.', 'The stock is to fall.'),
    ],
    why: 'Delivery on time, time through the stream, cash and stream profit fit the aim. Aim and pay must pull in the same direction.',
  },
  {
    stem: 'Stock was cut in year 1 and in year 2, and profit at full cost was low. In year 3, stock stays at its new, low level. Sales, prices and costs are as in the years before. Profit is much higher again. Why?',
    correct: 'No fixed cost of earlier years comes out of stock any more',
    wrong: [
      err('Fixed cost has fallen, as there is less stock to be carried', 'Invented a saving.', 'Costs are as in the years before.', true),
      err('Fixed cost of year 3 has been put into the stock once more', 'Assumed that stock grows again.', 'It stays as it is.'),
      err('Fixed cost was charged too low, and the error will come out', 'Suspected an error.', 'Output equals sales, so the year carries just its own fixed cost.'),
    ],
    why: 'The effect comes from the change of stock and ends with it. Whoever stops after year 1 sees only the bad part.',
  },
  {
    stem: 'A firm reports a record profit at full cost. Its stock has doubled, and it cannot pay its suppliers. Sales are flat. What should a reader conclude?',
    correct: 'The profit comes from fixed cost put into stock, not from sales',
    wrong: [
      err('The profit comes from better work, and suppliers must wait a bit', 'Believed the record.', 'Sales are flat. Only the stock has grown.', true),
      err('The profit comes from lower prices, which suppliers have granted', 'Invented a cause.', 'Nothing is said about prices.'),
      err('The profit comes from a rise in demand that will show next year', 'Hoped for sales.', 'Nothing in the case points to more demand.'),
    ],
    why: 'What was made for the store cost cash. In the accounts, a part of it waits as stock and flatters the result.',
  },
  {
    stem: 'A stream has cut its needed time by 400 hours a month. Its people are on fixed pay, and there is no more work for them yet. The team reports a saving of ₹ 1,20,000 a month. What is right?',
    correct: 'There is room for 400 hours of work, but no saving in money yet',
    wrong: [
      err('There is a saving of ₹ 1,20,000, as each hour has its price', 'Valued free time as money.', 'The pay is the same as before.', true),
      err('There is no gain at all, as the pay is the same as before', 'Overlooked the room.', '400 hours can be used for new orders, for work now bought or for improvement.'),
      err('There is a loss, as 400 hours of idle time must be paid', 'Took the gain for a loss.', 'They were paid before, too.'),
    ],
    why: 'The box score shows it well: productive time falls, free capacity rises, and the financial part does not move until the time is used.',
  },
  {
    stem: 'Lean work sets free a quarter of a hall. The lease runs for three more years at the same rent. The space cannot be let to others. What does this bring?',
    correct: 'No money yet, but room for new work without a new hall',
    wrong: [
      err('A quarter of the rent, which is saved from now on', 'Took free space for lower rent.', 'The rent is the same for three years.', true),
      err('A quarter of the rent, but only as a cost of the stream', 'Mixed up charge and saving.', 'The stream is charged less. The firm pays as before.'),
      err('Nothing at all, as the hall must be kept in any case', 'Overlooked a use.', 'New work could be done there.'),
    ],
    why: 'The stream is charged for what it uses, and the free part shows as a cost of the firm. This makes plain that a use must be found.',
  },
  {
    stem: 'A loan contract says that profit in the accounts must not fall below ₹ 1 crore. A firm plans to cut its stock by half this year and expects a profit of ₹ 80 lakh at full cost, but much more cash. What is the best first step?',
    correct: 'Explain the effect to the bank and agree on a rule before the cut',
    wrong: [
      err('Cut the stock and explain the low profit after the year has ended', 'Informed the bank too late.', 'The firm would have broken the contract by then.', true),
      err('Give up the plan, as the bank would never agree to such a thing', 'Gave up without asking.', 'More cash makes the loan safer, which a bank can understand.'),
      err('Cut the stock and leave the fall in profit out of the accounts', 'Hid a fact.', 'Accounts must follow the rules, and a bank must not be deceived.'),
    ],
    why: 'The effect can be reckoned in advance. Whoever explains it beforehand is believed. Whoever explains it afterwards is not.',
  },
  {
    stem: 'A stream charges material when it is bought. In week 9 it buys copper for eight weeks, and its cost doubles. In weeks 10 to 16 it looks splendid. What does this show?',
    correct: 'Stock of copper is too high for this simple way of charging',
    wrong: [
      err('Work in week 9 was poor, and it was splendid afterwards', 'Read a purchase as bad work.', 'The work was the same in all weeks.', true),
      err('Weekly figures are useless for all kinds of value streams', 'Threw out the method.', 'With small, frequent deliveries, they work well.'),
      err('Copper is no cost of the stream and should be left out', 'Left out a real cost.', 'Without copper there is no product.'),
    ],
    why: 'To charge what is bought works when stock is low and steady. Until then, material should be charged when it is used.',
  },
  {
    stem: 'While stock is cut, a firm finds parts for ₹ 9 lakh that fit no product any more. They are written off, and the result of the first lean year suffers. When did this loss really arise?',
    correct: 'Earlier, when parts were made or bought that nobody needed',
    wrong: [
      err('Now, as lean work has made the parts useless for the firm', 'Blamed the one who found it.', 'They were useless before. Now it is known.', true),
      err('Never, as the parts still exist and can be counted each year', 'Took existence for value.', 'They fit no product and bring no money.'),
      err('Later, when the parts are at last thrown away or sold off', 'Waited for the last act.', 'The value is gone already.'),
    ],
    why: 'High stock hides mistakes. That they come to light is a gain, even if the accounts of the year show a loss.',
  },
  {
    stem: 'In the week of a festival, a stream works three days in place of five and sends only 600 units in place of 1,000. Pay, machines and space cost the same. The average cost for each unit jumps. How should the manager read this?',
    correct: 'Fewer units carry the same weekly cost, and the work was not worse',
    wrong: [
      err('The work was worse, and the team should explain each lost rupee', 'Looked for guilt.', 'In three days, as many units were sent for each day as before: 200.', true),
      err('The weekly cost was higher, and a new supplier should be found', 'Invented a rise in cost.', 'Pay, machines and space cost the same.'),
      err('The average cost is wrong, and it should be left out that week', 'Hid a figure.', 'It is right. It only needs a word of explanation.'),
    ],
    why: 'An average over several weeks shows the trend. One week alone says little.',
  },
  {
    stem: 'A lean stream made 900 units in a week and sent 700 to customers. Its manager divides the cost of the week by 900. What does this do?',
    correct: 'It makes the week look cheaper and rewards goods for the store',
    wrong: [
      err('It makes the week look dearer and rewards goods for customers', 'Turned the effect round.', 'Dividing by more gives a lower figure.', true),
      err('It makes no difference, as the 200 units will be sold in time', 'Relied on later sales.', 'This week’s figure is to show this week’s flow to customers.'),
      err('It makes the figure fair, as people have worked for all 900', 'Paid for effort.', 'What counts for the firm is what customers take.'),
    ],
    why: 'Divided by the 700 units sent, the average cost shows at once that something went into the store.',
  },
];
const shows = sceneTemplate({ id: 'K07.what-the-first-figures-show', conceptId: 'c5', difficulty: 'complex', scenes: SHOWS, hints: ['What has changed: the work, the stock, or only the way in which cost is shown?'] });

// ---------------------------------------------------------------- c8

const LIMITS: Fact[] = [
  fact('Accounts for owners and tax still need a value for stock.', 'With lean accounting, stock no longer appears in accounts for owners and tax.', 'With little stock, a simple method is good enough. A few days of stream cost, for example.'),
  fact('The average cost of a stream is a poor guide to the price of a single, unusual product.', 'The average cost of a stream is the right price for each of its products.', 'A product that takes twice the time at the narrow point costs the stream more.'),
  fact('A large machine shared by several streams needs a rule for its cost.', 'A large machine shared by several streams has no cost.', 'Each stream can be charged for the hours that it uses.'),
  fact('Value stream costing helps little while each order passes the plant on another way.', 'Value stream costing helps most when each order passes the plant on another way.', 'Without families of products, there are no streams whose cost could be added up.'),
  fact('Features that make one product harder to make should be looked at in its price.', 'Features of a product never matter for its cost in a stream.', 'What takes time at the narrow point leaves less room for others.'),
  fact('Business-sustaining costs must be covered by the profits of all streams.', 'Business-sustaining costs need no cover, as they stand outside the streams.', 'A firm whose streams all earn a little may still make a loss.'),
  fact('Simple weekly figures can be less exact than a full cost system.', 'Simple weekly figures are always more exact than a full cost system.', 'They are quicker and plain. This is worth a small loss of precision.'),
  fact('Entries for stock can be dropped when stock is low and in plain sight.', 'Entries for stock can be dropped when stock is large and spread over many stores.', 'Only what can be seen at a glance needs no book.'),
  fact('Sustaining costs also need somebody who questions them.', 'Sustaining costs need no attention, as no stream can change them.', 'Outside the streams, they can grow unnoticed.'),
  fact('People in a stream need training to read and use its figures.', 'People in a stream use its figures at once without any training.', 'A board that nobody understands changes nothing.'),
  fact('In the long run, prices must cover more than the extra cost of an order.', 'In the long run, it is enough if prices cover the extra cost of each order.', 'Pay, machines and the firm as a whole must be paid from all orders together.'),
  fact('For a time, a firm may run old and new reports side by side.', 'Old and new reports must never exist at the same time.', 'Side by side they build trust. But this costs double work, so it should end by a set date.'),
];
const limits = tfTemplate({ id: 'K07.tf-limits-of-lean-accounting', conceptId: 'c8', difficulty: 'medium', facts: LIMITS, hints: ['Simple methods need simple conditions. Are they met?'] });

export const wordTemplates: Template[] = [stream, place, box, tools, rules, mislead, fall, limits, shows, clash].map((t) => twoMarks(t as Template));
