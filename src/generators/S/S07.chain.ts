/** S07 templates on the value chain: primary activities (c6), support activities (c7), and strengths put to the VRIO test (c8). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { pickFirm, rupees } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, placed, sortTemplate, statementsTemplate, type Fact, type Sorted } from './S06.kit';

// ---------------------------------------------------------------- c6

export type Primary = 'inbound' | 'ops' | 'outbound' | 'market' | 'service';
export const PRIMARY_ITEMS: Sorted<Primary>[] = [
  placed('inbound', 'outbound', 'A biscuit maker weighs the flour on arrival and stores it in dry bins.', 'Inputs are received and stored.'),
  placed('inbound', 'ops', 'A works keeps count of its steel sheets and brings them to the presses as they are needed.', 'Inputs are controlled and handed out before any work is done on them.'),
  placed('inbound', 'outbound', 'A dairy sends its tankers to the farms each morning to fetch the milk.', 'The input is on its way to the plant.'),
  placed('inbound', 'ops', 'A shoe firm sends hides with holes back to the tannery as soon as the truck is unloaded.', 'Inputs are checked on receipt.'),
  placed('ops', 'inbound', 'A mill spins cotton into yarn and yarn into cloth.', 'Inputs are turned into the product.'),
  placed('ops', 'service', 'A maker of kettles tests each one with boiling water before it is packed.', 'The test is a part of making the product, long before anyone has bought it.'),
  placed('ops', 'outbound', 'A tea firm fills its blend into tins and glues on the lids.', 'Filling and packing complete the product.'),
  placed('ops', 'market', 'In the hall of a bicycle works, wheels, frame and saddle are put together.', 'Assembly makes the product out of its parts.'),
  placed('outbound', 'inbound', 'A maker of fans keeps finished fans in a depot near the port and ships them on demand.', 'Finished goods are stored and sent out.'),
  placed('outbound', 'market', 'A bookseller plans the route of its vans so that each parcel arrives within a day.', 'The goods are on their way to the customer.'),
  placed('outbound', 'service', 'Refrigerated trucks take the ready ice cream from the plant to the shops.', 'The finished product is carried to the shops.'),
  placed('outbound', 'ops', 'Workers in the store of finished goods put together what each order asks for and load it.', 'Finished goods are collected and handed on.'),
  placed('market', 'outbound', 'A hotel offers rooms on its own page and pays for a line in a travel guide.', 'Buyers learn of the offer and can book it.'),
  placed('market', 'service', 'A salesperson visits clinics, explains a new scale and takes down orders.', 'Buyers learn of the product and are led to buy.'),
  placed('market', 'ops', 'A soap maker sets its prices for the season and prints a poster for shop windows.', 'Price and poster are meant to win buyers.'),
  placed('market', 'service', 'A tile maker gives builders sample boxes from which they can choose and order.', 'The samples help to sell. Nothing has been bought yet.'),
  placed('service', 'ops', 'A lift maker sends a mechanic within two hours if a lift that it has sold stands still.', 'A sold product is repaired.'),
  placed('service', 'market', 'A maker of sewing machines teaches buyers how to use them after delivery.', 'Training after the sale raises the value of the product for the user.'),
  placed('service', 'outbound', 'A firm keeps spare parts for every pump that it has sold in the last fifteen years.', 'Spare parts keep the value of a sold product.'),
  placed('service', 'outbound', 'A seller of water filters fits the filter in the kitchen of the buyer and changes the candle each year.', 'Installing and maintaining follow the sale.'),
];
const primary = sortTemplate<Primary>({
  id: 'S07.which-primary-activity', conceptId: 'c6', difficulty: 'easy', items: PRIMARY_ITEMS,
  cats: {
    inbound: { label: 'Inbound logistics', means: 'Inbound logistics receives, stores and hands out inputs.' },
    ops: { label: 'Operations', means: 'Operations turn inputs into the finished product, including tests and packing.' },
    outbound: { label: 'Outbound logistics', means: 'Outbound logistics stores finished goods and brings them to buyers.' },
    market: { label: 'Marketing and sales', means: 'Marketing and sales make buyers aware of the product and enable them to buy it.' },
    service: { label: 'Service', means: 'Service keeps up or raises the value of a product after the sale.' },
  },
  ask: 'To which primary activity of the value chain does this belong?',
  hints: ['Is it about inputs, about making, about finished goods, about winning buyers, or about the time after the sale?'],
});

const COSTS = ['Inbound logistics', 'Operations', 'Outbound logistics', 'Marketing and sales', 'Service'] as const;
const costGap = computedTextTemplate({
  id: 'S07.where-the-chain-lags',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [lag, big, small, ahead, level] = rng.shuffle(COSTS) as [string, string, string, string, string];
    const gap = rng.int(14, 22);
    const cost: Record<string, [number, number]> = {};
    const put = (a: string, rival: number, diff: number) => { cost[a] = [rival + diff, rival]; };
    put(lag, rng.int(50, 70), gap);
    put(big, rng.int(120, 160), rng.int(2, 6));
    put(small, rng.int(8, 12), rng.int(7, 10));
    put(ahead, rng.int(60, 80), -gap - rng.int(3, 8));
    put(level, rng.int(30, 50), rng.int(-2, 1));
    const own = (a: string) => cost[a] as [number, number];
    return {
      text: `${pickFirm(rng)} compares its value chain with that of its closest rival. Both sell an equal product at the same price. Where does the firm lose **most money per unit** against the rival?`,
      tables: [table(['Primary activity', 'Our cost per unit', 'Rival’s cost per unit'], COSTS.map((a) => [a, rupees(own(a)[0]), rupees(own(a)[1])]))],
      conventions: ['Only the difference in rupees per unit counts.'],
      hints: ['Work out our cost less the cost of the rival for each activity.'],
      working: COSTS.map((a) => {
        const d = own(a)[0] - own(a)[1];
        return { title: a, text: `${own(a)[0]} − ${own(a)[1]} = ${d > 0 ? `₹ ${d} dearer` : d < 0 ? `₹ ${-d} cheaper` : 'equal'}` };
      }),
      explanation: `${lag}: ₹ ${gap} more per unit than at the rival. Comparing the chain step by step shows where to look for savings.`,
      correct: lag,
      errors: [
        err(big, 'Chose the activity with the highest cost.', 'It is dear for both firms. The gap to the rival is small.', true),
        err(small, 'Chose the gap that is largest in per cent.', 'Measured in rupees, the gap is smaller than in another activity.'),
        err(ahead, 'Took the largest difference without its direction.', 'Here the firm is cheaper than its rival. This is a strength.'),
      ],
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] as string, d: Number((r[1] as string).slice(2)) - Number((r[2] as string).slice(2)) })).sort((a, b) => b.d - a.d);
    return rows.length === 5 && (rows[0]?.d as number) > (rows[1]?.d as number) ? (rows[0]?.name as string) : '';
  },
});

// ---------------------------------------------------------------- c7

type Support = 'buy' | 'tech' | 'staff' | 'infra';
export const SUPPORT_ITEMS = [
  item<Support>('A department looks for suppliers of machines, paper and power, and signs the contracts.', 'buy', 'infra', 'Resources are acquired for all parts of the firm.'),
  item<Support>('A hotel group chooses one laundry, one insurer and one supplier of lamps for all its houses.', 'buy', 'infra', 'Inputs of all kinds are bought in for all activities.'),
  item<Support>('Three offers are asked for each time the firm needs a van, a computer or a cleaning contract.', 'buy', 'tech', 'It is about the way in which resources are bought.'),
  item<Support>('A firm visits the farms of possible growers and settles prices for the next harvest.', 'buy', 'staff', 'It wins sources of supply. The farms are suppliers and not staff.'),
  item<Support>('Engineers work on a glue that needs no heat.', 'tech', 'buy', 'A better product or process is being developed.'),
  item<Support>('A baker writes down the exact method by which the dough rises evenly in every branch.', 'tech', 'staff', 'Know-how about the process is developed, even without a machine.'),
  item<Support>('A bank builds a program that finds false payments.', 'tech', 'infra', 'A new method is developed for a value activity.'),
  item<Support>('A team tries out ways to drill three holes with one stroke.', 'tech', 'buy', 'The process itself is improved.'),
  item<Support>('A firm plans who can follow each foreman, and trains them for it.', 'staff', 'infra', 'People are developed for later tasks.'),
  item<Support>('New bonus rules reward teams that make fewer faults.', 'staff', 'infra', 'Rewarding people is a part of managing them.'),
  item<Support>('A hospital recruits nurses from three states and helps them to settle in.', 'staff', 'buy', 'People are recruited. They are staff and not goods that are bought.'),
  item<Support>('Every clerk spends one week a year in the workshop to learn how the goods are made.', 'staff', 'tech', 'The aim is the training of people.'),
  item<Support>('The board draws up the budget and the five-year plan.', 'infra', 'staff', 'Planning and finance serve the firm as a whole.'),
  item<Support>('One system reports sales, stocks and cash of all branches each evening.', 'infra', 'tech', 'It is the information system for running the whole firm.'),
  item<Support>('The accounts department closes the books and looks after the loans.', 'infra', 'buy', 'Accounting and finance carry the whole chain.'),
  item<Support>('Rules lay down who may decide what, and how quality is watched over in all departments.', 'infra', 'staff', 'Structure and control of the whole firm belong to its framework.'),
];
const support = classifyTemplate<Support>({
  id: 'S07.which-support-activity', conceptId: 'c7', difficulty: 'medium', items: SUPPORT_ITEMS,
  cats: {
    buy: { label: 'Procurement', means: 'Procurement acquires the resources that the primary activities need.' },
    tech: { label: 'Technology development', means: 'Technology development improves products, processes and know-how.' },
    staff: { label: 'Human resource management', means: 'Human resource management recruits, trains, develops and rewards people.' },
    infra: { label: 'Firm infrastructure', means: 'Infrastructure holds the systems for planning, finance, quality control and information.' },
  },
  ask: 'To which support activity of the value chain does this belong?',
  hints: ['Is it about buying, about know-how, about people, or about running the firm as a whole?'],
});

type Half = 'primary' | 'support';
export const HALVES = [
  item<Half>('Moulding clay into cups', 'primary', 'support', 'The product itself is made.'),
  item<Half>('Bringing finished cups to the shops', 'primary', 'support', 'The product reaches the buyer.'),
  item<Half>('Storing raw clay near the wheel', 'primary', 'support', 'Inputs are kept ready for the work.'),
  item<Half>('Replacing a cracked cup for a customer', 'primary', 'support', 'It is service after the sale.'),
  item<Half>('Taking orders at a trade fair', 'primary', 'support', 'It is a part of selling.'),
  item<Half>('Repairing pumps that have been sold', 'primary', 'support', 'It is service after the sale.'),
  item<Half>('Showing the product in a shop window', 'primary', 'support', 'It makes buyers aware of the product.'),
  item<Half>('Checking hides on arrival at the works', 'primary', 'support', 'It belongs to the receipt of inputs.'),
  item<Half>('Recruiting potters for all branches', 'support', 'primary', 'It serves all activities by finding people for them.'),
  item<Half>('Drawing up the yearly budget', 'support', 'primary', 'Planning serves the firm as a whole.'),
  item<Half>('Searching for a glaze without lead', 'support', 'primary', 'It develops know-how for later use.'),
  item<Half>('Negotiating with possible suppliers', 'support', 'primary', 'It is procurement, which serves all activities.'),
  item<Half>('Running the payroll and the accounts', 'support', 'primary', 'It belongs to the framework of the firm.'),
  item<Half>('Teaching foremen how to lead a team', 'support', 'primary', 'It develops people.'),
  item<Half>('Writing the rules for quality control', 'support', 'primary', 'The system of control serves all activities.'),
  item<Half>('Developing a kiln that needs less gas', 'support', 'primary', 'It improves the process for the future.'),
];
const half = pickTemplate<Half>({
  id: 'S07.pick-primary-or-support', conceptId: 'c7', difficulty: 'easy', items: HALVES,
  cats: {
    primary: { label: 'Primary activity', means: 'Primary activities make, move, sell and look after the product.', chosen: 'Took a primary activity for a support activity.' },
    support: { label: 'Support activity', means: 'Support activities help the primary ones to do their work well.', chosen: 'Took a support activity for a primary one.' },
  },
  asks: { primary: 'Which of these is a **primary** activity of the value chain?', support: 'Which of these is a **support** activity of the value chain?' },
  hints: ['Does the step deal with the product and its way to the user, or does it help others to do that?'],
});

export const CHAIN: Fact[] = [
  fact('The value chain breaks a firm down into activities that create value.', 'The value chain lists the shareholders of a firm by the value of their shares.', 'Seen in this way, each step can be asked what it costs and what it adds for the customer.'),
  fact('Procurement is a support activity.', 'Procurement is a primary activity.', 'It acquires resources for every part of the firm. Receiving and storing inputs is the primary activity of inbound logistics.'),
  fact('Service after the sale is a primary activity.', 'Service after the sale is a support activity.', 'It deals with the product directly and keeps up its value for the user.'),
  fact('Support activities make primary activities more effective or cheaper.', 'Support activities take the place of primary activities.', 'Trained people or a better method help the work at the machine, but do not replace it.'),
  fact('Human resource management supports all primary activities.', 'Human resource management supports operations only.', 'Drivers, salespeople and mechanics have to be found and trained as well.'),
  fact('An advantage can come from doing an activity at lower cost than rivals.', 'An advantage can come only from selling at a higher price than rivals.', 'With equal value for the buyer, the firm with the lower cost keeps more.'),
  fact('An advantage can come from doing an activity in a way that buyers value more.', 'An advantage can come from an activity only if it becomes cheaper.', 'A quicker repair may cost more and still pay, if buyers are willing to pay for it.'),
  fact('Links between activities can lower cost or raise value.', 'Activities of the chain are best run without any regard to one another.', 'More careful checks on arrival, for example, can save much repair later.'),
  fact('Value can be added upstream, near the inputs, or downstream, near the customer.', 'Value can be added at the machine only.', 'Good storage of inputs, quick delivery and advice all add value for the user.'),
  fact('Even a firm that sells a service has a value chain.', 'Only a firm that makes goods has a value chain.', 'A clinic receives patients, treats them, informs the public and looks after them later.'),
  fact('Technology in the value chain can be know-how without any machine.', 'Technology in the value chain always means machines.', 'A clever way of laying out a kitchen is technology too.'),
  fact('Money should go first to the activities on which the advantage rests.', 'Money should be spread evenly over all activities.', 'If buyers come for quick delivery, a better van counts for more than a finer office.'),
];
const chain = factTemplate({ id: 'S07.true-of-the-value-chain', conceptId: 'c6', difficulty: 'medium', about: 'the value chain', facts: CHAIN, hints: ['Which steps touch the product, and which help others to do so?'] });
const chainStatements = statementsTemplate({ id: 'S07.statements-on-the-value-chain', conceptId: 'c7', difficulty: 'complex', about: 'the value chain', facts: CHAIN, hints: ['Think through each statement with a firm that you know, such as a bakery.'] });

// ---------------------------------------------------------------- c8

type Test = 'V' | 'R' | 'I' | 'O';
export const VRIO_ITEMS = [
  item<Test>('Mango Mills owns the only machine in the country that prints on the inside of bottles. Nobody has ever asked for that.', 'V', 'O', 'What no customer wants brings no advantage, however rare it is.'),
  item<Test>('A hotel has a unique collection of old keys in its cellar. Guests do not see it and would not pay for it.', 'V', 'O', 'The collection is rare, but it is worth nothing to the guests.'),
  item<Test>('A taxi firm is the only one whose drivers can all recite poems. Passengers wish to be left in peace.', 'V', 'R', 'The skill is rare, but it is of no use to the passengers.'),
  item<Test>('A pen maker alone masters a very slow way of polishing. Buyers see no difference.', 'V', 'I', 'A skill that adds nothing for the buyer fails at the first question.'),
  item<Test>('A bank has a clear and quick page for payments. Buyers like it, and all its rivals have one just as good.', 'R', 'I', 'What everyone has is needed to stay in the trade, but sets nobody apart.'),
  item<Test>('A courier traces each parcel by phone. It is useful, and every other courier does the same.', 'R', 'V', 'The service is of value, but it is common.'),
  item<Test>('A bakery bakes with a modern oven that saves gas. All bakeries in town bought the same oven.', 'R', 'O', 'The oven helps, but it helps everybody.'),
  item<Test>('A clinic has clean rooms and kind staff. So have the four other clinics nearby.', 'R', 'V', 'Patients value it, but they find it everywhere.'),
  item<Test>('A café alone in its city offers seats in hammocks, and guests love them. A rival can hang up hammocks in a day.', 'I', 'R', 'The idea is valued and rare today, but it can be copied at once.'),
  item<Test>('A shoe firm has the best shop window in the market, and it draws buyers. Others can take a photo and build the same.', 'I', 'O', 'It is good and rare, but nothing protects it.'),
  item<Test>('A juice bar is the first to sell a mix of guava and ginger, and queues form. The recipe is on the wall.', 'I', 'R', 'The mix is liked and new, but anybody can make it tomorrow.'),
  item<Test>('A toy maker leads with a new kite that children love. It has no patent, and any workshop can cut the shape.', 'I', 'V', 'The lead will last only until others have cut the same shape.'),
  item<Test>('A dye works has a secret, patented blue that buyers love. Orders wait for months, as nobody may decide on a second vat.', 'O', 'I', 'The strength is valued, rare and protected, but the firm is not set up to use it.'),
  item<Test>('A software house has a team that no rival can match, and clients ask for it. The team spends its days filling in forms.', 'O', 'V', 'The firm wastes a rare and valued strength by the way it is run.'),
  item<Test>('A hospital has the only surgeon who can do a certain operation. Patients come from far, but the theatre is open two mornings a week.', 'O', 'R', 'The skill is there. Hours and rooms are not arranged to use it.'),
  item<Test>('An old weaving house has patterns that others have failed to copy for a century, and buyers want them. Its three branches do not tell one another which are in stock.', 'O', 'I', 'The patterns pass every other test. The firm is not organised to sell them.'),
];
const vrio = classifyTemplate<Test>({
  id: 'S07.which-vrio-test-fails', conceptId: 'c8', difficulty: 'complex', items: VRIO_ITEMS,
  cats: {
    V: { label: 'Value', means: 'This test fails if the strength does nothing for customers.' },
    R: { label: 'Rareness', means: 'This test fails if rivals have the same strength.' },
    I: { label: 'Imitability', means: 'This test fails if the strength can easily be copied.' },
    O: { label: 'Organisation', means: 'This test fails if the firm is not set up to use its strength.' },
  },
  ask: 'The strength is put to four questions in this order: is it of value to customers, is it rare, is it hard to imitate, and is the firm organised to use it? At which question does it fail first?',
  hints: ['Go through the four questions one after the other and stop at the first “no”.'],
  conventions: ['Take the scene as it is told. What it does not mention is no obstacle.'],
});

export const STRENGTHS: Fact[] = [
  fact('A strength that customers do not value gives no competitive advantage.', 'Any strength of a firm gives a competitive advantage.', 'Buyers pay for what is useful to them and not for what the firm is proud of.'),
  fact('What all rivals have keeps a firm in the trade but does not set it apart.', 'What all rivals have is the best basis of an advantage.', 'Such a threshold competence is needed, but buyers find it everywhere.'),
  fact('The harder a strength is to copy, the longer an advantage from it can last.', 'The easier a strength is to copy, the longer an advantage from it can last.', 'Once others have it as well, it no longer sets the firm apart.'),
  fact('A good name built up over decades is harder to copy than a machine.', 'A machine is harder to copy than a good name built up over decades.', 'A machine can be bought. Trust has to be earned year by year.'),
  fact('Tangible resources are usually easier to imitate than intangible ones.', 'Intangible resources are usually easier to imitate than tangible ones.', 'Buildings and machines can be bought. Reputation, know-how and habits of work cannot.'),
  fact('A firm needs a suitable organisation to make use of its strengths.', 'Strengths work by themselves, however a firm is organised.', 'A rare skill is wasted if nobody has the time, the money or the right to use it.'),
  fact('A core competence is something in which a firm is distinctly better and which buyers value.', 'A core competence is something that a firm needs in order to open its doors.', 'What is merely needed to take part is a threshold competence.'),
  fact('A strength that is valued and rare but easy to copy gives an advantage for a short time only.', 'A strength that is valued and rare but easy to copy gives a lasting advantage.', 'Rivals will take it over as soon as they see that it works.'),
  fact('The VRIO questions are put to the resources and abilities of the firm itself.', 'The VRIO questions are put to the buyers and suppliers of the firm.', 'They look inside: is what we have of value, rare, hard to copy and well used?'),
  fact('An organisation that rewards new ideas uses its strengths better.', 'An organisation that punishes every risk uses its strengths better.', 'People who may try something find more uses for what the firm can do.'),
  fact('A strength can be rare without being of any value.', 'Whatever is rare is of value.', 'A skill that nobody asks for may well be unique.'),
  fact('A lasting advantage calls for a “yes” to all four VRIO questions.', 'A lasting advantage calls for a “yes” to one of the four VRIO questions.', 'Valued, rare, hard to copy and well used: if one is missing, the advantage is absent, short or unused.'),
];
const strengths = factTemplate({ id: 'S07.true-of-vrio', conceptId: 'c8', difficulty: 'medium', about: 'strengths and competitive advantage', facts: STRENGTHS, hints: ['Value, rareness, imitability, organisation.'] });

const words = matchTemplate({
  id: 'S07.match-forces-and-chain',
  conceptId: 'c8',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Barrier to entry', 'Something that keeps outsiders from joining a trade'],
    ['Barrier to exit', 'Something that keeps a losing firm in its trade'],
    ['Switching cost', 'What it costs a customer to change supplier'],
    ['Substitute', 'A product of another trade that meets the same need'],
    ['Complement', 'A product that is used together with another'],
    ['Fragmented industry', 'A trade of many small firms'],
    ['Consolidated industry', 'A trade held by a few large firms'],
    ['Inbound logistics', 'Receiving, storing and handing out inputs'],
    ['Outbound logistics', 'Storing finished goods and bringing them to buyers'],
    ['Threshold competence', 'An ability needed just to stay in the trade'],
    ['Core competence', 'An ability in which a firm is distinctly better'],
  ],
  hints: ['Entry and exit, inbound and outbound: settle these pairs first.'],
});

export const chainTemplates: Template[] = atTwoMarks([primary, costGap, support, half, chain, chainStatements, vrio, strengths, words]);
