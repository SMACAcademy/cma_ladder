/** K03 word templates: steps of a value chain analysis (c1), what buyers pay for (c2), learning from rivals (c3), kinds of value (c4), function and cost (c5), kinds of value work (c6), its phases (c7), judging an idea (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { placed, scene, sortTemplate, twoMarks, type Sorted } from './K01.shared';

// ---------------------------------------------------------------- c1: the steps

const CHAIN: Fact[] = [
  fact('A value chain analysis breaks the work of a firm into activities that cause cost or value.', 'A value chain analysis breaks the work of a firm into the accounts of its ledger.', 'The ledger shows wages or rent. It does not show for which activity they were paid.'),
  fact('A value chain analysis can begin before the product is made and go on after it is sold.', 'A value chain analysis begins with production and ends with the sale.', 'Design, buying, delivery and repairs all cause cost and value.'),
  fact('In a value chain analysis, a firm asks buyers what they pay for.', 'In a value chain analysis, a firm asks only its own engineers what is of value.', 'Value arises in the eyes of the buyer.'),
  fact('A value chain analysis ends with a decision on where the firm seeks its lead.', 'A value chain analysis ends with a list of activities.', 'The list is only the start. It must lead to a choice and to action.'),
  fact('A value chain analysis can find activities that no buyer would miss.', 'A value chain analysis takes it as given that each activity is needed.', 'What neither the buyer nor the work needs can go.'),
  fact('In a value chain analysis, the cost of an activity is traced by its cause.', 'In a value chain analysis, all overheads are spread on labour hours.', 'Orders, trips and set-ups cause cost in different ways. One base would hide this.'),
  fact('A value chain analysis may lead a firm to leave an activity to others.', 'A value chain analysis may never lead a firm to give up an activity.', 'If others do it better or for less, and it carries no lead, giving it away can be right.'),
  fact('A value chain analysis should be made again from time to time.', 'A value chain analysis, once made, holds for good.', 'Rivals, techniques and the wishes of buyers change.'),
  fact('A value chain analysis can also be made for a hospital or a bank.', 'A value chain analysis can be made for factories only.', 'Services are chains of activities as well, from the first call to the last letter.'),
  fact('For a value chain analysis, small activities that belong to one cause can be taken together.', 'For a value chain analysis, each movement of a hand must be an activity of its own.', 'An activity is worth a line of its own if it costs much, behaves in its own way, or sets the firm apart.'),
];
const trueChain = factTemplate({ id: 'K03.true-of-value-chain-analysis', conceptId: 'c1', difficulty: 'easy', about: 'a value chain analysis', ask: 'either', facts: CHAIN, hints: ['Think of activities, their causes, the buyer, and a decision at the end.'] });

type Step = 'list' | 'cost' | 'worth' | 'rival' | 'decide';
const step = classifyTemplate<Step>({
  id: 'K03.which-step-of-the-analysis',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    list: { label: 'Identifying the activities', means: 'The first step writes down what the firm does, in groups that hang together.' },
    cost: { label: 'Finding the cost of each activity', means: 'This step puts rupees on each activity by what causes them.' },
    worth: { label: 'Finding what buyers value', means: 'This step asks what buyers care for and would pay for.' },
    rival: { label: 'Studying the chains of rivals', means: 'This step sets the firm beside others.' },
    decide: { label: 'Choosing where to seek a lead', means: 'The last step chooses between low cost and something special, and says at which activity.' },
  },
  ask: 'Which step of a value chain analysis is this?',
  hints: ['Is the firm listing, costing, asking buyers, looking at others, or choosing?'],
  items: [
    item('A bakery writes down all that happens between the sack of flour and the breakfast table.', 'list', 'cost', 'The activities are put on paper first.'),
    item('A courier divides its work into collecting, sorting, driving, handing over and dealing with complaints.', 'list', 'cost', 'The work is split into activities.'),
    item('A clinic follows one patient for a day and notes each thing that is done for this patient.', 'list', 'worth', 'What is done is being collected.'),
    item('A printer charges its proof-reading with the salaries of two readers and the rent of their room.', 'cost', 'list', 'An activity gets its rupees.'),
    item('A tea packer finds that a delivery to a hill shop costs ₹ 480, and one in the town ₹ 60.', 'cost', 'worth', 'The cost of an activity is measured by what causes it.'),
    item('A bank works out that opening an account takes 50 minutes of paid time.', 'cost', 'list', 'The activity is measured, to put a cost on it.'),
    item('A maker of school bags learns from parents that they would pay ₹ 80 for a strap that does not cut into the shoulder.', 'worth', 'cost', 'The firm asks what buyers would pay for.'),
    item('A hotel asks its guests which of ten services they would miss.', 'worth', 'rival', 'The guests tell what is of value to them.'),
    item('A cement firm hears from builders that they care more for the hour of delivery than for the colour of the bag.', 'worth', 'rival', 'The wishes of buyers are studied.'),
    item('A maker of irons estimates from published figures what its strongest rival spends on advertising.', 'rival', 'cost', 'The chain of another firm is studied.'),
    item('A dairy learns that another dairy fills bottles while they are carried to the lorry, and not in a hall of its own.', 'rival', 'list', 'The firm looks at how others do the same work.'),
    item('A shoe firm lists for three other makers which steps they do themselves.', 'rival', 'list', 'The steps of others are set beside its own.'),
    item('A sweet shop settles that it will be the quickest in town, and puts its money into the counter.', 'decide', 'worth', 'The firm chooses its lead and the activity that brings it.'),
    item('After the study, a mill decides to go for the lowest cost of a metre, beginning with its power.', 'decide', 'cost', 'The way to win and the first activity are chosen.'),
    item('A pump maker resolves to win by repair within a day, and to leave the painting to others.', 'decide', 'rival', 'The firm chooses where to be special.'),
  ],
});

// ---------------------------------------------------------------- c2: what buyers pay for

export const WORTH: Scene[] = [
  scene('A tailor’s shop spends the most on three activities: cutting, sewing, and a glossy catalogue. In a survey, customers praise the fit and the hems. Only 2 of 200 have ever opened the catalogue. What follows?',
    'The catalogue costs money and adds hardly any value', 'What buyers neither use nor notice is the first place to look for a saving.',
    ['The catalogue should be printed in more colours', 'Improved what nobody uses.', 'Only 2 of 200 customers have opened it.'],
    ['Cutting should be made cheaper, as it costs much', 'Went by the cost alone.', 'The fit, for which customers come, is made by the cutting.'],
    ['All three should be cut by the same percentage', 'Cut without asking for value.', 'The fit and the hems carry the shop.']),
  scene('A paint maker finds that builders lose half a day whenever a colour is missing. For delivery within two hours they would pay ₹ 30 a tin more. It would cost ₹ 18 a tin. What does the analysis show?',
    'The delivery is worth more than it costs', '₹ 30 − ₹ 18 = ₹ 12 a tin. The maker saves the builders half a day and shares in this.',
    ['The delivery is too dear, as it costs ₹ 18', 'Looked at the cost alone.', 'Buyers pay ₹ 30 for it.'],
    ['The paint itself should be made better', 'Looked at the product alone.', 'The builders speak of missing colours and not of bad paint.'],
    ['The builders should keep more paint in store', 'Passed the matter back.', 'The builders would rather pay for the delivery.']),
  scene('A lamp maker has always polished the inside of the lamp base, which takes 6 minutes. The base is closed when the lamp is sold. No rival polishes it. What is the best question to ask?',
    'What would change for the user if it were left out?', 'If the answer is nothing, the 6 minutes are lost work.',
    ['How could it be polished in 5 minutes?', 'Improved a needless step.', 'First comes the question whether the step is needed at all.'],
    ['How could the polish be shown in advertising?', 'Sold what nobody can see.', 'The base is closed. The user does not gain by it.'],
    ['How could the rivals be made to polish it too?', 'Looked at the rivals.', 'They save the 6 minutes, and nobody complains.']),
  scene('A school kitchen serves 500 meals. Its value chain shows that washing the vegetables costs ₹ 4 a meal, and a garnish of flowers ₹ 3. Children throw the flowers away. Parents judge the kitchen by its safety. Which step is right?',
    'Leave out the flowers and keep the washing', 'Washing makes the food safe, which parents value. The flowers end in the bin.',
    ['Leave out the washing, as it costs more', 'Went by the larger sum.', 'Safety depends on it.'],
    ['Leave out both, to save ₹ 7 a meal', 'Saved at the wrong place too.', 'Without washing, the kitchen loses what parents value.'],
    ['Keep both, as each meal should look nice', 'Followed the cook’s taste.', 'The children do not care for the flowers.']),
  scene('A ferry firm offers free sweets on board. They cost ₹ 6 a passenger. Asked what they would like, passengers say: “A ferry that leaves on time.” Being on time would cost ₹ 5 a passenger. What does the analysis suggest?',
    'Move the money from the sweets to being on time', 'It costs less and gives what passengers ask for.',
    ['Offer larger sweets', 'Raised a cost that nobody asked for.', 'Passengers speak of time and not of sweets.'],
    ['Do both, as each of them pleases', 'Did not weigh cost and value.', 'The sweets were not named by the passengers. Their ₹ 6 can be saved.'],
    ['Change nothing, as sweets are cheaper than time', 'Misread the figures.', 'The sweets cost ₹ 6, and being on time ₹ 5.']),
  scene('A maker of water filters earns ₹ 50 on a filter. Its dealers earn ₹ 400 a year on each filter by selling new cartridges and cleaning it. What does a look at the whole chain suggest?',
    'Study whether the firm itself could offer the service', 'The money of this chain is made after the sale. Of course the service also has costs, and these must be worked out.',
    ['Lower the price of the filter, to sell more', 'Went for more of the poor stage.', 'More filters bring the dealers more, and the maker little.'],
    ['Stop the dealers from cleaning the filters', 'Harmed the users.', 'The users need the service, whoever offers it.'],
    ['Look at the making of the filter only', 'Stopped at the gate.', 'The larger earnings lie behind it.']),
  scene('A furniture maker packs each chair in three layers. The dealers say that they need an hour to unpack ten chairs, and that one layer would protect them just as well. What is right about the two outer layers?',
    'They cost the maker and the dealers, and serve nobody', 'An activity can even take value away: here it costs the dealers time.',
    ['They add value, as more packing is better', 'Took effort for value.', 'One layer protects the chairs just as well.'],
    ['They cost the maker nothing, as the price covers them', 'Took a covered cost for no cost.', 'Without them, the same price would leave more.'],
    ['They should be kept, as the dealers have time', 'Left out the work of the dealers.', 'Their time is a cost in the chain.']),
  scene('A hospital finds that each blood sample is walked to the laboratory by a nurse, 40 times a day. For the patient, only the result and its speed count. How should the walking be classed?',
    'As work that is needed today, but adds no value itself', 'The sample must get to the laboratory. The way there is a cost to be made as small as possible.',
    ['As an activity that patients value', 'Took the purpose for the way.', 'Patients value the result, not the walk.'],
    ['As useless work that can stop tomorrow', 'Went too far.', 'Without another way of transport, no sample would arrive.'],
    ['As a cost that cannot be changed', 'Gave up too early.', 'Collecting samples, or a tube between the rooms, would shorten the way.']),
  scene('Two airlines fly the same route. Airline A studies its chain and finds that 70% of its passengers travel for business and would pay ₹ 900 more for a ticket that can be changed. It costs ₹ 150 to offer. What should A look at next?',
    'How many of them would really buy at such a price', 'A wish in a survey is not yet a sale. The gain of ₹ 750 counts only for those who buy.',
    ['Whether the seats could be made narrower', 'Turned to another matter.', 'The finding is about changing a ticket.'],
    ['Whether all tickets should cost ₹ 900 more', 'Charged those who do not want it.', '30% do not travel for business.'],
    ['Nothing, as a gain of ₹ 750 a ticket is sure', 'Took an answer in a survey for money.', 'What people say and what they buy may differ.']),
  scene('A maker of pickles is proud of glass jars blown by hand. Buyers say: “Nice, but we buy the pickle.” In a test, sales were the same in plain jars, which cost ₹ 14 less. What does the test show?',
    'The blown jars bring no money, although buyers like them', 'Liking is not enough. Value shows in what buyers pay or how much they buy.',
    ['The blown jars are worth ₹ 14 to buyers', 'Took the cost for the value.', 'Sales were the same without them, at the same price.'],
    ['The test was wrong, as buyers call them nice', 'Trusted words more than sales.', 'A test of real sales says more.'],
    ['The pickle should be made cheaper as well', 'Changed what buyers come for.', 'Buyers say that they buy the pickle.']),
];
const worth = sceneTemplate({ id: 'K03.what-buyers-pay-for', conceptId: 'c2', difficulty: 'medium', scenes: WORTH, hints: ['Set what each activity costs beside what buyers would give for it.'] });

// ---------------------------------------------------------------- c3: learning from others

type Look = 'process' | 'strategic' | 'result' | 'strip';
const looks = classifyTemplate<Look>({
  id: 'K03.which-way-of-learning-from-others',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    process: { label: 'Process benchmarking', means: 'Process benchmarking compares how a piece of work is done.' },
    strategic: { label: 'Strategic benchmarking', means: 'Strategic benchmarking compares ways of competing: markets, choices, long-term plans.' },
    result: { label: 'Performance benchmarking', means: 'Performance benchmarking compares results, such as price, quality or speed.' },
    strip: { label: 'Strip-down of a rival’s product', means: 'A strip-down takes a rival’s product apart and studies its parts.' },
  },
  ask: 'Which way of learning from other firms is this?',
  hints: ['Is it about how work is done, about how to compete, about results, or about the parts of a product?'],
  items: [
    item('A bank visits a hotel, to see how it checks in a guest in two minutes.', 'process', 'result', 'The bank studies how the work is done.'),
    item('A hospital learns from a car works how tools are laid out before a job.', 'process', 'strategic', 'A way of working is taken over, even from another trade.'),
    item('A publisher studies step by step how another one gets a manuscript to print.', 'process', 'strategic', 'The steps of the work are compared.'),
    item('A bakery watches how a rival loads its vans at night, and draws the order of steps.', 'process', 'result', 'The object is the way of working.'),
    item('A retailer studies why the leader of its trade opens shops in small towns only.', 'strategic', 'process', 'A long-term choice of another firm is looked at.'),
    item('A tractor maker asks how the three most successful makers abroad came to live from service.', 'strategic', 'process', 'The way of competing is compared.'),
    item('An airline studies how others chose between many small and few large airports.', 'strategic', 'result', 'It is about the choice of a market.'),
    item('A soap firm asks why its rivals give up their own shops one after the other.', 'strategic', 'process', 'The long-term plans of rivals are studied.'),
    item('A courier sets its share of late parcels beside that of the best courier.', 'result', 'process', 'Two results are compared.'),
    item('A maker of batteries compares price, life and returns of its battery with those of four others.', 'result', 'strip', 'Figures of performance are compared. No battery is opened.'),
    item('A call centre finds that others answer in 20 seconds, and it needs 70.', 'result', 'process', 'The speed reached is compared, and not yet the way to it.'),
    item('A mill compares its breakages per 1,000 spindles with the best of its trade.', 'result', 'process', 'A result is set beside that of the best.'),
    item('A maker of mixers buys the best-selling mixer, unscrews it and weighs each part.', 'strip', 'result', 'The product is taken apart.'),
    item('Engineers count the screws in a rival’s chair and estimate what each piece cost.', 'strip', 'process', 'The parts of the product tell how it was made.'),
    item('A toy firm opens three toys of other makers on a table and asks why each part is there.', 'strip', 'strategic', 'The study starts from the parts of rival products.'),
    item('A maker of locks cuts a rival’s lock in half, to see how it does with one spring less.', 'strip', 'result', 'The inside of a rival’s product is studied.'),
  ],
});

// ---------------------------------------------------------------- c4 and c5: kinds of value

type Kind = 'use' | 'esteem' | 'cost' | 'exchange';
const kinds = classifyTemplate<Kind>({
  id: 'K03.which-kind-of-value',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    use: { label: 'Use value', means: 'Use value is what a thing does: the work it performs.' },
    esteem: { label: 'Esteem value', means: 'Esteem value is what makes people proud to own a thing.' },
    cost: { label: 'Cost value', means: 'Cost value is what it takes to make a thing.' },
    exchange: { label: 'Exchange value', means: 'Exchange value is what a thing can be sold for.' },
  },
  ask: 'Which kind of value is meant here?',
  hints: ['The work it does, the pride in it, the money to make it, or the money it brings?'],
  items: [
    item('A bucket carries 12 litres without a drop lost.', 'use', 'cost', 'The bucket does its work.'),
    item('A steel ruler shows the length exactly, however plain it looks.', 'use', 'esteem', 'It is about what the ruler does.'),
    item('The brake of a bicycle stops it within 3 metres.', 'use', 'exchange', 'This is the function of the brake.'),
    item('A fan moves enough air to cool a room.', 'use', 'esteem', 'The work of the fan is meant.'),
    item('A pen is bought for its gold ring, although it writes like any other.', 'esteem', 'use', 'The ring adds pride and no function.'),
    item('Guests are proud to show a watch, which keeps time no better than a cheap one.', 'esteem', 'use', 'It is owned for the pride in it.'),
    item('A sari box with a family crest makes the giver feel honoured.', 'esteem', 'use', 'The box protects no better. It is the honour that counts.'),
    item('A car is wanted for the name on its bonnet.', 'esteem', 'exchange', 'The name gives the owner standing.'),
    item('Material, labour and overheads of a lock add up to ₹ 86.', 'cost', 'exchange', 'This is what it takes to make the lock.'),
    item('A kilogram of soap takes ₹ 58 to make.', 'cost', 'exchange', 'The making of the soap is measured in money.'),
    item('To make a drum again today would take ₹ 3,400.', 'cost', 'exchange', 'It is about the money needed to make it.'),
    item('A bench takes wood for ₹ 700 and work for ₹ 500.', 'cost', 'use', 'The sum of ₹ 1,200 is what the bench takes to make.'),
    item('An old stamp brings ₹ 9,000 at an auction.', 'exchange', 'esteem', 'It is about what others give for it.'),
    item('A used tractor can be sold for ₹ 2,40,000.', 'exchange', 'cost', 'The market says what it is worth in money.'),
    item('Dealers pay ₹ 140 for a lock.', 'exchange', 'cost', 'This is the money that the lock brings.'),
    item('A plot next to the new station now fetches twice as much.', 'exchange', 'use', 'The price that it brings has doubled.'),
  ],
});

const KINDS: Fact[] = [
  fact('A thing can have a high use value and a low exchange value.', 'A thing with a high use value always has a high exchange value.', 'Water does more for us than a diamond and costs far less.'),
  fact('Parts that only add pride can still be worth their cost.', 'Parts that only add pride are never worth their cost.', 'If buyers pay for the pride, as in jewellery, the part earns its cost.'),
  fact('A higher cost does not by itself raise the use value.', 'A higher cost by itself raises the use value.', 'A dearer screw holds no better if the cheaper one held well.'),
  fact('Value analysis keeps the use value and asks for a lower cost value.', 'Value analysis keeps the cost value and asks for a lower use value.', 'The function is to stay. The money for it is to fall.'),
  fact('For tools of a workshop, use value counts more than esteem value.', 'For tools of a workshop, esteem value counts more than use value.', 'Nobody shows a wrench to guests. It has to work.'),
  fact('One product can have use value and esteem value at the same time.', 'A product has either use value or esteem value, but never both.', 'A fine watch shows the time and makes its owner proud.'),
  fact('What a product can be sold for is its exchange value.', 'What a product can be sold for is its cost value.', 'Cost value is what it takes to make it. The two differ by the profit or loss.'),
  fact('Value for a buyer can rise although the price stays the same.', 'Value for a buyer can rise only if the price falls.', 'If the product does more for the same money, the buyer gets more value.'),
  fact('A team that cuts esteem value should first ask why people buy.', 'A team can always cut esteem value without asking why people buy.', 'Without its gilt edge, a gift box may no longer be a gift.'),
  fact('The function of a part should be named in simple words, such as “holds cover”.', 'The function of a part should be named by its material, such as “brass screw”.', 'Whoever thinks “brass screw” looks for cheaper brass. Whoever thinks “holds cover” also finds a clip.'),
];
const kindsTf = tfTemplate({ id: 'K03.tf-kinds-of-value', conceptId: 'c4', difficulty: 'medium', facts: KINDS, hints: ['Use, esteem, cost, exchange: which one is meant?'] });

const RATIO: Fact[] = [
  fact('Value rises if a product does the same for less money.', 'Value stays the same if a product does the same for less money.', 'Value is function for its cost. A smaller cost raises it.'),
  fact('Value can rise although the cost goes up.', 'Value can never rise if the cost goes up.', 'It rises if the function gains by more than the cost.'),
  fact('Value falls if function and cost are both cut, but function by more.', 'Value rises whenever the cost is cut.', 'A product that does much less for a little less money is a worse buy.'),
  fact('Value analysis starts from what a part does, and not from what it is made of.', 'Value analysis starts from the material of a part, and not from what it does.', 'The question “what does it do?” opens the way to other solutions.'),
  fact('Value analysis may not lower the reliability that the user needs.', 'Value analysis may lower the reliability that the user needs, if this saves money.', 'The rule is less cost for the same service.'),
  fact('Value analysis also looks at what a product costs its user in repairs.', 'Value analysis looks only at what a product costs its maker.', 'A cheap part that fails often is dear for the user.'),
  fact('A function that nobody needs has no value, however cheap it is.', 'A function that nobody needs has value if it is cheap.', 'Even one rupee is too much for something that is not wanted.'),
  fact('A part that costs much and does little is the first one to study in value analysis.', 'A part that costs little and does much is the first one to study in value analysis.', 'The gain is largest where cost and function are furthest apart.'),
  fact('Better function for the same cost is a gain in value.', 'Better function for the same cost has no effect on value.', 'The buyer gets more for the same money.'),
  fact('A cheaper part that needs far more work to fit may cost more in the end.', 'A cheaper part always lowers the cost of the product.', 'Price and fitting have to be added before parts are compared.'),
];
const ratio = factTemplate({ id: 'K03.true-of-function-and-cost', conceptId: 'c5', difficulty: 'medium', about: 'value as function for its cost', ask: 'either', facts: RATIO, hints: ['Value = function ÷ cost. Which of the two has moved, and by more?'] });

const match = matchTemplate({
  id: 'K03.match-terms',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Value', 'Function for its cost'],
    ['Use value', 'The work that a thing does'],
    ['Esteem value', 'What makes people proud to own a thing'],
    ['Cost value', 'What it takes to make a thing'],
    ['Exchange value', 'What a thing can be sold for'],
    ['Value analysis', 'A study of a product that is already made'],
    ['Value engineering', 'Value work done while a product is still being designed'],
    ['Horizontal deployment', 'Using one idea in all products of a family'],
    ['Strip-down', 'Taking a rival’s product apart to learn from it'],
    ['Primary function', 'The work for which a thing is bought'],
    ['Cost of ownership', 'Price together with use, repairs and replacement'],
    ['Brainstorming', 'Collecting many ideas before anybody judges them'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

// ---------------------------------------------------------------- c6: when and on what

type When = 'analysis' | 'engineering';
const when = pickTemplate<When>({
  id: 'K03.pick-analysis-or-engineering',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    analysis: { label: 'Value analysis', means: 'The product is already made and sold, and is studied afterwards.', chosen: 'Chose a study of a product that is already made.' },
    engineering: { label: 'Value engineering', means: 'The product is still on paper, and cost is kept out from the start.', chosen: 'Chose a study of a product that is still being designed.' },
  },
  asks: {
    analysis: '**Value analysis** is a cure for products that are already made. Which of these is an example?',
    engineering: '**Value engineering** prevents needless cost before a product is made. Which of these is an example?',
  },
  hints: ['Is the product sold already, or is it still on the drawing board?'],
  items: [
    item('A team studies a heater sold since 2019 and drops its brass plate', 'analysis', 'engineering', 'The heater has been sold for years.'),
    item('Returns of an old lock lead to a study of each of its parts', 'analysis', 'engineering', 'The lock is on the market already.'),
    item('Buyer and foreman ask what the lining of a well-known bag is for', 'analysis', 'engineering', 'The bag is made and sold today.'),
    item('A works puts a clip in place of two screws in its current torch', 'analysis', 'engineering', 'The torch is in production.'),
    item('A firm goes through its best-selling stove once more, part by part', 'analysis', 'engineering', 'The stove is sold already.'),
    item('Designers compare three hinges before the first door is made', 'engineering', 'analysis', 'No door has been made yet.'),
    item('Cost clerks sit beside the engineers who draw next year’s pump', 'engineering', 'analysis', 'The pump is still being drawn.'),
    item('A sketch of a new tap is changed, so that it needs one casting less', 'engineering', 'analysis', 'The change is made on the sketch.'),
    item('The functions of a planned scooter are listed before a part is chosen', 'engineering', 'analysis', 'The scooter exists as a plan only.'),
    item('A new pen is planned with the cap of an old one, before any tool is bought', 'engineering', 'analysis', 'The pen is still being planned.'),
  ],
});

type Exercise = 'old' | 'new' | 'family' | 'rival';
const exercise = classifyTemplate<Exercise>({
  id: 'K03.which-kind-of-exercise',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    old: { label: 'On an existing product', means: 'This exercise studies one product that the firm already sells.' },
    new: { label: 'On a new product', means: 'This exercise looks at a product before it is made.' },
    family: { label: 'On a family of products', means: 'This exercise carries one idea over to all products that share a part.' },
    rival: { label: 'On a competing product', means: 'This exercise studies what others make, to learn from it.' },
  },
  ask: 'On what is this value exercise carried out?',
  hints: ['One product of today, a plan, all products that share a part, or the product of another firm?'],
  items: [
    item('A maker of cookers studies the handle of the one cooker it has sold for eight years.', 'old', 'family', 'One product of today is studied.'),
    item('A team meets because the firm’s best-known clock no longer earns a profit.', 'old', 'rival', 'The clock is sold already, and it alone is studied.'),
    item('The firm’s only wheelbarrow is gone through from the grip to the wheel.', 'old', 'family', 'There is one product, and it is on sale.'),
    item('Complaints about a sewing machine lead to a study of its cover.', 'old', 'new', 'The machine is with its buyers already.'),
    item('Before a new hospital bed is made, a team weighs what each of its planned parts will do.', 'new', 'old', 'The bed exists on paper only.'),
    item('The drawing of a rice cooker, to be sold from next year, is gone through for needless parts.', 'new', 'old', 'The study comes before the first piece is made.'),
    item('A team sits with the designers while a first model of a stroller is built of wood.', 'new', 'old', 'The stroller is still being developed.'),
    item('For a planned bus shelter, four ways of holding the roof are priced.', 'new', 'family', 'Nothing has been built yet.'),
    item('A clip found for one fan is tried in all eleven fans of the firm.', 'family', 'old', 'One idea is carried over to all products of the same kind.'),
    item('A maker of taps replaces the same seal in its whole range at once.', 'family', 'old', 'The whole range shares the part, and the idea.'),
    item('What was learnt on the door of a small fridge is used on the doors of the four larger ones.', 'family', 'new', 'The idea moves across the family.'),
    item('One box size is found that fits all six lamps of a firm.', 'family', 'old', 'All products that need a box gain by it.'),
    item('A maker of hair dryers takes four dryers of other firms apart and lays the parts side by side.', 'rival', 'family', 'Products of other firms are studied.'),
    item('Engineers ask how a rival’s kettle does without a second seal.', 'rival', 'old', 'The solution of another firm is studied.'),
    item('A chair maker prices each piece of the best foreign chair.', 'rival', 'new', 'The study is about a product of another maker.'),
    item('A lock from the leader of the trade is opened, to see why it has fewer springs.', 'rival', 'old', 'A competing product teaches the team.'),
  ],
});

// ---------------------------------------------------------------- c7: phases

type Phase = 'start' | 'facts' | 'work' | 'ideas' | 'weigh' | 'choose' | 'carry';
const PHASES: Sorted<Phase>[] = [
  placed('start', 'facts', 'A product is chosen for study, and five people from buying, design, works, costing and sales are named.', 'The team and the object of the study are settled.', 'work', 'choose'),
  placed('start', 'facts', 'The head picks the garden pump, as it sells well and earns little, and asks an engineer to lead a team.', 'The project is set up.', 'work', 'choose'),
  placed('facts', 'work', 'The team collects drawings, prices, quantities and complaints for the pump.', 'All that is known is gathered first.', 'start'),
  placed('facts', 'work', 'Costs of each part, scrap figures and letters from buyers are put on one table.', 'The team gathers information.', 'start'),
  placed('work', 'facts', 'For each part the team writes two words: “holds cover”, “seals water”, “shows level”.', 'The function of each part is named.', 'ideas'),
  placed('work', 'weigh', 'The team parts what the lamp is bought for from what only helps, and sets the cost of each beside it.', 'Functions are sorted and costed.', 'facts'),
  placed('ideas', 'weigh', 'For half an hour everybody calls out ways to hold a cover. Nobody may say “impossible”.', 'Ideas are collected without judging.', 'choose', 'work'),
  placed('ideas', 'weigh', 'The walls fill with 60 slips: glue, clip, magnet, thread, one piece in place of two.', 'Many ways to serve the function are sought.', 'choose', 'work'),
  placed('weigh', 'choose', 'Of 60 ideas, 6 are tested for strength, and the cost of each is estimated.', 'Ideas are held against function and cost.', 'ideas', 'carry'),
  placed('weigh', 'choose', 'The clip is priced at ₹ 4 and pulled until it breaks, and so are the magnet and the glue.', 'The ideas are tried and costed.', 'ideas', 'carry'),
  placed('choose', 'weigh', 'After all tests, the team settles on the clip and writes a proposal to the head.', 'One of the tested ideas is taken.', 'carry', 'ideas'),
  placed('choose', 'weigh', 'Three ideas have passed. The team takes the one with the lowest cost for the full function.', 'The best of the tested ideas is chosen.', 'carry', 'ideas'),
  placed('carry', 'choose', 'The new drawing goes to the works, old stock is used up, and savings are reported each month.', 'The change is made and followed up.', 'weigh', 'facts'),
  placed('carry', 'choose', 'The supplier gets the new order, fitters are trained, and after a quarter the real cost is compared with the promise.', 'The idea is put to work and checked.', 'weigh', 'facts'),
];
const phases = sortTemplate<Phase>({
  id: 'K03.which-phase-of-value-analysis',
  conceptId: 'c7',
  difficulty: 'medium',
  items: PHASES,
  cats: {
    start: { label: 'Origination', means: 'Origination picks the product and sets up the team.' },
    facts: { label: 'Information', means: 'Information gathers drawings, costs, quantities and complaints.' },
    work: { label: 'Functional analysis', means: 'Functional analysis asks what each part does, and what this costs.' },
    ideas: { label: 'Innovation', means: 'Innovation collects many ideas without judging them.' },
    weigh: { label: 'Evaluation', means: 'Evaluation tests the ideas and puts a cost on them.' },
    choose: { label: 'Choice', means: 'Choice takes the best of the tested ideas and proposes it.' },
    carry: { label: 'Implementation and follow-up', means: 'Implementation makes the change and checks what it has brought.' },
  },
  ask: 'Which phase of a value analysis is this?',
  hints: ['Setting up, gathering, asking what it does, collecting ideas, testing, taking one, or carrying it out?'],
});

const RULES: Fact[] = [
  fact('In a value analysis, ideas are collected before they are judged.', 'In a value analysis, each idea is judged as soon as it is spoken.', 'If ideas are attacked at once, people stop having them.'),
  fact('A value analysis needs people from several departments.', 'A value analysis is best done by the cost office alone.', 'The buyer knows other suppliers, the fitter knows the trouble, and the seller knows the user.'),
  fact('The functions of a part are named before ideas are sought in a value analysis.', 'Ideas are sought in a value analysis before anybody asks what a part does.', 'Only when the task is clear can one look for other ways to do it.'),
  fact('A value analysis must not lower quality, reliability or ease of repair below what the user needs.', 'A value analysis may lower ease of repair, as this shows only after the sale.', 'What the user needs after the sale is a part of the function.'),
  fact('A value analysis is finished only when the change has been made and its savings checked.', 'A value analysis is finished with the proposal to the head.', 'Many good proposals die in a drawer.'),
  fact('The cheapest idea is not always the one to choose in a value analysis.', 'The cheapest idea is always the one to choose in a value analysis.', 'It must first serve the full function.'),
  fact('A value analysis pays most for parts with a high yearly cost.', 'A value analysis pays most for parts that are bought once a year in small number.', 'The study costs time. It must be earned by a saving on many units.'),
  fact('Value engineering can save more than value analysis, as tools have not yet been bought.', 'Value analysis can save more than value engineering, as tools have already been bought.', 'On the drawing board a change costs a line. Later it costs tools, stock and time.'),
  fact('An idea that failed for one product may serve another product of the family.', 'An idea that failed for one product should be thrown away.', 'A note of all ideas is worth keeping. Conditions differ from product to product.'),
  fact('The brief for a value analysis may set a target, such as 15% less cost for the same function.', 'The brief for a value analysis may not name any target.', 'A clear and bold target keeps a team from being content with small change.'),
];
const rules = statementsTemplate({ id: 'K03.three-statements-on-value-analysis', conceptId: 'c7', difficulty: 'complex', about: 'how a value analysis is carried out', facts: RULES, hints: ['Team, facts, functions, ideas, tests, choice, follow-up: what belongs where?'] });

// ---------------------------------------------------------------- c8: judging an idea

export const IDEAS: Scene[] = [
  scene('The cover of a water meter is held by four brass screws at ₹ 3 each. Meters are read from outside and never opened. A team finds glue for ₹ 1. An inspector must be able to open 1 meter in 1,000, and breaks the cover then, which costs ₹ 200. Which way is best?',
    'Glue: it costs ₹ 1.20 a meter with the broken covers', '₹ 200 ÷ 1,000 = ₹ 0.20 for each meter. ₹ 1.20 against ₹ 12.',
    ['Screws: with glue, each opening costs ₹ 200', 'Did not spread the ₹ 200.', 'Only 1 meter in 1,000 is opened.'],
    ['Screws: brass looks better than glue', 'Judged by looks.', 'The task is to hold the cover, and nobody looks at the screws.'],
    ['Two screws and glue, to be safe', 'Paid twice for one function.', 'The glue alone holds the cover.']),
  scene('A team can save ₹ 6 on a fire extinguisher by a valve that opens in 97 of 100 cases. The present valve opens in all cases. What should the team decide?',
    'Reject it: the valve would fail at its main task', 'An extinguisher is bought for one moment. A value analysis may not touch this.',
    ['Accept it, as 97 of 100 is a good figure', 'Judged by the figure and not by the function.', 'In 3 of 100 fires the user would stand without help.'],
    ['Accept it, and pay damages for the other 3', 'Set money against lives.', 'The function comes before the saving.'],
    ['Accept it for cheap models only', 'Split the users into two classes.', 'Those who buy a cheap model need it to open as well.']),
  scene('An idea saves ₹ 5 on a hinge. The firm makes 2,000 hinges a year. New tools cost ₹ 45,000, and the hinge will be replaced in three years. What is right?',
    'It loses ₹ 15,000 over the three years', '3 × 2,000 × ₹ 5 = ₹ 30,000, against ₹ 45,000.',
    ['It saves ₹ 30,000 over the three years', 'Forgot the tools.', 'They cost ₹ 45,000.'],
    ['It saves ₹ 10,000 a year, so it should be done', 'Forgot the tools and the short time.', 'Three years at ₹ 10,000 do not pay for ₹ 45,000.'],
    ['It loses ₹ 35,000 over the three years', 'Counted the saving of one year only.', 'The hinge is made for three more years.']),
  scene('Buyers of a wedding album pay ₹ 700 more for a cover of real silk. A cotton cover would cost ₹ 300 less and last longer. An engineer calls the silk “a waste, as it does nothing”. What does the engineer overlook?',
    'The silk has esteem value, and buyers pay for it', 'It costs ₹ 300 more and brings ₹ 700.',
    ['Cotton does not protect the pictures', 'Added a fact.', 'The case says that cotton even lasts longer.'],
    ['Silk is cheaper than cotton in the end', 'Went against the figures.', 'The silk costs ₹ 300 more.'],
    ['An album has no use value at all', 'Mixed up the kinds of value.', 'It keeps the pictures together. The pride in it comes on top.']),
  scene('A cheaper bearing saves the maker of a grinder ₹ 40. It must be replaced each year in place of every third year. Each change costs the user ₹ 150. The grinder is used for six years. How does the value change for the user, if the price stays the same?',
    'It falls: four more changes cost the user ₹ 600', 'Changes in six years, the last falling on the end of use: 5 in place of 1. 4 × ₹ 150 = ₹ 600.',
    ['It stays the same, as the price stays the same', 'Looked at the price only.', 'Repairs belong to the cost of owning the grinder.'],
    ['It rises by ₹ 40', 'Gave the user the saving of the maker.', 'The maker keeps the ₹ 40, as the price stays the same.'],
    ['It falls by ₹ 40', 'Took the saving for the harm.', 'The harm comes from the changes, at ₹ 150 each.']),
  scene('A pump has 40 parts. Three of them, the casing, the motor and the shaft, make up 80% of its cost. A team starts with the 25 washers “because there are so many”. Which advice is right?',
    'Start with the parts that carry most of the cost', 'A saving of 5% on the three brings as much as a saving of 20% on all other 37 parts.',
    ['Go on: many parts give many savings', 'Counted parts in place of rupees.', 'All other 37 parts together make up 20% of the cost.'],
    ['Study all 40 parts at the same time', 'Spread the effort evenly.', 'The time of the team is best spent where the money is.'],
    ['Start with the cheapest part, as nobody will miss it', 'Chose the smallest gain.', 'Even without it, hardly anything would be saved.']),
  scene('An idea for a chair would save ₹ 30. The sales head says: “We tried this in 2015, and it does not work.” The idea has not been tested with today’s glue. What should the team do in the evaluation phase?',
    'Test it with today’s glue and put a cost on it', 'What failed with an old material may work with a new one. A test decides, and not a memory.',
    ['Drop it, as the sales head knows best', 'Took a memory for a proof.', 'The glue has changed since then.'],
    ['Put it into production at once', 'Left out the test.', 'Nobody knows yet whether it holds.'],
    ['Look for a sales head who agrees', 'Made it a matter of persons.', 'A test settles the matter.']),
  scene('Two ideas for a kettle lid pass all tests. Idea A costs ₹ 9. Idea B costs ₹ 11 and lets the user open the lid with one hand. In a test, buyers would pay ₹ 5 more for this. Which idea gives the firm more?',
    'Idea B, by ₹ 3 a kettle', '₹ 5 more comes in for ₹ 2 more. ₹ 5 − ₹ 2 = ₹ 3.',
    ['Idea A, by ₹ 2 a kettle', 'Looked at the cost alone.', 'B does more, and buyers pay for it.'],
    ['Both the same, as both pass the tests', 'Stopped at the least that is needed.', 'B offers a further function with a price.'],
    ['Idea B, by ₹ 5 a kettle', 'Forgot the higher cost of B.', 'B costs ₹ 2 more than A.']),
  scene('A firm finds a clip that replaces six screws in its smallest radio. It sells nine radios with the same kind of cover. What should come next?',
    'Trying the clip in the other eight radios too', 'One idea can serve the whole family at little further cost.',
    ['A new study for each of the eight, from the start', 'Did the same work eight times.', 'The question and the answer are known. Only the fit has to be tried.'],
    ['Nothing, as the study was about the smallest radio', 'Left most of the gain on the table.', 'The other covers are of the same kind.'],
    ['Six screws for the smallest radio as well as the clip', 'Paid twice.', 'The clip replaces the screws.']),
  scene('For the lid of a jar, a firm pays ₹ 7. A simple lid with the same seal is on the market for ₹ 3. The buyer says: “Ours has four colours.” Tests with shoppers show that nobody notices the colours. What does the difference of ₹ 4 stand for?',
    'Cost without function: it can be saved', 'The seal is the function. The colours are neither used nor noticed.',
    ['Esteem value: it should be kept', 'Took colours for pride.', 'Nobody notices them, so nobody is proud of them.'],
    ['Use value: it should be kept', 'Took colours for a use.', 'The cheap lid seals as well.'],
    ['Exchange value: shoppers pay for it', 'Assumed a higher price.', 'Shoppers do not even notice the colours.']),
  scene('A new handle would make a saw 20% easier to use and cost ₹ 24 more. The saw costs ₹ 160 to make today. How does its value, as function for its cost, change?',
    'It rises, as function gains 20% and cost 15%', '₹ 24 ÷ ₹ 160 = 15%. 1.20 ÷ 1.15 is above 1.',
    ['It falls, as the saw costs more', 'Looked at the cost alone.', 'The function gains by more.'],
    ['It stays the same, as both go up', 'Did not compare the two rates.', '20% is more than 15%.'],
    ['It rises by 35%', 'Added the two rates.', 'Function is divided by cost: 1.20 ÷ 1.15, or about 4%.']),
  scene('A maker of ladders wants to use thinner steel. The law asks that a rung carries 150 kg. The present rung carries 400 kg, and the thinner one 230 kg. The user’s hand book promises 200 kg. What follows?',
    'The thinner rung serves: it carries more than is asked for', 'It meets the law and the promise with room to spare. The rest of the strength was paid for and never used.',
    ['The present rung must stay, as stronger is always better', 'Took more for better.', 'Strength that nobody needs has a cost and no value.'],
    ['A rung for 160 kg would do, as the law asks for 150 kg', 'Forgot the promise to the user.', 'The hand book promises 200 kg.'],
    ['No rung may be changed, as ladders are dangerous', 'Refused to look.', 'The test shows that the thinner rung is safe.']),
];
const ideas = sceneTemplate({ id: 'K03.is-the-idea-worth-it', conceptId: 'c8', difficulty: 'complex', scenes: IDEAS, hints: ['Does it serve the full function? What does it cost, once and over its life, for maker and user?'] });

export const wordTemplates: Template[] = [trueChain, step, kinds, match, when, worth, looks, ratio, exercise, phases, rules, ideas, kindsTf].map((t) => twoMarks(t as Template));
