/** K33 word templates: uniform costing (c1), its manual (c2), reading a comparison (c5, c6), gains, limits and the law (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

// ---------------------------------------------------------------- what it is (c1)

const NATURE: Fact[] = [
  fact('Uniform costing means that several firms use the same principles and practices of costing.', 'Uniform costing means that several firms have the same costs.', 'The rules are the same. The costs may differ, and that is what one wants to see.'),
  fact('Uniform costing is not a separate method of costing, such as job or process costing.', 'Uniform costing is a separate method of costing, used in place of job or process costing.', 'The firms go on using the method that suits their product, but all in the same way.'),
  fact('Uniform costing makes the costs of different firms comparable.', 'Uniform costing makes the profits of different firms equal.', 'Firms may still work well or badly.'),
  fact('Uniform costing comes first, and a comparison between firms builds on it.', 'A comparison between firms comes first, and uniform costing builds on it.', 'Without common rules, differences in cost may be differences in book-keeping.'),
  fact('The branches of one large firm can use uniform costing among themselves.', 'Uniform costing is possible only between firms with different owners.', 'Head office can then compare the branches.'),
  fact('Uniform costing suits firms that make like products by like methods.', 'Uniform costing suits firms of any kind, as costs are always comparable.', 'A brick maker learns little from the costs of a bank.'),
  fact('Each firm in the group must be ready to share honest figures.', 'It is enough if the largest firm in the group shares its figures.', 'If one member gives wrong or no figures, the averages mislead all.'),
  fact('Firms of different size can take part, if the comparison takes the size into account.', 'Only firms of the same size can take part.', 'Firms can be placed in classes, or costs can be shown for each unit of capacity.'),
  fact('A trade association often runs the scheme and works out the averages.', 'The tax office must run the scheme and work out the averages.', 'A neutral body that keeps figures secret is what the members need.'),
  fact('A product with many varieties needs a common unit before costs can be compared.', 'A product with many varieties can be compared at once, on total cost.', 'For example tonnes, or standard hours of work.'),
  fact('Uniform costing does not replace the cost control of each single firm.', 'A firm with uniform costing needs no cost control of its own.', 'It adds a yardstick from outside.'),
  fact('Two firms can both follow sound accounting and still show costs that cannot be compared.', 'If two firms follow sound accounting, their costs can always be compared.', 'Sound accounting leaves a choice, for example in depreciation and in valuing stock.'),
];
const nature = factTemplate({
  id: 'K33.true-uniform-costing',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'uniform costing',
  hints: ['What is made the same: the costs or the rules?'],
  facts: NATURE,
});

// ---------------------------------------------------------------- the manual (c2)

type Heading = 'terms' | 'treatment' | 'overheads' | 'reports';
const heading = classifyTemplate<Heading>({
  id: 'K33.heading-of-the-manual',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    terms: { label: 'Aims, terms and cost units', means: 'This part says what the scheme is for, what the words mean and in which unit costs are shown.' },
    treatment: { label: 'Treatment of single items', means: 'This part lays down how items such as rent, interest or depreciation enter the cost.' },
    overheads: { label: 'Departments and overhead rates', means: 'This part says how overheads are grouped, shared out and absorbed.' },
    reports: { label: 'Reports, dates and secrecy', means: 'This part says who sends which figures when, and how they are kept secret.' },
  },
  ask: 'Under which heading of the uniform cost manual does this rule belong?',
  hints: ['Is it about a word or a unit, about one kind of cost, about sharing out overheads, or about sending figures?'],
  items: [
    item('“Works cost” means prime cost and works overheads.', 'terms', 'overheads', 'The rule fixes the meaning of a word.'),
    item('All costs are shown for 1,000 bricks of the usual size.', 'terms', 'reports', 'The rule fixes the cost unit.'),
    item('The scheme shall help its members to compare and to lower their costs.', 'terms', 'reports', 'The rule states the aim.'),
    item('A firm with its own building charges the rent that it could earn.', 'treatment', 'overheads', 'The rule says how one item enters the cost.'),
    item('Machines are depreciated by the straight line over ten years.', 'treatment', 'overheads', 'The rule settles the method for one item.'),
    item('Interest on loans and on own capital is left out of cost.', 'treatment', 'terms', 'The rule says what happens to one item.'),
    item('The pay for overtime above the usual rate is a works overhead, unless a customer asked for it.', 'treatment', 'overheads', 'The rule deals with one kind of pay.'),
    item('Each member has the same five production departments.', 'overheads', 'terms', 'Overheads can be compared only if the departments are the same.'),
    item('The cost of the canteen is shared out by the number of people.', 'overheads', 'treatment', 'The rule names the base for sharing out a service.'),
    item('Overheads of a machine shop are absorbed by machine hours at normal capacity.', 'overheads', 'treatment', 'The rule fixes the base of an overhead rate.'),
    item('Cost sheets reach the association by the tenth day of the next month.', 'reports', 'terms', 'The rule sets a date.'),
    item('Members appear in the tables under a code number and not by name.', 'reports', 'terms', 'The rule keeps the figures of a member secret.'),
    item('A copy of the comparison goes to those members only that sent their own figures.', 'reports', 'treatment', 'The rule says who gets which report.'),
  ],
});

const MANUAL: Fact[] = [
  fact('A uniform cost manual lays down in writing how each member works out its costs.', 'A uniform cost manual lists the costs that each member may have.', 'It is a book of rules, and not a budget.'),
  fact('Before a comparison, all members should value material issues in the same way.', 'Before a comparison, all members should pay the same price for their material.', 'Prices paid may differ. Methods of valuing may not.'),
  fact('The same bases for sharing out overheads are needed in all firms of the group.', 'The same total of overheads is needed in all firms of the group.', 'The size of the overheads is a result, and the base is a rule.'),
  fact('Members should use the same length of cost period.', 'Members may choose any cost period, as costs a unit do not depend on it.', 'Months and quarters differ in season, holidays and stock.'),
  fact('Overhead rates should rest on the same idea of capacity, such as normal capacity.', 'Overhead rates may rest on normal capacity in one firm and on actual output in another.', 'If not, idle plant hides in the cost of one firm and shows in the other.'),
  fact('A rule on owners’ salaries matters where some firms are run by their owners.', 'A rule on owners’ salaries is of no use, as such salaries are never paid.', 'The work of the owner is a cost, whether it is paid or not.'),
  fact('A notional rent makes a firm in its own building comparable with one that pays rent.', 'A notional rent gives a firm in its own building more cash for rent.', 'No money moves. Only the comparison changes.'),
  fact('The manual should be brought up to date when methods of the trade change.', 'The manual should never be changed, so that all years stay comparable.', 'Old rules for new methods give wrong costs. A change is noted in the reports.'),
  fact('How scrap and by-products are treated belongs in the manual.', 'How scrap and by-products are treated is a private matter of each firm.', 'One firm might take the sale of scrap off the cost, and another might show it as income.'),
  fact('A firm may keep other methods for its own use, if it sends its figures by the common rules.', 'A firm must give up all its own reports when it joins the scheme.', 'The group needs figures on one footing. Own reports do no harm.'),
  fact('Simple rules help small members to take part.', 'The more detailed the rules are, the more small members take part.', 'A small firm often has nobody for complicated cost work.'),
  fact('Interest may be left out or put in by the rules, but in the same way for all.', 'Interest is always left out in one half of the firms and put in for the other half.', 'What counts is that all firms do the same.'),
];
const manual = factTemplate({
  id: 'K33.true-what-is-made-uniform',
  conceptId: 'c2',
  difficulty: 'medium',
  about: 'the rules of a uniform cost manual',
  hints: ['Rules are made uniform. Results are not.'],
  facts: MANUAL,
});

// ---------------------------------------------------------------- ratios of a comparison (c5)

const match = matchTemplate({
  id: 'K33.match-question-and-ratio',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each question of an inter-firm comparison with the ratio that answers it best.',
  heads: ['Question', 'Ratio'],
  pairs: [
    ['How well does a firm use all the money put into it?', 'Operating profit ÷ capital employed'],
    ['How much of each rupee of sales is left as profit?', 'Operating profit ÷ sales'],
    ['How often is the capital turned over in a year?', 'Sales ÷ capital employed'],
    ['How long do customers take to pay?', 'Debtors ÷ credit sales of a day'],
    ['How much of the plant is in use?', 'Actual output ÷ possible output'],
    ['How much does one person produce?', 'Output ÷ number of workers'],
    ['How much of the material ends in good units?', 'Material in good output ÷ material put in'],
    ['How long does stock lie in the store?', 'Average stock ÷ cost of sales of a day'],
  ],
  hints: ['Which two figures does the question compare?'],
});

// ---------------------------------------------------------------- why firms differ (c6)

type Gap = 'rules' | 'work' | 'place' | 'size';
const why = classifyTemplate<Gap>({
  id: 'K33.why-two-firms-differ',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    rules: { label: 'Book-keeping, not on one footing', means: 'The gap comes from different rules of costing and goes when the rules are the same.' },
    work: { label: 'The way of working', means: 'The gap comes from how material, hours and machines are used, and the firm can learn from the other.' },
    place: { label: 'The place of the firm', means: 'The gap comes from where the firm works, such as freight, wages or taxes of the area.' },
    size: { label: 'The size or the use of the plant', means: 'The gap comes from how many units share the fixed cost.' },
  },
  ask: 'The cost of a unit is higher in Firm A than in Firm B. What does this reason point to?',
  hints: ['Would the gap go if both used the same rules?', 'Can Firm A learn something from Firm B here?'],
  items: [
    item('Firm A charges a rent for its own building, and Firm B does not.', 'rules', 'place', 'Both use a building. Only one of them shows it.'),
    item('Firm A counts interest as a cost, and Firm B leaves it out.', 'rules', 'size', 'The same loan would give two costs in the two firms.'),
    item('Firm A writes its machines off in five years, and Firm B the same kind of machines in ten.', 'rules', 'work', 'The machines wear out in the same way. The rules differ.'),
    item('Firm A loses 9% of its material in cutting, and Firm B loses 4% of the same material.', 'work', 'rules', 'Firm A can study how Firm B cuts.'),
    item('Operators of Firm A need more time for a unit on machines like those of Firm B.', 'work', 'size', 'The machines are alike, so method or training is behind it.'),
    item('Firm A has twice as many breakdowns, as it repairs machines only when they stop.', 'work', 'size', 'Firm B may look after its machines in advance.'),
    item('Firm A lies 600 km from the mines, and Firm B beside them.', 'place', 'work', 'Freight depends on the distance.'),
    item('Firm A works in a large city, where all wages are higher.', 'place', 'work', 'The wage level of an area is not set by one firm.'),
    item('Firm A gets no relief on power charges, as its district is not on the list of the state.', 'place', 'rules', 'The relief goes by district.'),
    item('Firm A runs one shift, and Firm B runs three with the same plant.', 'size', 'work', 'Rent and depreciation are spread over fewer units.'),
    item('Firm A has a manager and an office for 5,000 units, and Firm B for 50,000.', 'size', 'rules', 'The larger firm spreads the same kind of fixed cost over ten times as many units.'),
    item('Orders of Firm A fill only half of its plant.', 'size', 'work', 'The fixed cost is borne by half of the units that could be made.'),
  ],
});

const COMPARE: Scene[] = [
  {
    stem: 'In a comparison on one footing, Firm A shows a material cost of ₹ 84 a unit and the group average is ₹ 76. Firm A pays the same price a kg as the others. What should its manager look at first?',
    correct: 'How much material goes into a unit, and where it is lost',
    wrong: [err('Whether the buyer can find a cheaper supplier', 'Looked at the price.', 'Firm A already pays what the others pay.', true), err('Whether overheads are shared out in another way', 'Looked at another part of the cost.', 'The gap lies in material.'), err('Whether the average was worked out for larger firms only', 'Doubted the figures before using them.', 'Nothing in the case speaks against the average.')],
    why: 'Cost of material = quantity × price. The price is the same, so the quantity makes the gap.',
  },
  {
    stem: 'Firm A earns 9% on its capital, and the group average is 15%. Its profit on sales equals the average. What does the comparison point to?',
    correct: 'Too much capital for its sales, such as stock, debtors or idle plant',
    wrong: [err('Selling prices that are too low, as the return is poor', 'Went past the profit on sales.', 'It equals the average, so prices and costs are in line.', true), err('Costs that are too high for the sales of the firm', 'Went past the profit on sales.', 'High costs would lower the profit on sales.'), err('Nothing, as firms of a trade never earn the same', 'Gave up the question.', 'A gap of this size is worth a look.')],
    why: 'Return on capital = profit on sales × turnover of capital. The first part is average, so the second one is low.',
  },
  {
    stem: 'A trade association shows a small firm that its overheads a unit are 40% above the average. All the other members are at least ten times as large. What is the fairest reading?',
    correct: 'The gap may come from size, so firms of its own class are the better measure',
    wrong: [err('The small firm is badly run, as its overheads are far too high', 'Read size as poor work.', 'A few fixed costs weigh more on a small output.', true), err('The small firm should leave the scheme, as it can learn nothing', 'Gave up all of the comparison.', 'Use of material and hours can still be compared.'), err('The average is wrong and should be raised to the cost of the small firm', 'Changed the yardstick to fit one member.', 'The average is right for the group. It only does not fit this member.')],
    why: 'Fixed costs such as the office are spread over few units. Classes by size make the comparison fair.',
  },
  {
    stem: 'After uniform costing was brought in, the reported cost of Firm A rose from ₹ 90 to ₹ 97 a unit. Methods, prices and output were the same as before. Its owner says that the scheme has made the firm dearer. What is right?',
    correct: 'Only the measure has changed, and costs that were hidden now show',
    wrong: [err('The owner is right, as the cost a unit is ₹ 7 higher', 'Took a new measure for a new cost.', 'Nothing in the works has changed.', true), err('The firm should lower its use of material by ₹ 7 a unit', 'Looked for a fault in the works.', 'The rise came with the rules and not with the use of material.'), err('The firm should raise its prices by ₹ 7 at once', 'Drew a price from a change of rules.', 'Buyers pay what the market asks. The rules of costing do not change that.')],
    why: 'A notional rent, an owner’s salary or another depreciation may have come in. The money spent is the same.',
  },
  {
    stem: 'In a comparison Firm A has the lowest cost for repairs in the group. It also has the most hours lost by breakdowns and the oldest machines. What should the board take from this?',
    correct: 'The low repair cost may be a saving in the wrong place',
    wrong: [err('Firm A is the model for the group in looking after machines', 'Read one figure alone.', 'It loses more hours by breakdowns than anyone else.', true), err('Repairs and breakdowns have nothing to do with each other', 'Overlooked a link between two figures.', 'Machines that are not looked after stop more often.'), err('Firm A should spend even less, as its machines are old', 'Followed the lowest cost.', 'Old machines need more care, unless they are replaced soon.')],
    why: 'A single ratio can look good because another one is bad. Low repairs and many breakdowns belong together.',
  },
  {
    stem: 'Two members send figures. Firm A works out its cost at normal capacity and Firm B at its actual output, which was very low this year. Firm B shows a much higher cost a unit. What has to be done before the figures are compared?',
    correct: 'Work out the overheads of both at normal capacity, and show idle plant apart',
    wrong: [err('Nothing, as each firm knows best how to work out its costs', 'Left two rules side by side.', 'Then a part of the gap is only a matter of rules.', true), err('Leave all overheads out of the comparison', 'Threw a part of the cost away.', 'Overheads can be compared once the base is the same.'), err('Raise the cost of Firm A until its overheads match those of Firm B', 'Made the results equal.', 'The rules must be the same, and not the results.')],
    why: 'At its low output, the unused plant of Firm B hides in the cost of each unit. On the same base the idle plant shows up in a line of its own.',
  },
  {
    stem: 'A group finds that Firm A uses 20% fewer hours a unit than all others. Firm A fears that it will lose its lead, and wants to leave the scheme. What could the association best offer it?',
    correct: 'Code numbers in place of names, and useful figures on its weaker points',
    wrong: [err('A promise that the others will not be told that such a firm exists', 'Took away the use of the comparison.', 'The others need to know what is possible.', true), err('A visit of all members to Firm A to study its methods', 'Asked for just what Firm A fears.', 'It would give its lead away without a return.'), err('A rule that no member may leave the scheme', 'Used force in a scheme that lives on trust.', 'Members who are forced send poor figures.')],
    why: 'Secrecy takes away the fear, and a gain of its own gives Firm A a reason to stay. No firm is best in everything.',
  },
  {
    stem: 'A comparison shows Firm A with the highest wages for an hour and the lowest wages for a unit. A director wants to cut the rate of pay to the average. What is the best comment?',
    correct: 'The pay may be what brings the pace, so look at the cost of a unit',
    wrong: [err('The cut is right, as the rate is the highest of all', 'Looked at the rate only.', 'For the firm the wages in a unit count, and they are the lowest.', true), err('The cut is right, if the number of workers is raised as well', 'Went on from the same mistake.', 'More people at a slower pace would raise the cost of a unit.'), err('The figures must be wrong, as high pay always means high cost', 'Did not think of the pace.', 'Quick work can more than make up for a high rate.')],
    why: 'Wages a unit = rate × hours a unit. The best people may leave if the rate is cut, and with them the pace.',
  },
  {
    stem: 'Firm A hires all its machines by the year. The other members own theirs. Firm A shows a return on capital of 30%, and the group average is 18%. What has to be done before Firm A is called the best?',
    correct: 'Treat hired and owned machines alike in all firms',
    wrong: [err('Nothing, as 30% is far above the average of 18%', 'Compared two different kinds of capital.', 'The machines of Firm A are missing in its capital, and those of the others are in it.', true), err('Take the hire out of the costs of Firm A, and leave its capital as it is', 'Changed the profit and not the capital.', 'Then Firm A would use its machines for nothing.'), err('Leave Firm A out of the scheme, as it has too little capital', 'Gave up the comparison.', 'Its figures can be put on one footing.')],
    why: 'Hire lowers the profit, and machines that are owned raise the capital. Both have to be shown in one way before the returns are compared.',
  },
  {
    stem: 'All members use the same carriers at the same rates. Firm A shows freight on material of ₹ 9 a unit, and the group ₹ 4. Firm A lies far from the suppliers. How should its manager read this line?',
    correct: 'As a cost of its place, shown apart from the use and the price of material',
    wrong: [err('As a sign that the buyer of Firm A works badly', 'Blamed a person for a distance.', 'The rates are the same for all. Only the way is longer.', true), err('As a fault in the rules, so that freight should be left out for all', 'Removed a real cost.', 'The freight is paid. It only has another cause than poor work.'), err('As a saving of ₹ 5 a unit that Firm A can reach next year', 'Took each gap for a possible saving.', 'The firm cannot move nearer to the suppliers within a year.')],
    why: 'A gap from the place of a firm is real, but better work does not close it. In a line of its own it does not hide the other gaps.',
  },
  {
    stem: 'The output a worker is 40 units a day in Firm A and 80 in the group. Firm A makes all parts itself, and the other members buy them ready made. What does the ratio show?',
    correct: 'Little, until only the steps that all firms do are counted',
    wrong: [err('That workers of Firm A are half as quick as the others', 'Read the ratio as pace.', 'A part of the workers of Firm A makes parts, which the others buy.', true), err('That Firm A should buy its parts, as making them is too slow', 'Went from the ratio to a decision.', 'This needs the cost of making against the price of buying.'), err('That Firm A has too few workers for its output', 'Turned the ratio round.', 'It has more workers for each unit than the others.')],
    why: 'The workers in the two figures do different work. Counted on the same steps, the ratio can say something about the pace.',
  },
  {
    stem: 'Two years ago Firm A made a unit for ₹ 100, against ₹ 92 in the group. Now it is ₹ 104 against ₹ 101. The rules did not change, and prices of inputs rose alike for all. The owner says that the scheme has brought nothing, as the cost went up. What is right?',
    correct: 'The gap fell from ₹ 8 to ₹ 3, so Firm A has caught up',
    wrong: [err('The owner is right, as the cost rose by ₹ 4 a unit', 'Looked at one firm alone.', 'Dearer inputs raised the cost of every member.', true), err('Firm A is now the best member, as its cost rose the least', 'Took the change for the level.', 'Its cost still lies above the average.'), err('Nothing can be said, as both figures went up', 'Gave up too soon.', 'The gap between the two can be followed from year to year.')],
    why: 'What moves all members alike cancels out in the gap. This is the use of a yardstick from outside.',
  },
];
const scenes = sceneTemplate({
  id: 'K33.what-the-comparison-tells',
  conceptId: 'c5',
  difficulty: 'complex',
  hints: ['Which part of the figure differs, and which part does not?', 'Who or what lies behind it?'],
  scenes: COMPARE,
});

// ---------------------------------------------------------------- gains, limits and the law (c7)

const LIMITS: Fact[] = [
  fact('A comparison shows a firm where it stands, but not by itself what to do.', 'A comparison shows a firm what to do, so no further study is needed.', 'It points to the weak spot. The cause must still be found.'),
  fact('Averages of a poor trade can make a poor firm look good.', 'A firm that reaches the average of its trade works well.', 'The whole trade may use old methods.'),
  fact('Figures that come a year late are of little use to a member.', 'Figures are as useful after a year as after a month.', 'Prices and methods move on.'),
  fact('Fear for secrets is a common reason why firms do not join.', 'Fear for secrets is no hurdle, as costs are published by law.', 'Costs of a unit are private figures. Code numbers and a neutral body help.'),
  fact('The gain for small firms can be large, as they get cost advice that they could not pay for alone.', 'Small firms gain nothing, as only large firms can lower their costs.', 'The association spreads the cost of good advice over all members.'),
  fact('A uniform cost basis helps a trade to put its case before the government.', 'A uniform cost basis is forbidden in talks with the government.', 'Costs worked out by one set of rules are easier to believe.'),
  fact('Too much uniformity can keep a firm from finding a better way of costing.', 'The more uniform all firms are, the more new ideas they have.', 'Rules made for all are slow to change.'),
  fact('The scheme costs money for staff and reports, and must earn it back.', 'The scheme costs nothing, as each firm keeps accounts anyway.', 'Figures have to be changed to the common footing, checked and compared.'),
  fact('Rival firms may compare costs, but may not agree on their selling prices.', 'Rival firms that compare costs may also agree on their selling prices.', 'Section 3 of the Competition Act, 2002 forbids such agreements (December 2026).'),
  fact('A price for a whole trade can be fixed by a public body that has the power to do so.', 'A price for a whole trade can be fixed by its members if they all agree.', 'An agreement of rivals on prices is a cartel.'),
  fact('With a uniform price at the average cost, a firm with a lower cost earns more.', 'With a uniform price at the average cost, all firms earn the same.', 'The price is the same, and the costs are not.'),
  fact('A uniform price based on the average cost pushes dear firms to lower their costs.', 'A uniform price based on the average cost protects dear firms from any change.', 'They earn less than the promised return, or even lose.'),
];
const limits = factTemplate({
  id: 'K33.true-gains-and-limits',
  conceptId: 'c7',
  difficulty: 'medium',
  about: 'the gains and limits of comparing firms',
  hints: ['Who learns what from the figures, and what do they leave open?'],
  facts: LIMITS,
});

const three = statementsTemplate({
  id: 'K33.three-statements-uniform-costing',
  conceptId: 'c1',
  difficulty: 'complex',
  about: 'uniform costing and inter-firm comparison',
  hints: ['Rules or results? Test each statement with two firms of your own.'],
  facts: [...NATURE, ...MANUAL, ...LIMITS],
});

const tf = tfTemplate({
  id: 'K33.tf-comparing-firms',
  conceptId: 'c7',
  difficulty: 'medium',
  hints: ['Would the statement still hold if the members were rivals who distrust each other?'],
  facts: [
    fact('Members get more out of a comparison if ratios are shown beside the rupees.', 'Members get more out of a comparison if only totals in rupees are shown.', 'Totals mostly show the size of a firm.'),
    fact('A neutral office should collect the figures of the members.', 'The largest member should collect the figures of the others.', 'Rivals do not like to hand their costs to a rival.'),
    fact('The best figure of the group can be shown beside the average.', 'Only the average may be shown, as the best figure is of no use.', 'The best figure shows what can be reached.'),
    fact('A firm outside the average has a question to answer, and not yet a fault.', 'A firm outside the average has been proved to work badly.', 'Place, size or product may explain the gap.'),
    fact('An exchange of planned selling prices between rivals can break the law.', 'An exchange of planned selling prices between rivals is a normal part of uniform costing.', 'It can help rivals to act together on prices. The scheme should keep to past costs and ratios.'),
    fact('A comparison over several years shows whether a gap closes.', 'A comparison should be made only once, as the gaps stay the same.', 'The trend tells whether the steps taken work.'),
    fact('Members need a gain of their own, or the figures will soon stop coming.', 'Members send good figures even if they get nothing back.', 'It is work to prepare them.'),
    fact('If one member changes its rules without a word, the comparison misleads all.', 'If one member changes its rules, only its own figures lose their use.', 'Its figures are also in the average of the group.'),
    fact('Products must be alike, or be turned into a common unit, before costs a unit are compared.', 'Costs a unit can be compared for any products, as a unit is a unit.', 'A small and a large pump do not cost the same to make.'),
    fact('Some costs should differ between firms, and the comparison does not try to make them equal.', 'The comparison has done its work only when all firms have the same costs.', 'Its aim is to explain gaps, and to close those that can be closed.'),
    fact('Larger members must be ready to share what they know with smaller ones.', 'Larger members need not share anything, as a scheme works without them.', 'Small firms gain most from the methods of large ones, and the averages need the figures of all.'),
    fact('Members must agree on terms and cost period before the first comparison.', 'Members can agree on terms and cost period after the first comparison.', 'Figures that were worked out in different ways cannot be compared.'),
  ],
});

export const wordTemplates: Template[] = [...[nature, heading, match, manual, why, limits, scenes, three].map(twoMarks), twoMarks(tf)];
