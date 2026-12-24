/** S17 templates, second half: reach, click and conversion rates (c6), cost per click and per customer, return (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, computedTextTemplate, count, figureTemplate, rupees, val, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

const RATE: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
const WHO = ['A bookshop', 'A maker of kites', 'A dance school', 'A dairy', 'A shop for spices', 'A travel firm'] as const;
/** True if a rate lies on the border between two roundings to one decimal place. */
const onBorder = (x: number) => Math.abs(((x * 10) % 1) - 0.5) < 0.02;

// ---------------------------------------------------------------- c6: from reach to purchase

const words = matchTemplate({
  id: 'S17.match-marketing-words',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Reach', 'Number of different people who saw the ad'],
    ['Impressions', 'Number of times the ad was shown'],
    ['Click-through rate', 'Clicks as a share of impressions'],
    ['Conversion rate', 'Buyers as a share of those who clicked'],
    ['Cost per click', 'Ad money divided by the number of clicks'],
    ['Cost per new customer', 'Ad money divided by the number of new buyers'],
    ['Lead', 'Person who has shown interest and left an address'],
    ['Commission', 'Share of a sale for the partner who brought it'],
    ['Push notice', 'Message from an app on the phone’s screen'],
    ['Organic result', 'Place in the search that nobody has paid for'],
    ['Landing page', 'Page on which a visitor arrives after the click'],
    ['Return on ad spend', 'Sales from an ad divided by its cost'],
  ],
  hints: ['Reach counts people. Impressions count showings.'],
});

type Figure = 'reach' | 'ctr' | 'conv' | 'cost';
const figures = classifyTemplate<Figure>({
  id: 'S17.which-figure-tells-it',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    reach: { label: 'Reach', means: 'Reach is the number of different people who saw the ad.' },
    ctr: { label: 'Click-through rate', means: 'The click-through rate shows how many of the showings led to a click.' },
    conv: { label: 'Conversion rate', means: 'The conversion rate shows how many of those who clicked became buyers.' },
    cost: { label: 'Cost per new customer', means: 'The cost per new customer is the money spent, divided by the number of new buyers.' },
  },
  ask: 'Which figure answers this best?',
  hints: ['Number of people, clicks from showings, buyers from clicks, or money for each buyer?'],
  items: [
    item('How many different people in the town have seen our poster on the net at least once?', 'reach', 'ctr', 'Different people are to be counted.'),
    item('We showed the ad 90,000 times. Was that to 90,000 people or to 9,000 people ten times each?', 'reach', 'ctr', 'Reach counts each person only once.'),
    item('Our new brand is unknown. How large a circle has now met its name?', 'reach', 'conv', 'The size of the circle is the number of people reached.'),
    item('Network A has 5,000 members in our group, and network B has 70,000. Where could more of them see us?', 'reach', 'cost', 'It is about the number of people who can be reached.'),
    item('Does the red picture tempt more viewers to click than the blue one?', 'ctr', 'conv', 'It is about clicks from showings.'),
    item('The ad appears on many screens, but does it arouse any interest?', 'ctr', 'reach', 'Interest shows in how many showings lead to a click.'),
    item('Which of two headlines makes more of those who see it want to know more?', 'ctr', 'conv', 'The step from seeing to clicking is measured.'),
    item('Do we show the ad to people whom it leaves cold?', 'ctr', 'reach', 'If nearly nobody clicks, picture or group is wrong.'),
    item('Of those who came to our page, how many ordered?', 'conv', 'ctr', 'The step from click to purchase is measured.'),
    item('Has the new, shorter order form led to more orders from the same number of visitors?', 'conv', 'ctr', 'The form comes after the click.'),
    item('Do visitors find on the page what the ad has promised, so that they buy?', 'conv', 'ctr', 'What happens after the click is shown by the share of buyers.'),
    item('Many visitors put goods into the basket. Do they go through with the purchase?', 'conv', 'cost', 'It is the share of visitors who become buyers.'),
    item('Did we pay ₹ 100 or ₹ 1,000 for the ad for each buyer we won?', 'cost', 'conv', 'The money is divided by the buyers won.'),
    item('Each buyer brings us ₹ 300 before advertising. Is the campaign worth it?', 'cost', 'conv', 'The amount spent for each buyer must be below ₹ 300.'),
    item('Two channels brought different numbers of buyers for different amounts. Which one was the better value?', 'cost', 'reach', 'Money for each buyer makes them comparable.'),
    item('How much more must we spend if we want 50 further buyers in the same way?', 'cost', 'reach', 'The amount for one buyer times 50 gives the answer.'),
  ],
});

const clickRate = figureTemplate({
  id: 'S17.click-through-rate',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const reach = rng.step(5000, 40_000, 1000);
    const times = rng.pick([2, 3, 4, 5]);
    const shown = reach * times;
    const rate = rng.int(20, 60) / 10;
    const clicks = Math.round((shown * rate) / 100);
    const conv = rng.pick([2, 3, 4, 5, 8, 10]);
    const buyers = Math.round((clicks * conv) / 100);
    const answer = (clicks / shown) * 100;
    const slips = [(clicks / reach) * 100, (buyers / clicks) * 100, (buyers / shown) * 100, (clicks / (shown + reach)) * 100];
    if ([answer, ...slips].some(onBorder) || buyers < 5) return null;
    return {
      text: `${rng.pick(WHO)} has run an ad on a network for a week. What is its click-through rate?`,
      tables: [table(['Item', 'Number'], [['People reached', count(reach)], ['Impressions', count(shown)], ['Clicks', count(clicks)], ['Buyers', count(buyers)]])],
      conventions: ['Click-through rate = clicks ÷ impressions. Conversion rate = buyers ÷ clicks.'],
      hints: ['Impressions count how often the ad was shown.'],
      working: [{ title: 'Click-through rate', text: `${count(clicks)} ÷ ${count(shown)} × 100 = ${toDecimals(answer, 1)}%` }],
      explanation: `Each person saw the ad ${times} times on average. Of 1,000 showings, about ${Math.round(answer * 10)} led to a click.`,
      answer,
      errors: [
        err(slips[0] as number, 'Divided by the people reached.', 'The rate is measured by how often the ad was shown.', true),
        err(slips[1] as number, 'Gave the conversion rate.', 'Buyers ÷ clicks measures the step after the click.'),
        ...((slips[2] as number) >= 0.1 ? [err(slips[2] as number, 'Divided the buyers by the impressions.', 'The rate is about clicks.')] : []),
        err(slips[3] as number, 'Added people and impressions.', 'The impressions already contain all the showings to these people.'),
      ],
    };
  },
  check: (q) => (val(q, 'Clicks') / val(q, 'Impressions')) * 100,
});

const people = figureTemplate({
  id: 'S17.people-to-be-reached',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const wanted = rng.step(30, 300, 10);
    const ctr = rng.pick([1, 2, 2.5, 4, 5]);
    const conv = rng.pick([2, 2.5, 4, 5, 8, 10]);
    const times = rng.pick([2, 3, 4, 5]);
    const clicks = (wanted * 100) / conv;
    const shown = (clicks * 100) / ctr;
    const answer = shown / times;
    if (![clicks, shown, answer].every(Number.isInteger) || answer < 2000 || conv === ctr) return null;
    return {
      text: `${rng.pick(WHO)} wants to win **${wanted} new buyers** by an ad on a network. From earlier campaigns, it knows the figures in the table. How many different people must the ad reach?`,
      tables: [table(['Item', 'Figure'], [['Click-through rate', `${ctr}%`], ['Conversion rate', `${conv}%`], ['Average number of times a person sees the ad', String(times)]])],
      conventions: ['Click-through rate = clicks ÷ impressions. Conversion rate = buyers ÷ clicks.'],
      hints: ['Go backwards: buyers, clicks, impressions, people.'],
      working: [
        { title: 'Clicks needed', text: `${conv} in 100 of those who click buy, so ${wanted} ÷ ${conv} × 100 = ${count(clicks)}` },
        { title: 'Impressions needed', text: `${ctr} in 100 showings lead to a click, so ${count(clicks)} ÷ ${ctr} × 100 = ${count(shown)}` },
        { title: 'People', text: `Each person takes up ${times} showings, so ${count(shown)} ÷ ${times} = ${count(answer)}` },
      ],
      explanation: `The funnel is gone through from the bottom to the top. A rate of ${conv}% means that it takes ${Number(toDecimals(100 / conv, 1))} clicks on average for one buyer, so the number of clicks must be that many times as large. The rates come from the past. The real result can be somewhat higher or lower.`,
      answer,
      errors: [
        err(shown, 'Gave the impressions.', `Each person sees the ad ${times} times, so fewer people are needed.`, true),
        err(shown * times, 'Multiplied by the number of times.', 'If each person sees the ad several times, fewer people are needed and not more.'),
        err(Math.round(answer / times), 'Divided twice by the number of times.', 'The impressions are divided by it once.'), err(clicks, 'Stopped at the clicks.', 'Only a small share of the showings leads to a click.'),
        err(Math.round((wanted * 100) / ctr / times), 'Left out the conversion rate.', `Of those who click, only ${conv}% buy.`),
      ],
    };
  },
  check: (q) => {
    const wanted = Number(/\*\*([\d,]+) new buyers/.exec(q.prompt.text)?.[1]);
    return wanted / (val(q, 'Conversion rate') / 100) / (val(q, 'Click-through rate') / 100) / val(q, 'Average number of times a person sees the ad');
  },
});

export const LEAK: Scene[] = [
  scene('An ad was shown 2,00,000 times to the right group. 6,000 people clicked, which is a good rate. Only 12 ordered. Where should the firm look first?',
    'At the page on which visitors arrive', 'The ad works. People leave after the click, so something is wrong on the page, in the price or in the form.',
    ['At the picture and headline of the ad', 'Looked before the click.', 'Many click, so the ad arouses interest.'],
    ['At the number of times the ad is shown', 'Poured more into a leaking bucket.', 'More visitors would leave as well.'],
    ['At the group to which the ad is shown', 'Doubted the group.', 'It is said to be the right one, and it clicks.']),
  scene('An ad for school bags was shown 3,00,000 times, mostly to pensioners. 90 people clicked, and 9 of them bought. What should be changed first?',
    'The group that gets to see the ad', 'Whoever clicks buys often enough. But hardly anyone among those who see it needs a school bag.',
    ['The order form on the page of the shop', 'Looked at the last step.', 'One visitor in ten buys. This step works.'],
    ['The price of the bags, by a third', 'Looked for the cause in the price.', 'Those who came did buy.'],
    ['The budget, so that it is shown more often', 'Showed it to still more of the wrong people.', 'The rate would remain as poor.']),
  scene('Campaign A brings 400 buyers at ₹ 520 each. Campaign B brings 90 buyers at ₹ 180 each. A buyer brings in ₹ 350 before advertising. What follows?',
    'Stop A or make it cheaper, and enlarge B', 'A loses ₹ 170 with each buyer, and B gains ₹ 170 with each.',
    ['Enlarge A, as it brings more buyers', 'Looked at the number of buyers.', 'With each further buyer, the loss grows.'],
    ['Stop B, as it brings only 90 buyers', 'Took small for bad.', 'B is the one that earns something.'],
    ['Leave both, as together they bring 490', 'Added up without looking at the money.', 'A eats up more than B brings in.']),
  scene('A shop halves the text of its order form. The number of visitors stays at 5,000 a week. Orders rise from 100 to 160. Which figure has improved, and what does this show?',
    'The conversion rate: the form had put people off', 'It rose from 2% to 3.2% with the same number of visitors.',
    ['The click-through rate: the ad has become better', 'Mixed up the steps.', 'The ad and the number of visitors have not changed.'],
    ['The reach: more people have heard of the shop', 'Looked at the start of the funnel.', 'As many visitors came as before.'],
    ['None: 60 orders more are only a matter of chance', 'Dismissed a large change.', 'With 5,000 visitors a week, a rise by more than half is hardly chance.']),
  scene('Two pictures are to be compared. Picture 1 ran on Monday at breakfast, picture 2 on Sunday evening for another group. Picture 2 got more clicks. What is wrong with the conclusion “Picture 2 is better”?',
    'Day and group differed as well', 'In a fair test, only one thing differs. Both pictures should run at the same time for like groups.',
    ['Clicks can never be compared', 'Went too far.', 'They can, if all else is the same.'],
    ['Picture 1 should have run twice', 'Changed one thing more.', 'The test would be still less fair.'],
    ['Nothing, as the clicks are clear', 'Trusted the number.', 'The cause could be the Sunday.']),
  scene('A report says: “Our ad was shown 10,00,000 times. A triumph!” The aim had been 200 orders. The report does not name the orders. What should the manager ask first?',
    'How many orders came, and at what cost?', 'The aim was orders. A large number of showings alone earns nothing.',
    ['How can we reach 20,00,000 showings next?', 'Took over the wrong measure.', 'More showings are not the aim.'],
    ['Which colour did the ad have at the start?', 'Asked for a detail.', 'First it must be known whether the aim was met.'],
    ['Who may be praised for this great result?', 'Rejoiced too early.', 'Whether it is a success is not yet known.']),
  scene('Leads (people who left their number) cost ₹ 40 in channel X and ₹ 100 in channel Y. Of 100 leads, 2 buy in X and 10 in Y. Which channel is cheaper for each buyer?',
    'Y, with ₹ 1,000 against ₹ 2,000', 'X: 100 × 40 ÷ 2 = 2,000. Y: 100 × 100 ÷ 10 = 1,000.',
    ['X, with ₹ 40 against ₹ 100', 'Compared leads instead of buyers.', 'Most of the cheap leads never buy.'],
    ['X, with ₹ 20 against ₹ 10', 'Divided one lead by the buyers.', 'The cost of all 100 leads must be spread over the buyers.'],
    ['Both cost the same for a buyer', 'Took the two effects as equal.', 'Y is 2.5 times as dear for a lead but five times as good.']),
  scene('A firm stops its newsletter, as “the last click before buying nearly always comes from a search ad”. A month later, orders through search ads fall by a third as well. What is the likeliest reason?',
    'The letter had aroused the wish to search', 'Buyers meet several channels on their way. Only the last one was given the credit.',
    ['The search ads were switched off in secret', 'Invented an event.', 'Nothing of the kind is said.'],
    ['Search ads always fade after one month', 'Made up a rule.', 'What changed was the letter.'],
    ['Readers of letters never buy anything', 'Drew the opposite conclusion.', 'Without the letter, there are fewer orders.']),
  scene('A new customer costs ₹ 600 in ads and brings in ₹ 400 with the first order. On average, customers order five times in all, each time for ₹ 400 before advertising and without new ads. How should the campaign be judged?',
    'Worth it, as ₹ 2,000 stand against ₹ 600', 'What counts is what a customer brings in over the whole time.',
    ['A loss, as ₹ 400 is less than ₹ 600', 'Looked at the first order only.', 'Four further orders follow without new ads.'],
    ['A loss, as ads should cost nothing at all', 'Set an impossible measure.', 'New customers hardly ever come without effort.'],
    ['Worth it, with ₹ 1,400 gained on each order', 'Took the gain of five orders for that of one.', '₹ 1,400 is what remains of all five orders together.']),
  scene('Since the shop shows the same people its ad twelve times a day, the click-through rate has fallen from 3% to 0.4%, and complaints come in. What is the best step?',
    'Limit how often one person sees the ad', 'People are tired of it. Fewer showings to each and new pictures help.',
    ['Show it twenty times a day from now on', 'Increased the cause.', 'The weariness and the complaints would grow.'],
    ['Remove the order form from the page', 'Changed a step that is not at fault.', 'The trouble arises before the click.'],
    ['Count only the clicks and not the showings', 'Hid the trouble.', 'The people would be as annoyed as before.']),
  scene('An ad promises “Shoes from ₹ 199”. On the page, the cheapest pair costs ₹ 899. Many click, but nearly no one buys. What should be done?',
    'Let ad and page promise the same', 'Visitors feel deceived and leave. Each of these clicks has cost money.',
    ['Promise “Shoes from ₹ 99” in the ad', 'Deceived people still more.', 'More would click, and more would leave angry.'],
    ['Pay more for each click of this ad', 'Paid more for the same mistake.', 'The visitors would still leave.'],
    ['Hide the price until the end of the order', 'Put off the disappointment.', 'It would come at the last step.']),
  scene('A mailing to 10,000 addresses: 9,000 did not open it. Of the 1,000 who did, 300 clicked and 60 bought. Which change promises the most?',
    'A better subject line and time of sending', 'Nine in ten never see the offer. Those who open the letter click and buy often.',
    ['A new order form with fewer fields on it', 'Improved a step that already works well.', 'One in five of those who click buys. Nine in ten do not even open the letter.'],
    ['A longer letter with many more pictures', 'Improved what 9,000 do not see.', 'They do not even open it.'],
    ['The same letter to them again each morning', 'Pressed instead of improving.', 'People would leave the list.']),
];
const leak = sceneTemplate({ id: 'S17.where-the-funnel-leaks', conceptId: 'c6', difficulty: 'complex', scenes: LEAK, hints: ['Go through the steps: shown, clicked, bought, paid for. At which one are the most people or the most money lost?'] });

// ---------------------------------------------------------------- c7: what a customer costs

const perCustomer = figureTemplate({
  id: 'S17.cost-of-a-new-customer',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const clicks = rng.step(4000, 20_000, 1000);
    const fee = rng.int(4, 15);
    const conv = rng.pick([2, 2.5, 4, 5, 8]);
    const lead = rng.pick([10, 20, 25]);
    const fixed = rng.step(10, 60, 5) * 1000;
    const buyers = (clicks * conv) / 100;
    const leads = (clicks * lead) / 100;
    const total = clicks * fee + fixed;
    const answer = total / buyers;
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${rng.pick(WHO)} has run a pay-per-click campaign. What did one new customer cost?`,
      tables: [table(['Item', 'Figure'], [['Pictures and text for the ad', rupees(fixed)], ['Clicks', count(clicks)], ['Price for a click', rupees(fee)], ['Visitors who left their address (leads)', count(leads)], ['Buyers, as a share of all clicks', `${conv}%`]])],
      conventions: ['All buyers are new customers.', 'Cost per new customer = all costs of the campaign ÷ new customers.'],
      hints: ['How many bought?', 'All costs of the campaign count.'],
      working: [
        { title: 'New customers', text: `${count(clicks)} × ${conv}% = ${count(buyers)}` },
        { title: 'Cost of the campaign', text: `${count(clicks)} × ${rupees(fee)} + ${rupees(fixed)} = ${rupees(total)}` },
        { title: 'For one customer', text: `${rupees(total)} ÷ ${count(buyers)} = ${rupees(answer)}` },
      ],
      explanation: `A click cost only ${rupees(fee)}, but it takes ${Number(toDecimals(100 / conv, 1))} clicks on average for one buyer.`,
      answer,
      errors: [
        err(Math.round((clicks * fee) / buyers), 'Left out the pictures and the text.', `The ${rupees(fixed)} are part of the campaign.`, true),
        err(Math.round((total + fixed) / buyers), 'Counted the pictures and the text twice.', 'They are to be added once.'),
        err(Math.round(total / leads), 'Divided by the leads.', 'Only some of them became customers.'),
        err(Math.round(total / ((leads * conv) / 100)), 'Applied the share of buyers to the leads.', 'It is a share of all clicks.'),
      ],
    };
  },
  check: (q) => (val(q, 'Pictures and text for the ad') + val(q, 'Clicks') * val(q, 'Price for a click')) / ((val(q, 'Clicks') * val(q, 'Buyers, as a share of all clicks')) / 100),
});

const CHANNELS = ['Search ads', 'Social network', 'Mailing', 'Influencer', 'Banner', 'Text messages'] as const;
interface Row { name: string; cost: number; visits: number; conv: number; buyers: number }
const least = (rows: readonly Row[], f: (r: Row) => number) => [...rows].sort((a, b) => f(a) - f(b));
const cheapest = computedTextTemplate({
  id: 'S17.best-channel-for-the-money',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    // Look for four channels in which each short cut leads to another one.
    for (let i = 0; i < 400; i++) {
      const names = rng.shuffle([...CHANNELS]).slice(0, 4);
      const rows: Row[] = names.map((name) => {
        const visits = rng.step(1000, 9000, 500);
        const conv = rng.pick([1, 2, 3, 4, 5, 6]);
        return { name, visits, conv, cost: rng.step(10, 90, 5) * 1000, buyers: (visits * conv) / 100 };
      });
      const each = least(rows, (r) => r.cost / r.buyers) as [Row, Row, Row, Row];
      const total = least(rows, (r) => r.cost) as [Row, Row, Row, Row];
      const click = least(rows, (r) => r.cost / r.visits) as [Row, Row, Row, Row];
      const rate = least(rows, (r) => -r.conv) as [Row, Row, Row, Row];
      if (new Set([each[0].name, total[0].name, click[0].name, rate[0].name]).size < 4) continue;
      const clear = (xs: Row[], f: (r: Row) => number) => f(xs[1] as Row) > f(xs[0] as Row) * 1.04;
      if (!clear(each, (r) => r.cost / r.buyers) || !clear(click, (r) => r.cost / r.visits) || total[0].cost === total[1].cost || rate[0].conv === rate[1].conv) continue;
      const per = (r: Row) => rupees(Math.round(r.cost / r.buyers));
      const [best] = each;
      return {
        text: `${rng.pick(WHO)} has tried four channels for a month. Which of them won new buyers most cheaply?`,
        tables: [table(['Channel', 'Cost', 'Visitors', 'Conversion rate'], rows.map((r) => [r.name, rupees(r.cost), count(r.visits), `${r.conv}%`]))],
        conventions: ['Conversion rate = buyers ÷ visitors. All buyers are new.'],
        hints: ['How many buyers did each channel bring?', 'Divide its cost by them.'],
        working: rows.map((r) => ({ title: r.name, text: `${count(r.visits)} × ${r.conv}% = ${count(r.buyers)} buyers; ${rupees(r.cost)} ÷ ${count(r.buyers)} = ${per(r)}` })),
        explanation: `${best.name} cost ${per(best)} for each buyer, less than any other. Total cost, price for a visitor and conversion rate each show only one side.`,
        correct: best.name,
        errors: [
          err(click[0].name, 'Went by the cost for a visitor.', `Too few of these visitors bought. A buyer cost ${per(click[0])}.`, true),
          err(rate[0].name, 'Went by the highest conversion rate.', `The visitors were dear. A buyer cost ${per(rate[0])}.`),
          err(total[0].name, 'Went by the lowest total cost.', `It brought only ${count(total[0].buyers)} buyers, at ${per(total[0])} each.`),
        ],
      };
    }
    return null;
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => {
      const [name, ...rest] = r as string[];
      const [cost, visits, conv] = rest.map((x) => Number(String(x).replace(/[^\d.]/g, ''))) as [number, number, number];
      return { name: name as string, each: cost / (visits * conv) };
    });
    return rows.reduce((a, b) => (b.each < a.each ? b : a)).name;
  },
});

export const MEASURE: Fact[] = [
  fact('Reach counts people, and impressions count showings.', 'Reach and impressions are two words for the same number.', 'If 100 people see an ad three times each, the reach is 100 and there are 300 impressions.'),
  fact('Impressions can never be lower than the reach.', 'Reach is usually higher than the number of impressions.', 'Whoever is reached has seen the ad at least once.'),
  fact('A low click price can still lead to dear customers.', 'A low click price always leads to cheap customers.', 'If nearly none of the visitors buy, it takes very many clicks for one buyer.'),
  fact('The cost per customer rises if the conversion rate falls.', 'The cost per customer falls if the conversion rate falls.', 'With the same price for a click, more clicks are needed for each buyer.'),
  fact('An ad is worth it if a customer brings in more than the ad for that customer costs.', 'An ad is worth it as soon as many people have seen it.', 'Contribution over the whole time as a customer is set against the cost of winning that customer.'),
  fact('Loyal customers justify a higher cost of winning them.', 'For loyal customers, winning them must cost less than for others.', 'They buy again and again without new ads.'),
  fact('Return on ad spend compares sales with the cost of the ad.', 'Return on ad spend compares clicks with showings.', 'Sales of ₹ 4 for each rupee of advertising make a return of 4.'),
  fact('A return on ad spend above 1 can still mean a loss.', 'A return on ad spend above 1 always means a profit.', 'The goods sold have to be paid for out of the sales too.'),
  fact('Digital ads can be measured more exactly than posters in the street.', 'Posters in the street can be measured more exactly than digital ads.', 'Clicks and purchases are recorded one by one.'),
  fact('In a fair test of two ads, only one thing differs.', 'In a fair test of two ads, as much as possible should differ.', 'Otherwise nobody knows what caused the result.'),
  fact('A good conversion rate cannot make up for the lack of visitors.', 'With a good conversion rate, the number of visitors does not matter.', '10% of 20 visitors are only 2 buyers.'),
  fact('The last click before a purchase does not tell the whole story.', 'The last click before a purchase shows the only channel that had an effect.', 'A letter or a film may have aroused the wish weeks before.'),
  fact('A lead is not yet a customer.', 'A lead is a customer who has paid.', 'Someone has shown interest, for example by leaving a number. The purchase may follow or not.'),
];
const measureTf = tfTemplate({ id: 'S17.tf-figures-of-marketing', conceptId: 'c7', difficulty: 'medium', facts: MEASURE, hints: ['Set up a small example with 100 people and try it.'] });
const measureStatements = statementsTemplate({ id: 'S17.statements-on-the-figures', conceptId: 'c7', difficulty: 'complex', about: 'the figures of digital marketing', facts: MEASURE, hints: ['Set up a small example with 100 people and try each statement.'] });

export const figureTemplates: Template[] = atTwoMarks([words, clickRate, figures, perCustomer, measureTf, people, leak, cheapest, measureStatements]);
