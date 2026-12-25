/** R02 figure templates on prices: basis, the fair price with and without income, storage, the rate hidden in a futures price, arbitrage before and after costs, and the value of an old contract. */
import type { Template } from '../api';
import { arbitrage, fairPrice, growSimple } from '@/engine/markets/futures';
import { roundTo, toDecimals } from '@/engine/math/round';
import {
  IN_MONTHS, LEVEL, LOTS, NO_FRICTION, PAISE, PERCENT, RUPEES, SIMPLE, computedTextTemplate, eText, eTo, err, f4, figureTemplate, grab, keyed, level, money, monthsOf, paise, percents, pickIndex, pickShare, powersOf, rate, readMonths, rupees, tidy, twoMarks,
} from './R02.shared';

const amounts = (q: { prompt: { text: string } }): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
const months = (q: { prompt: { text: string } }, k = 0): number => readMonths([...q.prompt.text.matchAll(new RegExp(IN_MONTHS, 'g'))][k]?.[1]);

// ---------------------------------------------------------------- c3: basis

const THINGS = [['a quintal of cotton', 5200, 7600, 50], ['ten grams of silver', 900, 1400, 10], ['a kilogram of copper', 780, 960, 5], ['a quintal of turmeric', 12000, 16000, 100], ['a kilogram of pepper', 560, 740, 5]] as const;
const basis = computedTextTemplate({
  id: 'R02.basis-and-its-name',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [thing, lo, hi, by] = rng.pick(THINGS);
    const spot = rng.step(lo, hi, by);
    const gap = Math.round((spot * rng.int(8, 35)) / 1000);
    const up = rng.bool();
    const futures = up ? spot + gap : spot - gap;
    const say = (x: number, name: string) => `${x < 0 ? '−' : '+'}${money(Math.abs(x))}: ${name}`;
    const [right, other] = up ? ['contango', 'backwardation'] : ['backwardation', 'contango'];
    return {
      text: `Today, ${thing} costs ${money(spot)} in the spot market. Futures with delivery in ${monthsOf(rng.int(2, 4))} stand at ${money(futures)}. How large is the basis, and what is such a market called?`,
      conventions: ['Basis = futures price − spot price.'],
      hints: ['Contango is the usual case for goods that can be stored.'],
      working: [{ title: 'Basis', text: `${money(futures)} − ${money(spot)} = ${up ? '+' : '−'}${money(gap)}` }],
      explanation: up
        ? 'A futures price above the spot price is called contango. Interest and storage are the usual reason. The gap shrinks to nil by the day of delivery.'
        : 'A futures price below the spot price is called backwardation. It is common when goods are scarce now, or when the underlying pays more income than interest costs.',
      correct: say(up ? gap : -gap, right),
      errors: [
        err(say(up ? -gap : gap, right), 'Turned the difference round.', 'Here the basis is the futures price less the spot price.', true),
        err(say(up ? gap : -gap, other), 'Mixed up the two names.', 'Contango: futures above spot. Backwardation: futures below spot.'),
        err(say(up ? -gap : gap, other), 'Turned both the difference and the name round.', 'Start from the futures price.'),
      ],
    };
  },
  check(q) {
    const [s, f] = amounts(q) as [number, number];
    return `${f > s ? '+' : '−'}${money(Math.abs(f - s))}: ${f > s ? 'contango' : 'backwardation'}`;
  },
});

// ---------------------------------------------------------------- c4: cost of carry without income

const simple = figureTemplate({
  id: 'R02.fair-price-with-simple-interest',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const [spot, r, m] = [rng.step(200, 1500, 20), rng.int(6, 12), rng.int(2, 6)];
    const answer = tidy(fairPrice(spot, growSimple(r, m)));
    return {
      text: `A share of ${pickShare(rng)} stands at ${money(spot)}. Money can be borrowed and lent at ${r}% a year. What is the fair price of a futures contract with delivery in ${monthsOf(m)}, per share?`,
      conventions: [SIMPLE, NO_FRICTION],
      hints: ['What would it cost to buy the share today with borrowed money and to hold it till then?'],
      working: [
        { title: 'Interest', text: `${money(spot)} × ${r}% × ${m} ÷ 12 = ${money((spot * r * m) / 1200)}` },
        { title: 'Fair price', text: `${money(spot)} + ${money((spot * r * m) / 1200)} = ${money(answer)}` },
      ],
      explanation: `Whoever buys by futures pays only on delivery and saves the interest until then. So the futures price is higher by the **cost of carry**: ${money(answer)}. What people expect of the share does not enter.`,
      answer,
      errors: keyed(rng, [
        err(spot * (1 + r / 100), 'Added the interest of a whole year.', `The money is tied up for ${monthsOf(m)}.`),
        err(spot * (1 - (r * m) / 1200), 'Took the interest off.', 'Holding the share costs interest, so the later price is higher.'),
        err(spot, 'Took the price of today.', 'The buyer by futures keeps the money until delivery. This is worth the interest.'),
        err(spot * (1 + (r * m) / 100), 'Took the yearly rate for a rate a month.', `${r}% is the interest of twelve months.`),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] as number) * (1 + ((percents(q)[0] as number) / 100) * (months(q) / 12)),
});

const continuous = figureTemplate({
  id: 'R02.fair-price-with-continuous-interest',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [spot, r, m] = [rng.step(200, 1800, 20), rng.pick([6, 8, 9, 10, 12]), rng.pick([2, 3, 4, 6])];
    const x = (r * m) / 1200;
    if (!Number.isInteger(tidy(x * 1000))) return null;
    const answer = tidy(fairPrice(spot, eTo(x)));
    return {
      text: `A share of ${pickShare(rng)} costs ${money(spot)} today. The riskless rate is ${r}% a year with continuous compounding. What should a forward contract for ${monthsOf(m)} cost per share?`,
      conventions: [NO_FRICTION, `Months count as twelfths of a year. ${eText(x, r / 100, -x)}`],
      hints: ['Rate × time, both for a year, stands above the e.'],
      working: [
        { title: 'Rate × time', text: `${r / 100} × ${m} ÷ 12 = ${tidy(x)}` },
        { title: 'Forward price', text: `${money(spot)} × ${f4(eTo(x))} = ${paise(answer)}` },
      ],
      explanation: `With continuous compounding, money grows by the factor e^(rate × time). The forward price is the price of today, grown at the riskless rate: ${paise(answer)}.`,
      answer,
      errors: keyed(rng, [
        err(spot * eTo(r / 100), 'Took the factor of a whole year.', `The time is ${monthsOf(m)}, so rate × time = ${tidy(x)}.`),
        err(spot * eTo(-x), 'Discounted in place of compounding.', 'The later price is the higher one, as the money is paid later.'),
        err(spot, 'Took the price of today.', 'The buyer saves the interest until delivery and has to pay for it.'),
        err(spot * eTo(x) ** 2, 'Compounded twice.', 'One factor covers the whole time.'),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] as number) * roundTo(Math.exp(((percents(q)[0] as number) / 100) * (months(q) / 12)), 4),
});

const hidden = figureTemplate({
  id: 'R02.rate-hidden-in-the-price',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [spot, m] = [rng.step(200, 1600, 20), rng.pick([2, 3, 4, 6])];
    const futures = Math.round(spot * (1 + (rng.int(40, 150) / 10 / 1200) * m));
    const answer = ((futures / spot - 1) * 1200) / m;
    // Neither the compounded rate nor the one on the futures price may look like a rounding of the answer.
    if (answer > 16 || ((futures / spot) ** (12 / m) - 1) * 100 - answer < 0.16 || answer * (1 - spot / futures) < 0.16) return null;
    return {
      text: `A share costs ${money(spot)}, and its futures for ${monthsOf(m)} stand at ${money(futures)}. A trader buys the share and sells the futures at the same moment. Which yearly return is fixed by this, whatever the share does?`,
      conventions: [SIMPLE, NO_FRICTION],
      hints: ['What is paid today, and what is received for sure on the day of delivery?'],
      working: [
        { title: 'Sure gain', text: `${money(futures)} − ${money(spot)} = ${money(futures - spot)}` },
        { title: 'For the time', text: `${money(futures - spot)} ÷ ${money(spot)} = ${rate((futures / spot - 1) * 100, 3)}` },
        { title: 'For a year', text: `× 12 ÷ ${m} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: 'The pair works like a riskless loan. Its rate is called the **implied repo rate**. If it is above the rate at which one can borrow, buying the share and selling the futures pays.',
      answer,
      errors: keyed(rng, [
        err((futures / spot - 1) * 100, `Stopped at the return for ${monthsOf(m)}.`, `It has to be brought to a year: × 12 ÷ ${m}.`),
        err(((futures / spot - 1) * 100 * m) / 12, 'Multiplied by the part of the year.', 'A year is longer, so the figure must grow.'),
        err(((futures - spot) / futures) * (1200 / m), 'Divided by the futures price.', 'The money laid out is the price of today.'),
        err((futures / spot - 1) * 1200, 'Took the whole return for that of one month.', `It was earned in ${monthsOf(m)}, so it is divided by ${m} first.`),
        err(((futures / spot) ** (12 / m) - 1) * 100, 'Compounded the return.', 'The question asks for simple interest.'),
      ]),
    };
  },
  check(q) {
    const [s, f] = amounts(q) as [number, number];
    return (((f - s) * 12) / months(q) / s) * 100;
  },
});

// ---------------------------------------------------------------- c5: income and storage

const withDividend = figureTemplate({
  id: 'R02.fair-price-with-a-dividend',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [spot, r] = [rng.step(300, 1500, 20), rng.pick([6, 8, 9, 10, 12])];
    const [m, k] = rng.pick([[6, 3], [6, 2], [6, 4], [4, 2], [5, 2], [3, 1]] as const);
    const income = rng.step(6, 30, 2);
    const [all, first, rest] = [(r * m) / 1200, (r * k) / 1200, (r * (m - k)) / 1200];
    if (![all, first, rest].every((x) => Number.isInteger(tidy(x * 1000)))) return null;
    // Both ways round: the dividend brought to today, or grown to the delivery.
    const answer = fairPrice(spot, eTo(all), income * eTo(-first));
    return {
      text: `A share costs ${money(spot)} today. A dividend of ${money(income)} will be paid in ${monthsOf(k)}. The riskless rate is ${r}% a year with continuous compounding. What is the fair price of a forward for delivery in ${monthsOf(m)}?`,
      conventions: ['Ignore margins, tax and dealing costs. Months count as twelfths of a year.', eText(all, -first, first), 'Bring the dividend to today first, and take it off the price of the share.'],
      hints: ['Who receives the dividend: the holder of the share, or the buyer by forward?'],
      working: [
        { title: 'Dividend today', text: `${money(income)} × ${f4(eTo(-first))} = ${paise(income * eTo(-first))}` },
        { title: 'Price without it', text: `${money(spot)} − ${paise(income * eTo(-first))} = ${paise(spot - income * eTo(-first))}` },
        { title: 'Forward price', text: `${paise(spot - income * eTo(-first))} × ${f4(eTo(all))} = ${paise(answer)}` },
      ],
      explanation: 'The buyer by forward does not get the dividend, so its worth of today comes off the price. The rest grows with interest until delivery.',
      answer,
      errors: keyed(rng, [
        err(spot * eTo(all), 'Left out the dividend.', 'It goes to the holder of the share, and the price drops when it is paid.'),
        err((spot - income * eTo(-first)) / eTo(all), 'Discounted in place of compounding.', 'The buyer by forward pays later, so the price has to grow.'),
        err(spot * eTo(all) + income, 'Added the dividend.', 'Income makes holding cheaper, so the later price is lower.'),
        err(spot - income * eTo(-first), 'Stopped before the interest.', 'The price without the dividend has to grow until the delivery.'),
      ]),
    };
  },
  check(q) {
    const [s, d] = amounts(q) as [number, number];
    const [r, k, m] = [(percents(q)[0] as number) / 100, months(q, 0), months(q, 1)];
    const f = (x: number) => roundTo(Math.exp(x), 4);
    return s * f((r * m) / 12) - d * f((-r * k) / 12) * f((r * m) / 12);
  },
});

/** Rate, yield and months for which rate × time has three decimals at most. */
const YIELDS = [6, 7, 8, 9, 10].flatMap((r) => [1, 2, 3, 4].flatMap((y) => [2, 3, 4, 6].map((m) => [r, y, m] as const)))
  .filter(([r, y, m]) => r - y >= 3 && Number.isInteger((r * m * 10) / 12) && Number.isInteger((y * m * 10) / 12));
const indexYield = figureTemplate({
  id: 'R02.fair-index-futures-with-a-yield',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LEVEL,
  build(rng) {
    const spot = rng.step(9000, 30000, 500);
    const [r, y, m] = rng.pick(YIELDS);
    const x = ((r - y) * m) / 1200;
    const answer = fairPrice(spot, eTo(x));
    return {
      text: `The ${pickIndex(rng)} index stands at ${level(spot)}. The riskless rate is ${r}% and the dividend yield of the index ${y}%, both a year and with continuous compounding. At which level should futures for ${monthsOf(m)} stand?`,
      conventions: ['Ignore margins, tax and dealing costs. Months count as twelfths of a year.', eText(x, -x, (r * m) / 1200, ((r + y) * m) / 1200)],
      hints: ['Dividends make holding cheaper. What is the net cost of holding, as a rate?'],
      working: [
        { title: 'Net rate', text: `${r}% − ${y}% = ${r - y}%, for ${monthsOf(m)}: ${tidy(x)}` },
        { title: 'Futures', text: `${level(spot)} × ${f4(eTo(x))} = ${level(Math.round(answer))}` },
      ],
      explanation: 'An index holds many shares that pay on many days. So the income is taken as a steady rate, which comes off the rate of interest.',
      answer,
      errors: keyed(rng, [
        err(spot * eTo((r * m) / 1200), 'Left out the dividend yield.', 'The holder of the shares gets the dividends, and the buyer of the futures does not.'),
        err(spot * eTo(((r + y) * m) / 1200), 'Added the yield to the rate.', 'Dividends are income and make holding cheaper.'),
        err(spot, 'Took the index of today.', `The net cost of holding is ${r - y}% a year.`),
        err(spot * eTo(-x), 'Discounted in place of compounding.', 'The net cost of holding lifts the later level.'),
      ]),
    };
  },
  check(q) {
    const [r, y] = percents(q) as [number, number];
    return grab(q, /stands at ([\d,]+)\./) * roundTo(Math.exp(((r - y) * months(q)) / 1200), 4);
  },
});

const STORED = [['copper', 'tonne', 780000, 960000, 5000], ['cotton', 'bale', 52000, 64000, 500], ['guar seed', 'tonne', 50000, 60000, 500], ['turmeric', 'tonne', 120000, 160000, 1000]] as const;
const storage = figureTemplate({
  id: 'R02.fair-price-of-goods-in-store',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [what, unit, lo, hi, by] = rng.pick(STORED);
    const [spot, r, m] = [rng.step(lo, hi, by), rng.int(7, 12), rng.pick([2, 3, 4, 6])];
    const rent = Math.round((spot * rng.pick([0.002, 0.003, 0.004, 0.005])) / 10) * 10;
    const safe = rng.pick([0.5, 0.6, 1, 1.2]);
    const interest = (spot * r * m) / 1200;
    const insured = (spot * safe * m) / 1200;
    const answer = tidy(spot + interest + rent * m + insured);
    if (!Number.isInteger(tidy(interest * 100)) || !Number.isInteger(tidy(insured * 100))) return null;
    return {
      text: `One ${unit} of ${what} costs ${rupees(spot)} today. A dealer can borrow at ${r}% a year. Storing one ${unit} costs ${rupees(rent)} a month, and insurance ${safe}% of today’s price a year. Up to which price can futures for ${monthsOf(m)} climb before it pays the dealer to buy now, store and deliver?`,
      conventions: [`${SIMPLE} Storage and insurance are paid on the day of delivery. Ignore margins, tax and dealing costs.`],
      hints: ['Add up all that holding costs until the day of delivery.'],
      working: [
        { title: 'Interest', text: `${rupees(spot)} × ${r}% × ${m} ÷ 12 = ${money(interest)}` },
        { title: 'Storage', text: `${m} × ${rupees(rent)} = ${rupees(rent * m)}` },
        { title: 'Insurance', text: `${rupees(spot)} × ${safe}% × ${m} ÷ 12 = ${money(insured)}` },
        { title: 'Upper limit', text: `Together with today’s price: ${money(answer)}` },
      ],
      explanation: 'This is an upper limit only. Below it nobody has to act: users who need the goods in their store will not sell them, even if futures are cheap. The use of having goods at hand is called **convenience yield**.',
      answer,
      errors: keyed(rng, [
        err(spot + interest, 'Counted the interest alone.', 'Storage and insurance are costs of holding too.'),
        err(spot + interest + rent + insured, 'Counted the storage of one month.', `The goods lie in store for ${monthsOf(m)}.`),
        err(spot + interest + rent * m + (spot * safe) / 100, 'Took the insurance of a whole year.', `It is needed for ${monthsOf(m)}.`),
        err(spot + (spot * r) / 100 + rent * m + insured, 'Took the interest of a whole year.', `The money is tied up for ${monthsOf(m)}.`),
        err(spot - interest + rent * m + insured, 'Took the interest off.', 'It is a cost of holding, like the storage.'),
      ]),
    };
  },
  check(q) {
    const [s, rent] = amounts(q) as [number, number];
    const [r, i] = percents(q) as [number, number];
    const m = months(q);
    return s * (1 + ((r + i) * m) / 1200) + m * rent;
  },
});

// ---------------------------------------------------------------- c6: arbitrage

const WAY = { up: 'Buy the share, sell the futures', down: 'Sell the share short, buy the futures' } as const;
const say = (up: boolean, x: number) => `${up ? WAY.up : WAY.down}: ${money(x)}`;
const mispriced = computedTextTemplate({
  id: 'R02.arbitrage-and-its-gain',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [spot, r, m, lot] = [rng.step(200, 1500, 20), rng.int(6, 12), rng.pick([2, 3, 4, 6]), rng.pick(LOTS)];
    const fair = fairPrice(spot, growSimple(r, m));
    const futures = Math.round(fair + (rng.bool() ? 1 : -1) * spot * (rng.int(8, 30) / 1000));
    const trade = arbitrage(futures, fair);
    if (!trade || !Number.isInteger(tidy(fair * 100)) || futures === spot) return null;
    const up = trade.way === 'cash and carry';
    const gain = tidy(trade.gain * lot);
    const plain = tidy(Math.abs(futures - spot) * lot);
    if (new Set([gain, plain, tidy(trade.gain)]).size < 3 || trade.gain < 2) return null;
    return {
      text: `A share of ${pickShare(rng)} costs ${money(spot)}. Futures for ${monthsOf(m)} stand at ${money(futures)}, and one lot has ${lot} shares. Money can be borrowed and lent at ${r}% a year. Which riskless trade is open, and what does it bring per lot on the day of delivery?`,
      conventions: [SIMPLE, NO_FRICTION, 'Shares can be borrowed for a short sale without a fee, and its proceeds can be lent.'],
      hints: ['What is the fair price?', 'Buy what is too cheap, sell what is too dear.'],
      working: [
        { title: 'Fair price', text: `${money(spot)} × (1 + ${r}% × ${m} ÷ 12) = ${money(fair)}` },
        { title: 'Verdict', text: `${money(futures)} is ${up ? 'more' : 'less'}, so the futures are too ${up ? 'dear' : 'cheap'}` },
        { title: 'Gain', text: `${money(trade.gain)} × ${lot} = ${money(gain)}` },
      ],
      explanation: up
        ? `Borrow ${money(spot)}, buy the share, sell the futures. On delivery hand over the share, take ${money(futures)} and repay ${money(fair)}.`
        : `Borrow and sell the share, lend ${money(spot)}, buy the futures. On delivery receive ${money(fair)}, pay ${money(futures)} for the share and give it back.`,
      correct: say(up, gain),
      errors: [
        err(say(!up, gain), 'Turned the trade round.', `The futures are too ${up ? 'dear, so they are sold' : 'cheap, so they are bought'}.`, true),
        err(say(futures > spot, plain), 'Compared the futures with the price of today.', 'The interest until delivery belongs to the fair price.'),
        err(say(up, trade.gain), 'Gave the gain for one share.', `One lot has ${lot} shares.`),
      ],
    };
  },
  check(q) {
    const [s, f] = amounts(q) as [number, number];
    const x = tidy((f - s) * grab(q, /has (\d+) shares/) - (s * grab(q, /has (\d+) shares/) * (percents(q)[0] as number) * months(q)) / 1200);
    return say(x > 0, Math.abs(x));
  },
});

const band = computedTextTemplate({
  id: 'R02.arbitrage-after-its-costs',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [spot, m] = [rng.step(400, 1600, 20), rng.pick([2, 3, 4, 6])];
    const [lend, borrow] = [rng.int(6, 8), rng.int(9, 11)];
    const cost = rng.pick([2, 3, 4, 5]);
    const [top, bottom] = [spot * growSimple(borrow, m) + cost, spot * growSimple(lend, m) - cost];
    const where = rng.int(0, 2);
    const span = top - bottom;
    const futures = Math.round(where === 0 ? top + rng.int(2, 12) : where === 1 ? bottom - rng.int(2, 12) : bottom + span * (0.25 + rng.next() * 0.5));
    if (![top, bottom].every((x) => Number.isInteger(tidy(x * 100))) || Math.abs(futures - top) < 1 || Math.abs(futures - bottom) < 1) return null;
    const pays = (up: boolean, x: number) => `${up ? WAY.up : WAY.down}: ${money(x)} per share`;
    const none = `No trade pays between ${money(bottom)} and ${money(top)}`;
    const correct = futures > top ? pays(true, futures - top) : futures < bottom ? pays(false, bottom - futures) : none;
    const slips = [
      err(futures > top || futures < bottom ? none : pays(futures > (top + bottom) / 2, Math.abs(futures - spot)), futures > top || futures < bottom ? 'Saw the futures within the limits.' : 'Compared the futures with the price of today.', futures > top ? `The futures stand above the upper limit of ${money(top)}.` : futures < bottom ? `The futures stand below the lower limit of ${money(bottom)}.` : 'Interest and costs have to be earned first.', true),
      err(futures > top || futures < bottom ? pays(futures > top, (futures > top ? futures - top : bottom - futures) + cost) : pays(true, top - futures), futures > top || futures < bottom ? 'Left out the dealing costs.' : 'Took the distance to the limit for a gain.', futures > top || futures < bottom ? `They take ${money(cost)} per share.` : 'Below the upper limit, buying the share and selling futures brings a loss.'),
      err(futures > top || futures < bottom ? pays(futures < bottom, futures > top ? futures - top : bottom - futures) : pays(false, futures - bottom), futures > top || futures < bottom ? 'Turned the trade round.' : 'Took the distance to the lower limit for a gain.', futures > top ? 'Futures that are too dear are sold.' : futures < bottom ? 'Futures that are too cheap are bought.' : 'Above the lower limit, selling the share short and buying futures brings a loss.'),
    ];
    if (new Set([correct, ...slips.map((e) => e.value)]).size < 4) return null;
    return {
      text: `A share costs ${money(spot)}, and its futures for ${monthsOf(m)} stand at ${money(futures)}. A trader borrows at ${borrow}% a year but gets only ${lend}% on money lent. All deals of a trade together cost ${money(cost)} per share, paid on the day of delivery. Is there a riskless trade that pays?`,
      conventions: [`${SIMPLE} No dividend falls due before the delivery. Ignore margins and tax.`, 'Shares can be borrowed for a short sale without a fee, and its proceeds can be lent.'],
      hints: ['There are two limits: one for buying the share with a loan, one for selling it short.'],
      working: [
        { title: 'Upper limit', text: `${money(spot)} × (1 + ${borrow}% × ${m} ÷ 12) + ${money(cost)} = ${money(top)}` },
        { title: 'Lower limit', text: `${money(spot)} × (1 + ${lend}% × ${m} ÷ 12) − ${money(cost)} = ${money(bottom)}` },
        { title: 'Futures', text: `${money(futures)}: ${futures > top ? 'above the upper limit' : futures < bottom ? 'below the lower limit' : 'between the limits'}` },
      ],
      explanation: 'With costs and two rates, there is no single fair price but a band. Within it, the futures may stray, as nobody can earn from it. The wider the costs, the wider the band.',
      correct,
      errors: slips,
    };
  },
  check(q) {
    const [s, f, c] = amounts(q) as [number, number, number];
    const [b, l] = percents(q) as [number, number];
    const m = months(q);
    const [up, down] = [f - s - (s * b * m) / 1200 - c, s + (s * l * m) / 1200 - f - c].map(tidy) as [number, number];
    if (up > 0) return `${WAY.up}: ${money(up)} per share`;
    if (down > 0) return `${WAY.down}: ${money(down)} per share`;
    return `No trade pays between ${money(f - (f - s - (s * l * m) / 1200 + c))} and ${money(f - up)}`;
  },
});

// ---------------------------------------------------------------- c8: an old contract

/** With all the decimals that matter for many shares. */
const fine = (x: number) => `₹ ${tidy(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

const old = figureTemplate({
  id: 'R02.value-of-an-old-forward',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [spot, r, m, units] = [rng.step(300, 1500, 20), rng.pick([6, 8, 9, 10, 12]), rng.pick([2, 3, 4, 6]), rng.pick([2000, 4000, 10_000])];
    const x = (r * m) / 1200;
    if (!Number.isInteger(tidy(x * 1000))) return null;
    const agreed = Math.round((spot * (1 + rng.pick([-1, 1]) * rng.int(4, 15) * 0.01)) / 5) * 5;
    const now = spot - agreed * eTo(-x);
    const buyer = now > 0;
    const answer = Math.round(Math.abs(now) * units);
    if (Math.abs(now) < 0.015 * spot) return null;
    return {
      text: `Some months ago, a fund agreed to ${buyer ? 'buy' : 'sell'} ${units.toLocaleString('en-IN')} shares at ${money(agreed)} each by a forward contract. The contract still has ${monthsOf(m)} to run. The share now costs ${money(spot)}, and the riskless rate is ${r}% a year with continuous compounding. What is the contract worth to the fund today?`,
      conventions: [NO_FRICTION, `Months count as twelfths of a year. ${eText(-x, x)}`, 'Bring the agreed price to today, and compare it with the price of the share.'],
      hints: ['The agreed price is paid only at the end. What is it worth today?'],
      working: [
        { title: 'Agreed price today', text: `${money(agreed)} × ${f4(eTo(-x))} = ${fine(agreed * eTo(-x))}` },
        { title: 'Per share', text: buyer ? `${money(spot)} − ${fine(agreed * eTo(-x))} = ${fine(Math.abs(now))}` : `${fine(agreed * eTo(-x))} − ${money(spot)} = ${fine(Math.abs(now))}` },
        { title: 'Contract', text: `× ${units.toLocaleString('en-IN')} = ${rupees(answer)}` },
      ],
      explanation: `On the day it is made, a forward at the fair price is worth nothing to either side. Later it is a gain to one side and an equal loss to the other. Here the ${buyer ? 'buyer' : 'seller'} gains.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(spot - agreed) * units, 'Compared the agreed price with the price of today.', 'The agreed price is paid only at the end, so it has to be brought to today.'),
        err(Math.abs(spot * eTo(x) - agreed) * units, 'Gave the gain on the day of delivery.', 'The worth of today is this sum discounted.'),
        err(Math.abs(spot - agreed * eTo(x)) * units, 'Compounded the agreed price.', 'A later payment is worth less today.'),
        err(Math.abs(spot * eTo(-x) - agreed) * units, 'Discounted the price of the share.', 'The share is priced as of today already.'),
      ]),
    };
  },
  check(q) {
    const [k, s] = amounts(q) as [number, number];
    const units = grab(q, /(?:buy|sell) ([\d,]+) shares/);
    const f = powersOf(q)[0] as number;
    return (q.prompt.text.includes('agreed to buy') ? s - k * f : k * f - s) * units;
  },
});

export const priceTemplates: Template[] = [basis, simple, continuous, hidden, withDividend, indexYield, storage, mispriced, band, old].map((t) => twoMarks(t as Template));
