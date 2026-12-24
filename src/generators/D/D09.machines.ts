/** D09 templates, second half: artificial intelligence (c5), robotic process automation (c6), and how machines learn (c7). */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import {
  PLAIN_1, RUPEES, classifyTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, pickTemplate, rupees, sceneTemplate, statementsTemplate, tfTemplate, twoMarks,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c5

const AI: Fact[] = [
  fact('Machine learning is a part of artificial intelligence.', 'Artificial intelligence is a part of machine learning.', 'The wider field is artificial intelligence. Machine learning lies inside it.'),
  fact('Deep learning is a part of machine learning that uses neural networks of many layers.', 'Deep learning is the learning of a text by heart, without any network.', '“Deep” refers to the many layers of the network.'),
  fact('Weak AI is made for a certain task, such as understanding speech.', 'Weak AI can solve any task that a person can solve.', 'It may be excellent at its task, and helpless outside it.'),
  fact('Strong AI, equal to people in all fields, is so far an idea and not a product in use.', 'Strong AI is the kind that is found in every phone today.', 'What we use today is weak, or narrow, AI.'),
  fact('An assistant that answers spoken questions is an example of weak AI.', 'An assistant that answers spoken questions is an example of strong AI.', 'It does certain tasks, and has no understanding of the world like a person’s.'),
  fact('Deep learning can work on raw pictures and texts, with less preparation by people.', 'Deep learning needs people to name each feature of a picture beforehand.', 'It finds useful features by itself, but needs a great many examples.'),
  fact('In the Turing test, a person tries to tell by the answers whether a machine or a human replies.', 'In the Turing test, a machine has to solve sums faster than a person.', 'The question behind it is whether machines can seem to think.'),
];
const ai = factTemplate({ id: 'D09.true-of-ai', conceptId: 'c5', difficulty: 'easy', about: 'artificial intelligence', facts: AI, hints: ['Three circles, one inside the other: AI, machine learning, deep learning.'] });
const aiTf = tfTemplate({ id: 'D09.tf-ai', conceptId: 'c5', difficulty: 'easy', facts: AI, hints: ['Three circles, one inside the other: AI, machine learning, deep learning.'] });

const LIMITS: Scene[] = [
  {
    stem: 'A bank’s program refuses a loan. The customer asks why. The clerk says, “The computer said no.” What is missing?',
    correct: 'A reason that a person can check and explain',
    wrong: [
      err('A second computer that also says no', 'Repeated the answer.', 'Two answers without a reason are still no reason.', true),
      err('A rule that customers may not ask', 'Silenced the question.', 'The question is fair, and the bank has to stand by its decision.'),
      err('A faster program with more layers', 'Thought of the method.', 'More layers make it harder to explain.'),
    ],
    why: 'Whoever decides about people has to be able to give reasons, and to correct mistakes.',
  },
  {
    stem: 'A trading program buys and sells shares by rules, in fractions of a second. Its seller says that it removes the risk of loss. What is right?',
    correct: 'It trades fast, but it can lose, and fast as well',
    wrong: [
      err('It cannot lose, since it has no fear and no greed', 'Took calm for safety.', 'Prices can move against any rule.', true),
      err('It cannot lose, since it trades more often than people', 'Took speed for safety.', 'More trades also mean more cost and more chances to be wrong.'),
      err('It always loses, since machines do not understand shares', 'Went to the other extreme.', 'It may win or lose. That is what risk means.'),
    ],
    why: 'Programs react quickly and keep to their rules. The risk of the market stays, and faults in the rules are added.',
  },
  {
    stem: 'A program that writes texts has drafted a note for the board. It names a court case that nobody can find. What should have been done?',
    correct: 'Each fact should have been checked against its source',
    wrong: [
      err('The note should have been written in larger type', 'Thought of the look.', 'The case would still not exist.', true),
      err('The case should have been left out, and the rest trusted', 'Trusted the rest unseen.', 'Where one fact was made up, others may be too.'),
      err('Nothing, since such programs look facts up in the law', 'Expected a library.', 'They put together what sounds likely, and it may be made up.'),
    ],
    why: 'Such programs write smoothly even when they are wrong. The person who signs is answerable for the content.',
  },
  {
    stem: 'An insurer wants to let a program settle all claims alone. Which way is the most careful one?',
    correct: 'Clear small claims by program, and doubtful ones by people',
    wrong: [
      err('All claims by program, and complaints to the program as well', 'Left nobody in charge.', 'A program cannot judge its own mistakes.', true),
      err('No claims by program, since each program makes mistakes', 'Threw away the gain.', 'People make mistakes too. Simple cases can be settled quickly.'),
      err('Large claims by program, and small ones by people alone', 'Turned the risk round.', 'The costliest cases need the most care.'),
    ],
    why: 'Machines are strong where cases are many and alike. People are needed where a case is odd or matters a lot.',
  },
  {
    stem: 'A photo program tells cats from dogs in 99% of cases. The firm wants to use it at once for finding cracks in rails. What is wrong with that?',
    correct: 'It has learnt one narrow task, and rails are another',
    wrong: [
      err('Nothing, since a program that sees well sees everything', 'Took weak AI for strong AI.', 'It has never seen a crack.', true),
      err('Nothing, since cracks are easier to see than cats', 'Guessed at the difficulty.', 'Hard or easy, it has not learnt it.'),
      err('It should first learn to tell horses from cows', 'Added another foreign task.', 'It needs pictures of rails, with and without cracks.'),
    ],
    why: 'Today’s AI is narrow. For a new task it has to be taught with examples of this task.',
  },
  {
    stem: 'A program to detect fraud has found nothing for three months. A manager is pleased. What should be asked?',
    correct: 'Is there no fraud, or does the program miss it?',
    wrong: [
      err('Can the program now be used in the canteen too?', 'Took silence for success.', 'Nobody knows yet whether it works.', true),
      err('Can the staff who check payments be sent home?', 'Removed the only other check.', 'If the program is blind, nothing would be left.'),
      err('Can the program be made to run more quietly?', 'Thought of a side matter.', 'Silence is just what is worrying here.'),
    ],
    why: 'Test it with known cases of fraud. Those who cheat also change their ways, so the program has to be kept up to date.',
  },
  {
    stem: 'A clerk pastes a customer list with phone numbers into a free chat program on the web, to have it sorted. What is the main fault?',
    correct: 'Private data were given to an outsider without leave',
    wrong: [
      err('Sorting a list is too hard for a program of this kind', 'Doubted the skill.', 'It may sort well. That is not the trouble.', true),
      err('The list should have been sorted by hand on paper', 'Went back to paper.', 'The firm’s own spreadsheet would have done it safely.'),
      err('A free program sorts less well than one that is paid for', 'Judged by the price.', 'The price does not decide who may see the data.'),
    ],
    why: 'Before data go into any outside service, ask whose data they are, and what will happen to them there.',
  },
  {
    stem: 'A firm’s program for hiring gives low marks to people who had a gap of a year in their work. Many of them had cared for a child. What should the firm do?',
    correct: 'Find out what the marks rest on, and correct it',
    wrong: [
      err('Keep the marks, since the program treats all gaps alike', 'Took equal treatment for fair treatment.', 'The same rule can hit one group much harder.', true),
      err('Tell applicants to leave the gap out of their papers', 'Asked for false papers.', 'The fault lies in the program, not in the people.'),
      err('Raise the marks of all applicants by the same amount', 'Changed nothing.', 'The order would stay the same.'),
    ],
    why: 'The firm answers for what its program does. It has to look for such effects and put them right.',
  },
];
const limits = sceneTemplate({ id: 'D09.where-ai-needs-people', conceptId: 'c5', difficulty: 'complex', scenes: LIMITS, hints: ['Who is answerable, and how would a mistake be noticed?'] });

// ---------------------------------------------------------------- c6

const suits = pickTemplate({
  id: 'D09.fit-for-a-software-robot',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    bot: { label: 'Fit for a software robot', means: 'The task comes up often and follows clear rules.', chosen: 'Chose a task that follows clear rules and comes up often.' },
    man: { label: 'Better left to people', means: 'The task needs judgement, tact or new ideas.', chosen: 'Chose a task that needs judgement or tact.' },
  },
  asks: { bot: 'Robotic process automation (RPA) uses software robots that follow rules. Which task suits it best?', man: 'Robotic process automation (RPA) uses software robots that follow rules. Which task is better left to people?' },
  hints: ['Could you write the task down as a list of fixed steps?'],
  items: [
    item('Copying bank entries from one system into another every night', 'bot', 'man', 'The steps are fixed and come up often.'),
    item('Sending the same reminder to all customers 10 days overdue', 'bot', 'man', 'The rule is clear, and no judgement is needed.'),
    item('Comparing amounts of bills and orders, and listing those that differ', 'bot', 'man', 'The comparison follows a fixed rule.'),
    item('Fetching the exchange rates each morning and filing them', 'bot', 'man', 'The steps are the same each day.'),
    item('Entering data from standard forms into the staff file', 'bot', 'man', 'The forms are all alike.'),
    item('Settling a quarrel between two heads of department', 'man', 'bot', 'This needs tact and judgement.'),
    item('Deciding whether to open a branch in another country', 'man', 'bot', 'This comes up once and needs judgement.'),
    item('Inventing the theme of the next advertising campaign', 'man', 'bot', 'This needs new ideas.'),
    item('Talking to a customer who has lost a relative', 'man', 'bot', 'This needs tact.'),
    item('Judging whether an unusual contract is fair to both sides', 'man', 'bot', 'No fixed rule covers it.'),
  ],
});

const payback = figureTemplate({
  id: 'D09.payback-of-a-software-robot',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const months = rng.pick([4, 5, 6, 7.5, 8, 9, 10, 12, 12.5, 15]);
    const saved = rng.step(60_000, 1_80_000, 10_000);
    const fee = rng.step(10_000, 50_000, 5_000);
    const net = saved - fee;
    const cost = net * months;
    if (fee > saved * 0.45 || fee < saved * 0.12 || cost % 5_000 !== 0) return null;
    return {
      text: `Setting up a software robot costs ${rupees(cost)}. It saves wages of ${rupees(saved)} a month, and its licence and upkeep cost ${rupees(fee)} a month. After how many months has it paid back its cost? Leave interest and taxes out.`,
      hints: ['What does the firm really gain each month?'],
      working: [{ title: 'Net gain each month', text: `${rupees(saved)} - ${rupees(fee)} = ${rupees(net)}` }, { title: 'Payback', text: `${rupees(cost)} ÷ ${rupees(net)} = ${toDecimals(months, 1)} months` }],
      explanation: `After licence and upkeep ${rupees(net)} is left each month, so the cost comes back in ${toDecimals(months, 1)} months.`,
      answer: months,
      errors: [
        err(cost / saved, 'Forgot licence and upkeep.', `They take ${rupees(fee)} from the gain of each month.`, true),
        err(cost / (saved + fee), 'Added licence and upkeep to the gain.', 'They are a cost.'),
        err((cost + 12 * fee) / net, 'Counted a year of licence and upkeep twice.', 'They have been taken off the monthly gain already.'),
        err((cost / net) * 2, 'Counted the cost of setting up twice.', 'It is paid once.'),
        err((cost + fee) / net, 'Added a month of upkeep to the cost.', 'Upkeep is already in the net gain.'),
      ],
    };
  },
  check: (q) => { const [c, s, f] = [/robot costs ₹ ([\d,]+)\./, /wages of ₹ ([\d,]+) a/, /upkeep cost ₹ ([\d,]+) a/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number]; return c / (s - f); },
});

const PAPERS = [['bills', 'bill'], ['claims', 'claim'], ['orders', 'order'], ['forms', 'form']] as const;
const net = figureTemplate({
  id: 'D09.net-saving-with-exceptions',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [many, one] = rng.pick(PAPERS);
    const n = rng.step(2_000, 9_000, 500);
    const min = rng.pick([4, 5, 6, 10, 12]);
    const share = rng.pick([60, 70, 75, 80, 90]);
    const wage = rng.step(150, 300, 10);
    const bot = rng.step(10_000, 60_000, 5_000);
    const hours = (n * share * min) / 6000;
    const gross = hours * wage;
    const ans = gross - bot;
    if (!exact(hours) || bot > gross * 0.6 || bot < gross * 0.1) return null;
    const all = ((n * min) / 60) * wage;
    return {
      text: `A firm handles ${count(n)} ${many} a month. Each ${one} takes a clerk ${min} minutes, at ${rupees(wage)} an hour. A software robot can handle ${share}% of the ${many}, and clerks go on with the rest. The robot costs ${rupees(bot)} a month. What is the net saving of a month?`,
      hints: [`How many ${many} does the robot take over, and how many hours is that?`],
      working: [
        { title: 'Taken over', text: `${count(n)} × ${share}% = ${count((n * share) / 100)}` },
        { title: 'Hours saved', text: `${count((n * share) / 100)} × ${min} ÷ 60 = ${count(hours)}` },
        { title: 'Net saving', text: `${count(hours)} × ${rupees(wage)} - ${rupees(bot)} = ${rupees(ans)}` },
      ],
      explanation: `The robot saves ${count(hours)} hours, worth ${rupees(gross)}. After its own cost, ${rupees(ans)} is left. The saving is real only if the hours set free are used or no longer paid.`,
      answer: ans,
      errors: [
        err(all - bot, `Let the robot handle all ${many}.`, `Clerks still handle ${100 - share}% of them.`, true),
        err(gross, 'Forgot the cost of the robot.', `It costs ${rupees(bot)} a month.`),
        err(gross + bot, 'Added the cost of the robot.', 'It has to be taken off.'),
        err(Math.abs((all * (100 - share)) / 100 - bot) + 0, `Worked with the ${many} that stay with the clerks.`, 'Only the ones taken over save time.'),
        err((all * (100 - share)) / 100, 'Gave the wages that go on.', 'The question asks for what is saved.'),
        err(((all - bot) * share) / 100, 'Took the share of the cost of the robot too.', 'The robot costs the full amount.'),
      ],
    };
  },
  check: (q) => {
    const [n, m, w, s, b] = [/handles ([\d,]+) /, /clerk (\d+) minutes/, /at ₹ (\d+) an hour/, /handle (\d+)%/, /robot costs ₹ ([\d,]+) a/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number, number, number];
    return (((n * m) / 60) * w * s) / 100 - b;
  },
});

// ---------------------------------------------------------------- c7

const learn = classifyTemplate({
  id: 'D09.which-way-of-learning',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    sup: { label: 'Supervised learning', means: 'Supervised learning learns from examples that all carry the right answer.' },
    un: { label: 'Unsupervised learning', means: 'Unsupervised learning finds structure in examples without any answers.' },
    semi: { label: 'Semi-supervised learning', means: 'Semi-supervised learning uses a few examples with answers and many without.' },
    rein: { label: 'Reinforcement learning', means: 'Reinforcement learning learns by trying, through reward and loss.' },
  },
  ask: 'Which way of machine learning is this?',
  hints: ['Do all examples carry the answer, none of them, a few, or is there a reward?'],
  items: [
    item('A program learns from 50,000 e-mails, each marked “spam” or “not spam”.', 'sup', 'semi', 'Every example carries its answer.'),
    item('From flats with known prices, a program learns to estimate the price of others.', 'sup', 'un', 'Every example carries its answer, here a figure.'),
    item('Old loans, each marked “repaid” or “not repaid”, are used for teaching.', 'sup', 'un', 'Every example carries its answer.'),
    item('A program puts customers into groups by likeness, without any names for the groups.', 'un', 'sup', 'There are no answers to learn from.'),
    item('Payments that are unlike all others are picked out, with no examples of fraud given.', 'un', 'sup', 'There are no answers to learn from.'),
    item('News texts are sorted into heaps by the words they share, and nobody has named a subject.', 'un', 'semi', 'There are no answers to learn from.'),
    item('Doctors have marked 200 X-ray pictures, and the program also uses 40,000 unmarked ones.', 'semi', 'sup', 'A few examples carry an answer, and most do not.'),
    item('Of a million recorded calls, only 1,000 have been sorted by people. All are used for teaching.', 'semi', 'un', 'A few examples carry an answer, and most do not.'),
    item('A program plays chess against itself and learns from wins and defeats.', 'rein', 'sup', 'It tries, and is rewarded or loses.'),
    item('A heating control tries settings and is rewarded for low cost at the right warmth.', 'rein', 'un', 'It learns from the reward for its actions.'),
  ],
});

const LEARN: Fact[] = [
  fact('Supervised learning needs examples with known answers.', 'Supervised learning needs a person who watches the computer day and night.', '“Supervised” refers to the answers in the examples.'),
  fact('Classification and regression are forms of supervised learning.', 'Classification and regression are forms of unsupervised learning.', 'Both learn from known answers: a class, or a figure.'),
  fact('Clustering is a form of unsupervised learning.', 'Clustering is a form of supervised learning.', 'It forms groups by likeness, without given answers.'),
  fact('Semi-supervised learning helps when it is costly to mark examples by hand.', 'Semi-supervised learning helps when all examples have been marked already.', 'A few marked ones, together with many unmarked ones, can bring a clear gain.'),
  fact('In reinforcement learning, a program learns from the reward for its actions.', 'In reinforcement learning, a program is given the right action for each case.', 'It has to find out by trying which actions bring the most in the long run.'),
  fact('Reducing the number of features can make learning faster, at the price of some detail.', 'Reducing the number of features leaves all the detail in the data as it was.', 'The aim is to lose little, but something is lost as a rule.'),
  fact('A program that learns from data can carry on the errors in the data.', 'A program that learns from data corrects the errors in the data by itself.', 'It takes its examples for the truth.'),
  fact('What worked in the past need not work once conditions change.', 'What a program has learnt from the past holds for all times.', 'All machine learning rests on the hope that the future is like the past.'),
];
const learnMix = statementsTemplate({ id: 'D09.statements-on-machine-learning', conceptId: 'c7', difficulty: 'complex', about: 'machine learning', facts: LEARN, hints: ['With answers, without, with a few, or with a reward?'] });

export const machineTemplates: Template[] = [ai, aiTf, limits, suits, payback, net, learn, learnMix].map((t) => twoMarks(t as Template) as Template);
