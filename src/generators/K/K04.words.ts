/** K04 word templates: rules of re-engineering (c1), what its gain is worth (c3), flows, push and pull (c4), tools of the chain (c5), stock against lost sales (c6), and the cost of the whole chain (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { placed, scene, sortTemplate, twoMarks, type Sorted } from './K01.shared';

// ---------------------------------------------------------------- c1: what re-engineering asks for

const RULES: Fact[] = [
  fact('A redrawn process is judged by what the customer gets at its end.', 'A redrawn process is judged by how busy each department is.', 'A department can be busy with work that no customer needs.'),
  fact('Re-engineering may cut across the walls between departments.', 'Re-engineering has to stop at the walls between departments.', 'Most of the waiting lies between departments, where nobody is in charge.'),
  fact('Re-engineering begins with the question whether a process is needed at all.', 'Re-engineering begins with the question how each step can be done faster.', 'A faster step that nobody needs is still waste.'),
  fact('In a redrawn process, checks are few and are placed where a mistake would be dear.', 'In a redrawn process, each step gets a check of its own.', 'A check costs work and waiting. It must save more than it costs.'),
  fact('One process can have two or three versions, for plain and for difficult cases.', 'One process must have a single version for all cases.', 'If plain cases wait behind difficult ones, all of them become slow.'),
  fact('Workers in a redrawn process need to be trained for more than one step.', 'Workers in a redrawn process need less training than before.', 'Whoever handles a case from start to end must know all of its steps.'),
  fact('Re-engineering needs a leader from the top of the firm.', 'Re-engineering can be left to one department.', 'It touches several departments. None of them can give orders to the others.'),
  fact('Re-engineering aims at a leap, such as half the time.', 'Re-engineering aims at a gain of a few percent.', 'For a few percent, small steps are enough and carry less risk.'),
  fact('Information in a redrawn process is put in once and used by all.', 'Information in a redrawn process is put in by each department for itself.', 'Each new entry costs time and brings new mistakes.'),
  fact('Computers help re-engineering by making a new way of working possible.', 'Computers are re-engineering, if they replace paper.', 'The old way on a screen is still the old way.'),
];
const rules = factTemplate({ id: 'K04.true-of-the-redrawn-process', conceptId: 'c1', difficulty: 'easy', about: 're-engineering a process', ask: 'either', facts: RULES, hints: ['Think of the customer, the walls between departments, and the leap.'] });

type Rule = 'outcome' | 'user' | 'source' | 'pool' | 'side' | 'doer' | 'once';
const PRINCIPLES: Sorted<Rule>[] = [
  placed('outcome', 'doer', 'Until now, seven desks each did one step of a repair order. Now one person is in charge of a repair from the call to the bill.', 'The work is built around the result and not around single tasks.', 'side'),
  placed('outcome', 'side', 'A bank forms teams for “a house loan paid out”, and no longer departments for letters, checks and files.', 'The team stands for a result that a customer wants.', 'doer'),
  placed('user', 'doer', 'A department that needs pencils now orders them itself from an agreed supplier. The buying office is no longer in between.', 'Those who need the result do the process themselves.', 'source'),
  placed('user', 'source', 'Dealers now take spare parts from a shelf of the maker in their own shop and note this themselves.', 'The user of the parts carries out the process.', 'once', 'pool'),
  placed('source', 'once', 'The goods inward desk compares each delivery with the order on its screen and releases the payment at once. No bill goes to accounts.', 'Information is worked on where it arises.', 'doer', 'user'),
  placed('source', 'once', 'A driver’s device works out the fuel used by the lorry on the road. The office no longer collects slips to do so.', 'The data are worked on where they come from.', 'doer', 'user'),
  placed('pool', 'side', 'Twelve plants still buy for themselves, but under one contract, and each sees the stocks of the others.', 'Scattered resources are treated as if they were in one place.', 'user', 'once'),
  placed('pool', 'side', 'A chain of clinics shows all free beds of its nine houses on one screen, and sends patients to the nearest one.', 'Beds in many places are used as one stock.', 'once', 'user'),
  placed('side', 'pool', 'Design and tool making used to meet at the very end, and half of the tools did not fit. Now they talk each day while both work.', 'Work done at the same time is linked on the way and not only at its end.', 'outcome'),
  placed('side', 'outcome', 'Three teams each build a part of a bus. Their drawings are now matched each week, and not only on the day when the parts are put together.', 'Parallel work is tied together early.', 'pool'),
  placed('doer', 'outcome', 'A clerk may now settle a claim of up to ₹ 20,000 alone. The system warns of odd cases.', 'The decision lies where the work is done, and the control is built into the process.', 'source', 'user'),
  placed('doer', 'outcome', 'Weavers stop the loom themselves if they see a fault. They no longer call the foreman first.', 'Those who do the work also decide.', 'source', 'user'),
  placed('once', 'source', 'The address of a patient is taken at the gate. All wards, the kitchen and the billing desk read it from there.', 'Data are captured a single time, at the source.', 'pool'),
  placed('once', 'source', 'Until now, an order was typed by sales, by the store and by accounts. Now the first entry serves all three.', 'One entry replaces three.', 'pool'),
];
const principles = sortTemplate<Rule>({
  id: 'K04.which-principle-of-redesign',
  conceptId: 'c1',
  difficulty: 'medium',
  items: PRINCIPLES,
  cats: {
    outcome: { label: 'Organise around results, not tasks', means: 'This principle puts one person or team in charge of a result.' },
    user: { label: 'Let the user of the result do the work', means: 'This principle takes out the go-between.' },
    source: { label: 'Work on information where it arises', means: 'This principle joins collecting data and working on them.' },
    pool: { label: 'Treat scattered resources as one', means: 'This principle gives many places the strength of a single large one.' },
    side: { label: 'Link parallel work on the way', means: 'This principle ties work together that is done at the same time.' },
    doer: { label: 'Let those who do the work decide', means: 'This principle puts decision and control into the work itself.' },
    once: { label: 'Capture information once', means: 'This principle asks for one entry at the source.' },
  },
  ask: 'Which principle of re-engineering is followed here?',
  hints: ['What exactly has been joined or left out: tasks, a go-between, an entry, a decision?'],
});

// ---------------------------------------------------------------- c3: what the gain is worth

export const WORTH: Scene[] = [
  scene('A redrawn process frees 6,000 hours of clerks a year, at ₹ 250 an hour. The plan books a saving of ₹ 15 lakh. All clerks are permanent, nobody leaves, and there is no other work for them. What does the plan save in cash?',
    'Nothing, as all wages are still paid', 'Hours are free, but no payment stops. The saving comes only if posts fall vacant, or if the hours are used for work that brings money.',
    ['₹ 15 lakh a year, from the first day', 'Took free hours for cash.', 'All 6,000 hours are still paid.'],
    ['₹ 15 lakh, but only in the first year', 'Turned a yearly figure into a single one.', 'No payment stops, neither once nor each year.'],
    ['Half of ₹ 15 lakh, to be careful', 'Guessed a middle.', 'There is no reason for a half. No wage has been saved.']),
  scene('An insurer lets one person settle a claim. The time falls from 20 days to 3. At the same time, wrongly paid claims rise from ₹ 10 lakh to ₹ 70 lakh a year. The redesign saves ₹ 45 lakh a year in wages. What does the insurer overlook if it praises the ₹ 45 lakh?',
    'The rise in wrong payments eats up the saving', '₹ 70 lakh − ₹ 10 lakh = ₹ 60 lakh more are paid wrongly. This is ₹ 15 lakh above the saving.',
    ['That 3 days are still too long for a claim', 'Looked at the time only.', 'The trouble lies in the wrong payments.'],
    ['That ₹ 45 lakh is a one-off gain', 'Took a yearly saving for a single one.', 'Wages are saved each year. But the wrong payments also come each year.'],
    ['Nothing: ₹ 45 lakh is more than ₹ 10 lakh', 'Compared with the old wrong payments.', 'What counts is their rise, by ₹ 60 lakh.']),
  scene('A firm redraws its way from order to delivery. The time falls from 12 days to 5. Its buyers order spare parts a month ahead and never ask for speed. What does this tell about the redesign?',
    'It is a leap where buyers gain nothing', 'Before a process is redrawn, one must ask what buyers care for. Speed is worth money only if somebody needs it, or if stock can fall.',
    ['It is a full success, as 7 days are saved', 'Took time for value.', 'Buyers who order a month ahead do not notice the 7 days.'],
    ['It is no leap, as 5 days are left', 'Asked for more of the same.', 'More speed would not help these buyers either.'],
    ['It has failed, as a leap must reach zero days', 'Invented a rule.', 'A leap is a large change, and not zero.']),
  scene('Two old clerks know which of 300 suppliers may deliver without a sample. This is written nowhere. The new process has no place for them, and they leave with the first month. What is likely to happen?',
    'Knowledge that the new process needs leaves with them', 'What people know but never wrote down must be collected before the change. Otherwise bad goods get in, or all suppliers are tested again.',
    ['Nothing, as the new process has been drawn well', 'Trusted the drawing.', 'The drawing does not say which supplier may deliver without a sample.'],
    ['The suppliers will write the list themselves', 'Asked those who gain by it.', 'A supplier would hardly call itself unsafe.'],
    ['The process gets faster, as two desks fall away', 'Counted desks only.', 'Without the knowledge, checks come back.']),
  scene('A redesign costs ₹ 90 lakh. Its planners expect ₹ 60 lakh a year. The firm knows from two earlier projects that half of the promise came, and a year late. How should the firm judge the plan?',
    'With ₹ 30 lakh a year from the second year', 'Then the money is back after four years, and not after one and a half. Whether this is enough must be decided on these figures.',
    ['With ₹ 60 lakh a year, as each project is new', 'Threw away what the firm knows.', 'Twice, half came, and late.'],
    ['With no gain at all, as such projects always fail', 'Went from one end to the other.', 'Half of the promise did come.'],
    ['With ₹ 60 lakh a year from the second year', 'Took the delay only.', 'Half of the promise did not come at all.']),
  scene('Sales promises delivery in two days, since the new order desk needs only one hour. The store still picks goods once a week. Customers now complain more than before. What went wrong?',
    'One step was redrawn, and not the whole way', 'The buyer waits for the goods and not for the entry. The longest wait is still in the store.',
    ['The order desk is still too slow for two days', 'Went on at the wrong place.', 'It needs one hour. The store needs up to a week.'],
    ['Customers complain about anything', 'Blamed the buyers.', 'Two days were promised, and a week is what they get.'],
    ['The firm should have bought faster computers', 'Took technique for a design.', 'A computer does not pick goods from the shelf.']),
  scene('A hospital cuts its admission from 11 forms to one. The head wants the same in all 30 hospitals of the group by next month. The first hospital had 40 days of trouble until it ran well. What is the best advice?',
    'Go in groups, and use the lessons of the first', 'The design works, and its troubles are known now. A step at a time keeps the other hospitals safe.',
    ['Do all 30 at once, as the design works', 'Multiplied the trouble by 30.', 'The first hospital had 40 bad days with it.'],
    ['Stop, as 40 days of trouble show that it fails', 'Took the beginning for the end.', 'After 40 days it ran well.'],
    ['Let each of the hospitals draw its own new form', 'Gave up what was learnt.', 'Thirty designs would bring thirty times the trouble.']),
  scene('After a redesign, a team of four settles 80 cases a day. The plan said 100. The team says: “20 cases a day come back to us, as the form does not ask for the date.” What is the best next step?',
    'Add the date to the form', 'The cause sits at the source. With it gone, the hours for the 20 cases are free for new ones.',
    ['Add a fifth person to the team', 'Paid for the fault and left it.', 'The cases would still come back.'],
    ['Lower the plan to 80 cases', 'Accepted the fault.', 'One line on the form would remove it.'],
    ['Add a check of all cases at the end', 'Found the fault later.', 'The missing date would then be found after the work and not before it.']),
  scene('A redrawn buying process needs 9 people in place of 21. The firm grows, and its new plant looks for 15 clerks for whom it would have to advertise. What is the best plan for the 12 people who are free?',
    'Train them for the new plant, and hire only three', 'The firm saves 12 new wages, keeps their knowledge, and the others lose their fear of the next redesign.',
    ['Dismiss them, and hire 15 others for the plant', 'Looked at one department only.', 'The firm would pay for leaving, for hiring and for training.'],
    ['Keep them on their old desks, even without work', 'Paid for nothing.', 'The new plant needs them.'],
    ['Let them check the work of the other 9', 'Invented work.', 'This would bring back what the redesign has taken out.']),
  scene('A firm sends its bills on the day of delivery and no longer after 18 days. Buyers pay 30 days after they get the bill, as before. The bank lends to the firm at 12% a year. What does the firm gain besides the work saved?',
    'Its money comes in sooner, and interest falls', 'Time in a process is money tied up. 18 days of sales no longer have to be paid for with a loan.',
    ['Nothing, as buyers still take 30 days', 'Looked at the last part of the way only.', 'The 30 days begin 18 days sooner.'],
    ['30 days of interest, as buyers pay at once', 'Mixed up two spans.', 'Buyers still take 30 days after the bill.'],
    ['12% on the price of each unit', 'Took a yearly rate for a margin.', '12% is the cost of a loan for a whole year. Here it is saved for 18 days.']),
];
const overlooks = sceneTemplate({ id: 'K04.what-is-the-redesign-worth', conceptId: 'c3', difficulty: 'complex', scenes: WORTH, hints: ['Which payment really stops? What gets worse? Does the buyer notice it?'] });

// ---------------------------------------------------------------- c4: flows, push and pull

type Flow = 'goods' | 'news' | 'money' | 'back';
const flows = classifyTemplate<Flow>({
  id: 'K04.which-flow-of-the-chain',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    goods: { label: 'Goods moving towards the user', means: 'This flow brings material and products nearer to the user.' },
    news: { label: 'Information', means: 'This flow tells others in the chain what is needed, where goods are, or what is planned.' },
    money: { label: 'Money', means: 'This flow pays for goods and services.' },
    back: { label: 'Goods moving back', means: 'This flow brings goods from the user back into the chain.' },
  },
  ask: 'Which flow in the supply chain is this?',
  hints: ['Does something move forwards, does something come back, is somebody told, or is somebody paid?'],
  items: [
    item('A lorry takes cloth from the weaving mill to the shirt maker.', 'goods', 'news', 'Cloth comes one step nearer to the wearer.'),
    item('Cartons of biscuits go from a wholesaler to forty shops.', 'goods', 'news', 'The biscuits move towards the eaters.'),
    item('A ship brings rubber to a maker of tyres.', 'goods', 'money', 'Material moves along the chain.'),
    item('A shop hands a new fridge over to a family.', 'goods', 'back', 'The last step brings the product to its user.'),
    item('Each night, a shop sends its sales of the day to the maker.', 'news', 'money', 'The maker learns what was sold.'),
    item('A supplier tells the works that the steel will be two days late.', 'news', 'goods', 'The works is told where the steel is.'),
    item('A maker shares its production plan for the next eight weeks with its suppliers.', 'news', 'goods', 'A plan is passed on.'),
    item('A label on each crate reports at the gate which crate has come in.', 'news', 'goods', 'The label carries data. They are what matters here.'),
    item('A shop pays the wholesaler 30 days after delivery.', 'money', 'goods', 'The goods are being paid for.'),
    item('A maker gives a small supplier an advance for seeds.', 'money', 'goods', 'Money goes up the chain.'),
    item('A bank pays the supplier at once and collects from the buyer later.', 'money', 'news', 'It is about payment in the chain.'),
    item('A transport firm receives its freight for the month.', 'money', 'goods', 'A service of the chain is paid.'),
    item('Empty bottles go from the shop to the dairy.', 'back', 'goods', 'The bottles return to be filled again.'),
    item('A buyer sends a faulty kettle to the maker for repair.', 'back', 'goods', 'The kettle moves from the user to the maker.'),
    item('Old batteries are collected at shops and sent to be melted down.', 'back', 'goods', 'Used goods return into the chain.'),
    item('Unsold books are returned by a shop to the publisher.', 'back', 'goods', 'The books go the other way.'),
  ],
});

type Pull = 'push' | 'pull';
const pushPull = pickTemplate<Pull>({
  id: 'K04.pick-push-or-pull',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    push: { label: 'Push', means: 'Goods are made or sent on a forecast, before anybody has asked for them.', chosen: 'Chose a step that follows a forecast.' },
    pull: { label: 'Pull', means: 'Goods are made or sent because somebody has bought or used some.', chosen: 'Chose a step that follows real use.' },
  },
  asks: {
    push: 'In a **push** system, goods move on a forecast. Which of these is an example?',
    pull: 'In a **pull** system, goods move because somebody has bought or used some. Which of these is an example?',
  },
  hints: ['Did a buyer or a user give the signal, or did a plan?'],
  items: [
    item('A maker of raincoats fills all shops in May, before the first rain', 'push', 'pull', 'The rain is only expected.'),
    item('A press prints 5,000 calendars, as it thinks that they will sell', 'push', 'pull', 'No buyer has asked for them yet.'),
    item('The works sends each depot 200 fans a week, whatever it has sold', 'push', 'pull', 'The plan decides, and not the sales.'),
    item('A mill weaves for stock, so that its looms never stand still', 'push', 'pull', 'The looms set the pace, and not the buyers.'),
    item('A sweet maker fills the shops a month before the festival', 'push', 'pull', 'The sales are only a forecast.'),
    item('A shelf holds six boxes, and an empty box is the order for a new one', 'pull', 'push', 'Use gives the signal.'),
    item('A tailor cuts the cloth after the customer has been measured', 'pull', 'push', 'The order comes first.'),
    item('A depot gets today what its shops sold yesterday', 'pull', 'push', 'Real sales set the quantity.'),
    item('A maker of cupboards starts only when an order has come in', 'pull', 'push', 'Each cupboard has a buyer before it is begun.'),
    item('The paint for a car is mixed when the buyer has named the colour', 'pull', 'push', 'The buyer’s choice starts the work.'),
  ],
});

// ---------------------------------------------------------------- c5: tools of the chain

const match = matchTemplate({
  id: 'K04.match-terms',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Cross-docking', 'Moving goods from one lorry to the next without storing them'],
    ['Vendor-managed inventory', 'The supplier watches and refills the stock of the buyer'],
    ['Third-party logistics', 'Leaving transport and storage to an outside firm'],
    ['Consolidation', 'Joining small loads into one full load'],
    ['Bullwhip effect', 'Orders swing more and more the further one goes from the user'],
    ['Lead time', 'The time from an order to its delivery'],
    ['Bottleneck', 'The step that limits the output of a whole process'],
    ['Pull system', 'Goods move only after some have been sold or used'],
    ['Push system', 'Goods move on a forecast'],
    ['Safety stock', 'Goods held against late deliveries and high demand'],
    ['Fill rate', 'The share of what buyers ask for that can be supplied at once'],
    ['Process owner', 'The person in charge of a process from its start to its end'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

type Tool = 'dock' | 'vendor' | 'third' | 'join' | 'plan' | 'code' | 'late';
const TOOLS: Sorted<Tool>[] = [
  placed('dock', 'join', 'Lorries with flour arrive at five in the morning. By eight, the sacks are on forty small vans. Nothing is put on a shelf.', 'Goods pass through the hall without being stored.', 'third'),
  placed('dock', 'join', 'Shirts for 60 shops come in at one gate of a hall and leave by another within three hours.', 'The hall is a place for changing lorries, and not a store.', 'third'),
  placed('vendor', 'plan', 'The maker of screws looks into the bins at the works each morning and refills them by itself.', 'The supplier takes care of the buyer’s stock.', 'code'),
  placed('vendor', 'plan', 'A pharmacy sends no orders any more. The wholesaler sees its stock and decides when to send what.', 'The stock is watched by the one who supplies it.', 'code'),
  placed('third', 'dock', 'A maker of lamps sells its nine lorries. An outside firm stores, packs and delivers all lamps for a price a box.', 'Transport and storage are given to an outside firm.', 'join'),
  placed('third', 'vendor', 'A publisher closes its store. A transport firm keeps the books and sends them to readers.', 'An outside firm takes over the store and the sending.', 'join'),
  placed('join', 'dock', 'Three small makers in one street now fill one lorry together. Each used to send a half-empty van.', 'Small loads become one full load.', 'third', 'plan'),
  placed('join', 'dock', 'A depot holds parcels for one town until the lorry is full, at most for a day.', 'Loads are collected, so that the lorry runs full.', 'third'),
  placed('plan', 'vendor', 'A maker and its largest shop chain sit together each month. They set up one sales forecast and fit production to it.', 'Both plan, forecast and refill together.', 'code'),
  placed('plan', 'vendor', 'Before each festival, a dairy and its shops agree on one figure for the sales of sweets, and both work from it.', 'There is a single forecast, made by both.', 'code'),
  placed('code', 'vendor', 'Each crate carries a small radio label. The gate knows at once what has come in.', 'The goods report themselves, and nobody has to type.', 'plan'),
  placed('code', 'vendor', 'A scanner reads the stripes on each packet at the till. The stock on the screen falls by one.', 'Data are read by a machine at the moment when goods move.', 'plan'),
  placed('late', 'join', 'Paint leaves the works white. The colour is mixed in the shop, when the buyer has chosen.', 'What makes the product special is added as late as possible.', 'vendor', 'plan'),
  placed('late', 'join', 'Printers are shipped without a plug. In each country, the right plug is added after the order.', 'The last step waits until the demand is known.', 'dock', 'plan'),
];
const tools = sortTemplate<Tool>({
  id: 'K04.which-tool-of-the-chain',
  conceptId: 'c5',
  difficulty: 'medium',
  items: TOOLS,
  cats: {
    dock: { label: 'Cross-docking', means: 'In cross-docking, goods change from lorry to lorry without being stored.' },
    vendor: { label: 'Vendor-managed inventory', means: 'With vendor-managed inventory, the supplier watches and refills the buyer’s stock.' },
    third: { label: 'Third-party logistics', means: 'With third-party logistics, an outside firm stores and carries the goods.' },
    join: { label: 'Consolidation of loads', means: 'Consolidation joins small loads into full ones.' },
    plan: { label: 'Joint planning and forecasting', means: 'In joint planning, buyer and supplier work from one forecast that both have made.' },
    code: { label: 'Barcodes and radio labels', means: 'Barcodes and radio labels let machines read what is moving.' },
    late: { label: 'Finishing the product late', means: 'Late finishing keeps goods alike until the wish of the buyer is known.' },
  },
  ask: 'Which tool of supply chain management is this?',
  hints: ['Who holds the stock, who carries the goods, who forecasts, and what happens last?'],
});

// ---------------------------------------------------------------- c6: stock against lost sales

const STOCK: Fact[] = [
  fact('The cost of an empty shelf is the contribution lost, and at times the buyer as well.', 'An empty shelf costs nothing, as no money is paid out.', 'No bill shows the lost sale. It is a cost all the same.'),
  fact('The last few percent of a fill rate cost far more stock than the first ones.', 'Each percent of a fill rate costs the same amount of stock.', 'The last few percent stand for rare, very large demand. For this, much stock lies idle most of the time.'),
  fact('A fill rate of 100% is not the aim for each product.', 'A fill rate of 100% is the right aim for each product.', 'For a cheap product with a small margin, the stock costs more than the sales it saves.'),
  fact('If a buyer waits and does not turn away, an empty shelf costs less.', 'An empty shelf costs the same whether the buyer waits or turns away.', 'If the buyer waits, the sale is only late. If not, the contribution is gone.'),
  fact('A shorter lead time lowers the safety stock that is needed.', 'A shorter lead time raises the safety stock that is needed.', 'Less can happen in three days than in thirty.'),
  fact('One common stock for ten shops can be smaller than ten stocks of their own.', 'One common stock for ten shops must be as large as ten stocks of their own.', 'High demand in one shop is met by low demand in another.'),
  fact('Goods that sit in a store cost interest even if the firm has no loan.', 'Goods that sit in a store cost interest only if the firm has a loan.', 'The firm’s own money could earn something elsewhere.'),
  fact('Sales figures from the till let a maker plan better than orders from shops.', 'Orders from shops let a maker plan better than sales figures from the till.', 'Orders swing with fears and round lots. The till shows what users really buy.'),
  fact('Goods that are out of fashion next year need a smaller stock than salt does.', 'Goods that are out of fashion next year need a larger stock than salt does.', 'What is left over of them must be sold far below cost. Salt can wait.'),
  fact('More stock in one stage can hide late deliveries of the stage before.', 'More stock in one stage cures late deliveries of the stage before.', 'The deliveries stay late. The stock only covers this, and costs money each day.'),
];
const stockTf = tfTemplate({ id: 'K04.tf-stock-and-lost-sales', conceptId: 'c6', difficulty: 'medium', facts: STOCK, hints: ['Weigh what the stock costs against what the empty shelf costs.'] });

// ---------------------------------------------------------------- c7: the whole chain

const WHOLE: Fact[] = [
  fact('The strategy of a supply chain follows from the strategy of the firm.', 'The strategy of a firm follows from its supply chain.', 'A firm that wins by a low price needs a cheap chain. One that wins by speed needs a fast one.'),
  fact('A supply chain ends with the user, and with the return of what the user gives back.', 'A supply chain ends at the gate of the last maker.', 'Shops, repairs and returns are links as well.'),
  fact('Pushing stock back to a supplier need not lower the cost of the supply chain.', 'Pushing stock back to a supplier always lowers the cost of the supply chain.', 'The stock still lies there, and the supplier will ask for its cost in the price.'),
  fact('Fewer links in a supply chain mean less waiting, if the work of the lost link is really saved.', 'Fewer links in a supply chain always mean a lower cost.', 'Somebody has to store, sort and sell. If the maker does this worse, the cost rises.'),
  fact('The dearest way of transport can give the lowest cost of a supply chain.', 'The cheapest way of transport always gives the lowest cost of a supply chain.', 'Speed saves stock, interest and lost sales. These have to be added to the freight.'),
  fact('A rupee saved in buying adds a rupee to the profit, and a rupee more of sales adds only a part of it.', 'A rupee more of sales adds as much to the profit as a rupee saved in buying.', 'More sales bring more variable cost along. A saving does not.'),
  fact('Two safety stocks for one risk are a waste in a supply chain.', 'Two safety stocks for one risk make a supply chain twice as safe.', 'If maker and shop each hold goods against the same swing of demand, one of the stocks mostly sleeps.'),
  fact('Partners in a supply chain need a fair share of what they save together.', 'Partners in a supply chain need no share of a saving, as they are paid for their goods.', 'A partner who only bears the cost of the change will leave it as soon as possible.'),
  fact('A supply chain with one supplier for a vital part is cheap, but open to a breakdown.', 'A supply chain with one supplier for a vital part is both cheap and safe.', 'If this supplier has a fire, the whole chain stands still.'),
  fact('What a product costs its buyer is made up of all links of the supply chain.', 'What a product costs its buyer is made up of the costs of the last link alone.', 'Each link passes its cost and its margin on.'),
];
const whole = statementsTemplate({ id: 'K04.three-statements-on-the-whole-chain', conceptId: 'c7', difficulty: 'complex', about: 'the supply chain as a whole', facts: WHOLE, hints: ['Has the cost gone away, or has it only moved to another link?'] });

export const CHAIN: Scene[] = [
  scene('A works asks its supplier for daily deliveries in place of monthly ones and shows a store saving of ₹ 8 lakh a year. The supplier now holds the same stock itself. It also pays ₹ 5 lakh more for lorries. What has the whole chain gained?',
    'Nothing: the stock has moved, and lorries cost ₹ 5 lakh more', 'The ₹ 8 lakh now arise at the supplier. In the next talks about prices, they will come back.',
    ['₹ 8 lakh a year', 'Looked at one link only.', 'The stock lies at the supplier now and costs the same there.'],
    ['₹ 3 lakh a year', 'Took off the lorries only.', 'The stock has not become any smaller.'],
    ['₹ 13 lakh a year', 'Added a cost as a gain.', 'The ₹ 5 lakh are paid in addition.']),
  scene('Shops sell the same number of soaps each week. Yet their orders jump between 0 and 900 boxes, since they wait for special offers of the maker. The maker works overtime in some weeks and stands still in others. What would help most?',
    'One steady low price in place of special offers', 'The swings do not come from the users. The maker’s own offers cause them.',
    ['A larger store at the maker', 'Paid for the swing and left its cause.', 'The jumps of the orders would go on.'],
    ['More special offers, to fill the empty weeks', 'Strengthened the cause.', 'Shops would wait for them all the more.'],
    ['More overtime, as demand is so uncertain', 'Took orders for demand.', 'Users buy the same number each week.']),
  scene('A firm sells plain salt at the lowest price in the market. A consultant proposes delivery by air to all shops within a day. Shops hold salt for a month, and it does not spoil. What fits the strategy of the firm?',
    'Full lorries and slow, cheap transport', 'The firm wins by its price. Nobody pays for salt that arrives tomorrow.',
    ['Delivery by air, as speed is always better', 'Took speed for a strategy.', 'Shops have salt for a month.'],
    ['A small van for each shop, for better service', 'Added a service that nobody asks for.', 'Half-empty vans make each bag dearer.'],
    ['No transport at all, as this costs least', 'Went too far.', 'The salt has to get to the shops.']),
  scene('A maker of fashion shirts orders cloth in dyed lots 20 weeks ahead. Each season, a third of the colours is left over, and the best colours sell out in the first weeks. White cloth keeps for years, and dyeing takes 4 days. What would help most?',
    'Hold white cloth, and dye it when sales show the colours', 'What is certain is bought early, and what is uncertain is decided late.',
    ['Order the dyed lots 30 weeks ahead', 'Moved further from the buyers.', 'The earlier the colours are fixed, the worse the guess.'],
    ['Order a third more of all colours', 'Bought more of the leftovers too.', 'The wrong colours would grow as well.'],
    ['Sell only one colour, to have no leftovers', 'Gave up what buyers come for.', 'A fashion shirt lives from its colours.']),
  scene('Two suppliers offer the same valve. Supplier A asks ₹ 100 and is late in 1 of 5 deliveries. Supplier B asks ₹ 104 and is never late. Each late delivery stops the works at a cost of ₹ 6,000. A delivery is 200 valves. Which offer is cheaper for the works?',
    'B, by ₹ 2 a valve', 'A: ₹ 6,000 ÷ 5 = ₹ 1,200 for each delivery, or ₹ 6 a valve. ₹ 106 against ₹ 104.',
    ['A, by ₹ 4 a valve', 'Compared the prices only.', 'The late deliveries cost ₹ 6 a valve.'],
    ['B, by ₹ 26 a valve', 'Charged each delivery with a stop.', 'Only 1 delivery in 5 is late.'],
    ['Both cost the same, as the valve is the same', 'Looked at the valve only.', 'The works pays for the stops as well.']),
  scene('A dairy holds stock for 3 days, its depots for 5 and the shops for 4. Milk powder is sold after 12 days on the average. Each stage says that its stock is only for safety. What should be looked at first?',
    'Whether all three stocks guard against the same risk', 'Seen as one chain, a stock near the user may be enough, if all three see the sales of the day.',
    ['Whether each stage could hold a little more', 'Added to the trouble.', 'Twelve days are the sum of three fears.'],
    ['Whether the shops can hold all 12 days', 'Moved the stock to the smallest link.', 'The sum would stay the same.'],
    ['Whether the dairy could do without shops', 'Turned to another question.', 'The users buy in the shops.']),
  scene('A maker wants to leave its deliveries to an outside firm, for ₹ 40 a box. Its own cost is ₹ 48 a box. Of this, ₹ 15 is rent for a yard that is let to the firm for six more years and cannot be used otherwise. What is right for these six years?',
    'Own delivery is cheaper by ₹ 7 a box', 'The rent is paid in any case. ₹ 48 − ₹ 15 = ₹ 33 can be saved, and ₹ 40 would have to be paid.',
    ['The outside firm is cheaper by ₹ 8 a box', 'Counted the rent as saved.', 'It has to be paid for six more years.'],
    ['The outside firm is cheaper by ₹ 23 a box', 'Added the rent to the gain.', 'The rent does not go away.'],
    ['Both cost the same', 'Did not work it out.', 'It is ₹ 33 against ₹ 40.']),
  scene('A chain of shops tells its bakery each evening what was sold. The bakery bakes at night. Waste falls by half. The shops now ask the bakery for 5% off, “as we have given you the figures”. The bakery has paid for new ovens to make this possible. What is the best way?',
    'Set gain and cost side by side, and share what is left', 'Both have made the saving possible. If one takes it all, the other has no reason to go on.',
    ['Give the shops the full saving', 'Forgot the ovens.', 'The bakery would be left with the cost.'],
    ['Give the shops nothing, as figures cost nothing', 'Forgot who made it possible.', 'Without the figures there would be no saving.'],
    ['Stop the exchange of figures', 'Threw away the gain.', 'Waste would double again.']),
  scene('A firm saves ₹ 3 lakh a year by buying from one supplier in place of two. If this supplier fails for a month, the loss is ₹ 60 lakh. The firm thinks that this happens once in ten years. How should it judge the change?',
    'The risk costs ₹ 6 lakh a year, so two suppliers are better', '₹ 60 lakh ÷ 10 = ₹ 6 lakh a year on the average, against ₹ 3 lakh saved.',
    ['₹ 3 lakh are sure, so one supplier is better', 'Left out the risk.', 'A failure once in ten years costs more than ten years of saving.'],
    ['₹ 60 lakh are lost each year with one supplier', 'Took the bad year for each year.', 'It happens once in ten years.'],
    ['Risk cannot be put in rupees, so price decides', 'Gave up at the risk.', 'An estimate is better than none: loss × chance.']),
  scene('A maker of toys sells 70% of its year in the eight weeks before a festival. It could make evenly through the year and store the toys, or make in the eight weeks with overtime. Which two costs have to be set against each other?',
    'Holding the toys against overtime in the busy weeks', 'An even pace needs stock, and a pace that follows sales needs overtime. The lower of the two decides.',
    ['The price of the toys against last year’s price', 'Named figures without a choice.', 'Both ways sell the same toys at the same price.'],
    ['Material of the toys against their wages', 'Named costs that arise in both ways.', 'Each toy needs material and work in any case.'],
    ['Rent of the works against the salary of its head', 'Named costs that do not change.', 'Neither of them depends on when the toys are made.']),
];
const chain = sceneTemplate({ id: 'K04.has-the-chain-gained', conceptId: 'c7', difficulty: 'medium', scenes: CHAIN, hints: ['Look at all links together. What stops, what moves, and what comes in addition?'] });

export const wordTemplates: Template[] = [rules, flows, pushPull, match, principles, tools, chain, overlooks, whole, stockTf].map((t) => twoMarks(t as Template));
