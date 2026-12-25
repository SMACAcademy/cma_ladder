/** K06 word templates: the four groups in doubtful cases, ways of reading a report, real and unreal savings, and what a report hides. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks, type Group } from './K06.shared';

const CATS: Record<Group, Category> = {
  prevent: { label: 'Prevention cost', means: 'This is spent so that faults do not arise at all.' },
  appraise: { label: 'Appraisal cost', means: 'This is spent on finding out whether something is good.' },
  inside: { label: 'Internal failure cost', means: 'This comes from faults that are found before the customer has the goods.' },
  outside: { label: 'External failure cost', means: 'This comes from faults that have reached the customer.' },
};
const DOUBTFUL: Item<Group>[] = [
  item('Engineers visit the supplier of a valve and help it to keep its bores true.', 'prevent', 'appraise', 'Nothing is tested here. Good valves are made possible.'),
  item('A team goes through the drawings of a new cooker and changes a part that could be fitted the wrong way round.', 'prevent', 'inside', 'The fault is removed before a single cooker exists.'),
  item('Clerks of a mail-order firm are taught to enter orders so that sizes are not mixed up.', 'prevent', 'outside', 'The course keeps wrong parcels from being sent.'),
  item('A plan is written that says who checks what, how often, and what happens after a fault.', 'prevent', 'appraise', 'Planning comes before any check. It belongs to prevention.'),
  item('A laboratory breaks 30 of every 10,000 helmets to see whether they hold.', 'appraise', 'inside', 'The helmets are used up by the test, and not because they were bad.'),
  item('The machine that measures each shaft is written off over eight years.', 'appraise', 'prevent', 'The machine finds bad shafts. It does not keep them from being made.'),
  item('Each lorry load of wheat is sampled at the gate before it is unloaded.', 'appraise', 'prevent', 'The wheat is as it is. The sample only shows its quality.'),
  item('A second clerk reads one in ten bills before they are posted.', 'appraise', 'outside', 'The clerk looks for faults, and is paid even if there are none.'),
  item('A batch of dough is thrown away because salt was weighed out twice.', 'inside', 'outside', 'The fault is found in the bakery, and the dough is lost.'),
  item('Plates with a small scratch are sold in the works shop at 40% off.', 'inside', 'outside', 'The scratch was seen before the sale. The lost 40% is the price of the fault.'),
  item('Overtime is paid to sew on collars again before the shirts are packed.', 'inside', 'appraise', 'The overtime repairs what went wrong in the works.'),
  item('The paint shop stands idle for a shift because the frames from the welding shop are crooked.', 'inside', 'prevent', 'The idle shift is caused by a fault that was found in the works.'),
  item('A hotel gets a price cut so that it keeps towels whose colour has run.', 'outside', 'inside', 'The towels had reached the buyer.'),
  item('A maker rings up all owners of a stove and calls back a tap that may leak.', 'outside', 'prevent', 'The stoves are already in the kitchens. The recall is caused by a fault that got out.'),
  item('Spare fans stand ready at the dealers for buyers whose own fan fails in the first year.', 'outside', 'inside', 'They are needed only because fans fail in the homes of buyers.'),
  item('A court orders a maker of ladders to pay for a fall.', 'outside', 'inside', 'The ladder had been sold, and the harm was done outside.'),
];
const group = classifyTemplate<Group>({
  id: 'K06.group-of-a-doubtful-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: CATS,
  items: DOUBTFUL,
  ask: 'To which group of quality costs does this belong?',
  hints: ['Does it avoid the fault, look for it, or follow from it? If it follows, where was the fault found?'],
});

const terms = matchTemplate({
  id: 'K06.match-the-words-of-the-report',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Cost of good quality', 'What is spent on avoiding faults and on looking for them'],
    ['Cost of poor quality', 'What faults cost, in the works and at the customer'],
    ['Rework', 'Putting a faulty piece right so that it can be sold'],
    ['Scrap', 'Goods too faulty to be put right, less what they still bring'],
    ['Lost contribution', 'What sales that never come back would have earned'],
    ['Quality cost ratio', 'Costs of quality as a percentage of sales'],
    ['Recall', 'Calling sold goods back because they may be faulty'],
    ['Seconds', 'Goods with a small fault, sold at a lower price'],
    ['Warranty', 'A promise to put faults right free of charge for a time'],
    ['Field service', 'Repairs that are made where the customer uses the goods'],
  ],
  hints: ['Good quality is paid for before the fault. Poor quality is paid for after it.'],
});

const OF_REPORT: Fact[] = [
  fact('Costs of quality are best shown as a share of sales as well as in rupees.', 'Costs of quality should be shown in rupees only, as shares confuse the reader.', 'When sales grow, the rupees may rise although quality gets better.'),
  fact('A report on quality costs brings together sums that lie in many accounts.', 'A report on quality costs is found in the ledger under one heading.', 'Rework may be hidden in wages, and returns in the cost of selling.'),
  fact('Lost sales can be shown in a quality report as an estimate, marked as such.', 'Lost sales must stay out of a quality report, as no bill proves them.', 'They are often the largest part of the damage. A careful estimate is better than silence.'),
  fact('Scrap is entered at its cost less what its sale brings.', 'Scrap is entered at the price at which good units are sold.', 'The firm loses what it has put into the piece, less what the scrap dealer pays.'),
  fact('The report should show the four groups apart from each other.', 'The report need only show the total of the four groups.', 'Only then can one see whether more prevention has led to fewer failures.'),
  fact('Services such as banks and hospitals have costs of quality too.', 'Costs of quality arise only where goods are made.', 'A wrong bill must be written again, and a wrong treatment can end in court.'),
  fact('If prevention rises this year, failures may fall only next year.', 'If prevention rises this year, failures must fall in the same year.', 'Training and new designs need time to work, and old goods are still with the buyers.'),
  fact('A low cost of quality can mean that faults are not reported.', 'A low cost of quality proves that there are few faults.', 'If people are blamed for scrap, they hide it.'),
  fact('The ratios of two years can be compared only if the same items were counted.', 'The ratios of two years can always be compared, whatever was counted.', 'If returns are counted for the first time, the ratio jumps although nothing has got worse.'),
  fact('The cause of a failure may lie in another department than the one that shows its cost.', 'The department that shows the cost of a failure has always caused it.', 'A weak drawing leads to rework in the assembly shop.'),
  fact('Tests that find a fault earlier make it cheaper.', 'It costs the same whether a fault is found early or late.', 'Each further step adds work to a piece that will be thrown away or taken apart.'),
  fact('The report serves to choose where to act, and not only to record.', 'The report has done its work once the figures are filed.', 'The largest failure item shows where the search for causes should begin.'),
];

const reportTrue = factTemplate({
  id: 'K06.true-of-the-quality-report',
  conceptId: 'c7',
  difficulty: 'easy',
  about: 'a report on the costs of quality',
  facts: OF_REPORT,
  hints: ['Think of what the reader is to do with the report.'],
});

const OF_LEVEL: Fact[] = [
  fact('Total quality cost is lowest where the next rupee on prevention saves just one rupee of failures.', 'Total quality cost is lowest where the firm spends nothing on prevention.', 'As long as a rupee saves more than a rupee, going on lowers the total.'),
  fact('Failure costs fall when prevention works.', 'Failure costs rise when prevention works.', 'Fewer faults mean less scrap, fewer repairs and fewer lost buyers.'),
  fact('Money spent on tests cannot by itself lower the number of faults that are made.', 'Money spent on tests lowers the number of faults that are made.', 'A test finds the fault after it has been made. It becomes useful when its findings lead to the cause.'),
  fact('The level with the lowest total need not be the one at which both halves are equal.', 'The level with the lowest total is always the one at which both halves are equal.', 'What counts is how fast each half changes, not how large it is.'),
  fact('If lost buyers are left out of failure costs, a firm will spend too little on prevention.', 'If lost buyers are left out of failure costs, a firm will spend too much on prevention.', 'The saving from fewer faults then looks smaller than it is.'),
  fact('The level that is best today may be too low in five years.', 'The level that is best today will stay the best for good.', 'Prevention gets cheaper with experience, and buyers expect more.'),
  fact('The view that zero faults is the right aim rests on failure costs that are larger than the ledger shows.', 'The view that zero faults is the right aim rests on the idea that prevention costs nothing.', 'If each fault also costs buyers and good name, it pays to go on for much longer.'),
  fact('Some measures lower prevention cost and failure cost together.', 'Prevention cost and failure cost can never fall together.', 'A design with fewer parts is simpler to make and has less that can go wrong.'),
  fact('For goods on which lives depend, the lowest cost is not the right test.', 'For goods on which lives depend, the lowest cost is the only test.', 'Nobody would weigh a failing brake against the cost of its test.'),
  fact('A large sum saved by the first measures says little about the next one.', 'If the first measures saved a large sum, the next one must save as much.', 'The easy faults are removed first. Each step must be judged by its own cost and saving.'),
  fact('Tests may be cut when faults have become rare.', 'Tests must be raised when faults have become rare.', 'The rarer the faults, the less a test finds for its money.'),
  fact('A sum for prevention should be judged by the faults it avoids.', 'A sum for prevention should be judged by last year’s budget.', 'The budget of last year says nothing about what is gained now.'),
];
const levelStatements = statementsTemplate({
  id: 'K06.statements-on-how-much-to-spend',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'how much a firm should spend on quality',
  facts: OF_LEVEL,
  hints: ['Compare the next step with what this step saves.'],
});

const LOST: Fact[] = [
  fact('Contribution lost with buyers who stay away is a cost of external failure.', 'Contribution lost with buyers who stay away is no cost, as nothing is paid.', 'The money would have come in without the fault. It is an opportunity cost.'),
  fact('Lost sales are counted at their contribution.', 'Lost sales are counted at their selling price.', 'What is not sold need not be made, so its variable cost is saved.'),
  fact('If a machine is fully used, rework also costs the contribution of the goods it keeps out.', 'If a machine is fully used, rework costs only its material and power.', 'The minutes of the rework are taken from goods that could be sold.'),
  fact('If a machine has free hours, rework costs no lost contribution.', 'Rework costs lost contribution on each machine, busy or not.', 'Free hours keep no other goods out.'),
  fact('A buyer who complains gives the firm a chance that a silent one does not.', 'A buyer who complains does more harm than one who leaves without a word.', 'The complaint can be settled, and its cause found. The silent buyer is gone.'),
  fact('Reported profit already contains the effect of sales that did not take place.', 'Contribution from lost sales must be taken off the reported profit once more.', 'Those sales are missing in the revenue. In the quality report they are shown to tell how much faults cost.'),
  fact('A price cut that keeps an angry buyer is a cost of external failure.', 'A price cut that keeps an angry buyer is a cost of prevention.', 'The fault has already reached the buyer. The cut repairs the harm and prevents no fault.'),
  fact('An estimate of lost sales should state how it was made.', 'An estimate of lost sales should be entered as if it had been measured.', 'A reader can then judge how far to trust it, and what a better survey would be worth.'),
  fact('One faulty piece can cost more sales than one.', 'One faulty piece can cost one sale at the most.', 'The buyer tells others, and would perhaps have bought several times.'),
  fact('Sales that will be lost next year through faults of this year lower the profit of next year.', 'Sales that will be lost next year through faults of this year must be charged to the profit of this year.', 'The sales of next year will be lower by themselves. The quality report of this year may show the loss as an estimate.'),
  fact('Sales that a rival’s campaign has taken away are not a cost of poor quality.', 'All sales that fall away in a year are a cost of poor quality.', 'Only sales lost because of faults belong here.'),
  fact('A quick, friendly repair can keep a buyer.', 'A buyer who had one fault is lost, whatever the firm does.', 'Good handling of a complaint costs money and can save the later contribution.'),
];
const lostTf = tfTemplate({ id: 'K06.tf-lost-sales-and-buyers', conceptId: 'c3', difficulty: 'medium', facts: LOST, hints: ['What would be different if the fault had not occurred?'] });

type S = 'cash' | 'time' | 'moved' | 'none';
const SAVINGS: Item<S>[] = [
  item('Fewer cans leak. The firm buys 6 tonnes less tin for the same number of good cans.', 'cash', 'time', 'Less tin is paid for.'),
  item('Fewer shoes are sent back. The bill for return freight falls by ₹ 3 lakh.', 'cash', 'moved', 'The carrier is paid less, and nobody else pays more.'),
  item('Rework used to be done in paid overtime. Now there is no rework, and the overtime ends.', 'cash', 'time', 'The overtime was paid by the hour and is no longer paid.'),
  item('Free spare parts under warranty cost ₹ 4 lakh less, as fewer pumps fail.', 'cash', 'none', 'Fewer parts are bought and given away.'),
  item('Rework falls by 200 hours a month. The people are on monthly pay and stay. There are no further orders.', 'time', 'cash', 'The wages are the same. The hours are worth something only when they are used.'),
  item('A test is no longer needed. The tester, who has a fixed contract, now has free afternoons without other work.', 'time', 'cash', 'The pay goes on. The afternoons are a chance and not yet a gain.'),
  item('A leased paint booth is free for 30 hours a month, as fewer doors are painted again. No order waits for it. The paint saved is counted elsewhere.', 'time', 'cash', 'The lease is paid in any case. The free hours can be sold later.'),
  item('A works stops testing its castings. The next works of the same group finds the cracks and pays more for sorting.', 'moved', 'cash', 'The group pays the same or more, in another place.'),
  item('Suppliers must now test all parts themselves and have raised their prices by what the test costs them.', 'moved', 'cash', 'The buyer pays for the test in the price.'),
  item('Repairs under warranty are booked to the sales office from this year. The works reports lower costs of quality.', 'moved', 'cash', 'The repairs are as many as before. Only the account has changed.'),
  item('Costs of quality fall from 6% to 5% of sales, only because prices were raised by 20%. The costs in rupees are the same.', 'none', 'cash', 'The ratio fell because its base grew. No rupee was saved.'),
  item('Costs of quality fell by 10%, and so did the number of units made and sold. Cost for each unit is unchanged.', 'none', 'cash', 'Less was made, so fewer faults were made. The quality is the same.'),
  item('Costs of quality are ₹ 2 lakh lower, as the report leaves out scrap this year. As much was thrown away as last year.', 'none', 'moved', 'An item was not counted. The waste is still there.'),
];
const saving = classifyTemplate<S>({
  id: 'K06.what-kind-of-saving',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    cash: { label: 'A real saving of money', means: 'Then less would be paid out for the same good output.' },
    time: { label: 'Only free time, not yet money', means: 'Then hours would be free while pay or rent goes on.' },
    moved: { label: 'A cost that has only moved elsewhere', means: 'Then another account, works or partner would bear it now.' },
    none: { label: 'No saving, only another base or count', means: 'Then the figure would have changed without any change in the work.' },
  },
  items: SAVINGS,
  ask: 'What has really been gained?',
  hints: ['Ask who pays how much less, and whether the work itself has changed.'],
});

const READ: Scene[] = [
  {
    stem: 'Over three years, the prevention cost of a maker of prams rises from 0.5% to 1.4% of sales. Appraisal stays at 1.2%. Failures fall from 6.0% to 2.9%. What does this tell?',
    correct: 'Each point spent on prevention came with a much larger fall in failures',
    wrong: [
      err('The firm spends too much, since prevention has almost tripled in three years', 'Looked at one line only.', 'It costs 0.9 points more, and failures cost 3.1 points less.', true),
      err('Appraisal has worked best, since its share has stayed the same all the time', 'Praised the line that did not move.', 'A constant line cannot explain the fall.'),
      err('Nothing certain, since shares of sales cannot be compared between years', 'Threw out the measure.', 'Shares are used just to make years comparable.'),
    ],
    why: 'The total falls from 7.7% to 5.5%. The figures do not prove the cause, but they fit the plan: prevention up first, failures down after it.',
  },
  {
    stem: 'A dairy tests far more than last year. Internal failures rise from 1% to 2.2% of sales, and external failures fall from 3.5% to 1.1%. The works manager is blamed for the rise. What is the fair reading?',
    correct: 'More faults are caught in the works that customers would have found before',
    wrong: [
      err('More faults are made in the works, so the machines must have become worse', 'Read internal failures alone.', 'Both failure lines together fell from 4.5% to 3.3%.', true),
      err('Fewer faults are made in the works, so the tests can now be given up again', 'Took finding for avoiding.', 'Without the tests, the faults would reach customers again.'),
      err('Internal and external failures are not linked, so both must be judged alone', 'Cut the link between them.', 'A fault caught inside does not get outside.'),
    ],
    why: 'Tests move faults from outside to inside, where they are cheaper. The next step is to use what they show and remove the causes.',
  },
  {
    stem: 'In a slow year, sales of a lift maker fall by 30%. Costs of quality fall by 10% and rise as a share of sales. Pay of inspectors and testing gear make up most of them. What should the board conclude first?',
    correct: 'Most of these costs are fixed, so the share had to rise when sales fell',
    wrong: [
      err('Quality has become worse, since the share of sales has risen this year', 'Took the ratio at face value.', 'The base fell faster than fixed costs can fall.', true),
      err('Quality has become better, since the costs have fallen by a tenth in all', 'Took the amount at face value.', 'With 30% less work, lower variable costs are no sign of better work.'),
      err('Inspectors should have been paid by the number of lifts sold in the year', 'Went for pay rules.', 'This would not tell the board how good the lifts are.'),
    ],
    why: 'When volume moves, look at each group and at a second measure, such as failures for each 100 lifts.',
  },
  {
    stem: 'A maker of tiles spends 0.2% of sales on prevention, 3.8% on tests and 5% on failures. Tests have grown every year, and failures have not changed. What fits the figures best?',
    correct: 'Faults are sorted out again and again, but their causes stay in place',
    wrong: [
      err('The tests are too few, so their share must grow until failures come down', 'Asked for more of the same.', 'Years of more tests have not lowered the failures.', true),
      err('The tests are useless, so all of them should be given up from tomorrow on', 'Went to the other end.', 'Until fewer faults are made, tests protect the buyers.'),
      err('Prevention is as low as it should be, since its share is the smallest one', 'Took a low cost for a good one.', 'With failures at 5%, there is much that prevention could save.'),
    ],
    why: 'A high appraisal line with steady failures is the mark of a firm that inspects and does not learn.',
  },
  {
    stem: 'The report of a phone maker shows external failures of 1% of sales in the year of a new model, and 4% in the next, when hardly anything was changed in the works. Phones have a warranty of two years. Which reading is best?',
    correct: 'The faults were built in in the first year and are paid for in the second',
    wrong: [
      err('The people in the works have become careless in the second of the years', 'Blamed the year in which the bill came.', 'Hardly anything changed there. Repairs follow the sale with a delay.', true),
      err('The buyers have become more demanding in the second of the two years', 'Blamed the buyers.', 'The case gives no sign of this. The delay explains the figures.'),
      err('The report is wrong, since external failures cannot rise without a cause', 'Doubted the figures.', 'There is a cause. It lies a year back.'),
    ],
    why: 'Failures should also be shown by the month in which the goods were made. Then the cost falls on the year that caused it.',
  },
  {
    stem: 'Two works of a group make the same lamps. Works E reports quality costs of 3% of sales, works F 8%. A visit shows that E enters only scrap and that F enters all four groups. What follows for the group?',
    correct: 'Nothing can be said until both works count the same items in one way',
    wrong: [
      err('Works E has the better quality, since its share of sales is much lower', 'Compared unlike figures.', 'Three of four groups are missing at E.', true),
      err('Works F has the better quality, since it spends more money on quality', 'Took a high cost for a good result.', 'Part of the 8% may be failures. The split is not given.'),
      err('Works F should enter only scrap from now on, so that both can be compared', 'Levelled the reports downwards.', 'Both would then hide most of what quality costs.'),
    ],
    why: 'A comparison needs one list of items and one base for both works.',
  },
  {
    stem: 'After a course for its cooks, a chain of canteens reports complaints of 40 a month instead of 90. At the same time it has closed the counter where complaints were taken. What should the owner do before praising the course?',
    correct: 'Measure faults in a way that does not depend on the closed counter',
    wrong: [
      err('Praise the course at once, since complaints have fallen by more than half', 'Trusted a count that has changed.', 'It may be harder to complain now.', true),
      err('Call the course a failure, since the counter was closed at the same time', 'Drew the opposite conclusion too quickly.', 'The course may have helped. The figures cannot show it.'),
      err('Open two counters, since more complaints would show a better service', 'Wanted more complaints.', 'A counter helps to hear them. Their number is not an aim.'),
    ],
    why: 'Two things changed together. Plates sent back or a survey of guests would show the effect of the course.',
  },
  {
    stem: 'A maker of saws lists its failures: 60% of their cost comes from one weld, 25% from late parts, and 15% from ten other causes. Its budget for prevention is divided equally among twelve teams. What would you change?',
    correct: 'Put most of the budget on the weld, where the largest cost arises',
    wrong: [
      err('Keep the split, since each of the twelve teams should feel responsible', 'Put fairness before effect.', 'Ten teams would work on 15% of the cost.', true),
      err('Put most of the budget on the ten small causes, as there are more of them', 'Counted causes and not their cost.', 'All ten together make up less than the late parts alone.'),
      err('Put the whole budget into tests, so that no bad weld can leave the works', 'Chose to find faults rather than avoid them.', 'The weld would still be bad and would still be thrown away.'),
    ],
    why: 'The report should steer the money: the largest failure first, as long as its cause can be removed at a fair cost.',
  },
  {
    stem: 'A firm that makes chairs has cut its training for operators to save ₹ 5 lakh. In the same quarter, costs of quality fall by ₹ 4 lakh. The accountant warns against celebrating. Why?',
    correct: 'Failures from less training will show up only in the later quarters',
    wrong: [
      err('Training should never have been counted among the costs of quality', 'Moved the line out of the report.', 'Training against faults is a prevention cost.', true),
      err('The fall is too small, since ₹ 5 lakh had been the aim of the cut', 'Looked at the gap to the target.', 'The missing lakh is not the danger.'),
      err('Costs of quality must always rise in a quarter with less training', 'Expected the effect too early.', 'The harm comes with a delay, so the first figures look good.'),
    ],
    why: 'Prevention can be cut at once, and the faults follow later. A report for one quarter rewards the wrong decision.',
  },
  {
    stem: 'A shirt maker finds that a faulty cloth costs ₹ 40 if it is seen on arrival, ₹ 190 after sewing and ₹ 900 at the buyer. Which use of these three figures is right?',
    correct: 'A test on arrival is worth more than one at the end of the line',
    wrong: [
      err('A test at the end of the line is best, since it sees each fault there is', 'Put completeness before cost.', 'By then ₹ 190 is lost for each bad cloth.', true),
      err('No test is needed, since most cloths are good when they come in', 'Overlooked what the few bad ones cost.', 'One bad cloth at the buyer costs as much as 22 seen on arrival.'),
      err('All three figures should be added to find the cost of one bad cloth', 'Added what excludes each other.', 'A bad cloth is found once: early, late or by the buyer.'),
    ],
    why: 'The later a fault is found, the more work it has taken with it. The best place to look is where the fault enters.',
  },
  {
    stem: 'Prevention at a maker of taps rose from ₹ 8 lakh to ₹ 20 lakh, and failures fell from ₹ 70 lakh to ₹ 40 lakh. A further ₹ 15 lakh of prevention would lower failures by about ₹ 9 lakh. The quality head asks for it, “as the last step paid so well”. What is the right answer?',
    correct: 'No on these figures: the next step costs more than it saves',
    wrong: [
      err('Yes, since prevention has saved ₹ 2.50 for each rupee so far', 'Carried the past over to the next step.', 'Now each rupee would save only 60 paise.', true),
      err('Yes, since failures of ₹ 40 lakh are still higher than prevention', 'Compared the halves.', 'It matters what the next rupee does, not which half is larger.'),
      err('No, since prevention should always be lower than the failures are', 'Gave a rule that does not exist.', 'Prevention may be higher if it saves enough.'),
    ],
    why: '₹ 15 lakh against ₹ 9 lakh. Only if lost buyers are missing in the ₹ 9 lakh could the step still be worth it. This is the question to ask the quality head.',
  },
  {
    stem: 'A bus maker’s report shows that rework in the paint shop costs ₹ 12 lakh. The paint shop says that the sheets arrive with rust. Who should bear the cost in the report, if it is to change something?',
    correct: 'The place where the rust arises, as only that place can stop it',
    wrong: [
      err('The paint shop, as the hours and the paint are used up there', 'Charged the place of the repair.', 'The painters cannot keep the sheets from rusting before they arrive.', true),
      err('All shops in equal parts, as quality is the work of everybody', 'Hid the cause behind a kind word.', 'If all pay, nobody has a reason to act.'),
      err('Nobody, as rework is a normal part of making buses', 'Accepted the fault.', 'What is called normal is never looked into.'),
    ],
    why: 'A cost is best shown where its cause can be removed: the store, the press shop or the supplier.',
  },
];
const reading = sceneTemplate({ id: 'K06.read-the-trend', conceptId: 'c2', difficulty: 'medium', scenes: READ, hints: ['Look at all four groups, at their base, and at the time between cause and cost.'] });

const HIDDEN: Scene[] = [
  {
    stem: 'A works writes: “Rework cost us nothing, as our own people did it in normal hours.” The works turned away orders in the same month. What does the report miss?',
    correct: 'The contribution of the orders that these hours could have filled',
    wrong: [
      err('The wages of these people, which should now be paid a second time', 'Counted the wages twice.', 'The wages are paid once, with or without rework.', true),
      err('The selling price of the orders that these hours could have filled', 'Took the price for the loss.', 'Material for the orders was not bought either.'),
      err('Nothing at all, as wages of normal hours are the same in any case', 'Looked at wages only.', 'The hours were scarce, since orders were turned away.'),
    ],
    why: 'Where hours are scarce, an hour of rework costs what the hour would have earned.',
  },
  {
    stem: 'A supplier of brakes wants to give up its last test, as total quality cost would be ₹ 6 lakh lower without it. About three faulty brakes a year would then reach cars. What should decide?',
    correct: 'The danger to people, which no lower total can make up for',
    wrong: [
      err('The ₹ 6 lakh, as the level with the lowest total is the best one', 'Used the cost rule where it does not hold.', 'The rule weighs money against money, not against lives.', true),
      err('The number three, as it is small beside all the brakes made', 'Took a small number for a small harm.', 'Each of the three may cost a life.'),
      err('The wish of the testers, as they would have to look for new work', 'Turned to another matter.', 'Their work matters, but it does not decide whether the test is needed.'),
    ],
    why: 'Safety is a limit within which costs are lowered. It is not a line in the sum.',
  },
  {
    stem: 'The board of a tyre maker sets a bonus for each department whose scrap falls. Scrap falls by half within a month. Returns rise in the following quarter. What has probably happened?',
    correct: 'Doubtful tyres were passed on, as scrap had become costly to report',
    wrong: [
      err('The tyres became better in a month, and the buyers became stricter', 'Believed the figure.', 'Better tyres would not come back more often.', true),
      err('The tests became stricter, so that more tyres were sent to buyers', 'Mixed up the direction.', 'Stricter tests let fewer tyres pass.'),
      err('The two figures are not linked, as scrap and returns lie far apart', 'Cut the link.', 'What is not sorted out in the works goes to the buyers.'),
    ],
    why: 'A bonus on one line moves the cost to another. The dearest fault is the one that gets out.',
  },
  {
    stem: 'A quality programme costs ₹ 30 lakh now and saves ₹ 9 lakh a year for five years. The finance head turns it down after one year: “We have lost ₹ 21 lakh.” What is wrong with this judgement?',
    correct: 'It sets a sum for five years against the saving of one of them',
    wrong: [
      err('It forgets the depreciation, which would make the loss even larger', 'Added the price a second time.', 'The ₹ 30 lakh already is the price.', true),
      err('It forgets the interest, without which the programme would be free', 'Took interest for the whole matter.', 'Interest makes later savings worth less. It does not make the price vanish.'),
      err('Nothing is wrong, as a programme must earn its price in one year', 'Made one year the rule for all plans.', 'By this rule no machine could ever be bought.'),
    ],
    why: 'The five savings must be brought to today and set against the price. At 10% they are worth about ₹ 34 lakh.',
  },
  {
    stem: 'A caterer’s failures fall from ₹ 24 lakh to ₹ 15 lakh. The new owner takes this for the work of the new quality head. In the same year, the caterer gave up its two most difficult menus. What should be found out first?',
    correct: 'How failures of the menus that remained have changed',
    wrong: [
      err('How much the new quality head is paid in comparison with others', 'Turned to another question.', 'The pay says nothing about the cause of the fall.', true),
      err('How much higher failures would have been with three difficult menus', 'Asked about a case that never was.', 'There were two, and they are gone.'),
      err('How the failures have changed as a share of last year’s sales', 'Changed the base, but kept the mix.', 'The two difficult menus would still blur the picture.'),
    ],
    why: 'Like must be compared with like. If the other menus have as many faults as before, the fall comes from the menus given up.',
  },
  {
    stem: 'Two plans lower the faults of a pen maker by the same number. Plan L is a machine that sorts out bad pens at the end. Plan M is a better mould. Both cost the same a year. The report for both shows “faults at the buyer: none”. Which difference does this line hide?',
    correct: 'With plan L the bad pens are still made and thrown away',
    wrong: [
      err('With plan M the bad pens are still made and thrown away', 'Turned the two plans round.', 'The better mould makes good pens from the start.', true),
      err('With plan L more pens will be sold in the shops', 'Saw a gain where none is named.', 'Buyers get the same good pens in both cases.'),
      err('There is no difference, as both plans cost the same', 'Looked at one cost only.', 'With plan L, material and work go into pens that nobody gets.'),
    ],
    why: 'Sorting out protects the buyer. Avoiding the fault protects the buyer and saves the material too.',
  },
  {
    stem: 'A maker of kitchen scales charges ₹ 2 of “quality overhead” to each scale, the simple model and the new one alike. Almost all returns are of the new model. What will the managers believe by mistake?',
    correct: 'That the new model earns more than it really does',
    wrong: [
      err('That the simple model earns more than it really does', 'Turned the effect round.', 'The simple model bears cost that it does not cause.', true),
      err('That both models have the same price in the shops', 'Mixed up cost and price.', 'The overhead says nothing about prices.'),
      err('That the returns have ended for both of the models', 'Read something into the figure.', 'The ₹ 2 even shows that there is a cost.'),
    ],
    why: 'Quality costs should be traced to the product that causes them. Otherwise the good model pays for the bad one, and nobody sees where to act.',
  },
  {
    stem: 'A clothing firm asks its shops how many buyers complain: 2%. It concludes that 98% are content. Sales to old customers have fallen by a fifth. What has been overlooked?',
    correct: 'Many buyers with a fault say nothing and simply stay away',
    wrong: [
      err('Complaints of 2% are high, so that many shops must be closed', 'Drew a conclusion about shops.', 'Nothing in the case points to the shops.', true),
      err('Old customers buy less because they have grown older by now', 'Made up a cause.', 'A fall by a fifth in a year needs a better reason.'),
      err('Complaints should be divided by the number of complaints solved', 'Changed the ratio.', 'Silent buyers would still be missing in it.'),
    ],
    why: 'Complaints count those who speak. Repeat sales, or a call to some buyers, show the others.',
  },
  {
    stem: 'A drug maker throws away a batch worth ₹ 8 lakh at cost. Its quality report shows a loss of ₹ 14 lakh, the price at which the batch would have been sold. Capacity was free, and another batch was made for the buyer. What was the real loss?',
    correct: 'The cost of the lost batch, as the sale took place all the same',
    wrong: [
      err('The price of ₹ 14 lakh, as the batch would have been sold', 'Counted a sale that was not lost.', 'The buyer got another batch and paid for it.', true),
      err('The margin of ₹ 6 lakh, as this is what the firm did not earn', 'Took the profit for the loss.', 'The margin was earned with the second batch.'),
      err('Price and cost together, as both of them have been lost', 'Added two views of one batch.', 'The firm lost what it put into the batch, once.'),
    ],
    why: 'With free capacity and the order kept, the firm paid for one batch too many. A lost sale would have added its contribution.',
  },
  {
    stem: 'To save money, a hospital stops the second check of its medicine trays. Costs of quality fall by ₹ 3 lakh in the first quarter. The matron sees two near misses that were not reported. What should the report show beside the saving?',
    correct: 'The near misses, as the first sign of dearer faults to come',
    wrong: [
      err('Nothing more, as no patient was harmed in the first quarter', 'Waited for the harm.', 'A near miss is luck. The next one may not be.', true),
      err('The pay of the matron, as the matron now has more work to do', 'Turned to another cost.', 'The danger is the wrong medicine, not the matron’s hours.'),
      err('A higher saving, as four quarters will bring ₹ 12 lakh in all', 'Stretched the good news.', 'The saving will be eaten up if one tray goes wrong.'),
    ],
    why: 'Money saved on checks is seen at once. The risk is seen only if someone counts what nearly went wrong.',
  },
  {
    stem: 'A maker of water tanks works out that its customers lose ₹ 25 lakh a year through leaks. The firm itself pays only ₹ 4 lakh for repairs, as the warranty ends after six months. The report shows ₹ 4 lakh. What should worry the board?',
    correct: 'Customers with such losses will turn to a rival next time',
    wrong: [
      err('The firm must pay the customers ₹ 21 lakh in this year', 'Invented a duty to pay.', 'After the warranty, the case names no such duty.', true),
      err('The warranty is too long, as it costs the firm ₹ 4 lakh', 'Tried to save on the wrong side.', 'A shorter warranty would make customers lose even more.'),
      err('Nothing, as losses of the customers are not in the ledger', 'Stopped at the ledger.', 'What customers lose decides what they buy next.'),
    ],
    why: 'What a fault costs the user is a warning of sales that will be lost. It belongs in the notes to the report.',
  },
  {
    stem: 'A maker of toys can cut its faults from 5% to 1% with better plastic at ₹ 3 more for each toy. The buyer in the purchasing office refuses, as “my budget is measured by price”. Failure costs would fall by ₹ 7 for each toy. Where is the real fault?',
    correct: 'In a measure that rewards a low price and hides later failures',
    wrong: [
      err('In the plastic, as good material should never cost ₹ 3 more', 'Blamed the price.', '₹ 3 more saves ₹ 7. The material is worth it.', true),
      err('In the toys, as a fault rate of 5% cannot be lowered by plastic', 'Denied what the case states.', 'The case gives the fall to 1%.'),
      err('In the failure costs, as they should be charged to the buyers', 'Passed the cost on.', 'Customers will not pay for faults.'),
    ],
    why: 'The firm would gain ₹ 4 a toy. The office is measured in a way that makes the right decision look bad.',
  },
];
const hides = sceneTemplate({ id: 'K06.what-the-figure-hides', conceptId: 'c7', difficulty: 'complex', scenes: HIDDEN, hints: ['What would happen, or be earned, if the fault did not occur?'] });

export const wordTemplates: Template[] = [group, terms, reportTrue, levelStatements, lostTf, saving, reading, hides].map((t) => twoMarks(t as Template));
