/** S16 templates, second half: artificial intelligence (c4), blockchain (c5), software robots and things on the net (c6), fintech and the choice of a tool (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { figureTemplate, rupees, val, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c4: artificial intelligence

type Level = 'narrow' | 'general' | 'super' | 'none';
const levels = classifyTemplate<Level>({
  id: 'S16.which-level-of-ai',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    narrow: { label: 'Narrow AI', means: 'Narrow AI does one kind of task, often better than people do, and nothing else.' },
    general: { label: 'General AI', means: 'General AI would understand and act in all fields just as a human being does.' },
    super: { label: 'Super AI', means: 'Super AI would be far beyond the best human minds in practically every field.' },
    none: { label: 'No AI at all', means: 'It is no AI if a device only follows a simple fixed rule and does not learn or judge.' },
  },
  ask: 'To which level does this description belong?',
  hints: ['One field, all fields like a human, beyond all humans, or only a fixed rule?'],
  items: [
    item('A program forecasts tomorrow’s rain from millions of old weather maps. It cannot do anything else.', 'narrow', 'general', 'It is strong in a single field.'),
    item('Software finds cracks in rails on pictures more reliably than inspectors do.', 'narrow', 'super', 'It beats people in one task only.'),
    item('A system recognises spoken words and turns them into text.', 'narrow', 'general', 'It has learnt one ability.'),
    item('A program plays chess better than any champion and does not know what a chair is.', 'narrow', 'super', 'Its skill ends at the board.'),
    item('A machine that could write a poem, comfort a child, repair a tap and learn law, all as a person would.', 'general', 'super', 'It would be equal to a human in all fields.'),
    item('A system that would find its way in any new situation as well as an ordinary grown-up.', 'general', 'narrow', 'Not one field but human understanding as a whole is meant.'),
    item('A robot that could change its job every week and learn it as a human colleague would.', 'general', 'narrow', 'It would have the breadth of a human being.'),
    item('A machine with the common sense, social skill and inventiveness of a person.', 'general', 'super', 'The measure is the human being.'),
    item('A mind in a machine that would leave all researchers, artists and statesmen of the world behind.', 'super', 'general', 'It would surpass the best people in every field.'),
    item('A system that would solve in an hour what the best minds of all sciences together could not.', 'super', 'narrow', 'It would be far beyond human ability as a whole.'),
    item('A machine so clever that people could no longer follow its thoughts in any field.', 'super', 'general', 'It would stand above people everywhere.'),
    item('An intelligence that would be to us as we are to a sparrow, whatever the subject.', 'super', 'general', 'The distance to the human mind would be huge, in all fields.'),
    item('The kettle switches off when the water boils.', 'none', 'narrow', 'A simple switch follows a fixed rule.'),
    item('A lamp goes on when someone opens the door.', 'none', 'narrow', 'Nothing is learnt or judged here.'),
    item('A table adds up a column of numbers by a formula.', 'none', 'narrow', 'It is plain arithmetic.'),
    item('The alarm clock rings at six every morning.', 'none', 'narrow', 'It follows a fixed time.'),
  ],
});

export const AI: Fact[] = [
  fact('Machine learning finds rules in data by itself.', 'Machine learning means that people write down each rule by hand.', 'The program is trained with examples and improves at its task.'),
  fact('Deep learning uses networks with many layers.', 'Deep learning is learning late at night.', 'The word deep refers to the number of layers in the neural network.'),
  fact('Machine learning is one way to create artificial intelligence.', 'Artificial intelligence is one small part of machine learning.', 'AI is the wide term, machine learning lies within it, and deep learning within that.'),
  fact('An AI system trained on poor data gives poor results.', 'An AI system gives good results whatever data it is trained on.', 'It learns what the examples show, with all their mistakes and prejudices.'),
  fact('Narrow AI can be better than people in its one field.', 'Narrow AI is weaker than people in every field.', 'It neither tires nor loses patience. Outside its field, it is helpless.'),
  fact('AI can study sound and pictures that ordinary programs cannot use.', 'AI can work only with tables of numbers.', 'So a camera can find faults on a production line.'),
  fact('Some decisions should stay with people even if AI helps.', 'A firm should leave all its decisions to AI.', 'Someone must answer for them, and a machine does not know the values of a firm.'),
  fact('A learning system can improve with new examples.', 'A learning system stays as good as on its first day.', 'Each fault that is found and marked can serve as a lesson.'),
  fact('AI can forecast demand from patterns in past sales.', 'AI can know the future with certainty.', 'A forecast shows what is likely, and a surprise can still upset it.'),
  fact('AI can sort customer comments by praise and blame.', 'AI has no use for written comments.', 'Programs for natural language can read thousands of texts and find what bothers people.'),
  fact('An AI proposal should be checked where a mistake would do harm.', 'An AI proposal need not be checked, as machines make no mistakes.', 'A wrong finding in medicine or in lending can hurt people.'),
  fact('General AI would act like a human in all fields.', 'General AI is a name for a pocket calculator.', 'It would not be bound to one task, unlike a program that only forecasts the weather.'),
];
const ai = factTemplate({ id: 'S16.true-of-ai', conceptId: 'c4', difficulty: 'medium', about: 'artificial intelligence', facts: AI, hints: ['Which term is wider: AI, machine learning or deep learning?'] });
const aiStatements = statementsTemplate({ id: 'S16.statements-on-ai', conceptId: 'c4', difficulty: 'complex', about: 'artificial intelligence', facts: AI, hints: ['AI is the wide term, machine learning lies in it, and deep learning lies in that.'] });

const words = matchTemplate({
  id: 'S16.match-technology-words',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Machine learning', 'Program that finds rules in examples'],
    ['Deep learning', 'Neural networks with many layers'],
    ['Distributed ledger', 'Record that all members of a network hold in common'],
    ['Smart contract', 'Rules that carry themselves out on a blockchain'],
    ['Software bot', 'Program that clicks and types as a clerk would'],
    ['Internet of Things', 'Devices that gather and send data by themselves'],
    ['Fintech', 'Technology that renews financial services'],
    ['Public cloud', 'Hired computing power open to any customer'],
    ['Lock-in', 'Being tied to a provider, as a change is costly'],
    ['Velocity', 'Speed at which data arise and are processed'],
    ['Frugal innovation', 'Solving a problem with few means'],
    ['Platform', 'Place that brings two groups of users together'],
  ],
  hints: ['Begin with the pairs you know and strike them out.'],
});

// ---------------------------------------------------------------- c5: blockchain

export const CHAIN: Fact[] = [
  fact('In a blockchain, the members share one common record.', 'In a blockchain, each member keeps a secret record of its own.', 'All see the same entries, so lists no longer have to be compared.'),
  fact('An entry in a blockchain is not changed afterwards.', 'An entry in a blockchain can be rubbed out by its author at any time.', 'This is what is meant by an immutable record, and it is the source of trust.'),
  fact('A mistake in a blockchain is corrected by a further entry.', 'A mistake in a blockchain is corrected by deleting it.', 'Both the wrong entry and the correction remain visible.'),
  fact('A smart contract carries out its terms by itself.', 'A smart contract is a contract drawn up by a very clever lawyer.', 'As soon as the agreed condition is met, the payment or the transfer follows.'),
  fact('A blockchain can show the way of goods from the field to the shop.', 'A blockchain can record only money and never goods.', 'Each station adds its entry, and a buyer can trace the origin.'),
  fact('A blockchain for firms can limit who may see which records.', 'In every blockchain, all the world can read everything.', 'Access can be tied to permission, so that confidential entries are shown only to some members.'),
  fact('A false entry stays false in a blockchain.', 'A blockchain turns false entries into true ones.', 'The chain protects what was entered. Whether it was true at the start has to be checked elsewhere.'),
  fact('A blockchain is useful where many parties do not fully trust one another.', 'A blockchain is most useful for the private notes of one person.', 'A single user can keep an ordinary table. The shared record pays when several parties need the same truth.'),
  fact('A shared ledger saves the matching of separate books.', 'A shared ledger doubles the work of matching separate books.', 'A transaction is entered once and is there for all.'),
  fact('Members of the network must agree that an entry is valid.', 'One member alone decides for all whether an entry is valid.', 'This agreement makes it hard for a single one to cheat.'),
  fact('Assets without a body, such as patents, can also be recorded.', 'Only things that can be touched can be recorded.', 'Rights and licences can be tracked just like cars or land.'),
  fact('A smart contract does only what its rules say.', 'A smart contract understands what the parties really meant.', 'If a rule was badly written, it will be carried out badly as well.'),
];
const chain = factTemplate({ id: 'S16.true-of-blockchain', conceptId: 'c5', difficulty: 'medium', about: 'blockchain', facts: CHAIN, hints: ['One common record, entries that stay, rules that run by themselves.'] });
const chainStatements = statementsTemplate({ id: 'S16.statements-on-blockchain', conceptId: 'c5', difficulty: 'complex', about: 'blockchain', facts: CHAIN, hints: ['One common record, entries that stay, rules that run by themselves.'] });

// ---------------------------------------------------------------- c6: software robots and things on the net

export const BOTS: Fact[] = [
  fact('Robotic process automation is done by software and not by a machine with arms.', 'Robotic process automation needs a machine with arms in the office.', 'The bot clicks, copies and types in programs just as a clerk would.'),
  fact('Software bots suit work that is frequent and follows fixed rules.', 'Software bots suit work that is new and different each time.', 'What never repeats itself cannot be laid down in rules.'),
  fact('Exceptions in an automated process are passed on to people.', 'In an automated process, nobody is needed for exceptions.', 'A bot has no rule for the odd case.'),
  fact('A bot can be introduced without a full redesign of the process.', 'A bot can work only after all the systems have been replaced.', 'It uses the same screens as people do.'),
  fact('A bot that follows a wrong rule makes the same mistake every time.', 'A bot that follows a wrong rule soon notices it by itself.', 'It carries out what it was told, quickly and without doubt.'),
  fact('Bots can free people from dull, repeated work.', 'Bots leave people nothing but dull, repeated work.', 'People gain time for advice and for difficult cases.'),
  fact('In the Internet of Things, devices send data without being asked.', 'In the Internet of Things, people type in every value by hand.', 'Sensors measure and report over the network by themselves.'),
  fact('Cheap sensors have helped the Internet of Things to spread.', 'Rising prices of sensors have helped the Internet of Things to spread.', 'Together with better networks and the cloud, they make it affordable.'),
  fact('A cooled cupboard with a sensor can warn before a vaccine spoils.', 'A cooled cupboard with a sensor makes the vaccine stronger.', 'The value is watched all the time, and a message goes out if it rises.'),
  fact('Connected devices need protection against attacks.', 'Connected devices cannot be attacked, as they are so small.', 'Each device on the network can be a door for intruders.'),
  fact('Data of connected machines help to plan repairs in time.', 'Data of connected machines are of use only after a breakdown.', 'A bearing that grows warmer from day to day gives notice of its end.'),
  fact('Each device in the Internet of Things can be told apart from the others.', 'All devices in the Internet of Things bear the same name.', 'A unique identifier shows from where a value comes.'),
];
const bots = tfTemplate({ id: 'S16.tf-bots-and-things', conceptId: 'c6', difficulty: 'medium', facts: BOTS, hints: ['A bot follows rules on a screen. A thing on the net measures and reports.'] });

const OFFICES = ['entering invoices', 'checking addresses', 'copying orders into the stock program', 'sending reminders', 'comparing two lists', 'entering new employees'] as const;
const MONTHS: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} months`, roundingNote: 'Times in the options are rounded to one decimal place.' };
const payback = figureTemplate({
  id: 'S16.payback-of-a-software-bot',
  conceptId: 'c6',
  difficulty: 'complex',
  format: MONTHS,
  build(rng) {
    const cases = rng.step(1000, 6000, 500);
    const minutes = rng.pick([3, 4, 5, 6, 8, 10, 12]);
    const share = rng.pick([80, 90]);
    const wage = rng.pick([180, 240, 300, 360]);
    const fee = rng.step(8, 24, 2) * 1000;
    const gross = ((cases * share) / 100) * (minutes / 60) * wage;
    const net = gross - fee;
    if (net < 10_000 || !Number.isInteger(gross)) return null;
    const cost = Math.round((net * rng.int(5, 20)) / 5000) * 5000;
    const answer = cost / net;
    if (answer < 3 || answer > 24 || Math.abs(((answer * 100) % 10) - 5) < 0.3) return null;
    const all = (cases * minutes * wage) / 60;
    return {
      text: `A software bot is to take over ${rng.pick(OFFICES)}. After how many months has it earned back its cost?`,
      tables: [table(['Item', 'Figure'], [['Cost of setting up the bot', rupees(cost)], ['Fee for the bot, a month', rupees(fee)], ['Cases a month', cases.toLocaleString('en-IN')], ['Share of cases that the bot can do', `${share}%`], ['Working time of a clerk for a case', `${minutes} minutes`], ['Cost of a clerk for an hour', rupees(wage)]])],
      conventions: ['The time saved is fully used for other paid work.', 'The remaining cases are done by clerks as before.', 'Months = cost of setting up ÷ net saving a month. The net saving is the saving on clerks less the fee.'],
      hints: ['How many hours of work does the bot take over in a month?', 'Do not forget the monthly fee.'],
      working: [
        { title: 'Hours saved a month', text: `${cases.toLocaleString('en-IN')} × ${share}% × ${minutes} ÷ 60 = ${Number(toDecimals(((cases * share) / 100) * (minutes / 60), 2)).toLocaleString('en-IN')}` },
        { title: 'Worth a month', text: `× ${rupees(wage)} = ${rupees(gross)}` },
        { title: 'After the fee', text: `${rupees(gross)} − ${rupees(fee)} = ${rupees(net)}` },
        { title: 'Payback', text: `${rupees(cost)} ÷ ${rupees(net)} = ${toDecimals(answer, 1)} months` },
      ],
      explanation: `The bot does ${share}% of the cases. The rest are exceptions, for which people are still needed.`,
      answer,
      errors: [
        err(cost / gross, 'Left out the monthly fee.', `Of the ${rupees(gross)} saved each month, ${rupees(fee)} go to the provider.`, true),
        err(all > fee ? cost / (all - fee) : answer * 0.8, 'Let the bot do all the cases.', `It can do only ${share}% of them.`),
        err(cost / (gross + fee), 'Added the fee to the saving.', 'The fee is a cost and has to be taken off.'),
        err((cost + 12 * fee) / net, 'Counted the fee twice.', 'It is already taken off the monthly saving.'),
        err(answer * 2, 'Halved the monthly saving.', 'The whole saving after the fee counts.'),
        err((cost + fee) / net, 'Added a monthly fee to the cost of setting up.', 'The fee is already taken off the monthly saving.'),
      ],
    };
  },
  check: (q) => {
    const hours = (val(q, 'Cases a month') * val(q, 'Share of cases that the bot can do') * val(q, 'Working time of a clerk for a case')) / 6000;
    return val(q, 'Cost of setting up the bot') / (hours * val(q, 'Cost of a clerk for an hour') - val(q, 'Fee for the bot, a month'));
  },
});

// ---------------------------------------------------------------- c7: the choice of a tool

type Tool = 'iot' | 'rpa' | 'chain' | 'learn';
const tools = classifyTemplate<Tool>({
  id: 'S16.which-technology',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    iot: { label: 'Internet of Things', means: 'The Internet of Things consists of devices that measure something and report it over the network by themselves.' },
    rpa: { label: 'Robotic process automation', means: 'Robotic process automation is a software bot that carries out fixed steps on the screen in place of a clerk.' },
    chain: { label: 'Blockchain', means: 'A blockchain is a common record of several parties in which entries are not changed afterwards.' },
    learn: { label: 'Machine learning', means: 'Machine learning means that a program finds rules in examples and applies them to new cases.' },
  },
  ask: 'Which technology is at work here above all?',
  hints: ['Does something measure, click, record for several parties, or learn from examples?'],
  items: [
    item('A tank reports by itself that it is nearly empty.', 'iot', 'rpa', 'A device measures and sends its value.'),
    item('Collars on cows send temperature and steps to the farmer’s phone.', 'iot', 'learn', 'Things on the net gather and send data.'),
    item('Street lamps report when their bulb has failed.', 'iot', 'rpa', 'The device itself gives notice over the network.'),
    item('Each parking space shows by a sensor whether it is free.', 'iot', 'learn', 'Sensors send the state of things.'),
    item('A program copies 3,000 addresses each night from one system into another, field by field.', 'rpa', 'learn', 'It carries out fixed steps on the screen.'),
    item('A bot opens each mail, saves the attached bill in the right folder and sends a receipt.', 'rpa', 'iot', 'Frequent work is done by fixed rules.'),
    item('The same 14 clicks for each new employee are now done by software.', 'rpa', 'chain', 'It takes over the clicks of a clerk.'),
    item('Software compares two lists line by line each evening and marks the differences by a fixed rule.', 'rpa', 'learn', 'It follows a rule and learns nothing.'),
    item('Growers, carriers and shops share one record of each crate of tea. No one can alter an old entry.', 'chain', 'iot', 'Several parties hold a common record that stays.'),
    item('The land register of three offices is kept as one shared list to which one can only add.', 'chain', 'rpa', 'It is a common, unchangeable record.'),
    item('As soon as all members have confirmed the arrival of a ship in the common ledger, the payment is made by itself.', 'chain', 'rpa', 'It is a smart contract on a shared ledger.'),
    item('Makers of medicine and chemists enter each pack in a common ledger, so that false packs stand out.', 'chain', 'iot', 'The shared record shows the origin.'),
    item('After seeing 50,000 pictures of leaves, a program recognises a plant disease that it has never been told about in rules.', 'learn', 'iot', 'It has found the pattern in examples.'),
    item('From ten years of sales a program works out by itself how weather and holidays change the demand for ice.', 'learn', 'rpa', 'It finds the rule in the data.'),
    item('A bank’s program gets better at spotting fraud with every case that it is shown.', 'learn', 'rpa', 'It improves by examples.'),
    item('Software has learnt from old letters which complaints are urgent and sorts new ones accordingly.', 'learn', 'rpa', 'It applies what it has learnt to new cases.'),
  ],
});

export const TOOL: Scene[] = [
  scene('An office gets 4,000 forms a month. For each, a clerk copies nine fields from one program to another. There is a fixed rule for each step. Which technology fits best?',
    'A software bot for the fixed steps', 'Frequent, rule-bound work on the screen is just what a bot can do.',
    ['A blockchain with all the clerks as members', 'Chose a shared record without a need.', 'Nobody here distrusts anybody. Work has to be saved.'],
    ['Sensors at each of the clerks’ desks', 'Chose devices for a task on the screen.', 'There is nothing to be measured.'],
    ['A program that learns to write forms', 'Chose learning where rules are known.', 'If the rule is fixed, there is nothing to be learnt.']),
  scene('Five firms along a supply chain quarrel each month over who received what and when. Each has its own list, and none trusts the others. Which technology fits best?',
    'A shared ledger on a blockchain', 'All see the same entries, and none can alter them afterwards.',
    ['A sixth list, kept by the smallest firm', 'Added one more list.', 'The other four would not trust it either.'],
    ['A bot that copies each of the five lists', 'Sped up the copying.', 'The lists would still contradict one another.'],
    ['A chat program for the five directors', 'Moved the quarrel to the screen.', 'There would still be no common record.']),
  scene('A dairy wants to know at any moment how warm the milk is in each of its 90 lorries. Drivers forget to write it down. Which technology fits best?',
    'Sensors that report by themselves', 'Devices measure and send without anyone having to think of it.',
    ['A bot that writes to the drivers each hour', 'Relied on the drivers again.', 'They are busy and would forget to answer.'],
    ['A ledger in which drivers enter the value', 'Changed the notebook only.', 'What has not been measured cannot be entered.'],
    ['A program that guesses it from the weather', 'Guessed instead of measuring.', 'A lorry with a broken cooler would not be found.']),
  scene('A mill checks cloth by eye. The kinds of faults are so many that nobody can put them into rules, but there are 80,000 pictures with the faults marked. Which technology fits best?',
    'Machine learning from the marked pictures', 'Where there are no rules but many examples, a program can find the pattern itself.',
    ['A bot with a rule for each single fault', 'Asked for rules that nobody can write.', 'Just this is impossible here.'],
    ['A smart contract with the makers of yarn', 'Chose a tool for agreements.', 'It does not see any fault.'],
    ['A larger cloud store for all the cloth', 'Mixed up cloth and data.', 'Storage alone does not find anything.']),
  scene('A school portal is quiet for eleven months. On the day of the results, 200 times as many visitors come, and it breaks down. What fits best?',
    'Hired capacity that grows on that day', 'The cloud can be enlarged for a day and made small again.',
    ['Own servers for the peak, all year round', 'Paid for a year to be ready for a day.', 'For 364 days they would stand idle.'],
    ['A smaller page without any results on it', 'Took away what people come for.', 'The results are the purpose of the day.'],
    ['A ledger of all the visitors of the day', 'Chose a tool without a link.', 'It would not carry a single visitor more.']),
  scene('A clinic wants to put patient files into a cloud. The law sets strict rules for health data, and only 40 people may see them. Which first step is best?',
    'Settle who may see what, and choose accordingly', 'Protection and duties come first. A private cloud with firm rights may be the answer.',
    ['Take the cheapest public offer and check it later', 'Looked at the price first.', 'A breach cannot be undone later.'],
    ['Send the files by mail to all of the 40 people', 'Gave up all control.', 'Copies would lie on 40 devices.'],
    ['Give up digital files, as the law forbids them', 'Misread the rule.', 'The scene speaks of strict rules and not of a ban.']),
  scene('A firm has let a provider run all its programs for nine years, in a form that nobody else can read. The provider now doubles its price. What did the firm overlook at the start?',
    'The danger of being tied to one provider', 'A way out should be agreed on before one goes in, for example the return of data in a common form.',
    ['The danger of too much free storage space', 'Named an advantage.', 'Space is not the trouble.'],
    ['The danger that own machines grow old', 'Mixed up hired and own machines.', 'The machines belong to the provider.'],
    ['The danger that programs work too fast', 'Named something harmless.', 'The trouble is the price and the lack of a way out.']),
  scene('A lender’s learning program turns down nearly all women from one district. It had been trained on old decisions of its clerks. What is the most likely cause?',
    'It has learnt the prejudice in the old cases', 'A program repeats what its examples show. The data must be examined, and people must check the results.',
    ['It has found a truth that nobody had known', 'Trusted the machine blindly.', 'The pattern may come from unfair decisions in the past.'],
    ['It has too few layers in its neural network', 'Looked at the technology.', 'More layers would learn the same prejudice.'],
    ['It has been attacked by a rival overnight', 'Looked for a culprit.', 'The training data explain it.']),
  scene('Rice of a village cooperative is to be sold as “from this village only”. Buyers in other countries doubt it. The cooperative plans a blockchain. What must be ensured besides the chain itself?',
    'That the first entry in the village is true', 'A chain keeps what was entered. Whether it was true must be checked on the spot.',
    ['That entries can be deleted at any time', 'Removed what creates trust.', 'Then nobody would believe the chain.'],
    ['That only the cooperative can see the entries', 'Shut out the doubters.', 'The buyers want to see the way of the rice.'],
    ['That each buyer plants some rice as well', 'Drew an odd conclusion.', 'It has nothing to do with proof.']),
  scene('A small shop has 30 customers a day whom the owner knows by name. A seller offers it “big data analysis” for ₹ 4 lakh a year. What is the best answer?',
    'No, as a notebook is enough for 30 customers', 'The size of the task does not call for this tool.',
    ['Yes, as no shop can live without big data', 'Gave in to fashion.', 'It is not data that this shop lacks.'],
    ['Yes, but only if the price is paid monthly', 'Looked at the payment.', 'The use would be as small as before.'],
    ['No, as the analysis of data is never of use', 'Went too far.', 'For a chain with a crore of receipts it can be worthwhile.']),
  scene('A lender without any branch decides on a loan by phone within minutes, from data that borrowers release. How is this kind of firm described best?',
    'As fintech: technology renews finance', 'A known service, lending, is offered in a new, quicker way by technology.',
    ['As a private cloud for borrowers', 'Took a tool for the business.', 'A cloud may lie behind it, but the business is lending.'],
    ['As frugal farming on the phone', 'Mixed up the terms.', 'Nothing is grown here.'],
    ['As a public ledger of all debts', 'Read too much into it.', 'Nothing is said of a shared record.']),
  scene('A bot pays bills by fixed rules. One day a supplier writes the date in another order, and the bot pays 900 bills twice. What does this show?',
    'Bots need limits and people who watch', 'A bot does not notice that something is odd. Alarms and checks of unusual cases are needed.',
    ['Bots should also learn to write bills', 'Added a task.', 'The gap in control would remain.'],
    ['Bots are always worse than clerks', 'Went too far.', 'They are quick and exact as long as the rule fits.'],
    ['Suppliers should no longer use dates', 'Blamed the supplier.', 'Unusual cases will always occur.']),
];
const tool = sceneTemplate({ id: 'S16.which-tool-for-the-problem', conceptId: 'c7', difficulty: 'medium', scenes: TOOL, hints: ['What is the trouble: dull work, missing values, distrust, lack of rules, or a peak?'] });

export const toolTemplates: Template[] = atTwoMarks([tools, levels, words, ai, chain, bots, tool, payback, aiStatements, chainStatements]);
