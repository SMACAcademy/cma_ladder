/** K11 word templates: what closing saves and brings (c3), facts on closing (c4) and on further processing and mix (c5), and reports to correct (c8). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from '../C/C22.shared';

type Way = 'both' | 'good' | 'never' | 'comes';
const closing = classifyTemplate<Way>({
  id: 'K11.saved-by-which-closure',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    both: { label: 'Saved in the slack months under both', means: 'Such a cost ends as soon as the work stops, for a season or for good.' },
    good: { label: 'Saved only if it closes for good', means: 'Such a cost has to go on as long as the firm means to open again.' },
    never: { label: 'Saved under neither', means: 'Such a cost is due even after a closure for good.' },
    comes: { label: 'A new cost that closing brings', means: 'Such a cost arises only because of a closure, and is not paid while the hotel works on.' },
  },
  ask: 'A hill hotel may close for the slack months, or for good. What happens to this item?',
  hints: ['Is it needed when no guests come? Is it needed if the hotel will open again?'],
  items: [
    item('Food for the guests.', 'both', 'good', 'No guests, no food, whichever way the hotel is closed.'),
    item('Pay of waiters engaged by the month and let go when trade is slack.', 'both', 'never', 'They are not engaged while the hotel is closed.'),
    item('Washing of bed linen, paid by the piece.', 'both', 'good', 'There is no linen to wash while no rooms are let.'),
    item('Commission to travel agents on rooms let.', 'both', 'never', 'It is paid only on rooms that are let.'),
    item('Salary of the manager, who is kept on the staff between the seasons.', 'good', 'both', 'The manager is needed to open the hotel again.'),
    item('Heating of the empty rooms to keep damp away, so that they can be used next season.', 'good', 'comes', 'It protects rooms that will be let again. The full hotel is heated as well.'),
    item('Yearly licence, which must be renewed if the hotel is to open again.', 'good', 'never', 'Without a plan to open, the licence can lapse.'),
    item('Yearly fee for the hotel’s place in a travel guide.', 'good', 'both', 'It is paid for the sake of future seasons.'),
    item('Rent for the four years left on a lease that cannot be ended or passed on.', 'never', 'good', 'The lease binds the firm even after it has closed for good.'),
    item('Instalments on a bank loan taken to build the hotel.', 'never', 'good', 'The bank must be paid in any case.'),
    item('Share of head office salaries charged to the hotel.', 'never', 'good', 'Head office costs the same, and other hotels will bear the share.'),
    item('Guards for the empty building, engaged when the staff has left.', 'comes', 'good', 'With guests and staff about, no guards are engaged.'),
    item('Covering the furniture and draining the water pipes.', 'comes', 'never', 'This is done only when the building is left empty.'),
    item('Pay due to the staff on leaving.', 'comes', 'never', 'It falls due because posts come to an end.'),
  ],
});

const SHUT: Fact[] = [
  fact('A line that covers its own fixed cost helps to pay the general cost, even if the books show a loss.', 'A line for which the books show a loss lowers the profit of the firm.', 'The loss may come from a share of general cost that would go on without the line.'),
  fact('Below the shut-down price, closing costs less than working on.', 'Below the price that covers full cost, closing costs less than working on.', 'Fixed cost that goes on has to be paid either way, so a price below full cost can still be worth taking.'),
  fact('A high cost of closing and starting again lowers the price at which it is right to close.', 'A high cost of closing and starting again raises the price at which it is right to close.', 'The dearer a closure is, the longer the firm should put up with low prices.'),
  fact('A short slump speaks for working on, because the single costs of closing must be earned back.', 'A short slump speaks for closing, because the loss is over sooner.', 'The cost of closing and starting again is the same for two months or for ten.'),
  fact('Closing for good also gives up the good months of later years.', 'Closing for good gives up only the poor months.', 'The profit of the season has to be set against the money from the sale of the plant.'),
  fact('Closed quarters that follow each other need only one start.', 'Each closed quarter needs a start of its own.', 'The works is started when it opens, and it stays closed from one quarter to the next.'),
  fact('Pay on leaving counts against closing, although the workers would have earned more by staying.', 'Pay on leaving is left out, as it is less than the wages that are saved.', 'Both the wages saved and the pay on leaving belong in the comparison.'),
  fact('The book value of a plant that will be closed is left out of the choice.', 'The book value of a plant that will be closed is a cost of closing.', 'It is a past cost. What counts is the money that a sale brings.'),
  fact('Dropping one product may raise the sales of another that serves the same need.', 'Dropping one product always lowers the sales of the others.', 'Buyers may turn to a similar product of the same firm.'),
  fact('If its floor has no other use, a department is worth keeping if its contribution is above the fixed cost that ends with it.', 'If its floor has no other use, a department is worth keeping only if its contribution is above all fixed cost charged to it.', 'Charged cost that goes on must be paid without the department as well.'),
  fact('A department that covers its own cost may still give way to one that would earn more on the floor.', 'A department that covers its own cost should never give way to another.', 'The floor has a better use, and what that use would bring is given up by keeping the old one.'),
  fact('Equipment that wears out faster while idle is a point against a closure for the season.', 'Equipment never loses value while idle, so this is no point against a closure for the season.', 'Rust and damp can cost more than use.'),
];

const FURTHER: Fact[] = [
  fact('Joint cost is left out when the firm chooses between selling now and processing further.', 'Joint cost is shared out before the firm chooses between selling now and processing further.', 'It is spent before the products part, and it is the same under both choices.'),
  fact('Further processing pays if it adds more to sales than it adds to cost.', 'Further processing pays if the finished product sells above its full cost.', 'Full cost holds a share of joint cost, which says nothing about the further step.'),
  fact('If weight is lost in the further step, more than one raw kg has to be paid for by each finished kg.', 'If weight is lost in the further step, the price of the raw product falls in the same measure.', 'The whole raw weight could have been sold, but only the smaller weight comes out.'),
  fact('With too few finishing hours, the product that gains most for each hour is finished first.', 'With too few finishing hours, the product that gains most for each kg is finished first.', 'The hours are short, so they should go where an hour adds most.'),
  fact('One more joint batch is judged by what all its products bring together.', 'One more joint batch is judged by the main product alone.', 'The batch cannot be run for one of them without getting the others.'),
  fact('A joint product that cannot be sold may cost money, because it has to be removed.', 'A joint product that cannot be sold is left out of the decision on a further batch.', 'Its removal is caused by the batch.'),
  fact('An order for one joint product must bear the whole batch, less what the other products bring.', 'An order for one joint product must bear only its share of the batch by weight.', 'The batch would not be run without the order.'),
  fact('Goods that are sold only in sets are ranked by the contribution of the set for a scarce hour.', 'Goods that are sold only in sets are ranked piece by piece.', 'No buyer takes one piece alone, so a piece has no contribution of its own.'),
  fact('Promised quantities are set aside before scarce hours are given to the best product.', 'Promised quantities are made last, from the hours that are left over.', 'A promise must be kept, even for a product that earns little.'),
  fact('Land that bears any crop should be kept free for crops that grow nowhere else, if they earn more.', 'Land that bears any crop should be shared evenly among all the crops.', 'Crops that can grow on poorer land should be moved there first.'),
  fact('The cost of a promise is the contribution lost on the better product that it displaces.', 'The cost of a promise is the contribution of the product that is promised.', 'The hours would have earned more elsewhere, and the difference is the cost.'),
  fact('A finished product may need its own salesmen, and their pay belongs to the further step.', 'Selling cost is left out of the choice to process further, as it comes after the factory.', 'All cost that arises only with the finished product counts.'),
];

const reports: Scene[] = [
  {
    stem: 'A food shop’s bakery corner shows a loss of ₹ 60,000 a year after ₹ 95,000 of general cost. The report says: “Close it and save ₹ 60,000.” The corner has no fixed cost of its own. What would closing do?',
    correct: 'Lower the profit by ₹ 35,000',
    wrong: [
      err('Raise the profit by ₹ 60,000', 'Took the loss in the books for a saving.', 'The general cost of ₹ 95,000 goes on.', true),
      err('Lower the profit by ₹ 95,000', 'Took the general cost for the contribution.', 'The contribution is ₹ 95,000 − ₹ 60,000.'),
      err('Raise the profit by ₹ 35,000', 'Found the contribution and turned its sign.', 'The contribution is lost if the corner goes.'),
    ],
    why: 'The corner brings ₹ 35,000 towards general cost. Without it, this sum is missing.',
  },
  {
    stem: 'An estimate says that closing a cinema for the four slack months saves ₹ 80,000. It leaves out that the projector must be tested and the hall cleaned for ₹ 30,000 before it opens, and that the snack bar next door, owned by the same firm, would lose ₹ 65,000 of contribution. What is right?',
    correct: 'Keep it open, as closing loses ₹ 15,000',
    wrong: [
      err('Close it, as ₹ 50,000 is still saved', 'Left out the snack bar.', 'It lives on the visitors of the cinema and belongs to the same firm.', true),
      err('Close it, as ₹ 15,000 is still saved', 'Left out the cost of opening again.', 'The ₹ 30,000 falls due because of the closure.'),
      err('Keep it open, as closing loses ₹ 95,000', 'Forgot the saving.', 'Set the two losses against the ₹ 80,000 saved.'),
    ],
    why: '₹ 80,000 − ₹ 30,000 − ₹ 65,000 is a loss of ₹ 15,000.',
  },
  {
    stem: 'A works in a small town would save ₹ 2 lakh a year by closing for good. Most families in the town live on its wages, and the firm’s other works in the district depends on the goodwill of the same people. What should the report to the board do?',
    correct: 'State the saving, and the harm that the figure leaves out',
    wrong: [
      err('State the saving only, as the board asked for figures', 'Kept back what the board needs to know.', 'A loss of goodwill may cost the other works more than ₹ 2 lakh.', true),
      err('Advise against closing without giving the saving', 'Kept back the figure.', 'The board must know what keeping the works open costs.'),
      err('Put a guess for the goodwill into the saving, without a note', 'Mixed a guess with facts.', 'A guess may be given, but it must be shown as a guess.'),
    ],
    why: 'The board decides. The report gives the figure and names what lies outside it, such as another way to run the works or help for the workers.',
  },
  {
    stem: 'A chemist reports: “Our oil sells at ₹ 90 a litre as it is. Refined, it sells at ₹ 118 and costs ₹ 20 more. We gain ₹ 8 a litre.” In refining, 10% of the oil is lost. What is the result for each litre that goes in?',
    correct: 'A loss of ₹ 3.80',
    wrong: [
      err('A gain of ₹ 8.00', 'Left out the oil that is lost.', 'Only 0.9 litre comes out.', true),
      err('A gain of ₹ 7.20', 'Took 10% off the gain.', 'The loss of oil falls on the whole price of ₹ 118.'),
      err('A loss of ₹ 1.80', 'Took the cost of refining on what comes out.', 'It is paid for each litre that goes in.'),
    ],
    why: '0.9 × ₹ 118 = ₹ 106.20. The oil given up and the refining come to ₹ 110.',
  },
  {
    stem: 'A saw mill gets planks and sawdust from the same logs. A builder wants more planks at a price that covers their share of the logs. The mill has no buyer for more sawdust, and it costs money to cart it away. What must the price of the planks cover?',
    correct: 'All the cost of the further logs, and the carting',
    wrong: [
      err('Their share of the further logs, by weight', 'Shared a cost that the order causes in full.', 'No one else pays for the logs that are sawn for this order.', true),
      err('Their share of the further logs, and the carting', 'Counted the carting and still shared the logs.', 'The further sawdust brings in nothing.'),
      err('All the cost of the further logs, less the usual price of sawdust', 'Took a sale that will not happen.', 'There is no buyer for more sawdust.'),
    ],
    why: 'The logs are sawn only for this order, and the sawdust is a burden and not an income.',
  },
  {
    stem: 'A firm ranks its products by contribution for each machine hour and plans to make none of product L, which comes last. The sales head says that three large buyers of the best product also take L, and want both from one firm. What should be done?',
    correct: 'Find out what sales would be lost, and plan again',
    wrong: [
      err('Keep the plan, as the ranking is right', 'Looked at each product by itself.', 'Without L, sales of the best product may fall too.', true),
      err('Make L first, as large buyers want it', 'Gave the buyers’ wish the first place without figures.', 'Only as much of L is needed as keeps the buyers.'),
      err('Raise the price of L until it ranks first', 'Took price for a matter of will.', 'Buyers may not pay it, and the ranking is not the aim.'),
    ],
    why: 'The products are linked. A small quantity of L may be the price of selling the best one.',
  },
  {
    stem: 'A toy firm may drop its puppets, which earn a contribution of ₹ 70,000, and save ₹ 82,000 of their own fixed cost. Of this, ₹ 25,000 is hire of a machine under a contract that runs for one more year. What does dropping them do in the first year, and after it?',
    correct: 'It loses ₹ 13,000 at first, and gains ₹ 12,000 a year later',
    wrong: [
      err('It gains ₹ 12,000 in the first year and in each later one', 'Took the hire as saved at once.', 'The contract runs for one more year.', true),
      err('It gains ₹ 12,000 at first, and loses ₹ 13,000 a year later', 'Turned the two periods round.', 'The hire is due in the first year and ends after it.'),
      err('It loses ₹ 13,000 in the first year and in each later one', 'Took the hire as due for ever.', 'It ends with the contract.'),
    ],
    why: 'First year: ₹ 57,000 saved − ₹ 70,000. Later: ₹ 82,000 − ₹ 70,000. It may be best to wait a year.',
  },
  {
    stem: 'Closing a branch would raise profit by ₹ 1,20,000 a year. The figure takes it for granted that no customer of the main shop leaves. The main shop earns ₹ 30,00,000 of contribution. How sure is the advice to close?',
    correct: 'It fails if the main shop loses more than 4%',
    wrong: [
      err('It is sure, as ₹ 1,20,000 is a large sum', 'Looked at the size of the gain alone.', 'It is small beside the contribution of the main shop.', true),
      err('It fails if the main shop loses more than 25%', 'Divided the wrong way round.', '₹ 1,20,000 is one part in twenty-five of ₹ 30,00,000, which is 4%.'),
      err('It fails if the main shop loses any customer', 'Took the smallest loss as decisive.', 'Up to ₹ 1,20,000 of contribution can be lost.'),
    ],
    why: '₹ 1,20,000 ÷ ₹ 30,00,000 = 4%. Whether so few customers use both shops has to be checked.',
  },
  {
    stem: 'A farm can sell all its milk raw. It could also make cheese, which adds ₹ 6 to each litre, or yoghurt, which adds ₹ 4. Cheese takes the cellar for 30 days and yoghurt for 1 day. The cellar is always full. What should the farm look at?',
    correct: 'What each product adds for a day of cellar space',
    wrong: [
      err('What each product adds for a litre of milk', 'Ranked by a resource that is not short.', 'Milk can be sold raw at any time. The cellar is what holds the farm back.', true),
      err('What each product costs in milk and labour', 'Looked at cost alone.', 'The cost is already taken off in the ₹ 6 and the ₹ 4.'),
      err('What each product sells for in the shop', 'Took the price for the gain.', 'The price says nothing about the space that is used.'),
    ],
    why: 'In 30 days the same space could take thirty lots of yoghurt, each adding ₹ 4 a litre.',
  },
  {
    stem: 'A mine loses ₹ 50,000 a month at today’s price and would lose ₹ 40,000 a month if closed. Water would fill the closed mine, and to pump it out would cost ₹ 1,50,000. Prices are expected to rise in ten months. What follows?',
    correct: 'Work on, as closing costs ₹ 50,000 more',
    wrong: [
      err('Close, as ₹ 10,000 a month is saved', 'Left out the pumping.', 'It falls due when the mine opens again.', true),
      err('Close, as ₹ 1,00,000 is saved in all', 'Added up the months and left out the pumping.', 'The pumping costs more than the ten months save.'),
      err('Work on, as closing costs ₹ 1,50,000 more', 'Forgot what closing saves.', '₹ 1,00,000 is saved over the ten months.'),
    ],
    why: 'Ten months save ₹ 1,00,000, and the pumping costs ₹ 1,50,000. After fifteen months the answer would turn.',
  },
  {
    stem: 'A hall is let for weddings and for exhibitions. The accountant wants to give up exhibitions, which bring ₹ 9,000 a day against ₹ 15,000 for a wedding. Weddings are held on only 90 lucky days in the year. On the other days nobody marries. What is wrong?',
    correct: 'The two do not compete for the same days',
    wrong: [
      err('The two should each get half of the days', 'Shared the days without a reason.', 'Weddings cannot use the other days at all.', true),
      err('The cost of the hall should be shared by days', 'Turned to a cost that does not change.', 'The hall costs the same, however it is let.'),
      err('The price for weddings is too high for the season', 'Answered a different question.', 'The point is whether exhibitions take anything from weddings.'),
    ],
    why: 'A ranking makes sense only if the products want the same scarce thing. On the 90 days weddings come first, and on the rest exhibitions earn ₹ 9,000 a day.',
  },
  {
    stem: 'A plan replaces a tea counter, which earns ₹ 48,000 after its own cost, by a book stall that would earn ₹ 60,000 after its own cost. The sales of cakes, sold with the tea, would fall by 30% from a contribution of ₹ 50,000. What does the plan do to profit?',
    correct: 'It lowers profit by ₹ 3,000',
    wrong: [
      err('It raises profit by ₹ 12,000', 'Left out the cakes.', 'They sell because people come for tea.', true),
      err('It raises profit by ₹ 45,000', 'Left out what the tea counter earns now.', 'The stall takes its place.'),
      err('It lowers profit by ₹ 38,000', 'Took all of the cakes as lost.', 'Only 30% of ₹ 50,000 goes.'),
    ],
    why: '₹ 60,000 − ₹ 48,000 − ₹ 15,000 = −₹ 3,000.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    closing,
    factTemplate({ id: 'K11.true-closing', conceptId: 'c4', difficulty: 'easy', about: 'closing a works or a line', facts: SHUT, hints: ['Compare the firm with the works and the firm without it.'] }),
    factTemplate({ id: 'K11.true-further-and-mix', conceptId: 'c5', difficulty: 'easy', about: 'joint products and the choice of a mix', facts: FURTHER, hints: ['What is the same under both choices? What is scarce?'] }),
    sceneTemplate({ id: 'K11.report-to-correct', conceptId: 'c8', difficulty: 'medium', scenes: reports, hints: ['What does the report leave out? Whose sales or costs change besides those shown?'] }),
    statementsTemplate({ id: 'K11.three-statements-closing', conceptId: 'c2', difficulty: 'complex', about: 'giving up a product or closing a works', facts: SHUT, hints: ['Look for a case in which the statement fails.'] }),
    statementsTemplate({ id: 'K11.three-statements-further', conceptId: 'c6', difficulty: 'complex', about: 'joint products and scarce resources', facts: FURTHER, hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K11.tf-closing', conceptId: 'c4', difficulty: 'medium', facts: SHUT, hints: ['Look for a case in which the statement fails.'] }),
];
