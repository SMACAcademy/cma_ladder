/** S07 templates on the five forces: the framework (c1), entry (c2), rivalry (c3), buyers and suppliers (c4), substitutes and complements (c5). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { pickFirm } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, scene, sceneTemplate, sortTemplate, placed, statementsTemplate, tfTemplate, type Fact, type Scene, type Sorted } from './S06.kit';

// ---------------------------------------------------------------- c1

export type Force = 'entry' | 'rival' | 'buyer' | 'supplier' | 'subst';
export const FORCE_ITEMS: Sorted<Force>[] = [
  placed('entry', 'rival', 'Pickle makers: a kitchen, a licence and ₹ 50,000 are enough to begin, and each season a dozen firms start up.', 'The pressure comes from firms that were not in the trade before.'),
  placed('entry', 'subst', 'Banks: a large phone company, which has never lent money, is getting ready to do so.', 'The phone company is outside today and wants to come in with the same service.'),
  placed('entry', 'buyer', 'Private schools: the state no longer asks for a permit, so anybody may now open one.', 'Without the permit, outsiders can come in more easily.'),
  placed('entry', 'rival', 'Courier firms: they fear that a railway company will set up its own courier service.', 'The railway is not yet a rival. It may become one.', 'subst'),
  placed('rival', 'entry', 'Airlines: the six that share the market cut their fares again and again to fill their planes.', 'The pressure comes from firms that are in the trade already.'),
  placed('rival', 'buyer', 'Phone networks: each of the three spends more every year on advertising so as to win users from the other two.', 'The three established firms fight for the same users.'),
  placed('rival', 'subst', 'Cement works: demand is falling, and each of the old makers offers discounts to keep its share.', 'Old makers fight for a shrinking market.'),
  placed('rival', 'entry', 'Coaching centres: as soon as one of them offers a free trial week, all the others in town do the same.', 'One move of an established firm calls forth moves by the others.'),
  placed('buyer', 'rival', 'Makers of bus seats: two bus builders take nine tenths of all seats and name the price.', 'The pressure comes from those who buy the seats.'),
  placed('buyer', 'supplier', 'Milk farmers: the one large dairy that takes their milk asks for daily tests, and the farmers have to pay for them.', 'The dairy buys the milk and pushes costs on to the farmers.'),
  placed('buyer', 'rival', 'Bakeries: a hotel chain tells them that it will bake its own bread unless they lower the price.', 'A buyer uses the threat of doing the work itself.', 'entry'),
  placed('buyer', 'supplier', 'Printers: one publisher places nine tenths of all orders and pays only after half a year.', 'The publisher buys so much that the printers have to accept its terms.'),
  placed('supplier', 'buyer', 'Makers of laptops: a single firm makes the chip that all of them need, and it raises the price each year.', 'The pressure comes from the maker of an input.'),
  placed('supplier', 'buyer', 'Hospitals: nurses are scarce, and their union has won higher pay in all of them.', 'Labour is an input too, and those who provide it have become strong.'),
  placed('supplier', 'rival', 'Jewellers: two mines sell them all the blue stones, and both send poorer stones at the old price.', 'Suppliers can press a trade by poorer quality as well as by higher prices.'),
  placed('supplier', 'rival', 'Tailors: the only weaver of a certain silk threatens to open shops and to sell ready-made suits.', 'The weaver sells them an input and uses the threat of doing their work itself.', 'entry'),
  placed('subst', 'rival', 'Makers of letter paper: people write messages on their phones and need no paper for them.', 'Goods of another kind meet the same need, to send a message.'),
  placed('subst', 'rival', 'Coffee growers: when coffee gets dear, many people drink tea.', 'Tea meets the same need, but comes from another trade.'),
  placed('subst', 'entry', 'Makers of steel pipes: builders find that plastic pipes carry water just as well.', 'Another product does the same work.'),
  placed('subst', 'buyer', 'Short-haul airlines: a fast train now takes people from centre to centre in three hours.', 'The train is another way to meet the same need.', 'entry'),
];
const FORCES = {
  entry: { label: 'Threat of new entrants', means: 'New entrants are firms that are outside the trade today and could come in with the same goods.' },
  rival: { label: 'Rivalry among established firms', means: 'Rivalry is the fight for buyers among firms that are in the trade already.' },
  buyer: { label: 'Bargaining power of buyers', means: 'Buyers are strong when they can press prices down or ask for more without paying for it.' },
  supplier: { label: 'Bargaining power of suppliers', means: 'Suppliers are strong when they can raise the price of an input or lower its quality.' },
  subst: { label: 'Threat of substitutes', means: 'Substitutes are goods of another trade that meet the same need.' },
};
const force = sortTemplate<Force>({
  id: 'S07.which-force', conceptId: 'c1', difficulty: 'easy', cats: FORCES, items: FORCE_ITEMS,
  ask: 'Which of the five forces presses on the trade that is named at the beginning?',
  hints: ['Who exerts the pressure: outsiders, present rivals, buyers, suppliers or goods of another kind?'],
});

export const FRAMEWORK: Fact[] = [
  fact('The five forces show how attractive an industry is.', 'The five forces show how well one firm is managed.', 'They measure the pressure on the profit of all firms in the trade.'),
  fact('The stronger the forces, the lower the profit that an industry can usually earn.', 'The stronger the forces, the higher the profit that an industry can usually earn.', 'Strong buyers press prices, strong suppliers raise costs, and rivals and newcomers do both.'),
  fact('A group with several businesses should study the forces for each business unit separately.', 'A group with several businesses should study the forces once for the whole group.', 'A tea garden and a hotel belong to different industries, each with its own buyers and rivals.'),
  fact('The analysis should ask how the forces will change.', 'The analysis should show the forces of one day only.', 'A strategy works in the future. A barrier that stands today may be gone in three years.'),
  fact('The five forces influence one another.', 'The five forces are independent of one another.', 'New entrants, for instance, give buyers more choice and so more power.'),
  fact('A firm may try to change the forces instead of only living with them.', 'A firm has to accept the forces as they are.', 'It may win a second supplier, build loyalty or merge with a rival.'),
  fact('Weak forces give firms the chance to raise prices or to save costs.', 'Weak forces compel firms to cut their prices.', 'Where buyers have little choice and no newcomer threatens, prices can stand higher.'),
  fact('An industry can grow fast and still earn little.', 'An industry that grows fast always earns well.', 'If anyone can enter, newcomers may take the growth and press prices.'),
  fact('An industry is made up of firms whose goods meet the same basic need in a like way.', 'An industry is made up of all firms in one city.', 'The need of the buyer draws the line, not the address.'),
  fact('One very strong force can be enough to keep profits low.', 'Profits are low only if all five forces are strong.', 'A single supplier of a vital input may take most of the gain even where rivals are few.'),
  fact('The framework helps a firm to find out where it can defend itself best.', 'The framework replaces the choice of a strategy.', 'It shows from where the pressure comes. What to do about it is still to be decided.'),
  fact('The five forces belong to the analysis of the surroundings of a firm.', 'The five forces belong to the analysis of the inner strengths of a firm.', 'Buyers, suppliers, rivals, newcomers and substitutes all stand outside its gate.'),
];
const framework = factTemplate({ id: 'S07.true-of-the-framework', conceptId: 'c1', difficulty: 'medium', about: 'the five forces framework', facts: FRAMEWORK, hints: ['It is about a whole industry, and about the time to come.'] });

const TRADES = ['Paper cups', 'Dental clinics', 'Taxi rides', 'Water filters', 'Seed shops', 'Wedding cards', 'Garden tools', 'Bike hire', 'Honey', 'Lift repair', 'School vans', 'Glass jars'] as const;
const LEVEL = ['Weak', 'Medium', 'Strong'] as const;
const points = (r: readonly string[]) => r.reduce((a, x) => a + LEVEL.indexOf(x as 'Weak') + 1, 0);
const attractive = computedTextTemplate({
  id: 'S07.most-attractive-industry',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const [best, worst, growing, calm] = rng.shuffle(TRADES).slice(0, 4) as [string, string, string, string];
    const mix = (weak: number, medium: number, strong: number) => rng.shuffle([...Array(weak).fill('Weak'), ...Array(medium).fill('Medium'), ...Array(strong).fill('Strong')] as string[]);
    const forces: Record<string, string[]> = { [best]: mix(3, 2, 0), [worst]: mix(0, 1, 4), [growing]: mix(1, 2, 2), [calm]: ['', ...mix(0, 2, 2)] };
    // `calm` has no strong rivals, but four other forces against it; the best one has rivals of medium strength.
    const own = forces[best] as string[];
    if (own[1] !== 'Medium' || (forces[growing] as string[])[1] === 'Weak') return null;
    const rest = (forces[calm] as string[]).slice(1);
    forces[calm] = [rest[0] as string, 'Weak', ...rest.slice(1)];
    const g = rng.int(3, 6);
    const growth: Record<string, number> = { [best]: g, [worst]: g + rng.int(1, 2), [growing]: g + rng.int(6, 10), [calm]: Math.max(1, g - rng.int(1, 2)) };
    const order = rng.shuffle([best, worst, growing, calm]);
    return {
      text: `${pickFirm(rng)} wants to enter one of four industries. The table shows how strong each force is and how fast the industry grows. Which industry is the most attractive by the five forces?`,
      tables: [table(['Industry', 'New entrants', 'Rivalry', 'Buyers', 'Suppliers', 'Substitutes', 'Growth a year'], order.map((t) => [t, ...(forces[t] as string[]), `${growth[t]}%`]))],
      conventions: ['Count 1 point for a weak, 2 for a medium and 3 for a strong force. All forces weigh the same. Growth is not one of the forces.'],
      hints: ['Is a strong force good or bad for a firm in the industry?', 'Add up the points of each row.'],
      working: order.map((t) => ({ title: t, text: `${(forces[t] as string[]).map((x) => LEVEL.indexOf(x as 'Weak') + 1).join(' + ')} = ${points(forces[t] as string[])}` })),
      explanation: `${best} has the fewest points. The weaker the forces, the less the profit of the industry is pressed.`,
      correct: best,
      errors: [
        err(worst, 'Took strong forces for a strong industry.', `${worst} has the most points. Its firms are pressed from all sides.`, true),
        err(growing, 'Chose the industry that grows fastest.', 'Growth helps, but strong forces can take the gain away from the firms.'),
        err(calm, 'Looked at rivalry alone.', 'Its present rivals are weak, but the other four forces press hard.'),
      ],
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] as string, p: points(r.slice(1, 6)) })).sort((a, b) => a.p - b.p);
    return rows.length === 4 && (rows[0]?.p as number) < (rows[1]?.p as number) ? (rows[0]?.name as string) : '';
  },
});

// ---------------------------------------------------------------- c2

type Barrier = 'scale' | 'brand' | 'cost' | 'switch' | 'state';
export const BARRIER_ITEMS: Sorted<Barrier>[] = [
  placed('scale', 'cost', 'A works that makes a million bulbs spreads the cost of its hall over all of them. A newcomer with ten thousand bulbs cannot.', 'The unit cost falls as output grows.'),
  placed('scale', 'cost', 'The large bakeries buy flour by the trainload at a discount. A beginner who buys twenty sacks pays the full price.', 'The discount comes from the large volume.'),
  placed('scale', 'brand', 'One television spot costs the same whether a firm sells a thousand soaps or ten million.', 'Large sellers spread the cost of advertising over many units.'),
  placed('brand', 'switch', 'Families have used the same balm for three generations and do not even look at another tin.', 'They prefer the known product, although a change would cost them nothing.'),
  placed('brand', 'scale', 'Cooks trust one maker of spices so much that a newcomer would have to advertise for years to be tried at all.', 'The preference of buyers for a known name is the hurdle.'),
  placed('brand', 'switch', 'Children want the pencil with the parrot on it. Another pencil writes just as well, but they do not want it.', 'A strong liking for one name keeps others out.'),
  placed('cost', 'scale', 'The old salt works own the only salt pans on that coast. A newcomer of any size would have to bring salt from far away.', 'The old firms control a scarce input. That advantage does not depend on size.'),
  placed('cost', 'state', 'Thirty years of practice have taught one glass maker a secret mixture that wastes hardly any sand.', 'Experience and a trade secret give a lower cost that no newcomer can reach.'),
  placed('cost', 'scale', 'Banks lend to the known firms at 8%. They ask 14% from any newcomer, however large its plans are.', 'Cheaper funds are an advantage of the established firms.'),
  placed('switch', 'brand', 'A hospital that changes its software would have to train 400 nurses again and copy all its files.', 'The change costs time and money, whatever the staff thinks of the brand.'),
  placed('switch', 'brand', 'Farmers would be glad to leave their pump maker, but its pumps fit only its own pipes, and these lie under the fields.', 'They stay because a change is costly, not because they like the maker.'),
  placed('switch', 'cost', 'Whoever leaves this phone network loses the number that all customers know.', 'The loss of the number is a cost of changing for the user.'),
  placed('state', 'cost', 'Only firms with a licence may run ferries on the lake, and no new licences are given out.', 'A rule keeps newcomers out.'),
  placed('state', 'switch', 'A new medicine shop may be opened only if no other lies within a certain distance.', 'A rule decides who may enter.'),
  placed('state', 'scale', 'Private firms were not allowed to run trains in one country. Since the ban ended, eight have started.', 'The ban was the barrier. It fell, and newcomers came.'),
];
const barrier = sortTemplate<Barrier>({
  id: 'S07.which-barrier', conceptId: 'c2', difficulty: 'medium', items: BARRIER_ITEMS,
  cats: {
    scale: { label: 'Economies of scale', means: 'Economies of scale mean that the cost of a unit falls as a firm makes or sells more.' },
    brand: { label: 'Brand loyalty', means: 'Brand loyalty means that buyers prefer a known name and do not wish to change.' },
    cost: { label: 'Absolute cost advantage', means: 'An absolute cost advantage comes from know-how, control of inputs or cheaper funds, and not from size.' },
    switch: { label: 'Switching costs of customers', means: 'Switching costs are the time, trouble and money that a change of supplier costs the customer.' },
    state: { label: 'Government regulation', means: 'Regulation is a barrier when a rule of the state keeps outsiders out.' },
  },
  ask: 'Which barrier to entry does this describe?',
  hints: ['What stops the newcomer: size, liking, know-how and inputs, the trouble of changing, or a rule?'],
});

export const ENTRY: Fact[] = [
  fact('High barriers to entry protect the profits of established firms.', 'High barriers to entry lower the profits of established firms.', 'Fewer newcomers means more buyers and better prices for those who are in the trade.'),
  fact('Low barriers to entry make the threat of new entrants strong.', 'Low barriers to entry make the threat of new entrants weak.', 'If it costs little to begin, many will begin.'),
  fact('A potential competitor is a firm that could enter an industry but has not done so.', 'A potential competitor is a firm that has left an industry.', 'It has the means to come in and may do so when profits look good.'),
  fact('Good profits in an industry tend to attract new entrants.', 'Good profits in an industry tend to keep new entrants away.', 'Outsiders want a share of them. Only barriers hold them back.'),
  fact('New entrants tend to press prices down.', 'New entrants tend to push prices up.', 'More goods are offered, and the newcomers have to win buyers from others.'),
  fact('A newcomer that starts on a small scale may suffer from higher unit costs.', 'A newcomer that starts on a small scale has the lowest unit costs.', 'It cannot spread its fixed costs over many units or buy at a bulk discount.'),
  fact('A newcomer that starts on a large scale takes a high risk with its capital.', 'A newcomer that starts on a large scale avoids all risk.', 'It must build large works first, and the old firms may answer with lower prices.'),
  fact('When a state opens a protected industry, rivalry usually grows.', 'When a state opens a protected industry, rivalry usually ends.', 'New firms come in and fight for buyers. Profits tend to fall.'),
  fact('High switching costs can keep customers with a supplier even if others are better.', 'High switching costs drive customers away from their supplier.', 'The gain from the better product has to be larger than the cost of the change.'),
  fact('Patents can be a barrier to entry.', 'Patents make it easier for newcomers to enter.', 'For some years nobody else may use the protected process or product.'),
  fact('Good service after the sale can build up loyalty and so a barrier to entry.', 'Service after the sale has nothing to do with barriers to entry.', 'Content customers see no reason to try a newcomer.'),
  fact('Established firms may try to raise barriers to entry.', 'Barriers to entry are given by nature and cannot be raised by firms.', 'They can advertise, patent, or tie up scarce inputs by long contracts.'),
];
const entry = factTemplate({ id: 'S07.true-of-entry', conceptId: 'c2', difficulty: 'easy', about: 'new entrants and barriers to entry', facts: ENTRY, hints: ['A barrier hinders outsiders and so protects those inside.'] });

// ---------------------------------------------------------------- c3

type Cause = 'structure' | 'demand' | 'fixed' | 'exit';
export const CAUSE_ITEMS = [
  item<Cause>('Two hundred small brick kilns sell the same brick, and none of them is large enough to set the price.', 'structure', 'demand', 'It is the number and size of the firms that makes the fight so hard.'),
  item<Cause>('Three oil companies share the market. When one lowers its price by a rupee, the two others must follow the same day.', 'structure', 'fixed', 'With few large firms, each move hits the others at once.'),
  item<Cause>('Four soft drink firms of equal size watch one another day and night, and each copies every new flavour.', 'structure', 'exit', 'A few equal firms depend on one another and answer each move.'),
  item<Cause>('Hundreds of tiny shops in one city print the same visiting cards, and each believes that nobody will notice if it cuts its price.', 'structure', 'demand', 'Many small firms with like goods: the make-up of the trade is the cause.'),
  item<Cause>('Fewer people buy printed newspapers each year, so one paper can grow only by winning the readers of another.', 'demand', 'structure', 'The market shrinks, and every gain is the loss of a rival.'),
  item<Cause>('The village market for bicycles is full. Everyone who wants one has one.', 'demand', 'exit', 'Without new buyers, sellers fight for the few who replace an old bicycle.'),
  item<Cause>('For three years orders for tractors have gone down by a tenth each year, and discounts grow.', 'demand', 'fixed', 'The scene blames falling orders. They lead to the fight.'),
  item<Cause>('Schools buy fewer slates every year, and the makers underbid one another for each order.', 'demand', 'structure', 'A dying demand forces each maker to take orders from the others.'),
  item<Cause>('An airline pays for planes and crews whether the seats are full or not, so it sells the last seats for almost nothing.', 'fixed', 'demand', 'Costs that do not depend on sales drive firms to fill their capacity at any price.'),
  item<Cause>('A paper mill must run day and night to earn back what its machines cost. So it offers its paper at almost any price.', 'fixed', 'exit', 'The heavy cost of the machines asks for volume.'),
  item<Cause>('Nine tenths of the cost of a cinema are the same for ten guests as for three hundred. Cheap Mondays are the rule in every hall.', 'fixed', 'structure', 'High costs that do not change with the number of guests lead to a fight for each guest.'),
  item<Cause>('A chemical works has the same cost each month at half load and at full load, so it undercuts the others to keep busy.', 'fixed', 'demand', 'The aim is to spread a fixed cost over more tonnes.'),
  item<Cause>('The blast furnaces of the old steel makers can serve no other use, so nobody closes although all lose money.', 'exit', 'fixed', 'Plant without any other use holds the firms in the trade.'),
  item<Cause>('Family owners of loss-making silk mills stay in business out of pride in the trade of their grandparents.', 'exit', 'demand', 'Feelings keep them from leaving.'),
  item<Cause>('A ferry line would have to pay large sums to its crews if it closed. It sails on and takes guests from the others.', 'exit', 'fixed', 'What it would cost to leave keeps the line in the trade.'),
  item<Cause>('A tannery would like to give up, but it has no other business to live on. So it goes on selling below cost.', 'exit', 'structure', 'Dependence on one trade keeps the firm from leaving.'),
];
const cause = classifyTemplate<Cause>({
  id: 'S07.why-rivalry-is-fierce', conceptId: 'c3', difficulty: 'medium', items: CAUSE_ITEMS,
  cats: {
    structure: { label: 'Structure of the industry', means: 'Structure means how many firms there are and how large they are.' },
    demand: { label: 'State of demand', means: 'Demand is the cause when the market does not grow or shrinks.' },
    fixed: { label: 'High fixed costs', means: 'High fixed costs drive firms to sell more at any price in order to cover them.' },
    exit: { label: 'Barriers to exit', means: 'Barriers to exit are whatever keeps a losing firm from leaving the trade.' },
  },
  ask: 'Which cause of fierce rivalry does the scene point to?',
  hints: ['Is it about the number of firms, about orders, about costs, or about firms that cannot leave?'],
});

export const RIVALRY: Fact[] = [
  fact('A fragmented industry has many small or medium-sized firms, none of which can set the price.', 'A fragmented industry is ruled by one large firm that sets the price.', 'If one or a few large firms rule the trade, it is called consolidated.'),
  fact('In a consolidated industry a few large firms, or even one, hold most of the market.', 'In a consolidated industry hundreds of small firms hold equal shares.', 'Consolidated means joined into few hands.'),
  fact('In an industry with few firms, a move by one usually leads to moves by the others.', 'In an industry with few firms, nobody notices what the others do.', 'Each of them feels at once when another cuts its price.'),
  fact('Growing demand tends to soften rivalry.', 'Growing demand tends to sharpen rivalry.', 'All firms can sell more without taking buyers from one another.'),
  fact('High fixed costs tend to sharpen rivalry.', 'High fixed costs tend to soften rivalry.', 'Firms cut prices to sell more, since the costs run on whether they sell or not.'),
  fact('High barriers to exit tend to sharpen rivalry in a declining industry.', 'High barriers to exit tend to soften rivalry in a declining industry.', 'Losing firms stay, so there is more capacity than demand.'),
  fact('Goods that can hardly be told apart tend to lead to competition by price.', 'Goods that can hardly be told apart tend to take price out of the competition.', 'If all bricks are alike, the buyer takes the cheapest.'),
  fact('Firms can fight with design, advertising and service as well as with prices.', 'Firms can fight with prices only.', 'Such weapons cost money too, and so they also press on profit.'),
  fact('Special machines without another use are a barrier to exit.', 'Special machines without another use make it easy to leave an industry.', 'Nobody will pay for them, so to leave means to lose their value.'),
  fact('In a consolidated industry firms sometimes follow the price of the largest one.', 'In a fragmented industry all firms follow the price of the largest one.', 'Where a few firms know one another, following a leader avoids a price war. Hundreds of small firms have no such leader.'),
  fact('Fierce rivalry lowers prices, raises costs, or does both.', 'Fierce rivalry raises prices and lowers costs.', 'Firms give discounts and spend more on advertising and service.'),
  fact('Payments due to workers when a plant is closed are a barrier to exit.', 'Payments due to workers when a plant is closed are a barrier to entry.', 'They arise when a firm wants to leave, and they make it stay.'),
];
const rivalry = statementsTemplate({ id: 'S07.statements-on-rivalry', conceptId: 'c3', difficulty: 'complex', about: 'rivalry among established firms', facts: RIVALRY, hints: ['What makes firms fight for each order, and what lets them live side by side?'] });
const rivalryTf = tfTemplate({ id: 'S07.tf-rivalry', conceptId: 'c3', difficulty: 'medium', facts: RIVALRY, hints: ['Put yourself in the place of a firm that needs more orders.'] });

// ---------------------------------------------------------------- c4

export const POWER: Fact[] = [
  fact('Buyers are stronger if they take a large part of a supplier’s output.', 'Buyers are weaker if they take a large part of a supplier’s output.', 'The supplier cannot afford to lose them and has to give way.'),
  fact('Buyers are stronger if it costs them little to change their supplier.', 'Buyers are weaker if it costs them little to change their supplier.', 'They can play one supplier off against another.'),
  fact('Buyers are stronger if they could make the goods themselves.', 'Buyers are weaker if they could make the goods themselves.', 'The threat to do so is a good means in any talk on prices.'),
  fact('Buyers have little power over a firm that is the only seller of what they need.', 'Buyers have great power over a firm that is the only seller of what they need.', 'Power comes from choice, and here there is none.'),
  fact('Suppliers are stronger if their product has few substitutes.', 'Suppliers are weaker if their product has few substitutes.', 'The customer has nowhere else to go.'),
  fact('Suppliers are stronger if the industry is a small customer for them.', 'Suppliers are weaker if the industry is a small customer for them.', 'They lose little if this customer goes, so they need not give way.'),
  fact('Suppliers are stronger if they could enter the industry of their customers.', 'Suppliers are weaker if they could enter the industry of their customers.', 'They could become rivals, and customers know this.'),
  fact('Suppliers are stronger if a change to another supplier is costly.', 'Suppliers are weaker if a change to another supplier is costly.', 'The customer is tied to them and has to accept their terms.'),
  fact('Workers and their unions can be powerful suppliers.', 'Workers and their unions do not count as suppliers.', 'They supply labour, which is an input like steel or power.'),
  fact('Powerful buyers can raise a firm’s costs as well as lower its prices.', 'Powerful buyers can lower a firm’s prices but never touch its costs.', 'They may ask for better quality or quicker delivery at the same price.'),
  fact('Powerful suppliers can press a firm by poor quality as well as by high prices.', 'Powerful suppliers can press a firm by high prices only.', 'If there is no other source, the firm has to accept what it is given.'),
  fact('Wholesalers and shops that pass goods on are buyers in the five forces.', 'Only the final users of goods are buyers in the five forces.', 'A chain of shops buys from the makers and can bargain harder than a single user.'),
];
const power = factTemplate({ id: 'S07.true-of-bargaining-power', conceptId: 'c4', difficulty: 'medium', about: 'the power of buyers and suppliers', facts: POWER, hints: ['Who needs whom more, and who has another choice?'] });

export const TALKS: Scene[] = [
  scene('Kaveri Caps makes bottle caps. A drinks firm takes 70% of its output and could buy the same caps from nine others. Who is stronger, and why?',
    'The drinks firm, as it is needed and has a choice', 'Kaveri would lose most of its sales, while the drinks firm loses nothing by changing.',
    ['Kaveri, as it delivers most of its caps to one firm', 'Took dependence for power.', 'A supplier that lives on one buyer is weak, not strong.'],
    ['Kaveri, as no bottle can be sold without a cap', 'Thought of the goods and not of the choice.', 'Caps are needed, but nine others make them too.'],
    ['Neither, as each of them needs the other', 'Overlooked that the need is not equal.', 'The drinks firm has nine other sources. Kaveri has no other buyer of that size.']),
  scene('Only one laboratory makes the enzyme that all cheese makers of a country need. Cheese makers bring it 2% of its income. Who is stronger, and why?',
    'The laboratory, as it can do without cheese makers', 'It has no rival, and it would hardly miss 2% of its income.',
    ['The cheese makers, as there are many of them', 'Took number for power.', 'Many small buyers who cannot go elsewhere are weak.'],
    ['The cheese makers, as they pay for the enzyme', 'Took paying for deciding.', 'All buyers pay. Power needs a second choice.'],
    ['The laboratory, as enzymes are dear to produce', 'Looked for power in the cost.', 'High costs do not give power. To be the only source does.']),
  scene('A car maker buys seats from Vindhya Seats. It now builds a small workshop of its own and makes a tenth of its seats there. What does this do to the talks on prices?',
    'It strengthens the car maker, which could make more', 'The buyer has shown that it could do without the supplier.',
    ['It weakens the car maker, which has new costs', 'Saw the cost and missed the threat.', 'The workshop costs money, but it gives the buyer a second source.'],
    ['It strengthens Vindhya, which has less to deliver', 'Took a loss of orders for a relief.', 'Fewer orders make the remaining ones more important to Vindhya.'],
    ['It changes nothing, as nine tenths remain', 'Counted seats and overlooked the signal.', 'The threat to make the rest as well is now believable.']),
  scene('Hospital beds of one maker work only with its own mattresses. Hospitals have bought the beds. Who is stronger when mattresses are to be replaced?',
    'The maker, as a change would mean buying new beds', 'The switching cost ties the hospitals to this supplier.',
    ['The hospitals, as they could buy other mattresses', 'Overlooked that others do not fit.', 'Other mattresses need other beds, and these are dear.'],
    ['The hospitals, as they already own the beds', 'Took the tie for a strength.', 'It is owning these beds that binds them to the maker.'],
    ['Neither, as the price of beds has been paid', 'Looked at the past sale only.', 'The talks are on mattresses, and there the maker has no rival.']),
  scene('Four hundred farmers sell tomatoes to one ketchup works. They now form a society that sells for all of them. What changes?',
    'The farmers gain, as the works meets one seller', 'The works can no longer play one farmer off against the other.',
    ['The works gains, as it has only one contract left', 'Thought of the paper work.', 'Fewer contracts save time, but the seller has become strong.'],
    ['Nothing, as the number of tomatoes is the same', 'Looked at the goods only.', 'The power lies in who can say no, and that has changed.'],
    ['The farmers lose, as they cannot sell alone now', 'Took freedom for strength.', 'Alone, each of them was easy to replace.']),
  scene('Steel is 60% of the cost of a cupboard. A dozen mills offer the same sheet, and the order of the cupboard maker is large for each mill. How strong are the suppliers?',
    'Weak, as the maker can choose and matters to them', 'A dozen equal sources and a large order give the maker the upper hand.',
    ['Strong, as steel is the largest part of the cost', 'Took the share in the cost for power.', 'A large share makes the maker bargain harder. It does not take away its choice.'],
    ['Strong, as no cupboard can be made without steel', 'Thought of the need only.', 'The need is met by any of twelve mills.'],
    ['Weak, as steel is a heavy and simple material', 'Reached the right word for a wrong reason.', 'A simple material with a single source could be very powerful.']),
  scene('A small bakery sells bread to 900 families, each of whom takes one loaf a day. Two more bakeries stand in the street. How strong is a single family?',
    'Weak alone, though it can easily go next door', 'One loaf hardly counts for the bakery. Only if many families leave does it feel their power.',
    ['Strong, as it comes to the shop every single day', 'Took a frequent buyer for a strong one.', 'The bakery would hardly notice one loaf less.'],
    ['Strong, as there are two more bakeries to go to', 'Saw the choice and forgot the size.', 'A choice helps, but one loaf in 900 does not move a price.'],
    ['Weak, as it would cost much to change the bakery', 'Invented a switching cost.', 'It is a few steps to the next door. The small size is the reason.']),
  scene('A phone maker needs a rare metal. Its two suppliers also sell to aircraft works, which take 95% of their output. The phone maker asks for a discount. What will probably happen?',
    'It is refused, as phones hardly matter to them', 'A customer with a share of 5% at most can be lost without pain.',
    ['It is granted, as two suppliers must compete', 'Counted two suppliers as many.', 'Both can sell all they have to aircraft works.'],
    ['It is granted, as phones are sold by the million', 'Looked at the size of the phone market.', 'What counts is the share in the sales of the suppliers.'],
    ['It is refused, as rare metals may not be sold cheap', 'Made up a rule.', 'A discount would be allowed. The suppliers just have no need to give one.']),
  scene('A chain with 1,200 shops sells half of all shampoo in a country. It asks a shampoo maker to pay for a place on its shelves. Which force is this?',
    'Power of buyers, as the chain buys from the maker', 'The chain stands between maker and user. It is the maker’s customer.',
    ['Power of suppliers, as the chain supplies the users', 'Looked at the wrong side of the chain.', 'Seen from the shampoo maker, the chain is a customer.'],
    ['Rivalry, as chain and maker both sell shampoo', 'Took a customer for a rival.', 'The chain sells what it has bought from the maker.'],
    ['New entrants, as the chain has now come to power', 'Took power for entry.', 'The chain does not start to make shampoo.']),
  scene('A travel agency depends on one booking program. The program’s owner now sells trips to travellers directly. What does this show?',
    'A supplier enters the trade of its customer', 'Such a step, or even the threat of it, makes a supplier strong.',
    ['A buyer enters the trade of its supplier', 'Turned the direction round.', 'The agency buys the program, so the owner of the program is the supplier.'],
    ['A substitute drives the agency out', 'Took the same service for another kind.', 'The trips are of the same kind. They only come from a new seller.'],
    ['A rival leaves the trade to its partner', 'Turned entry into exit.', 'The owner of the program comes in. Nobody leaves.']),
  scene('Office cleaners offer much the same service. Clients ask for bids each year, and a new firm can start the next morning. What can one cleaning firm do to make its clients less powerful?',
    'Build a service that is hard to do without', 'If a change costs the client trouble, for instance because keys, plans and repairs are in one hand, the client has less power.',
    ['Cut its price below that of all the others', 'Fed the power of the client.', 'The clients have won just what they wanted, and next year they will ask again.'],
    ['Take on one client for all of its business', 'Made itself dependent.', 'The larger the share of one client, the stronger that client is.'],
    ['Tell clients that asking for bids is unfair', 'Appealed to feelings.', 'The clients will go on, as they gain by it.']),
  scene('All pilots of a small country belong to one union. Airlines cannot fly without them, and to train a pilot takes years. How does this enter the five forces of the airlines?',
    'As strong suppliers, since labour is an input', 'The union offers something vital that has no quick replacement.',
    ['As strong buyers, since pilots are also passengers', 'Mixed up two roles.', 'The pressure comes from the work that they supply.'],
    ['As rivalry, since airlines compete for pilots', 'Moved to a neighbouring point.', 'All pilots are in one union, so there is no choice between them. The power is on their side.'],
    ['Not at all, since staff belong to the firm itself', 'Left labour out of the inputs.', 'Those who provide labour count as suppliers, too.']),
];
const talks = sceneTemplate({ id: 'S07.who-has-the-power', conceptId: 'c4', difficulty: 'complex', scenes: TALKS, hints: ['Who can walk away more easily?'] });

const CLIENTS = ['Asha Stores', 'Bodhi Foods', 'Coral Hotels', 'Dawn Clinics', 'Elite Motors', 'Fern Toys', 'Gokul Dairy', 'Hazel Schools', 'Indigo Homes', 'Jasmine Spas'] as const;
const client = computedTextTemplate({
  id: 'S07.strongest-customer',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [strong, tied, small, cannot] = rng.shuffle(CLIENTS).slice(0, 4) as [string, string, string, string];
    const s = rng.int(20, 26);
    const rows: Record<string, [number, string, string]> = {
      [strong]: [s, 'Low', 'Yes'],
      [tied]: [s + rng.int(3, 9), 'High', rng.pick(['Yes', 'No'])],
      [small]: [rng.int(2, 8), 'Low', 'Yes'],
      [cannot]: [rng.int(20, s), 'Low', 'No'],
    };
    const order = rng.shuffle(Object.keys(rows));
    const row = (c: string) => rows[c] as [number, string, string];
    return {
      text: `${pickFirm(rng)} makes packing boxes and compares four customers. Which of them has the greatest bargaining power?`,
      tables: [table(['Customer', 'Share of our sales', 'Its cost of changing supplier', 'Could it make boxes itself?'], order.map((c) => [c, `${row(c)[0]}%`, row(c)[1], row(c)[2]]))],
      conventions: ['A share of 20% or more is large. The customer with the most signs of strength is taken as the most powerful.'],
      hints: ['There are three signs of a strong buyer: a large share, an easy change, and the ability to make the goods itself.'],
      working: order.map((c) => {
        const [share, cost, self] = row(c);
        const signs = [share >= 20 ? 'large share' : '', cost === 'Low' ? 'easy change' : '', self === 'Yes' ? 'could make boxes itself' : ''].filter((x) => x !== '');
        return { title: c, text: `${signs.length} of 3 signs: ${signs.join(', ')}` };
      }),
      explanation: `${strong} shows all three signs: we need it, it can leave at little cost, and it could make the boxes itself.`,
      correct: strong,
      errors: [
        err(tied, 'Chose the customer with the largest share.', 'A change of supplier would cost it much, so its threat to leave is weak.', true),
        err(small, 'Looked at the choice of the customer and not at its size.', 'It can leave easily, but we would hardly miss it.'),
        err(cannot, 'Was content with two signs.', 'It cannot make boxes itself, so it lacks one threat that another customer has.'),
      ],
    };
  },
  check(q) {
    const signs = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] as string, k: Number(Number.parseInt(r[1] as string, 10) >= 20) + Number(r[2] === 'Low') + Number(r[3] === 'Yes') })).sort((a, b) => b.k - a.k);
    return signs.length === 4 && (signs[0]?.k as number) > (signs[1]?.k as number) ? (signs[0]?.name as string) : '';
  },
});

// ---------------------------------------------------------------- c5

type Tie = 'subst' | 'compl' | 'rival' | 'input';
export const TIE_ITEMS = [
  item<Tie>('Trade: spectacles. The other product: contact lenses made by eye laboratories.', 'subst', 'compl', 'Lenses meet the same need, to see well, in another way.'),
  item<Tie>('Trade: sugar. The other product: honey from beekeepers.', 'subst', 'input', 'Honey also sweetens tea and comes from another trade.'),
  item<Tie>('Trade: cinemas. The other product: films watched at home on a screen.', 'subst', 'rival', 'It offers an evening with a film without a hall.'),
  item<Tie>('Trade: umbrellas. The other product: raincoats from clothing works.', 'subst', 'rival', 'A raincoat also keeps the user dry and comes from another trade.'),
  item<Tie>('Trade: business flights. The other product: meetings by video.', 'subst', 'compl', 'Whoever meets on a screen does not need to fly.'),
  item<Tie>('Trade: printers for the home. The other product: photo paper.', 'compl', 'input', 'The user needs both together. Good paper makes the printer more useful.'),
  item<Tie>('Trade: electric scooters. The other product: charging points in the city.', 'compl', 'subst', 'The more charging points there are, the more a scooter is worth to its owner.'),
  item<Tie>('Trade: computers. The other product: programs that run on them.', 'compl', 'subst', 'Good programs raise the wish to own a computer.'),
  item<Tie>('Trade: ski hotels. The other product: ski lifts next to them.', 'compl', 'rival', 'Guests want both. A better lift fills the hotel.'),
  item<Tie>('Trade: tennis rackets. The other product: tennis courts for hire.', 'compl', 'subst', 'Rackets and courts are used together.'),
  item<Tie>('Trade: toothpaste. The other product: the toothpaste of another maker.', 'rival', 'subst', 'It is the same product from another firm of the same trade.'),
  item<Tie>('Trade: courier service. The other product: the overnight parcel of a second courier.', 'rival', 'subst', 'The second courier belongs to the same trade.'),
  item<Tie>('Trade: school bags. The other product: the school bag of the market leader.', 'rival', 'compl', 'Both are school bags. The two firms are rivals.'),
  item<Tie>('Trade: biscuits. The other product: flour that the makers buy.', 'input', 'compl', 'The maker buys the flour and works it into the biscuit.'),
  item<Tie>('Trade: ready-made shirts. The other product: buttons bought by the makers.', 'input', 'compl', 'Buttons go into the shirt before it is sold.'),
  item<Tie>('Trade: bottled juice. The other product: oranges from the growers.', 'input', 'subst', 'The makers press the oranges into their juice.'),
];
const tie = classifyTemplate<Tie>({
  id: 'S07.substitute-or-complement', conceptId: 'c5', difficulty: 'easy', items: TIE_ITEMS,
  cats: {
    subst: { label: 'It is a substitute', means: 'A substitute comes from another trade and is used in place of the product.' },
    compl: { label: 'It is a complement', means: 'A complement is bought by the user as well and makes the product more useful.' },
    rival: { label: 'It is a rival product', means: 'A rival product is of the same kind and comes from another firm of the same trade.' },
    input: { label: 'It is an input', means: 'An input is bought by the makers and goes into the product.' },
  },
  ask: 'How does the other product stand to the trade?',
  hints: ['Is it used in place of the product, together with it, or inside it? Or is it the same thing from another firm?'],
});

export const SUBSTITUTES: Fact[] = [
  fact('Close substitutes limit the price that an industry can charge.', 'Close substitutes let an industry charge any price.', 'If the price rises too far, buyers go over to the other product.'),
  fact('A substitute comes from another industry and meets a similar need.', 'A substitute is the same product made by a rival.', 'The same product from another firm is a matter of rivalry.'),
  fact('An industry with few substitutes can earn better, other things being equal.', 'An industry with few substitutes earns less, other things being equal.', 'Its buyers have nowhere else to go.'),
  fact('Complementors sell products that are used together with those of an industry.', 'Complementors sell products that are used in place of those of an industry.', 'Products used in place of others are substitutes.'),
  fact('Good complements can raise the demand for a product.', 'Good complements can only lower the demand for a product.', 'More charging points make an electric car more useful.'),
  fact('Weak complements can hold a whole industry back.', 'Weak complements are of no interest to an industry.', 'Who buys an electric car where it cannot be charged?'),
  fact('Some writers call complementors a sixth force beside the original five.', 'Complementors are one of the original five forces.', 'The five are entrants, rivals, buyers, suppliers and substitutes.'),
  fact('A substitute may look quite different from the product that it replaces.', 'A substitute always looks like the product that it replaces.', 'What counts is the need. A video call can replace a journey.'),
  fact('The threat of a substitute grows when its price falls or its quality rises.', 'The threat of a substitute falls when its price falls or its quality rises.', 'Buyers compare what they get for their money in both trades.'),
  fact('To see its substitutes, a firm should ask what need its product meets.', 'To see its substitutes, a firm should count the makers of the same product.', 'Makers of the same product are rivals. Substitutes are found by looking at the need.'),
  fact('One product can be a substitute for a second and a complement of a third.', 'A product that is a substitute for one thing cannot be a complement of any other.', 'Tea can replace coffee, and it goes well with biscuits.'),
  fact('A firm can lose sales to a substitute although it is the best in its own trade.', 'The best firm of a trade is safe from substitutes.', 'The finest maker of typewriters could not stop the computer.'),
];
const substitutes = factTemplate({ id: 'S07.true-of-substitutes', conceptId: 'c5', difficulty: 'medium', about: 'substitutes and complements', facts: SUBSTITUTES, hints: ['In place of, or together with?'] });

export const forceTemplates: Template[] = atTwoMarks([force, framework, attractive, entry, barrier, cause, rivalry, rivalryTf, power, talks, client, tie, substitutes]);
