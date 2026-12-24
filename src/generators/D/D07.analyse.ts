/** D07 templates, first half: data analytics and its steps (c1), what it brings (c2), data mining and its steps (c3), and uses (c7). */
import type { Template } from '../api';
import {
  RUPEES, classifyTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, orderTemplate, pickTemplate, rupees, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, val,
  type Chain, type Fact, type Scene,
} from './D01.shared';
import { table } from '@/content/rich';

// ---------------------------------------------------------------- c1

const step = classifyTemplate({
  id: 'D07.which-step-of-analytics',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    group: { label: 'Settle how to group the data', means: 'In this step it is settled by which features the data will be divided.' },
    collect: { label: 'Collect the data', means: 'In this step data are fetched from their sources.' },
    organise: { label: 'Organise the data', means: 'In this step data are laid out so that they can be worked with.' },
    clean: { label: 'Clean the data', means: 'In this step double entries, gaps and errors are dealt with.' },
    choose: { label: 'Choose the kind of analysis', means: 'In this step it is settled what the analysis is to tell: what happened, why, what may come, or what to do.' },
  },
  ask: 'To which step of data analytics does this belong?',
  hints: ['Is it about features, sources, layout, faults, or the question that the analysis will answer?'],
  items: [
    item('The team agrees to divide customers by age, income and town.', 'group', 'organise', 'The features for grouping are being settled.'),
    item('It is decided that bills will be studied by size and by branch.', 'group', 'choose', 'The features for grouping are being settled.'),
    item('Bills of the tills and orders of the web shop are fetched.', 'collect', 'organise', 'Data are brought in from their sources.'),
    item('Visitors are asked to fill in a short form at the exit.', 'collect', 'group', 'New data are being gathered.'),
    item('The figures are laid out in a spreadsheet, one row for each customer.', 'organise', 'clean', 'The data get a layout that can be worked with.'),
    item('Files with different layouts are put into one table.', 'organise', 'collect', 'The data get one common layout.'),
    item('A customer who was entered twice is taken out once.', 'clean', 'organise', 'A double entry is removed.'),
    item('Two bills dated 31 February are looked up and put right.', 'clean', 'group', 'Errors are corrected.'),
    item('The team settles that it wants to know why sales fell, and not only by how much.', 'choose', 'group', 'The question of the analysis is settled: why did it happen?'),
    item('It is agreed that the study shall forecast demand, and not only sum up the past.', 'choose', 'collect', 'The question of the analysis is settled: what may come?'),
  ],
});

const ANALYTICS: Fact[] = [
  fact('Data analytics examines raw data in order to draw conclusions from them.', 'Data analytics is the storing of raw data in a safe place.', 'Storing keeps the data. Analytics makes something of them.'),
  fact('Data analytics reduces guesswork, but it does not remove all doubt.', 'Data analytics makes every decision certain.', 'It rests on past data, and these can be incomplete or no longer hold.'),
  fact('The question to be answered should be clear before the method is chosen.', 'The method should be chosen first, and the question will follow from it.', 'A forecast does not answer the question why something happened.'),
  fact('Data can be grouped by numbers, such as income, or by kinds, such as town.', 'Data can be grouped by numbers only.', 'Both are common: classes of income, and names of towns.'),
  fact('A pattern in the data is useful only if somebody can act on it.', 'Every pattern in the data is useful, whatever it says.', 'That most bills are written on working days helps nobody.'),
  fact('New data should be added from time to time, as customers and markets change.', 'Once a study is done, its results hold for good.', 'A result on shopping habits of 2015 may mislead today.'),
  fact('Knowing customers better helps a firm to make offers that fit them.', 'Knowing customers better serves only to count them.', 'Offers that fit are one of the main gains from analytics.'),
];
const analytics = factTemplate({ id: 'D07.true-of-analytics', conceptId: 'c1', difficulty: 'easy', about: 'data analytics', facts: ANALYTICS, hints: ['What goes in, and what should come out?'] });
const analyticsTf = tfTemplate({ id: 'D07.tf-analytics', conceptId: 'c1', difficulty: 'easy', facts: ANALYTICS, hints: ['What goes in, and what should come out?'] });

// ---------------------------------------------------------------- c2

const benefit = pickTemplate({
  id: 'D07.which-benefit',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    decide: { label: 'Better decisions', means: 'A choice is based on facts in place of a guess.', chosen: 'Chose a case of a better-founded choice.' },
    work: { label: 'More efficient work', means: 'The same work is done with less time, money or material.', chosen: 'Chose a case in which work got cheaper or faster.' },
    serve: { label: 'Better service', means: 'Customers, staff or others are served more to their needs.', chosen: 'Chose a case in which somebody is served better.' },
  },
  asks: { decide: 'Which of these is mainly an example of better decisions through data analytics?', work: 'Which of these is mainly an example of more efficient work through data analytics?', serve: 'Which of these is mainly an example of better service to customers or staff through data analytics?' },
  hints: ['Is a choice better founded, is work saved, or is somebody served better?'],
  items: [
    item('The board picks the site for a new store by the sales forecast for each site', 'decide', 'work', 'A choice is based on a forecast.'),
    item('A product is dropped after a study shows that it brings a loss in each region', 'decide', 'serve', 'A choice is based on facts.'),
    item('The price of a new drink is fixed after a test in twenty shops', 'decide', 'serve', 'A choice is based on a test.'),
    item('Vans need 15% less fuel since their routes follow the traffic data', 'work', 'serve', 'The same work costs less fuel.'),
    item('The night shift is no longer needed since idle hours have been found and closed', 'work', 'decide', 'The same work takes fewer hours.'),
    item('Cloth is cut with less waste since the pattern of leftovers was studied', 'work', 'decide', 'The same work uses less material.'),
    item('Passengers get a message about their delay before they leave home', 'serve', 'work', 'Customers are served more to their needs.'),
    item('Readers of a web shop see books that fit what they have read before', 'serve', 'decide', 'The offer fits each customer.'),
    item('Staff are offered training that fits the gaps in their own records', 'serve', 'work', 'Staff get what they need.'),
  ],
});

const buyer = figureTemplate({
  id: 'D07.cost-for-each-buyer',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = rng.pick([6, 8, 10, 12, 15, 20]);
    const [n1, n2] = [rng.step(20_000, 50_000, 5_000), rng.step(5_000, 15_000, 1_000)];
    const [p1, p2] = [rng.pick([1, 1.25, 1.6, 2]), rng.pick([4, 5, 6, 8])];
    const [b1, b2] = [(n1 * p1) / 100, (n2 * p2) / 100];
    const [x1, x2] = [(c * 100) / p1, (c * 100) / p2];
    const ans = x1 - x2;
    if (![b1, b2, x1, x2].every((x) => exact(x))) return null;
    return {
      text: `A firm sends offers by post at ${rupees(c)} each. Last year it wrote to all customers. This year it wrote only to those whom a study of the data had marked as likely buyers. By how much did the cost for each buyer fall?`,
      tables: [table(['Year', 'Letters sent', 'Buyers'], [['Last year', count(n1), count(b1)], ['This year', count(n2), count(b2)]])],
      hints: ['Cost for each buyer = cost of all letters ÷ number of buyers.'],
      working: [
        { title: 'Last year', text: `${count(n1)} × ${rupees(c)} ÷ ${count(b1)} = ${rupees(x1)}` },
        { title: 'This year', text: `${count(n2)} × ${rupees(c)} ÷ ${count(b2)} = ${rupees(x2)}` },
        { title: 'Fall', text: `${rupees(x1)} - ${rupees(x2)} = ${rupees(ans)}` },
      ],
      explanation: `The cost for each buyer fell from ${rupees(x1)} to ${rupees(x2)}, by ${rupees(ans)}. The price of a letter is the same; the choice of readers is better.`,
      answer: ans,
      errors: [
        err(x2, 'Gave the cost for each buyer of this year.', 'The question asks for the fall.', true),
        err(x1, 'Gave the cost for each buyer of last year.', 'The question asks for the fall.'),
        err(x1 + x2, 'Added the two costs.', 'The fall is their difference.'),
        err(ans / 2, 'Took the average in place of the difference.', 'The fall is the whole difference.'),
        err((c * (n1 + n2)) / (b1 + b2), 'Took both years together.', 'The two years have to be compared.'),
      ],
    };
  },
  check: (q) => {
    const c = Number(/at ₹ (\d+) each/.exec(q.prompt.text)?.[1]);
    const per = (y: string) => (val(q, y, 1) / val(q, y, 2)) * c;
    return per('Last year') - per('This year');
  },
});

// ---------------------------------------------------------------- c3

const phase = classifyTemplate({
  id: 'D07.which-step-of-mining',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    aim: { label: 'Set the business objective', means: 'In this step managers and analysts agree which problem of the firm is to be solved.' },
    prep: { label: 'Prepare the data', means: 'In this step the data that matter are picked, cleaned and reduced to the useful features.' },
    mine: { label: 'Build the model and mine for patterns', means: 'In this step a method is run over the prepared data.' },
    use: { label: 'Evaluate the results and use them', means: 'In this step findings are judged and turned into action.' },
  },
  ask: 'To which step of data mining does this belong?',
  hints: ['Before the data, with the data, during the search, or after it?'],
  items: [
    item('Managers and analysts agree that the aim is to lose fewer customers.', 'aim', 'use', 'The problem of the firm is being settled.'),
    item('It is written down which question the bank wants answered, and by when.', 'aim', 'prep', 'The task is defined before any data are touched.'),
    item('The analysts learn how the claims office works, so as to understand its problem.', 'aim', 'prep', 'Knowing the business is part of setting the task.'),
    item('Of 200 features, the 15 that matter are kept.', 'prep', 'mine', 'The number of features is reduced before the search.'),
    item('Records without an amount are filled or left out.', 'prep', 'use', 'The data are cleaned before the search.'),
    item('Goods that are often bought together are searched for by a program.', 'mine', 'use', 'A method is run over the data.'),
    item('Past loans with known results are used to train a program that sorts new ones.', 'mine', 'prep', 'A model is being built.'),
    item('Customers are put into groups by a program that compares their habits.', 'mine', 'prep', 'A method is run over the data.'),
    item('The team asks whether the rule found is new, valid and of use to the shops.', 'use', 'mine', 'The finding is being judged.'),
    item('Shelves are rearranged by the rule that was found.', 'use', 'aim', 'The finding is turned into action.'),
  ],
});

const CHAINS: Chain[] = [
  { scene: 'A phone company loses customers.', steps: ['Agree on what counts as a lost customer', 'Draw the records of customers who were lost by this rule, and of others', 'Remove double entries from the records drawn', 'Let a program learn from the cleaned records what lost customers have in common', 'Test the learnt pattern on customers it has not seen'], why: 'The rule decides which records are drawn, the program learns from clean records, and only a learnt pattern can be tested.' },
  { scene: 'A supermarket wants to place its goods better.', steps: ['Settle which shops and which weeks to study', 'Fetch the bills of the shops and weeks chosen', 'Search the bills for goods bought together', 'Ask the shop heads whether the pairs found make sense', 'Move the goods of the pairs that have been approved'], why: 'The choice settles the bills, the pairs come from the bills, and goods are moved only after the pairs were judged.' },
  { scene: 'An insurer wants to find false claims.', steps: ['Ask the claims office what a false claim looks like', 'Turn the answers of the office into features that can be measured', 'Collect these features for old claims', 'Train a program on the features collected', 'Hand the new claims that the program marks to an officer'], why: 'The answers become features, the features are collected, the program learns from them, and only a trained program can mark new claims.' },
  { scene: 'A bank wants to know which borrowers may not repay.', steps: ['Fix the question together with the credit head', 'Choose the old loans that can answer the question', 'Fill or remove the gaps in the loans chosen', 'Build a model from the completed loans', 'Compare the forecasts of the model with loans whose outcome is known'], why: 'The question picks the loans, gaps are dealt with before the model is built, and forecasts exist only when there is a model.' },
  { scene: 'A web shop wants to suggest goods that fit.', steps: ['Decide which kind of suggestion would help customers', 'Gather the past orders that such suggestions need', 'Look for rules in the orders gathered', 'Drop the rules that are of no use', 'Show suggestions by the rules that are left'], why: 'The aim picks the orders, the rules come from the orders, and only the useful rules are shown to customers.' },
];
const order = orderTemplate({ id: 'D07.order-of-data-mining', conceptId: 'c3', difficulty: 'complex', chains: CHAINS, hints: ['Which step uses what another step has produced?'] });

const MINING: Fact[] = [
  fact('Data mining looks for patterns in large sets of data.', 'Data mining is another word for entering data into a computer.', 'It is also called knowledge discovery in data: something not known before is to be found.'),
  fact('Data mining can describe the data at hand or predict new cases.', 'Data mining can only describe the past.', 'A model that learnt from old loans can be applied to new ones.'),
  fact('Fewer, well-chosen features can make a model faster without making it much worse.', 'A model gets better with every feature that is added.', 'Features that say nothing slow the work and can lead it astray.'),
  fact('A rare, odd case can be of more interest than a frequent pattern.', 'Only the most frequent patterns are worth looking at.', 'Fraud is rare, and it hides in the odd cases.'),
  fact('A finding should be valid, new, useful and easy to understand.', 'A finding is good as soon as a program has printed it.', 'A pattern may be chance, long known, or of no use.'),
  fact('Setting the objective needs both managers and analysts.', 'Setting the objective is a matter for the analysts alone.', 'Managers know the problem, and analysts know what data can answer.'),
  fact('A pattern found in one set of data should be tested on other data.', 'A pattern found in one set of data holds for all others.', 'With enough searching, some pattern turns up by chance.'),
  fact('With data whose results are known, a program can learn to sort or to forecast.', 'A program can learn to sort only if no results are known.', 'Known results are the examples to learn from. Without them it can only form groups by likeness.'),
];
const mining = factTemplate({ id: 'D07.true-of-data-mining', conceptId: 'c3', difficulty: 'medium', about: 'data mining', facts: MINING, hints: ['Think of a search for something that nobody knew before.'] });
const mix = statementsTemplate({ id: 'D07.statements-on-mining-and-analytics', conceptId: 'c3', difficulty: 'complex', about: 'data analytics and data mining', facts: [...MINING, ...ANALYTICS], hints: ['For each statement, think of one case that would break it.'] });

// ---------------------------------------------------------------- c7

const use = classifyTemplate({
  id: 'D07.which-use-of-mining',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    crime: { label: 'Finding financial crime', means: 'Here odd payments that may hide a crime are searched for.' },
    loan: { label: 'Judging whether a loan will be repaid', means: 'Here the data of borrowers show how likely repayment is.' },
    market: { label: 'Target marketing', means: 'Here the customers whom an offer suits are picked out.' },
    ware: { label: 'Planning a data warehouse', means: 'Here it is settled how large stores of data are laid out for later analysis.' },
  },
  ask: 'Which use of data mining is this?',
  hints: ['Is it about crime, credit, offers, or the store of data itself?'],
  items: [
    item('Many small deposits that together stay just below a reporting limit are marked.', 'crime', 'loan', 'This is a known way to hide the origin of money.'),
    item('A chain of transfers that ends where it began, by way of nine accounts, is picked out.', 'crime', 'ware', 'Money that goes round in circles may be meant to hide its origin.'),
    item('A card used in two far-off cities within ten minutes raises an alarm.', 'crime', 'market', 'The card has probably been misused.'),
    item('Past borrowers are studied to rate a new applicant.', 'loan', 'market', 'The likelihood of repayment is judged.'),
    item('The credit limit of a customer is set by how similar customers have paid.', 'loan', 'crime', 'Credit policy is based on how people pay.'),
    item('A bank finds out which income and job histories went with late instalments.', 'loan', 'crime', 'Features of borrowers are linked with repayment.'),
    item('Only young parents are sent the offer of a savings plan for school fees.', 'market', 'loan', 'The offer goes to those whom it suits.'),
    item('Customers who bought a camera get an offer of a bag for it.', 'market', 'ware', 'Buying habits show whom the offer suits.'),
    item('Records of all branches are arranged by day, product and shop, so that later studies run fast.', 'ware', 'crime', 'The layout of the store of data is being planned.'),
    item('It is settled which data move from the branch systems into the common store each night.', 'ware', 'market', 'The common store of data is being planned.'),
  ],
});

const JUDGE: Scene[] = [
  {
    stem: 'A program finds that customers who buy left-handed scissors repay their loans better. It rests on 9 customers out of 60,000. What should the bank do?',
    correct: 'Set it aside, as so few cases may be chance',
    wrong: [
      err('Use it at once, as the program found it', 'Took a print-out for proof.', 'Among thousands of features, some will fit nine people by chance.', true),
      err('Give scissors to all who ask for a loan', 'Took a link for a cause.', 'Nobody repays because of scissors.'),
      err('Stop all data mining from now on', 'Threw out the method for one finding.', 'Findings have to be judged. That is a step of the method.'),
    ],
    why: 'A finding must be valid, useful and sensible. Nine cases are too few to be sure of any of this.',
  },
  {
    stem: 'A model learnt from loans of the last ten years. In those years, the bank gave hardly any loans to people from one district, and those it gave were at bad terms. What is the danger?',
    correct: 'The model carries the old unfairness on to new applicants',
    wrong: [
      err('There is none, since a program has no feelings or opinions', 'Thought that a program is fair by nature.', 'It learns from the examples that people have left behind.', true),
      err('The model will give too many loans to people of that district', 'Turned the effect round.', 'With few and bad examples it will rather refuse them.'),
      err('The model will be too slow, since ten years are a long time', 'Thought of speed.', 'The number of years is not the trouble.'),
    ],
    why: 'What a model learns is in its examples. If they are one-sided, so is the model.',
  },
  {
    stem: 'A bank’s program marks 300 payments as odd. A clerk wants to report all 300 customers to the police. What is right?',
    correct: 'Have people look into them first, as odd does not mean guilty',
    wrong: [
      err('Report all of them, since the program has found them guilty', 'Took a sign for a proof.', 'A wedding or a house sale also makes odd payments.', true),
      err('Delete the list, since a program cannot know anything', 'Threw away useful signs.', 'Among the 300 there may be real cases.'),
      err('Ask the 300 customers by a letter if they are criminals', 'Warned the wrong people.', 'It insults the honest and warns the others.'),
    ],
    why: 'Mining gives signs. People have to find out what lies behind them, and the law says what must then be reported.',
  },
  {
    stem: 'A shop learns from its data that a customer is probably expecting a child, and wants to send baby offers. What should it weigh first?',
    correct: 'Whether it may use the data so, and how the customer will feel',
    wrong: [
      err('Whether the paper of the offer is thick enough for the post', 'Thought of a detail.', 'The matter is private, and the family may not know yet.', true),
      err('Nothing, since the data lie in its own computers anyhow', 'Took having for being allowed.', 'Data given for a bill are not free for every other use.'),
      err('Whether the guess can be sold to other firms as well', 'Made it worse.', 'That would spread a private matter further.'),
    ],
    why: 'What can be found out is not always fit to be used. Purpose, consent and tact come first.',
  },
  {
    stem: 'A model sorts old loans without a single mistake. On new loans it is wrong in four cases out of ten. What has most likely happened?',
    correct: 'It has learnt the old cases by heart, chance details included',
    wrong: [
      err('The new loans have been entered in the wrong currency', 'Guessed at a slip.', 'Nothing in the case points to it.', true),
      err('It is a good model, since it made no mistake at first', 'Judged by the old cases.', 'What counts is how it does on cases it has not seen.'),
      err('It has learnt too little from the old cases it was given', 'Turned the fault round.', 'It fits the old cases perfectly, down to their chance details.'),
    ],
    why: 'This is called overfitting. It is why a part of the data is kept back for a test.',
  },
  {
    stem: 'A team has spent six months on mining, and has found 400 patterns. The managers ask, “Which of our problems does this solve?” Nobody knows. What was missed?',
    correct: 'The first step: agreeing on the business objective',
    wrong: [
      err('The last step: printing the patterns in colour', 'Thought of the look.', 'Colour would not tell what the patterns are for.', true),
      err('A second program, to find 400 more patterns', 'Wanted more of the same.', 'More patterns without a question do not help.'),
      err('A larger store of data, with fifty years in it', 'Blamed the data.', 'The data gave 400 patterns. The question was missing.'),
    ],
    why: 'Without an agreed question, nobody can tell a useful pattern from a useless one.',
  },
  {
    stem: 'A supermarket finds that bread and milk are bought together in 30% of all bills. A clerk calls it a great discovery. What is the best comment?',
    correct: 'It holds, but everybody knew it. Look for rules that are new',
    wrong: [
      err('It must be false, since bread and milk are different goods', 'Doubted a plain fact.', 'Goods that are bought together are different ones in most cases.', true),
      err('It is a great discovery, since 30% is a high share', 'Looked at the size only.', 'A finding should also be new and useful.'),
      err('It proves that bread makes people thirsty for milk', 'Took a link for a cause.', 'Many people simply need both.'),
    ],
    why: 'A good finding is valid, new, useful and easy to understand. This one is valid and not new.',
  },
  {
    stem: 'A forecast model for a sweet shop learnt from sales from January to June. In October it fails badly. Which is the likeliest reason?',
    correct: 'The festival season was not in the data it learnt from',
    wrong: [
      err('Computers work less well in autumn than in spring', 'Blamed the machine.', 'The month does not matter to a computer.', true),
      err('Sweets cannot be forecast by any method at all', 'Gave up too soon.', 'With data of whole years, the season can be learnt.'),
      err('The model has learnt from too many festival days', 'Turned the fault round.', 'The great festivals of autumn were missing.'),
    ],
    why: 'A model knows only what its data have shown. Data for whole years are needed if seasons matter.',
  },
];
const judge = sceneTemplate({ id: 'D07.how-to-judge-a-finding', conceptId: 'c7', difficulty: 'complex', scenes: JUDGE, hints: ['Valid, new, useful, fair and allowed: what is missing?'] });

export const analyseTemplates: Template[] = [step, analytics, analyticsTf, benefit, buyer, phase, order, mining, mix, use, judge].map((t) => twoMarks(t as Template) as Template);
