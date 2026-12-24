/** C36 word templates: recognising the limit, what an hour is worth, buying in, two limits, and advice on whole cases. */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

const RANK_FACTS: Fact[] = [
  fact('A resource is the limiting factor only if the whole demand would need more of it than there is.', 'A resource is the limiting factor whenever there is less of it than of the other resources.', 'What matters is the need set against the quantity available, and not the size of the quantity.'),
  fact('The best product may change when a different resource becomes short.', 'The best product stays the same whichever resource is short.', 'The products take the resources in different proportions.'),
  fact('If only the number of units sold is limited, the product with the highest contribution per unit comes first.', 'If only the number of units sold is limited, the product with the highest contribution per hour comes first.', 'Hours are then plentiful, and each unit sold uses up one of the limited places.'),
  fact('If the total value of sales is limited, products are ranked by contribution per rupee of sales.', 'If the total value of sales is limited, products are ranked by their selling prices.', 'Each rupee of sales should bring as much contribution as it can.'),
  fact('Units already promised are made first, whatever their rank.', 'Units already promised are made last if their rank is low.', 'The promise must be kept. The ranking applies to the hours that are left.'),
  fact('A fixed cost that arises only if a product is made enters the choice of the mix.', 'A fixed cost that arises only if a product is made is left out of the choice of the mix.', 'It is avoided if the product is left out, so it differs from plan to plan.'),
  fact('A common fixed cost does not change the ranking of the products.', 'A common fixed cost changes the ranking once it is shared among the products.', 'It is the same for every mix.'),
  fact('Demand is the limiting factor when every resource could make more than customers want.', 'There is no limiting factor when every resource could make more than customers want.', 'Output cannot usefully go beyond what can be sold.'),
];

const HOUR_FACTS: Fact[] = [
  fact('An extra hour is worth the contribution it brings on the next product in the ranking.', 'An extra hour is worth the contribution it brings on the best product in the ranking.', 'The demand for the best product is usually met already, so the new hour goes further down the list.'),
  fact('An extra hour is worth less once the demand for the product now being made is met.', 'An extra hour is worth the same however many of them are bought.', 'Later hours go to a product with a lower rank, and in the end to none at all.'),
  fact('An extra hour of a resource that is not short is worth nothing.', 'An extra hour of a resource that is not short is worth its usual cost.', 'It would stand idle, as another resource holds the output back.'),
  fact('Overtime pays if the extra pay per hour is below the contribution per hour.', 'Overtime pays only if there is no extra pay per hour.', 'What is left after the extra pay is still a gain.'),
  fact('When hours are short, a part should be bought in if it costs the least extra for each hour set free.', 'When hours are short, a part should be bought in if it costs the least extra for each part.', 'The hours are what the firm is short of, so the cost is measured against them.'),
  fact('The highest saving per machine hour shows which parts to go on making.', 'The highest saving per part shows which parts to go on making.', 'A part with a large saving may use too many hours for it.'),
  fact('A new product should earn at least as much per scarce hour as the work it replaces.', 'A new product should be taken up whenever its price covers its variable cost.', 'Its hours are earning something now, and that contribution is given up.'),
  fact('With two resources short, ranking by one of them may give a plan that the other does not allow.', 'With two resources short, ranking by either of them gives the best plan.', 'Each plan has to be tested against both limits.'),
  fact('With two products and two limits, the best plan lies at a corner of the area of plans that fit.', 'With two products and two limits, the best plan lies in the middle of the area of plans that fit.', 'From any inside point the firm can still make more of something, so it moves out to a corner.'),
];

type Limit = 'demand' | 'machine' | 'labour' | 'material' | 'cash';
const whichKind = classifyTemplate<Limit>({
  id: 'C36.what-holds-output-back',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    demand: { label: 'Demand', means: 'This is the limit when the firm could make more than it can sell.' },
    machine: { label: 'Machine capacity', means: 'This is the limit when plant or equipment is in use all the time.' },
    labour: { label: 'Skilled labour', means: 'This is the limit when there are not enough trained workers.' },
    material: { label: 'Material', means: 'This is the limit when supplies do not arrive in the quantity wanted.' },
    cash: { label: 'Cash', means: 'This is the limit when the firm cannot pay for more output, though it could make and sell it.' },
  },
  ask: 'What is the limiting factor?',
  hints: ['Ask what would have to grow before output can grow.'],
  items: [
    item('An umbrella maker has idle presses and cloth in store, but shops order only 3,000 a month.', 'demand', 'machine', 'More umbrellas could be made, but not sold.'),
    item('A press prints school diaries for 40 schools. It has paper, workers and time for 60, but no more schools want them.', 'demand', 'labour', 'Every resource is there. Only buyers are missing.'),
    item('A hotel has clean rooms and staff every day, and a third of the rooms stay empty.', 'demand', 'machine', 'The rooms are ready, but not enough guests come.'),
    item('The only oven of a bakery runs day and night. Flour and bakers are easy to find, and shops ask for more bread.', 'machine', 'labour', 'No more bread can be baked until there is another oven.'),
    item('A dyeing works turns away orders because its two vats are never empty. Its workers often wait for a vat.', 'machine', 'demand', 'The vats hold everything else up.'),
    item('A clinic has patients in the queue and doctors to read the scans, but its one scanner is booked until midnight.', 'machine', 'material', 'Only one more scanner would let it serve more patients.'),
    item('A maker of silk saris has looms standing idle, as only nine weavers know the design. Customers wait for months.', 'labour', 'machine', 'Looms are free. Trained weavers are not.'),
    item('A firm of tax advisers refuses clients in July. It has desks and software for more, but no more trained staff.', 'labour', 'demand', 'The clients are there, and the staff are not.'),
    item('A boat yard has timber, tools and orders, and has been looking for master carpenters since spring.', 'labour', 'material', 'Without more carpenters, no more boats can be built.'),
    item('A juice plant can press twice as much, and shops would buy it, but the orchards deliver only 20 tonnes a week.', 'material', 'machine', 'There is no more fruit to press.'),
    item('A maker of brass lamps gets a fixed quota of brass each quarter. Half of its lathes stand still.', 'material', 'demand', 'The quota of brass sets how many lamps can be made.'),
    item('A phone factory has workers, machines and orders, but a chip that it needs is delivered in small lots.', 'material', 'labour', 'The supply of chips sets the output.'),
    item('A trader has customers for twice as much rice, and a mill ready to supply it. The bank will not lend more, and the mill wants to be paid at once.', 'cash', 'material', 'Rice and customers are there. Money to pay for the rice is not.'),
    item('A builder has land, workers and buyers for ten houses, but can pay the wages and the cement for only six.', 'cash', 'labour', 'The workers are there. The money to pay them is short.'),
    item('A toy firm could make and sell more for the festival. Its shops pay after 90 days, and it has no money for more plastic before that.', 'cash', 'demand', 'The plastic can be bought, but not paid for in time.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A workshop is short of lathe hours. A manager proposes to drop the product with the lowest contribution per unit, ₹ 30, though it takes only half a lathe hour. The others contribute ₹ 90 and take 3 hours. What is the best answer?',
    correct: 'Make it first, as it earns ₹ 60 an hour against ₹ 30',
    wrong: [
      wrong('Drop it, as the others earn three times as much a unit', 'Ranked by contribution per unit.', 'Lathe hours are short, so what an hour earns decides.', true),
      wrong('Keep it, but make it last, after the others are finished', 'Put the ranking upside down.', 'It has the highest contribution per lathe hour.'),
      wrong('Give all the products an equal share of the lathe hours', 'Shared the hours without a ranking.', 'Hours should go where they earn the most, up to the demand.'),
    ],
    why: 'In 3 hours the firm can make one of the others for ₹ 90, or six of this one for ₹ 180.',
  },
  {
    stem: 'A firm has filled the demand for its two best products and uses its last machine hours on a third one, which earns ₹ 18 an hour. A neighbour offers machine time at ₹ 25 an hour above the normal running cost. The best product earns ₹ 60 an hour. Should the firm take it?',
    correct: 'No, because a further hour would earn only ₹ 18',
    wrong: [
      wrong('Yes, because an hour on the best product earns ₹ 60', 'Valued the hour at the best product.', 'All its demand is met, so no further hour can go to it.', true),
      wrong('Yes, because machine hours are the limiting factor', 'Took any further hour as worth having.', 'It is worth only what it earns, and it costs more than that.'),
      wrong('No, because hiring from a neighbour is never worthwhile', 'Turned one result into a rule.', 'At an extra cost below ₹ 18 an hour it would pay.'),
    ],
    why: 'The new hours would go to the third product. Each would earn ₹ 18 and cost ₹ 25, a loss of ₹ 7.',
  },
  {
    stem: 'A furniture firm ranks its products by contribution per machine hour and plans the month. The store then says that the plan needs 9,000 kg of wood and only 7,000 kg can be had. What should the firm do?',
    correct: 'Look for the best plan that stays within both limits',
    wrong: [
      wrong('Keep the plan, as machine hours are the limiting factor', 'Stopped at the first limit found.', 'The plan cannot be carried out without 2,000 kg more wood.', true),
      wrong('Cut every product in the plan by the same percentage', 'Cut the plan without asking what each product earns.', 'Products that earn little for each kg should give way first.'),
      wrong('Rank again by contribution per kg and forget the hours', 'Exchanged one limit for the other.', 'The new plan may need more hours than there are.'),
    ],
    why: 'Two resources are short at once. A ranking by one of them does not see the other, so plans must be tested against both.',
  },
  {
    stem: 'A firm short of machine hours can buy its parts outside. Part K costs ₹ 20 more to buy and takes 1 hour to make. Part L costs ₹ 50 more to buy and takes 5 hours. It needs 200 of each and must free 100 hours. What is the cheapest way?',
    correct: 'Buy 20 of Part L, at ₹ 10 for each hour set free',
    wrong: [
      wrong('Buy 100 of Part K, as it costs only ₹ 20 more a part', 'Compared the extra cost of a part.', 'It sets only 1 hour free, so an hour costs ₹ 20.', true),
      wrong('Buy 50 of Part K and 10 of Part L, to share the risk', 'Mixed the two without a reason in the figures.', 'That costs ₹ 1,500, and Part L alone does it for ₹ 1,000.'),
      wrong('Buy no parts, since each of them costs more outside', 'Forgot that the hours are not there.', 'Not all the parts can be made, so some must be bought.'),
    ],
    why: 'Part L: ₹ 50 ÷ 5 = ₹ 10 an hour. Part K: ₹ 20 an hour. For 100 hours the cost is ₹ 1,000 against ₹ 2,000.',
  },
  {
    stem: 'A dairy has more milk than it can use, and a packing machine that runs all day. A farmer offers further milk at half price. The manager wants to accept, “because material is our largest cost”. What should the manager be told?',
    correct: 'More milk earns nothing while the packing machine is full',
    wrong: [
      wrong('Accept, as cheaper milk lowers the cost of every packet', 'Looked at price and not at use.', 'The dairy has more milk than it can pack already.', true),
      wrong('Accept, as the milk will raise the output of the dairy', 'Took milk as the limiting factor.', 'Output is held back by the packing machine.'),
      wrong('Refuse, as milk at half price must be of poor quality', 'Guessed at a fact that is not given.', 'The reason lies in the machine, whatever the quality.'),
    ],
    why: 'A resource that is not short has no further value. Time on the packing machine is what the dairy needs.',
  },
  {
    stem: 'Two products compete for a kiln. Product G ranks first, but making it needs a mould hired for ₹ 40,000 a season. With G the kiln would earn ₹ 30,000 more contribution than without it. What is the best plan?',
    correct: 'Leave G out, as the mould costs more than G adds',
    wrong: [
      wrong('Make G first, as it ranks first for each kiln hour', 'Stopped at the ranking.', 'The mould is paid only if G is made, so it belongs in the choice.', true),
      wrong('Make G first, as the hire of the mould is a fixed cost', 'Left out a fixed cost because it is fixed.', 'This one can be avoided by not making G.'),
      wrong('Make a few units of G, so that the hire is kept low', 'Took the hire as a cost that moves with units.', 'It is ₹ 40,000 for the season, however few are made.'),
    ],
    why: 'G adds ₹ 30,000 of contribution and ₹ 40,000 of cost. The firm is ₹ 10,000 better off without it.',
  },
  {
    stem: 'A firm short of welders has promised 200 gates to a housing society. Gates earn ₹ 15 a welder’s hour and railings ₹ 25. All other hours can go to railings. How should the plan be made?',
    correct: 'Make the 200 gates, then use the other hours on railings',
    wrong: [
      wrong('Make railings only, as they earn ₹ 10 an hour more', 'Let the ranking break a promise.', 'The society has been promised its gates, and the ranking comes after that.', true),
      wrong('Make gates only, as the society is a sure customer', 'Went beyond the promise.', 'Hours beyond the 200 gates earn more on railings.'),
      wrong('Share the hours equally between gates and railings', 'Ignored both the promise and the ranking.', 'First keep the promise, then use the best product.'),
    ],
    why: 'The promise is a fixed part of the plan. Only the hours after it are free to go where they earn the most.',
  },
  {
    stem: 'The hours of a firm earn ₹ 40 each on its present product. A new product would sell at ₹ 700, with a variable cost of ₹ 520, and take 6 hours. The sales manager says that it earns ₹ 180 a unit and should be added. What is right?',
    correct: 'It should not, as 6 hours now earn ₹ 240',
    wrong: [
      wrong('It should, as the price is far above variable cost', 'Left out what the hours earn now.', 'All hours are in use, so the present product would lose 6 of them.', true),
      wrong('It should, as ₹ 180 is more than ₹ 40', 'Compared a unit with an hour.', 'A unit takes 6 hours, which now earn ₹ 240.'),
      wrong('It should not, as a new product has no fixed cost yet', 'Brought in a point that does not decide the case.', 'The reason is the contribution given up on the present product.'),
    ],
    why: 'The new product earns ₹ 180 ÷ 6 = ₹ 30 an hour. The present one earns ₹ 40. Each new unit would lose ₹ 60.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    whichKind,
    sceneTemplate({ id: 'C36.advice-on-a-shortage', conceptId: 'c5', difficulty: 'complex', scenes: SCENES, hints: ['What is short, and what does each unit of it earn or cost?'] }),
    factTemplate({ id: 'C36.true-limits-and-ranking', conceptId: 'c2', difficulty: 'easy', about: 'limiting factors and the ranking of products', facts: RANK_FACTS, hints: ['Compare need with supply first. Then think of what the scarce thing earns.'] }),
    factTemplate({ id: 'C36.true-worth-of-an-hour', conceptId: 'c4', difficulty: 'medium', about: 'the worth of scarce hours', facts: HOUR_FACTS, hints: ['Where would the next hour go?'] }),
    statementsTemplate({ id: 'C36.three-statements-shortages', conceptId: 'c7', difficulty: 'complex', about: 'using scarce resources', facts: [...RANK_FACTS, ...HOUR_FACTS], hints: ['Test each statement with small figures of your own.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C36.tf-shortages', conceptId: 'c3', difficulty: 'medium', facts: RANK_FACTS, hints: ['Does it change which mix earns the most?'] }),
];
