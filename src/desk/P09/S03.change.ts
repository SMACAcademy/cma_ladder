/** S03.d1: a change that has stalled: Lewin’s stages and the part of the staff; then what one person lacks, how the leader acts, or which elements do not fit. */
import { sceneUnit, type Part } from './S01.kit';

interface Case {
  name: string;
  opening: string;
  /** What was done or left out at each stage, and what to do. */
  un: string;
  unDo: string;
  move: string;
  moveDo: string;
  re: string;
  reDo: string;
  part: string;
  /** One person in the case, what is there and what is missing first (ADKAR), and the help that fits. */
  who: string;
  has: string;
  gap: 'awareness' | 'desire' | 'knowledge' | 'ability';
  gapWhy: string;
  help: string;
  /** The leader. */
  aware: string;
  regulate: string;
  empathy: string;
  /** Elements that do not fit the new strategy. */
  skills: string;
  systems: string;
  style: string;
}

const CASES: Case[] = [
  {
    name: 'Tapti Textiles', opening: 'Tapti Textiles brings in computers for its store. The head tells nobody why. Clerks get one hour of training on a Sunday. The old lists stay in use beside the computer, and the bonus still depends on neat lists. When store keeper Gawli says “I see why we need this, but I do not want it”, the head shouts. Six weeks later the computers are switched off.',
    un: 'the head told nobody why the old lists had to go', unDo: 'show the clerks how much cloth was lost through wrong lists', move: 'one hour on a Sunday was all the training that was given', moveDo: 'train for two weeks at the clerks’ own desks, with a helper at hand', re: 'the old lists stayed in use and the bonus still rewarded them', reDo: 'take the lists away and tie the bonus to correct stock in the computer', part: 'let two clerks help to choose the program and test it first',
    who: 'Store keeper Gawli', has: 'sees why the change is needed', gap: 'desire', gapWhy: 'does not want to take part', help: 'ask what the worry is, show what the change offers to a store keeper, and offer a part in the project',
    aware: 'does not notice that shouting silences the others', regulate: 'shouts at the first objection instead of thinking first', empathy: 'does not ask what an old hand fears to lose',
    skills: 'the clerks cannot yet use the computer', systems: 'the bonus rewards neat lists', style: 'the head commands and shouts, while the change needs open questions',
  },
  {
    name: 'Kaveri Hospital', opening: 'Kaveri Hospital wants its nurses to enter all data on tablets. A letter says only “from Monday”. Unreadable paper charts have caused mistakes for years, so the nurses like the idea. But nobody has shown them the program. After a month the paper charts come back, and no one objects. Nurse Agnes says: “We were all for it. We just did not know how.” The director calls the nurses lazy in front of the patients.',
    un: 'a letter gave a date but left the reason unsaid, although the nurses knew one', unDo: 'say openly how many mistakes arose from unreadable charts and why they must end now', move: 'the nurses were given tablets, but nobody showed them the program', moveDo: 'put a coach on each ward for the first three weeks', re: 'paper charts came back and nobody objected', reDo: 'stop printing charts and go through the data together each week', part: 'let nurses from each ward say what the screen must show',
    who: 'Nurse Agnes', has: 'sees the reason and wants to take part', gap: 'knowledge', gapWhy: 'has never been shown how the program works', help: 'give training on the ward with real cases, and then time to practise',
    aware: 'does not see that such words hurt people who were willing', regulate: 'lets anger out in front of the patients', empathy: 'does not sense that the nurses felt left alone',
    skills: 'the nurses have not been taught to use the program', systems: 'paper charts are still accepted', style: 'the director orders and blames, while the change needs a helping hand',
  },
  {
    name: 'Indus Buses', opening: 'Indus Buses wants its drivers to sell tickets with a small machine. All drivers were told of the losses with paper tickets, and they agreed. They had a two-day course and passed a test. But at the bus stop it takes them four times as long as before. Driver Bano says: “I know each button, but with forty people waiting I get it all wrong.” The manager threatens to deduct lost time from the wages. Paper tickets are still allowed, and more and more drivers go back to them.',
    un: 'this stage went well, as all were told of the losses and agreed', unDo: 'remind everyone of the reason from time to time', move: 'there was a course, but no help on the road, where the work is hard', moveDo: 'send a helper along on busy routes for some weeks', re: 'paper tickets are still allowed, so people slide back', reDo: 'withdraw paper tickets route by route, once drivers are sure of the machine', part: 'ask drivers which buttons they need first, and change the screen',
    who: 'Driver Bano', has: 'knows why, wants to, and has learnt how', gap: 'ability', gapWhy: 'cannot yet do under pressure what was learnt in the course', help: 'practise on quiet routes first, with a helper on board',
    aware: 'does not notice that threats make nervous drivers still slower', regulate: 'threatens at once instead of looking for the cause', empathy: 'does not imagine what it is like to have forty people waiting',
    skills: 'the drivers lack practice under pressure', systems: 'paper tickets are still allowed', style: 'the manager threatens, while learners need patience',
  },
  {
    name: 'Betwa Bank', opening: 'Betwa Bank wants its cashiers to advise customers. The chair speaks of it in a newspaper; the staff read it there. No reason is given to them. Cashiers go to a course, but bonuses are still paid for the number of customers served per hour. Cashier Thomas asks: “What was wrong with the way we worked?” The chair replies: “You are paid to work, not to ask.” After three months all is as before.',
    un: 'the staff read of it in a newspaper and were given no reason', unDo: 'tell the staff first, and show that customers pay out cash at machines and come to the bank for advice', move: 'there was a course, but nobody tried advice at the counter with support', moveDo: 'start in two branches, with an adviser beside each cashier', re: 'bonuses still reward quick service', reDo: 'pay the bonus for good advice and make it part of the yearly talk', part: 'ask cashiers which questions customers bring to them',
    who: 'Cashier Thomas', has: 'is ready to ask and to listen', gap: 'awareness', gapWhy: 'has never been told why the old way cannot stay', help: 'explain with figures why customers no longer need the bank for cash alone',
    aware: 'does not notice how the answer sounds to people who mean well', regulate: 'answers sharply instead of taking the question as a chance', empathy: 'does not see that people want to understand what happens to their work',
    skills: 'the cashiers have had a course but no practice in advice', systems: 'the bonus rewards speed', style: 'the chair cuts off questions, while advice lives on questions',
  },
  {
    name: 'Chambal Cement', opening: 'Chambal Cement wants work teams that plan their own shifts. The works manager explains the reason well, but then puts the teams together alone and overnight. Foreman Rao says: “I understand it. But I shall lose my say, so count me out.” In the teams, nobody has learnt to plan. The manager walks away when someone complains. The old shift plan still hangs on the wall, and after a while it is followed again.',
    un: 'this stage went well, as the reason was explained', unDo: 'also speak openly of what foremen will lose', move: 'teams were made overnight, and nobody had learnt to plan', moveDo: 'teach planning and begin with one team that wants to try', re: 'the old plan still hung on the wall and came back', reDo: 'remove the old plan and judge teams by how their own plans work', part: 'let workers and foremen form the teams together',
    who: 'Foreman Rao', has: 'understands the reason', gap: 'desire', gapWhy: 'fears a loss of standing and refuses to join', help: 'offer a new role with weight, such as coach of three teams',
    aware: 'does not notice that walking away is taken as contempt', regulate: 'gives in to the wish to flee from complaints', empathy: 'does not ask what a foreman loses',
    skills: 'the workers have not learnt to plan', systems: 'the old shift plan is still in force', style: 'the manager decides alone, while the teams are meant to decide',
  },
  {
    name: 'Nilgiri Post', opening: 'Nilgiri Post wants its carriers to deliver parcels by electric cart. The carriers have wished for this for years, and they know that parcels bring the money. One morning the carts stand in the yard, with a manual of 90 pages. Carrier Devi says: “I would love to drive it. Can someone show me?” The head laughs at the question. Two carts are scratched, and the head locks all of them away. Pay still depends on the number of letters.',
    un: 'this stage went well, as the carriers knew the reason and wished for the carts', unDo: 'use this good will at once and thank people for it', move: 'the carts came with a manual of 90 pages and without a teacher', moveDo: 'let each carrier drive for three days with someone who can do it', re: 'the carts were locked away and pay still depends on letters', reDo: 'pay for parcels too, and make the cart a fixed part of each round', part: 'let carriers plan the routes and the places for charging',
    who: 'Carrier Devi', has: 'knows why and is eager to begin', gap: 'knowledge', gapWhy: 'has never been shown how to drive the cart', help: 'give short lessons in the yard, and then rides with a companion',
    aware: 'does not notice that laughter makes people hide their questions', regulate: 'locks the carts away in the first anger', empathy: 'does not feel how much courage such a question takes',
    skills: 'the carriers cannot yet drive the carts', systems: 'pay depends on the number of letters', style: 'the head mocks questions, while learning needs them',
  },
];

const NEXT = { awareness: 'Desire, knowledge and the rest can come only afterwards', desire: 'More training would not help, as the will comes before the skill', knowledge: 'To speak once more of the reasons would not help, as the will is there', ability: 'A further course would not help much, as the knowledge is there' } as const;

const lewin = (c: Case): Part => ({
  ask: `(a) Judge the change at ${c.name} by the three stages of Kurt Lewin’s model, and say what should be done at each stage. Add how the staff could take part. (4 marks)`,
  title: '(a) The change in Lewin’s three stages',
  points: [
    `**Unfreeze.** People must see why the old state cannot stay. Here ${c.un}. What to do: ${c.unDo}.`,
    `**Change.** People learn and try out the new way, and they need support. Here ${c.move}. Better: ${c.moveDo}.`,
    `**Refreeze.** Rules and rewards make the new way firm, or else people slide back. Here ${c.re}. Better: ${c.reDo}.`,
    `**Taking part.** People support what they have helped to shape, from the start to the end. The firm could, for example, ${c.part}.`,
  ],
  guide: ['Unfreeze: meaning, the case, and what to do', 'Change: meaning, the case, and what to do', 'Refreeze: meaning, the case, and what to do', 'Involvement of the staff, with an example'],
});

const adkar = (c: Case): Part => ({
  ask: `(b) What does ${c.who} still lack in terms of the ADKAR model? Explain the model, find the first gap and suggest a remedy. (3 marks)`,
  title: '(b) The first gap in the ADKAR model',
  points: [
    '**The model.** It says what each person needs in a change, in this order: awareness of the reason, desire to take part, knowledge of how, ability to do it, and reinforcement so that it lasts.',
    `**The first gap is ${c.gap}.** ${c.who} ${c.has}, but ${c.gapWhy}.`,
    `**The remedy must fit the gap.** ${NEXT[c.gap]}. The firm should ${c.help}.`,
  ],
  guide: ['Five parts of ADKAR in their order', `First gap: ${c.gap}, with the facts from the case`, 'Remedy that fits this gap'],
});

const leader = (c: Case): Part => ({
  ask: '(b) Which three parts of emotional intelligence does the person at the top fail to show? Explain each with the case. (3 marks)',
  title: '(b) Emotional intelligence at the top',
  points: [
    `**Self-awareness** is to know one’s own moods and their effect on others. The person at the top ${c.aware}.`,
    `**Self-regulation** is to master impulses and to think before acting. The person at the top ${c.regulate}.`,
    `**Empathy** is to understand what others feel and to take it into account. The person at the top ${c.empathy}.`,
  ],
  guide: ['Self-awareness explained, with the case', 'Self-regulation explained, with the case', 'Empathy explained, with the case'],
});

const seven = (c: Case): Part => ({
  ask: '(b) The 7-S framework asks whether the elements of a firm fit together. Name three elements that do not fit the new strategy here, and give the reason. (3 marks)',
  title: '(b) Three elements that do not fit',
  points: [
    `**Skills** are what the people of a firm can do. They do not fit the new strategy here, because ${c.skills}.`,
    `**Systems** are the rules and procedures of daily work, pay included. They do not fit here, because ${c.systems}.`,
    `**Style** is the way in which leaders lead. It does not fit here, because ${c.style}.`,
  ],
  guide: ['Skills, with the reason from the case', 'Systems, with the reason from the case', 'Style, with the reason from the case'],
});

export const changeUnit = sceneUnit<Case>('S03', 1, {
  title: 'A change that has stalled',
  asks: 'Lewin’s stages and the part of the staff in a case, then three points on ADKAR, on emotional intelligence or on the 7-S framework',
  scenes: CASES,
  opening: (c) => c.opening,
  first: lewin,
  seconds: [adkar, leader, seven],
  own: (c) => [c.un, c.move, c.re, c.part],
  watch: [
    'Say for each stage what it **means**, what happened in the case and what should be done. All three belong to the mark.',
    'One stage may have gone well. Say so: a fair judgement is worth more than blame at every stage.',
    'With ADKAR, look for the **first** gap. What comes later in the list cannot work before it is closed.',
  ],
});
