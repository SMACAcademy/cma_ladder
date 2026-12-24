/** S17 templates, first half: social media and influencers (c1), email and mobile (c2), content and the journey of the buyer (c3), search (c4), affiliates (c5). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, count, figureTemplate, rupees, val } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1: social media and influencers

type Channel = 'social' | 'influencer' | 'email' | 'mobile';
const channels = classifyTemplate<Channel>({
  id: 'S17.which-channel',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    social: { label: 'Social media marketing', means: 'In social media marketing, the firm itself posts, answers and advertises on a network where people meet.' },
    influencer: { label: 'Influencer marketing', means: 'In influencer marketing, a person whom many follow and trust speaks for the product to their own followers.' },
    email: { label: 'Email marketing', means: 'Email marketing sends letters by electronic mail to people who are already on the firm’s list.' },
    mobile: { label: 'Mobile marketing', means: 'Mobile marketing uses what only the phone in the pocket offers: text messages, push notices and apps.' },
  },
  ask: 'Which kind of marketing is this above all?',
  hints: ['Who speaks: the firm on its own page, a trusted person, a letter to a list, or a notice on the phone?'],
  items: [
    item('A bakery shows its bread of the day each morning on its own page in a network and answers the comments.', 'social', 'influencer', 'The firm itself speaks on the network.'),
    item('A garden shop pays a network so that its picture appears in the feed of people aged 30 to 40 in one town.', 'social', 'mobile', 'It is a paid ad on a social network, shown to a chosen group.'),
    item('A theatre lets followers of its page vote on the next play.', 'social', 'email', 'It talks with its followers on the network.'),
    item('A bank’s team answers questions that customers post publicly on its network page.', 'social', 'email', 'Service on a social network keeps the tie alive.'),
    item('A well-known cook uses a firm’s pan in a film for 3 lakh followers and names the maker.', 'influencer', 'social', 'A trusted person carries the message to their own followers.'),
    item('A maker of running shoes works with a runner whose training diary thousands read.', 'influencer', 'email', 'The trust in the runner passes on to the shoe.'),
    item('A teacher whom many parents follow tries out a learning game and tells them about it for a fee.', 'influencer', 'social', 'The followers belong to the teacher and not to the firm.'),
    item('A mountain guide with many readers shows a tent on a tour, as agreed with its maker.', 'influencer', 'mobile', 'An expert with followers of their own speaks for the product.'),
    item('Whoever has bought seeds gets a letter with sowing tips in the electronic mailbox each month.', 'email', 'mobile', 'It is a newsletter to a list of customers.'),
    item('A shop writes to everyone on its mailing list: “You looked at this lamp. Here is 10% off.”', 'email', 'social', 'An offer goes out by electronic mail, fitted to what the person looked at.'),
    item('A hotel sends former guests a personal letter to their mail address before the holidays.', 'email', 'mobile', 'It goes to a list of known people by mail.'),
    item('A publisher of maps mails its subscribers a letter with new routes every Friday.', 'email', 'influencer', 'Regular mail keeps in touch with those on the list.'),
    item('When someone with the app walks past the café, a notice appears on the screen: “Tea is ready.”', 'mobile', 'social', 'A push notice by place works only on the phone.'),
    item('A clinic reminds patients of their appointment by a short text message.', 'mobile', 'email', 'The text message reaches the phone at once.'),
    item('A cinema sends a push notice from its app an hour before the show: “Six seats left.”', 'mobile', 'email', 'A push notice comes through an app on the phone.'),
    item('A chain of chemists offers an app in which customers collect points and get notices.', 'mobile', 'influencer', 'The app on the phone is the channel.'),
  ],
});

type Way = 'paid' | 'organic';
const paid = pickTemplate<Way>({
  id: 'S17.pick-paid-or-organic',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    paid: { label: 'Paid', means: 'The firm pays for the space or for the click.', chosen: 'Took a paid way for an unpaid one.' },
    organic: { label: 'Organic', means: 'The firm pays nothing for the space.', chosen: 'Took an unpaid way for a paid one.' },
  },
  asks: { paid: 'Which of these is a **paid** way to reach people online?', organic: 'Which of these is an **organic** (unpaid) way to reach people online?' },
  hints: ['Does the firm pay the network, the search engine or a person for the space?'],
  items: [
    item('An ad in the feed of people who do not follow the firm', 'paid', 'organic', 'The network is paid to show it.'),
    item('A place above the search results, charged by the click', 'paid', 'organic', 'The search engine charges for each click.'),
    item('A banner on a news page at a fixed price', 'paid', 'organic', 'The space is bought.'),
    item('A film by a known singer who gets a fee for it', 'paid', 'organic', 'The singer is paid for the mention.'),
    item('A post that the network shows to 50,000 more people for a charge', 'paid', 'organic', 'The wider spread is bought.'),
    item('A short ad before a film on a video page', 'paid', 'organic', 'The firm buys the seconds before the film.'),
    item('A commission for a blogger for each sale', 'paid', 'organic', 'The blogger earns by each sale.'),
    item('A post on the firm’s own page for its followers', 'organic', 'paid', 'Nothing is paid for the space.'),
    item('An answer to a customer’s question under a post', 'organic', 'paid', 'It costs working time but no fee for space.'),
    item('A high place in the search results thanks to a useful article', 'organic', 'paid', 'The place is earned by content and not bought.'),
    item('A picture that customers pass on to friends of their own accord', 'organic', 'paid', 'They spread it without a fee.'),
    item('A vote among the followers of the firm’s page', 'organic', 'paid', 'It takes place on the firm’s own page.'),
    item('Praise that a guest writes unasked on a rating page', 'organic', 'paid', 'The guest writes without a fee.'),
    item('A film with repair tips on the firm’s own channel', 'organic', 'paid', 'The space on such a channel is free.'),
  ],
});

// ---------------------------------------------------------------- c2: email and mobile

export const DIRECT: Fact[] = [
  fact('Email marketing keeps in touch with people who already know the firm.', 'Email marketing reaches mainly people of whom the firm has never heard.', 'It needs a list of addresses, and that list grows from customers and interested people.'),
  fact('A good mailing takes up what the person has bought or looked at.', 'A good mailing sends everyone the same letter, whatever they have bought.', 'An offer that fits is opened more often than one for all.'),
  fact('Whoever no longer wants letters must be able to leave the list easily.', 'Whoever is once on a mailing list should stay on it for good.', 'Unwanted letters annoy people and harm the name of the firm.'),
  fact('An offer by mail can give the last push to a purchase.', 'An offer by mail comes too early for any purchase.', 'Free delivery for the lamp one has been looking at may settle the matter.'),
  fact('Mobile marketing can speak to people at the right moment.', 'Mobile marketing reaches people only when they sit at a desk.', 'The phone is always at hand, for example near the shop or before the show.'),
  fact('Pages must be easy to read on a small screen.', 'Pages for phones need smaller letters and more text.', 'Many people see the page only on a phone and leave if they have to search.'),
  fact('Too many push notices make people remove the app.', 'The more push notices, the more people like the app.', 'What helps once a week is a nuisance ten times a day.'),
  fact('Mobile marketing can make use of many other channels.', 'Mobile marketing leaves out mails and social networks.', 'Mails, posts and films are also seen on the phone, besides text messages and apps.'),
  fact('Firms should ask people for consent before sending them advertising.', 'Firms may send advertising to every number they can find.', 'Consent builds trust, and many places have rules that call for it.'),
  fact('The success of a mailing can be measured exactly.', 'Nobody can find out whether a mailing had any effect.', 'The firm sees how many opened the letter, clicked and bought.'),
  fact('A mailing to a list of one’s own costs little for each reader.', 'A mailing to a list of one’s own costs more for each reader than an ad on television.', 'There is no space to be paid for, so even small groups can be written to.'),
  fact('The time of sending affects how many people read a notice.', 'The time of sending makes no difference to a notice.', 'Tea at four is welcome, but a notice at three in the night is not.'),
];
const direct = factTemplate({ id: 'S17.true-of-email-and-mobile', conceptId: 'c2', difficulty: 'easy', about: 'email and mobile marketing', facts: DIRECT, hints: ['Who gets the message, did they want it, and does the moment fit?'] });

export const FIT: Scene[] = [
  scene('A shop for tea has the mail addresses of 8,000 buyers who agreed to get letters. Many have not bought for a year. It wants to win them back at little cost. Which channel fits best?',
    'A mailing that fits their last purchase', 'The people are known, the addresses are there, and the letter can take up what each has bought.',
    ['An ad on a network for all people in the state', 'Paid to reach strangers.', 'Most of those who see it have never bought here.'],
    ['A better place in the search results for “tea”', 'Waited to be searched for.', 'Those who have forgotten the shop will not look for it.'],
    ['A film by a singer whom young people like', 'Chose a dear way to new people.', 'The aim is the old customers.']),
  scene('A new maker of climbing ropes is unknown. Climbers buy only what experienced climbers trust. Which channel fits best?',
    'A trusted climber with many followers', 'What the new firm lacks is trust. The climber can lend it, if the rope is really good.',
    ['A mailing to all the customers so far', 'Overlooked that there are none.', 'A new firm has no list.'],
    ['A push notice from the firm’s own app', 'Started with those who have the app.', 'Nobody has it yet.'],
    ['A price cut on the firm’s own page', 'Replaced trust by price.', 'No one hangs on a rope because it is cheap.']),
  scene('A café near the station has 2,000 users of its app. Between three and four it is empty. It wants to fill the tables today. Which channel fits best?',
    'A push notice at half past two, for today', 'The notice reaches the phone at once and at the right moment.',
    ['An article on the history of tea for search engines', 'Chose a way that takes months.', 'The tables are empty today.'],
    ['A printed letter to all 2,000 users', 'Chose a slow way.', 'It would arrive days later.'],
    ['A contract with a known cook for a film', 'Chose a long preparation.', 'It does nothing for this afternoon.']),
  scene('People with a broken pump type “repair pump today” into a search engine. A repair service opened last week and wants to be found at once. Which channel fits best?',
    'Pay-per-click ads for these words', 'Those who search need help now, and a paid place works from the first day.',
    ['Search engine optimisation alone', 'Overlooked the time.', 'To rise in the unpaid results takes months.'],
    ['A newsletter with tips on pumps', 'Started from a list.', 'The new service does not have one.'],
    ['A vote on a network about pumps', 'Sought attention and not need.', 'Those with a flooded cellar do not vote.']),
  scene('A maker of water filters notices that buyers ask the same twelve questions before they decide. The firm has little money but good engineers. Which channel fits best?',
    'Articles and films that answer the questions', 'This is content marketing. It helps people decide, and it stays useful for years.',
    ['A banner on the largest news page of the land', 'Spent much for a moment.', 'It does not answer a single question.'],
    ['Ten push notices a day with the price', 'Pressed instead of helping.', 'The questions would remain open.'],
    ['A famous actor who holds the filter', 'Chose a dear face.', 'The buyers want facts.']),
  scene('A shop for hiking boots wants others to advertise for it but has no money for ads in advance. It is ready to give up part of each sale. Which channel fits best?',
    'Affiliates who are paid by the sale', 'The firm pays only when something has been sold.',
    ['Pay-per-click ads on a search engine', 'Overlooked when the fee falls due.', 'Each click costs money, even without a sale.'],
    ['A banner at a fixed price for a year', 'Chose payment in advance.', 'The price is due whether or not anyone buys.'],
    ['A film star with a fixed fee for a day', 'Chose payment in advance.', 'The shop has no money for that.']),
  scene('A wool shop wants to talk with its customers: show patterns, ask for opinions, answer questions in public. Which channel fits best?',
    'Its own lively page on a network', 'There, both sides can speak, and others can read along.',
    ['A banner that leads to the price list', 'Chose a one-way street.', 'Nobody can answer a banner.'],
    ['A text message to all numbers in town', 'Disturbed people without consent.', 'Strangers would be annoyed and would not talk.'],
    ['A higher bid for the word “wool”', 'Bought clicks and not talk.', 'A click is not a conversation.']),
  scene('A clinic loses ₹ 90,000 a month because patients forget their appointments. All have agreed to be reminded. Which channel fits best?',
    'A text message the day before', 'It is short, reaches everyone with a phone, and comes at the right time.',
    ['A post on the clinic’s network page', 'Spoke to all instead of to one.', 'An appointment is a private matter.'],
    ['An article on the value of being on time', 'Taught instead of reminding.', 'Patients forget. They do not doubt.'],
    ['A commission for whoever keeps the date', 'Mixed up the terms.', 'Affiliates get commissions, not patients.']),
  scene('A travel firm’s unpaid search results have slipped from place 2 to place 30. It has 400 old pages that load slowly and cannot be read on phones. What fits best?',
    'Better pages for readers and search', 'This is search engine optimisation: useful content, quick pages, clear structure.',
    ['Add another 400 pages of the same kind', 'Made more of what does not work.', 'Slow pages do not get better by number.'],
    ['Send all customers the 400 pages by mail', 'Took the wrong channel.', 'It does not change the place in the search.'],
    ['Take down all of the pages for good', 'Threw away the base.', 'Without pages, nothing can be found.']),
  scene('A school for sewing wants to reach parents of small children in one district only. It knows age and place of its group but has no addresses. Which channel fits best?',
    'Paid ads on a network, by age and place', 'Networks can show an ad to a group chosen by features such as age and place.',
    ['A mailing to parents in the district', 'Overlooked that there are no addresses.', 'Without a list and consent, no mail can be sent.'],
    ['A spot on television for the whole land', 'Paid for millions of strangers.', 'Nearly all who see it live elsewhere.'],
    ['An organic post for its own 40 followers', 'Stayed among friends.', 'New parents would not see it.']),
  scene('A maker of baby food finds that an affiliate promises “cures colds” to win commissions. What should it do?',
    'Stop the affiliate and check the others', 'The false promise falls back on the maker. Partners need rules and regular checks.',
    ['Nothing, as the affiliate is not on its staff', 'Took the partner for a stranger.', 'Customers connect the promise with the product.'],
    ['Raise the commission, as sales have gone up', 'Rewarded the false promise.', 'The harm to the name will be greater than the sales.'],
    ['Print the promise on the package as well', 'Took over the falsehood.', 'It would then be deceiving parents itself.']),
  scene('A maker of hearing aids plans to work with an influencer: 9 lakh followers, nearly all pupils, known for dance films. What speaks against it most?',
    'The followers do not need the product', 'Reach helps only if the right people are reached. A smaller circle of older people would be better.',
    ['The number of the followers is far too small', 'Looked at the number and misjudged it.', '9 lakh is many, but they are the wrong ones.'],
    ['Influencers are of use for toys and sweets only', 'Made up a limit.', 'A fitting person can speak for any product, if the followers need it.'],
    ['Dance films are always dearer than other films', 'Looked at the cost of a film.', 'Even for free, it would reach the wrong people.']),
];
const fit = sceneTemplate({ id: 'S17.which-channel-fits', conceptId: 'c2', difficulty: 'medium', scenes: FIT, hints: ['Who is to be reached, how soon, and what does the firm already have?'] });

// ---------------------------------------------------------------- c3: content and the journey of the buyer

type Stage = 'aware' | 'consider' | 'decide' | 'after';
const stages = classifyTemplate<Stage>({
  id: 'S17.which-stage-of-the-journey',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    aware: { label: 'Awareness', means: 'In the awareness stage, the buyer notices a need.' },
    consider: { label: 'Consideration', means: 'In the consideration stage, the buyer looks for the kind of solution that would meet the need.' },
    decide: { label: 'Decision', means: 'In the decision stage, the buyer chooses one product or seller.' },
    after: { label: 'After the purchase', means: 'After the purchase, the buyer uses the product and may come back or tell others.' },
  },
  ask: 'At which point of the journey is this person?',
  hints: ['Is a need noticed, a kind of solution sought, one product chosen, or something already bought?'],
  items: [
    item('Rohan’s back aches each evening after work. Rohan reads “Why does my back hurt?”', 'aware', 'consider', 'Rohan is only beginning to understand the need.'),
    item('Farida sees a short film on dirty water and wonders for the first time about the tap at home.', 'aware', 'consider', 'A need has just been noticed.'),
    item('Manoj learns from a checklist that the old heater wastes much power.', 'aware', 'consider', 'The problem becomes visible.'),
    item('Lata notices, thanks to an article, that the children read in poor light.', 'aware', 'decide', 'Nothing is being sought yet. The need is new.'),
    item('Rohan asks whether a firm mattress, exercise or another chair would help the back.', 'consider', 'aware', 'The need is known. Kinds of solution are being weighed up.'),
    item('Farida reads whether to boil water, to filter it or to buy it in cans.', 'consider', 'decide', 'Farida compares ways and not yet brands.'),
    item('Manoj looks for the difference between gas heaters and solar heaters.', 'consider', 'decide', 'The kind of solution is still open.'),
    item('Lata wonders: a ceiling lamp or a lamp for the desk?', 'consider', 'aware', 'Two kinds of solution are being compared.'),
    item('Rohan has settled on a chair and compares price and guarantee of two models.', 'decide', 'consider', 'Only the product itself is still open.'),
    item('Farida wants the filter and reads what buyers say about three makers.', 'decide', 'consider', 'One maker is about to be chosen.'),
    item('Manoj wants a solar heater and asks two sellers for an offer.', 'decide', 'consider', 'It is about the seller.'),
    item('Lata has the desk lamp in the basket. A note on free delivery settles the matter.', 'decide', 'after', 'The last push for the choice is given.'),
    item('Rohan has the chair and watches a film on how to set its height.', 'after', 'decide', 'The product is in use.'),
    item('Farida gets a reminder that the filter should be changed after six months.', 'after', 'aware', 'The buyer is being looked after.'),
    item('Manoj writes a review of the heater after one winter.', 'after', 'decide', 'A customer tells others.'),
    item('Lata recommends the lamp to a neighbour and gets a voucher for it.', 'after', 'consider', 'A satisfied customer brings the next one.'),
  ],
});

export const CONTENT: Fact[] = [
  fact('Content marketing wins people by useful answers.', 'Content marketing wins people by repeating the price.', 'Whoever has been helped remembers who helped.'),
  fact('Content should fit the stage at which the buyer is.', 'Content should be the same at every stage of the journey.', 'Someone who has just noticed a need cannot yet use a table of models.'),
  fact('The journey of the buyer runs from awareness through consideration to decision.', 'The journey of the buyer runs from decision through awareness to consideration.', 'First a need is noticed, then a way is sought, and then a product is chosen.'),
  fact('A good article can bring in visitors for years.', 'An article brings in visitors only as long as each click is paid for.', 'It stays on the net and goes on being found.'),
  fact('Search engine optimisation takes time to work.', 'Search engine optimisation works within the hour.', 'Search engines have to find, read and compare the pages first.'),
  fact('Search engine optimisation concerns the unpaid results.', 'Search engine optimisation means buying the top place.', 'A page rises because it is useful, quick and well built.'),
  fact('Pay-per-click costs money for each click.', 'Pay-per-click costs money only for each sale.', 'Even those who leave at once have to be paid for.'),
  fact('With pay-per-click, visitors stop coming when the payment stops.', 'With pay-per-click, visitors keep coming for years after the last payment.', 'The place is hired and not earned.'),
  fact('The price of a search ad often depends on bids for a word.', 'The price of a search ad is the same for every word.', 'Words that many firms want become dearer.'),
  fact('Content and search engine optimisation help each other.', 'Content and search engine optimisation get in each other’s way.', 'Good answers are found only if the page is well built, and a well-built page needs something to say.'),
  fact('A place far down in the results of a search is seldom seen.', 'A place far down in the results of a search is as good as the first.', 'People look at the first results, and many go no further.'),
  fact('A page with useful text can still fail because it loads slowly.', 'Visitors wait for a page with useful text, however slowly it loads.', 'Many visitors leave before they have read a word.'),
];
const content = factTemplate({ id: 'S17.true-of-content-and-search', conceptId: 'c3', difficulty: 'medium', about: 'content marketing and search', facts: CONTENT, hints: ['Unpaid places are earned by useful pages. Paid places last as long as the payment.'] });
const contentStatements = statementsTemplate({ id: 'S17.statements-on-content-and-search', conceptId: 'c4', difficulty: 'complex', about: 'content marketing and search', facts: CONTENT, hints: ['Unpaid places are earned by useful pages. Paid places last as long as the payment.'] });

// ---------------------------------------------------------------- c4: to be found

type Found = 'seo' | 'ppc' | 'content' | 'affiliate';
const found = classifyTemplate<Found>({
  id: 'S17.which-way-to-be-found',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    seo: { label: 'Search engine optimisation (SEO)', means: 'SEO improves the build of a page so that it rises in the unpaid search results.' },
    ppc: { label: 'Pay-per-click (PPC)', means: 'With PPC, the firm pays a fee each time its ad is clicked.' },
    content: { label: 'Content marketing', means: 'Content marketing makes useful articles or films that answer the questions of buyers.' },
    affiliate: { label: 'Affiliate marketing', means: 'In affiliate marketing, outside partners get a commission for each sale that they bring.' },
  },
  ask: 'Which kind of marketing is described here?',
  hints: ['Is a page improved, a click paid for, a question answered, or a sale rewarded?'],
  items: [
    item('A firm gives its pages clear headings and makes them load faster, so that they move up in the unpaid results.', 'seo', 'ppc', 'The place is improved without paying for it.'),
    item('An expert finds that a search engine cannot read half of a shop’s pages, and repairs this.', 'seo', 'content', 'The technical side of the pages is put in order for search engines.'),
    item('A team studies which words people type and puts these words into the titles of the existing pages.', 'seo', 'ppc', 'Existing pages are fitted to what people search for.'),
    item('A hotel shortens its pages for phones and links them better, to be found without ads.', 'seo', 'content', 'It is about the place in the unpaid results.'),
    item('A florist bids ₹ 14 for the words “flowers today” and pays whenever someone comes through the ad.', 'ppc', 'seo', 'The click is what is paid for.'),
    item('An ad stands above the search results. For 900 visitors, the bill is 900 times the price agreed on.', 'ppc', 'affiliate', 'Payment is by the click, whether or not anyone buys.'),
    item('A driving school ends its ad for the day as soon as 200 people have clicked, since the money is used up.', 'ppc', 'affiliate', 'Each click uses up the budget.'),
    item('Before the festival a firm raises its bid for a word so that its ad appears higher.', 'ppc', 'seo', 'The paid place depends on the bid.'),
    item('A maker of paints films how to treat a damp wall, from the first stain to the last coat.', 'content', 'seo', 'It answers a question of future buyers.'),
    item('A seed firm publishes a calendar that shows what to sow in which month.', 'content', 'affiliate', 'Something useful is offered, and nobody is pressed.'),
    item('A bicycle maker writes a guide: “Which bicycle suits which way to work?”', 'content', 'ppc', 'It helps people in the consideration stage.'),
    item('An insurer explains in ten short films what the words in a policy mean.', 'content', 'seo', 'Questions are answered before they are asked.'),
    item('A blogger on tents links to a shop and gets 6% of whatever readers buy there.', 'affiliate', 'ppc', 'The partner is paid by the sale.'),
    item('A page that compares kettles earns ₹ 80 for each kettle that is ordered through it.', 'affiliate', 'ppc', 'A commission is due for the order and not for the click.'),
    item('A language school gives 300 outside partners a link of their own and settles accounts by enrolments.', 'affiliate', 'content', 'Partners are rewarded for each customer they bring.'),
    item('A yoga teacher recommends a mat with a code. For each mat sold with it, the maker pays the teacher a share.', 'affiliate', 'content', 'The code shows which sale is due to the partner, and a commission follows.'),
  ],
});

const GOODS = ['a course in book-keeping', 'a desk lamp', 'a travel bag', 'a set of pans', 'a pair of boots', 'a water filter'] as const;
const bid = figureTemplate({
  id: 'S17.highest-price-for-a-click',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const margin = rng.step(400, 1600, 50);
    const price = Math.round((margin * rng.pick([1.8, 2, 2.5, 3])) / 50) * 50;
    const conv = rng.pick([2, 3, 4, 5, 6]);
    const back = rng.pick([10, 15, 20, 25]);
    const ctr = rng.pick([1, 2, 3].filter((c) => c < conv));
    const answer = (((margin * conv) / 100) * (100 - back)) / 100;
    if (!Number.isInteger(answer) || answer < 6) return null;
    return {
      text: `A shop advertises ${rng.pick(GOODS)} by pay-per-click. What is the highest price for a click at which the ad does not lose money?`,
      tables: [table(['Item', 'Figure'], [['Selling price', rupees(price)], ['Contribution of an order before advertising', rupees(margin)], ['Click-through rate', `${ctr}%`], ['Conversion rate', `${conv}%`], ['Orders sent back', `${back}%`]])],
      conventions: ['Conversion rate = orders ÷ clicks.', 'An order that is sent back brings no contribution and causes no further cost.', 'The highest price is the contribution that one click brings in on average.'],
      hints: ['Take 100 clicks. How many orders are kept?', 'What do these bring in before advertising?'],
      working: [
        { title: 'Orders from 100 clicks', text: `${conv}, as ${conv} visitors in 100 order` },
        { title: 'Of these, kept', text: `${conv} × ${100 - back}% = ${Number(toDecimals((conv * (100 - back)) / 100, 2))}` },
        { title: 'Contribution from 100 clicks', text: `× ${rupees(margin)} = ${rupees(answer * 100)}` },
        { title: 'For one click', text: rupees(answer) },
      ],
      explanation: 'A click is worth what it brings in on average. If the price is higher, each visitor makes the shop poorer. The click-through rate does not matter here, as only clicks are paid for.',
      answer,
      errors: [
        err((margin * conv) / 100, 'Counted the orders that were sent back.', `${back}% of the orders bring in nothing.`, true),
        err((price * conv * (100 - back)) / 10_000, 'Took the selling price.', 'The goods have to be paid for out of the price. Only the contribution is left for ads.'),
        err((margin * ctr * (100 - back)) / 10_000, 'Took the click-through rate.', 'It shows how many click. Here the click has already happened, and what counts is how many of those order.'),
        err((margin * conv * back) / 10_000, 'Counted only the orders that were sent back.', `The other ${100 - back}% bring in the contribution.`),
        err((margin * ctr) / 100, 'Took the click-through rate and forgot the orders sent back.', 'Conversion rate and kept orders are what counts.'),
      ],
    };
  },
  check: (q) => ((val(q, 'Contribution of an order before advertising') * val(q, 'Conversion rate')) / 100) * (1 - val(q, 'Orders sent back') / 100),
});

// ---------------------------------------------------------------- c5: affiliates

export const PARTNERS: Fact[] = [
  fact('An affiliate is paid a commission for each sale it brings.', 'An affiliate is paid a fixed monthly salary.', 'So the firm has costs only when there is income.'),
  fact('With affiliates, a firm puts its good name partly into other hands.', 'With affiliates, a firm’s good name is safer than anywhere else.', 'A partner who exaggerates harms the firm too, so checks are needed.'),
  fact('Affiliate marketing is similar to rewards for referrals.', 'Affiliate marketing is similar to a lottery among customers.', 'Whoever brings a buyer gets a reward.'),
  fact('Affiliate sales must be traced back to the partner.', 'Affiliate sales need not be traced to anyone.', 'A link or a code of its own shows which partner brought the buyer.'),
  fact('An influencer lends a brand the trust of followers.', 'An influencer lends a brand money for its ads.', 'People listen to someone whom they have known for a long time.'),
  fact('An influencer should fit the values of the brand.', 'With an influencer, only the number of followers counts.', 'If they do not fit, followers do not believe the message.'),
  fact('A small circle of truly interested followers can bring more buyers than a huge one.', 'The larger the circle of followers, the more of them buy in each case.', 'The right people matter more than many people.'),
  fact('A paid recommendation should be marked as paid.', 'A paid recommendation is best passed off as unpaid.', 'Followers feel deceived if they find out later.'),
  fact('Affiliates take over part of the work of advertising.', 'Affiliates leave all the advertising to the firm.', 'They write, film and compare at their own expense.'),
  fact('A partner may lose followers by praising a bad product.', 'A partner’s followers do not mind if a praised product is bad.', 'The trust is the partner’s capital, so serious partners choose with care.'),
  fact('The commission must fit the margin of the product.', 'The commission may be higher than the margin of the product.', 'Otherwise the firm loses money with each sale that a partner brings.'),
  fact('Partners need clear rules on what they may promise.', 'Partners work best without any rules on what they may promise.', 'False promises fall back on the maker.'),
];
const partners = factTemplate({ id: 'S17.true-of-affiliates-and-influencers', conceptId: 'c5', difficulty: 'medium', about: 'affiliate and influencer marketing', facts: PARTNERS, hints: ['Who is paid for what, and whose good name is at stake?'] });

const commission = figureTemplate({
  id: 'S17.commission-or-fixed-price',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const price = rng.step(800, 4000, 100);
    const rate = rng.pick([4, 5, 6, 8, 10]);
    const share = rng.pick([30, 40, 60]);
    const margin = (price * share) / 100;
    const each = (price * rate) / 100;
    const answer = rng.step(100, 600, 25);
    const fixed = each * answer;
    if (!Number.isInteger(margin) || fixed % 500 !== 0) return null;
    return {
      text: `A shop can advertise ${rng.pick(GOODS)} on a well-known page in two ways: a banner at a fixed price for the month, or a commission for each sale that the page brings. At how many sales a month do both cost the same?`,
      tables: [table(['Item', 'Figure'], [['Banner for a month', rupees(fixed)], ['Commission, on the selling price', `${rate}%`], ['Selling price', rupees(price)], ['Contribution of a sale before advertising', rupees(margin)]])],
      hints: ['How much is the commission for one sale?'],
      working: [
        { title: 'Commission for a sale', text: `${rupees(price)} × ${rate}% = ${rupees(each)}` },
        { title: 'Equal cost', text: `${rupees(fixed)} ÷ ${rupees(each)} = ${count(answer)} sales` },
      ],
      explanation: `With fewer than ${count(answer)} sales, the commission is cheaper. With more, the banner is. With the commission, the page bears the risk that little is sold.`,
      answer,
      errors: [
        err(fixed / ((margin * rate) / 100), 'Took the commission on the contribution.', 'It is agreed on the selling price.', true),
        err(fixed / (((price - margin) * rate) / 100), 'Took the commission on the cost of the goods.', 'It is agreed on the selling price.'),
        err(fixed / margin, 'Asked when the banner is covered by the contribution.', 'The question compares banner and commission.'),
        err(fixed / price, 'Forgot the commission rate.', `Of each sale, only ${rate}% go to the partner.`), err(fixed / (margin - each), 'Divided by the contribution after commission.', 'The question compares the cost of the two ways and not the gain from them.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })),
    };
  },
  check: (q) => val(q, 'Banner for a month') / ((val(q, 'Selling price') * val(q, 'Commission, on the selling price')) / 100),
});

export const channelTemplates: Template[] = atTwoMarks([channels, paid, direct, stages, fit, content, found, partners, commission, contentStatements, bid]);
