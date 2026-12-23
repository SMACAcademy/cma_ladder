/**
 * E27 word templates: the internal and external environment, the micro and macro parts of the external one, the six PESTEL
 * factors, how the analysis is used and where it falls short. Every event is keyed by the change itself,
 * and events that could fairly sit under two factors are left out or never offered against each other.
 */
import { builders, type Label, type PickItem, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, statements, twoStatements, pick } = builders('E27');

// ---------------------------------------------------------------- c1: internal and external

type Side = 'inYes' | 'outNo' | 'inNo' | 'outYes';
const SIDE: Record<Side, Label> = {
  inYes: { name: 'Internal, as it is within the firm’s control', why: 'The internal environment is what the firm itself can shape.' },
  outNo: { name: 'External, as it is outside the firm’s control', why: 'The external environment is what the firm has to respond to and cannot command.' },
  inNo: { name: 'Internal, as it is outside the firm’s control', why: 'What lies outside the firm’s control is external.' },
  outYes: { name: 'External, as it is within the firm’s control', why: 'What lies within the firm’s control is internal.' },
};
const I = (text: string, because: string): Scene<Side> => ({ text, is: 'inYes', near: 'outNo', because });
const O = (text: string, because: string): Scene<Side> => ({ text, is: 'outNo', near: 'inYes', because });
export const SIDE_SCENES: Scene<Side>[] = [
  I('How a pump maker divides work between its three departments.', 'The firm draws up its own structure.'),
  I('The values that the founders of a bakery want all staff to follow.', 'A firm sets its own values.'),
  I('The mix of own funds and loans that a printing firm uses.', 'The firm chooses how it is financed.'),
  I('The training that a courier firm gives its new riders.', 'The firm decides on its own training.'),
  I('The age and condition of a dairy’s own chilling plant.', 'The firm can repair or replace its own plant.'),
  O('A rise in the interest rate that all banks charge on loans.', 'No single firm sets the rate for all banks.'),
  O('A new law on how food packets must be labelled.', 'The law is made by the legislature.'),
  O('A fall in the number of children born in the country.', 'Births in the country are beyond any firm.'),
  O('A price cut by a rival shoe maker.', 'The rival takes its own decisions.'),
  O('A cyclone that shuts a port for a week.', 'Nobody controls the weather.'),
];
export const sideTemplate = classify('in-out', 'c1', 'easy', {
  ask: 'To which part of the business environment does this belong, and why?',
  labels: SIDE,
  scenes: SIDE_SCENES,
  hint: 'Could the firm change this by its own decision?',
});

export const INTERNAL: StatementBank = {
  trues: [
    ['The skills of the firm’s own staff belong to its internal environment', 'The firm chooses, trains and rewards its staff.'],
    ['A firm can change its internal environment more easily than its external one', 'Internal matters are under its own control.'],
    ['Looking inside the firm shows its strong and weak points', 'Strong and weak points are features of the firm itself.'],
    ['A study of the external environment shows opportunities and threats', 'Chances and dangers arise outside the firm.'],
    ['A change outside may call for a change inside the firm', 'A firm answers outside events through its own plans, people and methods.'],
    ['The external environment keeps changing, so it must be watched', 'Laws, tastes, methods and prices do not stand still.'],
  ],
  falses: [
    ['Competitors are part of a firm’s internal environment', 'Took nearness for control.', 'Competitors are close to the firm but outside its control.'],
    ['A firm’s capital structure is part of its external environment', 'Put a decision of the firm outside it.', 'The firm itself chooses its mix of own and borrowed funds.'],
    ['A large firm has no external environment', 'Took size for complete control.', 'Even the largest firm must live with laws, rivals and the weather.'],
    ['Weak points of a firm are found by studying the weather and the law', 'Looked outside for a fact that is inside.', 'Weak points lie within the firm; outside lie opportunities and threats.'],
    ['A firm need not respond to what it cannot control', 'Took “cannot control” for “can ignore”.', 'It cannot stop the change, but it can prepare for it and adapt.'],
    ['The external environment is the same for every industry', 'Overlooked that industries are affected differently.', 'A failed monsoon matters to a tractor maker far more than to a software firm.'],
  ],
};
export const internalTemplate = statements('environment', 'c1', 'medium', 'the business environment', 'Inside means under the firm’s control; outside means not.', INTERNAL);

export const OUTSIDE_ITEMS: SortItem[] = [
  { text: 'The price that rival brands charge', in: true, because: 'Rivals set their own prices: external.' },
  { text: 'The age pattern of the population', in: true, because: 'No firm controls population: external.' },
  { text: 'The rate of inflation', in: true, because: 'It is a feature of the whole economy: external.' },
  { text: 'The wheat harvest of the year', in: true, because: 'It depends on farmers and the weather: external.' },
  { text: 'The food safety law', in: true, because: 'It is made by the legislature: external.' },
  { text: 'The factory’s own layout', in: false, because: 'The factory plans its layout: internal.' },
  { text: 'The owners’ aims for the firm', in: false, because: 'Aims are set within the firm: internal.' },
  { text: 'The skill of its own bakers', in: false, because: 'It hires and trains its bakers: internal.' },
  { text: 'Its choice between shares and loans', in: false, because: 'The firm decides how to finance itself: internal.' },
  { text: 'Its rules for promoting staff', in: false, because: 'The firm makes its own staff rules: internal.' },
];
export const outsideTemplate = sort('external-sort', 'c1', 'complex', {
  ask: 'Which of these belong to the **external** environment of a biscuit factory?',
  items: OUTSIDE_ITEMS,
  hint: 'For each, ask whether the factory itself decides it.',
});

// ---------------------------------------------------------------- c2: micro and macro; the six letters

type Near = 'supplier' | 'customer' | 'rival' | 'middle';
const NEAR: Record<Near, Label> = {
  supplier: { name: 'Suppliers', why: 'Suppliers provide the firm with materials, parts and services.' },
  customer: { name: 'Customers', why: 'Customers buy what the firm makes, for use or for their own business.' },
  rival: { name: 'Competitors', why: 'Competitors offer buyers another choice for the same need.' },
  middle: { name: 'Marketing intermediaries', why: 'Intermediaries help the firm to reach its buyers, for example by stocking or carrying its goods.' },
};
const n = (is: Near, near: Near, text: string, because: string): Scene<Near> => ({ text, is, near, because });
export const NEAR_SCENES: Scene<Near>[] = [
  n('supplier', 'middle', 'The only mill that spins a special yarn tells a towel maker that yarn will come two weeks late.', 'The mill provides the towel maker with material.'),
  n('supplier', 'rival', 'The dairies that sell milk to an ice-cream maker ask it for a higher price.', 'The dairies provide its main input.'),
  n('supplier', 'customer', 'A tractor maker is offered 60 days’ credit by the workshop from which it buys engine parts.', 'The workshop provides the tractor maker with parts.'),
  n('customer', 'middle', 'Families who drink a tea brand say that they find the new blend too strong.', 'They buy the tea to drink it.'),
  n('customer', 'supplier', 'A hospital that uses a firm’s bed sheets wants them in a thicker cloth.', 'The hospital buys the sheets for its own use.'),
  n('customer', 'rival', 'Farmers who use a pump brand ask for a model that runs on solar power.', 'They buy and use the pumps.'),
  n('rival', 'middle', 'A second sweet shop opens next to an old one and sells the same sweets for less.', 'It offers buyers another choice for the same need.'),
  n('rival', 'supplier', 'Another bus company starts a faster service on the same route.', 'It seeks the same passengers.'),
  n('middle', 'customer', 'Wholesalers who carry a soap brand to village shops ask its maker for a larger margin.', 'They stand between the maker and its buyers.'),
  n('middle', 'supplier', 'The agents who place a toy maker’s goods in shops want to be paid monthly.', 'They help the maker to reach its buyers.'),
];
export const nearTemplate = classify('micro-part', 'c2', 'easy', {
  ask: 'Which part of the firm’s micro environment is speaking or acting here?',
  labels: NEAR,
  scenes: NEAR_SCENES,
  hint: 'Do they sell to the firm, buy from it, compete with it, or carry its goods to buyers?',
});

type Ring = 'microRight' | 'macroRight' | 'microWrong' | 'macroWrong';
const RING: Record<Ring, Label> = {
  microRight: { name: 'Micro, as it comes from the firm’s own circle', why: 'The micro environment is the firm’s own circle: suppliers, customers, rivals and intermediaries.' },
  macroRight: { name: 'Macro, as it touches firms in general', why: 'The macro environment is made of wide forces that reach firms in general.' },
  microWrong: { name: 'Micro, as it touches firms in general', why: 'What touches firms in general is macro.' },
  macroWrong: { name: 'Macro, as it comes from the firm’s own circle', why: 'What comes from the firm’s own circle is micro.' },
};
const mi = (text: string, because: string): Scene<Ring> => ({ text, is: 'microRight', near: 'macroRight', because });
const ma = (text: string, because: string): Scene<Ring> => ({ text, is: 'macroRight', near: 'microRight', because });
export const RING_SCENES: Scene<Ring>[] = [
  mi('A paint maker’s largest dealer decides to stock a second brand.', 'The dealer is one of its intermediaries.'),
  mi('The box supplier of a sweet shop closes down.', 'The supplier belongs to the shop’s own circle.'),
  mi('A school that orders uniforms from a tailoring firm wants delivery a month earlier.', 'The school is a customer of the firm.'),
  mi('A garage loses car owners to a new workshop on the same street.', 'The new workshop is a direct rival.'),
  mi('The transport firm that delivers a brewery’s ginger ale asks for a new contract.', 'It carries the firm’s goods to buyers.'),
  ma('Prices rise by 9% in a year all over the country.', 'Inflation reaches every firm.'),
  ma('Parliament passes a law that raises the lowest wage any employer may pay.', 'The law reaches all employers.'),
  ma('Families across the country become smaller.', 'A change in population reaches many industries.'),
  ma('Mobile internet reaches almost every village.', 'New technology of this kind reaches firms in general.'),
  ma('Summers grow hotter from decade to decade.', 'The climate reaches every firm in some way.'),
];
export const ringTemplate = classify('micro-macro', 'c2', 'medium', {
  ask: 'Does this belong to the micro or the macro environment, and why?',
  labels: RING,
  scenes: RING_SCENES,
  hint: 'Is it one of the firm’s own contacts and rivals, or a wide force?',
});

export const LETTERS: PickItem[] = [
  { ask: 'What does the **P** in PESTEL stand for?', correct: 'Political', wrong: [['Psychological', 'Thought of the minds of buyers.', 'Attitudes of people come under S.'], ['Price', 'Thought of the marketing mix.', 'Price is a decision of the firm.'], ['Production', 'Thought of the work inside the firm.', 'PESTEL looks outside the firm.']], hint: 'It is about governments.', because: 'P covers the government: its stability, its policy and its relations with other countries.' },
  { ask: 'What does the **S** in PESTEL stand for?', correct: 'Societal', wrong: [['Strategic', 'Took the use of the analysis for one of its factors.', 'PESTEL helps to form strategy; it is not one of the factors.'], ['Supplier', 'Took a part of the micro environment.', 'PESTEL deals with the macro environment.'], ['Structural', 'Thought of the firm’s own structure.', 'The structure of the firm is internal.']], hint: 'It is about people and how they live.', because: 'S covers population, age, attitudes, lifestyle and culture. It is also written “social” or “socio-cultural”.' },
  { ask: 'What does the **T** in PESTEL stand for?', correct: 'Technological', wrong: [['Threat', 'Took the T of another tool.', 'A threat is a result that the analysis may find, not a factor.'], ['Taxation', 'Picked one subject of government policy.', 'Taxes are not a separate factor.'], ['Trade', 'Picked one subject of government policy.', 'Trade is not a separate factor.']], hint: 'It is about new methods and inventions.', because: 'T covers innovation, automation, research and the spread of new methods.' },
  { ask: 'What does the **L** in PESTEL stand for?', correct: 'Legal', wrong: [['Local', 'Thought of the place of business.', 'Place is not one of the factors.'], ['Labour', 'Picked one subject of law.', 'Laws on labour are only a part of L.'], ['Liquidity', 'Thought of the firm’s cash.', 'The firm’s cash is an internal matter.']], hint: 'It is about statutes and courts.', because: 'L covers laws and rulings on consumers, competition, employment, patents and safety.' },
  { ask: 'PESTEL has two Es. What do they stand for?', correct: 'Economic and environmental', wrong: [['Economic and educational', 'Missed the natural environment.', 'Education is part of society, under S.'], ['Employment and environmental', 'Took one economic matter for the whole factor.', 'Employment is one of many economic matters.'], ['Ethical and economic', 'Used a letter from a longer version of the tool.', 'In PESTEL the second E is the natural environment.']], hint: 'One is about income and prices, the other about nature.', because: 'The first E is economic: income, prices, interest and exchange rates. The second is environmental: climate, weather and natural resources.' },
  { ask: 'Which of these is **not** one of the PESTEL factors?', correct: 'Managerial', wrong: [['Societal', 'Left out S.', 'S is one of the six.'], ['Technological', 'Left out T.', 'T is one of the six.'], ['Political', 'Left out P.', 'P is one of the six.']], hint: 'Which one lies inside the firm?', because: 'The firm’s managers are part of its internal environment. PESTEL covers only outside factors.' },
  { ask: 'Which environment does a PESTEL analysis study?', correct: 'The macro environment', wrong: [['The internal environment', 'Turned the tool inward.', 'It looks outside the firm.'], ['The micro environment', 'Stopped at the firm’s own circle.', 'Suppliers, customers and rivals are not its subject.'], ['The office environment', 'Took the everyday sense of the word.', 'It studies wide outside forces, not the workplace.']], hint: 'Think of forces that reach firms in general.', because: 'Its six factors are the wide forces that reach every firm in some way: the macro environment.' },
  { ask: 'How many factors does a PESTEL analysis have?', correct: 'Six', wrong: [['Five', 'Counted the letter E only once.', 'There are two Es, with different meanings.'], ['Four', 'Thought of the older form, PEST.', 'PEST has no environmental and legal factors.'], ['Seven', 'Added one factor too many.', 'P, E, S, T, E and L make six.']], hint: 'Count the letters.', because: 'Political, economic, societal, technological, environmental and legal: six.' },
];
export const lettersTemplate = pick('letters', 'c2', 'easy', LETTERS);

export const MACRO_ITEMS: SortItem[] = [
  { text: 'A general fall in household incomes', in: true, because: 'It is an economic factor of the macro environment.' },
  { text: 'A rising share of old people in the population', in: true, because: 'It is a societal factor of the macro environment.' },
  { text: 'A new patent law', in: true, because: 'It is a legal factor of the macro environment.' },
  { text: 'A shortage of ground water in the region', in: true, because: 'It is an environmental factor of the macro environment.' },
  { text: 'A national election with an uncertain result', in: true, because: 'It is a political factor of the macro environment.' },
  { text: 'A rival’s festival discount', in: false, because: 'A rival belongs to the micro environment.' },
  { text: 'A complaint from the firm’s largest buyer', in: false, because: 'A buyer belongs to the micro environment.' },
  { text: 'A quarrel between two of the firm’s managers', in: false, because: 'This is within the firm.' },
  { text: 'A late delivery by the firm’s cloth supplier', in: false, because: 'A supplier belongs to the micro environment.' },
  { text: 'An old machine that often stops', in: false, because: 'The firm’s own machine is internal.' },
];
export const macroTemplate = sort('macro-sort', 'c2', 'complex', {
  ask: 'A garment firm prepares a PESTEL analysis. Which of these belong **in it**?',
  items: MACRO_ITEMS,
  hint: 'PESTEL takes wide outside forces, not the firm itself or its own circle.',
});

// ---------------------------------------------------------------- c3 to c5: the six factors

type Factor = 'P' | 'E' | 'S' | 'T' | 'N' | 'L';
const FACTOR: Record<Factor, Label> = {
  P: { name: 'Political', why: 'Political factors are about the government: who governs, how firmly, and how it stands towards business and other countries.' },
  E: { name: 'Economic', why: 'Economic factors are about income, prices, interest rates, exchange rates and jobs.' },
  S: { name: 'Societal', why: 'Societal factors are about people: their number, age, habits, attitudes and culture.' },
  T: { name: 'Technological', why: 'Technological factors are about inventions, automation and new methods.' },
  N: { name: 'Environmental', why: 'Environmental factors are about nature: weather, climate, pollution and natural resources.' },
  L: { name: 'Legal', why: 'Legal factors are about laws in force and rulings of courts and regulators.' },
};
const g = (is: Factor, near: Factor, text: string, because: string, not: Factor[] = []): Scene<Factor> => ({ text, is, near, because, not });
const CHANGE = 'Classify the change itself, not its later effects.';

export const GOVERN: Scene<Factor>[] = [
  g('P', 'L', 'The ruling coalition breaks up, and nobody knows which parties will govern next.', 'The change is in who governs.'),
  g('P', 'S', 'A general election is due, and the two main parties hold opposite views on foreign companies.', 'The change turns on which party will govern.'),
  g('P', 'E', 'The governments of two neighbours fall out and call their ambassadors home.', 'The change is in relations between governments.'),
  g('P', 'L', 'A military group seizes power in a country where a firm has a factory.', 'The change is in who holds power.'),
  g('P', 'L', 'A State’s government falls after losing its majority in the assembly.', 'The change is in the stability of government.'),
  g('P', 'E', 'Two governments that had long been on bad terms sign a treaty of friendship.', 'The change is in relations between governments.', ['L']),
  g('L', 'P', 'The Supreme Court rules that a drug firm’s patent is not valid.', 'It is a ruling of a court.', ['T']),
  g('L', 'S', 'An amended Act gives buyers of faulty goods the right to a full refund.', 'It is a law that protects consumers.'),
  g('L', 'P', 'The competition regulator fines three cement firms for fixing prices together.', 'It is the enforcement of competition law.', ['E']),
  g('L', 'S', 'A statute limits the hours that a driver may work in a day.', 'It is a law on employment.'),
  g('L', 'T', 'An Act comes into force under which firms must get consent before they store personal data.', 'It is a new legal duty.'),
];
export const PEOPLE: Scene<Factor>[] = [
  g('E', 'P', 'The general level of prices rises by 8% in a year.', 'Inflation is about prices in the economy.'),
  g('E', 'L', 'Banks everywhere charge two percentage points more on loans than last year.', 'Interest rates belong to the economy.', ['P']),
  g('E', 'P', 'The rupee loses a tenth of its value against the dollar.', 'The exchange rate belongs to the economy.'),
  g('E', 'S', 'The national income falls for two quarters in a row.', 'The change is in the growth of the economy.'),
  g('E', 'P', 'Unemployment rises in every State, and households have less to spend.', 'Jobs and spending power belong to the economy.', ['S']),
  g('S', 'E', 'The share of people above 65 in the population is growing steadily.', 'The change is in the age of the population.'),
  g('S', 'E', 'Most young couples now choose to have only one child.', 'The change is in family habits.'),
  g('S', 'N', 'More and more people give up meat as a matter of belief.', 'The change is in beliefs and food habits.'),
  g('S', 'L', 'Parents have come to value sports as a career for their daughters.', 'The change is in attitudes.'),
  g('S', 'E', 'City dwellers now care more about fitness and join walking clubs.', 'The change is in lifestyle.'),
];
export const NATURE: Scene<Factor>[] = [
  g('T', 'E', 'Robots can now stitch a shirt without a human hand.', 'The change is a new method of production.'),
  g('T', 'S', 'A new chip lets a phone translate speech between ten languages at once.', 'The change is an invention.'),
  g('T', 'L', 'A laboratory finds a way to store blood for a year.', 'The change is a result of research.'),
  g('T', 'S', 'Printers appear that can build machine parts from metal powder in an hour.', 'The change is a new method of production.'),
  g('T', 'E', 'Software learns to read X-ray pictures as well as an expert does.', 'The change is an advance in computing.'),
  g('N', 'E', 'The monsoon fails for the second year running.', 'The change is in the weather.'),
  g('N', 'T', 'Floods cover a coastal industrial area more often than they did.', 'The change is in natural events.'),
  g('N', 'S', 'The ground water under a district has almost run out.', 'The change is in a natural resource.'),
  g('N', 'P', 'Smoke and dust make the air of a city unfit to breathe for weeks.', 'The change is in the state of the air.'),
  g('N', 'S', 'Average temperatures in the tea hills rise from decade to decade.', 'The change is in the climate.'),
];

const FACTOR_HINT = 'What has changed: the government, the economy, people, methods, nature or the law?';
const name = (tag: string, c: string, scenes: Scene<Factor>[]) => classify(tag, c, 'easy', { ask: 'Which PESTEL factor is this?', labels: FACTOR, scenes, hint: FACTOR_HINT, conventions: [CHANGE] });
export const governTemplate = name('political-legal', 'c3', GOVERN);
export const peopleTemplate = name('economic-societal', 'c4', PEOPLE);
export const natureTemplate = name('technological-environmental', 'c5', NATURE);

export const ALL_FACTORS: Scene<Factor>[] = [...GOVERN, ...PEOPLE, ...NATURE];
const find = (tag: string, c: string, targets: Factor[]) =>
  spot(tag, c, 'medium', { targets, ask: (label) => `Which of these is ${/^E/.test(label) ? 'an' : 'a'} **${label.toLowerCase()}** factor in a PESTEL analysis?`, labels: FACTOR, scenes: ALL_FACTORS, hint: FACTOR_HINT, conventions: [CHANGE] });
export const findGovernTemplate = find('find-political-legal', 'c3', ['P', 'L']);
export const findPeopleTemplate = find('find-economic-societal', 'c4', ['E', 'S']);
export const findNatureTemplate = find('find-technological-environmental', 'c5', ['T', 'N']);

const two = (tag: string, c: string, scenes: Scene<Factor>[]) => pair(tag, c, 'complex', { ask: 'Name the PESTEL factor in each case.', labels: FACTOR, scenes, hint: FACTOR_HINT, conventions: [CHANGE] });
/** Each pair question mixes its own two factors with a third, so that the second case cannot be had by elimination. */
const of = (f: Factor) => ALL_FACTORS.filter((s) => s.is === f);
export const governPairTemplate = two('pair-political-legal', 'c3', [...GOVERN, ...of('E')]);
export const peoplePairTemplate = two('pair-economic-societal', 'c4', [...PEOPLE, ...of('N')]);
export const naturePairTemplate = two('pair-technological-environmental', 'c5', [...NATURE, ...of('S')]);

// ---------------------------------------------------------------- c6: using the analysis

type Effect = 'OO' | 'TT' | 'OT' | 'TO';
const EFFECT: Record<Effect, Label> = {
  OO: { name: 'An opportunity for both', why: 'This holds only if the change helps both of them.' },
  TT: { name: 'A threat to both', why: 'This holds only if the change harms both of them.' },
  OT: { name: 'An opportunity for the first and a threat to the second', why: 'This holds only if the first gains and the second loses.' },
  TO: { name: 'A threat to the first and an opportunity for the second', why: 'This holds only if the first loses and the second gains.' },
};
const e = (is: Effect, near: Effect, text: string, because: string): Scene<Effect> => ({ text, is, near, because });
export const EFFECT_SCENES: Scene<Effect>[] = [
  e('OT', 'TO', 'The rupee falls against the dollar. The firms are (1) an exporter of spices paid in dollars and (2) a shop that imports phones.', 'Each dollar brings the exporter more rupees and costs the importer more rupees.'),
  e('OT', 'TO', 'A law bans thin plastic bags. The firms are (1) a maker of cloth bags and (2) a maker of thin plastic bags.', 'Shoppers turn to cloth bags, and the plastic bags may no longer be sold.'),
  e('OT', 'OO', 'Heat waves last longer every summer. The firms are (1) a maker of air coolers and (2) a firm that runs open-air summer tours.', 'Coolers sell better, and fewer people want to walk in the heat.'),
  e('TO', 'OT', 'People read the news on their phones and give up paper. The firms are (1) a newspaper printing press and (2) a news app.', 'The press loses work and the app gains readers.'),
  e('TO', 'OT', 'Video calls become so clear that firms stop flying staff to meetings. The firms are (1) a business travel agency and (2) a video-call service.', 'Trips are given up in favour of calls.'),
  e('TO', 'TT', 'People cook less at home and buy cooked food. The firms are (1) a maker of pressure cookers and (2) a maker of ready meals.', 'Less home cooking means fewer cookers and more ready meals.'),
  e('OO', 'OT', 'Interest rates on loans fall sharply. The firms are (1) a builder of flats and (2) a car dealer.', 'Flats and cars are often bought on loan, so cheaper loans help both.'),
  e('OO', 'TO', 'The number of people above 70 grows fast. The firms are (1) a maker of hearing aids and (2) a home nursing service.', 'Older people need both more often.'),
  e('OO', 'OT', 'People become keen on healthy living. The firms are (1) a yoga studio and (2) a maker of fitness bands.', 'Both serve the new interest.'),
  e('TT', 'TO', 'Household incomes fall sharply. The firms are (1) a jewellery shop and (2) a luxury hotel.', 'People cut such spending first.'),
  e('TT', 'OT', 'Cyclones strike a coast more often. The firms are (1) a beach resort and (2) a fishing company.', 'Both lose working days and suffer damage.'),
  e('TT', 'OT', 'The number of births falls year after year. The firms are (1) a maker of baby food and (2) a maker of prams.', 'Both depend on the number of babies.'),
];
export const effectTemplate = classify('opportunity-threat', 'c6', 'medium', {
  ask: 'What does the change mean for the two firms?',
  labels: EFFECT,
  scenes: EFFECT_SCENES,
  hint: 'Take the firms one at a time: does demand rise or fall, or does cost?',
  conventions: ['Judge by the direct effect if the firms go on as they are.'],
});

export const USE: StatementBank = {
  trues: [
    ['It helps a firm to see outside changes before they strike', 'Regular scanning gives time to prepare.'],
    ['It is useful before a firm enters a foreign market', 'Laws, customs and politics there may be unlike those at home.'],
    ['The same event may be an opportunity for one firm and a threat to another', 'It depends on what each firm sells and buys.'],
    ['After listing the factors, a firm should judge which matter most', 'A few changes usually have most of the effect.'],
    ['Its results feed into the firm’s long-term plans', 'A plan has to fit the world in which it will be carried out.'],
    ['It should be brought up to date from time to time', 'The factors keep changing.'],
  ],
  falses: [
    ['It measures the skill of the firm’s own managers', 'Turned the tool inward.', 'It studies outside factors only.'],
    ['It is needed only by firms that are making losses', 'Took planning for rescue.', 'Every firm faces outside change, whether or not it makes a profit.'],
    ['It lets a firm control the government and the weather', 'Took knowing for controlling.', 'It helps a firm to adapt; the factors stay outside its control.'],
    ['Every factor it lists is a threat', 'Overlooked the other half.', 'Many changes open new chances.'],
    ['Once the list is written, the work is finished', 'Stopped before the use.', 'The firm must still judge the effects and act on them.'],
    ['An analysis made for one country will serve for any other', 'Assumed the same outside world everywhere.', 'Laws, incomes, customs and climate differ, so each country needs its own.'],
  ],
};
export const useTemplate = statements('use', 'c6', 'medium', 'a PESTEL analysis', 'Outside factors, seen early, judged, then acted on.', USE);

export const RESPONSES: PickItem[] = [
  {
    ask: 'Ganesan’s firm makes diesel pumps. Its PESTEL analysis finds that a law from next April will ban pumps above a certain noise level. Most of its pumps are above it. What is the best use of this finding?',
    correct: 'Redesign the pumps before the law starts',
    wrong: [
      ['Wait and see whether anyone is fined after April', 'Gave away the time that the analysis had won.', 'The value of the finding is that there is still time to act.'],
      ['Leave it out, as a firm cannot change the law', 'Took “cannot control” for “can ignore”.', 'The firm can change its pumps even if it cannot change the law.'],
      ['Make more of the present pumps for sale next year', 'Acted against the finding.', 'Those pumps could not be sold after April.'],
    ],
    hint: 'What can the firm change, and by when?',
    because: 'The law is outside its control, but its product is not. The early warning gives it time to adapt.',
  },
  {
    ask: 'A firm’s PESTEL analysis lists sixty outside changes. What should it do next?',
    correct: 'Pick out the few that are likely and would matter most',
    wrong: [
      ['Give an equal budget to each of the sixty changes', 'Treated all factors as equal.', 'Most of the sixty will have little effect.'],
      ['Act only on the ones that come first in alphabetical order', 'Ranked by a rule that has no meaning.', 'The order should follow the likely effect on the firm.'],
      ['Add more changes until there are about a hundred on the list', 'Took length for quality.', 'A longer list makes it harder to see what matters.'],
    ],
    hint: 'Can a firm act on sixty things at once?',
    because: 'Time and money are limited, so a firm ranks the changes by likelihood and effect and acts on the leading few.',
  },
  {
    ask: 'A Tiruppur garment firm has a good PESTEL analysis of India. It now plans a factory in Kenya. What should it do about the analysis?',
    correct: 'Make a fresh one for Kenya',
    wrong: [
      ['Use the Indian one, as the six factors are the same', 'Took the headings for the findings.', 'The headings are the same, but what stands under each one differs.'],
      ['Skip it, as PESTEL is only for the home country', 'Limited the tool to the home market.', 'It is most useful where the firm knows the surroundings least.'],
      ['Use the Indian one but change the wage rates', 'Changed one figure out of many.', 'Politics, law, customs and climate are different as well.'],
    ],
    hint: 'Are the laws, politics and customs of Kenya those of India?',
    because: 'The outside world of a factory in Kenya is Kenya’s, so every factor has to be studied again.',
  },
  {
    ask: 'In what order are the steps of a PESTEL analysis best taken?',
    correct: 'List the changes, judge their effect, plan the response, review',
    wrong: [
      ['Plan the response, list the changes, review, judge their effect', 'Planned before knowing what had changed.', 'A response needs a change to respond to.'],
      ['Judge their effect, plan the response, list the changes, review', 'Judged changes that were not yet listed.', 'The changes have to be found first.'],
      ['List the changes, plan the response, judge their effect, review', 'Planned before weighing the effect.', 'Without judging the effect, the firm cannot tell which changes need a response.'],
    ],
    hint: 'What must be known before each step can be taken?',
    because: 'First find what is changing, then ask what it does to this firm, then decide what to do, and later check whether things have moved on.',
  },
  {
    ask: 'A courier firm keeps losing riders. Its study shows that other courier firms in the city keep theirs, and that its own shifts are badly planned. How should this be treated?',
    correct: 'As an internal matter: plan the shifts better',
    wrong: [
      ['As a societal factor: young people no longer want to ride', 'Blamed society for a fault of the firm.', 'Other firms in the same city keep their riders.'],
      ['As a legal factor: ask for a law against leaving', 'Looked to the law for a matter of management.', 'The cause is the firm’s own planning.'],
      ['As an economic factor: wait until jobs become scarce', 'Waited for the outside world to solve it.', 'The firm can correct its shifts today.'],
    ],
    hint: 'Do other firms in the same surroundings have this problem?',
    because: 'If only this firm is affected and the cause is its own planning, the matter is internal and does not belong in a PESTEL list.',
  },
  {
    ask: 'A toy shop chain finds that births in its State are falling while the number of retired people is rising. Which plan uses this finding best?',
    correct: 'Add board games and hobby kits for older people',
    wrong: [
      ['Open more shops that sell only baby toys', 'Moved towards the shrinking group.', 'Fewer births mean fewer buyers of baby toys.'],
      ['Change nothing, as population changes slowly', 'Took slow for unimportant.', 'A slow change is easy to foresee and hard to reverse, so it is a good basis for planning.'],
      ['Ask the government to raise the number of births', 'Tried to change an outside factor.', 'The firm can change its goods, not the birth rate.'],
    ],
    hint: 'Which group of buyers is growing?',
    because: 'A societal change that shrinks one group of buyers and enlarges another is met by moving the range towards the growing group.',
  },
  {
    ask: 'A software firm in Pune studies the outside world and finds that a failed monsoon is likely. A tractor maker finds the same. Why may the two give it different weight?',
    correct: 'It affects their buyers differently',
    wrong: [
      ['One of the two must have made a mistake', 'Expected one answer for every firm.', 'The same fact may matter much to one firm and little to another.'],
      ['The monsoon is an internal matter for the tractor maker', 'Took importance for control.', 'However much it matters, no firm controls the rain.'],
      ['Software firms do not have an external environment', 'Took a small effect for none at all.', 'Other factors, such as new technology, matter to it a great deal.'],
    ],
    hint: 'Who buys tractors, and who buys software?',
    because: 'Farmers buy tractors and their income depends on the rain. The software firm’s clients hardly depend on it.',
  },
  {
    ask: 'A PESTEL analysis shows that a city will allow only electric taxis from 2030. A taxi firm changes its cars every five years. What does the finding suggest?',
    correct: 'Buy electric cars at the next change',
    wrong: [
      ['Buy a double lot of petrol cars now', 'Acted against the finding.', 'Petrol taxis will lose their use in the city.'],
      ['Sell all the cars and close the firm', 'Took a change for the end of the business.', 'Taxis are still allowed; only the type of car changes.'],
      ['Forget it until the year 2030 comes', 'Gave up the lead time.', 'Cars bought just before 2030 would have to be replaced too soon.'],
    ],
    hint: 'How long will the next cars be in use?',
    because: 'The early warning can be built into the normal cycle of replacement, so that the change costs least.',
  },
];
export const responseTemplate = pick('response', 'c6', 'complex', RESPONSES);

// ---------------------------------------------------------------- c7: limits

type Limit = 'old' | 'overlap' | 'rank' | 'micro' | 'opinion' | 'inside' | 'action';
const LIMIT: Record<Limit, Label> = {
  old: { name: 'It goes out of date', why: 'This limit is about changes that came after the analysis was made.' },
  overlap: { name: 'Its factors overlap', why: 'This limit is about events that fit under more than one heading.' },
  rank: { name: 'It does not rank the factors', why: 'This limit is about long lists in which nothing shows what matters most.' },
  micro: { name: 'It leaves out rivals and suppliers', why: 'This limit is about the firm’s own circle, the micro environment.' },
  opinion: { name: 'It rests on personal judgement', why: 'This limit is about different people reading the same facts in different ways.' },
  inside: { name: 'It does not look inside the firm', why: 'This limit is about faults or strong points of the firm itself.' },
  action: { name: 'It does not act by itself', why: 'This limit is about findings that nobody puts to use.' },
};
const l = (is: Limit, near: Limit, text: string, because: string, not: Limit[] = []): Scene<Limit> => ({ text, is, near, because, not });
export const LIMIT_SCENES: Scene<Limit>[] = [
  l('old', 'opinion', 'A firm plans from a careful analysis made five years ago. Since then the government, two laws and the main technology have changed.', 'The facts have moved on since it was made.', ['action']),
  l('old', 'rank', 'An analysis made in January describes the import rules well. The rules are rewritten in March, and nobody revises the analysis.', 'A change after the date of the analysis is not in it.', ['action']),
  l('overlap', 'opinion', 'A tax on smoke from factories is a matter of policy, of law, of cost and of clean air, so it could be entered under four of the headings.', 'One event fits under several headings.', ['action']),
  l('overlap', 'rank', 'The same new rule on work from home appears in a report three times, under three different letters.', 'One event has been counted under several headings.'),
  l('rank', 'action', 'A report lists 85 changes, one after another. The directors cannot tell which three need their attention.', 'The tool gives a list but no order of importance.'),
  l('rank', 'overlap', 'A small change in postal rates and a ban on the firm’s main product stand side by side in the table with nothing to tell them apart.', 'The table does not show which one matters more.', ['opinion', 'action']),
  l('micro', 'inside', 'A shop’s analysis finds all six factors favourable. Yet sales fall, because a new shop across the road charges less.', 'A direct rival is part of the micro environment, which the tool does not cover.', ['old']),
  l('micro', 'inside', 'A firm studies all six factors with care, but nobody notices that its only supplier of glass is close to ruin.', 'A supplier is part of the micro environment, which the tool does not cover.', ['old', 'action']),
  l('opinion', 'rank', 'Two managers are given the same facts about a coming election. One calls it a grave threat, the other a chance to grow.', 'The reading depends on the person who makes it.', ['overlap']),
  l('opinion', 'old', 'The analyst dislikes new technology and marks every item under T as a danger, though the facts do not support this.', 'The view of one person has coloured the result.', ['rank']),
  l('inside', 'micro', 'All six factors are favourable, but the firm still loses money because its own machines break down.', 'The fault lies in the firm, which the tool does not examine.'),
  l('inside', 'action', 'The analysis shows a fine opening for solar pumps. It does not tell the firm that none of its own engineers can design one.', 'Skills are internal, and the tool looks only outside.', ['micro']),
  l('action', 'old', 'A complete and correct analysis lies in a drawer. A year later the firm is struck by a change that the analysis had foretold.', 'The finding was there but was not used.'),
  l('action', 'rank', 'Every year a firm writes an excellent analysis with clear priorities, files it, and goes on exactly as before.', 'An analysis helps only when someone acts on it.'),
];
export const limitTemplate = classify('limit', 'c7', 'complex', {
  ask: 'Which limit of a PESTEL analysis does this show most directly?',
  labels: LIMIT,
  scenes: LIMIT_SCENES,
  hint: 'Find the one thing that went wrong, then ask why the analysis did not prevent it.',
});

export const LIMITS: StatementBank = {
  trues: [
    ['An event may fit under more than one of its headings', 'The six factors overlap, for example where a government makes a law about pollution.'],
    ['It needs to be joined with a study of rivals and of the firm itself', 'PESTEL covers only the macro environment.'],
    ['Its findings lose value as time passes', 'The outside world changes after the analysis is made.'],
    ['It cannot tell for certain what will happen', 'It works from present facts and from judgement about the future.'],
    ['Too long a list can hide what matters', 'Without ranking, great and small changes look alike.'],
    ['Two people may reach different results from the same facts', 'Weighing the factors calls for judgement.'],
  ],
  falses: [
    ['It gives an exact forecast of next year’s profit', 'Took a survey of factors for a calculation.', 'It names and weighs outside factors; it does not compute profit.'],
    ['It covers the strong and weak points of the firm', 'Extended it to the internal environment.', 'It looks only outside the firm.'],
    ['It shows by itself which factor matters most', 'Expected the list to rank itself.', 'The firm has to weigh each factor in the light of its own business.'],
    ['It covers each supplier and each rival in detail', 'Extended it to the micro environment.', 'It deals with wide forces, not with the firm’s own circle.'],
    ['It is free from personal opinion', 'Took a neat table for an objective one.', 'People choose what to list and how to weigh it.'],
    ['It stays valid for as long as the firm exists', 'Treated a snapshot as permanent.', 'It has to be revised as the factors change.'],
  ],
};
export const limitsTemplate = statements('limits', 'c7', 'medium', 'the limits of a PESTEL analysis', 'It is a snapshot of wide outside forces, made by people.', LIMITS);
export const limitsTwoTemplate = twoStatements('limits-two', 'c7', 'complex', 'what a PESTEL analysis can and cannot do', 'Test each statement: outside or inside, certain or a judgement?', LIMITS);
