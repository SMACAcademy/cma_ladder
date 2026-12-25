/** S04.d2: a scorecard that does not work: four faults and their remedies; then the link that failed, the card passed down, or a change of strategy. */
import { sceneUnit, type Part } from './S01.kit';

interface Case {
  name: string;
  opening: string;
  /** Where the card came from, what it leaves out, who knows it, and what happens to the figures. */
  origin: string;
  originDo: string;
  lop: string;
  lopDo: string;
  hidden: string;
  hiddenDo: string;
  silent: string;
  silentDo: string;
  /** The chain the firm believed in: what held, what did not, and what may be the cause. */
  held: string;
  broke: string;
  cause: string;
  /** Three departments with a line each. */
  lines: readonly [string, string][];
  /** The new strategy, an old line that must go, and new ones. */
  next: string;
  drop: string;
  dropWhy: string;
  fresh: string;
}

const CASES: Case[] = [
  {
    name: 'Gomti Bank', opening: 'Gomti Bank wants to be the adviser of small farmers. It has taken over the scorecard of a large city bank. Of its 14 lines, 12 are about money, and none is about staff. Only the directors know the card. Each quarter it is filled in and filed. One thing has improved: calls are answered in 20 seconds instead of 90. Yet farmers leave as before. In a survey they say that nobody understands their work.',
    origin: 'the card comes from a city bank with another strategy', originDo: 'start with the aim of this bank, to advise small farmers, and derive the lines from it', lop: '12 of 14 lines are about money and none is about staff', lopDo: 'keep three lines on money and add two or three on farmers, on inner work and on staff', hidden: 'only the directors know the card', hiddenDo: 'show it in each branch and explain it with examples', silent: 'it is filled in and filed', silentDo: 'talk each month about causes and next steps',
    held: 'calls are answered in 20 seconds instead of 90', broke: 'farmers leave as before', cause: 'farmers miss people who understand their work, and quick answers do not replace this',
    lines: [['Branches', 'visits to farms in each month'], ['Staff department', 'advisers who have passed a course on farming'], ['Credit office', 'days until a farmer hears about a loan']],
    next: 'to lend to village shops as well', drop: 'loans to large firms per clerk', dropWhy: 'it pulls clerks away from small customers', fresh: 'share of village shops that bank with us, and clerks who can read the books of a small shop',
  },
  {
    name: 'Haveli Hotels', opening: 'Haveli Hotels wants to be known for quiet nights in old houses. Its scorecard was made from the figures that the computer happened to have. It counts rooms, beds, soap and electricity, but asks neither guests nor staff. The heads of the houses heard of the card from a newspaper. When a figure is bad, nobody asks why. The card shows one success: rooms are cleaned in 18 minutes instead of 30. Yet fewer guests return. They complain of noise in the morning.',
    origin: 'the card was made from figures that the computer happened to have', originDo: 'ask first what quiet nights in old houses require, and then choose the lines', lop: 'neither guests nor staff are asked', lopDo: 'add a mark from guests for quiet, and the share of staff who stay', hidden: 'the heads of the houses heard of it from a newspaper', hiddenDo: 'work the card out with them and let each house have its own', silent: 'nobody asks why a figure is bad', silentDo: 'meet every month and look for causes without blaming anyone',
    held: 'rooms are cleaned in 18 minutes instead of 30', broke: 'fewer guests return', cause: 'the quick cleaning starts early and makes the noise of which guests complain',
    lines: [['Reception', 'guests who ask to come again'], ['Housekeeping', 'mornings without noise before nine'], ['Maintenance', 'doors and pipes that make no sound at the monthly check']],
    next: 'to win families with children', drop: 'rooms let to single guests', dropWhy: 'it pulls the houses back to the guests of the past', fresh: 'families who return within two years, and staff trained in caring for children',
  },
  {
    name: 'Indira Hospital', opening: 'Indira Hospital, a public body, wants to give safe care to everyone. A consultant sold it a scorecard made for factories, with profit at the top. Nothing on it asks whether patients recover. Nurses were told of it by e-mail in one sentence. Its figures are sent to the ministry and never discussed. The hospital has met one target: beds are used on 96 of 100 days. Yet more patients come back with infections. Doctors say that there is no time to clean between two patients.',
    origin: 'the card was made for factories and has profit at the top', originDo: 'put the mission at the top, safe care for everyone, and treat money as a means', lop: 'nothing on it asks whether patients recover', lopDo: 'add patients who recover and infections in the hospital', hidden: 'nurses were told of it in one sentence', hiddenDo: 'let nurses and doctors help to choose the lines', silent: 'its figures are sent away and never discussed', silentDo: 'discuss them in each ward every week',
    held: 'beds are used on 96 of 100 days', broke: 'more patients come back with infections', cause: 'full beds leave no time for cleaning, so one line harms another aim',
    lines: [['Wards', 'infections per 1,000 patients'], ['Cleaning service', 'beds cleaned by the full rule before a new patient'], ['Staff department', 'nurses who have passed the course on hygiene']],
    next: 'to treat more patients at home', drop: 'days on which beds are used', dropWhy: 'it rewards keeping people in the hospital', fresh: 'patients treated at home without a return to the hospital, and nurses who can work alone on visits',
  },
  {
    name: 'Jhelum Motors', opening: 'Jhelum Motors repairs cars and wants to be the workshop that people trust. Its scorecard comes from a chain of tyre shops. Its nine lines count jobs, hours and sales of parts; customers do not appear. The mechanics believe that the card is a secret list for dismissals. The owner reads it alone. One line has turned green: a repair now takes two hours instead of three. Yet customers do not come more often. Many say that they do not understand the bill.',
    origin: 'the card comes from a chain of tyre shops', originDo: 'begin with the aim of this firm, trust, and ask what creates it', lop: 'jobs, hours and parts are counted, but customers do not appear', lopDo: 'add customers who return and repairs that hold, and drop some of the nine lines', hidden: 'the mechanics take it for a secret list for dismissals', hiddenDo: 'hang it on the wall and say openly what it is for', silent: 'the owner reads it alone', silentDo: 'go through it with the team every Friday',
    held: 'a repair takes two hours instead of three', broke: 'customers do not come more often', cause: 'customers do not understand the bill, so they do not trust the workshop',
    lines: [['Workshop', 'repairs that hold without a second visit'], ['Front desk', 'bills explained before the work begins'], ['Parts store', 'jobs that did not have to wait for a part']],
    next: 'to look after electric cars', drop: 'litres of engine oil sold', dropWhy: 'electric cars do not need engine oil', fresh: 'mechanics with a permit for electric cars, and electric cars among the regular customers',
  },
  {
    name: 'Kabini Farms', opening: 'Kabini Farms sells vegetables by subscription and wants to be the most honest name in food. A board member copied its scorecard from the report of a supermarket. It holds eleven lines on sales and cost, and none on taste or on growers. The packers do not know it. If a figure is bad, a new target is written over the old one. The firm is proud of one result: boxes are packed in four minutes instead of seven. Yet more families cancel. They find bruised tomatoes.',
    origin: 'the card was copied from the report of a supermarket', originDo: 'ask what makes a name in food honest, and choose lines that show it', lop: 'eleven lines are about sales and cost, none about taste or growers', lopDo: 'cut the eleven lines to three and add families who stay and growers who are content', hidden: 'the packers do not know the card', hiddenDo: 'show the packers what their work means for the families', silent: 'a new target is written over the old one', silentDo: 'keep the target and look for the cause',
    held: 'boxes are packed in four minutes instead of seven', broke: 'more families cancel', cause: 'hasty packing bruises the tomatoes',
    lines: [['Packing', 'boxes that arrive without bruises'], ['Purchase', 'vegetables picked on the day of dispatch'], ['Customer service', 'families who stay after a complaint']],
    next: 'to cook meals for old people', drop: 'boxes packed per hour', dropWhy: 'it rewards haste and has nothing to do with meals', fresh: 'meals that arrive warm, and cooks trained in diets for old people',
  },
  {
    name: 'Lohit Software', opening: 'Lohit Software makes programs for schools and wants teachers to love them. Its scorecard was left by a former owner, who sold games. It counts downloads and money, but neither teachers nor programmers are asked. The programmers learnt of the card when a bonus was cut. The figures go to the bank and to nobody else. One aim has been reached: a new version comes out each month instead of twice a year. Yet more schools give notice. Teachers say that they must learn everything anew each month.',
    origin: 'the card was left by a former owner, who sold games', originDo: 'derive the lines from the aim that teachers love the programs', lop: 'downloads and money are counted, but neither teachers nor programmers are asked', lopDo: 'add teachers who recommend the program and programmers who stay', hidden: 'the programmers learnt of the card when a bonus was cut', hiddenDo: 'agree on the lines with them before pay depends on them', silent: 'the figures go to the bank and to nobody else', silentDo: 'talk about them with teachers and programmers each quarter',
    held: 'a new version comes out each month instead of twice a year', broke: 'more schools give notice', cause: 'teachers want steady programs and not constant change',
    lines: [['Programming', 'faults reported by teachers per version'], ['Help desk', 'questions of teachers solved on the same day'], ['Sales department', 'schools that renew their contract']],
    next: 'to serve hospitals as well', drop: 'games downloaded per month', dropWhy: 'games have no place in the new field', fresh: 'hospitals that renew after a year, and programmers trained in the protection of patients’ data',
  },
];

const faults = (c: Case): Part => ({
  ask: `(a) Find four faults in the way ${c.name} uses its scorecard, and suggest a remedy for each. (4 marks)`,
  title: '(a) Four faults and their remedies',
  points: [
    `**It does not come from the strategy.** A scorecard should translate the aims of the organisation itself. Here ${c.origin}. Remedy: ${c.originDo}.`,
    `**It is not balanced.** All four perspectives need a few lines that matter. Here ${c.lop}. Remedy: ${c.lopDo}.`,
    `**People do not know it.** The card is meant to show everyone how their work serves the aims. Here ${c.hidden}. Remedy: ${c.hiddenDo}.`,
    `**Nobody learns from it.** The figures should start a talk about causes. Here ${c.silent}. Remedy: ${c.silentDo}.`,
  ],
  guide: ['Card not derived from the organisation’s strategy, with a remedy', 'Card not balanced, with a remedy', 'Card not known to the staff, with a remedy', 'No talk about results, with a remedy'],
});

const chain = (c: Case): Part => ({
  ask: '(b) One line has improved, but the people served are no happier. What does this show about the assumed cause and effect, what may be the reason, and what should be done? (3 marks)',
  title: '(b) A link that did not hold',
  points: [
    `**What held and what did not.** The work inside has changed: ${c.held}. The effect that was hoped for has not come: ${c.broke}. The link between process and customer does not hold.`,
    `**The likely reason.** The case points to it: ${c.cause}. The line measured something that matters less to those who are served, or that even harms them.`,
    '**What to do.** The link was an assumption, and the card has shown that it was wrong. The organisation should not give up the card. It should ask those it serves, replace the line, and watch whether the new link holds.',
  ],
  guide: ['Improved line and missing effect, with the link named', 'Reason taken from the case', 'Card kept, assumption corrected, new line tested'],
});

const down = (c: Case): Part => ({
  ask: '(b) Explain how a scorecard is passed down, and name one suitable measure for each of three departments of this organisation. (3 marks)',
  title: '(b) Measures for three departments',
  points: c.lines.map(([dept, l], i) => `**${dept}: ${l}.** ${[
    'A measure should be one that the department can influence by its own work. This is the case here, and those who do the work can see the effect at once.',
    'Each measure has to support an aim that stands above it. This one prepares the ground for better work and so for the aims of the whole organisation.',
    'The departments should help to choose their measures and targets. Then they accept them, and the measures of all departments together add up to the strategy.',
  ][i]}`),
  guide: c.lines.map(([dept], i) => `${dept}: suitable measure, with the point that ${['the department can influence it', 'it supports an aim above it', 'the department takes part in choosing it'][i]}`),
});

const change = (c: Case): Part => ({
  ask: `(b) ${c.name} now decides ${c.next}. Explain what this means for the scorecard. Name one line that must go and suggest new ones. (3 marks)`,
  title: '(b) New strategy, new card',
  points: [
    '**The card follows the strategy.** If the strategy changes and the card does not, people go on doing what is measured. The old lines then pull them back to the old way.',
    `**A line that must go** is “${c.drop}”. The reason is that ${c.dropWhy}. Lines that still fit may stay, so that results can be compared over time.`,
    `**New lines** follow from the new aim, ${c.next}. Suitable are, for example: ${c.fresh}. They should be placed on the map, so that everyone can see what they lead to.`,
  ],
  guide: ['Card must follow the strategy, with the reason', 'Old line that goes, with the reason', 'New lines that fit the new aim'],
});

export const useUnit = sceneUnit<Case>('S04', 2, {
  title: 'A scorecard that does not work',
  asks: 'Four faults in the use of a card and their remedies, then three points on a link that failed, on passing the card down or on a change of strategy',
  scenes: CASES,
  opening: (c) => c.opening,
  first: faults,
  seconds: [chain, down, change],
  own: (c) => [c.origin, c.lop, c.hidden, c.silent],
  watch: [
    'Give the rule, the fault in the case and the remedy. A fault without a remedy earns only a part of the mark.',
    'A line that turns green is not yet a success. Ask what it has brought to the people served.',
    'Your own lines are welcome if the department can influence them.',
  ],
});
