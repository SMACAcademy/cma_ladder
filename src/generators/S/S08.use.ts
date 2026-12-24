/** S08 templates, second half: from the matrix to strategies (c5), benefits and dangers (c6), the analysis of an industry (c7). */
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S06.kit';

// ---------------------------------------------------------------- c5

type Pair = 'SO' | 'ST' | 'WO' | 'WT';
export const PAIR_ITEMS = [
  item<Pair>('A clinic with excellent eye doctors opens a department for old people, whose number is growing.', 'SO', 'ST', 'Good doctors (inside) meet a growing need (outside).'),
  item<Pair>('A boat builder known for light hulls builds boats for the new sport of lake rowing.', 'SO', 'WO', 'A known skill is put to use in a growing sport.'),
  item<Pair>('A dairy with the best cooling trucks in the state takes on the delivery of vaccines, which many towns now ask for.', 'SO', 'ST', 'The trucks are its own. The new demand comes from outside.'),
  item<Pair>('A school with strong music teachers offers evening classes, as more grown-ups wish to learn an instrument.', 'SO', 'WO', 'Good teachers meet a new wish.'),
  item<Pair>('A baker loved for its bread uses its good name against a chain that undercuts it: “Baked here since 1961”.', 'ST', 'SO', 'A good name is the weapon against a cheap rival.'),
  item<Pair>('A press with large cash reserves buys paper for two years ahead, as prices threaten to double.', 'ST', 'WT', 'Its own reserves protect it from a danger in the market.'),
  item<Pair>('A maker of steel pipes with a fine laboratory develops a pipe that lasts longer than the plastic pipes that are driving it out.', 'ST', 'SO', 'Its research is set against a substitute.'),
  item<Pair>('A hotel with very loyal guests gives them a yearly card before a new hotel opens across the road.', 'ST', 'WT', 'Loyal guests are its strength, and the new hotel is the danger.'),
  item<Pair>('Tourists from abroad come in growing numbers, but no guide of the firm speaks a foreign language. The firm starts language courses.', 'WO', 'SO', 'A gap is closed so that a chance can be used.'),
  item<Pair>('Farmers ask for drip pipes, but the workshop is too small. It leases a hall next door.', 'WO', 'SO', 'The lack of space stands between the firm and the demand.'),
  item<Pair>('Buyers now order by phone, and a cloth shop has no page for it. It joins hands with a firm that runs such pages.', 'WO', 'WT', 'A partner makes up for what the shop lacks, and so it can win the new orders.'),
  item<Pair>('A new road opens a hill region, but a bus firm has no small buses. It borrows money to buy six.', 'WO', 'ST', 'The missing buses are its weakness, the road is the chance.'),
  item<Pair>('A mill with old looms and high costs faces cheap imports. It gives up plain cloth and closes one of its two halls.', 'WT', 'ST', 'It cuts back where weakness and danger meet.'),
  item<Pair>('A magazine with few readers and no reserves sees its advertisers move to the internet. It merges with a stronger magazine.', 'WT', 'WO', 'A weak firm seeks shelter from a danger.'),
  item<Pair>('A chemical works with poor filters expects much stricter rules on smoke. It stops its dirtiest product before the rules arrive.', 'WT', 'ST', 'It gives up what is weak just where the danger will strike.'),
  item<Pair>('A grocer with a dark shop and dear goods hears that a chain will open nearby. The grocer sells the shop and keeps only the market stall.', 'WT', 'WO', 'The step limits the damage where a weak point meets a threat.'),
];
const pair = classifyTemplate<Pair>({
  id: 'S08.which-combination', conceptId: 'c5', difficulty: 'medium', items: PAIR_ITEMS,
  cats: {
    SO: { label: 'Strength used for an opportunity', means: 'Here something that the firm is good at is put to use for a chance outside.' },
    ST: { label: 'Strength used against a threat', means: 'Here something that the firm is good at protects it from a danger outside.' },
    WO: { label: 'Weakness reduced for an opportunity', means: 'Here the firm closes a gap of its own in order to use a chance outside.' },
    WT: { label: 'Weakness and threat limited', means: 'Here the firm cuts back, merges or withdraws, because a weak point meets a danger.' },
  },
  ask: 'Which cells of its SWOTC matrix does the firm join in this strategy?',
  hints: ['Look for the point inside the firm first: is it good or bad? Then look at the point outside.'],
});

export const PAIRS: Fact[] = [
  fact('A strategy should use strengths to take opportunities.', 'A strategy should save strengths and leave opportunities to others.', 'This is where a firm has the best chance to do better than its rivals.'),
  fact('A strength can be used to defend a firm against a threat.', 'A strength is of no help against a threat.', 'Loyal buyers, for example, soften the blow of a cheaper rival.'),
  fact('A weakness that stands in the way of an opportunity may be worth removing.', 'A weakness that stands in the way of an opportunity must always be accepted.', 'Training, new equipment or a partner can open the way.'),
  fact('Where a weakness meets a threat, a firm may cut back, merge or withdraw.', 'Where a weakness meets a threat, a firm should always expand.', 'Expansion on weak ground in the face of danger can cost everything.'),
  fact('One firm can follow several of the four combinations at the same time.', 'One firm can follow only one of the four combinations.', 'It may expand where it is strong and withdraw where it is weak.'),
  fact('A partner can make up for a weakness.', 'A partner can take over only the strengths of a firm.', 'A maker without shops may join hands with a chain that has them.'),
  fact('A strategy drawn from the matrix must still fit the mission and the objective.', 'A strategy drawn from the matrix replaces the mission and the objective.', 'A chance that leads the firm away from its aims may be no chance for it.'),
  fact('A firm can build new strengths for an opportunity that has just appeared.', 'A firm can use only the strengths that it has today.', 'If it uses only what it has, it may miss the best chances of tomorrow.'),
  fact('To match strengths with opportunities means to look for chances that suit what the firm does well.', 'To match strengths with opportunities means to write them in the same cell.', 'The cells stay apart. The strategy joins them.'),
  fact('The most attractive opportunity is of little use to a firm that cannot take it.', 'The most attractive opportunity is right for every firm.', 'Without money, skills or time the firm will lose it to a better-placed rival.'),
  fact('To convert a weakness means to turn it into something that no longer hurts, or even helps.', 'To convert a weakness means to move it to the outer cells.', 'A small workshop, for example, can sell itself as one that knows each customer.'),
  fact('Strategies from the matrix should be compared before one is chosen.', 'The first strategy that comes out of the matrix should be carried out.', 'Several combinations are possible, and money and time are limited.'),
];
const pairStatements = statementsTemplate({ id: 'S08.statements-on-combining-cells', conceptId: 'c5', difficulty: 'complex', about: 'the way from the SWOTC matrix to a strategy', facts: PAIRS, hints: ['Inside and outside are joined. What can a firm do with a strength, and what with a weakness?'] });

export const BEST: Scene[] = [
  scene('Surya Stoves: skilled tinsmiths (S), no money for advertising (W), a city programme that hands out clean stoves to 50,000 homes (O), dearer tin (T). Which strategy uses the matrix best?',
    'Offer the city a well-made stove for its programme', 'The skill meets a large demand, and the city needs no advertising to find a supplier.',
    ['Start a large advertising campaign in all newspapers', 'Built on a weakness.', 'There is no money for it, and the city programme does not depend on it.'],
    ['Buy tin for five years, as it is becoming dearer', 'Saw the threat alone.', 'It ties up money that the firm does not have and brings no order.'],
    ['Train the tinsmiths as salespeople for the shops', 'Gave the strength away.', 'Their skill is needed for the stoves.']),
  scene('Neela Ferries: safe old boats (S), only one route (W), more tourists each year (O), a bridge beside its route in two years (T). Which strategy fits best?',
    'Run trips for tourists on its safe boats', 'What the firm has serves the growing demand, and it no longer depends on the route beside the bridge.',
    ['Lower the fare on the old route to beat the bridge', 'Fought where the threat is strongest.', 'Hardly anyone will wait for a boat beside an open bridge.'],
    ['Order faster boats to double the trips on the route', 'Expanded where the danger will strike.', 'In two years the route will be empty.'],
    ['Wait for the bridge and then see who still comes', 'Put off the decision.', 'Two years are enough to change, if the firm begins now.']),
  scene('Tara Toys: fine wooden toys (S), high unit cost (W), parents who look for toys without plastic (O), cheap plastic toys from abroad (T). Which strategy fits best?',
    'Sell to these parents and speak about the wood', 'The strength is just what a growing group of buyers wants, and there the price counts less.',
    ['Cut prices below those of the plastic toys', 'Fought with the weakest weapon.', 'With high unit costs a price war is lost before it begins.'],
    ['Change over to plastic to bring the cost down', 'Threw the strength away.', 'The firm would become one more maker of what others make more cheaply.'],
    ['Ask for a law that forbids toys from abroad', 'Left the solution to others.', 'It is not in the hands of the firm, and it uses no strength.']),
  scene('Omega Tutors: good lesson films (S), few branches (W), pupils in villages with new internet links (O), a chain that opens branches in every town (T). Which strategy fits best?',
    'Teach village pupils through its films', 'The films reach pupils without branches, and the chain cannot follow at once.',
    ['Open as many branches as the chain does', 'Took the rival’s way with fewer means.', 'Branches are its weakness and the strength of the chain.'],
    ['Stop making films and train more teachers for halls', 'Gave the strength away.', 'The films are what sets it apart.'],
    ['Leave the villages to others, as it has no branch there', 'Overlooked that the film needs no branch.', 'Just because it lacks branches, this chance suits it.']),
  scene('Kedar Knits: loyal buyers in cold towns (S), one old machine (W), no new demand in sight (O: none), a rival with half the price (T). Which strategy fits best?',
    'Hold its loyal buyers with service and repairs', 'Its one strength protects it where the rival has only a low price.',
    ['Enter four new states at the same time', 'Expanded without a chance and without means.', 'There is no new demand, and one old machine cannot supply it.'],
    ['Go below the price of the rival at any cost', 'Fought with the weakest weapon.', 'With an old machine the firm would lose money on each piece.'],
    ['Change its name, so that the rival cannot find it', 'Threw the strength away.', 'The loyal buyers would not find it either.']),
  scene('Mitra Motors repairs cars: clever mechanics (S), no knowledge of electric cars (W), electric cars spread quickly (O and T). Which strategy fits best?',
    'Send its mechanics to courses on electric cars', 'The weakness is removed just where the future lies, and clever people learn fast.',
    ['Advertise that it repairs petrol cars only', 'Tied itself to what is going out of use.', 'Each year fewer cars would come.'],
    ['Take on electric cars at once and learn by doing', 'Used the chance without removing the weakness.', 'Mistakes with high voltage are dangerous and ruin its name.'],
    ['Hope that electric cars turn out to be a fashion', 'Took a wish for a strategy.', 'The matrix says that they are spreading quickly.']),
  scene('Deepa Dairy: cooling trucks half empty on the way back (S: free space), weak sales in the city (W), hill farmers who seek a way to bring berries to the city (O), dear fuel (T). Which strategy fits best?',
    'Carry the berries of the farmers on its way back', 'Free space meets a need, brings income and spreads the dear fuel over more goods.',
    ['Sell the trucks, as they run half empty', 'Took unused strength for a burden.', 'Without trucks it could not bring its milk to the city.'],
    ['Drive less often, so that it saves on fuel', 'Saw the threat alone.', 'Milk spoils, and customers would leave.'],
    ['Raise the price of milk to pay for the fuel', 'Put a weak point under more pressure.', 'Its sales in the city are weak already.']),
  scene('Lila Lamps: weak brand (W), old stock (W), no reserves (W), a price war among three giants (T). A buyer offers a fair price for the lamp business, and the firm’s candle business earns well. Which strategy fits best?',
    'Sell the lamps and put its strength into candles', 'Where only weakness meets danger, an orderly retreat saves means for a better field.',
    ['Borrow all it can and join the price war', 'Took courage for strategy.', 'Without brand or reserves it cannot outlast three giants.'],
    ['Close the candles to have more time for lamps', 'Gave up the wrong business.', 'The candles earn well.'],
    ['Go on as before until the price war is over', 'Hoped that time alone would help.', 'Without reserves it will be the first to fall.']),
  scene('Rupa Rice: excellent short-grain rice (S), unknown abroad (W), a sushi fashion in ten countries (O), a drop in home prices (T). Which strategy fits best?',
    'Sell through a known trader in those countries', 'The partner makes up for the missing name, and the rice meets the new demand.',
    ['Sell more at home until its name is known abroad', 'Waited where prices are falling.', 'A name abroad does not grow from sales at home.'],
    ['Change to long-grain rice, as others grow it too', 'Threw the strength away.', 'The fashion asks for just the grain that the firm has.'],
    ['Print the word “sushi” on the bags sold at home', 'Used the fashion where it is not.', 'The demand has grown abroad, and home buyers cook other dishes.']),
  scene('Vidya Press: spare night shifts (S), no writers of its own (W), many schools that want small runs of their own books (O), digital books (T). Which strategy fits best?',
    'Print the schools’ own books at night', 'Spare shifts meet a demand for which the press needs no writers.',
    ['Hire twenty writers and publish its own novels', 'Built on a weakness.', 'It would be costly, and the schools’ wish would stay unanswered.'],
    ['Close at night for good to save on electric light', 'Took a spare strength for a cost only.', 'The idle hours are what makes the schools’ small runs possible.'],
    ['Wait until the schools have gone over to screens', 'Prepared for the threat by giving up.', 'The schools want books now.']),
  scene('Himal Honey: pure honey with test papers (S), small harvest (W), buyers frightened by news of false honey (O), a mite that kills bees (T). Which strategy fits best?',
    'Sell its small harvest as tested honey at a high price', 'The proof is worth most when buyers are afraid, and with a small harvest price counts for more than volume.',
    ['Mix in sugar syrup to make the harvest go further', 'Destroyed the strength.', 'It would become one of the sellers of false honey.'],
    ['Lower the price to win as many buyers as it can', 'Forgot how small the harvest is.', 'It would be sold out early and earn less.'],
    ['Say nothing about tests, as buyers are nervous', 'Hid the strength at the best moment.', 'Nervous buyers look for just this proof.']),
  scene('Ganga Glass: a furnace that runs well (S), sales to one drinks firm only (W), that firm is changing to tins (T), and cafés look for glass bottles for water (O). Which strategy fits best?',
    'Win cafés as buyers of bottles for water', 'The same furnace serves the new demand, and the firm no longer hangs on one buyer.',
    ['Give the drinks firm a discount so that it stays', 'Clung to the weakness.', 'The firm is changing its material, not its supplier. Dependence would stay.'],
    ['Stop the furnace until the drinks firm comes back', 'Took a trend for a pause.', 'Nothing suggests that it will come back.'],
    ['Buy a machine for tins to keep the drinks firm', 'Left its field for one buyer.', 'It would start as a beginner and still depend on a single firm.']),
];
const best = sceneTemplate({ id: 'S08.best-strategy-from-the-matrix', conceptId: 'c5', difficulty: 'complex', scenes: BEST, hints: ['Which plan uses the strength, meets the change outside, and does not lean on a weakness?'] });

// ---------------------------------------------------------------- c6

type Danger = 'long' | 'vague' | 'mixed' | 'biased';
export const DANGER_ITEMS = [
  item<Danger>('The team is proud of 94 entries. When asked for the most important three, it cannot agree.', 'long', 'vague', 'The list is so long that what matters is lost in it.'),
  item<Danger>('A paper of nine pages gives a broken door bell the same room as the loss of the largest customer.', 'long', 'mixed', 'Nothing has been weighed. Small and large stand side by side.'),
  item<Danger>('Each department has added all that came to its mind, and nobody has crossed out anything.', 'long', 'biased', 'Collecting has taken the place of thinking.'),
  item<Danger>('The matrix fills a whole wall. A visitor asks: “And what follows from it?” Nobody knows.', 'long', 'vague', 'A heap of points does not show where to act.'),
  item<Danger>('Under strengths stands “good management”. Nobody can say what it does better, or why.', 'vague', 'long', 'The words are so general that they explain nothing.'),
  item<Danger>('“We are strong in quality”, says the matrix. Which quality, and what causes it, is left open.', 'vague', 'mixed', 'The reasons behind the strength are missing.'),
  item<Danger>('The four cells read: “staff”, “costs”, “markets”, “politics”.', 'vague', 'long', 'Single words of this kind could stand in the matrix of any firm.'),
  item<Danger>('“Good location” is all that a hotel notes. For whom it is good, and compared with whom, is not said.', 'vague', 'biased', 'Without the reason, nobody can build on the point.'),
  item<Danger>('“Growing market” stands under strengths, and “our late deliveries” under threats.', 'mixed', 'vague', 'A point outside is entered as one inside, and the other way round.'),
  item<Danger>('A firm lists “rivals are asleep” as a strength of its own.', 'mixed', 'biased', 'What rivals do lies outside the firm. It would be an opportunity.'),
  item<Danger>('An old boiler of its own is noted as a threat, since it might burst one day.', 'mixed', 'vague', 'The boiler is inside the firm and can be replaced. It is a weakness.'),
  item<Danger>('A school enters “more families move here” under strengths, as it feels strong because of it.', 'mixed', 'biased', 'The move of families happens outside. It is an opportunity.'),
  item<Danger>('The director has signed the purchase of a hotel. The matrix is written afterwards and contains only what speaks for it.', 'biased', 'mixed', 'The tool serves to defend what has already been decided.'),
  item<Danger>('The head of sales fills in the matrix alone. Sales shine under strengths, and all weaknesses lie in production.', 'biased', 'long', 'The view of one person has shaped the picture.'),
  item<Danger>('A consultant who sells software finds one large weakness in every firm: its old software.', 'biased', 'vague', 'The interest of the writer colours the result.'),
  item<Danger>('Two threats that the owner does not like to hear about are taken out before the meeting.', 'biased', 'mixed', 'The matrix shows what is wanted and not what is.'),
];
const danger = classifyTemplate<Danger>({
  id: 'S08.which-danger', conceptId: 'c6', difficulty: 'medium', items: DANGER_ITEMS,
  cats: {
    long: { label: 'A long list without priorities', means: 'This danger is present when small and large points stand side by side and nobody has weighed them.' },
    vague: { label: 'Points too general to help', means: 'This danger is present when the entries do not say what exactly is meant, or why.' },
    mixed: { label: 'Inside and outside mixed up', means: 'This danger is present when a strength is taken for an opportunity, or a weakness for a threat.' },
    biased: { label: 'A view that serves the writer', means: 'This danger is present when the matrix mirrors one person’s position or defends a decision already made.' },
  },
  ask: 'Which danger of SWOTC analysis does this show most clearly?',
  hints: ['Too much, too general, in the wrong cell, or coloured?'],
});

export const LIMITS: Fact[] = [
  fact('SWOTC analysis is simple and costs little.', 'SWOTC analysis needs costly software and long training.', 'A few managers, a board and an afternoon are enough for a first round.'),
  fact('SWOTC analysis can be adapted to many situations.', 'SWOTC analysis can be used only by large makers of goods.', 'A clinic, a club or one single project can use the same four cells.'),
  fact('SWOTC analysis is a good starting point for deeper study.', 'SWOTC analysis makes any deeper study unnecessary.', 'It shows where to look. Tools such as the value chain then look for the reasons.'),
  fact('The simplicity of the matrix may hide how complex reality is.', 'The simplicity of the matrix proves that reality is simple.', 'A single word in a cell can stand for a tangle of causes.'),
  fact('An opportunity can carry a threat within it.', 'An opportunity is by its nature free of threats.', 'A dam brings cheap power and also the risk of a flood.'),
  fact('A matrix often mirrors the position of the people who made it.', 'A matrix is free of the views of the people who made it.', 'What a salesperson calls a strength may be a burden in the eyes of the works.'),
  fact('SWOTC analysis can be misused to defend a decision that has already been taken.', 'SWOTC analysis cannot be misused, as it has fixed cells.', 'Whoever picks the entries can steer the result.'),
  fact('SWOTC analysis does not by itself say which point matters most.', 'SWOTC analysis puts its points in order of importance by itself.', 'The cells only sort. Weighing is a task for the people who use them.'),
  fact('A look at present strengths alone may lead a firm to miss chances for which it must first learn something.', 'A look at present strengths alone shows a firm all of its chances.', 'New strengths can be built for new openings.'),
  fact('SWOTC analysis encourages people of different departments to talk with one another.', 'SWOTC analysis works only if departments do not talk with one another.', 'Each of them sees another part of the firm and its surroundings.'),
  fact('A matrix grows old as the firm and its surroundings change.', 'A matrix stays valid as long as the firm keeps its name.', 'It shows one moment. A threat of today may be gone next year.'),
  fact('SWOTC analysis helps to clear up what the real issues of a firm are.', 'SWOTC analysis serves to keep the issues of a firm from its managers.', 'To sort points into cells forces people to say what they mean.'),
];
const limits = factTemplate({ id: 'S08.true-of-benefits-and-limits', conceptId: 'c6', difficulty: 'medium', about: 'the benefits and limits of SWOTC analysis', facts: LIMITS, hints: ['Simple, cheap and flexible. But what does it not do?'] });
const limitsStatements = statementsTemplate({ id: 'S08.statements-on-its-limits', conceptId: 'c6', difficulty: 'complex', about: 'the benefits and limits of SWOTC analysis', facts: LIMITS, hints: ['What does the matrix do, and what is left to the people who use it?'] });
const limitsTf = tfTemplate({ id: 'S08.tf-benefits-and-limits', conceptId: 'c6', difficulty: 'medium', facts: LIMITS, hints: ['Would a careful user of the matrix agree?'] });

// ---------------------------------------------------------------- c7

type Whole = 'industry' | 'firm';
export const WHOLE_ITEMS = [
  item<Whole>('Nearly all makers of silk are close to the farms that breed the worms', 'industry', 'firm', 'It is an advantage that the whole silk trade shares.'),
  item<Whole>('Works all over the country run on old and hungry furnaces', 'industry', 'firm', 'It is a weakness of the trade and not of one works.'),
  item<Whole>('The country has ore enough for a hundred years of steel', 'industry', 'firm', 'All steel makers gain by it.'),
  item<Whole>('Trained welders are easy to find for every shipyard', 'industry', 'firm', 'Every shipyard can draw on them.'),
  item<Whole>('Loans are dear for all makers of sugar', 'industry', 'firm', 'It weakens the trade as a whole.'),
  item<Whole>('Tea from this country is known all over the world', 'industry', 'firm', 'The good name belongs to the whole tea trade.'),
  item<Whole>('Hotels of the hills suffer from bad roads', 'industry', 'firm', 'The bad roads trouble every hotel there.'),
  item<Whole>('Bicycle makers as a group spend hardly anything on research', 'industry', 'firm', 'It is a weakness of the trade.'),
  item<Whole>('Our own designers have won three prizes', 'firm', 'industry', 'The designers belong to one firm.'),
  item<Whole>('Our sales office answers letters after two weeks', 'firm', 'industry', 'It is a fault of a single firm.'),
  item<Whole>('We are the only maker with a repair shop in each district', 'firm', 'industry', 'It sets one firm apart from the rest of the trade.'),
  item<Whole>('Our plant stands beside the port, and the others do not', 'firm', 'industry', 'It is an advantage of one firm over the others.'),
  item<Whole>('Half of our loans have to be repaid next year', 'firm', 'industry', 'It is the burden of one firm.'),
  item<Whole>('Our rivals pay less for the same steel than we do', 'firm', 'industry', 'It compares one firm with the others.'),
  item<Whole>('Two of our four directors will retire in May', 'firm', 'industry', 'It touches one firm only.'),
  item<Whole>('We alone hold the licence for the new dye', 'firm', 'industry', 'The licence belongs to one firm.'),
];
const whole = pickTemplate<Whole>({
  id: 'S08.pick-industry-or-firm', conceptId: 'c7', difficulty: 'easy', items: WHOLE_ITEMS,
  cats: {
    industry: { label: 'Industry', means: 'It holds for the trade as a whole.', chosen: 'Took a point of the whole trade for one of a single firm.' },
    firm: { label: 'Firm', means: 'It sets one firm apart from others.', chosen: 'Took a point of a single firm for one of the whole trade.' },
  },
  asks: { industry: 'Which of these belongs in the SWOTC analysis of a **whole industry**?', firm: 'Which of these belongs in the SWOTC analysis of a **single firm** and not in that of its industry?' },
  hints: ['Does the point hold for all firms of the trade, or for one of them?'],
});

export const INDUSTRY: Fact[] = [
  fact('A SWOTC analysis can be made for a whole industry.', 'A SWOTC analysis cannot be made for a whole industry.', 'The inner cells then hold what its firms have in common, and the outer cells what acts on all of them.'),
  fact('A strength of an industry is shared by most of its firms.', 'A strength of an industry belongs to its largest firm only.', 'What only one firm has belongs in the analysis of that firm.'),
  fact('A strength shared by the whole industry does not set one firm of it apart.', 'A strength shared by the whole industry gives each firm a lead over the others.', 'It may help the trade against imports or substitutes, but not one firm against its neighbour.'),
  fact('Rich ore in the country is a strength of its steel industry.', 'Rich ore in the country is a threat to its steel industry.', 'All steel makers have their main input nearby.'),
  fact('Low use of steel per person can be an opportunity for the steel industry of a growing country.', 'Low use of steel per person proves that a steel industry has no future.', 'As the country builds more, use can rise for many years.'),
  fact('Lighter metals and plastics are a threat to the steel industry.', 'Lighter metals and plastics are a strength of the steel industry.', 'They are substitutes that come from other trades.'),
  fact('Cheap imports sold below cost are a threat to an industry.', 'Cheap imports sold below cost are a weakness inside an industry.', 'They come from abroad. A weakness would be the high cost of its own works.'),
  fact('Outdated works all over an industry are a weakness of the industry.', 'Outdated works all over an industry are a threat from outside.', 'They lie within the industry and can be renewed by it.'),
  fact('The analysis of an industry helps a firm to see chances and dangers that it shares with its rivals.', 'The analysis of an industry shows a firm in what it is better than its rivals.', 'For that comparison the firm needs an analysis of its own.'),
  fact('A firm can be strong in a weak industry.', 'All firms of a weak industry are weak.', 'One mill with new looms may do well among a hundred old ones.'),
  fact('Investors and governments also use the analysis of an industry.', 'Only the largest firm of an industry may use the analysis of that industry.', 'It helps to decide where money or support will do most good.'),
  fact('The analysis of a firm should be read together with that of its industry.', 'The analysis of a firm makes sense only if its industry is left aside.', 'The outer cells of both have much in common, and the inner ones show how the firm differs.'),
];
const industry = factTemplate({ id: 'S08.true-of-an-industry', conceptId: 'c7', difficulty: 'medium', about: 'the SWOTC analysis of an industry', facts: INDUSTRY, hints: ['What all firms of a trade share, and what acts on all of them.'] });

export const useTemplates: Template[] = atTwoMarks([pair, pairStatements, best, danger, limits, limitsStatements, limitsTf, whole, industry]);
