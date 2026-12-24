/** C37 word templates: costs of closing, methods and ranges, replacement, expansion, points beyond the figures, and advice on whole cases. */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

const PLAN_FACTS: Fact[] = [
  fact('A plan is judged by the profit it adds, after the fixed cost that comes with it.', 'A plan is judged by its contribution alone, whatever fixed cost comes with it.', 'A larger plant or a new machine changes the fixed cost, so it belongs in the comparison.'),
  fact('The plan with the highest sales need not be the plan with the highest profit.', 'The plan with the highest sales is also the plan with the highest profit.', 'The last sales may cost more to win than they bring.'),
  fact('A price cut made to fill a larger plant lowers the contribution of the present units too.', 'A price cut made to fill a larger plant affects only the extra units.', 'All units are usually sold at the new price.'),
  fact('A plan with a high fixed cost suffers more if the hoped-for sales do not come.', 'A plan with a high fixed cost suffers less if the hoped-for sales do not come.', 'The fixed cost has to be paid even at low sales.'),
  fact('A subcontractor who charges more than the cost of making may still be the best choice for a short rush.', 'A subcontractor who charges more than the cost of making is never a good choice.', 'A machine of one’s own brings a yearly fixed cost, which a few units cannot carry.'),
  fact('Interest on money put into a new plant is a cost of the plan, even if the money is the firm’s own.', 'Interest on money put into a new plant is a cost of the plan only if the money is borrowed.', 'The firm’s own money could have earned something elsewhere.'),
  fact('In a second shift, only the wage above the normal one counts, if the normal wage is paid in every plan.', 'In a second shift, the whole wage counts, even if the normal wage is paid in every plan.', 'What is the same in all plans does not help to choose between them.'),
  fact('It is wise to test a plan with fewer sales than are hoped for.', 'It is enough to test a plan with the sales that are hoped for.', 'Rivals may answer, and the plan may pay only if everything goes well.'),
];

const METHOD_FACTS: Fact[] = [
  fact('Below the point where two methods cost the same, the method with the lower fixed cost is cheaper.', 'Below the point where two methods cost the same, the method with the lower variable cost is cheaper.', 'At a small output there are few units over which a high fixed cost can be recovered.'),
  fact('A method of making can be the middle one in both costs and yet never be the cheapest.', 'A method that is the middle one in both costs is always the cheapest at some output.', 'The other two may take over from each other before it has its turn.'),
  fact('If the output is likely to change, the distance from the point of equal cost matters.', 'If the output is likely to change, the point of equal cost has no further use.', 'Close to that point, a small change in output can turn the choice.'),
  fact('With three methods, each pair has its own point of equal cost.', 'With three methods, there is one point at which all of them always cost the same.', 'Each pair differs in its own way in fixed and variable cost.'),
  fact('Far above the last point of equal cost, the method with the lowest variable cost wins.', 'Far above the last point of equal cost, the method with the lowest fixed cost wins.', 'At a large output the saving on each unit outweighs the fixed cost.'),
  fact('A scarce resource used by one of the methods must be brought into the comparison.', 'A scarce resource used by one of the methods can be left out of the comparison.', 'Its use has an opportunity cost that the total of payments does not show.'),
];

const REPLACE_FACTS: Fact[] = [
  fact('The sale value of the old machine today counts in a choice to replace it.', 'The book value of the old machine today counts in a choice to replace it.', 'What the firm can get for it changes with the choice. What the books show does not.'),
  fact('Keeping an old machine for a year costs the fall in its sale value over that year.', 'Keeping an old machine for a year costs nothing beyond its running cost.', 'The firm gives up the sale at today’s higher price.'),
  fact('A loss on selling an old machine is no reason to keep it.', 'A loss on selling an old machine is a good reason to keep it.', 'The loss comes from a price paid in the past, and it is there whether or not it is shown.'),
  fact('A repair needed only if the old machine is kept is a cost of keeping it.', 'A repair needed only if the old machine is kept is a cost of the new one.', 'It is avoided by replacing the machine.'),
  fact('A machine with a higher price may cost less for a year.', 'A machine with a higher price always costs more for a year.', 'It may last longer, or save more in running cost.'),
  fact('Extra output from a new machine is worth counting only if it can be sold.', 'Extra output from a new machine is worth counting even if it cannot be sold.', 'Units that nobody buys bring no contribution.'),
  fact('Two machines with different lives can be compared by their cost for a year.', 'Two machines with different lives can be compared by their prices alone.', 'A year of service is the same thing from both, and a price is spread over different numbers of years.'),
  fact('Interest on the price of a machine is part of its cost for a year.', 'Interest on the price of a machine is no part of its cost for a year.', 'The money tied up in it could be used elsewhere.'),
];

type Closing = 'stops' | 'once' | 'goes' | 'lost';
const costOfClosing = classifyTemplate<Closing>({
  id: 'C37.effect-of-closing-on-a-cost',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    stops: { label: 'It is saved while the works are closed', means: 'This is a cost that is not paid during the closure.' },
    once: { label: 'It arises only because the works close', means: 'This is a cost of closing or of opening again.' },
    goes: { label: 'It goes on, whether the works are open or closed', means: 'This is a cost that is the same in both cases.' },
    lost: { label: 'It is income that closing gives up', means: 'This is money that comes in only while the works are open.' },
  },
  ask: 'A factory may close for six months. How does this item enter the choice?',
  hints: ['Compare the six months with the works open and with the works closed.'],
  items: [
    item('Power for the machines and the lights of the workshop.', 'stops', 'goes', 'No power is used while the machines stand still.'),
    item('The pay of a shift supervisor on a contract that can be ended at once.', 'stops', 'goes', 'It is a fixed cost, but it stops with the work.'),
    item('Hire of a lorry that is paid week by week for deliveries.', 'stops', 'once', 'No lorry is needed when nothing is delivered.'),
    item('Greasing and covering the machines so that they do not rust.', 'once', 'goes', 'Machines in use would not need it.'),
    item('Money paid to workers who are sent home.', 'once', 'stops', 'It would not be paid if the works stayed open.'),
    item('Training of new workers after the factory opens again.', 'once', 'stops', 'It is needed because the old workers have left.'),
    item('Advertisements to win customers back after the closure.', 'once', 'lost', 'They are needed only because the firm was away from the market.'),
    item('Rent of the building under a lease of ten years.', 'goes', 'stops', 'The lease has to be paid in any case.'),
    item('Property tax on the land of the factory.', 'goes', 'once', 'It is the same for an open and a closed factory.'),
    item('Insurance of the building against fire.', 'goes', 'stops', 'The building has to be insured all the time.'),
    item('Contribution on the goods that would still have been sold.', 'lost', 'stops', 'Without output there are no sales, and this income is given up.'),
    item('Money from selling the metal waste of the workshop.', 'lost', 'goes', 'No waste arises when no work is done.'),
    item('Fees from a neighbour whose parts are polished on the firm’s machines.', 'lost', 'once', 'This work ends when the machines stop.'),
  ],
});

type Beyond = 'people' | 'buyers' | 'plant' | 'rivals';
const beyondFigures = classifyTemplate<Beyond>({
  id: 'C37.point-beyond-the-figures',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    people: { label: 'Workers and their skills', means: 'This is about people who may leave, or may be hard to find again.' },
    buyers: { label: 'Customers and the market', means: 'This is about buyers who may go elsewhere or expect something else.' },
    plant: { label: 'State of the plant', means: 'This is about machines that may rust, age or go out of date.' },
    rivals: { label: 'Action of rivals', means: 'This is about what other firms may do in answer.' },
  },
  ask: 'Which point beyond the figures does this raise?',
  hints: ['Who or what might change because of the plan?'],
  items: [
    item('If the mill closes for a season, its best weavers will take jobs in the next town.', 'people', 'plant', 'Skilled weavers may not come back when the mill opens.'),
    item('The union fears for jobs if a machine takes over the packing.', 'people', 'rivals', 'The plan touches the workers, and their trust has a value.'),
    item('A second shift means night work, and few of the staff can travel at night.', 'people', 'buyers', 'The plan works only if the staff can take part.'),
    item('Shops that find the shelf empty for three months will give the place to another brand.', 'buyers', 'people', 'Buyers may not return after a closure.'),
    item('Dealers buy the firm’s lamps because it sells the full range. One lamp is to be dropped.', 'buyers', 'rivals', 'Dealers may take their other orders away as well.'),
    item('A subcontractor’s goods may be of lower quality, and the firm’s name is on the box.', 'buyers', 'plant', 'Customers will blame the firm and not the subcontractor.'),
    item('Boilers that stand cold through the rains will need heavy repair.', 'plant', 'buyers', 'The boilers lose more by standing than by running.'),
    item('The machine to be bought may be out of date in three years.', 'plant', 'rivals', 'A long life on paper may end early.'),
    item('Moulds left in a damp shed for a year may no longer fit.', 'plant', 'people', 'The equipment may be spoilt during the closure.'),
    item('If the firm cuts its price to fill the new plant, others may cut theirs next week.', 'rivals', 'buyers', 'The extra sales would then not come as planned.'),
    item('Two other firms are also building larger plants for the same market.', 'rivals', 'plant', 'All of them will look for the same buyers.'),
    item('Closing for the season would leave the field to a new firm that is looking for a start.', 'rivals', 'people', 'Another firm may take the place while the works are closed.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A machine bought two years ago for ₹ 6,00,000 stands in the books at ₹ 4,00,000 and could be sold for ₹ 1,00,000. A new one would save far more than its net price. The owner says: “I will not take a loss of ₹ 3,00,000.” What is the best answer?',
    correct: 'The loss has happened already, and keeping the machine does not undo it',
    wrong: [
      wrong('The owner is right, as the loss would wipe out the saving of the new machine', 'Set a past cost against a future saving.', 'The ₹ 3,00,000 is the same in both choices.', true),
      wrong('The machine should be kept until its book value has fallen to ₹ 1,00,000', 'Waited for the books to agree with the market.', 'Each year of waiting gives up the saving.'),
      wrong('The loss should be added to the price of the new machine and then compared', 'Charged an old cost to the new machine.', 'The new machine did not cause it.'),
    ],
    why: 'Only the ₹ 1,00,000 that can be had today, the price of the new machine and the future savings differ between the choices.',
  },
  {
    stem: 'A firm needs 2,000 extra units for one festival season. A subcontractor asks ₹ 20 a unit more than the variable cost of making them on a new machine. The machine itself would cost ₹ 1,50,000 a year for five years, used or not. What is the best advice?',
    correct: 'Use the subcontractor, and save ₹ 1,10,000 this season',
    wrong: [
      wrong('Buy the machine, since each unit then costs ₹ 20 less', 'Looked at the cost per unit only.', 'It saves ₹ 40,000 in the season and costs ₹ 1,50,000 a year.', true),
      wrong('Buy the machine, since it will be useful in later years', 'Counted on work that nobody has asked for.', 'The need given is for one season.'),
      wrong('Refuse the orders, since both ways cost more than now', 'Compared with the present cost of making.', 'What counts is whether the extra units leave a contribution.'),
    ],
    why: 'For 2,000 units the subcontractor costs ₹ 40,000 more than the variable cost of making. The machine would cost ₹ 1,50,000, or ₹ 1,10,000 more than that, and it has to be paid for in later years too.',
  },
  {
    stem: 'A plan to double a plant shows a rise in profit of ₹ 8,00,000 if all the new output is sold. If three quarters of it is sold, profit falls by ₹ 1,00,000. Two rivals are also building. What should the board be told?',
    correct: 'The plan needs more than three quarters of the output sold, which is doubtful',
    wrong: [
      wrong('The plan adds ₹ 8,00,000 to profit and should be started without delay', 'Used only the hopeful figure.', 'With rivals building too, full sales are far from sure.', true),
      wrong('The plan loses ₹ 1,00,000 and should be dropped without further study', 'Used only the poor figure.', 'It is one possible result, and a smaller plan may still pay.'),
      wrong('The plan adds ₹ 3,50,000, which is the middle of the two results', 'Took the middle of two results as a forecast.', 'Nothing in the facts makes the middle the likeliest result.'),
    ],
    why: 'The board needs both figures, the level of sales at which the plan breaks even, and a view on what the rivals will do.',
  },
  {
    stem: 'For four months a factory would lose ₹ 90,000 if it works on and ₹ 80,000 if it closes. The manager notes that trained workers would leave, and that hiring and training others is not in the figures. What is the best advice?',
    correct: 'Work on, since the gap of ₹ 10,000 is small beside what is left out',
    wrong: [
      wrong('Close, since ₹ 80,000 is less than ₹ 90,000 and figures decide', 'Stopped at figures that are not complete.', 'The cost of new workers belongs to the closure and is missing.', true),
      wrong('Close, since a factory that makes a loss has no reason to run', 'Took any loss as a reason to close.', 'Closing brings a loss too.'),
      wrong('Work on, since a factory should be kept open in every case', 'Turned one result into a rule.', 'With a wide gap in the figures, closing could be right.'),
    ],
    why: 'The two losses are close. The cost of losing and training workers would probably turn the comparison round.',
  },
  {
    stem: 'A hotel must replace its boiler. Boiler P costs ₹ 1,20,000 a year in all and Boiler Q ₹ 1,35,000. P is a new design with one service workshop, 600 km away. Q can be repaired in the same town. A day without hot water costs the hotel ₹ 10,000. What should the hotel do?',
    correct: 'Weigh the ₹ 15,000 saved against the days that P may stand idle',
    wrong: [
      wrong('Take P, since it is ₹ 15,000 a year cheaper than Q in all', 'Stopped at the yearly cost.', 'Two extra days without hot water would use up the saving.', true),
      wrong('Take Q, since a dear machine is nearly always a better one', 'Took a high cost as a sign of quality.', 'The reason for Q would be its quick repair.'),
      wrong('Take P, since a new design will not need any repair at first', 'Assumed what the facts do not say.', 'Nothing shows that a new design will not fail.'),
    ],
    why: 'P saves ₹ 15,000 a year. If it keeps the hotel without hot water for two days more than Q, the saving is gone.',
  },
  {
    stem: 'A firm drops its cheapest pen, which earns a small contribution, to use its counter space for a dearer one. Many schools buy the cheap pen together with notebooks, the firm’s best product. What was left out?',
    correct: 'The notebooks that schools may now buy elsewhere',
    wrong: [
      wrong('The share of fixed cost that the cheap pen carried', 'Took a shared cost as lost.', 'The other products carry it, and the total is the same.', true),
      wrong('The price at which the stock of cheap pens was bought', 'Looked at a past cost.', 'It is paid. Only what the stock can still fetch counts.'),
      wrong('The profit per unit of the dearer pen at full cost', 'Looked for full cost.', 'The contribution of the dearer pen is what matters.'),
    ],
    why: 'Products sell each other. The contribution lost on notebooks belongs to the choice, and may be larger than that of both pens.',
  },
  {
    stem: 'A machine shop has two offers to raise its output. A second shift needs no new money and can be stopped at any time. A new hall costs ₹ 12,000 a year less than the shift but ties the firm for 15 years. Orders beyond next year are uncertain. What is the best view?',
    correct: 'The shift may be worth its extra cost, since it can be stopped',
    wrong: [
      wrong('The hall is best, since it costs ₹ 12,000 less in every year', 'Took the orders as sure for 15 years.', 'If orders fall, the cost of the hall goes on.', true),
      wrong('The two are equal, since both of them raise the output', 'Ignored both cost and risk.', 'They differ in yearly cost and in how long they bind the firm.'),
      wrong('The hall is best, since a building never loses its value', 'Assumed what the facts do not say.', 'Nothing is said about what the hall could be sold for.'),
    ],
    why: 'The shift costs ₹ 12,000 a year more. In return, the firm can stop it if the orders do not last.',
  },
  {
    stem: 'A brick works expects two poor months. Working on would lose ₹ 50,000 a month. Closed, it would cost ₹ 35,000 a month, and letting the kiln cool and heating it again would cost ₹ 60,000. The foreman says that closing saves ₹ 15,000 a month. What is the best answer?',
    correct: 'Work on, since the kiln would cost more than two months can save',
    wrong: [
      wrong('Close, since each month closed costs ₹ 15,000 less than one of work', 'Left out the cost of cooling and heating the kiln.', 'That ₹ 60,000 is paid only if the works close.', true),
      wrong('Close, since a loss of ₹ 50,000 a month must be stopped at once', 'Took it that closing ends the loss.', 'Most of it goes on when the works are closed.'),
      wrong('Work on, since the two months of work will not lose any money', 'Overlooked the loss of working on.', 'Work loses ₹ 1,00,000. It is only the smaller of two losses.'),
    ],
    why: 'Working on loses ₹ 1,00,000 in two months. Closing costs ₹ 70,000 and ₹ 60,000 for the kiln, ₹ 1,30,000 in all.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    costOfClosing,
    beyondFigures,
    sceneTemplate({ id: 'C37.advice-on-a-plan', conceptId: 'c8', difficulty: 'complex', scenes: SCENES, hints: ['What differs between the choices, and what do the figures leave out?'] }),
    factTemplate({ id: 'C37.true-choosing-a-plan', conceptId: 'c1', difficulty: 'easy', about: 'choosing between plans', facts: PLAN_FACTS, hints: ['Think of what changes from one plan to the other.'] }),
    factTemplate({ id: 'C37.true-methods-and-ranges', conceptId: 'c3', difficulty: 'medium', about: 'methods of making a product', facts: METHOD_FACTS, hints: ['Compare a low and a high output.'] }),
    statementsTemplate({ id: 'C37.three-statements-plans', conceptId: 'c5', difficulty: 'complex', about: 'plans to expand or to change a method', facts: [...PLAN_FACTS, ...METHOD_FACTS], hints: ['Try each statement on a small case of your own.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C37.tf-replacing', conceptId: 'c2', difficulty: 'medium', facts: REPLACE_FACTS, hints: ['Does the sum change with the choice?'] }),
];
