/** K09 word templates: why a cost is left out (c2), the figure for stock (c3) and for labour (c4), facts on relevant and opportunity cost (c1, c2, c6), and managers' remarks to correct (c7, c8). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from '../C/C22.shared';

type Why = 'sunk' | 'committed' | 'absorbed' | 'counts';
const whyLeftOut = classifyTemplate<Why>({
  id: 'K09.why-the-cost-counts-or-not',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    sunk: { label: 'Left out: a sunk cost', means: 'A sunk cost has been paid or used up already.' },
    committed: { label: 'Left out: a committed cost', means: 'A committed cost is still to be paid, but the firm is bound to pay it whatever it chooses.' },
    absorbed: { label: 'Left out: an absorbed share of a general cost', means: 'An absorbed share is a part of a general cost charged by a rate. The general cost does not change with the job.' },
    counts: { label: 'Counted: it depends on the choice', means: 'A cost counts if it will be paid, or a benefit lost, only when the job is taken.' },
  },
  ask: 'The firm is deciding whether to take a special job. How should this item be treated?',
  hints: ['Has it been paid? Must it be paid in any case? Or does it hang on the job?'],
  items: [
    item('₹ 60,000 paid last month to a consultant who studied the job.', 'sunk', 'committed', 'The money has gone, whether or not the job is taken.'),
    item('The price paid two years ago for a mould that has no sale value and no other use.', 'sunk', 'counts', 'Using the mould costs the firm nothing today.'),
    item('The book value of an old press that would be used on the job and can be neither sold nor hired out.', 'sunk', 'absorbed', 'Book value is what remains of a price already paid.'),
    item('Wages paid last week for a sample made to show the customer.', 'sunk', 'counts', 'The sample is made and the wages are paid.'),
    item('Rent of the shed for the next eight months, under a lease that cannot be ended.', 'committed', 'counts', 'The rent lies ahead, but the lease binds the firm with or without the job.'),
    item('The yearly fee still to be paid under a three-year service contract for the machines, whether they run or not.', 'committed', 'sunk', 'The fee is not yet paid, but the firm has signed for it.'),
    item('Next quarter’s instalments on a crane that the firm has already bought and will keep.', 'committed', 'sunk', 'The instalments are due in any case.'),
    item('Salaries for the coming notice period of two managers who have already resigned.', 'committed', 'counts', 'The firm owes this pay whatever it decides about the job.'),
    item('Head office salaries, charged to every job at 40% of wages.', 'absorbed', 'counts', 'The rate moves the cost from one job to another. The salaries stay the same.'),
    item('A share of the factory’s insurance, charged to the job by floor area.', 'absorbed', 'committed', 'The floor is insured in any case. The job only carries a part of the sum in the books.'),
    item('General factory overhead, charged at ₹ 90 for each machine hour, all of it fixed.', 'absorbed', 'counts', 'No rupee more is spent when the machine runs for this job.'),
    item('Hire of a crane that would be brought in for this job alone.', 'counts', 'committed', 'No crane would be hired without the job.'),
    item('Rent that a neighbour would pay for the yard, if the job did not fill it.', 'counts', 'sunk', 'It is a benefit given up by taking the job.'),
    item('Pay of one more supervisor, needed because the job lifts the number of workers above fifty.', 'counts', 'absorbed', 'It is a step in fixed cost that this job brings.'),
    item('A penalty to another customer, whose work would be delivered late if the job were taken.', 'counts', 'committed', 'The penalty falls due only because of the job.'),
  ],
});

type Stock = 'replace' | 'resale' | 'other' | 'saves';
const stockFigure = classifyTemplate<Stock>({
  id: 'K09.figure-for-the-stock',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    replace: { label: 'Its buying price today', means: 'The buying price counts when the stock used has to be bought again.' },
    resale: { label: 'What it would fetch if sold now', means: 'The sale value counts when selling is the best thing left to do with the stock.' },
    other: { label: 'What it would save as a substitute', means: 'The saving counts when the stock would otherwise take the place of a material that must be bought.' },
    saves: { label: 'A cost avoided, so the job is given credit', means: 'The job earns a credit when the firm would have to pay to get rid of the stock.' },
  },
  ask: 'The material is in stock and would be used on a special job. Which figure belongs in the relevant cost of the job?',
  hints: ['What will happen to this material if the job is refused?'],
  items: [
    item('Copper wire is used on most orders. It cost ₹ 610 a kg and now costs ₹ 700. It could be sold at ₹ 650.', 'replace', 'resale', 'The wire used will have to be bought again for the other orders.'),
    item('A paint is used every week and bought every fortnight. Its price has fallen since the last lot was bought.', 'replace', 'resale', 'The next lot will be bought sooner, at the new and lower price.'),
    item('Cement for all sites is bought weekly. The stock in hand was bought at an old, low rate.', 'replace', 'resale', 'Bags used on the job must be made good at the present rate.'),
    item('Printing paper of a common size is drawn from store daily and reordered.', 'replace', 'other', 'It is in regular use, so the paper has to be bought again.'),
    item('Purple leather was bought for an export order that failed. A dealer would take it at a third of its cost. No other order needs it.', 'resale', 'replace', 'It would not be bought again. The firm gives up only the dealer’s money.'),
    item('A lot of blue tiles is left from a hotel project. No other project can use them, and a shop offers ₹ 18 a tile.', 'resale', 'other', 'Without the job the tiles would go to the shop.'),
    item('Spare motors for a pump that is no longer made can only go to a scrap merchant, who pays by weight.', 'resale', 'replace', 'The scrap money is all that using them costs the firm.'),
    item('Old brass rods have no regular use. If the job is refused, they would be sold, since melting them for castings would bring less.', 'resale', 'other', 'Between two other uses, the better one is what the job gives up.'),
    item('Slow-moving plywood would fetch ₹ 40 a sheet. After cutting, it could take the place of board that costs far more than that.', 'other', 'resale', 'Without the job, the plywood would save the price of the board, less the cutting. That beats its sale value.'),
    item('Surplus steel tube cannot be sold. It can be used in place of an angle bar that the firm is about to buy for another order.', 'other', 'replace', 'If the job takes the tube, the angle bar must be bought after all.'),
    item('An unused dye would sell for very little, but another department would take it in place of a dye that it buys at a good price.', 'other', 'resale', 'The saving in the other department is lost if the job uses the dye.'),
    item('A chemical past its best date cannot be sold. A licensed firm must be paid to take it away. The job could still use it.', 'saves', 'resale', 'The job removes the need to pay for its removal.'),
    item('Old oil drums fill a hired yard. If they are not used, the firm must pay to have them cut up and carted away.', 'saves', 'other', 'Use on the job saves the cutting and the cartage.'),
    item('Rubble from a demolished wall must be carried to a dump at the firm’s cost, unless the job uses it as filling.', 'saves', 'resale', 'The cost of the dump is avoided.'),
  ],
});

type Labour = 'nil' | 'extra' | 'given' | 'hire';
const labourFigure = classifyTemplate<Labour>({
  id: 'K09.figure-for-the-workers',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    nil: { label: 'Nothing', means: 'Nothing is right only when the workers are paid in any case and would have no other work.' },
    extra: { label: 'The extra pay for these hours', means: 'Extra pay is the cost when hours are added that would not be paid for without the job.' },
    given: { label: 'What the hours earn in other work, before wages', means: 'This is the cost when paid workers leave other work that is then lost.' },
    hire: { label: 'The cost of others who take their place', means: 'This is the cost when the old work goes on, done by substitutes.' },
  },
  ask: 'What is the relevant cost of these workers for a special job?',
  hints: ['Is anything more paid? Is any other work lost, or done by someone else?'],
  conventions: ['Permanent workers get their monthly pay in every case.'],
  items: [
    item('Permanent fitters have 400 hours without work next month. The job needs 300 hours.', 'nil', 'extra', 'The fitters are paid with or without the job, and no other work suffers.'),
    item('The firm keeps its weavers through the slack season under an agreement. They have nothing to do until October, and the job ends in September.', 'nil', 'given', 'The agreement fixes their pay, and the hours are idle.'),
    item('A permanent supervisor has free time and could watch over the job as well.', 'nil', 'hire', 'The salary does not change, and no other work is left undone.'),
    item('Packers paid by the month have two idle days a week. The job needs one.', 'nil', 'extra', 'The day used has been paid for already.'),
    item('Casual loaders would be called for the job and paid by the day.', 'extra', 'nil', 'They are paid only if the job is taken.'),
    item('Permanent welders are fully busy in the day. They would do the job after hours at double rate, and their day work would go on.', 'extra', 'given', 'No day work is lost. The overtime pay is what the job adds.'),
    item('The job needs a diver. The firm has none and would engage one for a week.', 'extra', 'hire', 'The fee is paid for the job itself.'),
    item('Two trained operators on short contracts would be kept for one more month to do the job.', 'extra', 'nil', 'Without the job the contracts would end.'),
    item('Permanent toolmakers are scarce. If they do the job, orders for dies must be refused.', 'given', 'nil', 'The firm loses what the dies would bring before wages. The wages are paid either way.'),
    item('Permanent carvers would leave work on idols, which sell as fast as they are made. No more carvers can be found.', 'given', 'extra', 'Each hour moved is an hour of idols lost.'),
    item('Salaried designers are booked for paid work all month. The job would push some of that work out, and it would go to a rival.', 'given', 'nil', 'The work that goes to the rival is the price of using them.'),
    item('Permanent electricians would move to the job. Outside electricians, paid by the day, would do their usual work.', 'hire', 'extra', 'The usual work goes on, but the firm now pays the outsiders as well.'),
    item('A salaried driver would be lent to the job. A temporary driver would take the usual route.', 'hire', 'nil', 'The route is not lost, and the temporary driver is an extra payment.'),
    item('Permanent skilled staff would do the job. Their present work can be done by semi-skilled workers, who would be engaged for it.', 'hire', 'given', 'The present work is not lost. It costs the pay of the semi-skilled workers.'),
  ],
});

const TESTS: Fact[] = [
  fact('A relevant cost lies ahead and differs between the choices.', 'A relevant cost is any cost that is still to be paid.', 'A payment that must be made under every choice cannot help to choose between them.'),
  fact('A fixed cost is relevant if one of the choices would add it or end it.', 'A fixed cost is never relevant to a decision.', 'A salary that begins with a job is caused by the job, although it does not vary with each unit.'),
  fact('A variable cost that is the same under all the choices may be left out of the comparison.', 'A variable cost has to be counted in every decision.', 'What decides is whether the total changes with the choice, not whether the cost varies with output.'),
  fact('Depreciation by years of life is left out, but a fall in sale value caused by the job is counted.', 'Depreciation in the books is the cost of using a machine for a job.', 'The entry in the books spreads a price paid long ago. The fall in sale value is money lost through the job.'),
  fact('An avoidable cost is one that ends if an activity is given up.', 'An avoidable cost is one that goes on after an activity is given up.', 'Only a cost that ends is saved by giving the activity up.'),
  fact('Interest on the firm’s own money may be counted in a decision, although nobody is paid.', 'Interest on the firm’s own money is ignored, as nobody is paid.', 'Own money has other uses, and the return it could earn there is given up. This is called an imputed cost.'),
  fact('An out-of-pocket cost calls for a payment now or soon because of the decision.', 'An out-of-pocket cost is the benefit lost from the next best choice.', 'The term is about cash that leaves the firm. A benefit lost is an opportunity cost.'),
  fact('A differential cost is the difference in total cost between two choices.', 'A differential cost is the full cost of the choice that is taken.', 'Lines that are the same under both choices cancel out and leave only the difference.'),
  fact('Cost that the books call direct can be irrelevant to a job.', 'Cost that the books call direct is always relevant to a job.', 'Wages of permanent workers who would be idle are charged to the job as direct, yet they are paid in any case.'),
  fact('Cash still to be received counts in the same way as cost, if it differs between the choices.', 'Only costs count in relevant cost analysis, and income is left out.', 'Income lost or gained through a choice changes the profit just as a cost does.'),
  fact('What is relevant depends on the decision, so a cost may count today and not count next month.', 'Once a cost is found to be relevant, it is relevant to all later decisions.', 'Rent counts before a lease is signed. After signing it is committed.'),
  fact('A price paid in the past can still help to forecast a price to be paid in the future.', 'A price paid in the past is of no use at all to a decision maker.', 'The old price is not itself a cost of the choice, but it may be the best guide to the next one.'),
];

const GIVEN_UP: Fact[] = [
  fact('When several other uses are open, the opportunity cost is the gain from the best one alone.', 'When several other uses are open, the opportunity cost is the sum of their gains.', 'The resource could have served only one of those uses at a time.'),
  fact('Idle capacity with no other use has an opportunity cost of nil.', 'Idle capacity has an opportunity cost equal to its fixed cost.', 'Nothing is given up by using it, and its fixed cost is paid in any case.'),
  fact('An opportunity cost does not appear in the financial books.', 'An opportunity cost is entered in the books when the choice is made.', 'No money changes hands for a benefit that was not taken.'),
  fact('The opportunity cost of a scarce hour is the contribution it would earn in the work it leaves.', 'The opportunity cost of a scarce hour is the wage paid for it.', 'The wage is what the hour costs in cash. What it would earn elsewhere is a separate loss.'),
  fact('If a hired hour costs more than the contribution lost by moving an own hour, moving is cheaper.', 'Hiring is always cheaper than moving workers, since no contribution is lost.', 'Both ways cost something, and the lower sum decides.'),
  fact('The sale value of a machine today is an opportunity cost of keeping it.', 'The book value of a machine today is an opportunity cost of keeping it.', 'Keeping the machine means giving up what a buyer would pay. The books do not say what that is.'),
  fact('An own building used for a new line costs the firm the rent it could have earned.', 'An own building used for a new line costs the firm nothing, as no rent is paid.', 'The benefit given up is real even when no bill arrives.'),
  fact('A choice whose gain is above its opportunity cost beats every other choice open.', 'A choice whose gain is above nil beats every other choice open.', 'A gain has to be set against the gain of the next best use, not against nothing.'),
  fact('The opportunity cost of the best choice is the gain of the second best.', 'The best choice has no opportunity cost, because it is the best.', 'Something is still given up, though less than what is gained.'),
  fact('An opportunity cost is counted once: either as a cost of one choice or as income of the other.', 'An opportunity cost is counted both as a cost of one choice and as income of the other.', 'Counting it on both sides would double the difference between the choices.'),
  fact('A step in fixed cost caused by a job belongs to the job in full.', 'A step in fixed cost caused by a job is charged only for the part of it that the job uses.', 'The firm must take on the whole step, for example a whole supervisor, even if part of the time stays idle.'),
  fact('Free space in a step already paid for costs a job nothing.', 'Free space in a step already paid for costs a job its share of the step.', 'A supervisor with time to spare can watch more workers for the same salary.'),
];

const managersSlip: Scene[] = [
  {
    stem: 'A firm holds 200 kg of a resin in regular use. It cost ₹ 80 a kg, sells for ₹ 70 and now costs ₹ 95 to buy. The works manager puts it into a job at ₹ 70, “because that is all we could get for it”. What is the best reply?',
    correct: 'Use ₹ 95, as the resin must be bought again',
    wrong: [
      err('Use ₹ 80, as that is what was paid', 'Went back to the price paid.', 'That sum is spent and does not change with the job.', true),
      err('Use ₹ 70, as the manager says', 'Took the sale value of a material in regular use.', 'The firm would not sell resin that it needs every week.'),
      err('Use nothing, as the resin is in stock', 'Took stock in hand as free.', 'Using it means buying more, and sooner.'),
    ],
    why: 'The resin is used all the time. Each kg taken by the job has to be bought again at ₹ 95.',
  },
  {
    stem: 'An estimate for a job charges ₹ 45,000 for a machine: one year’s depreciation in the books. The machine would be used for three months. Its sale value would fall by ₹ 6,000 because of the job. What belongs in the relevant cost?',
    correct: '₹ 6,000, the fall in sale value',
    wrong: [
      err('₹ 11,250, a quarter of the depreciation', 'Shared out the depreciation by time.', 'Depreciation spreads an old price. No part of it is caused by the job.', true),
      err('₹ 45,000, the depreciation of the year', 'Left the book entry as it stood.', 'It is there with or without the job.'),
      err('₹ 51,000, both of these sums', 'Added a book entry to a real loss.', 'Only the fall in value is caused by the job.'),
    ],
    why: 'The job costs the firm what the machine loses in sale value through it. The entry in the books is the same either way.',
  },
  {
    stem: 'A job needs 100 hours of scarce, permanent toolmakers paid ₹ 200 an hour. In their usual work an hour earns ₹ 500 of sales less ₹ 180 of material. The accountant charges 100 × ₹ 200. What is wrong?',
    correct: 'The hours cost ₹ 320 each, not ₹ 200',
    wrong: [
      err('The hours cost ₹ 120 each, not ₹ 200', 'Took the contribution after wages and left the wages out.', 'The wages are paid in both cases, so the firm loses the whole ₹ 320.', true),
      err('The hours cost ₹ 520 each, not ₹ 200', 'Added wages to a contribution that still holds them.', 'The ₹ 320 is before wages, so wages are in it already.'),
      err('Nothing, as wages are a direct cost', 'Took the wage for the whole cost.', 'Work worth more than the wage is lost.'),
    ],
    why: 'Pay stays the same. What disappears is ₹ 500 − ₹ 180 = ₹ 320 for each hour moved.',
  },
  {
    stem: 'A committee has spent ₹ 9 lakh on a hall that needs ₹ 4 lakh more to finish. Finished, it could be sold for ₹ 6 lakh. Unfinished, the site would fetch ₹ 3 lakh. A member says: “We cannot waste ₹ 9 lakh. Finish it.” What do the figures say?',
    correct: 'Sell it unfinished, and be ₹ 1 lakh better off',
    wrong: [
      err('Finish it, and be ₹ 2 lakh better off', 'Left out what the unfinished site would fetch.', 'Finishing brings ₹ 6 lakh − ₹ 4 lakh = ₹ 2 lakh. Selling now brings ₹ 3 lakh.', true),
      err('Finish it, as ₹ 9 lakh would be wasted', 'Let money already spent decide.', 'The ₹ 9 lakh is gone under both choices.'),
      err('Sell it unfinished, and be ₹ 3 lakh better off', 'Compared the sale with doing nothing.', 'Finishing would bring ₹ 2 lakh, so the difference is ₹ 1 lakh.'),
    ],
    why: 'Finishing adds ₹ 2 lakh in all, and selling now brings ₹ 3 lakh. The ₹ 9 lakh plays no part.',
  },
  {
    stem: 'A supervisor can watch 20 workers. A firm has 38 workers and two supervisors. A job needs 5 more workers for a month. The estimate charges the job with a quarter of a supervisor’s pay for the month. What should it charge?',
    correct: 'A whole supervisor for the month',
    wrong: [
      err('Nothing, as supervision is a fixed cost', 'Took a cost that comes in steps for one that never moves.', 'With 43 workers, two supervisors are not enough.', true),
      err('A quarter of a supervisor, as shown', 'Charged a share of the step.', 'The firm cannot engage a quarter of a person for the month.'),
      err('Three supervisors for the month', 'Charged all the supervisors to the job.', 'Two of them are paid without the job.'),
    ],
    why: 'Forty-three workers need three supervisors. The job brings the third one, and all of that pay.',
  },
  {
    stem: 'A firm may use a spare shed for a job. The shed could be let for ₹ 12,000, or used to store goods and save ₹ 15,000 of outside storage. It cannot do both. The estimate charges the job with ₹ 27,000. What is right?',
    correct: '₹ 15,000, the better of the two uses',
    wrong: [
      err('₹ 27,000, as both uses are lost', 'Added two uses that cannot go together.', 'Without the job the shed would serve one of them only.', true),
      err('₹ 12,000, as rent is a cash income', 'Took cash income to rank above a saving.', 'A saving of ₹ 15,000 is worth more than an income of ₹ 12,000.'),
      err('Nothing, as the shed is the firm’s own', 'Took an own asset as free.', 'The job takes the shed away from a use that is worth something.'),
    ],
    why: 'Only one other use can be given up, and it would have been the better one.',
  },
  {
    stem: 'An order needs cloth already on order from a mill. The contract for ₹ 80,000 cannot be cancelled. If the order is refused, the cloth would be sold for ₹ 52,000. The manager charges ₹ 80,000, “as we have not paid yet”. What is right?',
    correct: '₹ 52,000, what the cloth would fetch',
    wrong: [
      err('₹ 80,000, as it is still to be paid', 'Took a committed cost for a relevant one.', 'The mill has to be paid in any case.', true),
      err('₹ 28,000, the loss on the cloth', 'Charged the loss that a refusal would bring.', 'The job is charged with what it takes away: the sale of the cloth.'),
      err('Nothing, as the cloth is a committed cost', 'Left out the sale value as well.', 'The contract is committed, but the cloth can still be sold.'),
    ],
    why: 'The ₹ 80,000 is due whatever is decided. Using the cloth gives up ₹ 52,000.',
  },
  {
    stem: 'For a job of six weeks, a firm would delay the launch of a new soap by six weeks. The soap would earn ₹ 30,000 a week from its first week. The estimate does not mention the soap. What should be done?',
    correct: 'Charge the job with ₹ 1,80,000',
    wrong: [
      err('Leave it out, as the soap is another product', 'Kept the products apart.', 'The delay is caused by the job, so its cost belongs to the job.', true),
      err('Leave it out, as nothing is paid for the delay', 'Looked for a payment.', 'Income lost through a choice counts like a cost.'),
      err('Charge the job with ₹ 30,000', 'Counted one week only.', 'Six weeks of earnings are lost.'),
    ],
    why: 'Six weeks × ₹ 30,000 is lost because of the job. It is an opportunity cost.',
  },
  {
    stem: 'Waste acid must be removed at a cost of ₹ 14,000, unless a job uses it up. The accountant enters the acid in the job at nil, “as it has no value”. What would be better?',
    correct: 'Give the job a credit of ₹ 14,000',
    wrong: [
      err('Charge the job with ₹ 14,000', 'Turned a saving into a cost.', 'The job makes the payment needless.', true),
      err('Leave it at nil, as it has no value', 'Stopped at the sale value.', 'The job also saves the cost of removal.'),
      err('Charge the job with the price once paid', 'Went back to the old price.', 'That sum is spent.'),
    ],
    why: 'With the job, the ₹ 14,000 is not paid. That is a gain which the job brings.',
  },
  {
    stem: 'A job adds a net ₹ 20,000 by relevant cost. It is for a buyer who is six months late in paying another bill of ₹ 1,50,000. The firm would have to spend ₹ 70,000 in cash on the job first. What should the report say?',
    correct: 'Take it only if the money is made safe first',
    wrong: [
      err('Take it, as the figures show a gain', 'Stopped at the figure.', 'The gain is real only if the buyer pays. If not, ₹ 70,000 of cash is lost.', true),
      err('Refuse it, as the old bill is a sunk cost', 'Used a term that does not fit.', 'The old bill is a debt still due. It warns of the risk.'),
      err('Take it, and add ₹ 1,50,000 to its gain', 'Counted an old debt as income of the job.', 'The old bill is due with or without the job.'),
    ],
    why: 'A small gain rests on a doubtful buyer. An advance or a bank guarantee would settle the doubt.',
  },
  {
    stem: 'A job shows a loss of ₹ 5,000 by relevant cost. It would keep 12 trained dyers at work for a month in which they would otherwise be sent away, and training new dyers later would cost ₹ 40,000. The estimate does not mention this. What follows?',
    correct: 'Take it, for a net gain of ₹ 35,000',
    wrong: [
      err('Refuse it, as it loses ₹ 5,000', 'Left out the training that the job would save.', 'That cost comes only if the dyers are sent away.', true),
      err('Refuse it, for a net loss of ₹ 45,000', 'Added a saving as if it were a cost.', 'The training is avoided by taking the job.'),
      err('Take it, for a net gain of ₹ 40,000', 'Forgot the loss on the job itself.', 'The saving is reduced by ₹ 5,000.'),
    ],
    why: 'Refusing brings a training cost of ₹ 40,000 later. Taking the job loses ₹ 5,000 now, so the firm gains ₹ 35,000.',
  },
  {
    stem: 'General overhead is charged at ₹ 60 an hour. Of this ₹ 15 is power, which rises with the hours worked, and the rest is fixed. A job of 200 hours is charged with ₹ 12,000. What belongs in the relevant cost?',
    correct: '₹ 3,000',
    wrong: [
      err('₹ 12,000', 'Kept the whole of the absorbed overhead.', 'Most of the rate only shares out cost that is there already.', true),
      err('₹ 9,000', 'Took the fixed part in place of the variable part.', 'The fixed part does not change with the job.'),
      err('Nil', 'Left out all overhead.', 'More power is used and has to be paid for.'),
    ],
    why: 'Only the power is extra: 200 × ₹ 15 = ₹ 3,000.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    whyLeftOut,
    stockFigure,
    labourFigure,
    factTemplate({ id: 'K09.true-relevant-cost', conceptId: 'c1', difficulty: 'easy', about: 'relevant cost', facts: TESTS, hints: ['Does it lie ahead? Does it differ between the choices?'] }),
    factTemplate({ id: 'K09.true-opportunity-and-steps', conceptId: 'c6', difficulty: 'medium', about: 'opportunity cost and stepped cost', facts: GIVEN_UP, hints: ['What would the resource do if this choice were not taken?'] }),
    sceneTemplate({ id: 'K09.correct-the-estimate', conceptId: 'c7', difficulty: 'medium', scenes: managersSlip, hints: ['Compare the firm with the job and the firm without it.'] }),
    statementsTemplate({ id: 'K09.three-statements-relevant', conceptId: 'c2', difficulty: 'complex', about: 'the costs that count in a decision', facts: TESTS, hints: ['Look for a case in which the statement fails.'] }),
    statementsTemplate({ id: 'K09.three-statements-given-up', conceptId: 'c6', difficulty: 'complex', about: 'benefits given up and costs that come in steps', facts: GIVEN_UP, hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K09.tf-relevant-cost', conceptId: 'c1', difficulty: 'medium', facts: TESTS, hints: ['Look for a case in which the statement fails.'] }),
];
