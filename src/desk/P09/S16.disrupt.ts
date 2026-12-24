/** S16.d2: a newcomer pushes an old trade aside: what happens and how to answer; then frugal innovation, big data, or levels of AI. */
import { sceneUnit, type Part } from './S01.kit';

interface Trade {
  name: string;
  opening: string;
  /** What makes the old trade superfluous; why the firm looked away; its strength; a new model; a first trial. */
  shift: string;
  blind: string;
  strength: string;
  model: string;
  kind: string;
  trial: string;
  /** Frugal product: people, need, what is left out. */
  people: string;
  need: string;
  leave: string;
  /** Big data here: many kinds; quick or uneven; use. */
  kinds: string;
  quick: string;
  use: string;
  /** Tasks for narrow AI; what stays with people. */
  narrow: string;
  human: string;
}

const TRADES: Trade[] = [
  {
    name: 'Suryoday Tools', opening: 'Suryoday Tools has sold drills, saws and mixers to homes for 50 years. For two years an app has let neighbours lend each other tools by the hour. Sales have fallen by a third. “People want to own things,” says the owner. “Our dealers are content, and we earn well with the large models.” The firm has 60 workshops, and its fitters know every machine.',
    shift: 'most homes need a drill for one hour a year, and the app gives them that hour without the purchase', blind: 'the owner listened to content dealers and to the profit on large models', strength: '60 workshops and fitters who know every machine', model: 'hire of sound, serviced tools by the hour, with advice', kind: 'pay for use instead of purchase', trial: 'hire from three workshops in one city for three months',
    people: 'carpenters in villages with little money and long power cuts', need: 'to bore holes reliably and cheaply', leave: 'a small hand-driven drill without lamp, case or six speeds, which any smith can repair', kinds: 'hire times, repair reports, photographs of damage and messages from customers', quick: 'on fine weekends, requests arrive by the minute, and on rainy ones there are none', use: 'which tools should stand ready in which workshop on which day', narrow: 'forecast the demand for each tool by weather and season', human: 'whether the firm should give up the sale of drills',
  },
  {
    name: 'Rajhans Guides', opening: 'Rajhans Guides has printed travel guides for 40 years. Travellers now look up routes, prices and pictures on the phone, free and up to date. The print run has halved. “Our readers praise us in every letter,” says the head. “And the thick volumes still earn the most.” The firm has 120 authors who live in the places they describe.',
    shift: 'the phone gives routes and prices free of charge and fresh each day, which no printed page can do', blind: 'the head trusted the praise of old readers and the profit on thick volumes', strength: '120 authors who live in the places they describe', model: 'a page on which travellers book walks and talks with these authors, for a fee on each booking', kind: 'a platform that brings travellers and local guides together', trial: 'walks with five authors in one town for a season',
    people: 'young people who travel with very little money', need: 'to find a safe bed, food and a bus', leave: 'a single folded sheet for each town, without glossy pictures or history', kinds: 'searches, reviews, photographs and positions of phones', quick: 'on the eve of a festival, searches for one town rise a hundredfold within hours', use: 'which town will be asked for next, so that guides can be found in time', narrow: 'translate the walks into other languages', human: 'which places are too fragile for more visitors',
  },
  {
    name: 'Kamal Studios', opening: 'Kamal Studios runs 80 shops that take portraits and print pictures. Phones take good pictures today, and nearly nobody has them printed. Two shops in three make a loss. “A real photograph needs a real camera,” says the founder. “At weddings we earn as before.” The studios have the best light technicians of the state and a good name with families.',
    shift: 'everyone carries a good camera in the pocket and looks at pictures on the screen', blind: 'the founder judged by the quality of the camera and by the income from weddings', strength: 'the best light technicians and a good name with families', model: 'studios with ready light, hired by the hour by people who film themselves for work', kind: 'pay for use instead of finished pictures', trial: 'two of the shops that make a loss, turned into studios for hire for six months',
    people: 'small traders in markets who want to show their goods online', need: 'to take a clear picture of their goods', leave: 'a folding box of white card with one lamp, without a camera, as the phone is there', kinds: 'pictures, booking times, ratings and short films', quick: 'before a festival, bookings come in ten times as quickly as usual', use: 'at which hour and in which shop light and staff are needed', narrow: 'remove shadows and sort thousands of pictures by quality', human: 'which picture tells the story of a family',
  },
  {
    name: 'Prabhat Coaching', opening: 'Prabhat Coaching teaches pupils for entrance exams in 45 rented halls. An app offers recorded lessons by famous teachers for a twentieth of the fee. In a year a quarter of the pupils have left. “Learning needs a hall and a teacher,” says the director. “Our results are the best ever.” Its teachers are known for finding out in ten minutes what a pupil has not understood.',
    shift: 'a lesson recorded once can be shown to lakhs of pupils at almost no further cost', blind: 'the director looked at good results and not at those who no longer came', strength: 'teachers who find out in ten minutes what a pupil has not understood', model: 'short single talks by screen for pupils who learn with any app, paid by the talk', kind: 'pay for use instead of a yearly fee', trial: 'one subject with six teachers for one term',
    people: 'pupils in villages who share one old phone', need: 'to practise with tasks and to learn from mistakes', leave: 'tasks and hints by plain text message, without films or an app', kinds: 'answers, times, spoken questions and pictures of handwritten work', quick: 'in the week before an exam, questions pour in day and night', use: 'which mistake a pupil will probably make next and which task helps', narrow: 'correct tasks with short answers and point out gaps', human: 'how to give courage to a pupil who wants to give up',
  },
  {
    name: 'Garuda Taxis', opening: 'Garuda Taxis has run 500 cars in one city since 1980. Newcomers without a single car of their own connect riders and drivers by app: price known beforehand, map, payment by phone. Garuda has lost 40% of its trips. “Our riders ring us, as they always have,” says the manager. “The airport trips bring good money.” Its drivers are trained and know every lane.',
    shift: 'the app firms offer a known price, a short wait and easy payment without owning a car', blind: 'the manager looked at faithful callers and at the income from the airport', strength: '500 trained drivers who know every lane', model: 'safe rides for old people, children and patients, booked by app with the driver’s name', kind: 'a service of its own that the platforms do not offer', trial: 'rides to two hospitals for four months',
    people: 'workers on the edge of the city who can pay very little', need: 'to reach the works on time each day', leave: 'a shared van on a fixed line with a seat for ₹ 10, without door-to-door service', kinds: 'positions, times, ratings and recorded calls', quick: 'when rain sets in, requests treble within ten minutes', use: 'where cars should wait before the rain begins', narrow: 'work out the quickest way through the traffic', human: 'how a driver should treat a frightened child',
  },
  {
    name: 'Varsha Finance', opening: 'Varsha Finance has lent money to small shops for 30 years, through 110 branches and thick files. New lenders without branches decide by phone in five minutes from data that borrowers release. Varsha needs twelve days and has lost half of its new customers. “Haste makes bad loans,” says the chairperson. “Our old customers are loyal.” Its clerks know the traders in each market in person.',
    shift: 'lending by phone gives a trader the money on the morning when the goods arrive', blind: 'the chairperson looked at loyal old customers and at past care', strength: 'clerks who know the traders in each market in person', model: 'small loans in an hour, where data are joined with the word of the local clerk', kind: 'fintech joined with personal knowledge', trial: 'loans up to a small limit in four markets for six months',
    people: 'street sellers who need ₹ 500 for a day', need: 'to buy goods in the morning and repay in the evening', leave: 'a loan by plain phone with a single question, without forms or a branch', kinds: 'payments, bills, phone records that borrowers release, and notes of the clerks', quick: 'on market days, requests come in by the second before seven in the morning', use: 'who will be able to repay and how large a loan does no harm', narrow: 'spot payments that look like fraud', human: 'whether a family in need should be given more time',
  },
];

const answer = (t: Trade): Part => ({
  ask: `(a) Explain why the newcomers are disruptive for ${t.name}, why the firm did not see it in time, and how it should answer: with which new model and which first step? (4 marks)`,
  title: '(a) An old trade is pushed aside',
  points: [
    `**Why disruptive?** The newcomers do not make the old product a little better. They make it superfluous for many customers. Here ${t.shift}.`,
    `**Why overlooked?** Success with the old model blinds a firm. Its best customers and its own figures speak for going on as before. Here ${t.blind}.`,
    `**New model.** The answer should rest on what the newcomers lack. The firm has ${t.strength}. With them it could offer ${t.model}. That is ${t.kind}.`,
    `**First step.** A small trial shows mistakes while they are cheap: ${t.trial}. A small team with rules of its own should run it, even if it takes customers from the old business.`,
  ],
  guide: ['Disruption explained with the case, not mere improvement', 'Blindness through success, with evidence from the case', 'New model that rests on the strength of the firm', 'Small trial with a team of its own, and willingness to compete with oneself'],
});

const frugal = (t: Trade): Part => ({
  ask: `(b) What is frugal innovation? Design such an offer from ${t.name} for ${t.people}. (3 marks)`,
  title: '(b) Much with few means',
  points: [
    '**Meaning.** Frugal innovation solves a problem with few means and at a low price. It is not a poor copy of a dear product but begins with the need, and it often arises just because means are scarce.',
    `**Need.** The first question is what these people really want to achieve. For ${t.people}, it is ${t.need}.`,
    `**Offer.** All that does not serve this need is left out. This could be ${t.leave}. It has to be reliable, cheap and easy to look after.`,
  ],
  guide: ['Frugal innovation: few means, low price, starts from the need', 'Need of the group named', 'Fitting offer, with what is left out'],
});

const data = (t: Trade): Part => ({
  ask: `(b) The new model of ${t.name} will create big data. Explain by three features what is special about them, and say what they could be used for. (3 marks)`,
  title: '(b) Big data in the new model',
  points: [
    `**Volume and variety.** The amount goes beyond ordinary tables, and the kinds are mixed. Here these are ${t.kinds}. Some have a fixed form, others, such as speech or pictures, have none.`,
    `**Velocity and variability.** Data arrive quickly and unevenly. Here ${t.quick}. They are of use only if they are processed at once and if the changing pattern is understood.`,
    `**Use.** Analysis can show ${t.use}. The firm must ask customers for consent, protect the data and keep only what it needs.`,
  ],
  guide: ['Volume and variety, with kinds of data from the case', 'Velocity or variability, with an example', 'A use for the firm, with care for the data'],
});

const ai = (t: Trade): Part => ({
  ask: `(b) Distinguish the three levels of artificial intelligence. Which task at ${t.name} could it take over, and which decision should stay with people? (3 marks)`,
  title: '(b) Artificial intelligence and people',
  points: [
    '**Three levels.** Narrow AI masters one field, often better than people. General AI would understand and act in all fields as a human does. Super AI would be far beyond the best human minds in practically every field.',
    `**A task for narrow AI.** Here it could ${t.narrow}. For this it learns from many examples, and it improves with each marked mistake. In other fields it is helpless.`,
    `**What stays with people.** Questions of values and of responsibility should not be left to a machine. An example here is ${t.human}. AI can deliver facts for it, but someone has to answer for the result.`,
  ],
  guide: ['Narrow, general and super AI distinguished', 'Fitting task in one field, learnt from examples', 'Decision that stays with people, with a reason'],
});

export const disruptUnit = sceneUnit<Trade>('S16', 2, {
  title: 'An old trade is pushed aside',
  asks: 'Why newcomers are disruptive, why the firm did not see it and how it should answer, then three points on frugal innovation, on big data or on artificial intelligence',
  scenes: TRADES,
  opening: (t) => t.opening,
  first: answer,
  seconds: [frugal, data, ai],
  own: (t) => [t.shift, t.blind, t.strength, t.trial],
  watch: [
    'Disruption is more than strong competition: the old product itself becomes superfluous for many.',
    'Do not advise a mere copy of the newcomer. The answer should rest on a strength of the firm.',
    'Name a first step that is small and can be measured.',
  ],
});
