/** S03.d3: a large change planned by Kotter's eight steps; then the strategic leader, barriers to communication, Bridges' phases, or the departments that keep up contact outside. */
import { sceneUnit, type Part } from './S01.kit';

interface Plan {
  name: string;
  opening: string;
  /** The eight steps, each as something that the firm could do. */
  urgency: string;
  coalition: string;
  vision: string;
  volunteers: string;
  enable: string;
  wins: string;
  sustain: string;
  anchor: string;
  /** The leader: committed, informed, delegating. */
  commit: string;
  informed: string;
  hand: string;
  /** Three barriers, each with a remedy. */
  hard: string;
  plain: string;
  filter: string;
  open: string;
  silent: string;
  back: string;
  /** Bridges: what ends, what the middle feels like, what begins. */
  ending: string;
  middle: string;
  begin: string;
  /** Contact outside: buyers, investors or lenders, neighbours. */
  buyers: string;
  money: string;
  near: string;
}

const PLANS: Plan[] = [
  {
    name: 'Malwa Bakeries',
    opening: 'Malwa Bakeries bakes in 24 small bakehouses. In future one large bakery is to make the dough, and the bakehouses will only bake it. The bakers have received nine pages full of technical words. The foremen have told the head office that all is well, although many bakers are angry.',
    urgency: 'show the bakers that every third loaf is sold cheaply in the evening', coalition: 'win five respected bakers besides the managers', vision: 'fresh bread at any hour and no more night work', volunteers: 'ask who would like to try the new dough first',
    enable: 'change the old rule that each bakehouse must buy its own flour', wins: 'show after six weeks that one bakehouse throws away half as much', sustain: 'take the next bakehouses in groups of four and not declare victory after the first', anchor: 'train every new baker in the new way and promote those who live it',
    commit: 'the head works in a bakehouse for a week', informed: 'the head talks to bakers at five in the morning and does not rely on reports alone', hand: 'the bakers settle the hours of their shifts, while the place of the large bakery is decided at the top',
    hard: 'the bakers were given nine pages of technical words', plain: 'write one page in the language of the bakers and show it at the oven', filter: 'the foremen report that all is well, although many are angry', open: 'thank those who bring bad news and hold open hours for all', silent: 'nobody has checked what the bakers understood', back: 'ask some bakers to explain the plan and answer their questions',
    ending: 'the pride of making one’s own dough', middle: 'old recipes no longer count, and the new dough does not always rise', begin: 'the bakers create breads for their own street',
    buyers: 'explains to regular buyers why the taste may change a little', money: 'explains to lenders what the large bakery will cost and save', near: 'talks with the neighbours about the vans at night',
  },
  {
    name: 'Vaitarna Steel',
    opening: 'Vaitarna Steel wants to melt scrap with electric power and shut its coal furnace, at which many families have worked for three generations. The plan was explained once, by a loudspeaker in the noisy hall. The shift heads fear for their posts and have not passed on the workers’ worries.',
    urgency: 'show the workers how many orders went to mills with cleaner steel', coalition: 'bring together the works manager, the union and the two best melters', vision: 'steel from the oldest scrap with the cleanest air in the valley', volunteers: 'invite melters to visit an electric mill and to report to the others',
    enable: 'give paid time for training and drop the bonus for coal burnt', wins: 'celebrate the first ten melts without a fault', sustain: 'use the success to change buying and dispatch as well', anchor: 'write the new way into the training of all young workers',
    commit: 'the head sits in the first training course', informed: 'the head hears the union, buyers and the night shift, and not only the shift heads', hand: 'the melters choose the order of the training, while the closing of the furnace is decided at the top',
    hard: 'the plan was read out by a loudspeaker in a noisy hall', plain: 'speak to small groups in a quiet room and leave a short paper', filter: 'the shift heads have kept the workers’ worries to themselves', open: 'promise that no one will suffer for passing on a worry, and keep the promise', silent: 'the plan was announced once, without time for questions', back: 'hold a talk each week and collect questions in a box',
    ending: 'the furnace that fed three generations', middle: 'the old skill is losing its value, and the new one is not yet safe', begin: 'the first team runs the electric furnace alone',
    buyers: 'tells buyers from which month they will receive the cleaner steel', money: 'tells investors why profit will be lower for two years', near: 'talks with the valley about smoke, noise and jobs',
  },
  {
    name: 'Suvarna Insurance',
    opening: 'Suvarna Insurance wants to settle small claims within a day by phone. Clerks now need three weeks and eleven forms. The clerks were sent 60 messages about the plan in one month. The heads of the branches have told the board that nobody has any doubts, although half of the clerks are looking for other jobs.',
    urgency: 'let clerks hear recorded calls of customers who wait for their money', coalition: 'form a team of clerks, programmers and two heads of branches', vision: 'money on the day of the damage', volunteers: 'look in each branch for two clerks who want to start',
    enable: 'allow clerks to settle small claims without a second signature', wins: 'make known the first hundred claims paid within a day', sustain: 'remove one more form every month', anchor: 'judge clerks by satisfied customers and no longer by files closed',
    commit: 'the head answers claims by phone for one day each month', informed: 'the head reads letters from customers and eats with clerks', hand: 'the clerks draft the new questions, while the limit for quick payment is set at the top',
    hard: 'the clerks received 60 messages in one month', plain: 'send one short message a week with what matters', filter: 'the heads of the branches say that nobody has doubts', open: 'let clerks write to the board directly', silent: 'half of the clerks are looking for other jobs, and nobody has asked them why', back: 'talk with each branch about what will become of its jobs',
    ending: 'the safety of rules and signatures', middle: 'nobody is quite sure who may decide what', begin: 'clerks are proud of families that they have helped at once',
    buyers: 'shows customers how to report damage by phone', money: 'explains to investors how fast payment lowers cost', near: 'tells the towns which branches will remain open',
  },
  {
    name: 'Nila Schools',
    opening: 'Nila Schools runs 15 schools. Teachers are to stop reading from the book and to let children work in groups. The plan came as a film of two hours, full of foreign terms. The heads of the schools have not told the trust that many teachers do not know what to do with noisy classes.',
    urgency: 'show how little children remember a month after a lesson', coalition: 'win teachers whom the others respect, and some parents', vision: 'every child explains something to others each day', volunteers: 'ask for two teachers in each school who will open their class to visitors',
    enable: 'cut the number of chapters so that there is time for groups', wins: 'invite parents to a first show of the children’s work', sustain: 'go on from one subject to the next each term', anchor: 'choose new heads of schools who teach in this way themselves',
    commit: 'the head of the trust teaches one lesson a week in the new way', informed: 'the head visits classes without notice and talks with children', hand: 'the teachers choose the topics, while the new way itself is settled by the trust',
    hard: 'the film was long and full of foreign terms', plain: 'show a real lesson of ten minutes in simple words', filter: 'the heads of the schools hide the trouble with noisy classes', open: 'treat a reported problem as help and not as failure', silent: 'teachers watched a film and could not ask anything', back: 'let teachers try a lesson and talk about it afterwards',
    ending: 'the quiet class and the book as a firm guide', middle: 'the classes are loud, and the first marks may fall', begin: 'teachers see quiet children speak up',
    buyers: 'explains to parents what their children do in groups', money: 'tells donors how the training is paid for', near: 'invites local craftsmen to help in the classes',
  },
  {
    name: 'Kaimur Cement',
    opening: 'Kaimur Cement wants its lorry drivers to load by an electronic plan instead of by the order in which they arrive. Drivers of long standing would lose their place at the head of the queue. The plan hangs on a wall in English, which many cannot read. The yard manager has kept silent about their anger.',
    urgency: 'show that lorries stand in the yard for five hours a day', coalition: 'win the yard manager, two old drivers and the planners', vision: 'every driver is home for dinner', volunteers: 'let ten drivers choose the new plan for a month',
    enable: 'put screens at the gate and end the custom of paying for a place', wins: 'publish the hours that the ten drivers have saved', sustain: 'extend the plan to the trains and to the second works', anchor: 'make the plan part of every contract with drivers',
    commit: 'the head waits in the yard in a lorry for a whole morning', informed: 'the head asks drivers, buyers and guards, and not only the yard manager', hand: 'the drivers settle the times of the breaks, while the plan itself is decided at the top',
    hard: 'the plan hangs on a wall in English, which many cannot read', plain: 'explain it in the languages of the drivers and with pictures', filter: 'the yard manager has not reported the anger', open: 'meet the drivers without the yard manager once a month', silent: 'nobody has asked the drivers whether they have understood', back: 'let some drivers show at the screen how they would load',
    ending: 'the place of honour at the head of the queue', middle: 'two orders seem to hold at once, and there is quarrel at the gate', begin: 'drivers plan their day with the family',
    buyers: 'tells buyers the hour at which their cement will arrive', money: 'shows lenders how fewer lorries can carry the same load', near: 'talks with the village about the queue on its road',
  },
  {
    name: 'Rohini Fashions',
    opening: 'Rohini Fashions wants to stop making two large collections a year and to bring out a small one each month. The designers learnt of it from a table with 400 rows. The heads of the ateliers have told the management that the plan is welcome, although the seamstresses fear endless overtime.',
    urgency: 'show the hall full of clothes that nobody bought last year', coalition: 'win the chief designer, the head of buying and two seamstresses', vision: 'nothing is sewn that nobody wants to wear', volunteers: 'ask one atelier to start with a first small collection',
    enable: 'let small teams choose their cloth without three signatures', wins: 'show that the first small collection was sold out in ten days', sustain: 'move one atelier after another and improve the plan each time', anchor: 'pay by clothes sold at the full price and no longer by clothes sewn',
    commit: 'the head stops the most expensive show, which the head has always loved', informed: 'the head stands in the shops on Saturdays and visits the ateliers', hand: 'the teams choose colours and cloth, while the number of collections is decided at the top',
    hard: 'the designers were sent a table with 400 rows', plain: 'show the new year on one page with pictures', filter: 'the heads of the ateliers call the plan welcome and hide the fear of overtime', open: 'ask the seamstresses directly and publish the answers', silent: 'nobody has asked what the ateliers expect', back: 'go through the first month with them hour by hour',
    ending: 'the two great shows of the year', middle: 'the old calendar no longer holds, and the new one is not yet a habit', begin: 'a team sees its idea in the shop after four weeks',
    buyers: 'tells customers that there will be something new each month', money: 'explains to investors why stocks and losses will fall', near: 'talks with the quarter about the lorries that now come each week',
  },
];

const eight = (p: Plan): Part => ({
  ask: `(a) Plan the change at ${p.name} by the eight steps of John Kotter. Deal with two steps in each point. (4 marks)`,
  title: '(a) Eight steps of a large change',
  points: [
    `**Create urgency; build a coalition.** People must feel that waiting is worse than changing. The firm could ${p.urgency}. A strong group must lead: ${p.coalition}.`,
    `**Form a vision; enlist volunteers.** A short picture shows where it all leads: ${p.vision}. Many must want to help. The firm could ${p.volunteers}.`,
    `**Enable action; generate early wins.** What stands in the way is removed. The firm could ${p.enable}. Success that can be seen soon gives courage. It could ${p.wins}.`,
    `**Sustain the pace; make the change last.** After a first win the work goes on. The firm could ${p.sustain}. At last the new way becomes a habit. It could ${p.anchor}.`,
  ],
  guide: ['Urgency and coalition, with the case', 'Vision and volunteers, with the case', 'Obstacles removed and early wins, with the case', 'Pace kept up and change made lasting, with the case'],
});

const leader = (p: Plan): Part => ({
  ask: `(b) Explain three qualities of a strategic leader, with an example of each for the head of ${p.name}. (3 marks)`,
  title: '(b) Qualities of a strategic leader',
  points: [
    `**Commitment.** The leader does first what is asked of others, and so becomes believable. Example: ${p.commit}.`,
    `**Being well informed.** The leader has formal and informal sources and does not wait for reports. Example: ${p.informed}.`,
    `**Delegating wisely.** The leader hands on much, as this saves time and motivates others, but not what is critical for the whole firm. Example: ${p.hand}.`,
  ],
  guide: ['One quality explained, with an example', 'A second quality, with an example', 'A third quality, with an example'],
});

const barriers = (p: Plan): Part => ({
  ask: `(b) Name three barriers to communication that can be seen at ${p.name}, and suggest a remedy for each. (3 marks)`,
  title: '(b) Three barriers and their remedies',
  points: [
    `**The message does not suit those who receive it.** Hard words, a wrong channel or too much at once make people give up. Here ${p.hard}. Remedy: ${p.plain}.`,
    `**News is filtered on its way up.** People fear that bad news will be held against them. Here ${p.filter}. Remedy: ${p.open}.`,
    `**There is no feedback.** Without it, the sender cannot know what has arrived. Here ${p.silent}. Remedy: ${p.back}.`,
  ],
  guide: ['Unsuitable words, channel or amount, with a remedy', 'Filtering upwards, with a remedy', 'No feedback, with a remedy'],
});

const phases = (p: Plan): Part => ({
  ask: `(b) William Bridges looks at what people go through in a change. Explain the three phases of this transition at ${p.name}, and say what helps in each. (3 marks)`,
  title: '(b) Three phases of a transition',
  points: [
    `**Ending.** Each change begins with something that people must let go. Here it is ${p.ending}. It helps to name the loss openly and to honour what was good.`,
    `**Neutral zone.** The old has gone, and the new does not work yet. Here ${p.middle}. Short aims, patience and much talk help people through this time.`,
    `**New beginning.** People find their place and get new energy. Here this could be the time when ${p.begin}. It helps to show success and to thank those who took part.`,
  ],
  guide: ['Ending: letting go, with the case and a help', 'Neutral zone: between old and new, with the case and a help', 'New beginning, with the case and a help'],
});

const spanning = (p: Plan): Part => ({
  ask: `(b) What are boundary-spanning departments? Show for three of them what they could do for ${p.name} during this change. (3 marks)`,
  title: '(b) Departments that keep up contact outside',
  points: [
    `**Customer relations.** Boundary-spanning departments keep up the contact between a firm and its stakeholders. This one looks after buyers. During the change it ${p.buyers}.`,
    `**Investor relations.** This department looks after those who have put money into the firm or may do so. During the change it ${p.money}.`,
    `**Community relations.** This department looks after the people among whom the firm works. During the change it ${p.near}. Public affairs, which deals with the state, would be another example.`,
  ],
  guide: ['Meaning of the term, and one department with its task', 'A second department with its task', 'A third department with its task'],
});

export const leadUnit = sceneUnit<Plan>('S03', 3, {
  title: 'Leading a large change',
  asks: 'Kotter’s eight steps for one firm, then three points on the strategic leader, on barriers to communication, on Bridges’ phases or on contact with the outside',
  scenes: PLANS,
  opening: (p) => p.opening,
  first: eight,
  seconds: [leader, barriers, phases, spanning],
  own: (p) => [p.urgency, p.coalition, p.vision, p.wins, p.anchor],
  watch: [
    'Keep the order of the eight steps. Urgency comes first, and making the change last comes at the end.',
    'Half a mark goes with each step: name it and say what this firm would do.',
    'Do not mix up the models. “Unfreeze” belongs to Lewin and “awareness” to ADKAR.',
  ],
});
