/** S11.d2: a plan to raise the productivity of staff: hiring, training, teams, pay; then roles of HR, line managers, or harder and softer issues. */
import { sceneUnit, type Part } from './S01.kit';

interface House {
  name: string;
  opening: string;
  hire: string;
  train: string;
  team: string;
  pay: string;
  /** Examples for the roles of the HR department. */
  rule: string;
  advice: string;
  /** Line managers: why they, what holds them back, what helps. */
  near: string;
  burden: string;
  help: string;
  /** A harder and a softer issue, and how they hang together. */
  hard: string;
  soft: string;
  both: string;
}

const HOUSES: House[] = [
  {
    name: 'Godavari Lifts', opening: 'Godavari Lifts repairs lifts day and night. Fitters are hired for low wages, nobody explains new controls to them, a dispatcher sends each one wherever a call comes in, and each is paid by the number of visits. Many lifts fail again within a week.',
    hire: 'look for careful people who like to find causes, as a lift that fails again is worse than a slow visit', train: 'teach the new electronic controls before they are installed anywhere', team: 'give eight fitters a district of their own and let them plan calls and nights themselves', pay: 'pay a bonus to the district team for lifts that run for three months without a fault',
    rule: 'it lays down how many nights in a row nobody may exceed', advice: 'it tells the head of repairs which kind of bonus supports teamwork', near: 'the heads of districts know who works carefully and who needs help', burden: 'they are judged by the calls of the day and find no hour for a talk', help: 'fewer reports, some training in leading people, and a part of their own bonus for the progress of their fitters',
    hard: 'a new bonus system and a plan for training', soft: 'the habit of hiding a poor repair from colleagues', both: 'a new bonus will not make anyone admit a poor repair as long as the head shouts at those who do',
  },
  {
    name: 'Rewa Stitching', opening: 'Rewa Stitching sews school uniforms. Anyone who comes to the gate is hired, each person sews one seam all day, a foreman fetches new cloth when it runs out, and the fastest worker gets a prize each month. Every twelfth uniform has to be sewn again.',
    hire: 'let applicants sew a sample and work an hour in a group, as neat work and good temper both count', train: 'teach everyone all the seams of a uniform, so that they can stand in for one another', team: 'let ten people make whole uniforms, order their cloth and share out the work', pay: 'replace the prize for one person by a bonus for each team for uniforms without a fault',
    rule: 'it lays down that no one is hired without a trial and a contract', advice: 'it shows the head of the works how other mills moved from single seams to teams', near: 'the hall heads see daily whose hands are quick and whose eyes are tired', burden: 'the delivery date presses, and most have never been taught to lead', help: 'a helper for the paperwork and a course on leading people',
    hard: 'a trial for applicants and a team bonus', soft: 'the rivalry that the prize has bred', both: 'a team bonus works only once people trust that the others pull their weight',
  },
  {
    name: 'Palash Hotels', opening: 'Palash Hotels runs twelve houses. The staff are hired through an agency and change every four months. Nobody trains them, a manager decides on every free glass of water, and cooks alone get a bonus for low cost of food. Guests complain about cold faces and small portions.',
    hire: 'choose warm people itself instead of leaving the choice to an agency', train: 'train them for two weeks in dealing with guests and in the work of two departments', team: 'let the staff of each floor share out rooms and make good a guest’s trouble without asking', pay: 'pay all staff of a house a bonus for guests who return, not the cooks alone for cheap food',
    rule: 'it lays down that every house keeps to the same limits of working hours', advice: 'it tells the managers why staff leave and what other hotels do about it', near: 'the house managers meet each member of the staff on every shift', burden: 'with twelve reports a week they have no time, and good people are gone before they can be led', help: 'power to hire for their own house and a target for staff who stay',
    hard: 'a system for hiring and a bonus for returning guests', soft: 'the fear of doing anything without the manager’s leave', both: 'staff who were scolded for a free glass of water yesterday will not use a new freedom today unless managers praise it',
  },
  {
    name: 'Tungabhadra Seeds', opening: 'Tungabhadra Seeds develops new seeds. Its researchers were hired for their marks alone, work each in a closed room, learn of new methods by chance, and receive a premium for every paper they write. In six years only one new seed has reached the farmers.',
    hire: 'look for curious people who like to work with others and with farmers, not for marks alone', train: 'send them each year to courses on new methods and for a week to a farm', team: 'form groups of eight from research, field trials and sales that carry one seed from the idea to the farmer', pay: 'reward the group for seeds that farmers buy instead of single papers',
    rule: 'it lays down who may own the rights to an invention', advice: 'it helps the head of research to find a reward that does not divide the group', near: 'the heads of research judge ideas and people every day', burden: 'they were promoted as scientists, and many dislike talks about conduct', help: 'coaching, and a second path of promotion for those who want to do research and not to lead',
    hard: 'a new premium and a yearly plan of courses', soft: 'the pride in working alone', both: 'closed doors will stay closed if only the premium changes and the heads go on working alone',
  },
  {
    name: 'Ashwa Couriers', opening: 'Ashwa Couriers delivers parcels in hill towns. Riders are hired by a phone call, get a map and no training, take each parcel as the office orders, and are paid by speed. Accidents have doubled, and every tenth parcel is damaged.',
    hire: 'choose riders who know the hills and ride with care, after a trial ride', train: 'train them in riding in rain, first aid and packing', team: 'let the nine riders of a valley share out the tours themselves, as they know the roads best', pay: 'pay a bonus to the valley team for parcels that arrive on time and whole, and nothing for a race',
    rule: 'it lays down that nobody rides more than eight hours a day', advice: 'it shows the head of transport what pay by speed does to safety', near: 'the station heads see the riders leave and return each day', burden: 'they are asked only for parcels per hour', help: 'a target for safe tours and time for a talk with each rider every month',
    hard: 'a trial ride for applicants and new rules for the bonus', soft: 'the boast of being the fastest on the pass', both: 'the boast will outlast a new rule until the best riders themselves speak for care',
  },
  {
    name: 'Suvarna Optics', opening: 'Suvarna Optics grinds lenses for cameras. It hires whoever asks for the lowest wage. New staff watch a colleague for a day, three overseers check every step, and the yearly bonus is the same for all. One lens in nine is thrown away, and good people leave.',
    hire: 'test applicants for a steady hand and patience instead of the lowest wage', train: 'run a workshop of six weeks and let masters teach what the eye must see', team: 'let groups of seven grind, test and plan together, with the overseers as their coaches', pay: 'pay each group a bonus for sound lenses, so that good work is worth more than mere presence',
    rule: 'it lays down pay bands that apply in all halls', advice: 'it shows the works head why good people leave and what would keep them', near: 'the heads of the halls see each hand and each lens', burden: 'they have always been overseers and have never learnt to coach', help: 'training as coaches and fewer tables to fill in',
    hard: 'a test for applicants and a bonus for sound lenses', soft: 'the feeling of being watched and not trusted', both: 'groups will not plan for themselves as long as three overseers stand behind them',
  },
];

const levers = (h: House): Part => ({
  ask: `(a) Propose for ${h.name} four steps of human resource strategy that raise productivity: one each in hiring, training, organising the work and pay. (4 marks)`,
  title: '(a) Four steps to productive staff',
  points: [
    `**Hiring.** The people who are hired should have the qualities that the strategy needs. ${h.name} should ${h.hire}.`,
    `**Training.** Skilled people work faster and better and can take on harder tasks. The firm should ${h.train}.`,
    `**Self-managing teams.** Small groups that plan their own work are flexible and need fewer superiors. The firm should ${h.team}.`,
    `**Pay for performance.** Pay must reward the performance that is truly wanted, best that of the team. The firm should ${h.pay}.`,
  ],
  guide: ['Hiring: a rule for choosing people that fits the case', 'Training: what is to be learnt and what for', 'Organisation: a team that plans its own work', 'Pay: a result that serves the strategy, not mere quantity'],
});

const roles = (h: House): Part => ({
  ask: `(b) Name three roles that a human resource department could play at ${h.name}, with an example of each, and point out a conflict between two of them. (3 marks)`,
  title: '(b) Roles of the HR department',
  points: [
    '**Service provider.** It carries out tasks for the line managers, who keep the responsibility. For example, it advertises posts and arranges the courses that they ask for.',
    `**Regulator.** It sets rules within which the line managers decide. For example, ${h.rule}.`,
    `**Adviser.** It gives counsel on staff strategy and good practice. For example, ${h.advice}. This can clash with the role of regulator, as few people speak openly to someone who also checks the rules.`,
  ],
  guide: ['First role with an example', 'Second role with an example', 'Third role with an example, and a conflict between two roles'],
});

const line = (h: House): Part => ({
  ask: `(b) Should line managers rather than specialists look after the staff of ${h.name}? Give one reason for it, one difficulty and one remedy. (3 marks)`,
  title: '(b) Line managers and their people',
  points: [
    `**For it.** Line managers feel responsible for their people and can link their development with the strategy. Here ${h.near}.`,
    `**Difficulty.** Line managers are often short of time and of knowledge about leading people, and short-term targets press them. Here ${h.burden}.`,
    `**Remedy.** They need support from specialists and a reason of their own to care for their staff. Here ${h.help} would help.`,
  ],
  guide: ['A reason for line managers, such as nearness and ownership', 'A difficulty, such as time, knowledge or short-term pressure', 'A remedy that fits the difficulty'],
});

const sides = (h: House): Part => ({
  ask: `(b) Distinguish the harder from the softer issues of managing people, with an example of each from ${h.name}, and explain why both must be tackled. (3 marks)`,
  title: '(b) Harder and softer issues',
  points: [
    `**Harder issues** are formal systems and plans: audits of skills, appraisals, rewards, recruiting and training. An example here is ${h.hard}.`,
    `**Softer issues** concern the behaviour of people, alone and in groups, and so the culture of the firm. An example here is ${h.soft}.`,
    `**Both are needed.** Systems alone rarely change behaviour, and a change of habits takes time and good examples. Here ${h.both}.`,
  ],
  guide: ['Harder issues explained, with an example', 'Softer issues explained, with an example', 'Why systems alone are not enough, with the case'],
});

export const staffUnit = sceneUnit<House>('S11', 2, {
  title: 'Productive staff',
  asks: 'Four steps in hiring, training, teams and pay for a firm in trouble, then three points on the HR department, on line managers or on harder and softer issues',
  scenes: HOUSES,
  opening: (h) => h.opening,
  first: levers,
  seconds: [roles, line, sides],
  own: (h) => [h.hire, h.train, h.team, h.pay],
  watch: [
    'Each step must answer a fault that the case describes. A list of terms without the case earns little.',
    'Say **which** performance is to be paid for. “Pay by results” alone can make matters worse.',
    'A team that manages itself needs training first. Do not present it as a way to save wages quickly.',
  ],
});
