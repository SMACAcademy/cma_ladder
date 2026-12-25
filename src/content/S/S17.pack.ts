/**
 * S17 Digital and social marketing: the topic pack. The channels (social media, influencers, email, mobile, content,
 * search, affiliates), the journey of the buyer, and the figures from reach to cost per customer.
 * Left out on purpose, as they change: names and shares of platforms, numbers of users, and rules on data and advertising.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { FUNNEL_ALT, funnelPicture } from './S17.drawing';

const T = 'S17';

const concepts: Concept[] = [
  { id: 'c1', title: 'Social media and influencers', oneLiner: 'Speak on a network oneself, paid or organic, or through a person whom others trust.', links: ['c5', 'c6'] },
  { id: 'c2', title: 'Email and mobile marketing', oneLiner: 'Speak directly to people who are known: by letter to a list, or on the phone at the right moment.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Content and the journey of the buyer', oneLiner: 'Useful answers for each stage: awareness, consideration, decision.', links: ['c4'] },
  { id: 'c4', title: 'Being found: SEO and pay-per-click', oneLiner: 'Earn a place in the unpaid results, or hire a place and pay for each click.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Affiliate marketing', oneLiner: 'Outside partners earn a commission for each sale; the good name is partly in their hands.', links: ['c1', 'c7'] },
  { id: 'c6', title: 'Reach, click and conversion rates', oneLiner: 'From people and showings to clicks and buyers, and where people are lost on the way.', links: ['c7'] },
  { id: 'c7', title: 'What a new customer costs', oneLiner: 'All costs ÷ new customers, set against what a customer brings in.', links: ['c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'In the example, the ad was shown 1,00,000 times to 40,000 people, and 2,000 clicked. Why is the click-through rate 2% and not 5%?',
    hints: ['By what does one divide: people or showings?'],
    working: '2,000 ÷ 1,00,000 = 2%. The 5% would be 2,000 ÷ 40,000.',
    explanation: 'The click-through rate is measured by impressions, that is, by how often the ad was shown.',
    choices: [
      ['Because 3% of the clicks were made by mistake', 'Invented a reason.', 'Nothing of the kind is said.', 'key'],
      'Because it is measured by showings and not by people',
      ['Because each person clicked 2.5 times', 'Mixed up clicking and seeing.', 'Each person saw the ad 2.5 times on average.'],
      ['Because only 2% of the visitors bought', 'Mixed it up with the conversion rate.', 'That is 80 ÷ 2,000 = 4%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The potter in the example raises the conversion rate from 4% to 5% by a clearer order form. Costs and clicks stay the same. What does a buyer cost now?',
    hints: ['How many of the 2,000 buy now?'],
    working: '2,000 × 5% = 100 buyers. 24,000 ÷ 100 = ₹ 240',
    explanation: 'The same money now brings 100 buyers in place of 80.',
    choices: [
      ['₹ 300', 'Looked at the price for a click.', 'It is the same, but more of the visitors buy.', 'key'],
      ['₹ 375', 'Turned the effect round.', 'With more buyers, each one costs less.'],
      '₹ 240',
      ['₹ 12', 'Gave the cost of a click.', 'The money must be divided by the buyers.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Many ways to the same customer**',
      'A shop that wants to be known today can choose among many channels. Three questions help to sort them:',
      '- **Who speaks?** The firm itself, a trusted person (influencer), or a partner who earns by each sale (affiliate).',
      '- **To whom?** To strangers (ads, search) or to people who are already known (mailing list, app).',
      '- **What does it cost, and when?** Nothing for the space (**organic**), a fee for the space or the click (**paid**), or a share of the sale (**commission**).',
      '',
      'None of them is always the best. A mailing is cheap but reaches only those on the list. An ad reaches strangers but stops working when the money stops.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a potter counts',
    md: [
      'Nandini sells tea sets of clay for ₹ 1,200. Before advertising, a set brings in a contribution of ₹ 450. An ad on a network costs ₹ 24,000. It reaches 40,000 people, each of whom sees it 2.5 times on average: 1,00,000 impressions.',
      '',
      '- **Click-through rate:** 2,000 clicks ÷ 1,00,000 = 2%',
      '- **Cost per click:** 24,000 ÷ 2,000 = ₹ 12',
      '- **Conversion rate:** 80 buyers ÷ 2,000 clicks = 4%',
      '- **Cost per new customer:** 24,000 ÷ 80 = **₹ 300**',
      '- **Return on ad spend:** 80 × 1,200 ÷ 24,000 = 4',
      '',
      '**Is it worth it?** Yes. Each buyer brings in 450 − 300 = ₹ 150 after advertising, and some will come back.',
      '',
      '**Compare:** a mailing to 1,500 former buyers costs ₹ 3,000 and brings 15 orders, that is ₹ 200 each. It is cheaper but small, and it wins no new people. So Nandini uses both.',
    ].join('\n'),
  },
  { type: 'diagram', svg: funnelPicture(), alt: FUNNEL_ALT },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'The channels side by side',
      head: ['Channel', 'How it works', 'Strong when', 'Take care'],
      rows: [
        ['Social media', 'Own page, answers, paid ads to chosen groups', 'One wants to talk and to be seen', 'Reach alone sells nothing'],
        ['Influencer', 'A trusted person speaks to followers', 'Trust is lacking', 'Person and brand must fit; say that it is paid'],
        ['Email', 'Letters and offers to a list', 'People are known', 'Ask consent; let people leave easily'],
        ['Mobile', 'Text messages, push notices, apps', 'The moment or the place counts', 'Too many notices annoy'],
        ['Content', 'Articles and films that answer questions', 'Buyers have to think it over', 'Takes patience'],
        ['SEO', 'Pages rise in the unpaid results', 'People search for the subject', 'Takes months'],
        ['Pay-per-click', 'Paid place, a fee for each click', 'One must be found at once', 'Clicks without purchase cost too'],
        ['Affiliate', 'Partners get a commission for each sale', 'There is no money for ads in advance', 'Partners can harm the good name'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The journey of the buyer',
    steps: [
      { title: '1. Awareness', md: 'A need is noticed. “Why does my back hurt?” Suits: a helpful article or short film. Too early: a price list.' },
      { title: '2. Consideration', md: 'Ways to meet the need are weighed up. “A chair, a mattress or exercise?” Suits: a comparison, a guide.' },
      { title: '3. Decision', md: 'One product is chosen. “This chair or that one?” Suits: reviews, guarantee, free delivery.' },
      { title: 'And afterwards', md: 'Whoever is looked after comes back and tells others. Suits: tips on use, a reminder, thanks.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why are the figures that shine most often the least useful?**',
      '“Ten lakh impressions!” sounds grand. But a firm lives on neither showings nor clicks. It lives on customers who bring in more than they cost.',
      '',
      'So read the funnel from the bottom to the top. First ask what a customer costs and brings in. If the figure is poor, climb up a step: Do too few visitors buy? Then look at the page. Do too few people click? Then look at the picture or at the group. In this way, the figures show not only that something is wrong but also where.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Paid and organic', 'Paid: the firm pays for the space or the click. Organic: it pays nothing for the space.', 'An ad in the feed; a post on the firm’s own page.', 'Thinking that organic costs nothing at all. It costs working time.'),
  card('c1', 'Influencer marketing', 'A person whom many follow and trust speaks for the product.', 'A cook uses the pan in a film.', 'Going by the number of followers alone.'),
  card('c2', 'Email marketing', 'Letters and offers to people on the firm’s own list.', 'Sowing tips for buyers of seeds.', 'Sending everyone the same letter.'),
  card('c2', 'Mobile marketing', 'Text messages, push notices, apps and pages made for the phone.', '“Tea is ready” when a user walks past.', 'So many notices that people remove the app.'),
  card('c3', 'Content marketing', 'Useful articles and films that answer the questions of buyers.', 'How to treat a damp wall.', 'Putting a price list in place of an answer.'),
  card('c3', 'Journey of the buyer', 'Awareness (need noticed), consideration (ways weighed up), decision (product chosen).', 'Back aches; chair or mattress; this chair.', 'Offering models to someone who has only just noticed the need.'),
  card('c4', 'Search engine optimisation (SEO)', 'Improving pages so that they rise in the unpaid search results.', 'Clear headings, quick pages, useful text.', 'Expecting success within days.'),
  card('c4', 'Pay-per-click (PPC)', 'A paid place for an ad, with a fee for each click.', '₹ 14 for each visitor who comes through the ad.', 'Thinking that the fee is due only for a sale.'),
  card('c4', 'Highest price for a click', 'Contribution of an order × conversion rate × share of orders kept', '₹ 500 × 4% × 90% = ₹ 18', 'Reckoning with the selling price.'),
  card('c5', 'Affiliate marketing', 'Outside partners promote the product and get a commission for each sale they bring.', '6% for a blogger who links to the shop.', 'Leaving partners without rules and checks.'),
  card('c5', 'Banner or commission?', 'Sales at which both cost the same = price of the banner ÷ commission for a sale', '₹ 20,000 ÷ ₹ 100 = 200 sales', 'Reckoning the commission on the margin when it was agreed on the price.'),
  card('c6', 'Reach and impressions', 'Reach: different people. Impressions: number of showings.', '100 people, three times each: reach 100, impressions 300.', 'Using the two as one.'),
  card('c6', 'Click-through rate', 'Clicks ÷ impressions', '2,000 ÷ 1,00,000 = 2%', 'Dividing by the people reached.'),
  card('c6', 'Conversion rate', 'Buyers ÷ clicks (visitors)', '80 ÷ 2,000 = 4%', 'Dividing by the impressions.'),
  card('c7', 'Cost per new customer', 'All costs of the campaign ÷ new customers', '₹ 24,000 ÷ 80 = ₹ 300', 'Leaving out the cost of pictures and text.'),
  card('c7', 'Return on ad spend', 'Sales from the ad ÷ cost of the ad', '₹ 96,000 ÷ ₹ 24,000 = 4', 'Taking any figure above 1 for a profit. The goods cost money too.'),
  card('c7', 'Lead', 'A person who has shown interest and left an address or number.', '100 leads at ₹ 40; 2 of them buy.', 'Comparing channels by leads and not by buyers.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A page on camping links to a shop for tents and gets 7% of whatever its readers buy there. What is this called?',
    hints: ['For what is the page paid?'],
    working: 'An outside partner is paid by the sale.',
    explanation: 'It is affiliate marketing.',
    choices: [
      ['Pay-per-click', 'Overlooked what is paid for.', 'There the fee is due for the click, even if nobody buys.', 'key'],
      ['Search engine optimisation', 'Thought of being found.', 'That improves the firm’s own pages for the unpaid results.'],
      ['Email marketing', 'Thought of letters.', 'No letter is sent here.'],
      'Affiliate marketing',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Imran has just read that dry air in winter can cause a cough. Imran had never thought about it. Which content helps best now?',
    hints: ['At which stage of the journey is Imran?'],
    working: 'A need has only just been noticed: awareness. The next step is to understand it and to learn about ways to meet it.',
    explanation: 'Useful is a piece that explains the need and shows what can be done.',
    choices: [
      ['A table of prices of five air moisteners', 'Jumped to the decision.', 'Imran does not yet know whether a device is needed at all.', 'key'],
      'A film: “How dry is your room, and what helps?”',
      ['A voucher that runs out this evening', 'Pressed for a purchase.', 'Whoever has just noticed a need is not ready to choose.'],
      ['Tips on how to clean the filter', 'Took Imran for a customer.', 'This helps after the purchase.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A shop wants 90 new buyers. In the past, 2% of the showings led to a click (click-through rate), and 3% of those who clicked bought (conversion rate). How often must the ad be shown?',
    hints: ['First the clicks, then the impressions.'],
    working: '3 in 100 clicks lead to a purchase: 90 ÷ 3 × 100 = 3,000 clicks. 2 in 100 showings lead to a click: 3,000 ÷ 2 × 100 = 1,50,000 impressions',
    explanation: 'Of 10,000 showings, 200 lead to a click and 6 to a purchase. For 90 buyers, 15 times as many are needed.',
    choices: [
      ['3,000 times', 'Stopped at the clicks.', 'Only one showing in fifty leads to a click.', 'key'],
      ['1,800 times', 'Added the rates.', '90 ÷ 5%. The two steps follow each other, so their rates are multiplied.'],
      '1,50,000 times',
      ['4,500 times', 'Left out the conversion rate.', '90 ÷ 2%. Not everyone who clicks buys.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Channel P: ₹ 36,000, 4,000 visitors, 3% buy. Channel Q: ₹ 30,000, 1,500 visitors, 8% buy. A buyer brings in ₹ 280 before advertising. What should the firm do?',
    hints: ['How many buyers does each bring, and what does each buyer cost?'],
    working: 'P: 120 buyers, 36,000 ÷ 120 = ₹ 300. Q: 120 buyers, 30,000 ÷ 120 = ₹ 250. Contribution: ₹ 280',
    explanation: 'P loses ₹ 20 with each buyer, and Q gains ₹ 30. The dearer click of Q (₹ 20 against ₹ 9) is worth it.',
    choices: [
      ['Keep P and stop Q, as a visitor costs only ₹ 9 there', 'Went by the price for a visitor.', 'So few of them buy that a buyer costs ₹ 300.', 'key'],
      ['Keep both, as each brings 120 buyers', 'Counted buyers only.', 'With P, each buyer costs more than they bring in.'],
      'Keep Q, and improve or stop P',
      ['Stop both, as a visitor of Q costs ₹ 20', 'Compared a visitor with nothing.', 'What counts is that a buyer of Q costs less than ₹ 280.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'An ad costs ₹ 50,000 and brings sales of ₹ 1,50,000. The goods sold and their delivery cost 70% of the sales. The manager says: “Return on ad spend (sales ÷ cost of the ad) is 3, a splendid result.” What is right?',
    hints: ['What remains of the sales before the ad is paid for?'],
    working: '1,50,000 × 30% = ₹ 45,000 contribution. 45,000 − 50,000 = −₹ 5,000',
    explanation: 'The return of 3 is worked out correctly. But only 30 paise of each rupee of sales are left to pay for the ad. So one rupee of advertising must bring sales of more than 1 ÷ 0.3 = ₹ 3.33 before there is a gain.',
    choices: [
      ['The ad has brought a gain of ₹ 1,00,000', 'Forgot the cost of the goods.', '1,50,000 − 50,000 leaves out the ₹ 1,05,000 for goods and delivery.', 'key'],
      ['The return is not 3 but 0.33', 'Turned the fraction round.', 'Sales ÷ cost of the ad = 3.'],
      ['The ad has brought a gain of ₹ 45,000', 'Forgot the cost of the ad.', '₹ 45,000 is the contribution before the ad is paid for.'],
      'The ad has brought a loss of ₹ 5,000',
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'many ways to one customer',
  cards: 'channels and figures',
  know: { title: 'Know channels and terms', from: ['which-channel', 'pick-paid-or-organic', 'which-stage-of-the-journey', 'match-marketing-words', 'true-of-email-and-mobile'] },
  easy: [1],
  guided: { title: 'Channels and rates, step by step', from: ['which-way-to-be-found', 'click-through-rate', 'which-figure-tells-it', 'which-channel-fits'], hw: [2] },
  first: { title: 'Search, partners and cost', from: ['true-of-content-and-search', 'true-of-affiliates-and-influencers', 'commission-or-fixed-price', 'cost-of-a-new-customer', 'which-way-to-be-found'] },
  second: { title: 'Read the funnel', from: ['which-figure-tells-it', 'people-to-be-reached', 'tf-figures-of-marketing', 'where-the-funnel-leaks', 'best-channel-for-the-money'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Digital marketing', definition: 'Winning and keeping customers through digital channels such as networks, search, mail and apps.' },
  { term: 'Organic reach', definition: 'People who see something without the firm paying for the space.' },
  { term: 'Influencer', definition: 'A person whose followers trust their judgement.' },
  { term: 'Content marketing', definition: 'Winning customers by useful articles, films and answers.' },
  { term: 'Search engine optimisation (SEO)', definition: 'Improving pages so that they rise in the unpaid search results.' },
  { term: 'Pay-per-click (PPC)', definition: 'Advertising in which a fee is due for each click.' },
  { term: 'Affiliate', definition: 'An outside partner who gets a commission for each sale brought in.' },
  { term: 'Push notice', definition: 'A message that an app shows on the screen of the phone.' },
  { term: 'Reach', definition: 'The number of different people who saw an ad.' },
  { term: 'Impressions', definition: 'The number of times an ad was shown.' },
  { term: 'Click-through rate', definition: 'Clicks ÷ impressions.' },
  { term: 'Conversion rate', definition: 'Buyers ÷ clicks (visitors).' },
  { term: 'Lead', definition: 'A person who has shown interest and can be contacted.' },
  { term: 'Cost per new customer', definition: 'All costs of a campaign ÷ the new customers it brought.' },
  { term: 'Return on ad spend', definition: 'Sales from an ad ÷ the cost of the ad.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M11',
    unitTitle: 'Digital strategy',
    title: 'Digital and social marketing',
    summary:
      'The channels of digital marketing side by side: social media, influencers, email, mobile, content, search engine optimisation, pay-per-click and affiliates; which one suits which aim and stage of the buyer’s journey; and the figures from reach over click-through and conversion rates to the cost of a new customer and what it may be.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
