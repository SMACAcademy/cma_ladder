/**
 * E01 word templates: wants and choice (c1), economics as a science and an art (c4), the four definitions
 * (c9), the four parts of the subject (c10) and the two methods of reasoning (c11).
 */
import { builders, type Label, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, statements, twoStatements } = builders('E01');

// ---------------------------------------------------------------- c1: wants, effort and choice

export const WANT_ITEMS: SortItem[] = [
  { text: 'Kiran wants a bicycle and has saved enough to buy one', in: true, because: 'The wish can be met and is backed by the money to pay for it.' },
  { text: 'A family with a steady income wants a second fan for the hall', in: true, because: 'The fan can be bought and the family can pay for it.' },
  { text: 'A tailor with cash in hand wants a faster sewing machine', in: true, because: 'The wish is attainable and the tailor can pay.' },
  { text: 'A salaried clerk wants a seat on tomorrow’s bus to Rewa', in: true, because: 'The seat exists and the clerk can pay the fare.' },
  { text: 'A student with pocket money wants a cup of tea', in: true, because: 'The wish is small, but it can be met and paid for.' },
  { text: 'A child wants to walk on the moon after school', in: false, because: 'The wish cannot be met, so it leads to no economic effort.' },
  { text: 'A person with no money and no credit wishes for a palace', in: false, because: 'No purchasing power stands behind the wish.' },
  { text: 'A traveller wishes to be young again', in: false, because: 'Nothing that is bought or made can meet this wish.' },
  { text: 'A clerk with ₹ 500 in the world dreams of owning an airline', in: false, because: 'The dream is far beyond the clerk’s purchasing power.' },
];
export const wantSortTemplate = sort('economic-wants', 'c1', 'easy', {
  ask: 'Economics counts a wish as a **want** only if it can be met and the person can pay for it. Which of these are wants in this sense?',
  items: WANT_ITEMS,
  hint: 'Two tests: can the wish be met, and can the person pay for it?',
});

export const CHOICE_FACTS: StatementBank = {
  trues: [
    ['Choice is needed because resources are scarce and have several uses', 'If a resource had one use, or were free, nothing would have to be given up.'],
    ['Wants lead to efforts, and efforts lead to satisfaction', 'This chain is the subject matter of economics in its simplest form.'],
    ['Even a very rich country has to choose between uses of its resources', 'Its resources are larger, but its wants still outrun them.'],
    ['Firms are the units of production and households the units of consumption', 'Firms buy factors and sell goods; households buy goods to satisfy wants.'],
    ['Economists assume that a firm aims at profit and a household at satisfaction', 'These two aims guide the usual study of their choices.'],
  ],
  falses: [
    ['Choice is needed only in countries that are poor', 'Tied scarcity to poverty.', 'Scarcity means limited in relation to wants, and that is true everywhere.'],
    ['Efforts lead to wants, and wants lead to production', 'Turned the chain round.', 'The want comes first; it calls out the effort.'],
    ['A resource is scarce only when it is about to run out', 'Took scarce to mean nearly used up.', 'A resource is scarce when there is less of it than people want.'],
    ['Scarcity would end if the State printed more money', 'Took money for resources.', 'More notes do not make more land, labour or machines.'],
    ['The economic problem would remain even if every resource were free', 'Forgot that scarcity causes the problem.', 'With free and unlimited resources nobody would have to choose.'],
  ],
};
export const choiceTemplate = statements('choice-and-scarcity', 'c1', 'medium', 'scarcity and choice', 'Scarce means limited in relation to wants.', CHOICE_FACTS);

// ---------------------------------------------------------------- c4: science and art

export const SCIENCE_ITEMS: SortItem[] = [
  { text: 'Working out why a rise in price reduces the quantity bought', in: true, because: 'Tracing cause and effect is the work of a science.' },
  { text: 'Collecting and classifying facts about household budgets', in: true, because: 'A science begins by observing and sorting facts.' },
  { text: 'Forming a general law from many observations', in: true, because: 'Drawing general laws from facts is what a science does.' },
  { text: 'Testing a theory of wages against real wage records', in: true, because: 'A science checks its theories against the real world.' },
  { text: 'Drawing up rules for a policy that will bring prices down', in: false, because: 'Rules for reaching a given end belong to an art.' },
  { text: 'Using the law of demand to fix a tax rate that meets a target', in: false, because: 'Known principles are being applied to a goal: that is the art side.' },
  { text: 'Advising a State on how to carry out a plan for jobs', in: false, because: 'It tells people what to do, which is the art side.' },
  { text: 'Choosing practical steps to raise a village’s income', in: false, because: 'The aim is to do something, and not only to know.' },
];
export const scienceSortTemplate = sort('economics-as-a-science', 'c4', 'easy', {
  ask: 'Which of these show economics at work as a **science**, and not as an art?',
  items: SCIENCE_ITEMS,
  hint: 'Science is about knowing; art is about doing.',
});

export const SCIENCE_FACTS: StatementBank = {
  trues: [
    ['Economics is a science in its method and an art in its application', 'It studies cause and effect systematically, and its results are used to reach goals.'],
    ['Science helps us to know, while art helps us to act', 'One explains; the other guides action.'],
    ['Economics can be a science although it runs no laboratory experiments', 'Its knowledge is systematic and is tested against observed facts.'],
    ['The laws of economics hold as tendencies, other things being equal', 'They describe people, who do not all react alike.'],
    ['An art lays down rules for reaching a given end', 'Framing rules for policy is the art side of economics.'],
  ],
  falses: [
    ['A subject cannot be both a science and an art', 'Thought the two exclude each other.', 'The same knowledge can explain and can also be applied, as in economics.'],
    ['An art explains cause and effect, while a science applies it', 'Swapped the two sides.', 'Explaining is the science side; applying is the art side.'],
    ['The predictions of economics are as exact as those of physics', 'Expected exact laws of human behaviour.', 'People differ, so economic laws state tendencies.'],
    ['Economics is an art only, since it deals with human beings', 'Thought that only things can be studied scientifically.', 'Human behaviour can also be observed, classified and explained.'],
    ['A science may leave its theories untested', 'Dropped the testing step.', 'Checking theories against facts is part of a science.'],
  ],
};
export const scienceTwoTemplate = twoStatements('science-art-two-statements', 'c4', 'complex', 'economics as a science and an art', 'Knowing or doing? Explaining or applying?', SCIENCE_FACTS);

// ---------------------------------------------------------------- c9: the four definitions

type Definition = 'wealth' | 'welfare' | 'scarcity' | 'growth';
const DEFINITION: Record<Definition, Label> = {
  wealth: { name: 'The wealth definition', why: 'The wealth definition, linked with Adam Smith, sees economics as the study of how wealth is made and used.' },
  welfare: { name: 'The welfare definition', why: 'The welfare definition, linked with Alfred Marshall, puts people and their material well-being first.' },
  scarcity: { name: 'The scarcity definition', why: 'The scarcity definition, linked with Lionel Robbins, is about choice between ends when means are limited.' },
  growth: { name: 'The growth definition', why: 'The growth definition, linked with Paul Samuelson, adds time and growth to the problem of choice.' },
};
const def = (is: Definition, near: Definition, text: string, because: string): Scene<Definition> => ({ text, is, near, because });
export const DEFINITION_SCENES: Scene<Definition>[] = [
  def('wealth', 'welfare', 'This view treats economics as the science of riches: how they are produced, exchanged, shared and used up.', 'Riches alone are the subject here, which marks the wealth definition.'),
  def('wealth', 'welfare', 'Critics called economics a gospel of money because this view cared for riches and forgot human beings.', 'The attack was made on the wealth definition.'),
  def('wealth', 'scarcity', 'This view pictures a person as an ‘economic man’, moved only by gain.', 'The economic man belongs to the wealth definition of the classical writers.'),
  def('wealth', 'growth', 'This is the view of the classical economists, whose best-known book asks what makes nations rich.', 'Adam Smith’s inquiry into the wealth of nations is the root of this definition.'),
  def('welfare', 'wealth', 'This view studies people in the everyday business of life and gives riches only second place.', 'People come first and wealth second: the welfare definition.'),
  def('welfare', 'growth', 'This view counts only the material things that add to human well-being.', 'Material well-being is the mark of the welfare definition.'),
  def('welfare', 'wealth', 'Critics said that by this view the making of harmful goods such as cigarettes would lie outside economics.', 'If only goods that promote well-being count, harmful goods are left out: a criticism of the welfare definition.'),
  def('scarcity', 'growth', 'This view looks at human behaviour as a link between many ends and limited means that have alternative uses.', 'Ends, scarce means and alternative uses make up the scarcity definition.'),
  def('scarcity', 'welfare', 'This view says economics is neutral between ends: it does not judge whether a goal is good or bad.', 'Neutrality between ends is a claim of the scarcity definition.'),
  def('scarcity', 'growth', 'This view rests on the problem of choice, but critics said that it was static and left out growth.', 'Choice without growth is the scarcity definition.'),
  def('growth', 'scarcity', 'This view asks how society uses scarce resources over time, for use now or in the future.', 'The element of time marks the growth definition.'),
  def('growth', 'scarcity', 'This view accepts scarcity and choice but makes economic growth a part of the subject.', 'Adding growth to scarcity gives the growth definition.'),
  def('growth', 'welfare', 'This view is called dynamic, as it weighs the costs and benefits of improving the use of resources from year to year.', 'A dynamic view of better use over the years is the growth definition.'),
];
export const definitionTemplate = classify('which-definition', 'c9', 'easy', {
  ask: 'Which definition of economics is this?',
  labels: DEFINITION,
  scenes: DEFINITION_SCENES,
  hint: 'Look for the leading word: riches, well-being, limited means, or time and growth.',
});
export const definitionPairTemplate = pair('two-definitions', 'c9', 'complex', {
  ask: 'Name the definition of economics behind each view.',
  labels: DEFINITION,
  scenes: DEFINITION_SCENES,
  hint: 'Take each view alone, and find its leading word.',
});
export const DEFINITION_FACTS: StatementBank = {
  trues: [
    ['Adam Smith is linked with the wealth definition', 'Smith’s book on the wealth of nations gave this view its name.'],
    ['Alfred Marshall is linked with the welfare definition', 'Marshall moved the stress from wealth to people.'],
    ['Lionel Robbins is linked with the scarcity definition', 'Robbins built the subject on many ends and scarce means.'],
    ['Paul Samuelson is linked with the growth definition', 'Samuelson added time and growth to scarcity.'],
    ['The growth definition includes the idea of scarcity', 'It accepts unlimited wants and limited resources, and adds time.'],
  ],
  falses: [
    ['Adam Smith is linked with the scarcity definition', 'Swapped Smith and Robbins.', 'Smith is linked with wealth; Robbins with scarcity.'],
    ['Alfred Marshall is linked with the growth definition', 'Swapped Marshall and Samuelson.', 'Marshall is linked with welfare; Samuelson with growth.'],
    ['Lionel Robbins is linked with the wealth definition', 'Swapped Robbins and Smith.', 'Robbins is linked with scarcity; Smith with wealth.'],
    ['Paul Samuelson is linked with the welfare definition', 'Swapped Samuelson and Marshall.', 'Samuelson is linked with growth; Marshall with welfare.'],
    ['The welfare definition puts riches above people', 'Reversed Marshall’s order.', 'Marshall put human well-being first and wealth second.'],
  ],
};
export const definitionFactsTemplate = statements('definitions-and-thinkers', 'c9', 'medium', 'the definitions of economics', 'Smith, Marshall, Robbins, Samuelson: wealth, welfare, scarcity, growth.', DEFINITION_FACTS);

// ---------------------------------------------------------------- c10: the four parts of the subject

type Part = 'consumption' | 'production' | 'exchange' | 'distribution';
const PART: Record<Part, Label> = {
  consumption: { name: 'Consumption', why: 'Consumption is using a good or service to satisfy a want.' },
  production: { name: 'Production', why: 'Production is creating utility by turning resources into goods and services.' },
  exchange: { name: 'Exchange', why: 'Exchange is giving one thing for another, by barter or through money.' },
  distribution: { name: 'Distribution', why: 'Distribution is the sharing of income among land, labour, capital and organisation.' },
};
const part = (is: Part, near: Part, text: string, because: string): Scene<Part> => ({ text, is, near, because });
export const PART_SCENES: Scene<Part>[] = [
  part('consumption', 'exchange', 'A family buys a house and lives in it.', 'The house is used to satisfy the family’s own want.'),
  part('consumption', 'production', 'Vimal drives a new car to visit friends on Sundays.', 'The car serves the owner’s own want; run as a taxi it would be an investment.'),
  part('consumption', 'exchange', 'Passengers eat the idlis they carried for the journey.', 'Eating the idlis uses up their utility.'),
  part('production', 'consumption', 'A carpenter turns planks into a table.', 'Utility is added by changing the form of the wood.'),
  part('production', 'exchange', 'A weaver works cotton yarn into bedsheets for sale.', 'Raw material becomes a finished good.'),
  part('production', 'distribution', 'A nurse in a private clinic dresses patients’ wounds.', 'Providing a service that satisfies a want is production too.'),
  part('exchange', 'production', 'A farmer gives four sacks of rice and receives a calf in return.', 'One good is given for another: this is barter.'),
  part('exchange', 'distribution', 'A villager with a cow looks for someone who has rice to spare and wants a cow.', 'The villager is trying to trade one good for another.'),
  part('exchange', 'consumption', 'Growers and traders strike bargains over onions in the wholesale yard.', 'Goods and money change hands.'),
  part('distribution', 'exchange', 'A mill pays its workers their monthly wages.', 'Labour receives its share of the income.'),
  part('distribution', 'production', 'The income of a farm is split into rent, wages, interest and profit.', 'The income is shared among the four factors.'),
  part('distribution', 'exchange', 'An economist studies how the rent of a plot of land is fixed.', 'How a factor is priced is the question of micro distribution.'),
  part('distribution', 'consumption', 'A report asks whether the nation’s income reaches labour and the owners of capital in fair shares.', 'Sharing the national income among all factors is macro distribution.'),
];
export const partTemplate = classify('part-of-the-subject', 'c10', 'easy', {
  ask: 'Which part of the subject matter of economics does this belong to?',
  labels: PART,
  scenes: PART_SCENES,
  hint: 'Using, making, trading, or sharing the income?',
});
export const partSpotTemplate = spot('spot-the-part', 'c10', 'medium', {
  targets: ['consumption', 'production', 'exchange', 'distribution'],
  ask: (label) => `Which of these is a case of **${label.toLowerCase()}**, as economics uses the word?`,
  labels: PART,
  scenes: PART_SCENES,
  hint: 'Using, making, trading, or sharing the income?',
});
export const partPairTemplate = pair('two-parts-of-the-subject', 'c10', 'complex', {
  ask: 'Name the part of the subject matter of economics that each belongs to.',
  labels: PART,
  scenes: PART_SCENES,
  hint: 'Take each case alone: using, making, trading, or sharing the income?',
});

// ---------------------------------------------------------------- c11: the two methods

type Method = 'deductive' | 'inductive';
const way = (is: Method, text: string, because: string): Scene<Method> => ({ text, is, near: is === 'deductive' ? 'inductive' : 'deductive', because });
export const METHOD_SCENES: Scene<Method>[] = [
  way('deductive', 'Asif assumes that people prefer more satisfaction to less, and reasons out how one buyer will act.', 'A general assumption leads to a particular case.'),
  way('deductive', 'Starting from the rule that wants weaken as they are met, a class works out what a fifth sandwich is worth.', 'It moves from the general rule to one case.'),
  way('deductive', 'A thinker sets down a few basic assumptions and derives a law by logic alone.', 'Abstract reasoning from assumptions is deduction.'),
  way('deductive', 'From ‘all firms seek profit’, Deepa concludes that a certain dairy will raise its output when the price rises.', 'What is true of all firms is applied to one dairy.'),
  way('inductive', 'Nisha studies the budgets of 600 families and then states a general rule about spending on food.', 'Many particular cases lead to a general rule.'),
  way('inductive', 'A team studies fifty years of harvest records and forms a law of returns on land.', 'Historical facts come first and the law follows.'),
  way('inductive', 'From census figures of many districts, a scholar frames a theory of population.', 'The theory is built upon statistical data.'),
  way('inductive', 'Observing output in forty workshops as workers are added, Rahul sums up a general pattern.', 'Observed cases are summed up in one pattern.'),
];
export const METHOD_ITEMS: SortItem[] = METHOD_SCENES.map((s) => ({ text: s.text.replace(/\.$/, ''), in: s.is === 'inductive', because: s.because }));
export const methodSortTemplate = sort('inductive-or-not', 'c11', 'medium', {
  ask: 'Which of these use the **inductive** method?',
  items: METHOD_ITEMS,
  hint: 'Does the work start with facts or with an assumption?',
});
export const METHOD_FACTS: StatementBank = {
  trues: [
    ['The deductive method is also called the abstract or analytical method', 'It reasons from assumptions and not from collected data.'],
    ['The inductive method is also called the historical or statistical method', 'It starts from records and figures.'],
    ['The deductive method moves from the general to the particular', 'A general assumption is applied to a case.'],
    ['The inductive method moves from the particular to the general', 'Separate facts are summed up in a general law.'],
    ['Classical economists mostly used the deductive method', 'They reasoned from a few broad assumptions about people.'],
  ],
  falses: [
    ['The deductive method is also called the statistical method', 'Swapped the other names.', 'Statistical and historical are names of the inductive method.'],
    ['The inductive method is also called the abstract method', 'Swapped the other names.', 'Abstract and analytical are names of the deductive method.'],
    ['The deductive method starts from facts collected in the field', 'Gave deduction the start of induction.', 'Deduction starts from general assumptions.'],
    ['The inductive method applies a general rule to one case', 'Gave induction the direction of deduction.', 'Induction builds the general rule out of the cases.'],
    ['Economics may use only one of the two methods', 'Thought the methods exclude each other.', 'Economists use both: reasoning suggests a law and facts check it.'],
  ],
};
export const methodFactsTemplate = statements('methods-of-economics', 'c11', 'medium', 'the methods of economics', 'Deduction: from general to particular. Induction: from particular to general.', METHOD_FACTS);
export const methodTwoTemplate = twoStatements('methods-two-statements', 'c11', 'complex', 'the methods of economics', 'Where does the reasoning start: with facts or with an assumption?', METHOD_FACTS);
