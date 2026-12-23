/**
 * E06 word templates on the features of the factors (c2), what capital does in production (c3), what the
 * entrepreneur does (c4), and the two laws of production side by side (c8).
 */
import { builders, type Label, type Scene, type StatementBank } from './E24.builders';

const { classify, pair, twoStatements } = builders('E06');

// ---------------------------------------------------------------- c2: features of the factors

type Factor = 'land' | 'labour' | 'capital' | 'entrepreneur';
const FACTOR: Record<Factor, Label> = {
  land: { name: 'Land', why: 'Land is a gift of nature, limited in supply, immobile and of varied fertility.' },
  labour: { name: 'Labour', why: 'Labour is human work. It cannot be stored or separated from the worker.' },
  capital: { name: 'Capital', why: 'Capital is made by people to help in further production.' },
  entrepreneur: { name: 'The entrepreneur', why: 'The entrepreneur starts the business, decides and answers for its profit or loss.' },
};
const f = (is: Factor, near: Factor, text: string, because: string, not?: readonly Factor[]): Scene<Factor> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const FEATURE_SCENES: Scene<Factor>[] = [
  f('land', 'capital', 'Its total area in a country stays the same however high its price goes.', 'The total supply of land is limited.'),
  f('land', 'labour', 'It cannot be carried from one town to another, though it can be put to a new use.', 'Land is immobile, but its use and its ownership can change.'),
  f('land', 'capital', 'It costs society nothing to create, for it is a gift of nature.', 'Only land is given free by nature.'),
  f('land', 'labour', 'Its fertility differs from plot to plot.', 'Fertility is a feature of land.'),
  f('labour', 'entrepreneur', 'If it is not used today, today’s supply of it is lost for ever.', 'Labour is perishable: a day without work cannot be stored.'),
  f('labour', 'capital', 'It cannot be separated from the person who supplies it.', 'Labour is inseparable from the worker.', ['entrepreneur']),
  f('labour', 'entrepreneur', 'Beyond a certain level of its reward, less of it may be supplied, as people choose leisure.', 'The supply curve of labour can bend backward at high wages.'),
  f('capital', 'land', 'It has itself been made by people, and it raises what each worker can produce.', 'Tools and machines are made, and they raise productivity.'),
  f('capital', 'labour', 'It takes the form of tools, machines and materials.', 'These made aids to production are capital.'),
  f('entrepreneur', 'labour', 'It brings the other factors together and bears the loss if the plan fails.', 'Combining factors and bearing the result is the entrepreneur’s part.'),
  f('entrepreneur', 'capital', 'Its reward is whatever is left, which may even be a loss.', 'Profit is a residue. The other rewards are agreed beforehand.'),
];
export const featureTemplate = classify('feature-of-a-factor', 'c2', 'easy', {
  ask: 'Which factor of production is this?',
  labels: FACTOR,
  scenes: FEATURE_SCENES,
  hint: 'Gift of nature, human work, a made aid, or the one who starts the business?',
});

// ---------------------------------------------------------------- c3: what capital does

type Role = 'tools' | 'materials' | 'transport' | 'advance';
const ROLE: Record<Role, Label> = {
  tools: { name: 'It supplies tools and machines', why: 'Tools and machines are what workers use in the work itself.' },
  materials: { name: 'It supplies raw materials', why: 'Raw materials are what goes into the product.' },
  transport: { name: 'It provides transport', why: 'Transport carries materials to the works and goods to the market.' },
  advance: { name: 'It pays factors before goods are sold', why: 'Money capital pays wages and other rewards until the goods bring in cash.' },
};
const r = (is: Role, near: Role, text: string, because: string): Scene<Role> => ({ text, is, near, because });
export const ROLE_SCENES: Scene<Role>[] = [
  r('tools', 'materials', 'A tailoring unit buys electric machines, and each worker now stitches twice as many shirts.', 'Better machines raise the output of each worker.'),
  r('tools', 'transport', 'Potters who shaped clay by hand are given power wheels.', 'Capital has given them a tool.'),
  r('tools', 'advance', 'A farm gets a pump and a thresher in place of buckets and flails.', 'The farm has new tools and machines.'),
  r('materials', 'tools', 'A spinning mill must be fed with raw cotton every day of the year.', 'Capital keeps up the flow of raw material.'),
  r('materials', 'transport', 'A bakery spends part of its funds on flour, sugar and butter each week.', 'These go into the product.'),
  r('materials', 'advance', 'A shoe factory keeps a stock of leather so that work never stops.', 'Capital is supplying raw material.'),
  r('transport', 'materials', 'A new railway line carries coal to a power plant.', 'Railways are capital that moves goods.'),
  r('transport', 'tools', 'A paved road lets growers send vegetables to the city by noon.', 'Roads are capital that links producers with the market.'),
  r('transport', 'advance', 'Ships take finished garments from Chennai to buyers abroad.', 'Ships are capital used for transport.'),
  r('advance', 'materials', 'A builder pays masons every Saturday, months before the flats are sold.', 'Money capital pays wages in advance of sales.'),
  r('advance', 'tools', 'A film unit pays its crew for a year before any ticket is sold.', 'The crew is paid out of capital until money comes in.'),
];
export const roleTemplate = classify('what-capital-does', 'c3', 'easy', {
  ask: 'Which function of capital does this show?',
  labels: ROLE,
  scenes: ROLE_SCENES,
  hint: 'Is it something to work with, something to work on, a means of moving goods, or money to pay with?',
});
export const CAPITAL_FACTS: StatementBank = {
  trues: [
    ['Money is capital when it is used to buy machines or materials', 'It then helps in further production.'],
    ['Capital raises the output of each worker', 'Better tools make labour more productive.'],
    ['Labour-saving machines can reduce jobs in some trades', 'More tools can create work, but some machines replace workers.'],
    ['Capital is made by people, while land is a gift of nature', 'Only capital has first to be produced.'],
    ['Roads and railways are a form of capital', 'They carry materials and goods, and so help production.'],
  ],
  falses: [
    ['All money is capital, however it is used', 'Took money for capital.', 'Money spent on a feast helps no further production.'],
    ['Capital is a gift of nature', 'Gave capital a feature of land.', 'Capital is made by people.'],
    ['Better machines leave the output of each worker unchanged', 'Overlooked productivity.', 'Raising the productivity of labour is a main function of capital.'],
    ['Raw cotton in a spinning mill is land', 'Traced the cotton back to the soil.', 'Cotton bought for spinning is raw material, a part of capital.'],
    ['The reward of capital is rent', 'Swapped two rewards.', 'Capital earns interest. Rent is the reward of land.'],
  ],
};
export const capitalTwoTemplate = twoStatements('capital-two-statements', 'c3', 'complex', 'capital', 'Capital is what has been made to help in further production.', CAPITAL_FACTS);

// ---------------------------------------------------------------- c4: what the entrepreneur does

type Task = 'initiate' | 'decide' | 'technique' | 'innovate' | 'bear';
const TASK: Record<Task, Label> = {
  initiate: { name: 'Initiating the business', why: 'Initiating means gathering the other factors and getting the business started.' },
  decide: { name: 'Taking the main decisions', why: 'The main decisions are what to make, how much, at what price and where to sell.' },
  technique: { name: 'Choosing the technology', why: 'Choosing the technology means finding the mix of factors that gives most output at least cost.' },
  innovate: { name: 'Innovation', why: 'Innovation is bringing in a new method, product or market.' },
  bear: { name: 'Bearing the result', why: 'Bearing the result means taking the profit or the loss after the other factors are paid.' },
};
const t = (is: Task, near: Task, text: string, because: string, not?: readonly Task[]): Scene<Task> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const TASK_SCENES: Scene<Task>[] = [
  t('initiate', 'decide', 'Kavitha rents a shed, borrows money and hires the first six workers for a new soap unit.', 'The factors are being brought together to start the business.'),
  t('initiate', 'bear', 'Before a single brick was laid, Joseph found the site, the funds and the workers for a hotel.', 'This is the first work of getting a business going.'),
  t('decide', 'innovate', 'Rukmini settles that the unit will make 400 lamps a week and sell them at ₹ 90 each.', 'Output and price are main decisions of the business.'),
  t('decide', 'technique', 'Anwar decides that the firm will sell ordinary shoes and not sports shoes.', 'The kind of good to produce is a main decision.'),
  t('technique', 'innovate', 'Lekha compares hand looms and power looms, both long in use, and picks the mix with the lowest cost.', 'The choice is between known methods, so it is a choice of technology.', ['decide']),
  t('technique', 'innovate', 'A mill owner works out how many workers to put with each machine to get most from the wage bill.', 'Combining factors in the right proportion belongs to the choice of technology.', ['decide']),
  t('innovate', 'technique', 'Tenzin is the first in the trade to sell tea in edible cups.', 'A new product brought to the market is an innovation.', ['decide']),
  t('innovate', 'decide', 'Farida brings in a way of dyeing cloth without water that nobody has used before.', 'A new method is an innovation.', ['technique']),
  t('bear', 'initiate', 'After a wet season with few visitors, the owner still pays the staff in full and takes the loss.', 'The others receive what was agreed. The entrepreneur bears the loss.'),
  t('bear', 'decide', 'When wages, rent and interest have been met, whatever remains belongs to Sunil, be it a gain or a loss.', 'The residue, good or bad, falls to the entrepreneur.'),
];
export const taskTemplate = classify('function-of-the-entrepreneur', 'c4', 'medium', {
  ask: 'Which function of the entrepreneur does this show?',
  labels: TASK,
  scenes: TASK_SCENES,
  hint: 'Starting, deciding, picking a known technique, bringing in something new, or taking the profit or loss?',
});
export const taskPairTemplate = pair('two-functions-of-the-entrepreneur', 'c4', 'complex', {
  ask: 'Name the function of the entrepreneur in each case.',
  labels: TASK,
  scenes: TASK_SCENES,
  hint: 'Take each case alone. Is anything new, or is a choice being made among known things?',
});

// ---------------------------------------------------------------- c8: the two laws side by side

export const LAWS: StatementBank = {
  trues: [
    ['Returns to scale belong to the long run', 'All inputs can change only in the long run.'],
    ['The law of variable proportions belongs to the short run', 'At least one input is fixed.'],
    ['Under returns to scale the ratio of labour to capital stays the same', 'All inputs change in the same proportion.'],
    ['Under the law of variable proportions the ratio of inputs changes', 'More of one input is joined to a fixed amount of another.'],
    ['Trouble in managing a very large firm can bring decreasing returns to scale', 'Control and coordination get harder as size grows.'],
    ['Division of labour can bring increasing returns to scale', 'A larger scale lets workers specialise.'],
  ],
  falses: [
    ['Returns to scale are studied with one input held fixed', 'Mixed up the two laws.', 'Returns to scale need all inputs to change together.'],
    ['Negative marginal product is a stage of returns to scale', 'Took a stage from the other law.', 'Negative returns are the third stage of the law of variable proportions.'],
    ['The scale of production changes under the law of variable proportions', 'Took more of one input for a larger scale.', 'The scale changes only when all inputs change.'],
    ['Doubling only the workers tests returns to scale', 'Changed one input and called it scale.', 'All inputs must be doubled.'],
    ['Constant returns to scale mean that output does not change', 'Took constant returns for constant output.', 'Output grows in the same proportion as the inputs.'],
    ['Under returns to scale the technology must improve at each step', 'Thought that growth of scale needs better technique.', 'Both laws take the technology as given.'],
  ],
};
export const lawsTwoTemplate = twoStatements('two-laws-compared', 'c8', 'complex', 'the two laws of production', 'One input or all? Short run or long run?', LAWS);
