/** T20 word templates: lean principles, seven wastes, just in time, cards, small lots, tools and suppliers. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { JIT_SCENES, WASTE_SCENES } from './T20.scenes';
import { twoMarks } from './T11.shared';

// ---------------------------------------------------------------- c1: what lean means

type Principle = 'value' | 'stream' | 'flow' | 'pull' | 'perfect';
const principle = classifyTemplate<Principle>({
  id: 'T20.principle-of-lean',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    value: { label: 'Value: what the customer pays for', means: 'Value is seen from the side of the customer.' },
    stream: { label: 'Value stream: the whole path', means: 'The value stream is the list of all steps, useful or not, from order to delivery.' },
    flow: { label: 'Flow: no waiting between steps', means: 'Flow means that work moves on without stops and piles.' },
    pull: { label: 'Pull: work starts with a need', means: 'Pull means that nothing is made before somebody needs it.' },
    perfect: { label: 'Perfection: never finished', means: 'Perfection means that improvement goes on without an end.' },
  },
  ask: 'Which principle of lean work is applied?',
  hints: ['Is it about the customer, the whole path, moving on, the start signal, or going on improving?'],
  items: [
    item('A maker of prams asks parents which functions they really use, before it cuts any cost.', 'value', 'stream', 'It begins with what the customer needs.'),
    item('A caterer finds out that guests care for warm food and hardly notice the folded napkins.', 'value', 'perfect', 'It learns what is worth something to the guests.'),
    item('Before a step is improved, the team asks whether the buyer would pay for it.', 'value', 'flow', 'The buyer is the judge.'),
    item('A team draws all 31 steps of an order on one long sheet, with the days of waiting.', 'stream', 'value', 'The whole path is made visible.'),
    item('The team follows a part on foot from the gate to the truck, and writes down each stop.', 'stream', 'flow', 'It looks at the complete path of the part.'),
    item('An insurer lists each desk that a claim passes, and marks those that add nothing.', 'stream', 'pull', 'All steps are listed, useful or not.'),
    item('Desks are moved together, so that a file goes on at once and never lies in a tray.', 'flow', 'pull', 'Waiting between the steps disappears.'),
    item('Cakes are passed on one by one, and no longer on trays of 48.', 'flow', 'stream', 'The units move on without waiting for the rest of a pile.'),
    item('Five machines for one family of parts are set in a U, so that each part moves straight on.', 'flow', 'perfect', 'The parts move on without stops.'),
    item('The kitchen cooks a new pot of rice only when the last pot but one has been taken.', 'pull', 'flow', 'The use of a pot starts the next one.'),
    item('A shop shelf with a gap is the signal to make another box.', 'pull', 'stream', 'Need starts the work, and not a plan.'),
    item('No station may make a part before the next one has asked for it.', 'pull', 'flow', 'The next step calls for the work.'),
    item('After the time for a change fell from 40 to 9 minutes, the team aims at five.', 'perfect', 'flow', 'A good result is only the start of the next step.'),
    item('Each month, every team tries out one small improvement of its own work.', 'perfect', 'value', 'Improvement goes on month after month.'),
    item('The best works of the group still counts its faults each day and looks for causes.', 'perfect', 'stream', 'Even the best can become better.'),
  ],
});

const LEAN_FACTS: Fact[] = [
  fact('Lean work aims at giving customers value with as little waste as possible.', 'Lean work aims at having as few workers as possible.', 'Waste is what is cut. People are needed to find it.'),
  fact('Waste is everything that costs something and adds nothing for the customer.', 'Waste means only the scrap that is thrown away.', 'Waiting, moving and needless stock are waste too.'),
  fact('The ideas of lean work were shaped above all in car making in Japan.', 'The ideas of lean work were shaped above all in coal mines in Europe.', 'A Japanese car maker with little money and space had to do without large stocks.'),
  fact('Lean work can be used in hospitals, banks and offices.', 'Lean work can be used only in factories.', 'Patients and files wait in queues just as parts do.'),
  fact('In lean work, faults are to be prevented at each step.', 'In lean work, faults are to be sorted out only at the end.', 'A fault found late has used up more work and time.'),
  fact('Lean work relies on the ideas of those who do the work.', 'Lean work relies on orders from the top alone.', 'They see the waste in front of them each day.'),
  fact('Lean work prefers small lots that move on quickly.', 'Lean work prefers large lots that fill the store.', 'Small lots shorten the wait and show faults early.'),
  fact('Lean work is improved again and again in small steps.', 'Lean work is introduced once and then left as it is.', 'There is always some waste left to be found.'),
  fact('Some steps add no value but are still needed, such as a legal test.', 'Each step that adds no value can be dropped at once.', 'Such steps are kept short, but they cannot simply go.'),
];
const trueLean = factTemplate({ id: 'T20.true-lean', conceptId: 'c1', difficulty: 'easy', about: 'lean work', facts: LEAN_FACTS, hints: ['What does the customer pay for, and who sees the waste?'] });

// ---------------------------------------------------------------- c2: seven wastes

type Waste = 'over' | 'wait' | 'move' | 'process' | 'stock' | 'motion' | 'fault';
const waste = classifyTemplate<Waste>({
  id: 'T20.kind-of-waste',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    over: { label: 'Making too much or too early (overproduction)', means: 'Goods are made for which nobody has asked yet.' },
    wait: { label: 'Waiting', means: 'People or goods stand still until something comes.' },
    move: { label: 'Transport of goods', means: 'Goods are carried about without being changed.' },
    process: { label: 'Needless processing (over-processing)', means: 'More is done to a product than the buyer needs.' },
    stock: { label: 'Needless stock (inventory)', means: 'More material lies about than the work needs.' },
    motion: { label: 'Needless movement of people (motion)', means: 'People walk, bend or search.' },
    fault: { label: 'Faults (defects)', means: 'Something has to be thrown away or done again.' },
  },
  ask: 'Which of the wastes is this above all?',
  hints: ['Who or what is affected: goods, people or machines? And what happens to them?'],
  items: [
    item('The works prints 10,000 calendars, although 7,000 are ordered.', 'over', 'stock', 'It makes more than anybody has asked for.'),
    item('A baker bakes all rolls for the afternoon at six in the morning.', 'over', 'wait', 'They are made hours before they are needed.'),
    item('A station goes on making handles, though the next one asks for none today.', 'over', 'process', 'It makes parts ahead of the need.'),
    item('Six fitters stand at the line, as the motors have not come.', 'wait', 'motion', 'People cannot go on with their work.'),
    item('A patient sits outside the X-ray room for 50 minutes.', 'wait', 'move', 'Nothing happens to the patient in this time.'),
    item('A finished drawing lies in a tray for four days until it is signed.', 'wait', 'process', 'The work stands still.'),
    item('Doors are taken to a store in the next street and back again before they are painted.', 'move', 'motion', 'The doors are carried, but not changed.'),
    item('A truck brings half-made shirts from works 1 to works 2 for their buttons, and back.', 'move', 'wait', 'The ride does not improve a shirt.'),
    item('Sacks are moved three times from one corner of the hall to another.', 'move', 'stock', 'Goods are carried without any use.'),
    item('The back of a drawer that nobody sees is polished twice.', 'process', 'fault', 'The buyer has no use for the polish.'),
    item('A report of 60 pages is written each week, and its readers look at page 1 only.', 'process', 'over', 'More is done than the readers need.'),
    item('A part is measured to a thousandth of a millimetre, where a tenth would do.', 'process', 'fault', 'The care goes beyond what is needed.'),
    item('Steel for five months lies in the yard, though the mill delivers every week.', 'stock', 'wait', 'Far more lies there than the work needs.'),
    item('Screws bought for the next two years fill half of a storeroom.', 'stock', 'move', 'The screws tie up money and space.'),
    item('A hospital keeps gloves for two years, though it can get more within a day.', 'stock', 'fault', 'The quantity is much larger than the need.'),
    item('A cook crosses the kitchen each time that salt is needed.', 'motion', 'move', 'The cook walks, and not the food.'),
    item('A mechanic looks for the right key for ten minutes.', 'motion', 'wait', 'Searching is a movement that adds nothing.'),
    item('A packer bends to the floor for each of 800 boxes.', 'motion', 'process', 'The movement could be saved with a table.'),
    item('Of 500 mugs, 35 have a crack and are broken up.', 'fault', 'stock', 'Material and work are lost.'),
    item('Labels with a wrong date have to be taken off and printed again.', 'fault', 'process', 'The work is done twice.'),
    item('A bill goes to the wrong address, and two people spend an hour on putting it right.', 'fault', 'motion', 'A mistake has to be mended.'),
  ],
});

// ---------------------------------------------------------------- c3: just in time

const terms = matchTemplate({
  id: 'T20.terms-and-meanings',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the terms that you are sure of.'],
  pairs: [
    ['Kanban', 'Card or signal that calls for parts'],
    ['Takt time', 'Time available ÷ units demanded'],
    ['Kaizen', 'Improvement in many small steps'],
    ['Poka-yoke', 'Device that makes a mistake impossible'],
    ['Andon', 'Lamp or board that shows trouble at once'],
    ['Heijunka', 'Levelling of the mix and the volume'],
    ['Muda', 'Waste'],
    ['Just in time', 'The right part, in the right number, at the right moment'],
    ['Value stream', 'All steps from the order to the delivery'],
  ],
});

const JIT_FACTS: Fact[] = [
  fact('Just in time means making and bringing what is needed, when it is needed and in the number needed.', 'Just in time means finishing all goods as early as possible.', 'Too early is a waste as well, since goods then have to be stored.'),
  fact('In a pull system, the use of a part starts the making of the next one.', 'In a pull system, a forecast starts the making of the next part.', 'A forecast is the mark of a push system.'),
  fact('In a push system, goods are made by a plan and passed on, needed or not.', 'In a push system, goods are made only when the next step calls for them.', 'The call of the next step is the mark of a pull system.'),
  fact('Just in time works best if demand is fairly level.', 'Just in time works best if demand jumps from day to day.', 'Without stock, each jump has to be followed at once.'),
  fact('Just in time needs machines that do not break down.', 'Just in time makes the upkeep of machines less important.', 'Without stock between the machines, one breakdown stops the others.'),
  fact('Low stock brings hidden problems to light.', 'Low stock hides the problems of a works.', 'A pile of parts covers late trucks, faults and breakdowns.'),
  fact('With just in time, the time from order to delivery becomes shorter.', 'With just in time, the time from order to delivery becomes longer.', 'Goods no longer wait in piles between the steps.'),
  fact('Just in time aims at making only what customers want, and only as fast as they use it.', 'Just in time aims at making as much as the machines can turn out.', 'Goods that nobody has asked for tie up money and hide faults.'),
  fact('Just in time concerns production as well as buying.', 'Just in time concerns buying only.', 'Parts should also reach the next station of the works at the right moment.'),
  fact('Machines of a cell stand close together in the order of the work.', 'Machines of a cell stand far apart, grouped by their kind.', 'Short ways make small lots possible.'),
];
const trueJit = factTemplate({ id: 'T20.true-just-in-time', conceptId: 'c3', difficulty: 'easy', about: 'just in time', facts: JIT_FACTS, hints: ['Need starts the work, and no stock covers a fault.'] });

// ---------------------------------------------------------------- c5, c6: cards and lots

const CARD_FACTS: Fact[] = [
  fact('A kanban card tells the step before to make or bring one more box.', 'A kanban card tells the next step to work faster.', 'The signal runs against the flow of the goods.'),
  fact('The number of cards limits the stock in a loop.', 'The number of cards has no effect on the stock in a loop.', 'Without a free card, no further box may be made.'),
  fact('If the time of a round becomes shorter, fewer cards are needed.', 'If the time of a round becomes shorter, more cards are needed.', 'Less demand has to be covered until the next box comes.'),
  fact('An empty box can serve as a kanban.', 'A kanban must always be a printed card.', 'Any clear signal will do: a box, a lamp, a mark on the floor.'),
  fact('Taking a card out of a loop is a way to find the next weak point.', 'Taking a card out of a loop is a way to raise the stock.', 'With less stock, trouble shows up, and its cause can be removed.'),
  fact('Faulty parts must not be passed on in a kanban loop.', 'Faulty parts may be passed on in a kanban loop, as others are in stock.', 'There is hardly any spare part, so a fault would stop the next step.'),
  fact('The number of boxes that comes out of the sum is rounded up.', 'The number of boxes that comes out of the sum is rounded down.', 'Rounded down, the parts would not last for a whole round.'),
  fact('A higher demand calls for more cards, if all else stays the same.', 'A higher demand calls for fewer cards, if all else stays the same.', 'More parts are used up while a box is on its way.'),
];
const trueCards = factTemplate({ id: 'T20.true-cards', conceptId: 'c5', difficulty: 'medium', about: 'kanban', facts: CARD_FACTS, hints: ['How many parts are used up until the next full box is back?'] });

const LOT_FACTS: Fact[] = [
  fact('Short set-ups make small lots possible.', 'Short set-ups make large lots necessary.', 'If a change costs little time, it can be made often.'),
  fact('Half the lot means about half the average stock from lots.', 'Half the lot means twice the average stock from lots.', 'On average, half of a lot lies in store.'),
  fact('Work that can be done while the machine runs should be taken out of the set-up.', 'All work of a set-up should be done while the machine stands still.', 'Tools can be fetched and warmed before the machine stops.'),
  fact('With small lots, a fault is noticed after few pieces.', 'With small lots, a fault is noticed only after many pieces.', 'The next step sees the pieces sooner.'),
  fact('Small lots shorten the time that a unit spends in the works.', 'Small lots lengthen the time that a unit spends in the works.', 'A unit waits for fewer others before it moves on.'),
  fact('Small lots with long set-ups would raise the cost.', 'Small lots lower the cost, however long a set-up takes.', 'More set-ups are needed, and each one takes time from production.'),
  fact('A line can be levelled by making some of each kind every day.', 'A line can be levelled by making one kind a month.', 'Levelling mixes the kinds in short turns.'),
];
const tfLots = tfTemplate({ id: 'T20.tf-small-lots', conceptId: 'c6', difficulty: 'medium', facts: LOT_FACTS, hints: ['How long does a piece wait for the rest of its lot?'] });

// ---------------------------------------------------------------- c7: tools

type Tool = 'fives' | 'poka' | 'andon' | 'kaizen' | 'level' | 'quick' | 'tpm';
const tool = classifyTemplate<Tool>({
  id: 'T20.tool-of-lean',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    fives: { label: 'Order at the workplace (5S)', means: 'The 5S keep only what is needed, each thing at its place.' },
    poka: { label: 'Mistake-proofing (poka-yoke)', means: 'Mistake-proofing makes a wrong step impossible or shows it at once.' },
    andon: { label: 'Signal for trouble (andon)', means: 'An andon is a lamp, sound or board that calls for help.' },
    kaizen: { label: 'Small steady improvement (kaizen)', means: 'Kaizen means that all look for small improvements, again and again.' },
    level: { label: 'Levelling (heijunka)', means: 'Levelling spreads kinds and volume evenly over the days.' },
    quick: { label: 'Quick change of tools', means: 'Quick change cuts the time for which a machine stands still between two kinds.' },
    tpm: { label: 'Total productive maintenance', means: 'Total productive maintenance makes the care of machines a task of all.' },
  },
  ask: 'Which tool of lean work is this?',
  hints: ['Order, a mistake, a call for help, an idea, an even mix, a change of tools, or the care of machines?'],
  items: [
    item('Each spanner hangs on a board where its shape is painted.', 'fives', 'poka', 'A missing tool is seen at a glance.'),
    item('Red tags are put on all things that nobody has used for a month.', 'fives', 'andon', 'What is not needed is sorted out.'),
    item('Lines on the floor show where trolleys stand and where people walk.', 'fives', 'level', 'Everything has its place.'),
    item('The plug fits the socket in one direction only.', 'poka', 'quick', 'It cannot be put in the wrong way.'),
    item('The press starts only if both hands are on the buttons.', 'poka', 'tpm', 'A wrong step is made impossible.'),
    item('A tray has eight hollows, so a missing screw is seen before the box is closed.', 'poka', 'fives', 'The mistake shows at once.'),
    item('A worker pulls a cord, a yellow lamp goes on, and the team leader comes.', 'andon', 'poka', 'The signal calls for help.'),
    item('A board over the line shows “station 7: no parts”.', 'andon', 'level', 'All can see the trouble at once.'),
    item('Music plays as soon as a machine stops by itself.', 'andon', 'tpm', 'The sound tells people where help is needed.'),
    item('A team meets for ten minutes each Friday and tries out one idea.', 'kaizen', 'andon', 'Many small steps are taken by those who do the work.'),
    item('In a year, the staff tried 340 ideas, most of which cost less than ₹ 500.', 'kaizen', 'quick', 'The gain comes from many small improvements.'),
    item('Two packers move their table by a metre and save 200 steps a day. Next month, they look for more.', 'kaizen', 'fives', 'It is a small step, with another one to follow.'),
    item('Instead of red bags for a week and then blue ones, both are made every day.', 'level', 'quick', 'The mix is spread evenly.'),
    item('Orders of the month are spread, so that 90 to 100 pumps are made each day.', 'level', 'kaizen', 'Peaks and gaps are smoothed.'),
    item('The line makes A, B, A, C, A, B, A, C and not all of A first.', 'level', 'andon', 'The kinds take turns in an even mix.'),
    item('The next mould is warmed beside the machine before the last piece is out.', 'quick', 'tpm', 'Work is taken out of the standstill.'),
    item('Bolts that need 30 turns are replaced by clips that close in one move.', 'quick', 'poka', 'The change takes less time.'),
    item('A trolley holds all the tools for the change to size L, ready at the press.', 'quick', 'fives', 'Nothing has to be fetched while the press stands still.'),
    item('Operators oil and check their own machines at the start of each shift.', 'tpm', 'fives', 'The care of machines is part of everybody’s work.'),
    item('Operators and mechanics look together for the causes of small stops of a machine.', 'tpm', 'kaizen', 'All share the task of keeping machines running.'),
    item('Spinners listen to their machines and report a new sound before anything breaks.', 'tpm', 'andon', 'Those who work at a machine help to prevent breakdowns.'),
  ],
});

type FiveS = 'sort' | 'order' | 'shine' | 'standard' | 'sustain';
const fives = classifyTemplate<FiveS>({
  id: 'T20.which-of-the-five',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    sort: { label: 'Sort', means: 'To sort is to take away what is not needed.' },
    order: { label: 'Set in order', means: 'To set in order is to give each thing its place.' },
    shine: { label: 'Shine', means: 'To shine is to clean, and to notice leaks and damage while doing so.' },
    standard: { label: 'Standardise', means: 'To standardise is to agree on one rule for all.' },
    sustain: { label: 'Sustain', means: 'To sustain is to keep to the rules as a habit.' },
  },
  ask: 'Which of the five steps (5S) is this?',
  hints: ['Take away, give a place, clean, agree on a rule, keep the habit.'],
  items: [
    item('Three broken chairs and old drawings leave the workshop.', 'sort', 'shine', 'What nobody needs is taken away.'),
    item('Of nine pairs of scissors on the table, two stay there.', 'sort', 'order', 'Only what is needed remains.'),
    item('Tools that have not been used for a year go to the scrap dealer.', 'sort', 'standard', 'Needless things are removed.'),
    item('Things used each hour lie within reach, those used each week on the top shelf.', 'order', 'sort', 'Each thing gets a place that fits its use.'),
    item('Drawers get labels with what is in them.', 'order', 'standard', 'Things can be found without searching.'),
    item('Files are numbered, and a coloured line runs across their backs.', 'order', 'shine', 'A file at the wrong place is seen at once.'),
    item('While the machine is being wiped, a loose screw is found.', 'shine', 'sort', 'Cleaning is a check at the same time.'),
    item('Oil is washed off the floor, and the leak is mended.', 'shine', 'order', 'The place is cleaned, and the cause of the dirt goes too.'),
    item('Lamps are dusted, and people can read the gauges again.', 'shine', 'sustain', 'The place is made clean.'),
    item('All five shifts agree on one picture of how the bench looks when work ends.', 'standard', 'order', 'One rule holds for all.'),
    item('In every hall, yellow now means “way” and red means “faulty goods”.', 'standard', 'order', 'The same signs are used everywhere.'),
    item('A sheet lays down who cleans what, and on which day.', 'standard', 'shine', 'The task becomes a fixed rule.'),
    item('Even in the busiest week, the bench is left as agreed.', 'sustain', 'standard', 'The rule has become a habit.'),
    item('A year later, the team still walks round each Monday and looks at its places.', 'sustain', 'shine', 'The order is kept up over time.'),
    item('New people are shown the rules on their first day, and old hands keep to them too.', 'sustain', 'standard', 'The habit is passed on.'),
  ],
});

// ---------------------------------------------------------------- c8: suppliers and limits

const SUPPLIER_FACTS: Fact[] = [
  fact('Just in time prefers a few suppliers with long contracts.', 'Just in time prefers many suppliers who are changed often.', 'Trust and steady calls make small, faultless deliveries possible.'),
  fact('Suppliers near the works make frequent deliveries easier.', 'The distance of a supplier plays no part in just in time.', 'A long road makes each small load dear and its arrival uncertain.'),
  fact('Suppliers should know the plan of the coming weeks.', 'Suppliers should not be told the plan of the coming weeks.', 'Without it, they can only keep a stock of their own.'),
  fact('If the supplier keeps the stock instead of the buyer, the chain has saved little.', 'If the supplier keeps the stock instead of the buyer, its cost has gone.', 'The cost comes back in the price.'),
  fact('With just in time, one missing part can stop the whole works.', 'With just in time, a missing part does no harm.', 'There is no stock to bridge the gap.'),
  fact('With just in time, more money becomes free for other uses.', 'With just in time, more money is tied up in stock.', 'Less material and fewer half-made goods lie about.'),
  fact('With just in time, less floor is needed.', 'With just in time, larger stores are needed.', 'The piles between the machines disappear.'),
  fact('For parts that are hard to replace, some stock may be wise even in a lean firm.', 'A lean firm may never keep stock of any part.', 'The cost of a long stop may be far above that of a small stock.'),
  fact('With just in time, a firm buys each part from only one or two suppliers.', 'With just in time, a firm splits the need for each part among as many suppliers as it can.', 'A larger share of the orders makes the buyer more important to a supplier, and higher demands on quality and dates can be made.'),
  fact('With just in time, people learn several tasks.', 'With just in time, each person should know one task only.', 'They can then help where work piles up.'),
];
const trueSuppliers = factTemplate({ id: 'T20.true-suppliers-and-limits', conceptId: 'c8', difficulty: 'medium', about: 'suppliers, gains and limits of just in time', facts: SUPPLIER_FACTS, hints: ['What does a supplier need, and what happens if a truck does not come?'] });

const wasteScenes = sceneTemplate({ id: 'T20.advice-on-waste', conceptId: 'c2', difficulty: 'complex', scenes: WASTE_SCENES, hints: ['What adds nothing for the buyer here, and where does it come from?'] });
const jitScenes = sceneTemplate({ id: 'T20.advice-on-just-in-time', conceptId: 'c8', difficulty: 'complex', scenes: JIT_SCENES, hints: ['What does the works rely on once the stock is gone?'] });
const three = statementsTemplate({
  id: 'T20.three-statements-on-pull',
  conceptId: 'c3',
  difficulty: 'complex',
  about: 'just in time',
  facts: [...JIT_FACTS.slice(1), ...CARD_FACTS.slice(0, 6), ...SUPPLIER_FACTS.slice(0, 6)],
  hints: ['Judge each statement by itself. Think of a works without stock.'],
});

export const wordTemplates: Template[] = [
  ...[principle, trueLean, waste, wasteScenes, terms, trueJit, three, trueCards, tool, fives, trueSuppliers, jitScenes].map((t) => twoMarks(t)),
  tfLots,
];
