/** S17.d3: four uses of a social network for one firm; then digital and older advertising compared, dangers, or several channels joined. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** Four uses of a network. */
  post: string;
  group: string;
  answer: string;
  listen: string;
  /** The older way of advertising and what stays unknown with it. */
  old: string;
  unknown: string;
  talk: string;
  /** Dangers. */
  blame: string;
  promise: string;
  leave: string;
  /** Joined channels: first contact, page, later contact. */
  first: string;
  page: string;
  later: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Champa Soaps', opening: 'Champa Soaps makes soap from flowers. It puts up posters along the main road and has no idea who looks at them. On its network page there is one picture from three years ago. Below it, forty people have asked whether the soap suits babies, and nobody has replied. A young aunt in the firm says: “They are all standing at our door, and we do not open.”',
    post: 'short films show how petals become soap', group: 'an ad goes only to parents of small children in the three towns with shops', answer: 'the question whether the soap suits babies is answered the same day for all to read', listen: 'followers choose between rose and jasmine for the next kind',
    old: 'posters on the main road', unknown: 'how many of those who drive past are parents, or whether one of them ever bought', talk: 'forty people can ask about babies and get an answer',
    blame: 'a customer posts a picture of a red hand', promise: 'a partner might write that the soap heals skin diseases', leave: 'the network could change its rules, and the page would hardly be shown any more',
    first: 'a film of the petals makes people curious', page: 'it says for which skin each soap is made and offers a small trial piece', later: 'whoever has agreed gets a letter when the piece should be used up',
  },
  {
    name: 'Vetri Cycles', opening: 'Vetri Cycles repairs and rents out bicycles. It pays for a large ad in the newspaper each Sunday. The network page is looked after by “whoever has time”, and so by nobody. A cyclist has praised the shop in a long post, and another has complained about a loose brake. The firm has noticed neither.',
    post: 'a mechanic shows each week how to mend something at home', group: 'an ad goes to people of 20 to 40 who live within five kilometres and like cycling', answer: 'the person with the loose brake gets an apology and a date on the same day', listen: 'cyclists vote on the route of the next common ride',
    old: 'an ad in the Sunday newspaper', unknown: 'who has seen it, and whether anyone came because of it', talk: 'the cyclist who praised the shop can be thanked, and others read along',
    blame: 'the complaint about the loose brake is shared a hundred times', promise: 'a paid cyclist might claim that these brakes never fail', leave: 'cyclists could move on to another network within a year',
    first: 'a film on mending a tyre brings in people who have never heard of the shop', page: 'it shows prices and free dates and allows booking at once', later: 'a text message reminds customers of the yearly check, if they have agreed',
  },
  {
    name: 'Ilango Tuition', opening: 'Ilango Tuition gives lessons in small groups. It hands out 20,000 leaflets a year at school gates. Most of them lie on the pavement an hour later. The teachers explain hard sums wonderfully, but only those who have already paid can hear them. Parents exchange their views on tuition in a network group. The school does not take part.',
    post: 'a teacher explains one hard sum in two minutes', group: 'an ad goes to parents of children in classes nine and ten in the suburb', answer: 'parents who ask about fees and dates get a friendly reply that others can read as well', listen: 'pupils are asked which chapter gives them the most trouble',
    old: 'leaflets at the school gate', unknown: 'how many were read, or whether they brought a single pupil', talk: 'parents can ask before they decide, and the teacher can ask back',
    blame: 'a parent writes that a class was cancelled twice', promise: 'someone could promise that every pupil will pass', leave: 'the group of the parents belongs to others, who can close it at any time',
    first: 'a two-minute film on a hard sum is passed on among pupils', page: 'it offers a free trial lesson and names the groups that have places', later: 'parents who have agreed get a mail before the next term',
  },
  {
    name: 'Sagar Homestays', opening: 'Sagar Homestays lets rooms with families by the sea. It used to pay for a line in a printed travel guide. Guests post wonderful pictures of the breakfast, though always without the name of the house. In a forum someone asks for a quiet place with children, and only the rivals answer. The families would love to tell stories but do not know where.',
    post: 'each week another family shows its kitchen, its boat or its garden', group: 'an ad goes to people with small children in the cities from which a train runs to the sea', answer: 'the person who looks for a quiet place gets a kind reply with a proposal', listen: 'guests say what they missed, and the families add it',
    old: 'a line in a printed travel guide', unknown: 'who has read it, and whether a guest came because of it', talk: 'a guest can ask whether the sea is shallow, and the family answers in person',
    blame: 'a guest posts a picture of a dirty bathroom', promise: 'a paid traveller might praise a pool that does not exist', leave: 'the network could put the page out of sight unless the firm pays more',
    first: 'the pictures of guests, with their consent and with the name of the house, awaken a longing', page: 'it shows free rooms, prices and the way from the station', later: 'former guests who have agreed get a letter before the school holidays',
  },
  {
    name: 'Mitra Repairs', opening: 'Mitra Repairs mends washing machines and refrigerators. It has its number painted on forty walls. When a machine floods the kitchen, hardly anyone thinks of a wall. On the network people post pictures of puddles and ask for help. Neighbours name whoever comes to their mind. Mitra’s fitters are quick and clean, but nobody has ever written it down.',
    post: 'a fitter shows what to do in the first five minutes after a leak', group: 'an ad goes to households in the four districts that the fitters can reach within an hour', answer: 'someone with a puddle in the kitchen gets a first tip at once and an offer to come', listen: 'the firm notices which make of machine is complained of most and stocks its parts',
    old: 'numbers painted on walls', unknown: 'how many people saw them, or which wall ever brought a call', talk: 'someone in trouble can send a picture, and the fitter can say what is needed',
    blame: 'a customer writes that the fitter came two hours late', promise: 'someone could promise a repair within ten minutes', leave: 'the neighbours’ group could forbid firms to post',
    first: 'the film on the first five minutes is saved and passed on', page: 'it names prices, districts and the next free hour', later: 'customers who have agreed get a message when the filter should be cleaned',
  },
  {
    name: 'Kalpa Theatre', opening: 'Kalpa Theatre plays for children. It buys time on local radio. The hall is full on Sundays and half empty on Fridays. Parents film the applause and post it. The theatre has 9,000 followers, to whom it shows nothing but the dates of its plays. Under one of them, a mother has asked whether the wolf is too frightening for a child of four. The question is five weeks old.',
    post: 'the makers of the masks show how the wolf gets its teeth', group: 'an ad for Fridays goes to parents who live near the hall', answer: 'the question about the wolf is answered at once, with an honest word on the age', listen: 'children choose which tale will be played next year',
    old: 'advertising on local radio', unknown: 'how many of the listeners have children, or came because of it', talk: 'parents can ask about the wolf, and the theatre can ask what children like',
    blame: 'a father writes that the hall was too hot', promise: 'a paid blogger might praise a play without having seen it', leave: 'young parents might soon use another network altogether',
    first: 'the film about the teeth of the wolf makes children curious', page: 'it shows the free seats for Friday and sells them in three steps', later: 'families who have agreed get a mail when a play for the next age begins',
  },
];

const uses = (f: Firm): Part => ({
  ask: `(a) Show four ways in which ${f.name} could use a social network for its marketing, and say for each whether the space is paid for or not. (4 marks)`,
  title: '(a) Four uses of a social network',
  points: [
    `**Own posts (organic).** The firm shows something of interest on its own page. The space costs nothing, but the work does, and at first only followers see it. Here ${f.post}.`,
    `**Ads for a chosen group (paid).** The firm pays the network to show an ad to people chosen by features such as place, age or interests. So little money is wasted. Here ${f.group}.`,
    `**Service in public (organic).** Questions and complaints are answered where all can read along. This wins the trust of those who are only looking. Here ${f.answer}.`,
    `**Listening and taking part (organic).** Votes and comments show what people want, and those who have had a say feel attached to the firm. Here ${f.listen}.`,
  ],
  guide: ['Own posts without a fee for space, with an example', 'Paid ad for a chosen group, with an example', 'Public answers to questions, with an example', 'Votes, comments and wishes used, with an example'],
});

const older = (f: Firm): Part => ({
  ask: `(b) Compare digital advertising with the way in which ${f.name} has advertised so far, in three respects. (3 marks)`,
  title: '(b) Digital and older advertising',
  points: [
    `**Choosing the group.** So far the firm has relied on ${f.old}. Everyone gets the same message, whether it concerns them or not. A digital ad can be shown to those only for whom it is meant.`,
    `**Measuring.** With the old way it remains unknown ${f.unknown}. Digital ads show how many people saw them, clicked and bought. So the firm can stop what does not work.`,
    `**Talking.** The old way speaks and cannot listen. On a network both sides can speak: ${f.talk}. The old way still has its place, for example for people who are seldom online.`,
  ],
  guide: ['All people against a chosen group', 'Effect unknown against measured', 'One-way against two-way; a word on where the old way still helps'],
});

const dangers = (f: Firm): Part => ({
  ask: `(b) Name three dangers of marketing on social networks for ${f.name}, with a remedy for each. (3 marks)`,
  title: '(b) Three dangers and their remedies',
  points: [
    `**Blame in public.** A complaint is seen by many at once. Suppose ${f.blame}. Remedy: reply quickly and politely, put the matter right, and never delete honest criticism.`,
    `**Untrue or hidden advertising.** Here ${f.promise}. This falls back on the firm. Remedy: clear rules for partners, a check of what they post, and a plain note that they are paid.`,
    `**Dependence on the network.** The page stands on foreign ground. Here ${f.leave}. Remedy: use more than one channel, and build up a page of one’s own and a list of people who have agreed to get mail.`,
  ],
  guide: ['Public complaint, with a quick and honest reply', 'False or unmarked paid praise, with rules and checks', 'Dependence on one network, with own channels'],
});

const joined = (f: Firm): Part => ({
  ask: `(b) A single channel seldom wins a customer. Show how ${f.name} could join three channels so that a stranger becomes a customer who returns. (3 marks)`,
  title: '(b) Three channels, one way',
  points: [
    `**Social network: be noticed.** Strangers meet the firm for the first time. Here ${f.first}. An offer to buy would come too early at this point.`,
    `**Own page: decide.** A link leads to the firm’s page, which must load quickly and be easy to read on the phone. Here ${f.page}. What the page says must fit what the post has promised.`,
    `**Mail or message: come back.** Those who know the firm can be reached directly and cheaply. Here ${f.later}. All channels should speak with one voice, so that people recognise the firm.`,
  ],
  guide: ['Network arouses interest, with an example', 'Own page leads to the decision, with an example', 'Mail or message with consent brings people back; same message in all channels'],
});

export const socialUnit = sceneUnit<Firm>('S17', 3, {
  title: 'Opening the door on a social network',
  asks: 'Four uses of a social network in a case, then three points on digital and older advertising, on dangers or on joining several channels',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: uses,
  seconds: [older, dangers, joined],
  own: (f) => [f.post, f.group, f.answer, f.listen],
  watch: [
    'A network is a place for talk. A page with nothing but prices wastes it.',
    'Organic means that the space is not paid for. The work still costs time.',
    'Take an example from the case for each point.',
  ],
});
