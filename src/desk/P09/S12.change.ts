/** S12.d1: a firm that has outgrown its functional structure; then the price of divisions, tests before the change, or a matrix. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** Evidence for the type; the overloaded top; silos; variety. */
  now: string;
  top: string;
  silo: string;
  variety: string;
  /** The divisions, and what the change would bring here. */
  divisions: string;
  better: string;
  /** What would be done twice, what knowledge could be kept back, what short-term pressure could spoil. */
  twice: string;
  secret: string;
  hasty: string;
  /** Tests: the way to win, the people at hand, an outside bound. */
  win: string;
  people: string;
  bound: string;
  /** The two dimensions of a matrix and a decision that would need both. */
  second: string;
  slow: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Kedar Woods', opening: 'Kedar Woods began with cricket bats. Today it also makes kitchens and coffins. Under the founder stand the heads of buying, works, sales and accounts. The founder settles eleven quarrels a day. Sales knows sports shops well, visits few builders, and has never spoken to an undertaker. The works blames sales for late orders, and sales blames the works.',
    now: 'under the founder stand buying, works, sales and accounts', top: 'the founder settles eleven quarrels a day and has no hour for the future', silo: 'works and sales blame one another for late orders, and nobody sees the customer as a whole', variety: 'one sales department serves sports shops, builders and undertakers, and neglects the last two',
    divisions: 'bats, kitchens and coffins', better: 'each head would know one market and settle quarrels between sales and works alone', twice: 'three buying offices would each order wood', secret: 'the kitchen people might not tell the others about a better varnish', hasty: 'a head of division could put off a costly dryer to show a good year',
    win: 'the kitchens are to win by quick fitting, so planning and fitting must be in one hand', people: 'there are three posts, but only one person has ever led a whole business', bound: 'the founder’s sister owns 40% and must agree', second: 'the three kinds of goods and the regions North and South', slow: 'a discount for a builder in the North would need the consent of the kitchen head and of the regional head',
  },
  {
    name: 'Bhima Health', opening: 'Bhima Health runs a hospital, twelve laboratories and a school for nurses. The director leads departments for doctors, buildings, staff and finance. Every request for a microscope passes over the director’s desk. The building department treats a ward like a classroom. The staff department pays laboratory workers late, as “hospital pay comes first”.',
    now: 'the director leads departments for doctors, buildings, staff and finance', top: 'even a request for a microscope passes over the director’s desk', silo: 'the staff department follows its own order of work, and laboratory workers are paid late', variety: 'the building department treats a ward like a classroom although the needs differ',
    divisions: 'the hospital, the laboratories and the school', better: 'each part would have its own small offices and a head who knows its needs', twice: 'three offices would each run a payroll', secret: 'the laboratories might not show the hospital how they halved their waiting time', hasty: 'the school could take in too many pupils to show a surplus',
    win: 'the laboratories are to win by quick results, so transport and testing must be in one hand', people: 'good doctors are at hand, but few of them have ever led a business', bound: 'the licence demands that the hospital keep a medical head of its own', second: 'the three services and the professional fields, such as nursing', slow: 'moving a nurse from the hospital to the school would need the consent of two heads',
  },
  {
    name: 'Tapti Prints', opening: 'Tapti Prints makes labels for medicine, banknote paper for a foreign state, and wedding cards. Four heads (design, press, sales, accounts) report to the owner. Wedding cards wait behind labels, and in the season customers walk away. Design wants beauty and the press wants large lots. The owner decides each week whose job is printed first.',
    now: 'four heads for design, press, sales and accounts report to the owner', top: 'the owner decides each week whose job is printed first', silo: 'design thinks only of beauty and the press only of large lots', variety: 'wedding cards, which are urgent in the season, wait behind labels',
    divisions: 'labels, security paper and cards', better: 'cards would have their own small press and a head who lives by the season', twice: 'three design offices would each buy costly software', secret: 'the security unit might keep a trick against copying to itself although labels need it too', hasty: 'the card unit could save on paper quality to lift the profit of one season',
    win: 'cards are to win by delivery within three days, so design and press must sit together', people: 'the four heads are masters of their fields, but none has ever led a business', bound: 'the foreign state demands that its paper be made behind separate doors', second: 'the three products and the special fields of design and printing', slow: 'the use of the best designer for a card would need the consent of the head of cards and of the head of design',
  },
  {
    name: 'Sutlej Agro', opening: 'Sutlej Agro sells tractors to farmers, cold stores to traders, and farm insurance. The managing director leads departments for technology, sales, service and finance. Each complaint climbs to the top, as service and sales never agree on who pays. A seller of tractors is meant to explain insurance as well and avoids the subject.',
    now: 'the managing director leads technology, sales, service and finance', top: 'each complaint climbs to the managing director', silo: 'service and sales never agree on who pays for a repair', variety: 'sellers of tractors are meant to explain insurance and avoid the subject',
    divisions: 'tractors, cold stores and insurance', better: 'each would have sellers who know the subject and one head for sales and service', twice: 'three service teams might drive to the same village', secret: 'the insurance unit may know which farmers plan to buy and tell nobody', hasty: 'the tractor unit could cut training to look better this year',
    win: 'cold stores are to win by repair within a day, so sales and service must be in one hand', people: 'the firm has engineers in plenty but nobody who has led an insurance business', bound: 'insurance is a business under supervision, for which special rules hold', second: 'the three businesses and the states in which they work', slow: 'a price for a cold store in one state would need the consent of the business head and of the state head',
  },
  {
    name: 'Mayura Media', opening: 'Mayura Media owns a radio station, a chain of six cinemas and a printing house for school books. One office each for programmes, technology, advertising and staff serves all of them. The chairperson signs every contract above ₹ 5,000. The advertising office sells radio time and forgets the cinema screens. Technology repairs what breaks first and not what matters most.',
    now: 'one office each for programmes, technology, advertising and staff serves everything', top: 'the chairperson signs every contract above ₹ 5,000', silo: 'technology follows its own list and does not ask which fault costs the most', variety: 'the advertising office sells radio time and forgets the cinema screens',
    divisions: 'radio, cinemas and printing', better: 'the cinemas would have sellers of their own and a head who answers for every empty screen', twice: 'three staff offices would each keep the same kind of files', secret: 'the radio people may know what listeners like and not tell the cinemas', hasty: 'the printing house could put off a new press to show a profit',
    win: 'the cinemas are to win by comfort, so technology and service on the spot must be in one hand', people: 'there are good editors and engineers but few who can lead a business', bound: 'the licence for the radio station may set limits on who controls it', second: 'the three businesses and the special fields of technology and advertising', slow: 'an advertisement that runs on radio and on screens would need the consent of two heads',
  },
  {
    name: 'Aravind Safety', opening: 'Aravind Safety makes helmets for riders, alarm systems for banks and boots for miners. The departments are research, manufacture, sales and staff, all under one president. The president reads 90 mails a day and approves every new colour. Research is proud of a helmet that sales has never asked for. Boots are sold by people who have never seen a mine.',
    now: 'research, manufacture, sales and staff stand under one president', top: 'the president reads 90 mails a day and approves every new colour', silo: 'research develops a helmet that sales has never asked for', variety: 'boots for miners are sold by people who have never seen a mine',
    divisions: 'helmets, alarm systems and boots', better: 'research and sales for one kind of goods would sit at one table under one head', twice: 'three research teams would each need a test room', secret: 'the helmet people may find a tough plastic and not tell the boot people', hasty: 'the alarm unit could cut research that pays only in five years',
    win: 'alarm systems are to win by trust, so sales, fitting and service must be in one hand', people: 'three general managers are needed, and one is at hand', bound: 'an agreement with the union rules out moving workers before the end of next year', second: 'the three kinds of goods and the countries in which they are sold', slow: 'a new boot for one country would need the consent of the product head and of the country head',
  },
];

const present = (f: Firm): Part => ({
  ask: `(a) Name the present structure of ${f.name}, show two of its weak points in the case, and recommend a structure that would suit the firm better, with your reason. (4 marks)`,
  title: '(a) From functions to divisions',
  points: [
    `**Present structure.** It is a functional structure, as people are grouped by the kind of work they do: ${f.now}. This suits a small firm with a narrow range.`,
    `**First weak point: an overloaded top.** Quarrels and routine are pushed upwards. Here ${f.top}.`,
    `**Second weak point: poor fit with variety.** Departments see their own task and not each market. Here ${f.variety}. Also, ${f.silo}.`,
    `**Recommendation.** A multidivisional structure with divisions for ${f.divisions} would suit the firm better. Each division has functions of its own. So ${f.better}.`,
  ],
  guide: ['Functional structure named, with evidence', 'One weak point, with a fact from the case', 'Another weak point, with a fact from the case', 'Multidivisional structure with named divisions and a reason'],
});

const price = (f: Firm): Part => ({
  ask: `(b) Which three drawbacks must ${f.name} expect from divisions? Name a remedy for each. (3 marks)`,
  title: '(b) The price of divisions',
  points: [
    `**Work done twice.** Self-sufficient divisions repeat the same functions. Here ${f.twice}. Remedy: the centre offers such services to all divisions.`,
    `**Knowledge kept back.** Divisions that are measured against one another do not share. Here ${f.secret}. Remedy: regular meetings and a bonus that also counts the result of the whole firm.`,
    `**Short-term thinking and drifting apart.** Divisions chase their own yearly result. Here ${f.hasty}. Remedy: the centre sets long-term targets as well and keeps large investments in its hand.`,
  ],
  guide: ['Duplicated functions, with a remedy', 'Knowledge not shared, with a remedy', 'Short-term view or too much autonomy, with a remedy'],
});

const tests = (f: Firm): Part => ({
  ask: `(b) Before the change, the new structure is to be tested. Apply three of the nine tests of Goold and Campbell to ${f.name}: market advantage, people and feasibility. (3 marks)`,
  title: '(b) Three tests of the new structure',
  points: [
    `**Market advantage test.** The structure must serve the way in which the firm wants to win. Here ${f.win}. Divisions make this possible.`,
    `**People test.** The structure must fit the people at hand. Here ${f.people}. Managers must be trained or hired before the change.`,
    `**Feasibility test.** Law, owners, unions and other outside bounds must allow the structure. Here ${f.bound}. This has to be cleared up first.`,
  ],
  guide: ['Market advantage test explained and applied', 'People test explained and applied', 'Feasibility test explained and applied'],
});

const matrix = (f: Firm): Part => ({
  ask: `(b) A director of ${f.name} proposes a matrix structure instead. Explain what it would look like, what it could give and what it would cost. (3 marks)`,
  title: '(b) A matrix instead?',
  points: [
    `**What it is.** Two dimensions hold at the same time, and people report to two managers. Here these could be ${f.second}.`,
    '**What it could give.** Knowledge from both sides meets, people and plant are shared, and the structure can be adapted to new tasks more easily than fixed departments.',
    `**What it would cost.** Decisions take longer, as two managers bargain, and responsibility is blurred. Here ${f.slow}. It succeeds only if managers cooperate well.`,
  ],
  guide: ['Two dimensions and two superiors, with an example here', 'Gain: joined knowledge, shared resources, flexibility', 'Cost: slow decisions, conflict, unclear responsibility'],
});

export const changeUnit = sceneUnit<Firm>('S12', 1, {
  title: 'A firm outgrows its structure',
  asks: 'Present structure, its weak points and a better one for a case, then three points on the price of divisions, on tests or on a matrix',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: present,
  seconds: [price, tests, matrix],
  own: (f) => [f.now, f.top, f.variety, f.divisions],
  watch: [
    'Prove the type of structure with words from the case. The name alone is not enough.',
    'Each weak point needs a fact from the case, not only a term such as “silo”.',
    'No structure is without a price. An answer that praises divisions without limits is not convincing.',
  ],
});
