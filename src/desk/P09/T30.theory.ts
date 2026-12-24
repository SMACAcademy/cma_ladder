/** T30.d4: theory. Why a firm keeps safety stock, what a shortage costs there, which way of ordering fits two of its goods, a claim to be judged, and goods bought only once. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  is: string;
  uncertain: string;
  shortage: string;
  /** Goods that are watched all the time, and why. */
  watched: readonly [goods: string, reason: string];
  /** Goods that are looked at on set days, and why. */
  reviewed: readonly [goods: string, reason: string];
  claim: string;
  reply: string;
  /** Goods bought once, the loss of one too few, the loss of one too many, and which one weighs more. */
  once: readonly [goods: string, few: string, many: string, so: string];
}
const CASES: Case[] = [
  {
    firm: 'Sharada Hospital', is: 'runs its own store for medicines and materials',
    uncertain: 'Nobody knows how many patients come next week, or whether a delivery is held up on the road.',
    shortage: 'an operation that has to be put off, a dear purchase in a hurry, and in the worst case harm to a patient',
    watched: ['heart valves, which are dear and are booked out one by one', 'The records show the stock at any time. The smaller safety stock saves much money with such dear goods, and a low stock is seen at once.'],
    reviewed: ['bandages, cotton and gloves, which come from one dealer each Friday', 'They are cheap, and one order for all of them saves work. The larger safety stock costs little.'],
    claim: 'With a chance of 95%, one patient in twenty gets no medicine', reply: 'This mixes up waits and patients. In one wait out of twenty, the stock is not enough, and even then only the last patients of this wait are affected. The share of the demand served is much higher.',
    once: ['a vaccine for a fever that comes only in one season', 'a patient without protection', 'the cost of a dose that has to be thrown away', 'The first loss is far larger, so the chance of having enough should be high.'],
  },
  {
    firm: 'Nilgiri Mart', is: 'is a supermarket with 6,000 kinds of goods',
    uncertain: 'Sales go up and down with the weather and with offers of other shops, and lorries are late at times.',
    shortage: 'the profit on the lost sale, and perhaps the whole basket of a customer who goes elsewhere',
    watched: ['smart watches, which are kept behind glass and pass the scanner at the till', 'The computer knows the stock after each sale. As the goods are dear, a small safety stock is worth much.'],
    reviewed: ['sixty kinds of spices, which one supplier brings every second Tuesday', 'All kinds can be counted on one round and ordered together.'],
    claim: 'If we order at the average sales of the lead time, we are on the safe side', reply: 'This is wrong. Sales are above the average in about half of all waits. Then the shelf is empty before the lorry comes. A safety stock has to be added.',
    once: ['sweets in boxes with a picture of this year’s festival', 'the profit on a box', 'the cost of a box less the low price after the festival', 'The order follows from both losses and from the chances of the demand, and not from the average alone.'],
  },
  {
    firm: 'Koyna Motors', is: 'builds small lorries on one line',
    uncertain: 'The number of lorries of each type changes from week to week, and some suppliers are not punctual.',
    shortage: 'a line that stands still, with wages and output lost for each hour, although the part itself may be cheap',
    watched: ['gear boxes, each of which is worth more than a month’s wages', 'Each one is booked in and out, so the stock is known. Few pieces in reserve mean little money tied up.'],
    reviewed: ['nuts, clips and washers in open boxes beside the line', 'Booking out each clip would cost more than the clips. A look at the boxes on set days is enough, with plenty in reserve.'],
    claim: 'Our lead time is nine times as long as that of a rival, so we need nine times the safety stock', reply: 'This is too much. The deviation of the use grows with the square root of the time. If all else is equal, three times the safety stock is enough.',
    once: ['spare parts for an old type, which the supplier will make for one last time', 'a customer who cannot be helped later', 'the cost of a part that is never asked for, less its scrap value', 'If a missing part annoys good customers, the first loss is larger, and the last order should be generous.'],
  },
  {
    firm: 'Vasanta Books', is: 'sells school books and novels in twelve shops',
    uncertain: 'A novel may become a success within days, and nobody knows how many children will change school.',
    shortage: 'the profit on the book, and the trust of parents who need it on the first day of school',
    watched: ['dear picture books on art, of which each shop has a few', 'The till reports each sale. With few and dear copies, an order for one good at the right moment is best.'],
    reviewed: ['pencils, pens and exercise books from one wholesaler', 'They sell every day at a low price. One order a week for all of them saves time and carriage.'],
    claim: 'To look at the stock less often saves work and changes nothing else', reply: 'It changes the safety stock. The stock then has to be safe for the time between two looks and for the lead time. More goods are needed for the same chance of having enough.',
    once: ['calendars for the new year', 'the profit on a calendar', 'nearly the whole cost, as nobody wants an old calendar', 'If the second loss is larger than the first, the shops should order less than the middle of the demand.'],
  },
  {
    firm: 'Jhelum Hotels', is: 'owns five hotels near a lake',
    uncertain: 'Guests book late, groups cancel, and the road is closed after heavy rain.',
    shortage: 'a guest who is not served, a taxi to the nearest town, and a bad report that others read',
    watched: ['old wines, which are locked away and signed for', 'The list shows each bottle. The goods are dear, so a small reserve pays.'],
    reviewed: ['soap, towels and paper goods, counted on the first of the month', 'One round through the rooms finds the need for all of them, and they do not spoil.'],
    claim: 'The larger our orders, the smaller the danger in each wait', reply: 'The size of the order does not change what happens in a wait. That depends on the reorder point. But larger orders mean fewer waits in a year, so shortages come less often.',
    once: ['fresh fish for the dinner on New Year’s Eve', 'the profit on a dish and a disappointed guest', 'the cost of fish that cannot be used the next day', 'A dear dish with a high profit speaks for a high chance of having enough.'],
  },
  {
    firm: 'Dhanush Agro', is: 'supplies farmers with seed, tools and pumps',
    uncertain: 'The rains decide when farmers buy, and lorries from the works take between five and nine days.',
    shortage: 'a sale that goes to another dealer, or a farmer who loses days of water in the dry season',
    watched: ['diesel pumps, which are dear and are sold one at a time', 'Each sale is written down, so the stock is known. A low stock is noticed at once.'],
    reviewed: ['hand tools of forty kinds, which one maker delivers on the tenth of each month', 'The maker comes on set days anyway, and all kinds share one journey.'],
    claim: 'The price for lots of 2,000 is lower, so lots of 2,000 are cheaper', reply: 'Not in each case. Larger lots cost more to hold. The firm should compare the yearly cost of goods, orders and stock for the lots that are possible.',
    once: ['seed that sprouts only in the year in which it is bought', 'the profit on a bag and perhaps a customer lost', 'the cost of a bag less its value as fodder', 'The two losses give the critical ratio, and the order should be enough with this chance.'],
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const turned = rng.bool();
  const groups = turned ? [x.reviewed, x.watched] : [x.watched, x.reviewed];
  const [first, second] = groups as [Case['watched'], Case['watched']];
  const way = (g: Case['watched']) => (g === x.watched ? 'A fixed quantity, ordered at a set level' : 'A fixed period, with an order on set days');
  return {
    prompt: {
      text: `${x.firm} ${x.is}. Among its goods are ${first[0]}; and ${second[0]}. It also has to buy ${x.once[0]}. This order cannot be repeated.\n\n(a) Why is it not enough to plan the stock with averages? What does a shortage cost here? (2 marks)\n(b) For each of the first two kinds of goods, should the firm order a fixed quantity at a set level, or order on set days? Give reasons. (2 marks)\n(c) Why does ordering on set days need more safety stock? (1 mark)\n(d) The manager says: “${x.claim}.” Give your view. (1 mark)\n(e) How should the firm decide how much to buy of the goods that it buys only once? (1 mark)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is asked for.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Chance, and the price of a shortage**\n1. **Averages are not enough.** ${x.uncertain} Stock at the average would run out in about half of all waits. Safety stock covers a part of what goes beyond the average.\n2. **A shortage costs** ${x.shortage}. The more it costs, the higher the chance of having enough should be.` },
      { text: `**(b) Two kinds of goods**\n3. **For ${first[0]}:** ${way(first)}. ${first[1]}\n4. **For ${second[0]}:** ${way(second)}. ${second[1]}` },
      { text: '**(c) Safety stock with set days**\n5. **More days are uncertain.** With a set level, an order goes out as soon as the level is reached. So only the lead time has to be made safe. With set days, nothing can be ordered until the next day comes, and these goods need the lead time as well. The stock must be safe for both times together.' },
      { text: `**(d) and (e) The claim, and goods bought only once**\n6. **“${x.claim}.”** ${x.reply}\n7. **For ${x.once[0]}**, the firm compares two losses. For one too few, it is ${x.once[1]}. For one too many, it is ${x.once[2]}. The best order is the smallest one whose chance of being enough reaches loss of one too few ÷ both losses. ${x.once[3]}` },
    ],
    guide: [
      step(1, 'Part (a): demand or delivery varies, with an example from the firm, and safety stock covers this'),
      step(1, 'Part (a): what a shortage costs in this firm'),
      step(1, `Part (b): ${way(first).toLowerCase()} for the first kind of goods, with a reason`),
      step(1, `Part (b): ${way(second).toLowerCase()} for the second kind of goods, with a reason`),
      step(1, 'Part (c): time between two set days and lead time, against the lead time alone'),
      step(1, 'Part (d): a view on the claim, with the right reason'),
      step(1, 'Part (e): the two losses named for these goods, and the critical ratio'),
    ],
    watch: [
      'Take the reasons from the goods: their value, how well the stock is known, and how they are delivered.',
      'Do not mix up the size of an order and the safety stock.',
      'For goods bought only once, the average demand is not always the best order.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return [x.is, x.claim, x.watched[0], x.reviewed[0], x.once[0]].every((t) => s.prompt.text.includes(t))
    && [x.uncertain, x.shortage, x.reply, ...x.once.slice(1)].every((t) => answer.includes(t))
    && answer.includes(`**For ${x.watched[0]}:** A fixed quantity`) && answer.includes(`**For ${x.reviewed[0]}:** A fixed period`)
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T30')(4, 'Theory: safety stock and ways of ordering', 'Why averages are not enough, the cost of a shortage, two ways of ordering, a claim to be judged, and goods bought only once', { build, verify });
