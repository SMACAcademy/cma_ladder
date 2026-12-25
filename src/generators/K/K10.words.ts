/** K10 word templates: what handing over a service does to a cost, names of arrangements (c5), facts on outsourcing (c5) and on special orders (c6), and advice beyond the figures (c8). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from '../C/C22.shared';

type Effect = 'stops' | 'same' | 'once' | 'begins';
const effects = classifyTemplate<Effect>({
  id: 'K10.what-handing-over-does',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    stops: { label: 'It stops, and is saved each year', means: 'A yearly saving is a cost that is paid only because the firm runs the service itself.' },
    same: { label: 'It goes on, and is left out', means: 'A cost that goes on is paid whoever runs the service.' },
    once: { label: 'It comes once, at the change', means: 'A single sum falls due, or comes in, only when the service is handed over.' },
    begins: { label: 'It begins, and is paid each year', means: 'A new yearly cost is one that the firm bears only because an outsider runs the service.' },
  },
  ask: 'A firm that delivers goods with its own vans is thinking of handing deliveries to a carrier. What happens to this item if it does?',
  hints: ['Compare the firm’s payments before and after. Is the change one for each year, or for the first only?'],
  items: [
    item('Diesel and tyres for the vans.', 'stops', 'same', 'Without the vans no diesel or tyres are needed.'),
    item('Wages of drivers who would leave the firm.', 'stops', 'once', 'After they leave, no wages are paid.'),
    item('Insurance of the vans, renewed each year.', 'stops', 'same', 'Vans that are sold need no cover.'),
    item('Rent of a garage hired from month to month.', 'stops', 'same', 'The garage can be given up, as it is hired by the month.'),
    item('Salary of the head clerk, who writes the delivery notes and most other papers of the firm.', 'same', 'stops', 'The clerk stays for the other work.'),
    item('A share of head office cost, charged to deliveries by a rate.', 'same', 'stops', 'Head office costs the same. The share will be borne by other departments.'),
    item('Rent of the packing hall, from which the goods will still be sent out.', 'same', 'begins', 'The hall is needed in both cases.'),
    item('Pay on leaving for drivers with long service.', 'once', 'begins', 'It is paid when they go, and not again.'),
    item('Money from the sale of the vans.', 'once', 'stops', 'The vans can be sold only one time.'),
    item('A lawyer’s fee for drawing up the contract with the carrier.', 'once', 'begins', 'The contract is drawn up at the start.'),
    item('The charge for ending the service contract of the vans early.', 'once', 'stops', 'It is due when the contract is ended.'),
    item('The carrier’s fee.', 'begins', 'once', 'It is paid as long as the contract runs.'),
    item('Pay of a new officer who checks the carrier’s bills and late deliveries.', 'begins', 'same', 'Someone has to watch the carrier for as long as it works for the firm.'),
    item('Insurance of goods while they are in the carrier’s hands, which the contract leaves to the firm.', 'begins', 'stops', 'The firm must now cover goods that travel in vans of others.'),
  ],
});

type Form = 'out' | 'in' | 'abroad' | 'shared';
const forms = classifyTemplate<Form>({
  id: 'K10.name-the-arrangement',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    out: { label: 'Outsourcing', means: 'In outsourcing another firm takes over work that the firm used to do itself.' },
    in: { label: 'Insourcing', means: 'In insourcing the firm takes back, into its own hands, work that outsiders did.' },
    abroad: { label: 'Offshoring to an own unit', means: 'Here the work moves to another country but stays in the hands of the same firm.' },
    shared: { label: 'A shared service centre', means: 'A shared service centre is one own unit that serves all branches or companies of a group.' },
  },
  ask: 'What is this arrangement called?',
  hints: ['Who does the work now: an outsider, or the firm itself? And where?'],
  items: [
    item('A hotel sends its bed linen to a laundry company and closes its own laundry.', 'out', 'in', 'An outside company now does the washing.'),
    item('A bank closes its own team of guards and signs a contract with a security company.', 'out', 'shared', 'The guards now belong to another firm.'),
    item('A garment maker gives the running of its canteen to a caterer.', 'out', 'shared', 'The caterer is a separate firm that is paid a fee.'),
    item('A clinic lets a laboratory in the same town do the blood tests that its own staff used to do.', 'out', 'abroad', 'The work passes to a separate firm. That it is near makes no difference.'),
    item('A bakery ends its contract with a carrier and buys vans of its own.', 'in', 'out', 'Work done by an outsider comes back to the firm.'),
    item('A phone maker that bought its screens from a supplier builds a line to make them.', 'in', 'abroad', 'The firm takes over what a supplier did.'),
    item('A college dismisses its cleaning contractor and engages cleaners on its own payroll.', 'in', 'shared', 'The cleaners now work for the college itself.'),
    item('A software firm opens a branch of its own in another country and moves its testing there.', 'abroad', 'out', 'The testing leaves the country, but not the firm.'),
    item('A toy company builds its own factory abroad and closes the one at home.', 'abroad', 'in', 'The company still makes the toys itself, in another country.'),
    item('An engineering firm moves its drawing work to its own office overseas.', 'abroad', 'shared', 'The office belongs to the firm, and only the place has changed.'),
    item('A group of six companies lets one own office do the payroll of all six.', 'shared', 'out', 'The office belongs to the group and serves all of its companies.'),
    item('A chain of hospitals sets up one purchase department of its own for all its hospitals.', 'shared', 'in', 'One own unit does for all what each hospital did for itself.'),
    item('A group closes the accounts offices of its nine branches and lets one new office of its own keep all the accounts.', 'shared', 'out', 'The work is gathered in one place, still inside the group.'),
  ],
});

const OUTSIDE: Fact[] = [
  fact('Costs that stop when a service is handed over are the saving to set against the fee.', 'The full cost of a service in the books is the saving to set against the fee.', 'Shares of general cost go on after the service has gone.'),
  fact('Pay on leaving is a cost of handing a service over, although it comes once only.', 'Pay on leaving is left out of the choice, as it comes once only.', 'It is paid only if the service is handed over, so it differs between the choices.'),
  fact('A fee that rises faster than the firm’s own cost can turn a saving into a loss in later years.', 'A fee below the firm’s own cost in the first year keeps the saving safe for later years.', 'Each year of the contract should be worked out by itself.'),
  fact('A firm that has sold its equipment is in a weaker place when the contract comes up for renewal.', 'A firm that has sold its equipment can press the contractor harder when the contract is renewed.', 'It can no longer say that it will do the work itself.'),
  fact('Work that sets a firm apart from its rivals is risky to hand to outsiders.', 'Work that sets a firm apart from its rivals is the best work to hand to outsiders.', 'The skill may be lost, and the outsider may use it for the rivals as well.'),
  fact('A contract for a service should say what quality is due and what happens if it is not met.', 'A contract for a service need only state the fee, as quality is the contractor’s affair.', 'The firm’s own customers feel a poor service, so the standard and the penalty must be fixed.'),
  fact('Watching the contractor costs money, and this cost belongs in the comparison.', 'Watching the contractor costs the firm nothing, as the fee covers it.', 'Checking bills and quality is the firm’s own work and has to be paid for.'),
  fact('Handing over a service can turn a fixed cost into one that moves with use.', 'Handing over a service always turns a variable cost into a fixed one.', 'A fee for each delivery or each test falls when there is less work.'),
  fact('Space set free by outsourcing has a value only if it can be put to use or given up.', 'Space set free by outsourcing always counts as a saving.', 'An empty room for which the rent goes on saves nothing.'),
  fact('A contract that can be ended early without a charge is worth more to the firm than a rigid one.', 'A contract that can be ended early without a charge is worth no more to the firm than a rigid one.', 'If the work falls away or is done badly, the firm can change its mind.'),
  fact('An own unit in another country is not outsourcing, since the firm still does the work.', 'An own unit in another country is outsourcing, since the work leaves the country.', 'Outsourcing is about who does the work, not where.'),
  fact('Insourcing pays if the contractor’s charge is above all the cost that own work would add.', 'Insourcing pays if the contractor’s charge is above the variable cost of own work.', 'Own work may also need machines, supervision and space, and they count too.'),
];

const ORDERS: Fact[] = [
  fact('An order that needs more than the spare capacity must also cover the contribution of the work it pushes out.', 'An order that needs more than the spare capacity must also cover the fixed cost of the work it pushes out.', 'Fixed cost goes on. What is lost is contribution.'),
  fact('If work must be pushed out, the work that earns least for each scarce hour goes first.', 'If work must be pushed out, the work that earns least for each unit goes first.', 'Hours are what the order takes, so the loss is measured by the hour.'),
  fact('Spare hours in one department do not help if the order also needs hours in a full one.', 'Spare hours in one department are enough for an order that passes through several.', 'The full department holds the order back, or loses other work.'),
  fact('Buying a part may make room for an order, even when making the part is cheaper.', 'Buying a part can never pay as long as making the part is cheaper.', 'The hours set free may earn more than the extra cost of buying.'),
  fact('A price below full cost may be right for a single order and wrong for regular sales.', 'A price that was right for a single order is also right for regular sales.', 'Regular sales have to pay for fixed cost and new machines in the long run.'),
  fact('A price cut for one buyer can lower profit if other customers ask for it as well.', 'A price cut for one buyer leaves other sales as they are.', 'The effect on usual sales is part of the cost of the order.'),
  fact('If a smaller lot fits into the spare hours, it can bring more profit than the whole order.', 'If the whole order adds to profit, a smaller lot must bring less.', 'The last part of the order may push out work that earns more.'),
  fact('A tool bought for one order is charged to it, less what it can be sold for later.', 'A tool bought for one order is spread over all the products of the year.', 'Without the order the tool would not be bought.'),
  fact('Commission that is not paid on a special order is left out of its cost.', 'Commission is charged to a special order at the usual rate, paid or not.', 'Only a cost that the order causes belongs to it.'),
  fact('The lowest price for an order depends on how full the factory is when it arrives.', 'The lowest price for an order is the same in a busy and in a quiet month.', 'In a busy month it has to make good the work that is pushed out.'),
  fact('A buyer who may give more orders later can be a reason to accept a small gain today.', 'A buyer who may give more orders later is no reason to accept a small gain today.', 'Later orders have a value, though it should be stated as a hope and not as a figure.'),
  fact('Overtime is the better way to find hours for an order if it costs less than the work that would be pushed out.', 'Overtime is never the better way to find hours for an order, as its hourly rate is higher.', 'What counts is what an hour costs in each way.'),
];

const advice: Scene[] = [
  {
    stem: 'Buying a gear would save ₹ 40,000 a year. The only supplier also makes finished machines that compete with the firm’s own, and it would need the firm’s drawings. What should the report say?',
    correct: 'The saving is small beside the risk of helping a rival',
    wrong: [
      err('Buy, as the saving is certain and the risk is not', 'Left a risk out because it has no figure.', 'The loss of sales to a rival could be far above ₹ 40,000.', true),
      err('Buy, but send the drawings only after a year', 'Offered a plan that cannot work.', 'The supplier needs the drawings to make the gear.'),
      err('Make, as buying is dearer than making', 'Turned the figures round.', 'Buying is cheaper by ₹ 40,000. The case against it lies in the risk.'),
    ],
    why: 'A rival would learn the design and control the supply. The report should state the saving and say why it is not enough.',
  },
  {
    stem: 'A firm would save ₹ 90,000 a year by closing its tool room and buying tools. Two of the five toolmakers also repair the presses. An outside mechanic for the presses would cost ₹ 1,10,000 a year. The estimate does not mention this. What follows?',
    correct: 'Keep the tool room, as closing it loses ₹ 20,000',
    wrong: [
      err('Close it, as ₹ 90,000 a year is saved', 'Left out the repairs that the toolmakers do.', 'Once they are gone, someone else must be paid for the repairs.', true),
      err('Close it, as ₹ 2,00,000 a year is saved', 'Added the cost of the mechanic to the saving.', 'It is a new cost.'),
      err('Keep it, as closing it loses ₹ 1,10,000', 'Forgot the saving.', 'The saving of ₹ 90,000 is set against the new cost.'),
    ],
    why: 'The workers do two jobs. ₹ 90,000 saved less ₹ 1,10,000 for the mechanic leaves a loss of ₹ 20,000.',
  },
  {
    stem: 'A school’s own bus service costs ₹ 14 lakh a year, of which ₹ 2 lakh is a share of office cost. A bus company asks ₹ 12.5 lakh. The accountant says that handing over saves ₹ 1.5 lakh. What do the figures show?',
    correct: 'Handing over costs ₹ 50,000 more each year',
    wrong: [
      err('Handing over saves ₹ 1.5 lakh each year', 'Took the share of office cost as saved.', 'The office will cost the same without the buses.', true),
      err('Handing over saves ₹ 3.5 lakh each year', 'Added the share of office cost to the saving.', 'It is not saved, so it is taken off.'),
      err('Handing over costs ₹ 2 lakh more each year', 'Took the share itself for the difference.', 'Compare the cost that stops, ₹ 12 lakh, with the fee.'),
    ],
    why: 'Only ₹ 12 lakh stops, and the fee is ₹ 12.5 lakh.',
  },
  {
    stem: 'A buyer offers a price just above variable cost for 3,000 units. The firm has room for them, but the buyer will sell them in the same towns as the firm’s usual dealers. What is the main question to settle first?',
    correct: 'How many usual sales will be lost to this buyer',
    wrong: [
      err('How the fixed cost will be shared over the 3,000 units', 'Looked at a sum that does not change.', 'Fixed cost is the same with or without the order.', true),
      err('How the price compares with the full cost of a unit', 'Fell back on full cost.', 'With spare room, a price above variable cost adds to profit, unless usual sales suffer.'),
      err('How much of the spare room will be left afterwards', 'Asked about room that nobody needs.', 'The order fits. The danger lies in the market.'),
    ],
    why: 'The order adds little for each unit. A few usual sales lost, at the full contribution, would undo it.',
  },
  {
    stem: 'A firm is short of 600 press hours. It can buy part G at ₹ 12 more than its variable cost, and G takes 3 hours. It needs 400 of part G a month. Or it can give up a product that earns ₹ 5 an hour. The manager picks the product, “because ₹ 5 is less than ₹ 12”. What is right?',
    correct: 'Buy part G, as an hour then costs only ₹ 4',
    wrong: [
      err('Give up the product, as ₹ 5 is less than ₹ 12', 'Compared a figure for an hour with one for a unit.', 'The ₹ 12 frees three hours, so an hour costs ₹ 4.', true),
      err('Do both in equal parts, to share the risk', 'Split the hours without a reason.', 'Each hour taken from the product costs ₹ 1 more.'),
      err('Buy part G, as making it costs ₹ 12 more', 'Read the price difference the wrong way.', 'Buying costs ₹ 12 more. It still pays because three hours are freed.'),
    ],
    why: 'Both ways are measured by the hour: ₹ 12 ÷ 3 = ₹ 4 against ₹ 5.',
  },
  {
    stem: 'A firm will hand its call centre to a contractor for five years. The saving is ₹ 3 lakh in the first year. The fee may be raised “in line with market rates” each year. What should the firm do before it signs?',
    correct: 'Fix a limit to the yearly rise in the fee',
    wrong: [
      err('Sign, as the first year shows a clear saving', 'Judged five years by one.', 'An open rise in the fee can eat up ₹ 3 lakh quickly.', true),
      err('Ask for a lower fee in the first year alone', 'Improved the year that is good already.', 'The danger lies in the four later years.'),
      err('Multiply the saving by five and compare plans', 'Took the first year for a pattern.', 'The later years are unknown while the fee is open.'),
    ],
    why: 'Once its own staff have gone, the firm cannot refuse a higher fee. The limit has to be in the contract.',
  },
  {
    stem: 'A firm makes a part in slack months with workers who are paid in any case. A supplier offers it at ₹ 30. The books show ₹ 22 of material, ₹ 10 of wages and ₹ 6 of fixed overhead. What is the right comparison in a slack month?',
    correct: 'Making adds ₹ 22 and buying adds ₹ 30',
    wrong: [
      err('Making adds ₹ 32 and buying adds ₹ 30', 'Took wages as extra.', 'In a slack month the workers are paid with or without the part.', true),
      err('Making adds ₹ 38 and buying adds ₹ 30', 'Took the full cost from the books.', 'Wages and fixed overhead do not change in a slack month.'),
      err('Making adds ₹ 28 and buying adds ₹ 30', 'Added fixed overhead to the material.', 'Fixed overhead goes on either way.'),
    ],
    why: 'Only the material is an extra payment. In a busy month the answer may well be different.',
  },
  {
    stem: 'A supplier asks ₹ 48 for a part that costs ₹ 45 to make. It delivers within a day. If the firm makes the part, it has to hold ₹ 6,00,000 of raw material, on which it bears interest at 10% a year. It needs 15,000 parts a year. What follows?',
    correct: 'Buy, as holding the material costs ₹ 4 a part',
    wrong: [
      err('Make, as each part costs ₹ 3 less', 'Left out the interest on the stock.', 'The stock is needed only if the part is made: ₹ 60,000 ÷ 15,000 = ₹ 4.', true),
      err('Buy, as holding the material costs ₹ 40 a part', 'Took the whole stock as a cost.', 'The material is an asset. Its cost for the year is the interest.'),
      err('Make, as interest is paid to the bank in any case', 'Took the interest as fixed.', 'Without the stock, ₹ 6,00,000 less has to be borrowed.'),
    ],
    why: 'Making costs ₹ 45 + ₹ 4 = ₹ 49, which is above ₹ 48.',
  },
  {
    stem: 'A works manager advises buying a casting, and shows a yearly saving of ₹ 70,000. Of this, ₹ 95,000 is the pay of four moulders who “will be found other work in the factory”. No post is free. What is wrong?',
    correct: 'The pay goes on, so buying loses ₹ 25,000',
    wrong: [
      err('Nothing, as the moulders leave the department', 'Followed the books of one department.', 'The firm still pays the four moulders.', true),
      err('The pay goes on, so buying saves ₹ 1,65,000', 'Added the pay to the saving.', 'It was counted as saved and has to come off.'),
      err('The pay goes on, so buying loses ₹ 95,000', 'Forgot the rest of the saving.', 'Set ₹ 95,000 against the saving of ₹ 70,000.'),
    ],
    why: 'A cost that moves to another department is not saved. ₹ 70,000 − ₹ 95,000 is a loss of ₹ 25,000.',
  },
  {
    stem: 'An order needs 900 hours. The firm has 700 spare. The buyer would also take a lot of 700 hours at the same price. An hour of the order earns ₹ 40, and an hour of usual work ₹ 55. What is best?',
    correct: 'Take the lot of 700 hours',
    wrong: [
      err('Take the whole order, as it gains ₹ 25,000', 'Stopped when a gain appeared.', 'The last 200 hours earn ₹ 40 and push out work that earns ₹ 55.', true),
      err('Refuse both, as usual work earns ₹ 55', 'Compared spare hours with busy ones.', 'The 700 hours earn nothing without the order.'),
      err('Take the whole order, as it gains ₹ 36,000', 'Took the pushed-out work as free.', 'Usual work worth 200 × ₹ 55 is lost.'),
    ],
    why: 'The lot of 700 hours gains ₹ 28,000. The whole order gains ₹ 36,000 − ₹ 11,000 = ₹ 25,000.',
  },
  {
    stem: 'Buying a part is cheaper by ₹ 2,000 a year if 10,000 units are needed. Sales may well rise, and making has the lower cost for each further unit. What should the report point out?',
    correct: 'A small rise in the need makes making cheaper',
    wrong: [
      err('Buying gets cheaper still as the need rises', 'Turned the effect round.', 'Each further unit costs less to make than to buy.', true),
      err('The need does not matter, as buying is cheaper', 'Took one level of output for all levels.', 'The fixed cost of making is spread over more units.'),
      err('Making is cheaper at 10,000 units as well', 'Changed the result.', 'At that level buying is cheaper by ₹ 2,000.'),
    ],
    why: 'The two ways lie close together. With growth likely, the choice hangs on the forecast.',
  },
  {
    stem: 'A bakery buys its boxes. By making them it would save ₹ 1,20,000 a year in price, and spend ₹ 80,000 on material and ₹ 65,000 on a hired machine. The store manager says: “We have an empty room, so it is free.” What do the figures say?',
    correct: 'Go on buying, as making costs ₹ 25,000 more',
    wrong: [
      err('Make them, as the room is free and ₹ 40,000 is saved', 'Left out the hire of the machine.', 'The machine is hired only for the boxes.', true),
      err('Make them, as ₹ 1,20,000 a year is saved', 'Looked at the price alone.', 'Making has costs of its own.'),
      err('Go on buying, as making costs ₹ 1,45,000 more', 'Forgot that the price is no longer paid.', 'Set the cost of making against the price saved.'),
    ],
    why: 'The room is indeed free. But ₹ 80,000 + ₹ 65,000 is ₹ 25,000 more than the price of the boxes.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    effects,
    forms,
    factTemplate({ id: 'K10.true-handing-over', conceptId: 'c5', difficulty: 'medium', about: 'handing work to an outside firm', facts: OUTSIDE, hints: ['Think of the years after the first one as well.'] }),
    factTemplate({ id: 'K10.true-orders-and-room', conceptId: 'c6', difficulty: 'easy', about: 'orders that need more room than is spare', facts: ORDERS, hints: ['What does the order add, and what does it push out?'] }),
    sceneTemplate({ id: 'K10.advice-on-a-proposal', conceptId: 'c8', difficulty: 'medium', scenes: advice, hints: ['Check first whether the figures are right. Then look for what they leave out.'] }),
    statementsTemplate({ id: 'K10.three-statements-outsourcing', conceptId: 'c5', difficulty: 'complex', about: 'outsourcing', facts: OUTSIDE, hints: ['Look for a case in which the statement fails.'] }),
    statementsTemplate({ id: 'K10.three-statements-orders', conceptId: 'c7', difficulty: 'complex', about: 'orders and parts that compete for the same hours', facts: ORDERS, hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K10.tf-handing-over', conceptId: 'c5', difficulty: 'medium', facts: OUTSIDE, hints: ['Look for a case in which the statement fails.'] }),
];
