/**
 * E28 word templates: the six letters of VUCAFU, how the terms differ, and how a business responds to each. Every scene is
 * built round one condition: large swings (V), an open outcome (U), many linked parts (C), one set of
 * facts with several fair readings (A), dread that stops action (F), and no past case (the last U).
 */
import { builders, type Label, type PickItem, type Scene, type StatementBank } from './E24.builders';

const { classify, spot, pair, statements, twoStatements, pick } = builders('E28');

type Term = 'V' | 'U' | 'C' | 'A' | 'F' | 'N';
const TERM: Record<Term, Label> = {
  V: { name: 'Volatility', why: 'Volatility is about large and fast swings.' },
  U: { name: 'Uncertainty', why: 'Uncertainty is about not knowing which outcome will come.' },
  C: { name: 'Complexity', why: 'Complexity is about many parts that depend on one another.' },
  A: { name: 'Ambiguity', why: 'Ambiguity is about one set of facts that can fairly be read in more than one way.' },
  F: { name: 'Fear of the unknown', why: 'Fear of the unknown is about dread that keeps people from acting.' },
  N: { name: 'Unprecedentedness', why: 'Unprecedentedness is about an event with no past case to learn from.' },
};
const s = (is: Term, near: Term, text: string, because: string, not: Term[] = []): Scene<Term> => ({ text, is, near, because, not });
const MOST = 'Choose the condition that the case shows most directly.';
const HINT = 'Is it about swings, an open outcome, many links, several readings, dread, or no past case?';

// ---------------------------------------------------------------- c1: the letters and where they come from

export const MEANINGS: Scene<Term>[] = [
  s('V', 'U', 'Change that is fast, large and unsteady.', 'Speed and size of change mark volatility.'),
  s('V', 'C', 'Sharp ups and downs that follow one another quickly.', 'Quick, sharp swings mark volatility.'),
  s('U', 'A', 'Not being able to say which of several outcomes will come.', 'The open question is about the future outcome.'),
  s('U', 'V', 'Too little knowledge of the future to predict an event with confidence.', 'What is missing is knowledge of what will happen.'),
  s('C', 'A', 'Many parts so linked that a change in one spreads to others.', 'Many linked parts mark complexity.'),
  s('C', 'U', 'A web of causes in which it is hard to trace what led to what.', 'A web of linked causes marks complexity.', ['A']),
  s('A', 'U', 'One set of facts with several readings, each as fair as the others.', 'Several fair readings mark ambiguity.'),
  s('A', 'C', 'A message or event whose meaning can be taken in more than one way.', 'The doubt is about meaning, which marks ambiguity.'),
  s('F', 'N', 'Dread of what cannot be seen or named, strong enough to stop decisions.', 'A state of mind that stops action marks fear of the unknown.'),
  s('F', 'U', 'A paralysing worry about dangers that nobody can describe.', 'Worry that paralyses marks fear of the unknown.'),
  s('N', 'F', 'Having no earlier case of the kind on record.', 'No earlier case marks unprecedentedness.'),
  s('N', 'V', 'Being the first event of its kind, so that experience gives no guide.', 'A first event of its kind is unprecedented.', ['U']),
];
export const meaningTemplate = classify('meaning', 'c1', 'easy', {
  ask: 'Which term of VUCAFU has this meaning?',
  labels: TERM,
  scenes: MEANINGS,
  hint: HINT,
});

export const LETTERS: PickItem[] = [
  { ask: 'What does the **V** in VUCAFU stand for?', correct: 'Volatility', wrong: [['Validity', 'Chose a word about proof.', 'Validity is not one of the six conditions.'], ['Variety', 'Chose a word about range.', 'Many different parts come under complexity.'], ['Vulnerability', 'Took the effect on the firm for the condition.', 'A firm may be vulnerable to change; the condition itself is volatility.']], hint: 'It is about swings.', because: 'V is for volatility: change that is fast, large and unsteady.' },
  { ask: 'What does the **first U** in VUCAFU stand for?', correct: 'Uncertainty', wrong: [['Unprecedentedness', 'Took the last U for the first.', 'That is the last letter, added later together with F.'], ['Unemployment', 'Chose an economic problem.', 'Unemployment is not one of the six conditions.'], ['Urgency', 'Chose a word about haste.', 'Urgency is not one of the six conditions.']], hint: 'It is about the future outcome.', because: 'The first U is for uncertainty: nobody can say which outcome will come.' },
  { ask: 'What does the **C** in VUCAFU stand for?', correct: 'Complexity', wrong: [['Competition', 'Chose a force in the market.', 'Competition is not one of the six conditions.'], ['Change', 'Chose what all six have in common.', 'Every letter describes some kind of change; C is more exact.'], ['Crisis', 'Chose the result of the conditions.', 'A crisis may follow, but C names one condition.']], hint: 'It is about many linked parts.', because: 'C is for complexity: many parts that depend on one another.' },
  { ask: 'What does the **A** in VUCAFU stand for?', correct: 'Ambiguity', wrong: [['Anxiety', 'Mixed it up with the letter F.', 'Worry comes under fear of the unknown.'], ['Adaptability', 'Took the answer for the problem.', 'Adapting is a response, not a condition.'], ['Automation', 'Chose a technological change.', 'Automation is not one of the six conditions.']], hint: 'It is about meaning.', because: 'A is for ambiguity: the same facts can fairly be read in more than one way.' },
  { ask: 'What does the **F** in VUCAFU stand for?', correct: 'Fear of the unknown', wrong: [['Failure of the market', 'Chose an economic result.', 'F is about the state of mind of people.'], ['Flexibility of the firm', 'Took the answer for the problem.', 'Flexibility is a response, not a condition.'], ['Fall in demand', 'Chose one effect of a crisis.', 'Demand may fall, but F names a state of mind.']], hint: 'It is about a feeling.', because: 'F is for fear of the unknown: dread that can keep people from acting.' },
  { ask: 'What does the **last U** in VUCAFU stand for?', correct: 'Unprecedentedness', wrong: [['Uncertainty', 'Took the first U for the last.', 'Uncertainty is the second letter of VUCA.'], ['Unity', 'Chose a word about working together.', 'Unity is not one of the six conditions.'], ['Unprofitability', 'Took an effect for the condition.', 'Losses may follow, but the last U says that nothing like it happened before.']], hint: 'It is about the past record.', because: 'The last U is for unprecedentedness: there is no past case to learn from.' },
  { ask: 'Which two conditions were added to VUCA to make VUCAFU?', correct: 'Fear of the unknown and unprecedentedness', wrong: [['Failure of markets and unemployment', 'Filled the letters with economic problems.', 'F and U name conditions of the environment as people meet it.'], ['Flexibility and unity of the whole firm', 'Filled the letters with responses.', 'The six letters name problems, not answers.'], ['Fear of the unknown and uncertainty', 'Read the last U as the first.', 'Uncertainty was in VUCA already.']], hint: 'One is a feeling, the other is about the past record.', because: 'F and U were added when a pandemic brought fear and a situation with no past case.' },
  { ask: 'Which of these is **not** one of the six conditions in VUCAFU?', correct: 'Inflation', wrong: [['Ambiguity', 'Left out A.', 'A is for ambiguity.'], ['Complexity', 'Left out C.', 'C is for complexity.'], ['Volatility', 'Left out V.', 'V is for volatility.']], hint: 'Spell the six letters.', because: 'Inflation is an economic change. It may make prices volatile, but it is not one of the six terms.' },
];
export const lettersTemplate = pick('letters', 'c1', 'easy', LETTERS);

export const ORIGIN: StatementBank = {
  trues: [
    ['VUCA came first, and the letters F and U were added later', 'VUCA dates from 1987; FU came with the COVID-19 pandemic.'],
    ['The idea of VUCA was taken up by the US Army War College', 'It used the term for the world that followed the Cold War.'],
    ['It describes the environment in which a firm has to decide', 'The six terms are about conditions around the firm.'],
    ['The two Us stand for different things', 'The first is uncertainty, the last unprecedentedness.'],
    ['Several of the six conditions can be present at once', 'They are distinct, but one often makes another worse.'],
    ['The pandemic that began in 2019 is the usual example of FU', 'It brought dread and had no recent parallel.'],
  ],
  falses: [
    ['VUCA was first used during the pandemic of 2020', 'Dated the old term by the new letters.', 'VUCA was in use from 1987; only F and U are from the pandemic.'],
    ['It describes only the condition of armies at war', 'Took an early use for the only use.', 'Business took over the term to describe its own surroundings.'],
    ['Its six letters are six steps for making a plan', 'Took conditions for steps.', 'The letters name conditions, not actions.'],
    ['Only one of the six conditions can be present at a time', 'Took distinct for separate in time.', 'A pandemic, for one, can bring all six.'],
    ['The letters F and U stand for finance and utility', 'Guessed at the letters.', 'They stand for fear of the unknown and unprecedentedness.'],
    ['It is a method for finding a firm’s yearly profit', 'Took a description for a calculation.', 'It describes conditions; it computes nothing.'],
  ],
};
export const originTemplate = statements('origin', 'c1', 'medium', 'VUCAFU', 'Which letters are older, and what do they describe?', ORIGIN);

// ---------------------------------------------------------------- c2 to c6: cases

export const VU: Scene<Term>[] = [
  s('V', 'U', 'The price of onions doubles in one week, halves in the next and doubles again. Everyone knows the cause: lorries arrive in bursts.', 'Large, quick swings with a known cause.'),
  s('V', 'C', 'A share index jumps by 4% on one day and drops by 5% on the next, and this goes on for a whole month.', 'Large, quick swings.'),
  s('V', 'U', 'After each storm, orders for generators leap from 100 a week to 900 and then drop back to 150.', 'Orders swing fast and far.'),
  s('V', 'A', 'Shipping rates for containers go up by a third, down by a third and up by a third again, all within one week.', 'Rates swing fast and far.'),
  s('V', 'U', 'Copper leaps and plunges by large amounts from one day to the next, so that no price list lasts a week.', 'Its price swings fast and far.'),
  s('U', 'A', 'A rival’s board will vote next month on opening a shop nearby, and nobody can say which way the vote will go.', 'The open question is what will happen.'),
  s('U', 'V', 'A maker of coats has to cut cloth in June and cannot tell whether the winter will be cold or mild.', 'The outcome is not known when the firm must decide.'),
  s('U', 'C', 'A court will decide in May whether a firm may keep its mine. No one can tell which way it will go.', 'One question is open: the outcome.'),
  s('U', 'A', 'A contractor cannot say which of two parties will win, and only one of them would build the road.', 'The outcome is not known.', ['F']),
  s('U', 'V', 'A new medicine is in its last trial, and its maker does not know if it will be approved.', 'The outcome is not known.'),
];
export const CA: Scene<Term>[] = [
  s('C', 'U', 'A firm sells in 30 countries, and a change in the tax rules of one upsets its plans for several others.', 'Many parts depend on one another.'),
  s('C', 'V', 'A car has 3,000 parts from 200 suppliers in nine countries, and a delay at one supplier holds up work at many others.', 'Many parts depend on one another.'),
  s('C', 'A', 'A hospital project ties together 14 departments and six contractors, and each waits for some of the others.', 'Many parts depend on one another.'),
  s('C', 'A', 'Two merged firms must join their computer systems, pay scales, unions and tax affairs, and each of these affects the rest.', 'Many parts depend on one another.'),
  s('C', 'U', 'Moving one flight means moving crews, gates, repairs and connections at 40 airports.', 'One change spreads through many linked parts.'),
  s('A', 'U', 'Sales of a new tea are low. The same figures fit two explanations equally well: the price is too high, or the taste is too strong.', 'One set of facts has two fair readings.'),
  s('A', 'C', 'A buyer in a new market answers every offer with “very interesting”. One half of the sales team reads it as a yes, the other as a polite no.', 'One message has two fair readings.'),
  s('A', 'U', 'A rule says that goods must be “reasonably fresh”. Lawyers find three meanings, each as sound as the others.', 'One rule has three fair readings.'),
  s('A', 'C', 'Players leave a new game after three days. The data support two opposite views alike: it is too hard, or it is too easy.', 'One set of facts has two fair readings.'),
  s('A', 'V', 'In a survey 60% say, “I may use it one day.” The managers cannot settle whether this is demand or courtesy, as both readings are fair.', 'One answer has two fair readings.'),
];
export const FN: Scene<Term>[] = [
  s('F', 'U', 'The managers are so frightened of what may come that they put off every decision, even the small ones.', 'Dread stops them from acting.'),
  s('F', 'N', 'The owners cannot name what they are afraid of, yet their dread keeps them from signing any contract.', 'Dread stops them from acting.'),
  s('F', 'A', 'Workers stay at home in terror, although the plant has been checked and declared safe.', 'Fear, not the facts, stops them from working.'),
  s('F', 'U', 'Shoppers are gripped by alarm about a danger that nobody can describe, and they keep away from the market.', 'Fear stops them from going out.', ['A']),
  s('F', 'V', 'Panic spreads through an office about some disaster that might strike, and work comes to a halt.', 'Dread stops people from working.', ['U']),
  s('N', 'U', 'For the first time in history every airport in the world shuts on the same day. No airline has a past case to plan from.', 'There is no past case.', ['C']),
  s('N', 'F', 'A planner calmly searches a hundred years of records for anything like the present shutdown and finds nothing.', 'There is no past case.'),
  s('N', 'U', 'An insurer meets a kind of loss that has never been recorded anywhere, so it has no earlier claims to set a price by.', 'There is no past case.', ['A']),
  s('N', 'C', 'All the schools of a country are closed for a year. In two centuries of school records there is no parallel.', 'There is no past case.'),
  s('N', 'V', 'The firm’s own diary, its rivals and the oldest traders all agree: an event of this kind has not been seen before.', 'There is no past case.'),
];
export const CASES: Scene<Term>[] = [...VU, ...CA, ...FN];

const name = (tag: string, c: string, scenes: Scene<Term>[]) => classify(tag, c, 'easy', { ask: 'Which condition is this?', labels: TERM, scenes, hint: HINT, conventions: [MOST] });
export const vuTemplate = name('volatile-uncertain', 'c2', VU);
export const caTemplate = name('complex-ambiguous', 'c4', CA);
export const fnTemplate = name('fear-unprecedented', 'c6', FN);

const find = (tag: string, c: string, targets: Term[]) =>
  spot(tag, c, 'medium', { targets, ask: (label) => `Which of these is a case of **${label.toLowerCase()}**?`, labels: TERM, scenes: CASES, hint: HINT, conventions: [MOST] });
export const findVuTemplate = find('find-volatile-uncertain', 'c3', ['V', 'U']);
export const findCaTemplate = find('find-complex-ambiguous', 'c5', ['C', 'A']);
export const findFnTemplate = find('find-fear-unprecedented', 'c6', ['F', 'N']);

const two = (tag: string, c: string, scenes: Scene<Term>[]) => pair(tag, c, 'complex', { ask: 'Name the condition in each case.', labels: TERM, scenes, hint: HINT, conventions: [MOST] });
export const pairOneTemplate = two('pair-swing-link', 'c4', [...VU, ...CA]);
export const pairTwoTemplate = two('pair-reading-dread', 'c6', [...CA.filter((x) => x.is === 'A'), ...FN]);

// ---------------------------------------------------------------- how the terms differ

export const DIFFER: StatementBank = {
  trues: [
    ['A price can be volatile even when everyone knows why it moves', 'Volatility is about the size and speed of the swings, not about their cause.'],
    ['More information usually makes a situation less uncertain', 'What is missing under uncertainty is knowledge of the outcome.'],
    ['In a complex system each part may be simple while the links are hard to follow', 'The difficulty lies in how the parts act on one another.'],
    ['Two careful people may read an ambiguous result in opposite ways', 'The facts support more than one reading.'],
    ['An event can be unprecedented without causing panic', 'One is about the past record, the other about the state of mind of people.'],
    ['A situation can be uncertain although nothing is changing at present', 'The open question is about the future, not about swings today.'],
  ],
  falses: [
    ['A situation is called volatile when its parts are many and linked', 'Gave volatility the meaning of complexity.', 'Volatility is about large, quick swings.'],
    ['A flood that comes every July is an unprecedented event', 'Took a serious event for a new one.', 'It has many past cases, so there is experience to go by.'],
    ['Ambiguity means that the facts have only one fair meaning', 'Turned the meaning round.', 'Ambiguity means that they have several.'],
    ['A situation is complex when a single price moves up and down', 'Gave complexity the meaning of volatility.', 'Complexity needs many parts that depend on one another.'],
    ['Under uncertainty the outcome is known but unpleasant', 'Took bad news for an open question.', 'Under uncertainty the outcome is not known.'],
    ['Fear of the unknown is a measure of how often prices change', 'Gave fear the meaning of volatility.', 'It is a state of mind that can stop people from acting.'],
  ],
};
export const differTemplate = statements('terms', 'c2', 'medium', 'the terms of VUCAFU', 'Give each term its own mark: swings, open outcome, links, readings, dread, no past case.', DIFFER);
export const differTwoTemplate = twoStatements('terms-two', 'c4', 'complex', 'the terms of VUCAFU', 'Test each statement against the one mark of its term.', DIFFER);

type Four = 'one' | 'other' | 'both' | 'neither';
const which = (ask: string, a: string, b: string, right: Four, whyA: string, whyB: string): PickItem => {
  const text: Record<Four, string> = { one: `${a}, but not ${b.toLowerCase()}`, other: `${b}, but not ${a.toLowerCase()}`, both: `Both ${a.toLowerCase()} and ${b.toLowerCase()}`, neither: `Neither ${a.toLowerCase()} nor ${b.toLowerCase()}` };
  const isA = right === 'one' || right === 'both';
  const isB = right === 'other' || right === 'both';
  const slip = (k: Four): [string, string, string] => {
    const a2 = k === 'one' || k === 'both';
    const b2 = k === 'other' || k === 'both';
    const wrongA = a2 !== isA;
    const wrongB = b2 !== isB;
    const mistake = wrongA && wrongB ? `Misjudged both terms.` : `Misjudged “${(wrongA ? a : b).toLowerCase()}”.`;
    return [text[k], mistake, [wrongA ? whyA : '', wrongB ? whyB : ''].filter(Boolean).join(' ')];
  };
  // The key slip is the plain confusion of the two terms, or, where both or neither fit, seeing just one.
  const order: Four[] = right === 'one' ? ['other', 'both', 'neither'] : right === 'other' ? ['one', 'both', 'neither'] : ['one', 'other', right === 'both' ? 'neither' : 'both'];
  return { ask: `${ask} Which description fits?`, correct: text[right], wrong: order.map(slip), hint: 'Test the two terms one at a time.', because: `${whyA} ${whyB}` };
};
export const WHICH: PickItem[] = [
  which('Cotton moves up or down by a tenth every day. The trader knows the cause and reads the figures without any doubt.', 'Volatile', 'Ambiguous', 'one', 'Moves of a tenth every day are large, quick swings.', 'The figures leave no doubt about their meaning.'),
  which('A magazine has sold exactly 500 copies a month for three years. A survey of its readers supports two opposite conclusions equally well.', 'Volatile', 'Ambiguous', 'other', 'Sales do not swing at all.', 'One survey has two fair readings.'),
  which('Ticket sales leap and plunge from day to day, and the figures fit two opposite explanations equally well.', 'Volatile', 'Ambiguous', 'both', 'Sales show large, quick swings.', 'The same figures have two fair readings.'),
  which('A timetable links 300 trains, each of which waits for some of the others. It is fixed for the year, and every train is sure to run.', 'Complex', 'Uncertain', 'one', 'Three hundred trains depend on one another.', 'The outcome is known: every train will run.'),
  which('A stall sells one thing, umbrellas, from one supplier. Its keeper cannot tell if it will rain on the day of the fair.', 'Complex', 'Uncertain', 'other', 'One product and one supplier make a simple business.', 'Nobody knows if it will rain.'),
  which('A bridge needs the work of 40 firms, each waiting for others, and nobody can say if the State will pay for the last stage.', 'Complex', 'Uncertain', 'both', 'Forty firms depend on one another.', 'It is not known if the money will come.'),
  which('A village shop sells salt to the same families. Sales have been level for ten years, and everyone is sure of next year’s figure.', 'Volatile', 'Uncertain', 'neither', 'Sales do not swing.', 'Next year’s figure is not in doubt.'),
  which('One farmer sells one crop to one buyer. The price leaps or falls by a third from week to week.', 'Complex', 'Volatile', 'other', 'One crop and one buyer make a simple business.', 'The price shows large, quick swings.'),
  which('Nothing like this shutdown is on record anywhere. The directors meet calmly and act the same day.', 'Unprecedented', 'Paralysed by fear', 'one', 'There is no past case on record.', 'The directors are calm and they act.'),
  which('Floods come to the town every July, and it has met them many times. This year the shopkeepers are frozen by dread and order nothing.', 'Unprecedented', 'Paralysed by fear', 'other', 'Such floods come every year, so there are many past cases.', 'Dread keeps the shopkeepers from acting.'),
];
export const whichTemplate = pick('which-term', 'c5', 'complex', WHICH);

// ---------------------------------------------------------------- c7: responses

export const ANSWERS: Scene<Term>[] = [
  s('V', 'U', 'A firm keeps six weeks’ extra yarn in store, so that sudden jumps and drops in deliveries do not stop its looms.', 'Extra stock cushions swings.'),
  s('V', 'C', 'A bakery agrees a fixed flour price for a year, so that the daily jumps in the market do not reach its costs.', 'A fixed price shuts out the swings.', ['U']),
  s('U', 'A', 'A firm pays for a study to find out how likely it is that a rival will enter its market.', 'Information narrows the range of outcomes.'),
  s('U', 'C', 'A coat maker buys long-range weather reports before it decides how much cloth to cut.', 'Information narrows the range of outcomes.', ['V']),
  s('C', 'U', 'An exporter sets up regional teams, each with its own experts in tax, language and shipping, to handle its 30 linked markets.', 'Specialists and a clear structure make many linked parts manageable.'),
  s('C', 'A', 'A builder splits one tangled project into five units, each with a specialist in charge of its links with the rest.', 'Structure and specialists make many linked parts manageable.'),
  s('A', 'U', 'The figures can be read in two ways, so the firm opens two small trial shops, one for each reading, and compares them.', 'An experiment shows which reading holds.'),
  s('A', 'C', 'A firm writes down its best guess of what the buyers’ mixed answers mean and tests it on a small group before going further.', 'An experiment shows whether a reading holds.'),
  s('F', 'N', 'The head of the firm speaks to the frightened staff every morning, says plainly what is known and shows what is done for their safety.', 'Plain facts and safety lessen dread.', ['U']),
  s('F', 'A', 'A firm opens a helpline for staff who are frozen by worry and gives each of them one small, clear task a day.', 'Support and small steps get people moving again.'),
  s('N', 'F', 'As no record offers any guide, the firm plans one week at a time, learns from each week and writes the plan afresh.', 'Where the past gives no guide, the firm learns as it goes.', ['U']),
  s('N', 'U', 'With no earlier case to copy, a hotel keeps its cash free and tries kinds of service it has never offered.', 'Where the past gives no guide, free cash and new methods help.', ['V']),
];
export const answerTemplate = classify('response-aim', 'c7', 'easy', {
  ask: 'At which condition is this response chiefly aimed?',
  labels: TERM,
  scenes: ANSWERS,
  hint: 'What was the trouble before the firm acted?',
});

export const RESPOND: StatementBank = {
  trues: [
    ['Extra stock helps a firm to ride out volatile deliveries', 'The stock fills the gaps when deliveries drop.'],
    ['Collecting and sharing information works against uncertainty', 'It narrows down what may happen.'],
    ['Specialists and a clearer structure help with complexity', 'Each part and its links are then in expert hands.'],
    ['Small experiments help when the evidence is ambiguous', 'A test shows which reading holds, at low cost.'],
    ['Plain and frequent news helps staff who are afraid', 'People act more easily when they know what is known.'],
    ['Ready cash and short plans help in an unprecedented crisis', 'The firm can survive and change course while it learns.'],
  ],
  falses: [
    ['In an unprecedented crisis last year’s plan should be followed exactly', 'Relied on experience that does not exist.', 'Last year holds no case of the kind, so the plan has to be made afresh.'],
    ['When rules differ in thirty countries, one person should handle them all', 'Met complexity with fewer experts.', 'Many linked parts call for specialists.'],
    ['When staff are afraid, it is best to tell them nothing', 'Expected silence to calm people.', 'Silence leaves room for rumour and more dread.'],
    ['Extra stock shows which reading of an unclear survey is right', 'Used the cure for volatility on ambiguity.', 'An experiment can show that; stock cannot.'],
    ['When the outcome is uncertain, collecting facts is a waste', 'Turned the remedy round.', 'Facts about what may happen are just what is missing.'],
    ['When evidence has two meanings, the firm should launch in every city at once', 'Skipped the test.', 'A small trial costs less if the chosen reading is wrong.'],
  ],
};
export const respondTemplate = statements('responses', 'c7', 'medium', 'how a business responds to VUCAFU conditions', 'Match the remedy with what makes the condition hard.', RESPOND);

export const PLANS: PickItem[] = [
  {
    ask: 'Deliveries of yarn to a mill in Erode swing between 2 and 20 tonnes a week. Over a month they come to what the mill needs. Yarn keeps well. What is the most direct remedy?',
    correct: 'Hold more yarn in stock',
    wrong: [
      ['Run a trial to find out what yarn means to buyers', 'Used the cure for ambiguity.', 'Nothing here is unclear in meaning; the supply swings.'],
      ['Appoint a specialist for each country', 'Used the cure for complexity.', 'The trouble is one swinging supply, not many linked parts.'],
      ['Stop taking orders until deliveries are steady', 'Gave up sales that the mill could keep.', 'The monthly total is enough; only the timing is uneven.'],
    ],
    hint: 'The total is right and only the timing is wrong. What bridges time?',
    because: 'The supply is volatile. Stock built up in weeks of 20 tonnes covers the weeks of 2 tonnes.',
  },
  {
    ask: 'Milk reaches a sweet maker in amounts that jump about from day to day. Milk spoils in two days. Which remedy suits this case best?',
    correct: 'Line up a second dairy to call on',
    wrong: [
      ['Store three months’ milk in the shop', 'Used the usual remedy where it cannot work.', 'Milk does not keep, so a large stock would be lost.'],
      ['Ask buyers what they think of milk', 'Used a remedy for doubt about buyers.', 'The trouble lies in supply.'],
      ['Tell the staff not to worry about it', 'Used a remedy for fear.', 'The staff are not said to be afraid, and the milk would still be short.'],
    ],
    hint: 'What does the usual remedy for volatility need that milk does not have?',
    because: 'The supply is volatile, but stock is no use for goods that spoil. A reserve source gives the same cushion.',
  },
  {
    ask: 'There is talk that a large chain may open in Hubballi. A local grocer does not know if this is true and has to decide on a ten-year lease this month. What should come first?',
    correct: 'Find out more about the chain’s plans',
    wrong: [
      ['Fill the store with a year’s goods', 'Used the cure for volatility.', 'The trouble is an open question, not swings in supply.'],
      ['Split the shop into regional divisions', 'Used the cure for complexity.', 'One shop has no web of parts to divide.'],
      ['Sign the lease at once to end the doubt', 'Took deciding for knowing.', 'Signing does not make the chain stay away.'],
    ],
    hint: 'What does the grocer lack?',
    because: 'The case is one of uncertainty: what is missing is knowledge of what will happen. Information comes before a commitment of ten years.',
  },
  {
    ask: 'A pump exporter now sells in 25 countries. Taxes, safety rules and shipping papers differ, and an error in one country delays goods for three others. Two clerks do all the paperwork. What is the best change?',
    correct: 'Form regional teams with their own experts',
    wrong: [
      ['Keep more pumps in the main store', 'Used the cure for volatility.', 'Errors in the papers would delay these pumps as well.'],
      ['Wait until all countries have the same rules', 'Waited for the outside world to change.', 'The firm cannot bring that about.'],
      ['Launch one more pump as a small trial', 'Used the cure for ambiguity.', 'A new product would add to the tangle.'],
    ],
    hint: 'What makes the work hard: swings, doubt, or many linked parts?',
    because: 'The case is one of complexity. Specialists and a clearer structure bring the many linked parts under control.',
  },
  {
    ask: 'A biscuit firm tries its first health drink. Early sales in one town can mean that the drink is too dear or that the bottle looks like medicine. The two readings are equally sound. What should it do next?',
    correct: 'Try a new price in one area and a new bottle in another',
    wrong: [
      ['Choose the reading that the oldest manager prefers', 'Settled a question of fact by rank.', 'The evidence supports both readings; rank adds no evidence.'],
      ['Change the price and the bottle together, everywhere', 'Made a test from which nothing can be learned.', 'If sales rose, the firm would not know which change had done it.'],
      ['Build up a large stock of the drink in every town', 'Used the cure for volatility.', 'More stock does not show why buyers hold back.'],
    ],
    hint: 'How can the firm find out which reading holds?',
    because: 'The case is one of ambiguity. Changing one thing in each area shows which reading is right, at a small cost.',
  },
  {
    ask: 'After news of a strange illness in another State, the staff of a call centre are too frightened to come in. The doctors say that the office is safe. What is the best first step?',
    correct: 'Share the doctors’ advice and offer work from home',
    wrong: [
      ['Say nothing, so that the fear dies away unnoticed', 'Expected silence to calm people.', 'Rumour fills the silence and feeds the dread.'],
      ['Order more computers in case prices swing next month', 'Used the cure for volatility.', 'The trouble is fear, not prices.'],
      ['Dismiss everybody who is afraid and hire new staff', 'Punished a feeling that new staff would share.', 'New staff would read the same news.'],
    ],
    hint: 'What stops the work: the office or the feeling?',
    because: 'The case is one of fear of the unknown. Plain facts, visible safety and a way to go on working let people act again.',
  },
  {
    ask: 'An event with no known parallel closes all the cinemas in the country. A chain’s manager proposes to follow the plan written for the slack season. Why is this unwise?',
    correct: 'That plan rests on past cases, and none is like this',
    wrong: [
      ['That plan would work, but only if it were kept secret', 'Took the plan to be sound.', 'Secrecy does not make an unsuitable plan suitable.'],
      ['Plans are of no use to a firm in any kind of situation', 'Threw out all planning.', 'Short plans that are revised often are very useful here.'],
      ['Slack seasons are more serious than events of this kind', 'Moved the weight the wrong way.', 'In a slack season some cinemas are still open.'],
    ],
    hint: 'What was the slack-season plan based on?',
    because: 'The case is one of unprecedentedness. Experience gives no guide, so the chain must protect its cash, plan for short periods and learn as it goes.',
  },
  {
    ask: 'A shop’s sales swing sharply every week, and nobody is sure why. The owner has money for only one step. A consultant says: “First ask what is hardest for you to live with.” The shop runs out of goods in the strong weeks and loses its best buyers. Which step comes first?',
    correct: 'More stock, to serve the strong weeks',
    wrong: [
      ['A two-year study of why sales swing', 'Chose knowledge over the urgent loss.', 'The buyers would be gone before the study ended.'],
      ['Regional teams with their own experts', 'Used the cure for complexity.', 'One shop has no web of parts.'],
      ['Less stock, to save rent on the store', 'Moved the wrong way.', 'The shop would run out even sooner.'],
    ],
    hint: 'What is the harm that has to be stopped now?',
    because: 'The harm comes from running out in strong weeks. Stock cushions volatile sales at once, even before the cause is known.',
  },
];
export const planTemplate = pick('response-choice', 'c7', 'complex', PLANS);
