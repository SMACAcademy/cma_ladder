/** S16.d3: cloud computing and its three services for one firm; then the parts of a blockchain, the three forms of data, or the gains from software bots. */
import { sceneUnit, type Part } from './S01.kit';

interface User {
  name: string;
  opening: string;
  /** What each service would be used for. */
  machines: string;
  workshop: string;
  program: string;
  /** Blockchain: who shares what; a wrong entry; a rule that carries itself out. */
  share: string;
  error: string;
  rule: string;
  /** Data with a fixed form, without one, and in between. */
  fixed: string;
  free: string;
  marked: string;
  /** Bot: the task, the rush, what the clerks gain. */
  task: string;
  rush: string;
  gain: string;
}

const USERS: User[] = [
  {
    name: 'Sandhya Films', opening: 'Sandhya Films makes cartoons. For three weeks a year it needs a hundred times its normal computing power, to draw the final pictures. Two programmers want to build an app for children but have no servers. The office staff lose hours by sending tables to and fro. Writers, singers and cinemas quarrel each month over the shares of the income.',
    machines: 'the studio hires hundreds of virtual computers for three weeks and runs its own drawing program on them', workshop: 'the two programmers build the app for children with ready tools and leave the servers to the provider', program: 'the office uses a finished table program in the browser, and all see the same version',
    share: 'writers, singers and cinemas see each sold ticket in one common ledger', error: 'if a cinema has entered 500 tickets instead of 50, a second entry takes them back', rule: 'as soon as the tickets of a day are confirmed, each share is paid out',
    fixed: 'the table of tickets sold by cinema and day', free: 'the drawings, voices and films', marked: 'files in which each scene carries tags such as “night” or “song”', task: 'sending the monthly statement to 400 people', rush: 'in the month of a new film, there are ten times as many statements', gain: 'the clerks can talk with cinemas about better dates',
  },
  {
    name: 'Ratnagar Seeds', opening: 'Ratnagar Seeds tests seeds on 300 fields. After the harvest, all measurements have to be worked through within ten days. A small team wants to write an app that recognises weeds. Sales, stores and accounts each use a program on a single computer. Growers, carriers and farmers disagree about which sack came from where.',
    machines: 'the firm hires strong computers for the ten days and lets its own analysis run on them', workshop: 'the team builds and tests the weed app in a hired set of tools for programmers', program: 'sales, stores and accounts use one finished program over the internet',
    share: 'growers, carriers and farmers enter each sack in one common ledger', error: 'if a sack was entered under the wrong field, a new entry corrects it, and both stay visible', rule: 'as soon as the farmer confirms the sack, the carrier is paid',
    fixed: 'the table of rainfall and yield by field and day', free: 'photographs of leaves and spoken notes of the testers', marked: 'reports in free words with tags for field, date and variety', task: 'copying the weights from 300 field sheets', rush: 'after the harvest, all sheets arrive in the same week', gain: 'the staff can visit the fields on which something has gone wrong',
  },
  {
    name: 'Jyoti Exams', opening: 'Jyoti Exams holds entrance exams. On five days a year, two lakh candidates log in at the same time. On all other days the machines would be idle. Its programmers want to write a new kind of maths task. The offices in nine towns keep their own lists. Colleges ask again and again whether a certificate is genuine.',
    machines: 'for the five days, servers are hired on which the firm runs its own exam program', workshop: 'the programmers build the new maths tasks with hired tools that are ready for use', program: 'the nine offices use one finished calendar and mail program in the browser',
    share: 'Jyoti and the colleges keep one common ledger of all certificates', error: 'if a mark was entered wrongly, a new entry corrects it and the old one can still be seen', rule: 'as soon as a candidate has passed and paid, the certificate is released to the college',
    fixed: 'the table of candidate numbers and marks', free: 'handwritten answers and recorded talks', marked: 'answer files in which each paragraph carries the number of its question', task: 'sending admission letters', rush: 'all letters have to go out within two days', gain: 'the staff can help candidates who have a special need',
  },
  {
    name: 'Malabar Rescue', opening: 'Malabar Rescue sends boats and helicopters to people in distress. In the monsoon it receives fifty times as many calls as in spring. A volunteer group wants to write an app that sends the place of a caller. The stations plan their shifts on paper. State, hospitals and stations each keep another list of who was brought where.',
    machines: 'in the monsoon the service hires many more servers and runs its own call system on them', workshop: 'the volunteers write their app in a hired workshop and need no machines of their own', program: 'the stations plan their shifts with a finished program on any phone',
    share: 'state, hospitals and stations enter each transport in one common ledger', error: 'if a patient was entered for the wrong hospital, a second entry puts it right', rule: 'as soon as a hospital confirms the arrival, the bed is marked as taken',
    fixed: 'the table of calls by hour and station', free: 'recorded calls and pictures from the helicopter', marked: 'messages in free words with tags for place, time and danger', task: 'entering each finished trip into two systems', rush: 'in a flood, hundreds of trips have to be entered in a night', gain: 'the staff at the desk have their hands free for calls',
  },
  {
    name: 'Rudraksha Crafts', opening: 'Rudraksha Crafts sells the work of 900 artisans in an online shop. Before the festivals it has forty times as many visitors. Two young artisans want to build an app in which one can turn a vase on the screen. The accounts are kept on one old computer. Buyers abroad doubt whether a carpet was really made by hand in the village named.',
    machines: 'before the festivals, more servers are hired, on which the firm’s own shop system runs', workshop: 'the two artisans build their app with hired tools and never see a server', program: 'the accounts are kept in a finished program over the internet, and an adviser can look in',
    share: 'artisans, checkers and dealers enter each carpet in one common ledger that buyers can look into', error: 'if a carpet was entered under the wrong name, a further entry corrects it', rule: 'as soon as the buyer confirms the arrival, the artisan is paid',
    fixed: 'the list of articles with number, size and price', free: 'pictures of the goods and letters from buyers', marked: 'descriptions in free words with tags for material, village and colour', task: 'copying orders from the shop into the stock list', rush: 'before the festivals, orders come in by the minute', gain: 'the staff can advise buyers on what suits their home',
  },
  {
    name: 'Triloka Weather', opening: 'Triloka Weather sells forecasts to airports and farmers. When a storm comes near, it has to reckon for a day with ten times its usual power. Three of its people want to write an app for fishermen. Everyone in the office uses another calendar. Insurers and farmers dispute after each hailstorm where exactly the hail fell.',
    machines: 'when a storm comes near, the firm hires strong computers for a day and runs its own forecast on them', workshop: 'the three people write the app for fishermen in a hired workshop for programmers', program: 'the whole office uses one finished calendar over the internet',
    share: 'stations, insurers and farmers see each measurement of hail in one common ledger', error: 'if a station has reported the wrong village, a new entry corrects it, and nothing is rubbed out', rule: 'as soon as two stations have confirmed hail in a village, the insurer pays',
    fixed: 'the table of temperature and wind by hour and station', free: 'pictures of clouds and phone reports from farmers', marked: 'reports in free words with tags for place and hour', task: 'sending the daily forecast to 5,000 customers in the form that each has ordered', rush: 'on stormy days, a new forecast goes out each hour', gain: 'the forecasters can study the storm and not the mailing list',
  },
];

const cloud = (u: User): Part => ({
  ask: `(a) What is cloud computing? Explain its three kinds of service, and find a use for each at ${u.name}. (4 marks)`,
  title: '(a) Cloud computing and its three services',
  points: [
    '**Meaning.** In cloud computing, computing power, tools or programs are hired over the internet from a provider. The user need not buy and look after machines, can take more or less as needed, and usually pays by use.',
    `**Infrastructure as a service.** Bare computing power and storage are hired, and the user sets up the programs on them. Here ${u.machines}.`,
    `**Platform as a service.** A ready workshop for building and running programs is hired. The provider looks after everything below the user’s own code. Here ${u.workshop}.`,
    `**Software as a service.** A finished program is used over the internet, without installing it, and the provider sees to new versions. Here ${u.program}.`,
  ],
  guide: ['Hired over the internet, by need, paid by use', 'IaaS: machines and storage, with a use', 'PaaS: tools for developers, with a use', 'SaaS: finished program, with a use'],
});

const chain = (u: User): Part => ({
  ask: `(b) Explain the three main parts of a blockchain with a use at ${u.name}, and name the benefit that each part brings. (3 marks)`,
  title: '(b) Three parts of a blockchain',
  points: [
    `**Distributed ledger.** All members of the network share one record, and each deal is entered only once. Here ${u.share}. Benefit: separate books no longer have to be compared, which saves time.`,
    `**Immutable records.** What has been entered is never altered or deleted. Here ${u.error}. Benefit: security and trust, as nobody can change the past in secret.`,
    `**Smart contracts.** Rules are stored on the chain and carry themselves out when their condition is met. Here ${u.rule}. Benefit: speed, as nobody has to ask or to remind.`,
  ],
  guide: ['Shared ledger, with a use; no matching of separate books', 'Entries that stay and are corrected by new ones; trust or security', 'Rules that carry themselves out, with a use; speed'],
});

const forms = (u: User): Part => ({
  ask: `(b) Distinguish structured, unstructured and semi-structured data, with an example of each from ${u.name}. (3 marks)`,
  title: '(b) Three forms of data',
  points: [
    `**Structured data.** Their form is fixed and known beforehand, so they fit into the columns of a table and are easy to search and to add up. Here an example is ${u.fixed}.`,
    `**Unstructured data.** They have no fixed form, and ordinary programs can do little with them. They need special tools, for example programs that recognise pictures or speech. Here examples are ${u.free}.`,
    `**Semi-structured data.** They stand in between: no fixed table, but marks that show what each part means. Here an example is ${u.marked}. The marks make it possible to search and to sort them.`,
  ],
  guide: ['Fixed form known in advance, with an example', 'No fixed form, special tools needed, with an example', 'Marks or tags without a fixed table, with an example'],
});

const bots = (u: User): Part => ({
  ask: `(b) What is robotic process automation? Explain with ${u.name} for which work it is suited, and name three benefits besides lower cost. (3 marks)`,
  title: '(b) Robotic process automation',
  points: [
    `**What it is, and for which work.** A software bot, and no machine with arms, uses programs on the screen as a person would. It suits frequent work with fixed rules. Here this could be ${u.task}.`,
    `**Quicker and more exact.** A bot works day and night and makes no typing errors. It can also be used more or less as needed. Here ${u.rush}, and the bot copes with it. These are two benefits.`,
    `**Better for the staff.** Dull work falls away, and people turn to what needs judgement. Here ${u.gain}. This is the third benefit. Exceptions still go to a person, as a bot has no rule for them.`,
  ],
  guide: ['Software that does frequent, rule-bound steps on the screen, with an example', 'Two benefits such as speed, accuracy or flexible volume', 'Third benefit such as content staff; exceptions stay with people'],
});

export const cloudUnit = sceneUnit<User>('S16', 3, {
  title: 'Three services from the cloud',
  asks: 'Cloud computing and its three services in a case, then three points on the parts of a blockchain, on the three forms of data or on software bots',
  scenes: USERS,
  opening: (u) => u.opening,
  first: cloud,
  seconds: [chain, forms, bots],
  own: (u) => [u.machines, u.workshop, u.program],
  watch: [
    'Ask who looks after what: with IaaS the user sets up the programs, with SaaS the provider does everything.',
    'A smart contract is a rule that carries itself out and not the record itself.',
    'Take an example from the case for each point.',
  ],
});
