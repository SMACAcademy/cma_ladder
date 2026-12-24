/** K17 word templates: phases read from figures, facts on life cycle costing, managers' mistakes and advice for the later phases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

const PHASE_FACTS: Fact[] = [
  fact('In the introduction, a product often shows a loss although its price is high.', 'In the introduction, a product earns its largest profit because its price is high.', 'Few units are sold, and advertising and start-up costs are heavy.'),
  fact('In the growth phase, unit cost falls because fixed cost is spread over more units.', 'In the growth phase, unit cost rises because more units have to be made.', 'Volume and practice both bring the cost of a unit down.'),
  fact('Rivals are drawn in during the growth phase by the profits they see.', 'Rivals leave the market during the growth phase because of the profits they see.', 'Rising sales and good margins invite others to enter.'),
  fact('The maturity phase usually lasts longest and brings most of the sales.', 'The maturity phase is usually the shortest and brings few sales.', 'Most products on sale at any time are mature.'),
  fact('In maturity, price is under pressure, so cost control matters most.', 'In maturity, price can be raised freely, so cost control matters least.', 'Many rivals offer much the same product to buyers who already know it.'),
  fact('In the decline, a firm may still earn cash if it stops spending on the product.', 'In the decline, every product loses cash, so it must be dropped at once.', 'Tools are paid for, advertising can end, and loyal buyers remain.'),
  fact('Costs can go on after the last sale, for repairs and for taking back old units.', 'All costs end with the last sale of the product.', 'Guarantees run on, and lines and sites must be cleared.'),
  fact('Some products never reach maturity.', 'Every product passes through all phases in the same time.', 'Many launches fail early, and a fashion lasts far less long than a tool.'),
  fact('The running total of the cash of a product turns positive some time after its first sale.', 'The running total of the cash of a product turns positive with its first sale.', 'What was spent on design, tools and launch must first come back.'),
  fact('Profit usually peaks before sales begin to fall.', 'Profit usually peaks when sales have fallen for some years.', 'Prices give way during maturity, while sales are still high.'),
  fact('The level of sales alone does not tell the phase, for a product may stand still for a year and grow again.', 'The level of sales alone always tells the phase of a product.', 'Phases are seen clearly only in looking back. The curve is a guide.'),
  fact('A firm needs new products while its older ones are still mature.', 'A firm needs new products only when its older ones have been withdrawn.', 'Development takes years, and the mature products must pay for it.'),
];

const EARLY: Fact[] = [
  fact('Most of the life cost is settled by the design, long before it is paid.', 'Most of the life cost is settled during production, when it is paid.', 'Parts, tools and repairs all follow from the drawing.'),
  fact('Cost that is settled but not yet paid is called committed cost.', 'Cost that is settled but not yet paid is called incurred cost.', 'Incurred cost has already been caused by work done.'),
  fact('In the first years, committed cost runs far ahead of incurred cost.', 'In the first years, incurred cost runs far ahead of committed cost.', 'A drawing costs little and decides a lot.'),
  fact('Life cycle costing also asks what the product costs its user.', 'Life cycle costing leaves out what the product costs its user.', 'Power, repairs and disposal decide whether a buyer comes back.'),
  fact('Life cycle costing joins the costs of all years to one product.', 'Life cycle costing joins the costs of all products to one year.', 'The second is what a yearly profit and loss account does.'),
  fact('A cost that is written off in the year it is paid still belongs to the life cost of the product.', 'A cost that is written off in the year it is paid no longer belongs to the life cost of the product.', 'Accounting rules place cost in years. The life view asks which product caused it.'),
  fact('A life cycle budget is drawn up before development begins.', 'A life cycle budget is drawn up when the product is withdrawn.', 'Only then can it help to decide whether to develop the product at all.'),
  fact('Money spent on tests before the launch can lower the cost of the whole life.', 'Money spent on tests before the launch always raises the cost of the whole life.', 'A fault found on paper costs far less than one found by thousands of buyers.'),
  fact('The later a change of design comes, the dearer it is.', 'The later a change of design comes, the cheaper it is.', 'Later changes mean new tools, scrapped stock and units called back.'),
  fact('For products with a short life, late entry costs a larger share of the profit.', 'For products with a short life, late entry hardly touches the profit.', 'The months that are lost cannot be added at the end.'),
  fact('Research that leads to no product must be earned by the products that succeed.', 'Research that leads to no product need not be earned by any product.', 'Someone has to pay for the ideas that fail.'),
  fact('Life cycle costing and target costing help each other.', 'Life cycle costing and target costing exclude each other.', 'The target can be set for the cost of the whole life.'),
];

const PRICE: Fact[] = [
  fact('Price skimming starts high and comes down later.', 'Price skimming starts low and goes up later.', 'Those who want the product most pay first. Others are won with lower prices.'),
  fact('A low price at the start suits a market in which many rivals could soon follow.', 'A low price at the start suits a market in which a patent keeps rivals out.', 'A low price wins share early and makes the market less attractive to others.'),
  fact('Skimming suits a product that is new and hard to copy.', 'Skimming suits a product that rivals can copy within weeks.', 'As long as nobody else offers it, eager buyers pay more.'),
  fact('A longer life of the product spreads the cost of design over more units.', 'A longer life of the product raises the cost of design for each unit.', 'The cost of design is paid once.'),
  fact('Several products built on one platform share the cost of its design.', 'Several products built on one platform each need the full cost of its design.', 'What is common is designed and tested only once.'),
  fact('A price below full cost at the launch can be right if the life as a whole earns enough.', 'A price below full cost at the launch is always wrong, whatever the life as a whole earns.', 'Unit cost falls as volume grows, and buyers won early may stay.'),
  fact('Shorter development time can be worth more than a lower development cost.', 'Lower development cost is always worth more than a shorter development time.', 'Months gained at the start bring sales at the best prices.'),
  fact('A product can be sold in a second market when the first is mature.', 'A product must be withdrawn everywhere when the first market is mature.', 'The curve can begin again elsewhere, with a design already paid for.'),
  fact('Learning lets the hours for one unit fall as more units are made.', 'Learning lets the hours for one unit rise as more units are made.', 'This is a reason to plan the price over the whole life and not for the first year.'),
  fact('New uses can lengthen the maturity of a product.', 'New uses shorten the maturity of a product.', 'They bring new buyers without a new design.'),
  fact('A price path must allow for buyers who wait when they expect a cut.', 'A price path need not think of buyers who wait for a cut.', 'If a cut is certain, some of the first sales are only put off.'),
  fact('An early start can bring standards, shelf space and loyal buyers.', 'An early start brings nothing but higher cost.', 'Those who come first shape what buyers expect.'),
];

type P = 'intro' | 'growth' | 'mature' | 'decline';
const PHASES: Record<P, Category> = {
  intro: { label: 'Introduction', means: 'Here sales are small, the launch costs much, and losses are common.' },
  growth: { label: 'Growth', means: 'Here sales rise fast, unit cost falls, and profit climbs.' },
  mature: { label: 'Maturity', means: 'Here sales are high but nearly flat, and price and margin are under pressure.' },
  decline: { label: 'Decline', means: 'Here sales fall year after year, and the firm thinks about its way out.' },
};
const FIGURES: Item<P>[] = [
  item('In its first half-year a talking globe sold 900 units, and advertising cost more than all sales brought in.', 'intro', 'decline', 'Sales have just begun, and the launch eats up more than they bring.'),
  item('A heated lunch box has been on sale for four months. Two shops in three have not heard of it, and each unit still costs ₹ 900 against a plan of ₹ 600.', 'intro', 'growth', 'It is little known, and its cost is still high because few are made.'),
  item('A new cough spray is given free to doctors. Sales of ₹ 6 lakh stand against costs of ₹ 40 lakh.', 'intro', 'decline', 'Samples and heavy cost with few sales mark the start.'),
  item('Units of a foldable helmet went from 4,000 to 11,000 and then to 26,000. Unit cost fell by a third.', 'growth', 'mature', 'Sales more than double each year, and cost falls with volume.'),
  item('Orders for a plant-based milk double within a year, and three rivals have just entered.', 'growth', 'intro', 'Fast rising sales draw rivals in.'),
  item('A repair kit for bicycles sells 70% more than last year. The firm adds a second shift and new dealers.', 'growth', 'mature', 'The firm runs after a demand that rises fast.'),
  item('Sales of a pressure cooker moved between 2,02,000 and 2,06,000 units in five years, while its price slipped by 9%.', 'mature', 'growth', 'High and nearly flat sales with a falling price.'),
  item('Every household that wants a wall clock has one. The firm fights over two points of market share with offers and gift packs.', 'mature', 'decline', 'The market is full, and firms take sales from one another.'),
  item('A cooking oil has 14 rivals. Its sales grow by 1% a year, and the board asks for lower cost instead of more volume.', 'mature', 'growth', 'With hardly any growth, cost control has to bring the profit.'),
  item('Units of a wired phone fell from 90,000 to 60,000 and then to 35,000. Two of five makers have stopped.', 'decline', 'mature', 'Sales fall fast, and rivals leave.'),
  item('A maker of photo albums has ended its advertising and serves only the shops that still order.', 'decline', 'mature', 'The firm spends as little as it can on a product whose time is over.'),
  item('Shops ask for ink ribbons ever less often. The maker plans the last batch and a stock of spares.', 'decline', 'intro', 'A last batch is planned only when the end is in sight.'),
];
const phase = classifyTemplate({ id: 'K17.phase-behind-the-figures', conceptId: 'c1', difficulty: 'easy', cats: PHASES, items: FIGURES, ask: 'In which phase of its life is the product?', hints: ['Look at how sales move, then at cost, profit and rivals.'] });

const MISTAKES: Scene[] = [
  {
    stem: 'A maker of hearing aids looks at the report of one year: product H shows 28% on sales. It decides to put H’s younger brother on the market with the same plan. Over H’s whole life, however, development and repairs had eaten up all profit. What went wrong?',
    correct: 'A single year was taken for the life of the product',
    wrong: [
      err('The percentage was worked out on sales and not on cost', 'Looked for the fault in the base.', 'On cost the year would look even better. The missing years are the trouble.', true),
      err('The report left out the general overhead of the firm', 'Named another gap.', 'What was missing here is development before the year and repairs after it.'),
      err('The younger brother should have been sold at a higher price', 'Gave a remedy without a cause.', 'Whether this would help can be seen only from the whole life.'),
    ],
    why: 'Yearly reports cut the life into slices. Development lies before them, and repairs come after them. Only a statement for the whole life shows whether a product pays.',
  },
  {
    stem: 'To save ₹ 8 lakh, Ganga Coolers leaves out the last series of tests. In the first summer 6,000 of its new coolers leak, and each repair costs ₹ 450. What does the case show?',
    correct: 'A saving before the launch can cost far more after it',
    wrong: [
      err('Repairs should be charged to the service department, not to the cooler', 'Moved the cost elsewhere.', 'The firm pays them all the same, and the cooler caused them.', true),
      err('The tests would have cost as much as the repairs, so nothing was lost', 'Did not compare the figures.', 'The repairs cost ₹ 27 lakh against ₹ 8 lakh for the tests.'),
      err('The guarantee was a mistake, for without it there would be no repairs', 'Blamed the promise to buyers.', 'Leaking coolers without a guarantee would have cost the firm its name.'),
    ],
    why: 'The repairs cost 6,000 × ₹ 450 = ₹ 27 lakh. A fault is cheapest to mend while it is still on paper.',
  },
  {
    stem: 'The controller of Pragati Mowers asks for strict cost control “as soon as production starts”. By then the drawings, the tools and the contracts for parts are fixed. What is wrong with this plan?',
    correct: 'By then most of the cost is settled and can hardly be changed',
    wrong: [
      err('By then most of the cost is paid and stands in the books', 'Mixed up settled cost and paid cost.', 'Most of it is paid later, during production. But it is settled already.', true),
      err('Cost control is of no use at all once a product is on sale', 'Went too far.', 'Waste can still be cut. The large choices, however, are made.'),
      err('Cost control should begin only when the product reaches maturity', 'Moved it to an even later time.', 'This would leave even less to change.'),
    ],
    why: 'Cost must be shaped where it is decided: at the drawing board. During production there is only a small part left to save.',
  },
  {
    stem: 'Two versions of a pump cost the same to make. Version 1 took ₹ 30 lakh to design, version 2 took ₹ 55 lakh and needs half as many repairs. The sales head picks version 1, since “it is ₹ 25 lakh cheaper”. What should be asked first?',
    correct: 'What the repairs of both versions will cost over the whole life',
    wrong: [
      err('Whether the ₹ 25 lakh can be written off within one year', 'Asked about the books.', 'How a cost is written off does not change what the pump costs over its life.', true),
      err('Whether version 1 could be sold at a slightly higher price', 'Asked about the wrong version.', 'If anything, buyers pay more for a pump that breaks down less often.'),
      err('Whether the making cost was worked out for one unit or a batch', 'Asked about something that is equal.', 'Both cost the same to make.'),
    ],
    why: 'Design is one block of the life cost. If the repairs saved are worth more than ₹ 25 lakh, version 2 is the cheaper one.',
  },
  {
    stem: 'A publisher of language courses adds up the development of a course over its first year, finds that each copy must carry ₹ 900, and sets a price that nobody pays. The course would sell for six years. What was the mistake?',
    correct: 'Development was loaded on the copies of one year instead of all six',
    wrong: [
      err('Development was counted, although it was already paid at the launch', 'Took it for a past cost.', 'For the decision to launch, yes. But when a life price is planned, the course must earn it back.', true),
      err('Development was added up, although it should be shown year by year', 'Asked for another layout.', 'The layout is not the point. The number of copies is.'),
      err('Development was charged to buyers, although the firm should bear it', 'Forgot where the money of the firm comes from.', 'In the end buyers pay for everything, or the firm makes a loss.'),
    ],
    why: 'Cost that is paid once belongs to all units of the life. Spread over six years, it asks for a far lower price.',
  },
  {
    stem: 'The accounts of a toy maker show large profits in the year in which it cut all spending on new toys. Four years later its best toy is out of fashion, and nothing takes its place. What had the profits hidden?',
    correct: 'The firm was living on mature products without new ones to follow',
    wrong: [
      err('The firm had moved the cost of its new toys into its old ones', 'Assumed a shift of cost.', 'Nothing was spent on new toys at all.', true),
      err('The firm had set the price of its best toy too low for its age', 'Looked at the price.', 'Even a higher price would not have made the toy live longer.'),
      err('The firm had counted sales of the following years in advance', 'Suspected false books.', 'The profit was real. It only came at the expense of later years.'),
    ],
    why: 'A firm needs products in all phases. Less development lifts the profit of today and empties the shelf of tomorrow.',
  },
  {
    stem: 'A chemical firm works out the life profit of a paint and is content. Two years after the last sale it has to clean the ground under the old plant for ₹ 1.8 crore. The profit had been ₹ 1.5 crore. What was missing from the statement?',
    correct: 'The costs that come after the last sale',
    wrong: [
      err('The costs that lie before the first sale', 'Looked at the wrong end of the life.', 'The cleaning came after the plant had closed.', true),
      err('The share of the paint in general overhead', 'Named a cost of the firm.', 'The cleaning was caused by the paint itself.'),
      err('The taxes on the profit of the last years', 'Named something else.', 'The case gives no hint of a tax that was forgotten.'),
    ],
    why: 'With the cleaning, the paint made a loss of ₹ 30 lakh. The last costs must be estimated at the start and earned while the product still sells.',
  },
  {
    stem: 'Late in the growth phase, the board of a firm for electric irons orders a new factory for four times the present sales, “since sales have doubled each year”. The next year sales grow by 5%. Which thought was missing?',
    correct: 'Growth ends, and the plan must allow for maturity',
    wrong: [
      err('Growth would have gone on with a larger advertising budget', 'Took growth for a matter of advertising.', 'When most buyers have an iron, advertising mainly moves sales between firms.', true),
      err('Growth always lasts exactly as long as the introduction did', 'Made up a rule.', 'No phase has a fixed length.'),
      err('Growth of sales says nothing about the need for a factory', 'Threw out a useful sign.', 'It does say something, as long as nobody draws the line on for ever.'),
    ],
    why: 'A curve of life bends. Capacity built for growth without end becomes idle cost in maturity.',
  },
  {
    stem: 'A maker of game consoles sells them for less than they cost, and a new accountant wants to stop this at once. Each buyer later buys nine games on which the firm earns well. What did the accountant overlook?',
    correct: 'The console and its games have to be judged together over the time of use',
    wrong: [
      err('The console will earn a profit as soon as its price is cut once more', 'Hoped for volume.', 'If each unit brings a loss, more units bring a larger one. The gain is in the games.', true),
      err('The console has no cost of its own, as the games pay for its design', 'Mixed up who pays with what is caused.', 'It does have a cost, and the games must cover it.'),
      err('The console must not be sold below cost under any rule of costing', 'Agreed with the accountant.', 'There is no such rule if the whole plan earns enough.'),
    ],
    why: 'Life cycle costing looks at everything that a customer buys because of the product, over all the years of its use.',
  },
  {
    stem: 'A firm compares two mixers for its own range. It lists design, making and selling. A buyer’s magazine then warns that mixer 1 uses twice as much power, and its sales stay poor. Which cost had the firm left out?',
    correct: 'What the mixer costs its users while they own it',
    wrong: [
      err('What the magazine charges for a test of the mixer', 'Took the messenger for the cause.', 'The test only made visible what users pay.', true),
      err('What the firm pays for power in its own factory', 'Looked at the power of the maker.', 'It is the power used in the kitchen that counts here.'),
      err('What the shops add to the price of the mixer', 'Named a mark-up.', 'It is the same for both mixers.'),
    ],
    why: 'The buyer pays the price once and the power every day. A design that shifts cost to the user loses sales.',
  },
  {
    stem: 'The plan for a new ointment shows 10 years of sales and a good life profit. The patent ends in year 6, and the plan keeps price and volume as they are. What should be changed?',
    correct: 'Price and volume from year 7 on, since others may then copy it',
    wrong: [
      err('Nothing, since a patent has no effect on the cost of an ointment', 'Looked at cost only.', 'It has an effect on price and volume, and so on profit.', true),
      err('The length of the life, which has to end in the sixth year', 'Let the product die with its patent.', 'It can still be sold, but at a lower price and with rivals.'),
      err('The cost of research, which has to be spread over ten years', 'Changed the spread of a cost.', 'The life profit does not depend on how the cost is spread.'),
    ],
    why: 'A plan for the life must follow the market through its phases. The end of a patent is one of the dates that change it.',
  },
  {
    stem: 'A firm charges all products 12% of their sales for research. Its oldest soap needs no research, and its new spray needs a lot. The soap looks weak and is dropped. What should have been done?',
    correct: 'Research should have been traced to the product that caused it',
    wrong: [
      err('Research should have been charged at a rate of less than 12%', 'Changed the rate and kept the method.', 'Any flat rate loads the soap with research that it does not need.', true),
      err('Research should have been left out of all product figures', 'Left out a real cost.', 'The spray would then look better than it is.'),
      err('Research should have been charged to the soap for its earlier years', 'Charged the past.', 'What the soap once needed was paid long ago.'),
    ],
    why: 'The life view asks of each cost: which product, in which phase, caused it? Flat rates let mature products pay for young ones and hide both.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A fan heater of Tapovan Appliances brings ₹ 22 lakh of contribution a year, falling. Fixed cost of ₹ 9 lakh would end with it. It is also charged with ₹ 18 lakh of general overhead. The space would stay empty. The finance head reports “a loss of ₹ 5 lakh” and asks to drop it. What do you advise?',
    correct: 'Keep it for now: it still brings ₹ 13 lakh towards the general overhead',
    wrong: [
      err('Drop it now: a product with a loss of ₹ 5 lakh weakens the whole firm', 'Took the charged overhead for a saving.', 'The ₹ 18 lakh would remain. Without the heater, profit falls by ₹ 13 lakh.', true),
      err('Keep it for ever: a contribution is always better than an empty hall', 'Made a rule for all years.', 'The contribution falls. When it drops below ₹ 9 lakh, the heater should go.'),
      err('Drop it now: the space could surely be let to some other firm', 'Assumed a rent that the case denies.', 'The case says that the space would stay empty.'),
    ],
    why: 'Only ₹ 9 lakh would be saved, against ₹ 22 lakh lost. The question must be asked again each year.',
  },
  {
    stem: 'Dhruva Tools can relaunch its old drill for ₹ 60 lakh, which would bring ₹ 75 lakh more contribution over three years. The same designers could instead bring a new cordless drill to the market one year earlier, worth ₹ 40 lakh. There are no other designers. What do you advise?',
    correct: 'Leave the old drill as it is and bring the new one out earlier',
    wrong: [
      err('Relaunch the old drill, since it brings ₹ 15 lakh more than it costs', 'Forgot what the designers could do instead.', 'The relaunch would cost the ₹ 40 lakh that the earlier start is worth.', true),
      err('Relaunch the old drill, since ₹ 75 lakh is more than ₹ 40 lakh', 'Compared a gross figure with a net one.', 'The ₹ 60 lakh must come off the ₹ 75 lakh first.'),
      err('Do both, since together they would bring ₹ 55 lakh to the firm', 'Used the same people twice.', 'The designers can do only one of the two.'),
    ],
    why: 'The relaunch gains 75 − 60 = ₹ 15 lakh, the earlier start ₹ 40 lakh. The scarce designers belong where they gain more.',
  },
  {
    stem: 'A water purifier has no copy on the market, and a patent holds for four years. Hospitals would pay ₹ 18,000, households ₹ 9,000. Variable cost is ₹ 5,000. The plant can make only a small number in the first two years. Which price plan suits this start?',
    correct: 'Begin at ₹ 18,000 with hospitals and come down when the plant has grown',
    wrong: [
      err('Begin at ₹ 9,000 for everyone, so that rivals are kept out of the market', 'Feared rivals that cannot come yet.', 'The patent keeps them out, and the plant could not serve everyone.', true),
      err('Begin at ₹ 5,000 to win share, and raise the price when buyers are used to it', 'Gave away the scarce units.', 'With few units to sell, share is not the goal. And buyers resent such a rise.'),
      err('Begin at ₹ 13,500, half-way between, so that both groups are treated alike', 'Split the difference.', 'Households would not buy, and hospitals would pay less than they are willing to.'),
    ],
    why: 'Few units, eager buyers and a patent call for skimming. When the plant grows and the patent nears its end, a lower price opens the larger market.',
  },
  {
    stem: 'An app for learning tables is easy to copy. Each new user costs almost nothing, and users stay with the app that their friends use. Three other firms work on the same idea. Which plan for the price fits?',
    correct: 'A very low price at the start, to win many users before others come',
    wrong: [
      err('A high price at the start, to earn back the development at once', 'Skimmed a market that is open to all.', 'Others would come in below that price and take the users.', true),
      err('A high price in all years, since the app has no variable cost', 'Drew the wrong lesson from the cost.', 'Without variable cost, each further user is a gain, even at a low price.'),
      err('A low price at the end, when most users have made their choice', 'Came too late.', 'Users who have settled elsewhere are hard to win back.'),
    ],
    why: 'Easy copying, low cost for a further user and users who follow their friends all speak for filling the market quickly. This is called penetration pricing.',
  },
  {
    stem: 'Makers of a wired headset have fallen from nine to two. Sales shrink by 15% a year, but airlines still pay a good price. Tapti Sounds has paid for its tools long ago. What fits best?',
    correct: 'Stay, stop advertising, serve the airlines and plan the last batch',
    wrong: [
      err('Leave at once, since no firm can earn money in a shrinking market', 'Took decline for loss.', 'With few rivals, paid tools and loyal buyers, the last years can bring good cash.', true),
      err('Build a new plant, since seven rivals have left their buyers behind', 'Invested in a market that ends.', 'With 15% fewer sales each year, a new plant would not be paid back.'),
      err('Cut the price deeply, since low prices bring sales back to growth', 'Used a tool of the growth phase.', 'Airlines pay a good price already, and other buyers have moved on.'),
    ],
    why: 'In a decline a firm can harvest: take the cash, spend little, and end in good order with spares for old buyers.',
  },
  {
    stem: 'A maker of car seats for children can use a stronger buckle for ₹ 40 more on each of 50,000 seats. It would avoid a recall that has a chance of 5% and would cost ₹ 6 crore, and injuries that no figure can express. What do you advise?',
    correct: 'Take the stronger buckle, on the figures and even more for the children',
    wrong: [
      err('Refuse it, since the chance of a recall is only one in twenty', 'Looked at the chance alone.', '5% of ₹ 6 crore is ₹ 30 lakh, more than the ₹ 20 lakh for the buckles.', true),
      err('Refuse it, since the ₹ 20 lakh comes now and a recall only later', 'Set today against tomorrow.', 'Later costs belong to the life as well, and an injury cannot be undone.'),
      err('Take it only if buyers will pay ₹ 40 more for each seat', 'Made safety depend on the price.', 'The buckle pays for itself through the recall that is avoided.'),
    ],
    why: 'The buckles cost ₹ 20 lakh, and the expected cost of a recall is ₹ 30 lakh. Harm to users weighs more than either.',
  },
  {
    stem: 'A smart lamp will be launched in Diwali week with a known fault in its timer, or six weeks later without it. In Diwali week it would sell 20,000 more units with a contribution of ₹ 300 each. Changing the timer of the lamps sold by then would cost ₹ 250 each for 25,000 lamps. The firm is new and lives on good reviews. What do you advise?',
    correct: 'Wait: the festival brings slightly less than the fault costs, before any harm to its name',
    wrong: [
      err('Launch now: the festival brings ₹ 60 lakh, and faults can be put right', 'Left out the cost of putting them right.', 'It would cost ₹ 62.5 lakh.', true),
      err('Launch now: being first is always worth more than being free of faults', 'Made a rule of early entry.', 'Early entry pays only if the product keeps its promise.'),
      err('Wait: a product should never be launched in the week of a festival', 'Made another rule.', 'The festival is a fine date for a lamp that works.'),
    ],
    why: '20,000 × ₹ 300 = ₹ 60 lakh against 25,000 × ₹ 250 = ₹ 62.5 lakh. Bad reviews would come on top.',
  },
  {
    stem: 'Two shoe lines need the same factory. Line A will live for one season and bring ₹ 90 lakh. Line B will bring ₹ 35 lakh a season for four seasons. After line A, the factory would have nothing to make for the other three seasons. Which one do you advise, if money has no time value here?',
    correct: 'Line B, which brings ₹ 140 lakh over its life',
    wrong: [
      err('Line A, which brings more than twice as much in a season', 'Compared one season.', 'The factory would stand still for three seasons after it.', true),
      err('Line A, which gives its money back three seasons sooner', 'Gave time a value that the case excludes.', 'The case says that money has no time value here.'),
      err('Line B, which cannot go out of fashion within four seasons', 'Gave a reason that is not in the case.', 'It might. The figures of the case are the reason, and the risk should be named.'),
    ],
    why: '4 × ₹ 35 lakh = ₹ 140 lakh against ₹ 90 lakh. When lives differ, compare over the same time.',
  },
  {
    stem: 'The maker of a mature chocolate drink can (1) cut the price by 10%, which its two large rivals would follow within days, (2) offer it cold in small packs for schools, where nobody sells such a drink yet, or (3) do nothing. Which step can lengthen the maturity best?',
    correct: 'Step 2, which finds new buyers and a new use',
    wrong: [
      err('Step 1, which lets the firm sell more than its two rivals', 'Forgot that the rivals follow.', 'If all three cut their prices, sales hardly move and each earns less.', true),
      err('Step 3, which saves the cost of any change to a good product', 'Waited for the decline.', 'Without new buyers the drink will grow old with its present ones.'),
      err('Steps 1 and 2 together, which work twice as well as one of them', 'Added a harmful step to a good one.', 'The price cut would take away the margin that is to pay for the new packs.'),
    ],
    why: 'Maturity is lengthened by new users, new uses or a better product. A price war only divides the same market anew.',
  },
  {
    stem: 'A firm sold 30,000 stair lifts with a promise of spare parts for ten years. Four years after the last sale, making the parts costs ₹ 12 lakh a year. The new director wants to end it, “since the product is dead”. What do you say?',
    correct: 'Keep the promise, and look for a cheaper way, such as one last large batch',
    wrong: [
      err('End it, since a product without sales must not cause any more cost', 'Ended the life with the last sale.', 'The promise was part of what buyers paid for.', true),
      err('Keep it as it is, since each year of spare parts brings in new sales', 'Expected sales that are not in the case.', 'The lift is no longer sold. The reason is the promise.'),
      err('End it, and pay back the full price to each of the 30,000 buyers', 'Chose the dearest way out.', 'That would cost many times the ₹ 72 lakh of the six years that are left.'),
    ],
    why: 'Service after the last sale is a part of the life cost. It should have been planned at the start, and it can still be made cheaper.',
  },
  {
    stem: 'Plan X for a new camera lens gives a life profit of ₹ 80 lakh, but by the end of year 2 it has swallowed ₹ 3 crore. Plan Y gives ₹ 65 lakh and never needs more than ₹ 1 crore. The firm can raise ₹ 1.5 crore at most. What do you advise?',
    correct: 'Plan Y, since the firm could not pay its way through plan X',
    wrong: [
      err('Plan X, since it earns ₹ 15 lakh more over the whole life', 'Looked at the profit only.', 'The firm would run out of money before the lens earns any.', true),
      err('Plan X, since a firm can always borrow for a good product', 'Denied the limit in the case.', '₹ 1.5 crore is all that it can raise.'),
      err('Neither, since both plans show a loss in their first years', 'Expected profit from the first day.', 'Losses at the start are normal. They must only be bearable.'),
    ],
    why: 'A life cycle budget shows not only the profit but also the deepest point of the cash curve. A plan that cannot be financed is no plan.',
  },
  {
    stem: 'Two motors do the same work. The maker of pumps can buy motor M for ₹ 1,400 or motor N for ₹ 1,700. With N, users of the pump save ₹ 500 of power a year for six years. Rival pumps have the cheaper motor. What do you advise?',
    correct: 'Take N, and sell the pump by what it costs over its use',
    wrong: [
      err('Take M, since users see the price in the shop and not the power bill', 'Gave up before trying to explain.', 'A saving of ₹ 3,000 for ₹ 300 is easy to show to a buyer.', true),
      err('Take M, since the saving of power goes to the user and not to the firm', 'Stopped at the factory gate.', 'A part of the saving can come back through price and sales.'),
      err('Take N, and keep silent about it, since rivals could copy the idea', 'Hid the best reason to buy.', 'If nobody knows of the saving, nobody pays for it.'),
    ],
    why: 'For ₹ 300 more, the user saves 6 × ₹ 500 = ₹ 3,000. Life cost seen from the side of the user is a selling point.',
  },
];

const match = matchTemplate({
  id: 'K17.match-life-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Committed cost', 'Settled by a decision, to be paid later'],
    ['Incurred cost', 'Already caused by work that has been done'],
    ['Life cycle budget', 'Sales and costs of a product for all its years'],
    ['Price skimming', 'Starting high and coming down later'],
    ['Penetration pricing', 'Starting low to win many buyers early'],
    ['Cannibalisation', 'New sales that take the place of the firm’s own other sales'],
    ['Harvesting', 'Taking the cash of an old product and spending little on it'],
    ['Time to market', 'Months from the idea to the first sale'],
    ['Maturity', 'High sales that hardly grow any more'],
    ['Relaunch', 'New life for an old product by changes and a campaign'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

export const wordTemplates: Template[] = [
  phase,
  match,
  factTemplate({ id: 'K17.true-of-the-phases', conceptId: 'c1', difficulty: 'easy', about: 'the life of a product', ask: 'either', facts: PHASE_FACTS, hints: ['Think of sales, price, cost and rivals in each phase.'] }),
  tfTemplate({ id: 'K17.tf-cost-fixed-early', conceptId: 'c2', difficulty: 'medium', facts: EARLY, hints: ['When is a cost decided, and when is it paid?'] }),
  statementsTemplate({ id: 'K17.three-statements-on-price-and-time', conceptId: 'c4', difficulty: 'medium', about: 'price, time and design over the life of a product', facts: PRICE, hints: ['Judge each statement on its own, over the whole life.'] }),
  sceneTemplate({ id: 'K17.what-the-life-view-would-show', conceptId: 'c2', difficulty: 'medium', scenes: MISTAKES, hints: ['Which years, costs or people did the firm leave out of sight?'] }),
  sceneTemplate({ id: 'K17.advice-over-the-life', conceptId: 'c6', difficulty: 'complex', scenes: ADVICE, hints: ['Work out what each choice brings over all its years. Then ask what the figures leave out.'] }),
].map((t) => twoMarks(t as Template));
