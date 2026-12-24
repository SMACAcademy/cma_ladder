/** S15 templates, first half: digitisation, digitalisation, transformation (c1), strategy and transformation (c2), questions (c3), seven layers (c4). */
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import { computedTextTemplate } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, statementsTemplate, tfTemplate, type Fact } from './S01.kit';

type Stage = 'data' | 'process' | 'whole' | 'none';
const stages = classifyTemplate<Stage>({
  id: 'S15.which-of-the-three',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    data: { label: 'Digitisation', means: 'Digitisation turns data from paper or dials into digital form and leaves the work as it is.' },
    process: { label: 'Digitalisation', means: 'Digitalisation uses digital data and tools to change how a certain piece of business is done.' },
    whole: { label: 'Digital transformation', means: 'Digital transformation changes the whole firm: its model, its processes, its people and its culture.' },
    none: { label: 'None of these', means: 'None of these applies if neither data nor work become digital.' },
  },
  ask: 'Which of these terms fits best?',
  hints: ['Only the data, a piece of the business, the whole firm, or nothing digital at all?'],
  items: [
    item('An office scans 40,000 old letters and stores them as files. Otherwise the work goes on as before.', 'data', 'process', 'Only the form of the data changes.'),
    item('The readings of a water meter used to be written by hand. Now a sensor stores them as numbers.', 'data', 'process', 'Readings from a dial become digital data.'),
    item('A clinic types its card index into a table.', 'data', 'process', 'The same facts now exist in digital form.'),
    item('A mill photographs its handwritten repair books so that they can be searched.', 'data', 'whole', 'The records become digital, and nothing else changes.'),
    item('Patients of a clinic now book their dates by phone app instead of queuing at eight o’clock.', 'process', 'data', 'One piece of the business is done in a new way with digital tools.'),
    item('Bills are created, sent and entered by software as soon as goods leave the store.', 'process', 'whole', 'One process runs in a new, digital way.'),
    item('A carpet dealer adds an online shop to the existing shop.', 'process', 'data', 'Selling gets a digital way, while the rest of the firm stays.'),
    item('The works uses the stored readings of its machines to plan repairs before anything breaks.', 'process', 'data', 'The data are used to do one job in a new way.'),
    item('A maker of lifts becomes a seller of “uptime”: all lifts report by themselves, staff learn new skills, and even pay and targets are changed.', 'whole', 'process', 'Business model, processes, skills and culture change together.'),
    item('A bank closes most counters, works in mixed teams, tests ideas each week and earns most of its money from services that did not exist five years ago.', 'whole', 'process', 'The firm as a whole works and earns in a new way.'),
    item('A newspaper gives up print, lives on digital subscriptions, and trains all its staff for the new work.', 'whole', 'process', 'The model, the work and the people are all changed.'),
    item('A bus company turns into a planner of journeys by any means, run by an app, with new teams and a new way to earn.', 'whole', 'process', 'It is a new business with a new way of working.'),
    item('A tailor buys a second sewing machine with a pedal.', 'none', 'process', 'Neither data nor work become digital.'),
    item('A shop paints its walls and moves the counter to the window.', 'none', 'process', 'It is a change of the shop, but nothing about it is digital.'),
    item('A dairy sends its letters by courier and no longer by post.', 'none', 'data', 'The letters remain paper.'),
    item('A works sorts its paper files by colour, so that they are found more quickly.', 'none', 'data', 'The files stay on paper.'),
  ],
});

export const DIGITAL: Fact[] = [
  fact('Digitisation turns data on paper or dials into digital form.', 'Digitisation changes the business model of a firm.', 'A scan or a sensor is enough for it. The work itself may stay the same.'),
  fact('Digitalisation uses digital tools to change how business is done.', 'Digitalisation is nothing more than the scanning of paper.', 'A shop that adds online selling is an example.'),
  fact('Digital transformation concerns the whole organisation.', 'Digital transformation is a matter for the IT department alone.', 'People, processes and business model change together, across all departments.'),
  fact('Digital transformation includes a change of culture.', 'Digital transformation leaves the culture of a firm untouched.', 'New tools are of little use if people go on working and thinking as before.'),
  fact('Digital transformation is a journey without a fixed end.', 'Digital transformation is complete once the new software runs.', 'Technology and customers go on changing, so the firm has to go on as well.'),
  fact('Digital data are the basis for a digital process.', 'A digital process can do without digital data.', 'What stands only on paper cannot be used by any software.'),
  fact('Poor data make even a good digital process useless.', 'Good software makes up for wrong data.', 'Data should come from the source and be relevant and reliable.'),
  fact('Digitisation alone brings little advantage over rivals.', 'Digitisation alone puts a firm ahead of its rivals for good.', 'Everyone can scan paper. What counts is what is done with the data.'),
  fact('Digital transformation touches customers, inner processes and business model.', 'Digital transformation touches only the advertising of a firm.', 'It changes how customers are served, how work is done and how money is earned.'),
  fact('A digital strategy rests on the aims of the business.', 'A digital strategy rests on the newest device on the market.', 'Technology that serves no aim is money wasted.'),
  fact('Data from daily business can lead to ideas for new offers.', 'Data from daily business are worthless once a sale is made.', 'Patterns in them show what customers lack and when they buy.'),
  fact('A firm can digitalise one process without transforming itself.', 'A firm that digitalises one process has thereby transformed itself.', 'An online form for orders changes one piece of work and not the whole firm.'),
];
const digital = factTemplate({ id: 'S15.true-of-digital-change', conceptId: 'c1', difficulty: 'easy', about: 'digital change in a firm', facts: DIGITAL, hints: ['Data, a piece of work, or the whole firm?'] });
const digitalStatements = statementsTemplate({ id: 'S15.statements-on-digital-change', conceptId: 'c1', difficulty: 'complex', about: 'digital change in a firm', facts: DIGITAL, hints: ['Keep the three terms apart: data, a piece of work, the whole firm.'] });

type Pair = 'strategy' | 'change';
const pairPick = pickTemplate<Pair>({
  id: 'S15.pick-strategy-or-transformation',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    strategy: { label: 'Digital strategy', means: 'A choice of how technology is to serve the aims.', chosen: 'Took a choice about technology for the change of the firm as a whole.' },
    change: { label: 'Digital transformation', means: 'The change of the firm itself, with its people and culture.', chosen: 'Took the change of the firm as a whole for a choice about technology.' },
  },
  asks: { strategy: 'Which of these belongs to a **digital strategy** in the narrow sense, that is, to the plan for the use of technology?', change: 'Which of these belongs to **digital transformation** in the wide sense, that is, to the change of people and organisation?' },
  hints: ['Is it a decision about technology, or a change in how people think and work together?'],
  items: [
    item('A plan of which system is to come in which month', 'strategy', 'change', 'It is a road map for technology.'),
    item('The choice between own servers and hired ones', 'strategy', 'change', 'It is a decision about technology.'),
    item('A decision on which software to buy and which to build', 'strategy', 'change', 'It settles how the technical means are obtained.'),
    item('A list of the data to be used for new services', 'strategy', 'change', 'It is a plan for the use of data.'),
    item('The aim that half of all orders arrive by app this year', 'strategy', 'change', 'It is a measurable target for the use of technology.'),
    item('The choice of a first process to be run by software', 'strategy', 'change', 'It sets a priority for technology.'),
    item('A budget for the sensors in the works', 'strategy', 'change', 'It assigns money to a technical project.'),
    item('Staff who once hid mistakes now share them openly', 'change', 'strategy', 'It is a change of culture.'),
    item('Departments that used to compete work in mixed teams', 'change', 'strategy', 'The way people work together changes.'),
    item('Clerks grow into advisers and enjoy it', 'change', 'strategy', 'Tasks and skills of people change.'),
    item('Heads learn to try things out before they decide', 'change', 'strategy', 'It is a new habit of leading.'),
    item('Fear of new tools gives way to curiosity', 'change', 'strategy', 'The attitude of the staff changes.'),
    item('Pay and posts are adapted to the new work', 'change', 'strategy', 'The organisation itself is rebuilt.'),
    item('The firm gets used to rebuilding itself again and again', 'change', 'strategy', 'It is a lasting change of the whole firm.'),
  ],
});

type Area = 'customer' | 'process' | 'model' | 'culture';
const areas = classifyTemplate<Area>({
  id: 'S15.which-area-of-change',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    customer: { label: 'Customer experience', means: 'Customer experience is what customers feel and go through when they deal with the firm.' },
    process: { label: 'Operational processes', means: 'Operational processes are the inner work of the firm.' },
    model: { label: 'Business model', means: 'The business model is what the firm offers and how it earns its money.' },
    culture: { label: 'Work culture', means: 'Work culture is how people in the firm think, decide and work together.' },
  },
  ask: 'Which area of the firm is changed here above all?',
  hints: ['What customers go through, the inner work, the way to earn, or how people think and act?'],
  items: [
    item('Guests open the door of their hotel room with the phone and need not queue at the desk.', 'customer', 'process', 'The guest goes through something new and easier.'),
    item('Buyers see on a map where their parcel is.', 'customer', 'process', 'It improves what buyers go through while waiting.'),
    item('Patients can put questions to the nurse at any hour by message.', 'customer', 'culture', 'Contact with the clinic becomes easier for patients.'),
    item('Buyers can see on the phone how a sofa would look in their living room.', 'customer', 'model', 'The way of choosing changes for the buyer.'),
    item('Sensors tell the mill which bearing will soon wear out.', 'process', 'model', 'Inner upkeep is done in a new way.'),
    item('Software matches invoices with orders overnight.', 'process', 'customer', 'It is inner office work.'),
    item('The store finds each part by radio signal instead of a paper list.', 'process', 'customer', 'Work in the store runs in a new way.'),
    item('Routes of the lorries are worked out anew each hour by traffic data.', 'process', 'model', 'The planning of trips inside the firm changes.'),
    item('A maker of tractors no longer sells them but charges for each acre ploughed.', 'model', 'customer', 'The firm earns its money in another way.'),
    item('A publisher moves from single books to a monthly subscription for all titles.', 'model', 'customer', 'The offer and the source of income are new.'),
    item('A chain of shops opens its website to other sellers and takes a commission.', 'model', 'process', 'It becomes a platform with a new source of income.'),
    item('A weather service begins to sell its data to insurers.', 'model', 'process', 'A new source of income is opened.'),
    item('Teams may test an idea for two weeks without asking for permission.', 'culture', 'process', 'It changes how people decide.'),
    item('Heads praise those who report a failed trial early.', 'culture', 'process', 'The attitude to mistakes changes.'),
    item('Departments that never spoke to one another now solve problems at one table.', 'culture', 'process', 'It is a new way of working together.'),
    item('Decisions follow data and no longer the loudest voice in the room.', 'culture', 'model', 'The habit of deciding changes.'),
  ],
});

type Question = 'business' | 'who' | 'offer' | 'strength';
const questions = classifyTemplate<Question>({
  id: 'S15.which-strategic-question',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    business: { label: 'The line of business', means: 'The question of the business asks whether a line of business should be entered or given up.' },
    who: { label: 'The target customer', means: 'The question of the target customer asks whether the firm should serve other people than before.' },
    offer: { label: 'The promise to the customer', means: 'The question of the offer asks whether the same customers now want another kind of benefit.' },
    strength: { label: 'The strengths that set the firm apart', means: 'The question of strengths asks what ability of the firm rivals cannot easily match.' },
  },
  ask: 'Which strategic question about digital change is this about?',
  hints: ['The line of business, the people served, the benefit promised, or the ability of the firm?'],
  items: [
    item('“Nobody needs printed timetables any more. We should close this line and go into travel data.”', 'business', 'offer', 'One line is given up, and another is entered.'),
    item('“Phones have replaced cheap cameras. Let us give up cameras altogether and go into the trade with spectacles.”', 'business', 'who', 'The firm changes its line of business.'),
    item('“Our software for our own stores is so good that we could sell it. Shall we become a software firm as well?”', 'business', 'strength', 'It is about entering a further business.'),
    item('“Video lessons will replace our coaching halls. Do we still want to rent out halls?”', 'business', 'offer', 'The line of halls itself is in question.'),
    item('“With an app, we could reach small farmers and not only large estates.”', 'who', 'offer', 'New people come within reach.'),
    item('“Online, our saris are bought by young people abroad and not by the aunts next door.”', 'who', 'offer', 'The group of buyers changes.'),
    item('“Up to now, we served hospitals. With home sensors we could serve patients directly.”', 'who', 'offer', 'Other customers would be served.'),
    item('“Small loans have become so cheap to handle that street sellers can be our borrowers.”', 'who', 'strength', 'A group that was too costly to serve can now be served.'),
    item('“Our customers no longer want a map. They want to arrive without thinking.”', 'offer', 'who', 'The same people expect another benefit.'),
    item('“The works that buy our pumps now ask for a promise that the water never stops.”', 'offer', 'who', 'The buyers are the same, but the promise is new.'),
    item('“Our readers want news in the minute it happens and not a thick paper in the morning.”', 'offer', 'business', 'The same readers look for another benefit.'),
    item('“Our guests expect that we remember their wishes from last time.”', 'offer', 'strength', 'The promise to the same guests grows.'),
    item('“With 20 years of crop data, we can forecast yields as no rival can.”', 'strength', 'offer', 'A store of data becomes an ability that sets the firm apart.'),
    item('“Our fitters are the best. Tablets with all plans would make them twice as good.”', 'strength', 'who', 'Technology is to increase an existing strength.'),
    item('“Everyone can buy the same app. But who else has our web of 3,000 village agents?”', 'strength', 'who', 'It names what rivals cannot copy.'),
    item('“Robots alone will not help us. Our colour matching, stored as data, will.”', 'strength', 'business', 'A special ability is to be deepened by technology.'),
  ],
});

type Layer = 'collect' | 'order' | 'connect' | 'front';
const layers = classifyTemplate<Layer>({
  id: 'S15.which-layer',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    collect: { label: 'Data aggregation', means: 'Data aggregation gathers relevant data from reliable sources and stores them in digital form.' },
    order: { label: 'Data management', means: 'Data management sorts and orders the stored data so that they can be used.' },
    connect: { label: 'Platform interface integration', means: 'Platform interface integration joins the new digital system with the core systems of the firm.' },
    front: { label: 'Front-end software', means: 'Front-end software brings the service to the devices of customers and other users.' },
  },
  ask: 'To which layer of digital transformation does this step belong?',
  hints: ['Gather, sort, join with the core systems, or bring to the user’s device?'],
  items: [
    item('Meter readings, order slips and complaints are brought together and stored in digital form.', 'collect', 'order', 'Data are gathered and made digital.'),
    item('Sensors are fitted so that temperatures no longer have to be written down by hand.', 'collect', 'connect', 'Readings from dials become digital data.'),
    item('Records of the past ten years are scanned and saved where they can be found.', 'collect', 'order', 'Paper is turned into stored digital data.'),
    item('Figures come in from 60 shops each night, straight from the tills.', 'collect', 'front', 'Relevant data are gathered at the source.'),
    item('Double entries for the same customer are found and joined.', 'order', 'collect', 'Stored data are put in order.'),
    item('Each part gets one number and one group, so that all lists agree.', 'order', 'connect', 'Data are sorted into a common scheme.'),
    item('It is laid down which data are secret and who may see them.', 'order', 'front', 'The stored data are classed and governed.'),
    item('All dates are brought into the same form, so that software can use them.', 'order', 'collect', 'Existing data are made ready for use.'),
    item('The new booking system is linked with the accounts system, so that each booking appears there at once.', 'connect', 'front', 'New and core systems are joined.'),
    item('A bridge between the new app server and the old stock program is built.', 'connect', 'collect', 'The digital system is tied to a core system.'),
    item('The new planning tool now takes its data straight from the payroll program and writes back to it.', 'connect', 'order', 'Two systems exchange data.'),
    item('Engineers make sure that the new system and the main computer of the bank understand each other.', 'connect', 'order', 'It is about the link to the core system.'),
    item('Farmers get an app in their own language with a large button for “sell”.', 'front', 'connect', 'The service reaches the user’s device.'),
    item('Suppliers can see their payments on a page on the phone.', 'front', 'connect', 'It is what users have in front of them.'),
    item('The screen at the ticket machine is made so simple that a child can use it.', 'front', 'order', 'It concerns the surface that users touch.'),
    item('Patients can open their test results on a tablet.', 'front', 'collect', 'The result of the work is brought to the user’s device.'),
  ],
});

const words = matchTemplate({
  id: 'S15.match-digital-words',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Data aggregation', 'Gathering data from reliable sources'],
    ['Data management', 'Sorting stored data and making them ready for use'],
    ['Workflow automation', 'Letting software move the work from step to step'],
    ['End-to-end processing', 'Running a case from start to finish without a break'],
    ['Front-end software', 'What users see and touch on their devices'],
    ['Core system', 'Main program on which daily business runs'],
    ['Sensor', 'Device that measures and reports a value'],
    ['Road map', 'Plan of which step comes when'],
    ['First mover', 'Firm that enters a new field before the others'],
    ['Agility', 'Ability to react quickly to change'],
    ['Pilot', 'Small trial before the large step'],
    ['Chief digital officer', 'Head who leads the digital change of a firm'],
  ],
  hints: ['Begin with the pairs you know and strike them out.'],
});

export const LAYERS = ['Data aggregation', 'Data management', 'Workflow automation', 'Process component', 'Platform interface integration', 'End-to-end processing', 'Front-end software'] as const;
const LETTERS = ['A', 'B', 'C', 'D'] as const;
const order = computedTextTemplate({
  id: 'S15.order-of-the-layers',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    // Four of the seven layers, printed in mixed order. The options are orders of the letters.
    const shown = rng.shuffle([...LAYERS]).slice(0, 4);
    const at = (l: string) => LAYERS.indexOf(l as (typeof LAYERS)[number]);
    const right = [...shown].sort((a, b) => at(a) - at(b));
    const text = (xs: readonly string[]) => xs.map((x) => LETTERS[(shown as string[]).indexOf(x)]).join(', ');
    if (text(right) === 'A, B, C, D') return null;
    const swap = (i: number, j: number) => {
      const x: string[] = [...right];
      [x[i], x[j]] = [x[j] as string, x[i] as string];
      return x;
    };
    const wrong = (i: number, j: number, key?: true) => err(text(swap(i, j)), `Exchanged “${right[i]}” and “${right[j]}”.`, `${right[i]} comes before ${(right[j] as string).toLowerCase()}. The order runs from raw data to the user’s screen.`, key);
    return {
      text: `Put these layers of digital transformation in order, from the first to the last:\n\n${shown.map((s, i) => `${LETTERS[i]}. ${s}`).join('\n')}`,
      hints: ['It begins with raw data and ends with what the user sees.'],
      working: [
        { title: 'All seven layers', text: LAYERS.map((l, i) => `${i + 1} ${l.toLowerCase()}`).join(', ') },
        { title: 'Here', text: right.map((r) => `${LETTERS[shown.indexOf(r)]} (${at(r) + 1})`).join(', ') },
      ],
      explanation: `The right order is ${right.map((r) => r.toLowerCase()).join(', ')}. First data are gathered and put in order, then the work is run by software and joined with the core systems, and at last the users get it on their devices.`,
      correct: text(right),
      errors: [wrong(1, 2, true), ...rng.shuffle([wrong(0, 1), wrong(2, 3), wrong(0, 3)]).slice(0, 2)],
    };
  },
  check: (q: McqQuestion) => {
    const lines = [...q.prompt.text.matchAll(/^([A-D])\. (.+)$/gm)].map((m) => [m[1] as string, LAYERS.indexOf(m[2] as (typeof LAYERS)[number])] as const);
    return [...lines].sort((a, b) => a[1] - b[1]).map((l) => l[0]).join(', ');
  },
});

export const TF_BANK: Fact[] = [
  fact('A digital strategy is the plan for using data and technology for the aims of the firm.', 'A digital strategy is the list of all computers in the firm.', 'It chooses where technology is to help and what comes first.'),
  fact('Digital strategy and digital transformation differ in scope.', 'Digital strategy and digital transformation mean exactly the same.', 'The first is about technology for the business. The second changes the whole firm with its people.'),
  fact('A digital strategy is a part of the transformation of a firm.', 'A digital strategy makes sense only after the transformation is over.', 'It makes sure that technology is brought in for a purpose.'),
  fact('Digital plans usually work with short steps and measurable aims.', 'Digital plans should fix every detail for the next ten years.', 'Technology moves quickly, so plans are renewed from month to month.'),
  fact('Each department tends to see something else in “digital”.', 'All departments see the same thing in “digital”.', 'Marketing thinks of social media, operations of data, finance of online income. A common picture is needed.'),
  fact('A digital strategy needs people from several departments.', 'A digital strategy should be written by the IT department in secret.', 'Customers meet the firm as a whole and not one department.'),
  fact('A good start is to ask where the value chain of the firm could be attacked.', 'A good start is to buy the same tools as the largest rival.', 'Where newcomers could do a step better or more cheaply, action is most urgent.'),
  fact('A firm must decide what to do itself and what to buy from outside.', 'A firm must write all its software itself.', 'Not every service has to be made in-house, and some need tailoring.'),
  fact('Digital technology can bring customers within reach who were too costly to serve.', 'Digital technology can only make present customers a little happier.', 'If handling a small loan costs next to nothing, street sellers can borrow too.'),
  fact('Digital technology can force a firm to give up a line of business.', 'Digital technology leaves the choice of businesses untouched.', 'Phones took the place of cheap cameras and torches.'),
  fact('Technology should strengthen what sets a firm apart.', 'Technology should make a firm as similar to its rivals as possible.', 'Tools that everyone can buy are no advantage by themselves.'),
  fact('A leader for digital change needs influence as wide as the task.', 'A leader for digital change needs no influence on other departments.', 'Without it, the departments will not go along.'),
];
const tf = tfTemplate({ id: 'S15.tf-digital-strategy', conceptId: 'c2', difficulty: 'medium', facts: TF_BANK, hints: ['Does the statement put the aims of the business first?'] });
const strategyFacts = factTemplate({ id: 'S15.true-of-digital-strategy', conceptId: 'c3', difficulty: 'medium', about: 'digital strategy', facts: TF_BANK, hints: ['The aims of the business come first, and technology serves them.'] });

export const stageTemplates: Template[] = atTwoMarks([stages, digital, pairPick, areas, words, questions, layers, strategyFacts, tf, order, digitalStatements]);
