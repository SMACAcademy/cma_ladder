/** S10.d2: four biases found in a board meeting, then techniques for better decisions, groupthink, or critical success factors. */
import { sceneUnit, type Part } from './S01.kit';

interface Meeting {
  name: string;
  opening: string;
  prior: string;
  commit: string;
  analogy: string;
  sample: string;
  /** The plan under discussion, as "to …". */
  plan: string;
  counter: string;
  /** A class of similar projects. */
  past: string;
  /** A sign of groupthink that could show here. */
  warning: string;
  /** Three critical success factors, by source. */
  trade: string;
  place: string;
  now: string;
}

const MEETINGS: Meeting[] = [
  {
    name: 'Himgiri Hotels', opening: 'The board of Himgiri Hotels talks about a new hotel by a lake. The chair has always held that guests choose a hotel by its lobby. Surveys show that they care about the bed, but the chair wants the largest lobby in the state. The finance head says: “We have put ₹ 40 crore into the site. So we must go on, even if it does not pay.” Another member adds: “A hotel is like a theatre: whoever has the best stage wins.” A fourth reports that a cousin loved a stay by a lake, so everybody will.',
    prior: 'the chair keeps the belief in the lobby although surveys speak against it', commit: '₹ 40 crore that are already spent are named as the reason to go on', analogy: 'a hotel is treated like a theatre, and nobody asks where the two differ', sample: 'the holiday of a single cousin is taken for the wish of all guests',
    plan: 'to build one large hotel by the lake', counter: 'to run ten small houses in villages around it', past: 'what became of other lake hotels: how late they opened, what they cost and how full they are', warning: 'the surveys lie on the table, but nobody mentions them',
    trade: 'every hotel must offer clean and quiet rooms', place: 'as the only house by the lake it must make the most of its boats and views', now: 'after a bad report on its kitchen, it must win back trust this season',
  },
  {
    name: 'Prakash Books', opening: 'The board of Prakash Books debates a chain of reading cafés. The founder is sure that people read more if coffee is free. A two-year trial showed no difference, but the founder waves it aside. The software for the cafés has cost ₹ 6 crore and still fails. “After ₹ 6 crore we cannot stop, let us add two more”, says a member. Another one explains: “A shop is like a garden, one only has to water it.” The sales head has met one student who longs for such a café and now expects a rush of students.',
    prior: 'the founder holds on to free coffee although a two-year trial showed no effect', commit: 'two more crore are to follow the ₹ 6 crore that the failing software has cost', analogy: 'a shop is compared with a garden, and the picture replaces an analysis', sample: 'the wish of one student is taken for the wish of all students',
    plan: 'to open twenty reading cafés', counter: 'to bring books to colleges by van', past: 'how twenty other cafés with books have done after three years', warning: 'the result of the trial is called a mistake without a second look',
    trade: 'every book seller must have the wanted title at hand quickly', place: 'with its shops beside colleges it must know the courses better than others', now: 'until the software works, orders must be kept in order by hand',
  },
  {
    name: 'Varuna Pumps', opening: 'At Varuna Pumps the directors discuss a plant abroad. The oldest director has believed for years that a low price wins every buyer. Reports show that buyers abroad pay more for a longer life, yet the director wants the cheapest pump. An earlier plant abroad has lost money for six years. “If we close it, all that money was wasted. Let us put in more”, says the plant head. “Trade is war, and in war one attacks”, adds the sales head. Someone has met one farmer abroad who praised the pump, and speaks of “huge demand”.',
    prior: 'the oldest director keeps the belief in the low price against all reports', commit: 'more money is to go into a plant that has lost money for six years, because so much has been spent', analogy: 'trade is treated as war, although buyers are won and not beaten', sample: 'the praise of one farmer is called huge demand',
    plan: 'to build a plant abroad', counter: 'to sell abroad through partners and build at home', past: 'what became of thirty other pump makers that built plants abroad', warning: 'the reports on buyers abroad are left out of the minutes',
    trade: 'every pump maker must have spare parts close to the buyer', place: 'as a small maker it must excel in pumps for special uses', now: 'after the fire in its foundry, it must secure castings for this year',
  },
  {
    name: 'Chinar Foods', opening: 'Chinar Foods wants to buy a jam factory. The head of marketing is convinced that buyers trust only glass jars. Its own figures show the same sales in tins, but the head calls them “a coincidence”. Chinar has spent ₹ 3 crore on advisers for the purchase. “Now we have to buy, or the ₹ 3 crore are lost”, says a director. “Buying a firm is like marrying: after the wedding all will be well”, says another. A third has read about one purchase that made a firm rich and is sure that purchases pay.',
    prior: 'the head of marketing calls figures a coincidence because they do not fit the belief in glass', commit: '₹ 3 crore for advisers, which are gone, are to force the purchase', analogy: 'a purchase is compared with a wedding, and this takes the place of a check', sample: 'one successful purchase from a story is taken for the rule',
    plan: 'to buy the jam factory', counter: 'to build up a jam line of its own', past: 'how purchases of this size in the food trade have turned out', warning: 'an adviser’s doubts about the factory are not passed on to all members',
    trade: 'every maker of food must keep its goods safe and fresh', place: 'with its orchards nearby it must bring fruit into the pot within a day', now: 'until the lost head of quality is replaced, checks need special care',
  },
  {
    name: 'Udaan Schools', opening: 'The trust that runs Udaan Schools plans lessons by television. The chair has long believed that children learn only in silence. Tests in its own classes show better results with group work, but the chair does not accept them. A studio has cost ₹ 5 crore and stands empty, since no channel wants the lessons. “With so much spent we should build a second one”, says a member. “A school is like a railway: the same timetable for all”, says another. A visitor saw one child learn chess from a screen, and the trust now expects this of every child.',
    prior: 'the chair rejects the results of its own classes because they contradict an old belief', commit: 'an empty studio for ₹ 5 crore is to be followed by a second one', analogy: 'a school is compared with a railway, although children are no trains', sample: 'one child who learnt chess from a screen is taken for all children',
    plan: 'to teach by television', counter: 'to train more teachers for group work', past: 'what other trusts have reached with lessons on screen after five years', warning: 'teachers who raise doubts are no longer invited',
    trade: 'every school must have teachers whom parents trust', place: 'as a school for children of farm workers it must fit its year to the harvest', now: 'after the sudden death of its head, it must find a successor this term',
  },
];

const biases = (m: Meeting): Part => ({
  ask: '(a) Name four biases that show in this meeting, and explain each with the words of the case. (4 marks)',
  title: '(a) Four biases',
  points: [
    `**Prior hypothesis bias.** People with a strong old belief decide by it even if the evidence says something else. Here ${m.prior}.`,
    `**Escalating commitment.** More is put into a failing project because so much has been spent on it. Here ${m.commit}.`,
    `**Reasoning by analogy.** A simple comparison is used to settle a complex matter, although it may not hold. Here ${m.analogy}.`,
    `**Representativeness.** A general rule is drawn from a small sample or a single vivid case. Here ${m.sample}.`,
  ],
  guide: ['Prior hypothesis bias, explained and found in the case', 'Escalating commitment, explained and found in the case', 'Reasoning by analogy, explained and found in the case', 'Representativeness, explained and found in the case'],
});

const techniques = (m: Meeting): Part => ({
  ask: `(b) The main plan of ${m.name} is ${m.plan}. Explain three techniques by which it could be tested before the decision. (3 marks)`,
  title: '(b) Three techniques',
  points: [
    '**Devil’s advocacy.** One member gets the task of finding all reasons that speak against the plan. The others must answer them, and so the risks come to light.',
    `**Dialectic inquiry.** A second team works out a counter-plan, for example ${m.counter}. In a debate the assumptions of both become clear, and a better third plan may grow out of them.`,
    `**Outside view.** The board looks at a class of similar projects in the past. Here it could find out ${m.past}. This corrects too much hope.`,
  ],
  guide: ['Devil’s advocacy: one plan and an official critic', 'Dialectic inquiry: plan and counter-plan in a debate, with an example', 'Outside view: results of similar past projects, with an example'],
});

const group = (m: Meeting): Part => ({
  ask: `(b) An observer fears groupthink at ${m.name}. Explain what it is, how it shows, and what can be done against it. (3 marks)`,
  title: '(b) Groupthink',
  points: [
    '**What it is.** A close group gathers round a person or a policy and takes its course without questioning the assumptions behind it. Feeling takes the place of a sober judgement.',
    `**How it shows.** Information that does not fit is ignored or filtered out, and reasons for the decision are found afterwards. It would be a sign if ${m.warning}.`,
    '**What helps.** One member is asked to argue against the plan, doubts are collected in writing before the talk, and people from outside the group are heard. The chair speaks last.',
  ],
  guide: ['Meaning: a close group that does not question its assumptions', 'Signs: warnings are filtered, reasons are found afterwards, with an example', 'Remedies: an official critic, written doubts, or voices from outside'],
});

const factors = (m: Meeting): Part => ({
  ask: `(b) Before it decides, the board of ${m.name} should know its critical success factors. Say what they are, and explain two sources of such factors with examples. (3 marks)`,
  title: '(b) Critical success factors',
  points: [
    '**What they are.** They are the few points that buyers prize and in which a firm must excel to beat its rivals. Plans that do nothing for them can be dropped early.',
    `**Structure of the industry.** Some factors hold for every firm of the trade. Here ${m.trade}.`,
    `**Other sources.** Some follow from the strategy, position or place of the firm: ${m.place}. Others come from the general environment or from a passing situation: ${m.now}.`,
  ],
  guide: ['Meaning: few points that buyers prize and that decide against rivals', 'First source: structure of the industry, with an example', 'Another source: own strategy or place, environment, or passing situation, with an example'],
});

export const decisionsUnit = sceneUnit<Meeting>('S10', 2, {
  title: 'Biases in a board meeting',
  asks: 'Four biases found in a meeting, then techniques for better decisions, groupthink, or critical success factors',
  scenes: MEETINGS,
  opening: (m) => m.opening,
  first: biases,
  seconds: [techniques, group, factors],
  own: (m) => [m.prior, m.commit, m.analogy, m.sample],
  watch: [
    'Name the bias, explain it, and point to the words of the case. All three belong to a full mark.',
    'Reasoning by analogy compares **different** things. Representativeness takes **one case** for the whole.',
    'Money that is spent is no reason to go on. Only future costs and income count.',
  ],
});
