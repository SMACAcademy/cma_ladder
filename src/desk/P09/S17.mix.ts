/** S17.d2: a plan of channels for a firm along the journey of the buyer; then influencer or affiliate, SEO or pay-per-click, or mail and phone. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** The buyer's question or help at each stage. */
  aware: string;
  consider: string;
  decide: string;
  after: string;
  /** Influencer, affiliate, danger. */
  person: string;
  partner: string;
  danger: string;
  /** Search words; what to improve for SEO; when PPC. */
  words: string;
  seo: string;
  soon: string;
  /** Mail, notice, limit. */
  mail: string;
  notice: string;
  nuisance: string;
}

/** Ends a sentence, unless a quotation has already done so. */
const stop = (s: string) => (/[.?!]”$/.test(s) ? s : `${s}.`);

const FIRMS: Firm[] = [
  {
    name: 'Bansuri Bicycles', opening: 'Bansuri Bicycles builds bicycles with electric support for the way to work. So far it has only put a price list online: “From ₹ 38,000”. Hardly anyone stays on the page for longer than ten seconds. Many people in the cities complain about traffic but do not know that such bicycles exist. The firm has 900 buyers, whose mail addresses it has never used.',
    aware: 'a short film on two people on the same way to work, one in the traffic jam and one on the cycle path', consider: 'a comparison of bus, scooter and electric bicycle by time and cost for a month', decide: 'a test ride, reviews by buyers and the guarantee on the battery', after: 'tips on caring for the battery and a reminder of the first service',
    person: 'a doctor who cycles to the clinic each day and whose readers trust the advice', partner: 'a page that compares ways to work and gets 3% of each sale', danger: 'a partner might promise a range that no battery reaches', words: '“electric bicycle for the way to work”', seo: 'quick pages for the phone and a clear answer to the question of the range', soon: 'in the week in which the fares of the buses go up', mail: 'a letter before the rains on how to protect the battery', notice: 'a notice in the app when the service is due', nuisance: 'a daily notice on the weather would soon annoy people',
  },
  {
    name: 'Nirmal Dal Mills', opening: 'Nirmal Dal Mills sells pulses without additives online. It pays for banners with the words “Buy now, 20% off”. Many click, few buy, and when the offer ends, no one comes. Young families want to eat better but do not know what to cook from pulses on a weekday evening. The firm has cooks with ideas, and 6,000 people get its monthly price list by mail.',
    aware: 'an article: “Why am I hungry again two hours after dinner?”', consider: 'a plan for five evenings that compares quick dishes by time, cost and protein', decide: 'a trial box with five kinds and the recipe for each', after: 'a new recipe each month for what is still in the cupboard',
    person: 'a cook who shows family meals in 20 minutes', partner: 'a page with recipes that gets 5% of each box ordered through it', danger: 'a partner might claim that pulses cure diseases', words: '“quick dinner with pulses”', seo: 'recipes with clear steps and pictures that load quickly', soon: 'in the first week of a new product', mail: 'a letter with recipes for the kinds that the reader has bought', notice: 'a text message when the parcel will arrive', nuisance: 'three offers a week would drive readers off the list',
  },
  {
    name: 'Roshni Solar', opening: 'Roshni Solar puts solar panels on the roofs of homes. Its sellers ring strangers in the evening, and most of them hang up at once. Those who are interested need months to decide, as a system costs ₹ 1.8 lakh. They ask about cost, roof, repairs and bad weather. The firm has 2,500 satisfied customers whom no one ever asks for anything.',
    aware: 'a small calculator: “What will my power bill be in ten years?”', consider: 'a guide on when a roof is suitable and what buying, hiring or waiting would cost', decide: 'a visit to the roof with a fixed offer, and talks with customers in the same street', after: 'a yearly report on the power gained and a request for a recommendation',
    person: 'an engineer whose films on repairs at home thousands follow', partner: 'a page on saving power that gets a fixed sum for each system sold', danger: 'a partner might promise state money that is no longer paid', words: '“solar panels on an old roof”', seo: 'a page of its own for each question of buyers, with figures and drawings', soon: 'when a competitor in the town gives up and its customers look for a new firm', mail: 'a series of five letters that each answer one question', notice: 'a text message to confirm the visit to the roof', nuisance: 'calls to people who never asked for them do harm to the name',
  },
  {
    name: 'Tala Dance School', opening: 'Tala Dance School has halls in three districts. On its network page it posts prices and holidays. The 1,200 followers are nearly all pupils already. Beginners write in forums that they have no sense of rhythm and would feel foolish. The school’s teachers are known for making anyone dance within an hour, but no one outside knows it.',
    aware: 'a film: “I have two left feet”, with a beginner in the first hour', consider: 'a comparison of dances: which one suits which age, music and fitness', decide: 'a trial hour for little money and the voices of other beginners', after: 'a small film of each week’s steps for practice at home',
    person: 'a bus driver from the town who learns to dance and tells followers about it', partner: 'an events page that gets a commission for each course booked', danger: 'a partner might promise a stage career after ten hours', words: '“dance course for beginners near me”', seo: 'a page for each district with times, way and pictures of the hall', soon: 'in the two weeks before a new course begins', mail: 'a letter to former pupils on the course that comes after their last one', notice: 'a notice an hour before the course if the hall has changed', nuisance: 'a notice for each course in all three districts would be a nuisance',
  },
  {
    name: 'Kesar Optics', opening: 'Kesar Optics makes glasses and hearing aids and has 14 shops. It has paid a film star for an ad that was shown 30 lakh times. In the shops, nothing changed. Many people do not notice for years that they hear badly. When they do notice it, they fear the cost and the look. The firm’s staff can explain hearing aids better than anyone, but do so only in the shop.',
    aware: 'a hearing test of two minutes on the phone', consider: 'films on what hearing aids look like today and what they can and cannot do', decide: 'a trial for two weeks and a clear price without small print', after: 'help with setting the device and a reminder of new batteries',
    person: 'a retired music teacher who tells openly about hearing with an aid', partner: 'a page for older people that gets a commission for each device kept', danger: 'a partner might promise hearing as in youth', words: '“why do I not follow talks in a restaurant”', seo: 'large print, simple words and pages that also work on old phones', soon: 'when a new shop opens in a town', mail: 'a letter after three months that asks how the device is working', notice: 'a text message on the day before a hearing test', nuisance: 'daily offers of batteries would disturb people',
  },
  {
    name: 'Van Toys', opening: 'Van Toys makes toys of wood. It sends the same letter with all 300 toys to every address each week. More and more people leave the list. In the search for wooden toys it stands at place 45. Parents ask themselves which toy a child of two really needs and whether the paint is safe. The firm tests its paint more strictly than it has to, but does not mention it.',
    aware: 'an article: “Why does my child play with the box and not with the toy?”', consider: 'a guide on which play suits which age, with or without a purchase', decide: 'the test report on the paint and pictures by other parents', after: 'ideas for new games with the same blocks',
    person: 'a kindergarten teacher whose tips many parents read', partner: 'a page for new parents that gets 6% of each order', danger: 'a partner might claim that the blocks make children clever', words: '“safe wooden toys for a child of two”', seo: 'fewer pages with clear titles, ordered by age, that load at once', soon: 'in the weeks before the festival of lights', mail: 'a letter by the age of the child, with three ideas instead of 300 toys', notice: 'a text message when a toy asked for is back in stock', nuisance: 'the weekly letter to all has already driven people off the list',
  },
];

const journey = (f: Firm): Part => ({
  ask: `(a) Explain content marketing along the journey of the buyer. For each stage and for the time after the purchase, propose a fitting piece of content for ${f.name}. (4 marks)`,
  title: '(a) Content for each stage',
  points: [
    `**Awareness.** People notice a need and do not yet look for a product. Content should show the problem and not the price. For ${f.name}, this could be ${stop(f.aware)}`,
    `**Consideration.** The need is known, and different ways to meet it are weighed up. Content should compare honestly. A fitting piece is ${f.consider}.`,
    `**Decision.** One product and one seller are chosen. Now proof and an easy last step help. Here this could be ${f.decide}.`,
    `**After the purchase.** Whoever is looked after comes back and tells others, and this costs less than winning strangers. Good examples are ${f.after}.`,
  ],
  guide: ['Awareness: need noticed, with content that is not an offer', 'Consideration: ways compared, with a fitting piece', 'Decision: proof or trial, with a fitting piece', 'After the purchase: care that brings people back'],
});

const others = (f: Firm): Part => ({
  ask: `(b) Distinguish influencer marketing and affiliate marketing, and propose a partner of each kind for ${f.name}. Which danger do they have in common, and how can it be reduced? (3 marks)`,
  title: '(b) When others speak for the firm',
  points: [
    `**Influencer.** A person whom many follow and trust speaks for the product, usually for a fee. What is bought is trust. Person and brand must fit, and it must be said that it is paid for. Here this could be ${f.person}.`,
    `**Affiliate.** Outside partners get a commission for each sale that can be traced to them by a link or code. Without a sale, there is no cost. Here this could be ${f.partner}.`,
    `**Common danger.** The good name of the firm lies partly in other hands. Here ${f.danger}. Clear rules on what may be said, regular checks and a right to end the contract reduce the danger.`,
  ],
  guide: ['Influencer: trust of followers, with a fitting person', 'Affiliate: commission by sale, with a fitting partner', 'Danger for the good name, with rules and checks'],
});

const search = (f: Firm): Part => ({
  ask: `(b) People type words into a search engine. Explain the two ways in which ${f.name} can be found there, and say when each of them is better. (3 marks)`,
  title: '(b) Being found',
  points: [
    `**Search engine optimisation.** The firm’s own pages are improved so that they rise in the unpaid results, for example for ${f.words}. Here this calls for ${f.seo}. It takes months, but then brings visitors without a fee for each click.`,
    '**Pay-per-click.** The firm bids for a word, its ad appears at a paid place, and each click costs a fee, even if nobody buys. It works from the first day and stops when the money stops.',
    `**When which?** For lasting questions, optimisation is better, together with useful content. For a short time, paid clicks are better, for example ${f.soon}. Many firms begin with paid clicks and lower them as their pages rise.`,
  ],
  guide: ['SEO: unpaid results, own pages improved, slow but lasting', 'PPC: bid, fee for each click, at once but only while paid', 'Choice by time and aim, with an example from the case'],
});

const directly = (f: Firm): Part => ({
  ask: `(b) How can ${f.name} use email and mobile marketing for people it already knows? Give an example of each, and name two rules that keep people from being annoyed. (3 marks)`,
  title: '(b) Mail and phone',
  points: [
    `**Email.** Letters go to a list of people who know the firm. They are cheap and can take up what each person has bought or looked at. Here this could be ${f.mail}.`,
    `**Mobile.** Text messages, push notices and apps reach people at once and at the right moment or place. Here this could be ${f.notice}.`,
    `**Two rules.** First, only those who have agreed get messages, and leaving is easy. Secondly, a message must be of use and must not come too often. Here ${f.nuisance}.`,
  ],
  guide: ['Email: known people, fitted to the person, with an example', 'Mobile: moment or place, with an example', 'Consent and easy leaving; useful and not too often'],
});

export const mixUnit = sceneUnit<Firm>('S17', 2, {
  title: 'Content along the journey of the buyer',
  asks: 'Content for awareness, consideration, decision and the time after the purchase, then three points on influencers and affiliates, on the two ways to be found in a search or on mail and phone',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: journey,
  seconds: [others, search, directly],
  own: (f) => [f.aware, f.consider, f.decide, f.after],
  watch: [
    'Do not offer a product to people who have only just noticed a need.',
    'An affiliate is paid by the sale, and a paid search ad by the click. Do not mix them up.',
    'Give an example from the case for each point.',
  ],
});
