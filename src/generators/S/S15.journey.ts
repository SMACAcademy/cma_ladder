/** S15 templates, second half: elements of a digital strategy (c5), sources of advantage in figures (c6), the journey (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, figureTemplate, rupees, val, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

type Element = 'leader' | 'stance' | 'measured' | 'future';
const elements = classifyTemplate<Element>({
  id: 'S15.which-element-of-the-strategy',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    leader: { label: 'Choose a leader', means: 'To choose a leader means that one person with enough influence answers for the digital plan.' },
    stance: { label: 'Decide whether to attack or defend', means: 'To decide on attack or defence means weighing threats against chances and choosing whether to move first or to protect.' },
    measured: { label: 'Take a measured approach', means: 'A measured approach examines whether a technology really fits the business before money is spent.' },
    future: { label: 'Be ready for the future', means: 'To be ready for the future means building a firm that can go on changing when technology and customers change.' },
  },
  ask: 'Which element of a digital strategy is at stake here?',
  hints: ['Who leads, which stance, does it fit, or can we go on changing?'],
  items: [
    item('“The app belongs to five heads, so it belongs to nobody. Who has the last word?”', 'leader', 'measured', 'A person in charge is missing.'),
    item('The new digital head may advise, but not a single department has to listen.', 'leader', 'stance', 'The influence of the leader does not match the task.'),
    item('The managing director takes over the digital plan personally, as it touches all departments.', 'leader', 'future', 'The task gets a leader with enough weight.'),
    item('The board discusses whether a chief digital officer should be appointed.', 'leader', 'stance', 'It is about who will lead.'),
    item('“Newcomers will sell loans on the phone. Do we launch first, or do we protect our branches?”', 'stance', 'future', 'The choice is between moving first and protecting.'),
    item('The team lists every threat and every chance from digital rivals and then decides in which field to go on the offensive.', 'stance', 'measured', 'The stance is chosen after threats and chances are weighed.'),
    item('“In books we have lost the race online. Let us hold our shops and strike in school supplies.”', 'stance', 'leader', 'It chooses defence in one field and attack in another.'),
    item('A seed firm sees no threat but a great chance in data on soil, and wants to be the first.', 'stance', 'measured', 'It is a decision for attack.'),
    item('“Everyone buys robots. But what would a robot do in a shop with three customers an hour?”', 'measured', 'future', 'It asks whether the technology fits the business.'),
    item('Out of fear of being late, a firm wants to buy a costly system. The adviser first asks what it is meant to improve.', 'measured', 'stance', 'Haste is replaced by an examination of the use.'),
    item('Before the large order, the new software runs in two branches for three months.', 'measured', 'leader', 'A trial shows whether it is of use.'),
    item('Each idea must show in one page which aim of the business it serves.', 'measured', 'leader', 'Projects without a link to the aims are sorted out.'),
    item('“In five years, people may speak with devices instead of typing. Can our system cope with that?”', 'future', 'measured', 'It looks at changes to come.'),
    item('The firm builds its software in small parts that can be exchanged one by one.', 'future', 'measured', 'Later changes are made easy.'),
    item('Teams learn to rebuild their own work every year, whatever comes.', 'future', 'leader', 'The ability to go on changing is built up.'),
    item('“Let us not only fix today’s app. Let us become a firm that can launch the next one at any time.”', 'future', 'stance', 'The aim is a lasting ability to change.'),
  ],
});

type Source = 'scope' | 'scale' | 'speed' | 'value';
const sources = classifyTemplate<Source>({
  id: 'S15.which-source-of-advantage',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    scope: { label: 'Scope', means: 'Scope concerns the range of goods, markets and partners that the firm covers.' },
    scale: { label: 'Scale', means: 'Scale concerns how far the volume can grow at little extra cost.' },
    speed: { label: 'Speed (agility)', means: 'Speed, also called agility, concerns how quickly the firm launches, decides and reacts.' },
    value: { label: 'New sources of value', means: 'New sources of value concern new ways to earn, for example from data or from a platform.' },
  },
  ask: 'On which theme of a digital business strategy does this rest above all?',
  hints: ['How wide, how large, how quick, or from what else can money be earned?'],
  items: [
    item('Besides seeds, a seed firm now offers weather advice, insurance and machines together with partners.', 'scope', 'value', 'The range of offers and partners grows.'),
    item('A maker of locks connects its locks with lamps, cameras and heating of other makers.', 'scope', 'speed', 'The offer reaches beyond the old border of the firm.'),
    item('A tailor who served one town now sells in 40 countries online.', 'scope', 'scale', 'The markets covered become wider.'),
    item('A bus company adds bicycles, boats and taxis to its app.', 'scope', 'speed', 'More kinds of travel are covered.'),
    item('Whether 1,000 or 10 lakh pupils watch the recorded lesson, the cost is nearly the same.', 'scale', 'scope', 'Volume grows at almost no extra cost.'),
    item('In the festive week, the shop hires ten times the computing power and gives it back afterwards.', 'scale', 'speed', 'Capacity follows the volume.'),
    item('Each new user makes the map of traffic jams better for all, so still more users join.', 'scale', 'value', 'Growth feeds further growth.'),
    item('A payroll service handles 500 more firms with the same staff and software.', 'scale', 'scope', 'More volume is served with the same means.'),
    item('A new version of the app comes out every week and no longer once a year.', 'speed', 'scale', 'Launching has become quicker.'),
    item('Prices are adapted within minutes when a rival moves.', 'speed', 'value', 'The firm reacts quickly.'),
    item('The board sees yesterday’s sales at breakfast and decides by noon.', 'speed', 'scale', 'Decisions become quicker.'),
    item('Between the idea and the first customer lie three weeks instead of two years.', 'speed', 'scope', 'The way to the market is shortened.'),
    item('A maker of tractors sells the soil data that its machines collect.', 'value', 'scope', 'Data become a source of income.'),
    item('A mall on the internet earns by bringing buyers and sellers together and owns no goods.', 'value', 'scale', 'The money comes from the platform and not from trade in own goods.'),
    item('The basic app is free. One user in twenty pays for extra functions and carries the cost of all.', 'value', 'scale', 'It is a new way to earn.'),
    item('A gym earns less from entry than from the training plans it draws up from members’ data.', 'value', 'speed', 'A new source of income arises from data.'),
  ],
});

const UNITS = [
  { what: 'a bank', deed: 'payment', old: 'at the counter', now: 'by app' },
  { what: 'an insurer', deed: 'policy', old: 'by agent and paper', now: 'by app' },
  { what: 'a coaching school', deed: 'lesson for a pupil', old: 'in the classroom', now: 'online' },
  { what: 'a gas supplier', deed: 'booking', old: 'by telephone', now: 'by app' },
  { what: 'a clinic', deed: 'appointment', old: 'at the desk', now: 'by app' },
  { what: 'a ticket office', deed: 'ticket', old: 'at the window', now: 'online' },
] as const;
const UNIT_COST: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
const unitCost = figureTemplate({
  id: 'S15.cost-of-one-digital-deed',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNIT_COST,
  build(rng) {
    const u = rng.pick(UNITS);
    const fixed = rng.step(12, 60, 6) * 10_000;
    const each = rng.pick([2, 3, 4, 5]);
    const before = rng.step(20, 60, 10) * 1000;
    const times = rng.pick([2, 3, 4, 5]);
    const after = before * times;
    const answer = fixed / after + each;
    if (Math.abs(answer * 100 - Math.round(answer * 100)) > 1e-9) return null;
    const first = fixed / before + each;
    return {
      text: `At ${u.what}, a ${u.deed} ${u.now} has the costs in the table. In the first year the number is ${before.toLocaleString('en-IN')}. In the second year it grows to ${times} times as many, and the system stays the same. What does one ${u.deed} cost in the second year?`,
      tables: [table(['Item', 'Figure'], [['Cost of the system for a year', rupees(fixed)], [`Further cost of each ${u.deed}`, `₹ ${each}`]])],
      conventions: ['The cost of the system does not depend on the number.', 'Cost of one = cost of the system ÷ number + further cost of each.'],
      hints: ['Spread the cost of the system over the larger number.', 'The further cost arises each time.'],
      working: [
        { title: 'Number in the second year', text: `${before.toLocaleString('en-IN')} × ${times} = ${after.toLocaleString('en-IN')}` },
        { title: 'System cost for each', text: `${rupees(fixed)} ÷ ${after.toLocaleString('en-IN')} = ₹ ${toDecimals(fixed / after, 2)}` },
        { title: 'Cost of one', text: `₹ ${toDecimals(fixed / after, 2)} + ₹ ${each} = ₹ ${toDecimals(answer, 2)}` },
      ],
      explanation: `In the first year it was ₹ ${toDecimals(first, 2)}. The larger the volume, the less each one costs: this is the advantage of scale. It never falls below ₹ ${each}, though.`,
      answer,
      errors: [
        err(first / times, 'Divided the whole unit cost of the first year.', `The further cost of ₹ ${each} arises for each one and does not shrink.`, true),
        err(first, 'Gave the cost in the first year.', 'The number has grown since then.'),
        err(fixed / after, 'Left out the further cost of each one.', `Each one costs ₹ ${each} on top.`),
        err(fixed / (before * (times + 1)) + each, 'Added the first year to the second.', `The number grows to ${times} times as many and not by ${times} times as many.`),
        err(fixed / after + each * times, 'Multiplied the further cost as well.', `It stays at ₹ ${each} for each one.`),
        err(first + each, 'Counted the further cost twice.', 'It arises once for each.'),
      ],
    };
  },
  check: (q) => {
    const before = Number((/number is ([\d,]+)\./.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    const times = Number(/grows to (\d+) times/.exec(q.prompt.text)?.[1]);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return val(q, 'Cost of the system for a year') / (before * times) + Number((rows[1]?.[1] ?? '').replace(/[^\d.]/g, ''));
  },
});

const even = figureTemplate({
  id: 'S15.from-when-the-digital-way-pays',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const u = rng.pick(UNITS);
    const [oldEach, newEach] = [rng.step(30, 90, 5), rng.pick([4, 5, 6, 8, 10])];
    const gap = oldEach - newEach;
    const answer = rng.step(2000, 15000, 500);
    const oldFixed = rng.step(20, 90, 10) * 1000;
    const newFixed = oldFixed + answer * gap;
    const other = newFixed / gap;
    return {
      text: `At ${u.what}, a ${u.deed} can be handled ${u.old} or ${u.now}. From how many a year upwards is the digital way at least as cheap as the old one?`,
      tables: [table(['Cost', 'Old way', 'Digital way'], [['Fixed cost for a year', rupees(oldFixed), rupees(newFixed)], [`Cost of each ${u.deed}`, `₹ ${oldEach}`, `₹ ${newEach}`]])],
      conventions: ['The firm uses either the one way or the other, and the fixed cost of the other then falls away.', 'Both ways cost the same when the additional fixed cost equals the saving on each one × the number.'],
      hints: ['How much more fixed cost does the digital way have?', 'How much does it save each time?'],
      working: [
        { title: 'Additional fixed cost', text: `${rupees(newFixed)} − ${rupees(oldFixed)} = ${rupees(newFixed - oldFixed)}` },
        { title: 'Saved each time', text: `₹ ${oldEach} − ₹ ${newEach} = ₹ ${gap}` },
        { title: 'Number', text: `${rupees(newFixed - oldFixed)} ÷ ₹ ${gap} = ${answer.toLocaleString('en-IN')}` },
      ],
      explanation: `At ${answer.toLocaleString('en-IN')} a year both ways cost the same. Below that the old way is cheaper. So technology pays only where there is enough volume.`,
      answer,
      errors: [
        err(Math.round(other), 'Left out the fixed cost of the old way.', 'It falls away with the change, so only the additional fixed cost has to be earned.', true),
        err(Math.round((newFixed - oldFixed) / oldEach), 'Took the whole cost of the old way as saved.', `The digital way still costs ₹ ${newEach} each time.`),
        err(Math.round((newFixed - oldFixed) / newEach), 'Divided by the cost of the digital way.', 'What counts is what is saved each time.'),
        err(Math.round((newFixed + oldFixed) / gap), 'Added the two fixed costs.', 'The firm uses one way or the other, not both.'),
        err(Math.round((newFixed - oldFixed) / (oldEach + newEach)), 'Added the two costs for each.', 'The saving is the difference between them.'),
      ],
    };
  },
  check: (q) => {
    const n = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
    const [f, v] = q.prompt.tables?.[0]?.rows ?? [];
    return (n(f?.[2]) - n(f?.[1])) / (n(v?.[1]) - n(v?.[2]));
  },
});

export const JOURNEY: Fact[] = [
  fact('Staff should be trained for the new tools and for new tasks.', 'Staff who cannot use the new tools at once should be ignored.', 'Skills are built step by step, and training takes away the fear of the unknown.'),
  fact('Teams should be allowed to make mistakes while they experiment.', 'Teams should be punished for each experiment that fails.', 'Without trial and error nothing new is found, and fear makes people hide what they learnt.'),
  fact('Data protection belongs in the plan from the start.', 'Data protection can wait until something has happened.', 'A leak costs trust, and later repairs are dear.'),
  fact('Old rules and habits have to be questioned in digital change.', 'Old rules and habits must be copied exactly into the new software.', 'Otherwise the old faults just run faster.'),
  fact('Funds and support should be firm even when results take time.', 'Funds should be cut as soon as the first result is late.', 'A journey that is broken off after each setback leads nowhere.'),
  fact('Every department should support the team for digital change.', 'The team for digital change should work without contact to the departments.', 'The departments know the work, and they will have to live with the result.'),
  fact('Trials show whether a technology fits the firm.', 'Trials are a waste of time, as every technology fits every firm.', 'A small test is cheap compared with a large mistake.'),
  fact('People, processes and tools have to change together.', 'New tools are enough, and people and processes will follow by themselves.', 'A new tool in an old process, used by unprepared people, brings trouble.'),
  fact('The layers of the digital system should be reviewed regularly.', 'The layers of the digital system never need a second look.', 'Business changes, and a yearly look together with the business plan is a good habit.'),
  fact('Better relations with customers and partners are one aim of digital change.', 'Digital change serves only to save paper.', 'The experience of all who deal with the firm is at its centre.'),
  fact('Transaction data can be studied and turned into new offers for the market.', 'Transaction data should be deleted unread at the end of each day.', 'The way leads from the market to the digital world and back to the market.'),
  fact('Copying a rival’s tools brings no lasting lead.', 'Copying a rival’s tools is the surest way to a lasting lead.', 'What everyone can buy sets nobody apart. The lead comes from what the firm makes of it.'),
];
const journey = factTemplate({ id: 'S15.true-of-the-journey', conceptId: 'c7', difficulty: 'easy', about: 'the way to a digital firm', facts: JOURNEY, hints: ['What do people need in order to try something new?'] });
const journeyStatements = statementsTemplate({ id: 'S15.statements-on-the-journey', conceptId: 'c7', difficulty: 'complex', about: 'the way to a digital firm', facts: JOURNEY, hints: ['Think of people, processes and tools together.'] });

export const NEXT: Scene[] = [
  scene('A works has bought costly software for planning repairs. The readings of its machines still stand in 300 handwritten books. What has to come first?',
    'Making the readings digital', 'Software can work only with digital data. The first layer was skipped.',
    ['Buying a second, better software', 'Added a tool where data are missing.', 'It could not read the books either.'],
    ['An app for the customers of the works', 'Jumped to the last layer.', 'Without data there would be nothing to show.'],
    ['Punishing the staff for their books', 'Looked for someone to blame.', 'Nobody had given them another way to record.']),
  scene('A chain of clinics has digital records, but each of its 14 clinics uses other names for the same illness. The forecasts of the new software are nonsense. Which step was skipped?',
    'Putting the data in order', 'Gathered data must be sorted by one scheme before they can be used.',
    ['Gathering any data at all', 'Overlooked what is there.', 'The records are digital already. They just do not agree.'],
    ['Making a pretty screen', 'Looked at the surface.', 'A fine screen would show the same nonsense.'],
    ['Hiring a new director', 'Looked to a person.', 'The fault lies in the data.']),
  scene('After a failed trial with drones, a team leader is moved to the archive. Since then nobody has proposed a single idea. What is the best remedy?',
    'Reward attempts, even failed ones', 'People try something only if a failure does not cost them their post.',
    ['Forbid any trial that could fail', 'Forbade all trials with it.', 'Every real trial can fail.'],
    ['Demand two ideas a month from everyone', 'Used pressure against fear.', 'People would hand in harmless ideas.'],
    ['Send the next team leader there too', 'Repeated the fault.', 'Fear would grow still more.']),
  scene('Clerks at an insurer refuse the new system. In a talk it turns out that they fear for their posts and have never seen the system. What should be done first?',
    'Speak openly and train them', 'Fear of the unknown disappears with knowledge and a clear word about the future.',
    ['Switch off the old system overnight', 'Used force.', 'Refusal would turn into errors and sick leave.'],
    ['Hide the date of the change from them', 'Fed the fear.', 'Silence is the best soil for rumours.'],
    ['Wait until all the clerks have retired', 'Gave up.', 'The insurer would lose decades.']),
  scene('The boss of a biscuit firm reads that “everyone needs blockchain” and wants to buy at once. What should be asked first?',
    'Which problem of the firm would it solve?', 'Technology has to serve an aim of the business. Otherwise the money is wasted.',
    ['Which supplier can deliver by Friday?', 'Skipped the question of use.', 'Speed does not help if there is no use.'],
    ['Which rival has bought the most of it?', 'Copied without thinking.', 'The rival may have other problems.'],
    ['Which colour will the logo have?', 'Turned to a trifle.', 'It has nothing to do with the use.']),
  scene('A new shop app works well, but orders from it have to be typed by hand into the old stock program. Twice a day the stock is wrong. Which step is missing?',
    'Linking app and stock program', 'The new system must be joined with the core system so that data flow by themselves.',
    ['Advertising the app more widely', 'Added to the flood.', 'More orders mean more typing and more errors.'],
    ['Printing the orders on better paper', 'Went back to paper.', 'The break between the two systems would remain.'],
    ['Counting the stock three times a day', 'Cured the symptom.', 'The cause is the missing link.']),
  scene('A bank’s digital team has no budget of its own. Each quarter it must beg every department for money, and each project is stopped halfway. What is missing?',
    'Firm funds and support from the top', 'A long journey needs means that do not depend on the mood of each quarter.',
    ['More projects at the same time', 'Added to the unfinished.', 'Even more would be stopped halfway.'],
    ['A larger office for the team', 'Looked at the outside.', 'Rooms do not finish a project.'],
    ['A law that forbids stopping projects', 'Looked to the state.', 'It is for the management to decide.']),
  scene('A travel firm stores passport data of all its guests on an open server, “as security will come later”. How should this be judged?',
    'Security is needed from day one', 'A leak would harm guests and trust, and it could break the law.',
    ['It is fine as long as nothing happens', 'Trusted in luck.', 'After a leak it is too late.'],
    ['It is fine, as guests do not notice it', 'Hid the risk.', 'What guests do not know can still harm them.'],
    ['Guests should bring their own servers', 'Pushed the duty onto others.', 'The firm collects the data and has to protect them.']),
  scene('A bank’s data show that 9,000 small shops pay in cash each evening at almost the same hour. What is the most fruitful next step?',
    'Turn it into an offer for shops', 'From the market to the data and back to the market: the finding becomes a service, for example a pick-up of cash.',
    ['Print the figures in the yearly report', 'Left the finding unused.', 'A figure in a report earns nothing.'],
    ['Delete the data to save some space', 'Threw away the raw material.', 'The pattern shows a wish of customers.'],
    ['Forbid shops to pay in at that hour', 'Fought against the customers.', 'Their habit shows what they need.']),
  scene('A firm gives its digital change to an IT trainee who is not allowed to speak with the heads of department. After a year, nothing has happened. Why?',
    'The leader had too little influence', 'The change touches all departments, so its leader must be heard by all.',
    ['Trainees know too little about computers', 'Doubted the knowledge.', 'What was missing is weight in the firm.'],
    ['One year is too short for any result at all', 'Excused it by time.', 'First steps can be seen within months.'],
    ['Heads of department must never be involved', 'Turned the cause into a rule.', 'Just their absence is the trouble.']),
  scene('A school introduces tablets. The teachers copy their old worksheets to them, and lessons are as before. What has been reached so far?',
    'New tools with an old way of teaching', 'Tools alone do not change the work. People and process have to change as well.',
    ['A full digital transformation of the school', 'Took tablets for transformation.', 'The way of teaching and learning is unchanged.'],
    ['A new business model for the school', 'Saw more than there is.', 'Offer and income are the same.'],
    ['Nothing, as tablets are always useless', 'Went too far.', 'They can be the start of better lessons.']),
  scene('A maker of umbrellas finished its “digital project” four years ago and has changed nothing since. Its shop no longer works on new phones. Which insight was missing?',
    'Digital change is a journey without an end', 'Devices and habits go on changing, so the system has to be reviewed regularly.',
    ['Umbrellas cannot be sold on the internet', 'Blamed the goods.', 'It worked four years ago.'],
    ['New phones should be forbidden by law', 'Wanted to stop the world.', 'The firm has to adapt and not the phones.'],
    ['Projects should last at least ten years', 'Took length for renewal.', 'What counts is that work goes on after the project.']),
];
const next = sceneTemplate({ id: 'S15.what-comes-next', conceptId: 'c7', difficulty: 'medium', scenes: NEXT, hints: ['Which layer was skipped, or what do the people lack?'] });

export const CHOICE: Scene[] = [
  scene('A chain of bookshops loses a tenth of its sales to online shops each year. Its school department, with advice on the spot, is growing. Money is enough for one large step. Which plan fits best?',
    'Hold the shops, attack in school supplies', 'Threats and chances are weighed for each field, and the money goes where the firm has a strength.',
    ['Spend everything on beating the giant online shop', 'Attacked where the other side is strongest.', 'The firm has no strength of its own there.'],
    ['Close the school department, as it is not online', 'Gave up the best chance.', 'It is the part that grows.'],
    ['Do nothing, as a tenth a year is only a little', 'Underrated the threat.', 'After seven years, about half of the sales would be gone.']),
  scene('Two firms introduce the same chatbot. Firm A bought it because rivals had it. Firm B had found that 70% of its calls ask for the date of delivery. Why does B gain more?',
    'Its tool answers a need that it had examined', 'A measured approach begins with the use for the business.',
    ['Its tool is technically better than that of A', 'Overlooked the text.', 'Both have the same chatbot.'],
    ['It was the first in the market to have one', 'Assumed a lead.', 'Nothing is said of who was first.'],
    ['It has more rivals than firm A', 'Named something without a link.', 'The number of rivals does not explain the gain.']),
  scene('A cement maker with old kilns wants to transform itself digitally. IT proposes glasses for virtual tours. Works says that an hour of standstill costs ₹ 3 lakh and that sensors could prevent half of them. Which project should come first?',
    'The sensors, as they serve a clear aim', 'The standstills are the weak spot of the value chain, and the gain can be measured.',
    ['The glasses, as nobody else has them', 'Took novelty for value.', 'It is not clear which aim they serve.'],
    ['Both at once, so that nobody is offended', 'Avoided the choice.', 'Means are scarce, and one project has a far clearer use.'],
    ['Neither, as cement is not a digital good', 'Looked at the goods.', 'The process can gain, even if the goods stay the same.']),
  scene('A taxi firm looks at its data and says: “We know when and where people need a ride. We could sell this to bus companies.” Which of the strategic questions does this answer?',
    'Whether to enter a further line of business', 'Selling data is another business than driving taxis, with other customers and income.',
    ['How to make present passengers more content', 'Stayed with the present business.', 'Passengers get nothing new from it.'],
    ['How to lower the cost of petrol for the taxis', 'Read a cost question into it.', 'Nothing is said of costs.'],
    ['Who should lead the digital change of the firm', 'Mixed up an element of planning with the question.', 'It is about a new business and not about a person.']),
  scene('A digital plan for ten years fixes every program and every device in advance. In year two, a new technology makes half of it senseless. What would have been the better design?',
    'Short steps with clear aims, revised often', 'Direction for the long term, details for the short term: thus the plan can take in what is new.',
    ['The same plan with a fine for every change', 'Strengthened the fault.', 'The plan failed because it could not change.'],
    ['A plan for twenty years instead of ten', 'Made it still longer.', 'Even less of it would hold.'],
    ['No plan at all, and buying as one likes', 'Fell into the other extreme.', 'Without a direction, money is scattered.']),
  scene('An old bank can (1) buy a finished payment service, (2) write one itself in three years. Payments are the same at all banks. Its advice for farmers is unique. What fits best?',
    'Buy payments, build the farm tools', 'Own effort should go where the firm stands out. What is alike everywhere can be bought.',
    ['Build payments, give the farm advice away', 'Turned it round.', 'It would put its effort into what sets it apart from nobody.'],
    ['Build both, as only own software is safe', 'Overrated own work.', 'Three years are lost for something that can be bought.'],
    ['Buy both, as own work never pays at all', 'Made a rule out of one case.', 'For the unique advice, no finished tool exists.']),
  scene('An app of a pharmacy chain is praised, yet sales do not grow. The data show that 80% of users look for a medicine, find it, and then give up at the seven-page form. Where should the firm act?',
    'At the form, where customers are lost', 'The customer’s way must run without a break from the search to the delivery.',
    ['At the logo, so that users remember it', 'Turned to the look.', 'Users get as far as the form.'],
    ['At the range, as medicines are missing', 'Overlooked the data.', 'Users find what they look for.'],
    ['At the advertising, to win more users', 'Poured water into a leaking bucket.', 'New users would give up at the same form.']),
  scene('Three signs: customers change to a newcomer with an app; own staff have no digital skills; the core system is 30 years old. The board wants to launch five apps in three months. What is the best advice?',
    'Start with one weak spot and learn', 'A first project of clear use brings results and experience for the next.',
    ['Launch all five, as the newcomer will not wait', 'Let haste decide.', 'Five apps without skills and on an old core system are likely to fail.'],
    ['Wait until the core system has been renewed', 'Waited too long.', 'Customers are leaving today.'],
    ['Copy the newcomer’s app in every detail', 'Copied without own strength.', 'Even then, the bank would only be second.']),
  scene('A firm’s digital plan lists 60 projects without an aim, a date or a person in charge. Which first step improves it most?',
    'Keep the few that serve the aims', 'A strategy chooses. Each chosen project needs an aim, a date and someone who answers for it.',
    ['Add 40 projects, so that nothing is forgotten', 'Lengthened the list.', 'The trouble is that nothing has been chosen.'],
    ['Give all 60 the same share of the money', 'Avoided the choice.', 'Each would get too little to succeed.'],
    ['Print the list and hang it up at the gate', 'Took publicity for progress.', 'It would still have neither aim nor head.']),
  scene('A mill offers its cloth on a platform that is open to all. After a year, 40 rivals sell there as well, and prices fall. What would have protected its lead?',
    'An offer that rests on its special strengths', 'A sales channel that everybody can use is no lasting advantage.',
    ['A second account on the same platform', 'Doubled what all can have.', 'It would meet the same rivals.'],
    ['A lower price than all of the 40 rivals', 'Joined the race downwards.', 'It wears out the mill, and the next rival can do it too.'],
    ['A larger picture of the cloth on the page', 'Trusted in the look.', 'Rivals can copy it in a minute.']),
  scene('A hospital has introduced online booking. The queue at eight o’clock is gone, but doctors still get the files on paper, two hours late. What does this show?',
    'Only one process is digital', 'The gain is real but ends at the next paper step. The way of the patient has to be seen from end to end.',
    ['The hospital is fully transformed', 'Took a part for the whole.', 'The files still travel on paper.'],
    ['Online booking has been a mistake', 'Overlooked the gain.', 'The queue is gone.'],
    ['Paper files are safer in any case', 'Defended the old way.', 'Two hours of delay can harm patients.']),
  scene('Marketing says “digital” and means social media. Operations means sensors, finance means online income. Each has its own plan, and customers get three different answers. What is needed first?',
    'One common plan by a mixed team', 'Customers meet one firm. The separate pictures have to be joined.',
    ['A decision on which department is right', 'Looked for a winner.', 'Each sees a part of the truth.'],
    ['A fourth plan, written by the IT department', 'Added one more plan.', 'Customers would get a fourth answer.'],
    ['A ban on the word “digital” in the firm', 'Fought the word.', 'The plans would still pull apart.']),
];
const choice = sceneTemplate({ id: 'S15.choose-the-digital-plan', conceptId: 'c5', difficulty: 'complex', scenes: CHOICE, hints: ['Where is the firm strong, where is it weak, and which aim does the step serve?'] });

export const journeyTemplates: Template[] = atTwoMarks([journey, elements, sources, unitCost, next, even, choice, journeyStatements]);
