/** S14.d3: four faults of a control system and the guidelines against them; then levels of control, key result areas, or what creates goal congruence. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** Four faults, each with the better way. */
  many: string;
  few: string;
  easy: string;
  matter: string;
  late: string;
  early: string;
  punish: string;
  reward: string;
  /** Levels: planning, management control, operational control, task control. */
  plan: string;
  heads: string;
  daily: string;
  task: string;
  /** Key result areas: unclear, trifles, imposed. */
  unclear: string;
  trifle: string;
  imposed: string;
  /** Goal congruence: what people do not know; what moves them; goal, measure and reward. */
  unknown: string;
  move: string;
  connect: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Mahanadi Ferries', opening: 'Mahanadi Ferries carries people across a wide river. Each month the heads get a report of 140 pages. It counts litres of diesel and hours of work but says nothing on safety, “as that is hard to measure”. The report for March arrives in June. Captains who are late lose a day’s pay. Since then some have cast off before all passengers were on board.',
    many: 'nobody reads 140 pages', few: 'a single page on full boats, safety, punctuality and cost', easy: 'diesel is counted and safety is not', matter: 'near misses and faulty life jackets can be counted, and passengers can be asked', late: 'the figures for March arrive in June', early: 'a short report each week, and at once if a life jacket is missing', punish: 'captains cast off too early for fear of losing pay', reward: 'praise and a bonus for crews that are safe and punctual',
    plan: 'the board decides whether to run ferries or to build a business in boat tours', heads: 'the head of the north bank gets a yearly budget and is judged by passengers, safety and cost', daily: 'the trips of a week are compared with the timetable', task: 'the tank is filled whenever it falls below a mark',
    unclear: 'a captain is told to “do well” and does not know whether safety or punctuality comes first', trifle: 'the harbour master spends the day on lost umbrellas', imposed: 'targets for each boat come by mail from an office that never sees the river',
    unknown: 'crews do not know that the firm wants to become the safest ferry in the land', move: 'some long for recognition by passengers and others for a free weekend', connect: 'the firm wants safety but pays only for speed',
  },
  {
    name: 'Malwa Cement', opening: 'Malwa Cement controls its works by 95 figures a week. All of them concern tonnes and rupees. That dealers complain about hard lumps is known but not reported, “as it is not a figure”. The figures are checked three times and reach the works after seven weeks. A shift that misses its target has to explain itself in front of all others. Since then stocks have been counted generously.',
    many: 'ninety-five figures hide the few that matter', few: 'five or six figures on quality, output, energy, cost and safety', easy: 'tonnes are counted and complaints are not', matter: 'complaints of dealers can be collected and sorted by cause', late: 'the figures arrive after seven weeks', early: 'rough figures on the next morning, and exact ones later', punish: 'shifts dress up their stocks to avoid being shamed', reward: 'thanks and a team bonus for good cement, and help if a target is missed',
    plan: 'the board decides whether to go into ready-mixed concrete', heads: 'the head of each works gets means for the year and answers for quality, cost and people', daily: 'the strength of each day’s cement is compared with the standard', task: 'a new batch of bags is ordered as soon as the pile falls below a line',
    unclear: 'the head of packing does not know whether speed or clean bags count more', trifle: 'the shift leader spends hours filling in lists', imposed: 'the head office fixes the areas for the quarry without a talk with its people',
    unknown: 'burners have never heard that large builders pay more for even quality', move: 'some look for a higher post and others for a safe place of work', connect: 'the firm wants even quality but pays only for tonnes',
  },
  {
    name: 'Rushika Hotels', opening: 'Rushika Hotels has 18 houses. Every manager sends in a table with 200 lines each Friday. It shows all costs down to the soap. Whether guests come back is not in it, “as we would have to ask them”. The head office answers after two months. Managers who exceed a budget line are called to the capital. Many now save on cleaning at the end of each month.',
    many: 'two hundred lines cost a day’s work each week and are read by nobody', few: 'a handful of figures on full rooms, guests who return, cost and staff who stay', easy: 'soap is counted and returning guests are not', matter: 'the booking system knows who has stayed before, and guests can be asked for one mark', late: 'the head office answers after two months', early: 'an answer on the next Monday, and at once if a figure leaves its range', punish: 'managers save on cleaning to avoid the journey to the capital', reward: 'a bonus for content guests within the budget as a whole',
    plan: 'the board decides whether to add houses for long stays', heads: 'each manager of a house gets a yearly budget and is judged by guests, staff and profit', daily: 'the number of rooms cleaned in a shift is compared with the plan', task: 'fresh linen is ordered when fewer than sixty sets are left',
    unclear: 'a manager has fourteen areas and does not know which one is vital', trifle: 'the manager sorts keys while guests wait for an answer', imposed: 'the capital sends the same areas to a beach house and to a house at an airport',
    unknown: 'the cooks do not know that the group wants to live on guests who return', move: 'some want praise from guests and others want a course in the capital', connect: 'the group wants guests to return but rewards only low costs',
  },
  {
    name: 'Vamsa Software', opening: 'Vamsa Software writes programs for clinics. Its control system counts lines of code, hours and cups of coffee, 60 figures in all. How often a program fails in a clinic is not among them, “as we would only quarrel about the cause”. The figures of one quarter are discussed at the end of the next. Teams with too few lines lose their bonus. The programs are getting longer and slower.',
    many: 'sixty figures distract from the few that show success', few: 'four or five figures on faults, content clinics, punctual delivery and cost', easy: 'lines of code are counted and failures in clinics are not', matter: 'failures can be recorded by the program itself, and clinics can be asked', late: 'a quarter is discussed three months after its end', early: 'a talk every second week, and an alarm on the day of a serious failure', punish: 'teams write needless lines to keep their bonus', reward: 'a team bonus for programs that run without faults',
    plan: 'the board decides whether to write programs for schools too', heads: 'each head of a product gets people and money for the year and answers for clinics won and kept', daily: 'the faults of a week are compared with the accepted number', task: 'a copy of all data is made each night at two',
    unclear: 'a programmer does not know whether new functions or fewer faults come first', trifle: 'the team leader spends the morning on mails about parking places', imposed: 'the areas are announced at a meeting without a word from the teams',
    unknown: 'new people are never told that clinics pay for programs that do not fail', move: 'some want hard problems to solve and others want free afternoons', connect: 'the firm wants few faults but rewards long programs',
  },
  {
    name: 'Chilika Fisheries', opening: 'Chilika Fisheries buys fish from 2,000 fishers and freezes it. The board receives 80 tables a month on weights and prices. How fresh the fish is on arrival is left out, “as everyone sees it differently”. The tables come six weeks after the end of the month. Buyers at the coast who pay a rupee too much are fined. So they leave good fish to rivals and take what is cheap.',
    many: 'eighty tables bury the news that counts', few: 'one sheet on freshness, amount, price and content fishers', easy: 'weight is measured and freshness is not', matter: 'temperature and hours since the catch are good signs of freshness', late: 'the tables come six weeks after the month', early: 'the catch and its temperature on the same evening', punish: 'buyers take cheap fish for fear of a fine', reward: 'a bonus for fresh fish at a fair average price',
    plan: 'the board decides whether to sell ready meals of fish', heads: 'the head of the cold stores gets a yearly budget and answers for loss, energy and staff', daily: 'the loss of each week is compared with the accepted share', task: 'ice is made as soon as the store holds less than ten tonnes',
    unclear: 'a buyer is responsible for “good purchasing” and does not know what this means', trifle: 'the head of the coast signs each receipt in person', imposed: 'the areas for the buyers are written by people who have never been at the coast',
    unknown: 'the drivers do not know that hotels pay double for fish of the same day', move: 'some want steady income and others want to be asked for their advice', connect: 'the firm wants fresh fish but rewards only low prices',
  },
  {
    name: 'Nakshatra Press', opening: 'Nakshatra Press prints books and calendars. Its system yields 110 figures, from paper to postage. That a third of the calendars arrive after New Year appears in none of them, “as delivery is another department”. The figures are ready after nine weeks. Machine teams with waste above the limit are named on a board at the gate. Lately, waste has been hidden in the bins of other teams.',
    many: 'a hundred and ten figures leave everyone cold', few: 'a few figures on punctuality, faults, waste and cost', easy: 'postage is counted and late calendars are not', matter: 'the day of arrival can be compared with the day promised, across all departments', late: 'the figures are ready after nine weeks', early: 'waste and delays on the evening of the same day', punish: 'teams hide their waste for fear of the board at the gate', reward: 'praise for teams that show their faults and remove them',
    plan: 'the board decides whether to give up calendars and to print packaging', heads: 'the head of binding gets machines and people for the year and answers for quality and dates', daily: 'the waste of each shift is compared with the limit', task: 'ink is ordered when the last but one tin is opened',
    unclear: 'a team leader does not know whether little waste or punctual work is vital', trifle: 'the head of printing hunts for missing pens', imposed: 'the areas hang on the wall one morning, and nobody has been asked',
    unknown: 'the packers do not know that shops send back whatever comes after New Year', move: 'some want to learn a second machine and others want quiet weekends', connect: 'the firm wants punctual calendars but rewards only little waste',
  },
];

const guidelines = (f: Firm): Part => ({
  ask: `(a) Find four faults in the control system of ${f.name}. State for each the guideline for good control that is broken, and propose a better way. (4 marks)`,
  title: '(a) Four faults and four guidelines',
  points: [
    `**Few figures.** Control should use only as much information as a true picture needs, and follow the few factors that decide most of the result. Here ${f.many}. Better: ${f.few}.`,
    `**What matters, and not what is easy.** Important things must be measured even if this is difficult. Here ${f.easy}. Better: ${f.matter}.`,
    `**In time.** News must come while something can still be done. Here ${f.late}. Better: ${f.early}.`,
    `**Reward rather than punish.** Harsh punishment leads people to dress up figures or to miss the real aim. Here ${f.punish}. Better: ${f.reward}.`,
  ],
  guide: ['Too much information; only the vital few', 'Meaningful results measured even if it is hard', 'Timely reports so that action is still possible', 'Reward for meeting standards; harm done by punishment'],
});

const levels = (f: Firm): Part => ({
  ask: `(b) Distinguish strategic planning, management control and operational control including the control of single tasks, with an example of each from ${f.name}. (3 marks)`,
  title: '(b) From the plan to the single task',
  points: [
    `**Strategic planning.** The top sets the aims of the firm and the way to reach them. It is done seldom and looks years ahead. Here ${f.plan}. Strategic control later checks whether this direction is still right.`,
    `**Management control.** It lies between plan and daily work. The top makes sure that heads of divisions and departments use their means for the strategy. Here ${f.heads}.`,
    `**Operational control and task control.** Results of a day or week are compared with standards. Here ${f.daily}. Task control sees to one single task, often by a fixed rule. Here ${f.task}.`,
  ],
  guide: ['Strategic planning sets aims and strategies, with an example', 'Management control through heads and their means, with an example', 'Operational control of short periods and task control of single tasks, with examples'],
});

const areas = (f: Firm): Part => ({
  ask: `(b) ${f.name} wants to set key result areas. Explain three problems that often arise with them, and a remedy for each. (3 marks)`,
  title: '(b) Three problems with key result areas',
  points: [
    `**Lack of clarity.** Neither the person nor the superior knows which results are vital. For example, ${f.unclear}. Remedy: three to five areas in writing, each with a figure that shows success.`,
    `**Distraction.** Daily trifles seem urgent and push the vital work aside. For example, ${f.trifle}. Remedy: keep time free for the key areas, and pass on or drop the rest.`,
    `**Imposed from above.** People do not stand behind areas on which they had no say. For example, ${f.imposed}. Remedy: work them out together, and include only what the person can influence.`,
  ],
  guide: ['Unclear areas, with an example and a remedy', 'Distraction by daily trifles, with an example and a remedy', 'Areas imposed without a talk, with an example and a remedy'],
});

const congruence = (f: Firm): Part => ({
  ask: `(b) What is goal congruence? Explain how communication and direction, motivation and incentives, and the connection of goals, measures and rewards can create it at ${f.name}. (3 marks)`,
  title: '(b) What creates goal congruence',
  points: [
    `**Communication and direction.** There is goal congruence if people who follow their own aims also serve those of the firm. For this they must know and understand the goals. Here ${f.unknown}. Talks, and budgets that are explained, give direction.`,
    `**Motivation and incentives.** Even someone who knows the goal may prefer another aim. People are moved by different things. Here ${f.move}. Incentives should be chosen accordingly, and work that people like helps as well.`,
    `**Connection.** Goal, measure and reward must belong together, as people do what they are measured and paid for. Here ${f.connect}. The reward should be tied to the goal itself.`,
  ],
  guide: ['Meaning of goal congruence; goals known and understood', 'Different motives and fitting incentives', 'Goal, measure and reward connected, with the fault in the case'],
});

export const guidelinesUnit = sceneUnit<Firm>('S14', 3, {
  title: 'A control system that does harm',
  asks: 'Four faults of a control system with the guideline for each, then three points on the levels of control, on key result areas or on what creates goal congruence',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: guidelines,
  seconds: [levels, areas, congruence],
  own: (f) => [f.many, f.easy, f.late, f.punish],
  watch: [
    'Name the guideline as well as the fault, and say what would be better.',
    'Management control is not the same as the control of daily results.',
    'Blame the system and not the people: they do what it rewards.',
  ],
});
