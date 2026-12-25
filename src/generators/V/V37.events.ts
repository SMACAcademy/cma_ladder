/** V37 figure templates on news: half-expected news, the forecast of a fair game, abnormal returns, their sum, leaks, and the test of an average. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { abnormal, priceAfterNews, tValue } from '@/engine/investment/efficiency';
import { toDecimals } from '@/engine/math/round';
import {
  MODEL, PAISE, PERCENT, RUPEES, add, apart, at, bare, computedTextTemplate, daysTable, err, figureTemplate, gap, grab, keyed, money, moved,
  percents, pickListed, rate, readDays, readRate, rupees, tidy, twoMarks,
} from './V37.shared';

// ---------------------------------------------------------------- c1: only the surprise moves the price

const EVENTS = [
  { what: 'win the contract for a metro line', yes: 'The contract goes to the company', no: 'The contract goes to a rival' },
  { what: 'get the licence for a new medicine', yes: 'The licence is granted', no: 'The licence is refused' },
  { what: 'win its case about a patent', yes: 'The court decides for the company', no: 'The court decides against the company' },
  { what: 'get the permit for a second port', yes: 'The permit is given', no: 'The permit is refused' },
  { what: 'be chosen as supplier of a State power company', yes: 'The company is chosen', no: 'Another supplier is chosen' },
] as const;

const surprise = figureTemplate({
  id: 'V37.price-after-half-expected-news',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const e = rng.pick(EVENTS);
    const [price, worth, chance, happens] = [rng.step(150, 480, 10), rng.int(15, 45), rng.pick([20, 25, 30, 40, 60, 70, 75, 80]), rng.bool()];
    const shares = rng.pick([2, 4, 5, 8, 10]);
    const answer = priceAfterNews(price, worth, chance, happens);
    const [up, other] = [(worth * (100 - chance)) / 100, (worth * chance) / 100];
    return {
      text: `Everybody knows that ${pickListed(rng)} may ${e.what}. This would add ₹ ${worth * shares} crore to the present value of its cash flows, and without it nothing is added. The company has ${shares} crore shares. Investors put the chance at ${chance}%, and the share stands at ₹ ${price}. Now the news comes: **${(happens ? e.yes : e.no).replace(/^./, (c) => c.toLowerCase())}**. At which price should the share stand at once, if the market is efficient?`,
      conventions: ['The price of today holds the expected value of the event. The chance is not related to the rest of the market. Nothing else changes.'],
      hints: ['Which part of the value was in the price already?'],
      working: [
        { title: 'Value of the event for one share', text: `₹ ${worth * shares} crore ÷ ${shares} crore = ₹ ${worth}` },
        { title: 'Already in the price', text: `${chance}% × ₹ ${worth} = ${money(other)}` },
        { title: 'Price after the news', text: happens ? `₹ ${price} + (₹ ${worth} − ${money(other)}) = ${PAISE.text(answer)}` : `₹ ${price} − ${money(other)} = ${PAISE.text(answer)}` },
      ],
      explanation: happens
        ? `Only the surprise moves the price. ${money(other)} was paid for beforehand, so ${money(up)} is left to come.`
        : `The hope was worth ${money(other)} in the price, and it is gone. A fall on this day is no overreaction.`,
      answer,
      errors: keyed(rng, happens
        ? [
            err(price + worth, 'Added the full value of the event.', `The market had put a chance of ${chance}% on it. This part was in the price.`),
            err(price, 'Took the price to hold everything already.', 'It held the expected value only. Certainty is worth more.'),
            err(price + other, 'Added the part that was in the price already.', 'What is missing is the other part.'),
            err(price - other, 'Let good news lower the price.', 'The hope has come true, so nothing has to come off.'),
          ]
        : [
            err(price - worth, 'Took the full value of the event off.', `Only ${chance}% of it had been in the price.`),
            err(price, 'Took bad news about something that never came for no news.', 'The price held a hope, and the hope is gone.'),
            err(price - up, 'Took off the part that was never in the price.', `The market had paid for ${chance}% of the value.`),
            err(price + up, 'Let bad news raise the price.', 'The chance falls from its old level to nil.'),
          ]),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [value, shares, chance, price] = [grab(q, /add ₹ (\d+) crore/), grab(q, /has (\d+) crore shares/), grab(q, /chance at (\d+)%/), grab(q, /stands at ₹ (\d+)/)] as [number, number, number, number];
    const without = price - ((value / shares) * chance) / 100;
    const good = EVENTS.some((e) => t.includes(e.yes.replace(/^./, (c) => c.toLowerCase())));
    return good ? without + value / shares : without;
  },
});

// ---------------------------------------------------------------- c2: the best forecast

const forecast = figureTemplate({
  id: 'V37.best-forecast-after-a-rise',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [price, need, past, div] = [rng.step(200, 900, 50), rng.int(10, 18), rng.pick([-30, -25, -20, 20, 25, 30, 40]), rng.int(4, 14)];
    const answer = tidy(price * (1 + need / 100) - div);
    return {
      text: `The share of ${pickListed(rng)} stands at ${rupees(price)}. Over the last three months it ${moved(past)}. For its risk, investors require ${need}% a year. A dividend of ₹ ${div} is expected in one year. In a market where shares are a **fair game**, what is the best forecast of the price in one year, just after the dividend?`,
      conventions: ['Fair game: the expected return equals the required return, whatever past prices did.'],
      hints: ['Does the move of the last three months say anything about the next year?'],
      working: [{ title: 'Price in one year', text: `${rupees(price)} × ${bare(1 + need / 100)} − ₹ ${div} = ${rupees(answer)}` }],
      explanation: `The past ${past > 0 ? 'rise' : 'fall'} is in the price of today. From here, the share is expected to earn ${need}%, partly as a dividend. The true price will differ from this forecast, up or down.`,
      answer,
      errors: keyed(rng, [
        err(price * (1 + need / 100), 'Forgot the dividend.', 'The holder gets it apart from the price, and the price falls by it.'),
        err(tidy(price * (1 + past / 100) - div), 'Let the last move go on.', 'In a fair game, past moves do not foretell the next one.'),
        err(price, 'Took a random walk for no expected change at all.', 'Changes scatter around the required return and not around nil.'),
        err(price - div, 'Left out the required return.', 'Nobody would hold the share for a dividend that is taken off the price.'),
        err(tidy(price * (1 + need / 100) + div), 'Added the dividend to the price.', 'After payment the money has left the company.'),
      ]),
    };
  },
  check: (q) => {
    const [p, d] = [grab(q, /stands at ₹ ([\d,]+)/), grab(q, /dividend of ₹ (\d+)/)] as [number, number];
    return p + (p * grab(q, /require (\d+)%/)) / 100 - d;
  },
});

// ---------------------------------------------------------------- c5: event studies

const oneDay = computedTextTemplate({
  id: 'V37.abnormal-return-of-a-day',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [a, b] = [rng.pick([0.1, 0.2, 0.3]), rng.pick([0.5, 0.6, 0.8, 1.2, 1.4, 1.5])];
    const m = rng.pick([-3, -2.5, -2, -1.5, 1.5, 2, 2.5, 3]);
    const answer = tidy(rng.pick([-1, 1]) * (rng.int(4, 32) / 10));
    const r = tidy(a + b * m + answer);
    const slips = [answer, r - m, r - b * m, r + a + b * m, -answer, r].map((x) => gap(tidy(x)));
    if (r === 0 || Math.abs(r - m) < 0.15 || !apart(...slips)) return null;
    const what = rng.pick(['its yearly results', 'a new plant', 'a change of its managing director', 'the sale of a division', 'a larger dividend']);
    return {
      text: `Before the event, the daily returns of ${pickListed(rng)} followed this line, in percent: share = ${a} + ${b} × market. On the day on which it announced ${what}, the share ${moved(r)} and the market ${moved(m)}. What was the abnormal return of the day?`,
      conventions: [MODEL],
      hints: ['What would the line have given on this day?'],
      working: [
        { title: 'Return to be expected', text: `${a} + ${b} × ${bare(m)} = ${rate(a + b * m)}` },
        { title: 'Abnormal return', text: `${rate(r)} − ${m > 0 ? rate(a + b * m) : `(${rate(a + b * m)})`} = ${gap(answer)}` },
      ],
      explanation: `${gap(answer)}. ${answer > 0 ? 'The news was better than expected.' : 'The news was worse than expected.'} The rest of the move is what the line gives for this day.`,
      correct: gap(answer),
      errors: [
        err(at(slips, 1), 'Took the return of the market off as it stands.', `This share moves ${b} times as far as the market.`, true),
        err(at(slips, 2), 'Left out the fixed part of the line.', `The share earns ${a}% a day apart from the market.`),
        err(at(slips, 3), 'Added the return to be expected.', 'It has to be taken off, as it has nothing to do with the news.'),
        err(at(slips, 4), 'Took actual off expected.', 'A return above the expected one is a gain.'),
        err(at(slips, 5), 'Took the whole move for the effect of the news.', 'The market moved on this day as well.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [, a, b] = /= ([\d.]+) \+ ([\d.]+) × market/.exec(t) ?? [];
    const [, s, r, , m2, m] = /the share (rose|fell) by ([\d.]+)%( and the market (rose|fell) by ([\d.]+)%)/.exec(t) ?? [];
    const [own, market] = [(s === 'fell' ? -1 : 1) * Number(r), (m2 === 'fell' ? -1 : 1) * Number(m)];
    return gap(tidy(own - Number(a) - Number(b) * market));
  },
});

const cumulative = computedTextTemplate({
  id: 'V37.cumulative-abnormal-return',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const [a, b] = [rng.pick([0.1, 0.2]), rng.pick([0.5, 0.8, 1.2, 1.5])];
    const days = [-1, 0, 1, 2];
    const sign = rng.pick([-1, 1]);
    const market = days.map(() => rng.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]));
    const own = [rng.int(-3, 9), rng.int(18, 48), rng.int(-9, 9), rng.int(-5, 5)].map((x) => (sign * x) / 10);
    const share = days.map((_, i) => tidy(a + b * at(market, i) + at(own, i)));
    const [answer, m, r] = [add(own), add(market), add(share)];
    const slips = [answer, at(own, 1), r - m, r, r - b * m, r - a - b * m, at(own, 1) + at(own, 2) + at(own, 3)].map((x) => gap(tidy(x)));
    if (share.includes(0) || Math.abs(answer) < 0.5 || !apart(...slips)) return null;
    return {
      text: `In quiet times, the daily returns of ${pickListed(rng)} follow this line, in percent: share = ${a} + ${b} × market. On Day 0 it announced ${rng.pick(['a takeover', 'its results', 'a share split', 'a large order', 'a new product'])}. What is the cumulative abnormal return from Day −1 to Day +2?`,
      tables: [daysTable(days, share, market)],
      conventions: [MODEL, 'Cumulative means: the abnormal returns of the days are added up.'],
      hints: ['You may work day by day, or with the totals of the four days.', 'The fixed part of the line counts once for each day.'],
      working: [
        { title: 'Abnormal returns', text: days.map((d, i) => `${d === 0 ? 'Day 0' : `Day ${d < 0 ? '−' : '+'}${Math.abs(d)}`}: ${gap(at(own, i))}`).join('; ') },
        { title: 'Total', text: gap(answer) },
        { title: 'Check with the totals', text: `${bare(r)} − (4 × ${a} + ${b} × ${bare(m)}) = ${bare(answer)}` },
      ],
      explanation: `${gap(answer)} over the four days. If the market is efficient, most of this comes on Day 0, and the days after it bring no steady drift.`,
      correct: gap(answer),
      errors: [
        err(at(slips, 1), 'Stopped at Day 0.', 'The question asks for all four days together.', true),
        err(at(slips, 2), 'Took the return of the market off as it stands.', `The line gives ${a} + ${b} × market.`),
        err(at(slips, 3), 'Added up the actual returns.', 'The part that comes from the market has to be taken off.'),
        err(at(slips, 4), 'Left out the fixed part of the line.', `${a}% for each of the four days belongs to the return to be expected.`),
        err(at(slips, 5), 'Took the fixed part of the line off once.', 'It counts for each of the four days.'),
        err(at(slips, 6), 'Left out the day before the news.', 'News may leak, so the window begins on Day −1.'),
      ],
    };
  },
  check(q) {
    const [, a, b] = /= ([\d.]+) \+ ([\d.]+) × market/.exec(q.prompt.text) ?? [];
    return gap(tidy(readDays(q).reduce((s, d) => s + abnormal(d.share, Number(a), Number(b), d.market), 0)));
  },
});

const leak = figureTemplate({
  id: 'V37.part-of-the-move-before-the-news',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const before = [rng.int(2, 9), rng.int(4, 16), rng.int(8, 26)].map((x) => x / 10);
    const [day, after] = [rng.int(15, 60) / 10, rng.int(1, 8) / 10];
    const [early, total] = [add(before), add([...before, day, after])];
    const answer = (early / total) * 100;
    const names = ['Day −3', 'Day −2', 'Day −1', 'Day 0', 'Day +1'];
    return {
      text: `A study looks at ${rng.pick([40, 50, 60, 80])} companies that received a takeover offer. Day 0 is the day on which each offer was made public. The table shows the average abnormal return of their shares. What part of the whole reaction came **before** the offers were public?`,
      tables: [table(['Day', 'Average abnormal return'], [...before, day, after].map((x, i) => [names[i] as string, `+${rate(x)}`]))],
      conventions: ['The whole reaction is the cumulative average abnormal return of the five days.'],
      hints: ['Add up the days before Day 0, then all the days.'],
      working: [
        { title: 'Before Day 0', text: `${before.map((x) => bare(x)).join(' + ')} = ${bare(early)}` },
        { title: 'All five days', text: bare(total) },
        { title: 'Part', text: `${bare(early)} ÷ ${bare(total)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}% of the gain was made before the public knew. Somebody traded on leaks or on good guesses. Prices took in more than the public news, but slowly, so those who knew could gain. This speaks against the strong form.`,
      answer,
      errors: keyed(rng, [
        err(((early + day) / total) * 100, 'Counted Day 0 as well.', 'On Day 0 the offer was public.'),
        err((early / (total - early)) * 100, 'Divided by what came later.', 'The part is measured against the whole.'),
        err((early / day) * 100, 'Divided by the return of Day 0 alone.', 'The whole reaction holds all five days.'),
        err((at(before, 2) / total) * 100, 'Took the last day before the offer only.', 'The rise began on Day −3.'),
        err((day / total) * 100, 'Gave the part of Day 0.', 'The question asks for the days before it.'),
      ]),
    };
  },
  check: (q) => {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readRate((r[1] ?? '').replace('+', '')));
    return 100 - ((at(xs, 3) + at(xs, 4)) * 100) / xs.reduce((s, x) => s + x, 0);
  },
});

const LUCK = 'chance alone may explain it';
const REAL = 'more than chance explains';
const said = (t: number) => `${toDecimals(t, 2)} standard errors: ${t > 2 ? REAL : LUCK}`;
const significance = computedTextTemplate({
  id: 'V37.is-the-average-more-than-chance',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const root = rng.pick([4, 5, 6, 7, 8, 9, 10]);
    const s = rng.int(20, 60) / 10;
    const x = rng.int(4, 24) / 10;
    const t = tValue(x, s, root * root);
    const turned = `${toDecimals(t, 2)} standard errors: ${t > 2 ? LUCK : REAL}`;
    const slips = [said(t), turned, said(x / s), said(tValue(x, s, root)), said((x * root * root) / s), said(s / (x * root))];
    if (Math.abs(t - 2) < 0.2 || t > 5 || t < 0.7 || (t > 2) !== rng.bool() || Math.abs(((t * 100) % 1) - 0.5) < 0.04 || !apart(...slips)) return null;
    return {
      text: `A study asks whether shares rise when a company joins a well-known index. For ${root * root} companies, the average abnormal return on the day of the news was +${rate(x)}. The standard deviation of the ${root * root} abnormal returns was ${rate(s)}. How far from nil does the average lie, and what follows?`,
      conventions: ['Standard error of an average = standard deviation ÷ √(number of companies). The companies are unrelated.', 'An average more than 2 standard errors from nil counts as more than chance.'],
      hints: ['An average scatters less than a single company.'],
      working: [
        { title: 'Standard error', text: `${rate(s)} ÷ √${root * root} = ${rate(s / root, 4)}` },
        { title: 'Distance from nil', text: `${bare(x)} ÷ ${bare(s / root, 4)} = ${toDecimals(t, 2)}` },
      ],
      explanation: t > 2
        ? `${toDecimals(t, 2)} standard errors is beyond 2, so chance is a poor explanation. That prices react to news is no fault of the market. A fault would be a drift on later days.`
        : `${toDecimals(t, 2)} standard errors is within 2. An average of this size turns up by chance too often. The study does not show that there is no effect. It only has not proved one.`,
      correct: said(t),
      errors: [
        err(turned, 'Drew the wrong verdict from the right figure.', `The limit is 2 standard errors, and the average lies ${toDecimals(t, 2)} away.`, true),
        err(at(slips, 2), 'Set the average against the scatter of single companies.', `An average of ${root * root} companies scatters less, by the root of their number.`),
        err(at(slips, 3), 'Took the root of the number twice.', `√${root * root} = ${root}. No further root is needed.`),
        err(at(slips, 4), 'Divided by the number of companies and not by its root.', 'The scatter of an average shrinks with the root only.'),
        err(at(slips, 5), 'Turned the ratio upside down.', 'The average stands on top, the standard error below.'),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /For (\d+) companies/);
    const [x, s] = percents(q) as [number, number];
    return said(Math.sqrt((n * x * x) / (s * s)));
  },
});

export const eventTemplates: Template[] = [forecast, surprise, oneDay, cumulative, leak, significance].map((t) => twoMarks(t as Template));
