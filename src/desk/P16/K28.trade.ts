/** K28.d2 and K28.d3: a sales manager's bonus after a change of the market, and a buyer who pays in dollars. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, follow, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K28');

// ---------------------------------------------------------------- d2

const MARKETS = [
  { goods: 'room coolers', big: 'an early and very hot summer', small: 'a cool and rainy summer' },
  { goods: 'school bags', big: 'the opening of many new schools', small: 'a long closure of the schools' },
  { goods: 'bicycles', big: 'a rise in the price of petrol', small: 'a cut in the price of petrol' },
  { goods: 'raincoats', big: 'a long monsoon', small: 'a weak monsoon' },
] as const;

function buildMarket(rng: Rng): DeskSheet | null {
  const g = rng.pick(MARKETS);
  const share = rng.pick([8, 10, 12, 15, 20]);
  const expected = rng.step(20_000, 60_000, 5000);
  const real = expected + eitherWay(rng, [4000, 5000, 6000, 8000, 10_000]);
  const [price, margin] = [rng.step(600, 1500, 50), rng.step(150, 350, 10)];
  const market = price + eitherWay(rng, [10, 15, 20, 25, 30]);
  const got = market + eitherWay(rng, [5, 8, 10, 12, 15]);
  const [budget, fair] = [(expected * share) / 100, (real * share) / 100];
  const sold = fair + eitherWay(rng, [100, 150, 200, 250, 300, 400]);
  const [size, part, volume] = [(fair - budget) * margin, (sold - fair) * margin, (sold - budget) * margin];
  const [planPrice, ownPrice] = [(market - price) * sold, (got - market) * sold];
  const own = part + ownPrice;
  if (!apart(size, part, volume, planPrice, ownPrice, own) || got === price || sold < 500) return null;
  const above = volume > 0;
  const due = own > 0;

  return {
    prompt: {
      text: `${pickFirm(rng)} sells ${g.goods}. For the season it had expected a market of ${num(expected)} units and a share of ${share}%. Because of ${real > expected ? g.big : g.small}, the whole market came to ${num(real)} units. The firm sold ${num(sold)}. The usual price in the market moved for all sellers, as the table shows.\n\nThe sales manager gets a bonus for a season in which the sales office has raised the contribution. ${above ? '“We sold more than the budget, so the bonus is clear,” says the manager.' : 'The managing director says: “They sold less than the budget, so there is no bonus.”'}\n\n(a) Split the sales volume variance into market size and market share.\n(b) Split the sales price variance into a planning and an operating part.\n(c) Is the bonus due? Say what you would tell both of them, and what should be done for the next season.`,
      tables: [{ head: ['A unit', 'Budget', 'Usual price in the market', 'Actual'], rows: [['Selling price', inr(price), inr(market), inr(got)], ['Contribution', inr(margin), 'Not known', 'Not asked']] }],
    },
    conventions: ['Units are valued at the budgeted contribution. Variable costs were as budgeted. The size of the market and its usual price are outside the control of the sales office.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('size', towards('Market size variance', size), Math.abs(size), 'Change of the market × planned share × budgeted contribution.'),
      rupeeCheck('share', towards('Market share variance', part), Math.abs(part), 'Units sold less the planned share of the real market, at the budgeted contribution.'),
      rupeeCheck('volume', towards('Sales volume variance', volume), Math.abs(volume), 'Size and share together. Check it with units sold less units budgeted.', follow({ size, share: part })),
      rupeeCheck('planPrice', towards('Sales price variance, planning part', planPrice), Math.abs(planPrice), 'Usual price in the market less planned price, on the units sold.'),
      rupeeCheck('ownPrice', towards('Sales price variance, operating part', ownPrice), Math.abs(ownPrice), 'Own price less usual price in the market, on the units sold.'),
      rupeeCheck('own', towards('Effect of the sales office itself', own), Math.abs(own), 'Market share and the operating part of the price together.', follow({ share: part, ownPrice })),
    ],
    answer: [
      {
        text: `**Workings**\nBudgeted units: ${share}% × ${num(expected)} = ${num(budget)}. Planned share of the real market: ${share}% × ${num(real)} = ${num(fair)}. Sold: ${num(sold)}, a share of ${toDecimals((100 * sold) / real, 1)}%.`,
        tables: [
          statement('(a) and (b) Planning and operating parts', ['Working', 'Planning (₹)', 'Operating (₹)'], [
            ['Market size', `(${num(fair)} − ${num(budget)}) × ${inr(margin)}`, tag(size), ''],
            ['Market share', `(${num(sold)} − ${num(fair)}) × ${inr(margin)}`, '', tag(part)],
            ['Market price', `(${num(market)} − ${num(price)}) × ${num(sold)}`, tag(planPrice), ''],
            ['Own price', `(${num(got)} − ${num(market)}) × ${num(sold)}`, '', tag(ownPrice)],
            ['**Together**', '', tag(size + planPrice), tag(own)],
          ]),
        ],
      },
      { text: `The sales volume variance is ${way(volume)}, and the usual sales price variance ${way(planPrice + ownPrice)}.` },
      {
        text: [
          '**(c) Is the bonus due?**',
          `- **${due ? 'Yes' : 'No'}.** The office itself changed the contribution by ${way(own)}: share ${way(part)}, own price ${way(ownPrice)}.`,
          `- **To the ${above ? 'sales manager' : 'managing director'}.** Sales were ${above ? 'above' : 'below'} the budget, ${above === real > expected ? 'but' : 'although'} the market came to ${real < expected ? 'only ' : ''}${num(real)} units in place of ${num(expected)}. In such a market ${num(fair)} units were to be expected, and ${num(sold)} were sold. ${Math.sign(volume) === Math.sign(part) ? 'The direction is the same, but the size is not.' : 'So the total points the wrong way.'}`,
          Math.sign(part) !== Math.sign(ownPrice)
            ? `- **Read share and price together.** The office ${got > market ? 'held a price above the market and lost share' : 'sold below the market price and gained share'}. ${due === part > 0 ? 'Here the change in share weighs more.' : 'Here the change in price weighs more.'}`
            : `- **Read share and price together.** Both are ${due ? 'favourable, so the office did not buy its share with a low price' : 'adverse: the share fell although the price was below that of the market. Ask about quality, delivery and service'}.`,
          `- **Next season.** Write the market size and the market price of a named source into the rules of the bonus before the season starts. Then nobody can choose the measure afterwards.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Budgeted units of ${num(budget)}, and ${num(fair)} units as the planned share of the real market`),
      step(1, `Market size variance: ${way(size)}`),
      step(1, `Market share variance: ${way(part)}`),
      step(0.5, `Together the sales volume variance: ${way(volume)}`),
      step(1, `Sales price: planning ${way(planPrice)}, operating ${way(ownPrice)}`),
      step(1, `The bonus decided on the ${way(own)} of the office itself`),
      step(1, 'The remark in the question answered with the size of the market'),
      step(0.5, 'A rule for the next season that is fixed in advance'),
    ],
    watch: [
      'Three numbers of units are needed: budget, planned share of the real market, and sold.',
      'Do not judge the office on the volume variance. It holds the size of the market.',
      'Answer the bonus question with yes or no, and then give the reason.',
    ],
  };
}

function verifyMarket(s: DeskSheet): boolean {
  const [expected, share, real, sold] = [grab(s, /market of ([\d,]+) units/), grab(s, /share of (\d+)%/) / 100, grab(s, /came to ([\d,]+) units/), grab(s, /firm sold ([\d,]+)\./)];
  const [price, market, got, margin] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 0, 3), at(s, 0, 1, 1)];
  // Turned into a share of the market first.
  const [size, part] = [(real - expected) * share * margin, (sold / real - share) * real * margin];
  const own = part + sold * (got - market);
  return s.answer.some((p) => p.text.includes(own > 0 ? '**Yes.**' : '**No.**')) && agrees(s, {
    size: Math.round(Math.abs(size)), share: Math.round(Math.abs(part)), volume: Math.round(Math.abs((sold - expected * share) * margin)), planPrice: sold * Math.abs(market - price), ownPrice: sold * Math.abs(got - market), own: Math.round(Math.abs(own)),
  });
}
export const marketUnit = unitOf(2, 'Is the bonus due?', 'Market size and share, a price in two parts, and a claim for a bonus', { build: buildMarket, verify: verifyMarket });

// ---------------------------------------------------------------- d3

const IMPORTS = ['wood pulp', 'raw cashew', 'copper scrap', 'dye base', 'fine wool', 'cocoa beans'] as const;
const usd = (tenths: number) => `$ ${toDecimals(tenths / 10, 2)}`;

function buildDollars(rng: Rng): DeskSheet | null {
  const material = rng.pick(IMPORTS);
  const used = rng.step(2000, 9000, 500);
  const [plan, was] = [rng.int(20, 60), rng.int(80, 88)];
  const now = was + eitherWay(rng, [2, 3, 4, 5, 6]);
  const world = plan + eitherWay(rng, [2, 3, 4, 5]);
  const paid = world + eitherWay(rng, [1, 2, 3]);
  const cover = was + rng.pick([1, 2, 3]);
  const rupees = (tenths: number, rate: number) => (tenths * rate * used) / 10;
  const [exchange, market, buyer] = [rupees(plan, was) - rupees(plan, now), rupees(plan, now) - rupees(world, now), rupees(world, now) - rupees(paid, now)];
  const total = exchange + market + buyer;
  const saved = rupees(paid, now) - rupees(paid, cover);
  if (!apart(exchange, market, buyer, total, exchange + market, saved) || paid === plan) return null;
  const same = Math.sign(total) === Math.sign(buyer);

  return {
    prompt: {
      text: `${pickFirm(rng)} imports ${material} and pays in dollars on delivery. In ${pickMonth(rng)} it bought and used ${num(used)} kg. The usual price variance of this material is reported under the name of the buyer. A trade paper gives the world price of the month.\n\n(a) Work out the price variance in rupees, as it is reported.\n(b) Split it into the effect of the exchange rate, the effect of the world price, and the part of the buyer.\n(c) When the standard was set, the bank had offered dollars for this delivery at a fixed ₹ ${cover}. What would that have changed, and who should have decided on it? What should the report show in future?`,
      tables: [{ head: ['Particulars', 'Standard', 'World market of the month', 'Actual'], rows: [['Price of a kg', usd(plan), usd(world), usd(paid)], ['Rupees for a dollar', `₹ ${was}`, `₹ ${now}`, `₹ ${now}`]] }],
    },
    conventions: ['Work out the effect of the exchange rate first, on the standard price in dollars. Value the other two parts at the exchange rate of the month.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('total', towards('Price variance as reported', total), Math.abs(total), 'Standard price less price paid, both in rupees, on the kilograms used.'),
      rupeeCheck('exchange', towards('Effect of the exchange rate', exchange), Math.abs(exchange), 'Standard price in dollars × the change in rupees for a dollar × kilograms.'),
      rupeeCheck('market', towards('Effect of the world price', market), Math.abs(market), 'Change of the world price in dollars × the exchange rate of the month × kilograms.'),
      rupeeCheck('planning', towards('Planning variance', exchange + market), Math.abs(exchange + market), 'The two parts that no buyer can change.', follow({ exchange, market })),
      rupeeCheck('buyer', towards('Operating variance of the buyer', buyer), Math.abs(buyer), 'What is left of the reported variance. Check it with the price paid against the world price.', (own) => Math.abs(Math.sign(total) * (own.total ?? 0) - Math.sign(exchange + market) * (own.planning ?? 0))),
    ],
    answer: [
      {
        text: `**(a) As reported**\nStandard: ${usd(plan)} × ₹ ${was} × ${num(used)} = ${inr(rupees(plan, was))}. Paid: ${usd(paid)} × ₹ ${now} × ${num(used)} = ${inr(rupees(paid, now))}. The variance is ${way(total)}.\n\n**(b) Three steps from the standard to the price paid**`,
        tables: [
          statement('Price variance in its parts', ['Working', '₹'], [
            ['Exchange rate', `${usd(plan)} × (${was} − ${now}) × ${num(used)}`, tag(exchange)],
            ['World price', `(${usd(plan)} − ${usd(world)}) × ${now} × ${num(used)}`, tag(market)],
            ['**Planning variance**', '', tag(exchange + market)],
            ['Buyer', `(${usd(world)} − ${usd(paid)}) × ${now} × ${num(used)}`, tag(buyer)],
            ['**Price variance**', '', tag(total)],
          ]),
        ],
      },
      {
        text: [
          '**(c) The offer of the bank, and the report**',
          `- **What it would have changed.** ${num(used)} kg × ${usd(paid)} at ₹ ${cover} in place of ₹ ${now}: ${inr(Math.abs(saved))} ${saved > 0 ? 'less' : 'more'}. This is known only now. When the plan was made, nobody knew that a dollar would cost ₹ ${now}.`,
          `- **Who decides.** The treasurer, by a rule of the firm on currency risk, and not the buyer. ${saved > 0 ? 'The rule should not say “always cover”, only because it would have paid this time.' : 'That it would have cost more this time does not make it a mistake: it buys certainty, like an insurance.'}`,
          `- **The buyer.** Against the world price the buyer’s part is ${way(buyer)}. ${same ? 'The reported variance has the same direction, but it gives the buyer ' + (Math.abs(total) > Math.abs(buyer) ? 'more' : 'less') + ' than belongs there.' : 'The reported variance has the opposite direction, so it blames or praises the wrong way.'}`,
          `- **In future.** Show the three parts each month: the exchange rate for the treasurer, the world price for the planners and the pricing of the product, and only the last part for the buyer.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Reported price variance: ${way(total)}`),
      step(1, `Effect of the exchange rate: ${way(exchange)}`),
      step(1, `Effect of the world price: ${way(market)}`),
      step(1, `Part of the buyer: ${way(buyer)}`),
      step(1, `The offer of the bank worked out: ${inr(Math.abs(saved))} ${saved > 0 ? 'less' : 'more'} for the delivery`),
      step(0.5, 'The remark that this is known only afterwards'),
      step(0.5, 'The treasurer named for the currency, by a rule'),
      step(1, 'A report that gives the buyer only the last part'),
    ],
    watch: [
      'Change one thing at a time: first the rupees for a dollar, then the world price, then the price paid.',
      'The order of the steps changes the parts a little. Follow the one that the question gives.',
      'Do not call the offer of the bank a missed chance without saying that nobody could know.',
    ],
  };
}

function verifyDollars(s: DeskSheet): boolean {
  const used = grab(s, /used ([\d,]+) kg/);
  const [p0, p1, p, e0, e1] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 0, 3), at(s, 0, 1, 1), at(s, 0, 1, 2)];
  const r = (x: number) => Math.round(Math.abs(x));
  return agrees(s, { total: r(used * (p0 * e0 - p * e1)), exchange: r(used * p0 * (e0 - e1)), market: r(used * e1 * (p0 - p1)), planning: r(used * (p0 * e0 - p1 * e1)), buyer: r(used * e1 * (p1 - p)) });
}
export const dollarUnit = unitOf(3, 'The buyer who pays in dollars', 'A price variance split into exchange rate, world price and buying, and an offer of the bank', { build: buildDollars, verify: verifyDollars });
