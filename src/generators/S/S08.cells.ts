/** S08 templates, first half: the cells of the matrix (c1), the steps (c2), strengths and weaknesses (c3), opportunities and threats (c4). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { pickFirm, rupees } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, missingTemplate, pickTemplate, scene, sceneTemplate, sorted, statementsTemplate, type Category, type Fact, type Scene, type Sorted } from './S06.kit';

// ---------------------------------------------------------------- c1

export type Cell = 'S' | 'W' | 'O' | 'T';
export const CELLS: Record<Cell, Category> = {
  S: { label: 'Strengths', means: 'A strength lies inside the firm: something that it has or does better than others.' },
  W: { label: 'Weaknesses', means: 'A weakness lies inside the firm: something that it lacks or does worse than others.' },
  O: { label: 'Opportunities', means: 'An opportunity lies outside the firm: a change around it that it could put to good use.' },
  T: { label: 'Threats (challenges)', means: 'A threat, or challenge, lies outside the firm: a change around it that could harm it.' },
};
export const ENTRIES: Sorted<Cell>[] = [
  sorted('S', 'O', 'Our bakers have worked with us for eleven years on average', 'A bakery notes: our bakers have worked with us for eleven years on average.', 'Experienced people of its own are something that the firm has.'),
  sorted('S', 'O', 'We hold the patent on a tap that never drips', 'A maker of taps notes: we hold the patent on a tap that never drips.', 'The patent belongs to the firm.'),
  sorted('S', 'O', 'We deliver in two days, while others need five', 'A tile maker notes: we deliver in two days, while others need five.', 'The firm does something better than its rivals.'),
  sorted('S', 'T', 'We have no debts and cash for two years', 'A clinic notes: we have no debts and cash for two years.', 'Its sound finances are its own.'),
  sorted('S', 'O', 'Three out of four guests come back to us', 'A hotel notes: three out of four guests come back to us.', 'Loyal guests are a result of its own work and an asset that it has.'),
  sorted('W', 'T', 'Our ovens stop twice a week', 'A biscuit maker notes: our ovens stop twice a week.', 'The ovens are its own, and it could replace them.'),
  sorted('W', 'T', 'Only the founder knows how the accounts work', 'A printing house notes: only the founder knows how the accounts work.', 'The gap lies in its own organisation.'),
  sorted('W', 'T', 'We depend on one product for all our sales', 'A soap firm notes: we depend on one product for all our sales.', 'The narrow range is the result of its own choices.'),
  sorted('W', 'O', 'We have no shop in the south', 'A shoe maker notes: we have no shop in the south.', 'It is something that the firm lacks today. Whether the south is a good market is another question.'),
  sorted('W', 'T', 'Our costs per lamp are higher than those of others', 'A lamp maker notes: our costs per lamp are higher than those of others.', 'The high costs arise in its own works.'),
  sorted('O', 'S', 'More and more schools want solar lamps', 'A lamp maker notes: more and more schools want solar lamps.', 'The demand comes from outside. The firm has still to use it.'),
  sorted('O', 'S', 'A large rival is leaving our region', 'A courier notes: a large rival is leaving our region.', 'The change happens around the firm and leaves customers free.'),
  sorted('O', 'S', 'The state pays half the price of drip pipes', 'A pipe maker notes: the state pays half the price of drip pipes to farmers.', 'It is a decision of the state that can bring buyers.'),
  sorted('O', 'S', 'A new road brings tourists into the valley', 'A guest house notes: a new road brings tourists into the valley.', 'The road was built by others and opens a chance.'),
  sorted('O', 'T', 'Young people take up cycling again', 'A bicycle shop notes: young people take up cycling again.', 'A trend in society can bring buyers.'),
  sorted('T', 'W', 'A chain with lower prices opens across the street', 'A grocer notes: a chain with lower prices opens across the street.', 'The danger comes from another firm.'),
  sorted('T', 'W', 'Cane has become a third dearer in the market', 'A furniture maker notes: cane has become a third dearer in the market.', 'The price is made outside the firm.'),
  sorted('T', 'W', 'Guests turn to flats let out by private owners', 'A hotel notes: guests turn to flats let out by private owners.', 'A substitute draws guests away.'),
  sorted('T', 'W', 'New rules will ban the solvent that dye works use', 'A dye works notes: new rules will ban the solvent that all dye works use.', 'The rule is made outside the firm.'),
  sorted('T', 'O', 'Fewer children are born in the district each year', 'A toy shop notes: fewer children are born in the district each year.', 'The trend lies outside and takes buyers away.'),
];
const INSIDE = 'Strengths and weaknesses lie inside the firm, opportunities and threats outside.';
const which = classifyTemplate<Cell>({
  id: 'S08.which-cell', conceptId: 'c1', difficulty: 'easy', cats: CELLS,
  items: ENTRIES.map(({ text, is, near, why }) => ({ text, is, near, why })),
  ask: 'In which cell of its SWOTC matrix does this entry belong?', conventions: [INSIDE],
  hints: ['Inside or outside? Then: helpful or harmful?'],
});
const gap = missingTemplate<Cell>({
  id: 'S08.empty-cell', conceptId: 'c1', difficulty: 'medium', cats: CELLS, items: ENTRIES,
  intro: () => 'Three firms are at work on their SWOTC matrices. Each has sent in one entry:',
  ask: 'The entries belong in three different cells. For which cell is there no entry?', conventions: [INSIDE],
  hints: ['Write S, W, O or T beside each entry.'],
});

export const SWOTC: Fact[] = [
  fact('Strengths and weaknesses are found inside the firm.', 'Strengths and weaknesses are found in the surroundings of the firm.', 'They concern what the firm has and does, such as its people, machines, money and name.'),
  fact('Opportunities and threats are found outside the firm.', 'Opportunities and threats are found in the workshops of the firm.', 'They come from buyers, rivals, laws, technology and other forces around it.'),
  fact('The C in SWOTC stands for challenges, which is another word for threats.', 'The C in SWOTC stands for costs, which get a cell of their own.', 'Threats and challenges share one cell: what could harm the firm from outside.'),
  fact('SWOTC analysis joins the look at the surroundings with the look at the firm itself.', 'SWOTC analysis deals only with the surroundings of a firm.', 'Two cells are filled from outside and two from inside.'),
  fact('The same change can be an opportunity for one firm and a threat to another.', 'A given change belongs in the same cell for every firm.', 'Electric scooters are good news to a maker of batteries and bad news to a maker of petrol tanks.'),
  fact('A strength should be judged by comparison with rivals.', 'A strength should be judged without a look at rivals.', 'Delivery in three days is a strength if others need a week, and none if they need a day.'),
  fact('A firm can usually change its weaknesses more directly than the threats around it.', 'A firm can usually change the threats around it more directly than its weaknesses.', 'It can train its people tomorrow, but it cannot stop a rival or a drought.'),
  fact('The matrix has four cells.', 'The matrix has one cell for each department of the firm.', 'Two for the inside and two for the outside, each time one good and one bad.'),
  fact('The purpose of the analysis is to find strategies that fit the firm and its surroundings.', 'The purpose of the analysis is to praise the firm in its yearly report.', 'The lists are only the raw material for decisions.'),
  fact('A SWOTC analysis can be made for a firm, for one unit of it, or for a whole industry.', 'A SWOTC analysis can be made only for a firm as a whole.', 'What matters is to say clearly at the start what is being studied.'),
  fact('A good name with buyers is a strength.', 'A good name with buyers is an opportunity.', 'The firm already has it. An opportunity is something outside that it has still to use.'),
  fact('A growing market is an opportunity and not a strength.', 'A growing market is a strength and not an opportunity.', 'Rivals can use the growth just as well. It does not belong to the firm.'),
];
const basics = factTemplate({ id: 'S08.true-of-swotc', conceptId: 'c1', difficulty: 'easy', about: 'SWOTC analysis', facts: SWOTC, hints: ['Two cells look inward, two look outward.'] });
const basicsStatements = statementsTemplate({ id: 'S08.statements-on-the-cells', conceptId: 'c4', difficulty: 'complex', about: 'SWOTC analysis', facts: SWOTC, hints: ['Ask of each point: does the firm have it, or does it happen around the firm?'] });

// ---------------------------------------------------------------- c2

type Step = 'aim' | 'list' | 'weigh' | 'act';
export const STEP_ITEMS = [
  item<Step>('“Before we start, let us agree: do we want to grow in the north or to defend the south?”', 'aim', 'act', 'Without an objective nobody can say what helps and what harms.'),
  item<Step>('“This study is about our tea shops, not about the whole group, and it looks three years ahead.”', 'aim', 'list', 'The subject and the time are settled first.'),
  item<Step>('“What is it that we want to reach by 2030? Only then can we say what stands in the way.”', 'aim', 'weigh', 'The objective is being set.'),
  item<Step>('“Each of you has ten minutes to write cards: what do we do well, what badly, what is changing around us?”', 'list', 'aim', 'Ideas for the four cells are being collected.'),
  item<Step>('“The sales team adds a card: two rivals have cut their prices.”', 'list', 'act', 'One more factor is noted.'),
  item<Step>('“The survey says that patients like our nurses and hate our forms. Both go on the board.”', 'list', 'weigh', 'A strength and a weakness are entered.'),
  item<Step>('“We have sixty cards. Which five would decide about success or failure?”', 'weigh', 'list', 'The long list is cut down to what matters.'),
  item<Step>('“Dirty windows are a weakness, but no customer has ever left because of them. Take the card off.”', 'weigh', 'act', 'A point without effect is struck out.'),
  item<Step>('“The new law hits us hard and is certain. It moves to the top of the threats.”', 'weigh', 'list', 'The factors are being put in order of importance.'),
  item<Step>('“Our trained nurses could serve the many old people who now live alone. Let us work out a plan for that.”', 'act', 'weigh', 'A strength is joined with an opportunity, and a strategy comes out of it.'),
  item<Step>('“To be ready for the price war, we shall first close the two costly depots.”', 'act', 'weigh', 'A step against a weakness and a threat is proposed.'),
  item<Step>('“From the matrix we draw three possible strategies and compare them with our objective.”', 'act', 'aim', 'The matrix is turned into choices.'),
];
const step = classifyTemplate<Step>({
  id: 'S08.which-step', conceptId: 'c2', difficulty: 'medium', items: STEP_ITEMS,
  cats: {
    aim: { label: 'Setting the objective', means: 'The objective says what the firm or unit wants to reach and what the study is about.' },
    list: { label: 'Collecting the factors', means: 'Collecting means to note strengths, weaknesses, opportunities and threats.' },
    weigh: { label: 'Picking what matters most', means: 'Picking means to cut a long list down to the few factors that decide.' },
    act: { label: 'Drawing up strategies', means: 'Strategies are drawn up by joining what is inside with what is outside.' },
  },
  ask: 'To which step of a SWOTC analysis does this remark in a workshop belong?',
  hints: ['Aim, list, weigh, act: which of these is going on?'],
});

export const STEPS: Fact[] = [
  fact('A SWOTC analysis begins with the objective of the firm or unit.', 'A SWOTC analysis ends with the choice of an objective.', 'Whether a factor helps or harms can be told only when the aim is known.'),
  fact('Managers of several departments should take part in the analysis.', 'One department should make the analysis alone and in secret.', 'Sales, production and finance see different sides of the firm and its surroundings.'),
  fact('Ideas for the cells can be collected by brainstorming.', 'Ideas for the cells must be collected without any talk among managers.', 'In a workshop one thought calls forth another, and judging comes later.'),
  fact('After collecting, the factors should be put in order of importance.', 'After collecting, all factors should be given the same weight.', 'A few of them decide about the future. The others take up time.'),
  fact('The analysis is complete only when strategies have been drawn from it.', 'The analysis is complete as soon as the four cells are full.', 'A matrix on the wall changes nothing by itself.'),
  fact('The strategies should build on strengths and reduce weaknesses.', 'The strategies should hide weaknesses and leave strengths unused.', 'They are to make the firm fitter for what happens around it.'),
  fact('Entries should be backed by facts wherever possible.', 'Entries should be based on the feelings of the chairperson.', '“Late in 12 out of 100 deliveries” helps more than “we are often late”.'),
  fact('The analysis should be repeated when the surroundings change.', 'The analysis should be made once in the life of a firm.', 'New rivals and laws alter the outer cells, and the firm itself changes too.'),
  fact('PESTEL and the five forces can supply entries for the outer cells.', 'PESTEL and the five forces can supply entries for the inner cells only.', 'Both tools look at the surroundings, and there lie opportunities and threats.'),
  fact('The value chain can supply entries for the inner cells.', 'The value chain can supply entries for the outer cells only.', 'It goes through the firm’s own activities, where strengths and weaknesses show.'),
  fact('An entry should be worded so clearly that somebody could act on it.', 'An entry should be worded so generally that nobody can object.', '“Good staff” helps nobody. “Six welders trained for aluminium” does.'),
  fact('One factor may call for a second look before its cell is settled.', 'A factor that is hard to place should be left out.', 'It may contain two facts, one inside and one outside. They should be noted separately.'),
];
const steps = factTemplate({ id: 'S08.true-of-the-steps', conceptId: 'c2', difficulty: 'medium', about: 'the way a SWOTC analysis is made', facts: STEPS, hints: ['Aim first, then collect, weigh, and draw conclusions.'] });

// ---------------------------------------------------------------- c3

type Side = 'in' | 'out';
export const SIDES = [
  item<Side>('The skill of our own welders', 'in', 'out', 'The firm employs and trains them.'),
  item<Side>('The age of our machines', 'in', 'out', 'The firm decides when to replace them.'),
  item<Side>('Our good name with farmers', 'in', 'out', 'The firm has earned it and owns it.'),
  item<Side>('The quarrel between two of our departments', 'in', 'out', 'It takes place in the firm.'),
  item<Side>('The recipe that only we know', 'in', 'out', 'The know-how belongs to the firm.'),
  item<Side>('The long way from our store to our packing hall', 'in', 'out', 'The firm has laid out its own works.'),
  item<Side>('Our high debts at the bank', 'in', 'out', 'They result from the firm’s own decisions.'),
  item<Side>('The slow answers of our help desk', 'in', 'out', 'The firm runs the help desk itself.'),
  item<Side>('The growing number of small households', 'out', 'in', 'No firm decides how people live.'),
  item<Side>('The new store of a rival', 'out', 'in', 'The rival decides where to open.'),
  item<Side>('The falling price of solar cells', 'out', 'in', 'The price is made in the market.'),
  item<Side>('The coming law on plastic bags', 'out', 'in', 'Laws are made outside the firm.'),
  item<Side>('The late monsoon of this year', 'out', 'in', 'The weather is beyond the firm.'),
  item<Side>('The wish of young people for simple food', 'out', 'in', 'Tastes are formed outside the firm.'),
  item<Side>('The strike at the port', 'out', 'in', 'The port is not run by the firm.'),
  item<Side>('The merger of our two largest buyers', 'out', 'in', 'The buyers have decided on it.'),
];
const side = pickTemplate<Side>({
  id: 'S08.pick-inside-or-outside', conceptId: 'c3', difficulty: 'easy', items: SIDES,
  cats: {
    in: { label: 'Inside', means: 'It belongs to the firm itself.', chosen: 'Took a point inside the firm for one outside.' },
    out: { label: 'Outside', means: 'It belongs to the surroundings.', chosen: 'Took a point outside the firm for one inside.' },
  },
  asks: { in: 'Which of these points, each named by a manager of the firm, belongs on the **inner** side of the matrix, among strengths and weaknesses?', out: 'Which of these points, each named by a manager of the firm, belongs on the **outer** side of the matrix, among opportunities and threats?' },
  hints: ['Could the firm change it by its own decision?'],
});

const QUALITIES = ['Quick delivery', 'Low price', 'Friendly advice', 'Long guarantee', 'Wide choice', 'Easy payment', 'Quiet running', 'Low power use', 'Nice packing', 'Spare parts at hand'] as const;
const real = computedTextTemplate({
  id: 'S08.real-strength', conceptId: 'c3', difficulty: 'complex',
  build(rng) {
    const [right, common, vain, behind] = rng.shuffle(QUALITIES).slice(0, 4) as [string, string, string, string];
    // Weight for buyers, own mark, mark of the best rival, all out of 10.
    const own = rng.int(7, 8);
    const rows: Record<string, [number, number, number]> = {
      [right]: [rng.int(7, 8), own, own - rng.int(2, 3)],
      [common]: [rng.int(7, 9), 9, 9],
      [vain]: [rng.int(1, 2), rng.int(7, 8), rng.int(1, 3)],
      [behind]: [10, rng.int(4, 6), rng.int(7, 9)],
    };
    const order = rng.shuffle(Object.keys(rows));
    const row = (x: string) => rows[x] as [number, number, number];
    return {
      text: `${pickFirm(rng)} asked buyers how much four things matter to them, and how well the firm and its best rival do in each. All marks are out of 10. Which of the four is a **real strength** of the firm?`,
      tables: [table(['Point', 'Weight for buyers', 'Our mark', 'Best rival'], order.map((x) => [x, ...row(x).map(String)]))],
      conventions: ['A strength is real here if buyers give the point a weight of 7 or more and the firm does better than its best rival.'],
      hints: ['Two things must come together: the point matters, and the firm leads.'],
      working: order.map((x) => {
        const [w, a, b] = row(x);
        return { title: x, text: `${w >= 7 ? 'Matters to buyers' : 'Hardly matters to buyers'}; ${a > b ? `ahead by ${a - b}` : a === b ? 'level with the rival' : `behind by ${b - a}`}` };
      }),
      explanation: `${right}. Buyers care about it, and the firm does it better than its best rival.`,
      correct: right,
      errors: [
        err(common, 'Chose the point with the firm’s best mark.', 'The rival has the same mark, so the point sets nobody apart.', true),
        err(vain, 'Chose the point with the widest lead.', 'The lead is wide, but buyers hardly care about it.'),
        err(behind, 'Chose what buyers want most.', 'It matters most, but the firm is behind its rival. This is a weakness.'),
      ],
    };
  },
  check(q) {
    const hits = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => Number(r[1]) >= 7 && Number(r[2]) > Number(r[3]));
    return hits.length === 1 ? (hits[0]?.[0] ?? '') : '';
  },
});

export const FAULTY: Scene[] = [
  scene('Under **strengths**, a maker of solar lamps writes: “Demand for solar lamps doubles every three years.” What is wrong?',
    'It is an opportunity, as every maker can use it', 'The demand lies outside the firm. It says nothing about what this maker does better than others.',
    ['It is a threat, as demand may fall again one day', 'Looked for a danger instead of the place.', 'The entry speaks of growth, and this is good news.'],
    ['It is a weakness, as the maker does not yet use it', 'Turned an unused chance into a fault.', 'A weakness would be, for example, too small a workshop.'],
    ['Nothing, as growing demand makes the maker strong', 'Took a good market for a good firm.', 'Rivals profit from the same demand.']),
  scene('Under **threats**, a hotel writes: “Our lift breaks down every week.” What is wrong?',
    'It is a weakness, as the lift is the hotel’s own', 'The trouble lies inside the hotel, and the hotel can end it.',
    ['It is an opportunity, as a new lift can be bought', 'Took a possible remedy for the fact.', 'The need for a new lift is not a chance that comes from outside.'],
    ['Nothing, as broken lifts drive guests to others', 'Took any harm for a threat.', 'It does harm, but its source is inside.'],
    ['It does not belong in the matrix at all', 'Struck out a point that matters to guests.', 'Guests notice it each week. It should stand under weaknesses.']),
  scene('Under **strengths**, a school writes: “We have good teachers.” The head asks how the school knows this. Nobody can say. What is the main fault of the entry?',
    'It is a general claim without any fact behind it', 'Every school says so. A result, a comparison or a training would show what is meant.',
    ['It belongs under opportunities, as teachers can leave', 'Moved the entry to the wrong side.', 'Teachers belong to the school, so the side is right.'],
    ['It is too short, as entries need several sentences', 'Judged the length.', 'A short entry is fine if it is exact.'],
    ['It should not be written, as it sounds like praise', 'Took modesty for a rule.', 'Strengths are to be named, but with proof.']),
  scene('Under **opportunities**, a printer writes: “We could buy a second press.” What is wrong?',
    'It is a plan of its own and no change outside', 'An opportunity is something that happens around the firm, such as schools that want colour books.',
    ['It is a strength, as a second press makes it strong', 'Took a plan for something that the firm has.', 'The press has not been bought. So far nothing has changed.'],
    ['It is a threat, as a second press costs much money', 'Took the cost of a plan for a danger outside.', 'The cost is a point to weigh when the plan is judged.'],
    ['Nothing, as “could” always marks an opportunity', 'Went by the word.', 'What counts is the source: inside or outside.']),
  scene('A dairy enters “new law on fat in milk” under threats **and** under opportunities. A clerk calls this a mistake. Who is right?',
    'The dairy, if it says what is good and bad about it', 'The law may raise costs and also drive careless rivals out. Both should be spelt out.',
    ['The clerk, as each factor belongs in one cell only', 'Made up a rule.', 'One change can have two effects on the same firm.'],
    ['The clerk, as laws are always threats to a firm', 'Saw only the burden.', 'A law can help those who can meet it easily.'],
    ['The dairy, as more entries make a better matrix', 'Reached the right party for a wrong reason.', 'The number of entries does not matter. The two effects do.']),
  scene('Under **weaknesses**, a grocer writes: “A chain store has opened next door.” What is wrong?',
    'It is a threat, as another firm has decided on it', 'The store lies outside the grocer’s control. A weakness would be the grocer’s own short opening hours.',
    ['It is an opportunity, as the store draws more people', 'Found a possible good side and passed over the danger.', 'It may bring walkers, but the entry is meant as something harmful from outside.'],
    ['Nothing, as the grocer is now weaker than before', 'Took the effect for the source.', 'The effect is felt inside, but the cause is outside.'],
    ['It is a strength, as competition makes one stronger', 'Took a proverb for a fact.', 'A new rival is not something that the grocer has.']),
  scene('A bank’s matrix holds 58 entries in small print. The board nods and goes on to the next point. What is the main fault?',
    'Nobody has picked out the few points that decide', 'With 58 points of equal rank, the board cannot see what it should act on.',
    ['The print is too small for members of the board', 'Looked at the form.', 'Larger print would not make the list more useful.'],
    ['Four cells are too few for so many good points', 'Wanted more cells instead of fewer points.', 'More cells would make the picture still harder to read.'],
    ['The board should have written the points itself', 'Asked who instead of what.', 'Managers near the work often know more. The sorting is missing.']),
  scene('Under **strengths**, a taxi firm writes: “All our cars have a meter and a licence.” Every rival has the same. What is wrong?',
    'It sets nobody apart, so it is no strength here', 'What the law demands of all is needed to stay in the trade, but gives no lead.',
    ['It is an opportunity, as licences come from outside', 'Looked at where the paper comes from.', 'The firm already has the licences. They open nothing new.'],
    ['It is a weakness, as meters and licences cost money', 'Took a cost for a weakness.', 'Every rival bears the same cost.'],
    ['Nothing, as it is good to have both in order', 'Took what is needed for what is better.', 'Good order is needed, but passengers find it in every taxi.']),
  scene('The owner of a mill has already decided to buy a farm. Then a SWOTC analysis is ordered. All entries that speak against the farm are struck out. What has gone wrong?',
    'The analysis is misused to defend a decision', 'It should open up choices. Here the result was fixed before the work began.',
    ['The analysis came too early for so large a purchase', 'Turned the order round.', 'It came too late: after the decision.'],
    ['A mill may not use this tool for buying a farm', 'Made up a limit.', 'The tool can serve such a decision, if it is used honestly.'],
    ['Entries against a plan belong in a report of their own', 'Accepted that they were removed.', 'Threats and weaknesses are half of the matrix.']),
  scene('A shoe chain finds a strong opportunity: hill towns without a shoe shop. It has no staff there and no stores. The report says: “We have no strength that matches, so forget it.” What does the report overlook?',
    'A missing strength can be built up for a good chance', 'The chain could hire local people or join hands with a shop there. Matching what one has is not the only way.',
    ['Hill towns should have been entered as a threat', 'Changed the cell instead of the thinking.', 'Towns without a rival are good news.'],
    ['Weaknesses never matter where nobody else sells', 'Went from one extreme to the other.', 'Without staff and stores the chain cannot sell. It must first build them.'],
    ['An opportunity must be used by the firm that finds it', 'Made up a duty.', 'The chain may let it pass, but not merely because a strength is missing today.']),
  scene('Under **strengths** a weaver writes “clever people”, and under **threats** “the economy”. What is the common fault?',
    'Both are so vague that nobody could act on them', 'Which skill, and compared with whom? Which change in the economy, and what does it do to the weaver?',
    ['Both stand on the wrong side of the matrix', 'Checked the side only.', 'People are inside and the economy is outside, so the sides are right.'],
    ['Both should be struck out, as they are not in figures', 'Took figures for a must.', 'Figures help, but a clear sentence would do as well.'],
    ['Both are points that a weaver can do nothing about', 'Took vague for hopeless.', 'A weaver can use skills and prepare for a slump, once it is clear what is meant.']),
  scene('Under **opportunities** a travel firm writes: “Our guides speak nine languages.” What is wrong?',
    'It is a strength, as the guides are the firm’s own', 'The matching opportunity might be: more guests from abroad visit the region.',
    ['It is a threat, as rivals may hire the guides away', 'Thought of what might happen later.', 'The entry speaks of a skill that the firm has now.'],
    ['It is a weakness, as so many languages cost money', 'Took a skill for a burden.', 'The languages are what sets the firm apart.'],
    ['Nothing, as languages open many new chances', 'Took the use of a strength for an opportunity.', 'The strength helps to use a chance. The chance itself lies outside.']),
];
const faulty = sceneTemplate({ id: 'S08.whats-wrong-with-the-entry', conceptId: 'c3', difficulty: 'complex', scenes: FAULTY, conventions: [INSIDE], hints: ['Check three things: the side, the proof, and whether one could act on it.'] });

// ---------------------------------------------------------------- c4

const DANGERS = ['A new rival', 'A ban on a dye', 'Dearer gas', 'A strike at the port', 'A flood', 'Fake copies', 'Loss of a licence', 'A slump in tourism', 'A shortage of drivers', 'A data theft'] as const;
const loss = computedTextTemplate({
  id: 'S08.threat-to-tackle-first', conceptId: 'c4', difficulty: 'complex',
  build(rng) {
    const [right, large, likely, both] = rng.shuffle(DANGERS).slice(0, 4) as [string, string, string, string];
    // Loss in ₹ lakh and chance in per cent, both in tens.
    const mid = [10 * rng.int(9, 13), 10 * rng.int(5, 6)] as const;
    const rows: Record<string, readonly [number, number]> = {
      [right]: mid,
      [large]: [10 * rng.int(18, 25), 10],
      [likely]: [10 * rng.int(2, 4), 10 * rng.int(8, 9)],
      [both]: [10 * rng.int(5, 7), 10 * rng.int(3, 4)],
    };
    const row = (x: string) => rows[x] as readonly [number, number];
    const exp = (x: string) => (row(x)[0] * row(x)[1]) / 100;
    if ([large, likely, both].some((x) => exp(x) > exp(right) - 8)) return null;
    const order = rng.shuffle(Object.keys(rows));
    return {
      text: `${pickFirm(rng)} has estimated four threats of its SWOTC matrix: the loss of profit if the threat comes true, and the chance that it does. Which threat should it tackle first if it goes by the **expected loss**?`,
      tables: [table(['Threat', 'Loss if it comes true (₹ lakh)', 'Chance'], order.map((x) => [x, String(row(x)[0]), `${row(x)[1]}%`]))],
      conventions: ['Expected loss = loss × chance.'],
      hints: ['Neither the loss nor the chance alone decides. Multiply them.'],
      working: order.map((x) => ({ title: x, text: `${row(x)[0]} × ${row(x)[1]}% = ${rupees(exp(x))} lakh` })),
      explanation: `${right}, with an expected loss of ${rupees(exp(right))} lakh. This is how a long list of threats can be put in order.`,
      correct: right,
      errors: [
        err(large, 'Chose the largest possible loss.', 'It is large but unlikely. The product of both is smaller.', true),
        err(likely, 'Chose the most likely threat.', 'It is likely but does little harm. The product of both is smaller.'),
        err(both, 'Did not multiply the two figures.', 'It is below another threat in the loss as well as in the chance.'),
      ],
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] as string, e: Number(r[1]) * Number.parseInt(r[2] as string, 10) })).sort((a, b) => b.e - a.e);
    return rows.length === 4 && (rows[0]?.e as number) > (rows[1]?.e as number) ? (rows[0]?.name as string) : '';
  },
});

const words = matchTemplate({
  id: 'S08.match-swotc-words', conceptId: 'c4', difficulty: 'easy',
  intro: 'A maker of umbrellas fills in its matrix. Match each heading with the entry that fits it.',
  heads: ['Heading', 'Entry'],
  pairs: [
    ['Strength: people', 'Our sewers make a third more than those of rivals'],
    ['Strength: name', 'Buyers ask for our brand by name'],
    ['Weakness: machines', 'Our cutting table is thirty years old'],
    ['Weakness: range', 'We have nothing to sell in the dry season'],
    ['Opportunity: climate', 'The rains now last three weeks longer'],
    ['Opportunity: fashion', 'Young people wear bright colours in the rain'],
    ['Opportunity: rivals', 'A large maker gives up its business'],
    ['Threat: imports', 'Cheap umbrellas arrive by ship'],
    ['Threat: substitutes', 'Many people now prefer raincoats'],
    ['Threat: law', 'A tax on nylon cloth is planned'],
  ],
  hints: ['The first word tells you: inside or outside, good or bad.'],
});

export const cellTemplates: Template[] = atTwoMarks([which, gap, basics, basicsStatements, step, steps, side, real, faulty, loss, words]);
