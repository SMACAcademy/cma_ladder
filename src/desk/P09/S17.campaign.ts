/** S17.d1: two channels in figures: rates, cost of a customer, verdict; then where people are lost, the highest price for a click, or the worth of a loyal customer. */
import { toDecimals } from '@/engine/math/round';
import { sceneUnit, type Part } from './S01.kit';

interface Side {
  name: string;
  cost: number;
  shown: number;
  clicks: number;
  buyers: number;
}

interface Campaign {
  firm: string;
  goods: string;
  opening: string;
  a: Side;
  b: Side;
  margin: number;
  /** What the picture or group could be, what the page could be. */
  picture: string;
  page: string;
  /** Orders sent back, in per cent, for the price of a click. */
  back: number;
  /** Orders of a loyal customer in all; how to keep them. */
  orders: number;
  keep: string;
}

/** Rupees; if there are paise, always two digits. */
const inr = (n: number) => `₹ ${n.toLocaleString('en-IN', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = (n: number) => n.toLocaleString('en-IN');
const times = (n: number) => (n === 2 ? 'twice' : `${n} times`);
const pct = (n: number) => `${Number(toDecimals(n, 2))}%`;
const ctr = (s: Side) => (s.clicks / s.shown) * 100;
const conv = (s: Side) => (s.buyers / s.clicks) * 100;
const perClick = (s: Side) => s.cost / s.clicks;
const perBuyer = (s: Side) => s.cost / s.buyers;

const show = (s: Side) => `${s.name}: cost ${inr(s.cost)}, ${num(s.shown)} impressions, ${num(s.clicks)} clicks, ${num(s.buyers)} buyers.`;

type Raw = Omit<Campaign, 'opening'> & { lead: string };
const make = ({ lead, ...c }: Raw): Campaign => ({ ...c, opening: `${lead} ${show(c.a)} ${show(c.b)} All buyers are new. Before advertising, an order brings in a contribution of ${inr(c.margin)}.` });

/** In each case, channel a has the cheaper click and channel b the cheaper buyer. */
export const CAMPAIGNS: Campaign[] = [
  make({
    firm: 'Komal Quilts', goods: 'quilts', lead: 'Komal Quilts sells quilts online and has tried two channels for a month.',
    a: { name: 'Network ad', cost: 48_000, shown: 400_000, clicks: 6000, buyers: 120 }, b: { name: 'Search ad', cost: 45_000, shown: 60_000, clicks: 3000, buyers: 150 },
    margin: 350, picture: 'a picture that shows the quilt on a bed instead of the firm’s sign', page: 'a page that names warmth, size and washing at first sight', back: 10, orders: 3, keep: 'a letter before each winter with matching covers',
  }),
  make({
    firm: 'Tarang Audio', goods: 'loudspeakers', lead: 'Tarang Audio builds loudspeakers and wants to win buyers beyond its own town.',
    a: { name: 'Film ad', cost: 72_000, shown: 600_000, clicks: 9000, buyers: 90 }, b: { name: 'Influencer', cost: 60_000, shown: 80_000, clicks: 2400, buyers: 120 },
    margin: 650, picture: 'a first scene in which one hears the sound at once', page: 'a page with a sound sample, the size and a trial of 14 days', back: 10, orders: 2, keep: 'tips on setting up and an offer of a second pair',
  }),
  make({
    firm: 'Chandan Soaps', goods: 'soaps by hand', lead: 'Chandan Soaps makes soaps by hand and sells them in boxes of twelve.',
    a: { name: 'Banner', cost: 20_000, shown: 500_000, clicks: 4000, buyers: 80 }, b: { name: 'Mailing by a partner', cost: 24_000, shown: 40_000, clicks: 2000, buyers: 160 },
    margin: 200, picture: 'a picture of the herbs in place of a price list', page: 'a page that says for which skin each soap is good', back: 5, orders: 6, keep: 'a reminder after two months, when the box is used up',
  }),
  make({
    firm: 'Pustak Corner', goods: 'boxes of books', lead: 'Pustak Corner sends out boxes of children’s books by age.',
    a: { name: 'Network ad', cost: 36_000, shown: 450_000, clicks: 4500, buyers: 90 }, b: { name: 'Blog on reading', cost: 28_000, shown: 50_000, clicks: 1750, buyers: 140 },
    margin: 300, picture: 'an ad that is shown to parents only, with the age in the headline', page: 'a page that shows which books are in the box', back: 10, orders: 8, keep: 'a letter on each birthday with the box for the next age',
  }),
  make({
    firm: 'Vayu Fans', goods: 'fans', lead: 'Vayu Fans makes fans that use little power and sells them without dealers.',
    a: { name: 'Ad in an app', cost: 60_000, shown: 800_000, clicks: 10_000, buyers: 100 }, b: { name: 'Search ad', cost: 54_000, shown: 90_000, clicks: 3600, buyers: 180 },
    margin: 450, picture: 'the saving on the yearly power bill as the headline', page: 'a page that reckons the saving for the visitor’s own room', back: 10, orders: 2, keep: 'a note on cleaning in spring and an offer for further rooms',
  }),
  make({
    firm: 'Madhur Sweets', goods: 'sweets', lead: 'Madhur Sweets sends sweets to people who live far from home.',
    a: { name: 'Network ad', cost: 30_000, shown: 300_000, clicks: 6000, buyers: 120 }, b: { name: 'Notice in a partner’s app', cost: 21_000, shown: 30_000, clicks: 1500, buyers: 150 },
    margin: 220, picture: 'a picture of the festival table at home, shown to people from that region', page: 'a page that says how long the sweets keep and when they arrive', back: 5, orders: 5, keep: 'a message ten days before each festival',
  }),
];

const compare = (c: Campaign): Part => ({
  ask: `(a) Compare the two channels of ${c.firm}: click-through rate, conversion rate, cost per click and cost per new customer. Which one should the firm go on with? (4 marks)`,
  title: '(a) Two channels in figures',
  points: [
    `**Click-through rate.** It is clicks ÷ impressions. ${c.a.name}: ${num(c.a.clicks)} ÷ ${num(c.a.shown)} = ${pct(ctr(c.a))}. ${c.b.name}: ${num(c.b.clicks)} ÷ ${num(c.b.shown)} = ${pct(ctr(c.b))}. The second one arouses more interest among those who see it.`,
    `**Conversion rate.** It is buyers ÷ clicks. ${c.a.name}: ${num(c.a.buyers)} ÷ ${num(c.a.clicks)} = ${pct(conv(c.a))}. ${c.b.name}: ${num(c.b.buyers)} ÷ ${num(c.b.clicks)} = ${pct(conv(c.b))}. Visitors who come by the second channel want to buy more often.`,
    `**Cost.** For a click: ${inr(perClick(c.a))} against ${inr(perClick(c.b))}. For a new customer: ${inr(c.a.cost)} ÷ ${num(c.a.buyers)} = ${inr(perBuyer(c.a))} against ${inr(c.b.cost)} ÷ ${num(c.b.buyers)} = ${inr(perBuyer(c.b))}. The cheaper click leads to the dearer customer.`,
    `**Verdict.** An order brings in ${inr(c.margin)}. With the first channel, ${inr(perBuyer(c.a) - c.margin)} are lost on each first order. With the second one, ${inr(c.margin - perBuyer(c.b))} remain. The firm should go on with the second, and improve or stop the first.`,
  ],
  guide: ['Both click-through rates, on impressions', 'Both conversion rates, on clicks', 'Cost per click and per new customer for both', 'Verdict by contribution against cost per customer'],
});

const leaks = (c: Campaign): Part => ({
  ask: `(b) Where does ${c.firm} lose people in the first channel, and what could be improved at each step? How can a change be tested fairly? (3 marks)`,
  title: '(b) Where people are lost',
  points: [
    `**Before the click.** Of 1,000 showings, only about ${Number(toDecimals(ctr(c.a) * 10, 1))} lead to a click. Either the picture arouses no interest or the wrong group sees it. An idea: ${c.picture}.`,
    `**After the click.** Of 100 visitors, only ${Number(toDecimals(conv(c.a), 1))} ${conv(c.a) === 1 ? 'buys' : 'buy'}. The others do not find what the ad has promised, or price and form put them off. An idea: ${c.page}.`,
    '**A fair test.** Two versions run at the same time for two like groups, and only one thing differs. The better one is kept. If picture, day and group are changed at once, nobody knows what has helped.',
  ],
  guide: ['Step before the click with a fitting idea', 'Step after the click with a fitting idea', 'Test in which only one thing differs, at the same time'],
});

const dear = (c: Campaign): Part => ({
  ask: `(b) The price for a click in the second channel is going to rise. ${c.back}% of the orders are sent back. Such an order brings no contribution and causes no other cost. Up to what price for a click does the channel pay, if each buyer orders only once? What does the result mean? (3 marks)`,
  title: '(b) What may a click cost?',
  points: [
    `**Orders that are kept.** Of 100 clicks, ${Number(toDecimals(conv(c.b), 1))} lead to an order. After returns, ${Number(toDecimals(conv(c.b), 1))} × ${100 - c.back}% = ${Number(toDecimals((conv(c.b) * (100 - c.back)) / 100, 2))} orders remain.`,
    `**Highest price.** These bring in ${Number(toDecimals((conv(c.b) * (100 - c.back)) / 100, 2))} × ${inr(c.margin)} = ${inr(Number(toDecimals((conv(c.b) * (100 - c.back) * c.margin) / 100, 2)))}. Divided by the 100 clicks, one click is worth ${inr(Number(toDecimals((conv(c.b) * (100 - c.back) * c.margin) / 10_000, 2)))}, against a price of ${inr(perClick(c.b))} today.`,
    '**Meaning.** At this price, the ad earns nothing and loses nothing. Below it there is a gain. The limit rises if more visitors buy, if fewer orders come back, or if buyers order again.',
  ],
  guide: ['Orders kept out of 100 clicks', 'Contribution divided by 100 clicks, compared with the price today', 'Break-even explained, and what moves the limit'],
});

const loyal = (c: Campaign): Part => ({
  ask: `(b) Someone objects: “A buyer orders ${times(c.orders)} in all, and only the first order costs advertising.” How does this change the verdict on the first channel? What must be checked, and how can ${c.firm} keep its buyers? (3 marks)`,
  title: '(b) The worth of a loyal customer',
  points: [
    `**New sum.** Over the whole time, a buyer brings in ${c.orders} × ${inr(c.margin)} = ${inr(c.orders * c.margin)}. After ${inr(perBuyer(c.a))} for the ad, ${inr(c.orders * c.margin - perBuyer(c.a))} remain. On this view the first channel pays too, though the second is still better.`,
    `**What must be checked.** Do buyers from this channel really order ${times(c.orders)}? Those who were won by chance may be less loyal. The later orders also bring in money only later, while the ad has to be paid for now.`,
    `**Keeping buyers.** Someone who already knows the firm can be reached cheaply, with consent, by mail or by phone. Here this could be ${c.keep}. Each further order spreads the cost of winning the customer.`,
  ],
  guide: ['Contribution over all orders against the cost of winning the customer', 'Doubt about loyalty or time of payment', 'Fitting way to keep buyers by mail or phone'],
});

export const campaignUnit = sceneUnit<Campaign>('S17', 1, {
  title: 'Two channels in figures',
  asks: 'Click-through rate, conversion rate, cost per click and per customer of two channels with a verdict, then three points on lost visitors, on the highest price for a click or on loyal customers',
  scenes: CAMPAIGNS,
  opening: (c) => c.opening,
  first: compare,
  seconds: [leaks, dear, loyal],
  convention: 'Click-through rate = clicks ÷ impressions. Conversion rate = buyers ÷ clicks. Cost per new customer = cost ÷ buyers. Show your working and round to two decimal places where needed.',
  own: (c) => [inr(perBuyer(c.a)), inr(perBuyer(c.b)), inr(c.a.cost)],
  watch: [
    'Say by what you divide: click-through rate by impressions, conversion rate by clicks.',
    'Do not judge by the price for a click. What counts is the cost for a buyer.',
    'Set the cost for a buyer against the contribution and not against the selling price.',
  ],
});
