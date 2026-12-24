/** S15.d3: four steps on the way to a digital firm; then strategy and transformation kept apart, the three areas of change, or the four Ds. */
import { sceneUnit, type Part } from './S01.kit';

interface Traveller {
  name: string;
  opening: string;
  /** Four steps: an old rule; a new task for people; a trial and how mistakes are treated; data to protect. */
  rule: string;
  skill: string;
  trial: string;
  data: string;
  /** Strategy: an item of the plan. Transformation: a change in people and habits. */
  plan: string;
  habit: string;
  /** Three areas. */
  customer: string;
  process: string;
  model: string;
  /** Discover: the unsolved problem. Design and deliver. De-risk. */
  need: string;
  build: string;
  risk: string;
}

const TRAVELLERS: Traveller[] = [
  {
    name: 'Suvarna Couriers', opening: 'Suvarna Couriers delivers parcels in 200 towns. Receivers wait at home all day, as nobody can tell them the hour. The board has decided to transform the firm digitally. The head of the depots answers: “We have always signed each sheet three times, and that will stay.” Drivers fear small screens, and the last trial was stopped after one mistake.',
    rule: 'each sheet is signed three times, although one scan would show who had the parcel', skill: 'drivers learn to use the scanner, and sorters learn to plan routes', trial: 'routes by software are tried in two towns, and a wrong route is discussed and not punished', data: 'names, addresses and the hours when people are at home',
    plan: 'by the summer, every parcel can be followed on the phone', habit: 'depots share their data and decide by them', customer: 'receivers see on the phone when the parcel will come and can change the place', process: 'routes are worked out anew each morning from the parcels of the day', model: 'shops pay a monthly fee for storage and delivery as one service',
    need: 'people do not mind waiting for a parcel but mind not knowing the hour', build: 'a message with the hour is designed with fifty receivers and then brought to one town after another', risk: 'if the system fails, the drivers need a printed list for the day',
  },
  {
    name: 'Kanha Pharmacy', opening: 'Kanha Pharmacy has 70 shops. Many old people forget their pills or take them twice. The founder wants a digital firm “from top to toe”. In the shops, prescriptions are copied by hand into a book, as they were fifty years ago. The assistants are afraid of making mistakes on a computer, and nobody has asked who may see the data.',
    rule: 'prescriptions are copied by hand into a book, although the doctor has already written them on a computer', skill: 'assistants learn to work with the new system and to advise old people', trial: 'a reminder by message is tried with 100 people, and each fault that is reported counts as a gain', data: 'illnesses and medicines of the customers',
    plan: 'this year, forty shops are to receive prescriptions by computer', habit: 'assistants speak openly about mistakes, so that all learn from them', customer: 'old people are reminded of each pill and can ask a question at any hour', process: 'the stock of all shops is filled up at night by the sales of the day', model: 'families pay a small fee for the care of their parents’ medicines',
    need: 'people do not lack pills but lose track of them', build: 'sorted packs with a reminder are designed with a few families and then offered in all shops', risk: 'a wrong reminder could do harm, so a pharmacist checks each plan',
  },
  {
    name: 'Udaya Farms', opening: 'Udaya Farms buys vegetables from 5,000 growers and sells them to shops. A quarter of the goods spoil on the way. The head says that the firm must become digital before others do it. But orders are taken only on a yellow form, clerks tremble at the word “computer”, and three departments have refused to lend people to the project.',
    rule: 'orders are taken only on a yellow form that travels for a day', skill: 'clerks learn to read forecasts and to advise growers by phone', trial: 'sensors ride along in ten lorries for a month, and a sensor that fails is a lesson and no scandal', data: 'harvests, prices and debts of the growers',
    plan: 'by the next harvest, half of the orders come in by phone', habit: 'departments lend their best people to the common project', customer: 'shops see each morning which vegetables were picked on that day', process: 'the lorry that is nearest picks up what will spoil first', model: 'growers pay for advice and forecasts and not only sell vegetables',
    need: 'shops want fresh goods each day, and growers do not know what will be asked for', build: 'a page on which both sides see each other’s plans is designed with thirty growers and then opened to all', risk: 'if the network fails in the hills, orders must also be possible by voice',
  },
  {
    name: 'Shravasti Museum', opening: 'Shravasti Museum shows old coins and cloth. Fewer visitors come each year, and those who come look at a glass case for ten seconds. The new director wants a digital museum. The keepers insist that no object may be photographed, “since it was so in 1960”. The guards fear for their posts, and the first film was withdrawn because of one wrong date.',
    rule: 'no object may be photographed, a rule from a time when flashlights did harm', skill: 'guards learn to tell stories about the objects and to help visitors with the screens', trial: 'three rooms get spoken stories for a season, and a wrong date is corrected without blame', data: 'names, card numbers and visits of the members',
    plan: 'the 3,000 finest objects are photographed in a fixed order', habit: 'keepers try things out with visitors before they decide', customer: 'visitors see on the phone how a coin was struck and hear a story about it', process: 'an object is found in the store by its number and no longer by memory', model: 'schools subscribe to lessons with the objects on the screen',
    need: 'visitors do not lack objects but the stories behind them', build: 'a guided tour on the phone is designed with two school classes and then opened to everyone', risk: 'the pictures must be stored twice, as a lost file cannot be bought again',
  },
  {
    name: 'Sahyog Credit', opening: 'Sahyog Credit is a cooperative that lends to tailors and cooks. A loan takes nine days, and the members lose orders in the meantime. The board has voted for a digital change. The chief clerk still wants three paper files for each loan. The staff have heard that “the machine will decide from now on”, and the money for the project is granted from month to month.',
    rule: 'there are three paper files for each loan, although all three say the same', skill: 'clerks learn to check the proposals of the software and to talk with members in trouble', trial: 'small loans are decided on by phone in one market for three months, and each wrong decision is studied', data: 'income, debts and payments of the members',
    plan: 'by the end of the year, small loans are decided on within a day', habit: 'clerks trust the data and still ask when something looks odd', customer: 'a tailor asks for a loan on the phone at night and has the answer in the morning', process: 'three files become one record that all can see', model: 'members can save, borrow and insure themselves in one place, for a small yearly fee',
    need: 'members do not need large sums but small ones at the right hour', build: 'a loan by phone is designed with twenty members and then offered in one market after another', risk: 'software could turn down people unfairly, so a person looks at each refusal',
  },
  {
    name: 'Nagina Schools', opening: 'Nagina Schools has 12 schools. Teachers learn only at the end of the term which children have fallen behind. The chairperson has ordered a “digital school”. The office, however, asks for every mark on paper as well. Many teachers think that a screen is to replace them. One teacher who tried out a new kind of lesson was reprimanded because the class was noisy.',
    rule: 'every mark is also handed in on paper, although it is already in the system', skill: 'teachers learn to read the weekly results and to help children one by one', trial: 'two classes work with short weekly tests for a term, and a failed lesson is talked over among colleagues', data: 'marks, illnesses and addresses of the children',
    plan: 'within a year, each class has short weekly tests on the screen', habit: 'teachers watch one another’s lessons and learn from them', customer: 'parents see each week what the child can do and what is missing', process: 'the timetable is drawn up in minutes when a teacher falls ill', model: 'pupils from other schools can book single courses in the evening',
    need: 'children do not fail in the exam but weeks before, without anyone noticing', build: 'a weekly sheet for each child is designed with five teachers and then used in all schools', risk: 'marks could get into the wrong hands, so only parents and teachers have access',
  },
];

const steps = (t: Traveller): Part => ({
  ask: `(a) Explain four steps that ${t.name} should take on the way to a digital firm: question old rules, prepare the people, allow trials, protect the data. (4 marks)`,
  title: '(a) Four steps on the way',
  points: [
    `**Question old rules.** Copying old habits into software only makes the old faults faster. Here ${t.rule}. Whatever serves neither the customer nor the law should go.`,
    `**Train people and give them new tasks.** Fear of the unknown fades when people can handle the new tools and see their place. Here ${t.skill}. The management should speak openly about what will change.`,
    `**Try things out and allow mistakes.** A small trial shows whether a technology suits the firm. Here ${t.trial}. If attempts are rewarded even when they fail, people go on proposing new ideas.`,
    `**Protect the data, and stay the course.** Security belongs in the plan from the first day. Here it concerns ${t.data}. Firm funds and the help of all departments are needed too, as the journey is long.`,
  ],
  guide: ['Old rules and habits questioned, with an example', 'Training and new tasks, fear reduced', 'Small trials without punishment for mistakes, with an example', 'Data protection from the start; firm funds and support'],
});

const apart = (t: Traveller): Part => ({
  ask: `(b) Distinguish digital strategy and digital transformation, with an example of each from ${t.name}, and show how the two belong together. (3 marks)`,
  title: '(b) Digital strategy and digital transformation',
  points: [
    `**Digital strategy.** It is the plan for using data and technology for the aims of the business. Its subject is technology and not culture. It works with short steps and aims that can be measured. Here an item could be: ${t.plan}.`,
    `**Digital transformation.** It is the change of the whole firm, with customer experience, processes, business model and culture. Here it also means that ${t.habit}.`,
    '**How they belong together.** The strategy is a part of the transformation and makes sure that technology serves a purpose. Without it, tools are bought at random. Without the wider change, the tools are there but people work as before.',
  ],
  guide: ['Strategy: plan for technology and business aims, with an example', 'Transformation: whole firm including culture, with an example', 'Strategy as a part of the transformation, and what is lost without either'],
});

const areas = (t: Traveller): Part => ({
  ask: `(b) Digital transformation drives change in three areas. Name them, and give an idea for each at ${t.name}. (3 marks)`,
  title: '(b) Three areas of change',
  points: [
    `**Customer experience.** This is what people go through when they deal with the firm. Technology can make it easier and more personal. Here ${t.customer}.`,
    `**Operational processes.** This is the inner work. Software moves it on, and data help with planning, so that time and mistakes are saved. Here ${t.process}.`,
    `**Business model.** This is what the firm offers and how it earns its money. New offers become possible that could not exist on paper. Here ${t.model}. All three call for a change of culture as well.`,
  ],
  guide: ['Customer experience, with an idea', 'Operational processes, with an idea', 'Business model, with an idea'],
});

const ds = (t: Traveller): Part => ({
  ask: `(b) A digital change can be described by four Ds: discover, design, deliver and de-risk. Explain them for ${t.name}. (3 marks)`,
  title: '(b) Discover, design, deliver, de-risk',
  points: [
    `**Discover.** At the start stands a problem that nobody has solved yet, and not a device. Here ${t.need}. Data and talks with customers bring this to light.`,
    `**Design and deliver.** A solution is drawn up, tried with those who will use it, and then carried out step by step. Here ${t.build}.`,
    `**De-risk.** Dangers are thought of beforehand and made smaller. Here ${t.risk}. In all four steps, people, processes and tools have to change together.`,
  ],
  guide: ['Discover: the unsolved need, with an example', 'Design with users and deliver step by step, with an example', 'De-risk: a danger and its remedy; people, process and tools together'],
});

export const stepsUnit = sceneUnit<Traveller>('S15', 3, {
  title: 'Steps to a digital firm',
  asks: 'Old rules, people, trials and data protection in a case, then three points on strategy and transformation, on the three areas of change or on the four Ds',
  scenes: TRAVELLERS,
  opening: (t) => t.opening,
  first: steps,
  seconds: [apart, areas, ds],
  own: (t) => [t.rule, t.skill, t.trial, t.data],
  watch: [
    'Do not begin with a device. Begin with what customers or staff lack.',
    'A digital strategy is a part of the transformation and not another word for it.',
    'Take an example from the case for each step.',
  ],
});
