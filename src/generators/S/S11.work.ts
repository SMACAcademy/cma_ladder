/** S11 templates, first half: functional strategies and their fit (c1), production (c2, c3), supply chain (c4). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, figureTemplate, rupees, val } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1: from strategy to function

export const BASE: Fact[] = [
  fact('A functional strategy says how a department helps the business to compete.', 'A functional strategy says in which industries the owners put their money.', 'The choice of industries belongs to corporate strategy.'),
  fact('The strategies of the departments have to fit one another.', 'Each department chooses its strategy without regard to the others.', 'Selling made-to-measure goods is no use if the works can make only one model.'),
  fact('A well-formulated strategy can still fail when it is carried out.', 'A well-formulated strategy succeeds by itself.', 'Money, people and structure must first be moved to where the plan needs them.'),
  fact('Formulating a strategy places the forces before the action starts.', 'Formulating a strategy leads the forces while the action goes on.', 'Leading during the action is the work of implementation.'),
  fact('Formulating a strategy asks above all whether the aim is the right one.', 'Formulating a strategy asks above all how to save time in daily work.', 'Effectiveness comes first in the choice of a strategy. Efficiency is the main concern when it is carried out.'),
  fact('Implementing a strategy asks above all how to reach the aim with little waste.', 'Implementing a strategy asks above all which aim should be chosen.', 'The aim has been settled by then. What counts now is efficiency.'),
  fact('Formulating a strategy calls for intuition and analysis.', 'Formulating a strategy calls for little more than a gift for leading crowds.', 'The choice is mainly a work of thought. Motivating and leading come to the fore later.'),
  fact('Implementing a strategy has to be coordinated among many people.', 'Implementing a strategy is a matter for a few planners.', 'A few people can make the plan, but nearly every department has a hand in carrying it out.'),
  fact('Good resources bring an advantage only if a firm uses them well together.', 'Good resources bring an advantage as soon as a firm owns them.', 'A rival with the same machines can do better by the way it links people, plant and processes.'),
  fact('Choices made in departments can lower the cost of the whole firm.', 'The cost of a firm is settled by its top managers and not in its departments.', 'Fast stock turnover, loyal customers and skilled staff each bring down the cost of a unit.'),
  fact('Carrying out a new strategy may call for a new structure and new rewards.', 'Carrying out a new strategy leaves structure and rewards as they were.', 'Old rewards pull people back to the old ways.'),
  fact('Sound implementation cannot rescue a strategy with the wrong aim.', 'Sound implementation makes up for a strategy with the wrong aim.', 'Moving quickly in the wrong direction does not help. Both halves have to be good.'),
  fact('Managers of departments should know the business strategy well.', 'Managers of departments need to know only the targets of their own staff.', 'They can support a strategy only if they know what it asks of their work.'),
];
const base = factTemplate({ id: 'S11.true-of-functional-strategy', conceptId: 'c1', difficulty: 'easy', about: 'functional strategies and how strategies are carried out', facts: BASE, hints: ['Formulating is choosing. Implementing is doing, together with many people.'] });

type Fn = 'prod' | 'supply' | 'mark' | 'hr';
const functions = classifyTemplate<Fn>({
  id: 'S11.which-functional-strategy',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    prod: { label: 'Production strategy', means: 'Production strategy settles how and where goods are made: capacity, location, layout, design of work and technology.' },
    supply: { label: 'Supply chain strategy', means: 'Supply chain strategy settles how materials and goods flow from suppliers through the works to the user.' },
    mark: { label: 'Marketing strategy', means: 'Marketing strategy settles which buyers to serve and with which price, promotion and distribution.' },
    hr: { label: 'Human resource strategy', means: 'Human resource strategy settles how to find, train, organise and reward people.' },
  },
  ask: 'To which functional strategy does this decision belong first of all?',
  hints: ['Is it about making, about the flow of goods, about buyers or about staff?'],
  items: [
    item('A maker of tiles decides to build two small kilns near its markets instead of one large kiln.', 'prod', 'supply', 'Size and place of plant are questions of capacity and location.'),
    item('A garment firm replaces hand cutting by a computer-guided cutter.', 'prod', 'hr', 'The degree of automation is a choice about how goods are made.'),
    item('A bakery decides to mill its own flour from next year.', 'prod', 'supply', 'How many stages of making a firm keeps in its own hands is a matter of vertical integration.'),
    item('A furniture works groups its machines so that each group makes one family of parts.', 'prod', 'supply', 'The layout of machines is part of the production system.'),
    item('A retailer wants shelves refilled daily from one regional store instead of fortnightly.', 'supply', 'mark', 'It speeds up the flow of goods and cuts the stock in the shops.'),
    item('A maker of fans asks its motor supplier to deliver every morning just what the day needs.', 'supply', 'prod', 'It concerns the timing of deliveries and the stock of parts.'),
    item('A chemical firm signs a second supplier for a salt that it used to buy from one source only.', 'supply', 'prod', 'It protects the flow of an important input.'),
    item('A tyre firm lets one carrier bring rubber in and take tyres out on the same lorries.', 'supply', 'mark', 'Transport into and out of the works is part of materials management.'),
    item('A soap maker chooses to sell to hospitals and to leave households to others.', 'mark', 'prod', 'The choice of a market segment comes first in marketing.'),
    item('A phone company sets a low entry price to win many users quickly.', 'mark', 'supply', 'Pricing is a tool of marketing.'),
    item('An insurer asks every customer who has left for the reason, so that others stay.', 'mark', 'hr', 'Keeping customers is a task of marketing.'),
    item('A tea brand moves half of its advertising from hoardings to cooking shows.', 'mark', 'supply', 'Promotion belongs to marketing.'),
    item('A bank decides to hire for a friendly nature and to teach banking afterwards.', 'hr', 'mark', 'It is a rule for choosing staff.'),
    item('A works lets teams of ten plan their own shifts and share a bonus.', 'hr', 'prod', 'The way people are organised and rewarded is the core of the decision.'),
    item('A software firm builds a pool of twenty people who could become team heads.', 'hr', 'mark', 'It prepares people for leading posts.'),
    item('A hospital group lets nurses be assessed by doctors, patients and colleagues.', 'hr', 'mark', 'It is about judging the work of staff from several sides.'),
  ],
});

const pairs = matchTemplate({
  id: 'S11.match-function-words',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Vertical integration', 'Taking earlier or later stages of making into one’s own hands'],
    ['Capacity', 'The most that a plant can turn out in a period'],
    ['Continuous improvement', 'Many small betterments, found by those who do the work'],
    ['Modular manufacturing', 'Ready subassemblies are quickly joined into the product'],
    ['Just-in-time', 'Parts arrive when they are needed and not before'],
    ['Buffer stock', 'A reserve against late deliveries or a sudden demand'],
    ['Defection rate', 'Share of customers who go over to rivals in a year'],
    ['Segment', 'Group of buyers with like needs'],
    ['Self-managing team', 'A small group that plans and shares out its own work'],
    ['Empowerment', 'Giving lower levels the power to decide'],
    ['360° appraisal', 'Judging work from several sides, not only by the superior'],
    ['Succession planning', 'Seeing to it that future leaders are at hand'],
  ],
  hints: ['Begin with the term you know best and strike out its meaning.'],
});

type Half = 'form' | 'impl';
const halves = pickTemplate<Half>({
  id: 'S11.pick-formulating-or-implementing',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    form: { label: 'Formulation', means: 'Formulation chooses the way.', chosen: 'Took a step of choosing for a step of doing.' },
    impl: { label: 'Implementation', means: 'Implementation carries the choice out.', chosen: 'Took a step of doing for a step of choosing.' },
  },
  asks: { form: 'Which of these steps at a dairy belongs to **formulating** its strategy?', impl: 'Which of these steps at a dairy belongs to **implementing** its strategy?' },
  hints: ['Is a way still being chosen, or is a chosen way being carried out?'],
  items: [
    item('The board weighs up whether to enter ice cream or cheese', 'form', 'impl', 'The way ahead is still open.'),
    item('Planners study which rivals could follow into cheese', 'form', 'impl', 'It is analysis before the choice.'),
    item('Three directors decide to serve hotels and not homes', 'form', 'impl', 'It settles which buyers the dairy will serve.'),
    item('The board chooses taste, not price, as its weapon', 'form', 'impl', 'It settles how to compete.'),
    item('Planners estimate how the market for curd will grow', 'form', 'impl', 'It prepares a choice.'),
    item('The board fixes the aim of leading in paneer by 2030', 'form', 'impl', 'It sets the direction.'),
    item('Planners list the strengths and weaknesses of the dairy', 'form', 'impl', 'It is part of the analysis that comes before a choice.'),
    item('Foremen train 60 workers on the new cheese line', 'impl', 'form', 'The choice is made, and people learn what it asks of them.'),
    item('The bonus of drivers is tied to the chosen quick delivery', 'impl', 'form', 'Rewards are made to fit a strategy that is already chosen.'),
    item('The new cheese division gets its head and its budget', 'impl', 'form', 'Structure and money follow the choice.'),
    item('Buyers sign farms for the milk that cheese will need', 'impl', 'form', 'Resources are moved to where the plan needs them.'),
    item('Heads of department meet weekly to clear up delays', 'impl', 'form', 'Many people are coordinated during the action.'),
    item('The sales team visits the 90 hotels on the agreed list', 'impl', 'form', 'It carries out the choice of buyers.'),
    item('Engineers install the cooling room that was approved', 'impl', 'form', 'The plan becomes a thing.'),
  ],
});

export const FIT: Scene[] = [
  scene('Rohtak Tools wants to win by the **lowest cost** in simple hammers. Which step of its production fits this strategy best?',
    'One model in large lots on a dedicated line', 'Large lots of one model spread the fixed cost and keep changeovers rare.',
    ['Small lots of forty models made to order', 'Chose variety.', 'Each changeover costs time and money, which a cost leader cannot afford.'],
    ['Hand finishing of each piece by a master', 'Chose craft.', 'It makes the hammer finer and dearer.'],
    ['Idle spare lines kept for rare wishes', 'Chose readiness for everything.', 'Idle plant raises the cost of each hammer.']),
  scene('Pallavi Sarees promises “a pattern of your own within five days”. Which production system fits this promise?',
    'Flexible looms that change patterns quickly', 'Many patterns in short time call for quick changeovers.',
    ['A dedicated line for one long-running pattern', 'Chose the cheapest way of making.', 'Such a line cannot turn out a pattern for each buyer.'],
    ['Yearly production in advance, sold from stock', 'Chose making for stock.', 'Nobody can stock a pattern that a buyer has yet to invent.'],
    ['Larger lots, so that each saree costs less', 'Looked only at cost.', 'A lot of one is what the promise asks for.']),
  scene('Kosi Kitchens competes by **quick repair**: a cooker must work again within a day. Which step in its supply chain supports this best?',
    'Stocks of common parts in each town', 'Speed is worth more here than the cost of a small stock.',
    ['No stock at all, and parts ordered from abroad', 'Applied “no stock” everywhere.', 'The part would come weeks after the promised day.'],
    ['One yearly delivery to the cheapest warehouse', 'Looked at the cost of transport.', 'The part may lie 900 km from the cooker.'],
    ['The cheapest supplier, whatever the delay', 'Looked at the price of the part.', 'The promise is about time and not about price.']),
  scene('Anant Hotels wants guests to feel known by name. Which staff strategy supports this best?',
    'Hire warm people, train them, and keep them', 'Only staff who stay can come to know the guests.',
    ['Hire by the day and change staff each month', 'Looked at the wage bill.', 'Staff who change each month know nobody.'],
    ['Pay for the number of rooms cleaned per hour', 'Rewarded speed.', 'It draws attention away from the guests.'],
    ['Let machines greet guests at every door', 'Chose automation.', 'It is quick, but no guest feels known by a machine.']),
  scene('Medha Pumps sells the most reliable pumps at a high price. Sales now wants to win the cheap market with a 40% discount. What is the main objection?',
    'It works against the chosen way to compete', 'A discount of that size tells buyers that the pump is nothing special and eats up the money for quality.',
    ['Marketing must never touch prices at all', 'Made a rule out of nothing.', 'Pricing is a normal tool of marketing. It has to fit the strategy.'],
    ['A discount is a matter for production only', 'Mixed up the functions.', 'Prices belong to marketing.'],
    ['A discount raises the cost of each pump made', 'Mixed up price and cost.', 'The cost stays. What falls is the income from each pump.']),
  scene('Tarang Boats wants to grow by new designs each season. Its development staff are paid by the number of drawings finished per day. What will most likely happen?',
    'Many quick drawings and few new ideas', 'People do what they are paid for. Here speed is paid for, not novelty.',
    ['More bold designs, as pay is linked to output', 'Took any link to pay for a good one.', 'What is rewarded is the count of drawings.'],
    ['Nothing, as pay has no bearing on strategy', 'Cut rewards off from strategy.', 'Rewards steer what people do each day.'],
    ['Lower sales costs, as drawings are cheap', 'Looked at another function.', 'The scene is about ideas and not about selling.']),
  scene('Himgiri Tea has chosen to sell rare teas to a few connoisseurs. Which marketing step fits?',
    'Tastings in small rooms and sale by letter', 'A few buyers with a fine taste are reached in person.',
    ['The lowest price in every village shop', 'Aimed at the mass market.', 'Connoisseurs are few, and price is not what draws them.'],
    ['Loud advertising at all bus stations', 'Chose reach over fit.', 'Nearly everyone who sees it is outside the segment.'],
    ['One blend for all, to please every taste', 'Overlooked the segment.', 'Those who seek rare teas do not want one blend for all.']),
  scene('Production at Vayu Fans praises itself for its record output. The store is full of fans that nobody ordered. Which weakness does this show?',
    'The departments do not follow one strategy', 'Production pursues volume while the market wants something else.',
    ['The fans cost too little to be made well', 'Guessed at quality.', 'Nothing is said about cost or quality.'],
    ['The works has too few machines for the task', 'Saw a lack of capacity.', 'It makes more than can be sold.'],
    ['The store is too small and must be extended', 'Treated the sign, not the cause.', 'A larger store would hold more unsold fans.']),
  scene('Sagar Salt has a sound new strategy on paper. Six months later nothing has changed: no money was set aside, no one was made responsible. What was missing?',
    'The implementation of the strategy', 'Resources and responsible people turn a paper into action.',
    ['The formulation of the strategy', 'Blamed the plan.', 'The plan is sound. It was never carried out.'],
    ['A second and longer strategy paper', 'Answered with more paper.', 'The trouble is not the text.'],
    ['An analysis of the rivals of the firm', 'Went back to the first step.', 'It would come before the choice, which has been made.']),
  scene('Kaveri Kids makes toys. It copies the works of its rival machine by machine and still makes them more slowly. What explains this best?',
    'It lacks the rival’s way of using the machines', 'An advantage lies in how people, plant and processes work together, and that cannot be bought with the machines.',
    ['The rival has cheaper machines of the same kind', 'Looked at the price of the machines.', 'The price does not make a machine run faster.'],
    ['Two firms can never use the same machines', 'Claimed an impossibility.', 'They can. The question is how well.'],
    ['Its strategy names too few machines', 'Asked for more things.', 'It has all the machines of the rival.']),
  scene('Two directors argue. P: “The strategy is chosen, so our work is done.” Q: “Now it begins.” In which respect is Q right?',
    'Most people are needed only from now on', 'A few people choose a strategy. Carrying it out needs nearly all departments, leadership and time.',
    ['The choice must now be made a second time', 'Took a new start for a new choice.', 'The choice stands. It has to be carried out.'],
    ['The analysis of the market starts from now', 'Mixed up the order.', 'Analysis comes before the choice.'],
    ['The directors must now do all the work alone', 'Left out the departments.', 'It is just the other way round.']),
  scene('Neel Paints wants to be the greenest maker in its trade. Which step in production shows this most clearly?',
    'A closed circuit that uses its water again', 'The step changes the way paint is made and spares a scarce resource.',
    ['A green colour for the gate of its works', 'Took the look for the thing.', 'It changes nothing in production.'],
    ['A second shift, so that the plant never rests', 'Chose use of capacity.', 'It lowers fixed cost per litre but does not make production greener.'],
    ['A larger advertising budget for spring', 'Chose another function.', 'It belongs to marketing and changes nothing in the works.']),
];
const fit = sceneTemplate({ id: 'S11.step-that-fits-the-strategy', conceptId: 'c1', difficulty: 'complex', scenes: FIT, hints: ['First name what the firm wants to win by. Then ask which step serves just that.'] });

// ---------------------------------------------------------------- c2 and c3: production

export const PRODUCTION: Fact[] = [
  fact('Choices of capacity and location bind a firm for many years.', 'Choices of capacity and location can be taken back at any time without cost.', 'Plant and buildings cannot be moved from one day to the next.'),
  fact('As a product becomes standard, efficiency gains weight over flexibility.', 'As a product becomes standard, flexibility gains weight over efficiency.', 'Buyers then see little difference between makers and look at the price.'),
  fact('A new product with small and uncertain sales is best made on flexible equipment.', 'A new product with small and uncertain sales is best made on a dedicated line.', 'A dedicated line pays only when large and steady quantities run over it.'),
  fact('Under traditional mass production, thinking about better methods is left to managers.', 'Under traditional mass production, teams of workers redesign the methods.', 'Workers are expected to carry out narrow tasks. The way of working is set from above.'),
  fact('Continuous improvement relies on what workers know about their own work.', 'Continuous improvement relies on outside experts alone.', 'Those who stand at the machine see first where time and material are lost. The approach is linked with the name of W. Edwards Deming.'),
  fact('Under continuous improvement, a manager acts more like a coach.', 'Under continuous improvement, a manager acts more like a strict overseer.', 'Teams look for better ways themselves and need support rather than orders.'),
  fact('Teams for improvement bring together people from several departments.', 'Teams for improvement are kept within one department, so that nobody interferes.', 'Many faults arise where the work passes from one department to the next.'),
  fact('In modular manufacturing, ready subassemblies come to the line and are quickly joined.', 'In modular manufacturing, each worker builds the whole product from single parts.', 'The slow part of the work has been done before, often by a supplier.'),
  fact('Service firms, too, have to decide how far they adapt their service to each buyer.', 'The choice between standard and tailored work arises only in factories.', 'A tour operator can sell one fixed trip to all or a trip made for each guest.'),
  fact('Scarce water or energy can make a firm change its way of production.', 'Scarce water or energy matters to the state but not to a firm’s production strategy.', 'Costly inputs and rules on clean production change which process is the best.'),
  fact('Vertical integration means doing more stages of making oneself.', 'Vertical integration means making more kinds of goods at the same stage.', 'More kinds of goods widen the range. Integration moves backwards to inputs or forwards to buyers.'),
  fact('Continuous improvement aims at low cost and high quality together.', 'Continuous improvement accepts poor quality in order to lower the cost.', 'Fewer faults save material and rework, so both aims can go together.'),
  fact('Narrow and repeated tasks under close watch tend to hurt quality.', 'Narrow and repeated tasks under close watch are the surest way to quality.', 'People who only carry out one movement neither see nor feel responsible for the whole.'),
];
const production = factTemplate({ id: 'S11.true-of-production-strategy', conceptId: 'c2', difficulty: 'medium', about: 'production strategy', facts: PRODUCTION, hints: ['Think of volume and variety, and of who finds better methods.'] });
const productionStatements = statementsTemplate({ id: 'S11.statements-on-production', conceptId: 'c3', difficulty: 'complex', about: 'production strategy', facts: PRODUCTION, hints: ['Take each statement by itself, and picture a real works.'] });

type Sys = 'mass' | 'kaizen' | 'module' | 'custom';
const systems = classifyTemplate<Sys>({
  id: 'S11.which-production-approach',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    mass: { label: 'Traditional mass production', means: 'In traditional mass production, large lots of a standard product run over dedicated lines, with narrow tasks and close supervision.' },
    kaizen: { label: 'Continuous improvement', means: 'Under continuous improvement, teams of those who do the work keep looking for better methods.' },
    module: { label: 'Modular manufacturing', means: 'In modular manufacturing, ready subassemblies are delivered to the line and quickly put together.' },
    custom: { label: 'Customisation', means: 'Customisation fits the product or service to the wishes of a single buyer or a small group.' },
  },
  ask: 'Which approach to production does this scene show most clearly?',
  hints: ['What is special here: the large lot, the search for betterment, the ready blocks, or the single buyer?'],
  items: [
    item('For eleven years a works has made the same white plate, two million a month. Each worker does one movement, and foremen watch the pace.', 'mass', 'kaizen', 'One standard product, narrow tasks and close watch are the marks of it.'),
    item('A line fills the same bottle day and night. Ideas from workers are not asked for; engineers set the method.', 'mass', 'kaizen', 'Standard goods in great number, with thinking kept apart from doing.'),
    item('A maker of nails runs one size for a whole month so that the machines need not be reset.', 'mass', 'module', 'It lives on long runs of a standard product.'),
    item('A biscuit works sells one kind of biscuit at the lowest price. Its line can do nothing else.', 'mass', 'custom', 'A dedicated line for a standard product.'),
    item('Every Friday, packers, buyers and fitters meet and pick one small loss to remove by the next week.', 'kaizen', 'module', 'Betterment goes on in small steps and across departments.'),
    item('A worker may stop the line when a fault shows. The team then seeks the cause, and the head asks: “How can I help?”', 'kaizen', 'mass', 'Workers solve problems, and the manager acts as a coach.'),
    item('In a year the staff of a laundry made 340 small proposals. 290 were put into practice, and faults fell by half.', 'kaizen', 'custom', 'Many small steps come from those who do the work.'),
    item('A pump maker never talks of a great leap. Each month the time for a changeover falls by a minute or two, thanks to the fitters.', 'kaizen', 'mass', 'Small and steady progress is the core of it.'),
    item('Seats, dashboards and doors come to the car works complete. The line joins them within hours.', 'module', 'mass', 'The product is put together from ready blocks.'),
    item('A builder of houses receives finished bathrooms on lorries and lifts them into place.', 'module', 'custom', 'Ready units are joined on the spot.'),
    item('Suppliers bring tested power units for a printer in the order in which the line needs them; the worker clicks them in.', 'module', 'kaizen', 'Subassemblies made elsewhere are quickly put together.'),
    item('A maker of lifts buys the cabin, the drive and the control as complete units and only fits them together.', 'module', 'mass', 'The works joins large, ready parts.'),
    item('A travel firm asks each guest for hobbies and health and then plans a trip that exists only once.', 'custom', 'module', 'The service is shaped by the wishes of one guest.'),
    item('A shoemaker measures both feet of each buyer by camera and makes a pair just for them.', 'custom', 'kaizen', 'Each pair is made for one person.'),
    item('A caterer to schools for sick children cooks by the diet sheet of each child.', 'custom', 'mass', 'The meal follows the needs of a single child.'),
    item('A bicycle maker measures the arms and legs of each buyer and then builds a frame for this one person.', 'custom', 'module', 'The wish of the buyer comes first, and nothing is made without it.'),
  ],
});

// ---------------------------------------------------------------- c4: supply chain

export const JIT: Scene[] = [
  scene('Vindhya Radios works without a stock of chips. A strike at its only supplier stops the line for nine days. Which change keeps most of the benefit of just-in-time and lowers this risk?',
    'Buy the chip from two suppliers', 'If one fails, the other delivers, and hardly any stock is needed.',
    ['Buy a year’s need of all parts at once', 'Gave up the whole idea.', 'It removes the risk but brings back all the cost of stock.'],
    ['Ask the one supplier for a lower price', 'Looked at price.', 'A lower price does not end a strike.'],
    ['Measure stock turnover twice a month', 'Took a measure for a remedy.', 'Counting does not bring chips.']),
  scene('After moving to just-in-time, a maker of heaters halves its stock. Which effect on its capital is to be expected?',
    'Less capital tied up, so a higher turnover of capital', 'Smaller stocks need less money and less storage space for the same sales.',
    ['More capital tied up, as lorries come more often', 'Took deliveries for stock.', 'More deliveries bring smaller lots, so less lies in store.'],
    ['No effect, as stock is not a part of capital', 'Forgot what stock is paid with.', 'Money that lies in the store cannot be used elsewhere.'],
    ['Less profit, as every stock earns interest', 'Turned a cost into an income.', 'Stock earns nothing. Holding it costs money.']),
  scene('A toy maker sells 70% of its goods in six weeks before a festival, and nobody can foresee which toy will be the hit. What does strict just-in-time put at risk?',
    'Meeting a sudden rise in demand', 'Without a buffer, the works cannot answer a leap in orders within days.',
    ['Paying the rent of a large store', 'Named a cost that falls.', 'With little stock, less room is needed.'],
    ['Losing toys that go out of fashion', 'Named a risk that falls.', 'Small stocks mean that few toys are left over.'],
    ['Seeing faults in a lot too late', 'Named a risk that falls.', 'Small lots are used at once, so faults come to light early.']),
  scene('Shop A receives goods twice a week, shop B once a fortnight. Both sell the same amount and are never out of stock. What follows?',
    'A needs less stock and less working capital', 'The shorter the time between deliveries, the less has to be held for it.',
    ['B needs less stock, as it orders less often', 'Mixed up number and size of orders.', 'Fewer orders must each be larger, so more lies in store.'],
    ['Both need the same stock, as sales are equal', 'Looked only at sales.', 'Stock depends also on how long it has to last.'],
    ['A sells at higher prices, as lorries cost money', 'Jumped to the price.', 'Nothing is said on prices, and saved stock can outweigh the cost of trips.']),
  scene('A director says: “Supply chain management is the work of our lorry drivers.” Which reply is best?',
    'It covers the flow from supplier to final user', 'Buying, flow through the works and distribution belong together.',
    ['It covers only the buying of raw materials', 'Took the first part for the whole.', 'Goods must also flow through the works and out to users.'],
    ['It covers only the store and its records', 'Took one point for the whole flow.', 'The store is one stop on the way.'],
    ['It covers prices and advertising of goods', 'Mixed it up with marketing.', 'Prices and advertising are tools of marketing.']),
  scene('At Bansal Pipes, materials and transport make up 60% of sales and profit 6%. If prices and other costs stay as they are, which step raises profit more: 5% off materials and transport, or 5% more units sold?',
    '5% off materials and transport', 'It adds 3% of sales to profit. 5% more units add at most 5% of the 40% of sales left after materials, which is 2% of sales.',
    ['5% more units sold', 'Took more sales for more profit.', 'New units bring material costs with them. Of each extra rupee, at most 40 paise are left.'],
    ['Both by the same amount', 'Compared the percentages only.', '5% of 60 is 3, while 5% of 40 is 2.'],
    ['Neither, as profit is only 6%', 'Took a small margin for a fixed one.', 'With a small margin, such savings weigh all the more.']),
  scene('A supplier’s lorry with brakes for a just-in-time line will be late by two days. The line stops after two hours. Which drawback of the system does this show?',
    'There is no buffer against late deliveries', 'What makes the system cheap also makes it open to disturbance.',
    ['The holding cost of brakes is too high', 'Named what the system saves.', 'Hardly any brakes are held.'],
    ['The brakes go out of date in the store', 'Named what the system avoids.', 'There is no store in which they could go out of date.'],
    ['Too much money lies in stocks of brakes', 'Turned the case round.', 'Too few brakes are there, not too many.']),
  scene('A clinic holds bandages for three days and a rare blood product for three months, as its delivery is uncertain and a lack would cost lives. How do you judge this?',
    'Sensible, as the harm of a lack differs', 'Low stocks suit goods that are easy to get. Where a lack is grave and delivery uncertain, a buffer is right.',
    ['Wrong, as all goods must have equal stocks', 'Asked for one rule for all.', 'Goods differ in risk and in delivery time.'],
    ['Wrong, as no stock should last three months', 'Made just-in-time a law.', 'It is a means and has its limits.'],
    ['Sensible, as rare goods are always cheap', 'Gave a wrong reason.', 'The reason is the danger of a lack and not the price.']),
  scene('To win suppliers for daily deliveries, what does a maker of locks most need to offer?',
    'Steady plans and a lasting relation', 'A supplier can deliver daily only if it can foresee the need and trust in the order.',
    ['A new supplier for each day of the week', 'Took change for safety.', 'Nobody adapts to a buyer who changes each day.'],
    ['Orders by surprise, to keep them awake', 'Took pressure for order.', 'Surprise forces suppliers to hold large stocks or to be late.'],
    ['Payment only after a year of good service', 'Moved the cost to others.', 'A supplier in need of cash becomes unreliable.']),
  scene('Fast stock turnover gives a chain of grocers a lower cost than its rivals. Where does the saving come from?',
    'Less storage and less money tied up in goods', 'The same sales are reached with a smaller stock.',
    ['Higher prices for goods that are always fresh', 'Looked at income.', 'The question is about cost.'],
    ['Larger stocks, which are bought more cheaply', 'Turned the cause round.', 'Fast turnover means that stocks are small for the sales.'],
    ['Fewer customers, so fewer staff in the shops', 'Mixed up goods and people.', 'Fast turnover comes with brisk sales.']),
  scene('A paint maker lets each of its three departments (buying, works, dispatch) cut its own cost. Buying orders full shiploads, the works makes huge lots, dispatch waits for full lorries. What is the result for the whole chain?',
    'Large stocks and long waiting between the steps', 'Each step looks cheap by itself, but the goods lie idle between them.',
    ['The lowest possible cost, as each step is cheap', 'Added up the parts.', 'The cost of the stock between the steps shows up in no department.'],
    ['A quicker flow, as everything is in large lots', 'Took size for speed.', 'Large lots wait longer before they move on.'],
    ['No stocks at all, as all goods are on the move', 'Overlooked the waiting.', 'They wait at the harbour, in the works and at the gate.']),
  scene('Which sign shows best that the new supply chain strategy of a pump maker works?',
    'Stock turnover rises and orders still go out on time', 'Low stock is a success only if service does not suffer.',
    ['Stock falls to nil and half the orders go out late', 'Looked at stock alone.', 'The saving is paid for by angry buyers.'],
    ['More lorries leave the yard, half of them empty', 'Counted movement.', 'Empty trips cost money and bring nothing.'],
    ['The number of suppliers is doubled for each part', 'Counted suppliers.', 'A second source can help, but the number alone says nothing about the flow.']),
];
const jit = sceneTemplate({ id: 'S11.supply-chain-scenes', conceptId: 'c4', difficulty: 'medium', scenes: JIT, hints: ['Just-in-time saves the cost of holding stock and gives up the buffer.'] });

const TRADES = ['ceiling fans', 'school bags', 'garden tools', 'cookers', 'table lamps', 'wall clocks', 'steel racks', 'raincoats'] as const;
const stock = figureTemplate({
  id: 'S11.capital-freed-by-faster-turnover',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const now = rng.pick([4, 5, 6, 8]);
    const aim = rng.pick([8, 10, 12, 15].filter((x) => x > now));
    const cost = 120 * rng.int(4, 20) * 1_00_000;
    const rate = rng.pick([10, 15, 20, 25]);
    const goods = rng.pick(TRADES);
    const [a, b] = [cost / now, cost / aim];
    const saved = a - b;
    return {
      text: `A maker of ${goods} wants its stock to turn over as fast as that of its best rival, with sales unchanged. How much will it save on holding stock in a year?`,
      tables: [table(['Item', 'Figure'], [['Cost of goods sold in a year', rupees(cost)], ['Stock turnover now', `${now} times a year`], ['Stock turnover of the best rival', `${aim} times a year`], ['Cost of holding stock', `${rate}% of average stock a year`]])],
      conventions: ['Stock turnover = cost of goods sold ÷ average stock.'],
      hints: ['Find the average stock now and at the faster rate.', 'The holding cost is saved only on the difference.'],
      working: [
        { title: 'Average stock now', text: `${rupees(cost)} ÷ ${now} = ${rupees(a)}` },
        { title: 'Average stock at the faster rate', text: `${rupees(cost)} ÷ ${aim} = ${rupees(b)}` },
        { title: 'Saving', text: `${rate}% of (${rupees(a)} − ${rupees(b)}) = ${rate}% of ${rupees(saved)} = ${rupees((saved * rate) / 100)}` },
      ],
      explanation: `The firm sets ${rupees(saved)} of stock free. Holding it costs ${rate}% a year, so ${rupees((saved * rate) / 100)} is saved each year.`,
      answer: (saved * rate) / 100,
      errors: [
        err((b * rate) / 100, 'Took the holding cost of the stock that remains.', 'The stock that remains still costs money. The saving is on the stock that is given up.', true),
        err((a * rate) / 100, 'Took the holding cost of the present stock as saved.', 'The stock does not fall to nil.'),
        err(saved, 'Gave the stock that is set free.', 'The question asks for the yearly saving on holding cost, which is a percentage of that stock.'),
        err(((cost / (aim - now)) * rate) / 100, 'Divided by the difference of the two turnover rates.', 'Each stock must be worked out by itself: one division by each rate.'),
      ],
    };
  },
  check(q) {
    const c = val(q, 'Cost of goods sold in a year');
    return (c / val(q, 'Stock turnover now') - c / val(q, 'Stock turnover of the best rival')) * (val(q, 'Cost of holding stock') / 100);
  },
});

const baseTf = tfTemplate({ id: 'S11.tf-functions-and-production', conceptId: 'c1', difficulty: 'medium', facts: [...BASE, ...PRODUCTION], hints: ['Does the statement fit a works that you can picture?'] });

export const workTemplates: Template[] = atTwoMarks([base, functions, pairs, halves, fit, production, productionStatements, systems, jit, stock, baseTf]);
