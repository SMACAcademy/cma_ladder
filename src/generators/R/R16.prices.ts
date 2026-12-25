/** R16 figure templates on prices: baskets, over- and undervaluation, one year and several years of inflation, missing inflation, the real rate of exchange (c1, c2, c3, c7). */
import { basketRate, changePct, foreignInflation, homeInflation, pacePath, paceRate, realIndex } from '@/engine/markets/parity';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  FOUR, GIVES, NUMBER, PERCENT, RATE4, RUPEES, TWO, USD, EUR, GBP, SGD, YEARLY, aOne, computedTextTemplate, err, fc, fineTemplate, grab, growthText, inflAbroad, inflIndia, inr, keyed, p2, patiently, pct, pickTrader, placeOf, plain, r4, rs4, spotOf, twoMarks, PAIRS,
} from './R16.shared';

const BASKETS = ['food for a family', 'school things', 'medicines', 'clothes for a child', 'tools for a household', 'books for a course', 'goods for a small kitchen', 'things for a sports club'] as const;
const FROM = 'costs ₹ ([\\d.]+\\d)';
const spotIn = (q: { prompt: { text: string } }) => Number((new RegExp(FROM).exec(q.prompt.text) as RegExpExecArray)[1]);
const infl = (q: Parameters<typeof grab>[0]): [number, number] => [grab(q, /([\d.]+)%(?: a year)? in India/), grab(q, /([\d.]+)%(?: a year)? in (?!India)/)];

// ---------------------------------------------------------------- c1

const basket = fineTemplate({
  id: 'R16.rate-from-two-baskets',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RATE4('unit'),
  apart: 0.5,
  build: patiently((rng) => {
    const [c, what] = [rng.pick(PAIRS), rng.pick(BASKETS)];
    const abroad = rng.int(8, 48) * 5;
    const fair = rng.int(Math.round(c.mid[0] * 0.3) * 4, Math.round(c.mid[1] * 0.85) * 4) / 4;
    const home = abroad * fair;
    const market = spotOf(rng, c);
    if (home % 5 !== 0 || Math.abs(market - fair) < 6) return null;
    return {
      format: RATE4(c.sign),
      text: `A basket with ${what} costs ${inr(home)} in India and ${fc(c, abroad)} in ${placeOf(c)}. In the market, one ${c.one} costs ${rs4(market)}. Which rate follows from purchasing power parity in its absolute form?`,
      conventions: [GIVES(c), 'Both baskets hold the same goods. Costs of transport and duties are left out.'],
      hints: [`At which price of ${aOne(c)} do both baskets cost the same?`],
      working: [{ title: 'Rate of the baskets', text: `${plain(home)} ÷ ${plain(abroad)} = ${rs4(fair)}` }],
      explanation: `At this rate, ${fc(c, abroad)} is just ${inr(home)}. The market rate is not needed. It only shows how far the market is from this rule.`,
      answer: basketRate(home, abroad),
      errors: keyed(rng, [
        err(market, 'Took the market rate.', 'The question is about the rate at which both baskets cost the same.'),
        err((market + fair) / 2, 'Took the middle of market rate and basket rate.', 'The rule uses the two prices only.'),
        err((market * market) / fair, 'Turned the gap to the market round.', 'Divide the price in rupees by the price abroad.'),
        err(fair * (fair / market), 'Set the gap to the market off twice.', 'The two prices alone give the rate.'),
        err(home / market, 'Changed the Indian basket at the market rate.', `This gives the price of the Indian basket in ${c.many}.`),
      ], 3),
    };
  }, 80),
  check(q) { return grab(q, /costs ₹ ([\d,]+) in India/) / grab(q, /and \D+([\d,]+) in/); },
});

const valued = computedTextTemplate({
  id: 'R16.too-dear-or-too-cheap',
  conceptId: 'c1',
  difficulty: 'medium',
  build: patiently((rng) => {
    const [c, under] = [rng.pick(PAIRS), rng.bool()];
    const what = rng.pick(BASKETS);
    const abroad = rng.int(8, 40) * 5;
    const market = spotOf(rng, c);
    const fair = roundTo(market * (under ? rng.int(40, 82) / 100 : rng.int(112, 150) / 100), 0);
    const home = abroad * fair;
    // What one rupee buys abroad in the market, against what it should buy.
    const gap = (fair / market - 1) * 100;
    const other = (market / fair - 1) * 100;
    if (Math.abs(Math.abs(gap) - Math.abs(other)) < 1.5) return null;
    const say = (x: number, dear: boolean) => `The rupee is ${dear ? 'over' : 'under'}valued by ${p2(Math.abs(x))}`;
    return {
      text: `A basket with ${what} costs ${inr(home)} in India and ${fc(c, abroad)} in ${placeOf(c)}. In the market, one ${c.one} costs ${rs4(market)}. What do the baskets say about the rupee?`,
      conventions: [GIVES(c), `Both baskets hold the same goods. Measure what a rupee is worth in ${c.many}: market against parity. ${TWO}`],
      hints: ['First find the rate at which both baskets cost the same.', 'Then compare the worth of a rupee at both rates.'],
      working: [
        { title: 'Rate of the baskets', text: `${plain(home)} ÷ ${plain(abroad)} = ${rs4(fair)}` },
        { title: 'Worth of a rupee', text: `1 ÷ ${r4(market)} in the market, 1 ÷ ${r4(fair)} by the baskets` },
        { title: 'Market against parity', text: `${r4(fair)} ÷ ${r4(market)} − 1 = ${p2(gap)}`.replace(/= -/, '= −') },
      ],
      explanation: `The market asks ${under ? 'more' : 'fewer'} rupees for ${aOne(c)} than the baskets. So the rupee counts for ${under ? 'less' : 'more'} in the market than it buys at home.`,
      correct: say(gap, !under),
      errors: [
        err(say(gap, under), 'Turned the direction round.', under ? 'A dear foreign currency means a cheap rupee.' : 'A cheap foreign currency means a dear rupee.', true),
        err(say(other, !under), `Measured the ${c.one} instead of the rupee.`, `This is by how much the ${c.one} is ${under ? 'over' : 'under'}valued.`),
        err(say(other, under), `Took the figure and the direction of the ${c.one}.`, 'The question is about the rupee.'),
      ],
    };
  }, 40),
  check(q) {
    const fair = grab(q, /costs ₹ ([\d,]+) in India/) / grab(q, /and \D+([\d,]+) in/);
    const market = grab(q, /one [A-Za-z ]+ costs ₹ ([\d.]+\d)/);
    const g = (1 / market / (1 / fair) - 1) * 100;
    return `The rupee is ${g > 0 ? 'over' : 'under'}valued by ${p2(Math.abs(g))}`;
  },
});

// ---------------------------------------------------------------- c2

const oneYear = fineTemplate({
  id: 'R16.rate-after-one-year-of-inflation',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const c = rng.pick(PAIRS);
    const [s, h, f] = [spotOf(rng, c), inflIndia(rng), inflAbroad(rng)];
    if (h - f < 1) return null;
    const answer = paceRate(s, h, f);
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)}. For the coming year, inflation of ${pct(h)} in India and ${pct(f)} in ${placeOf(c)} is expected. Which rate does purchasing power parity give for the end of the year?`,
      conventions: [GIVES(c), FOUR],
      hints: ['Which currency loses more of its worth?', 'Rupees are the price in this rate, so Indian prices go on top.'],
      working: [{ title: 'Rate after one year', text: `${r4(s)} × ${growthText(h)} ÷ ${growthText(f)} = ${rs4(answer)}` }],
      explanation: `Prices rise faster in India, so the rupee loses against the ${c.one}. The rise of ${p2(changePct(s, answer))} is close to the gap in inflation of ${pct(h - f)}.`,
      answer,
      errors: keyed(rng, [
        err(paceRate(s, f, h), 'Turned the two inflation rates round.', `This would make the ${c.one} cheaper, although it loses less of its worth.`),
        err(s * (1 + h / 100), 'Left out inflation abroad.', `The ${c.one} loses some of its worth too.`),
        err(s / (1 + f / 100), 'Left out inflation in India.', 'Indian prices rise as well, and by more.'),
        err(s * (1 + (h + f) / 100), 'Added both inflation rates.', 'What counts is the gap between them.'),
      ], 4),
    };
  }),
  check(q) { const [h, f] = infl(q); return (spotIn(q) * (100 + h)) / (100 + f); },
});

const missing = fineTemplate({
  id: 'R16.inflation-behind-a-change-of-the-rate',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: patiently((rng) => {
    const [c, home] = [rng.pick(PAIRS), rng.bool()];
    const [s, h, f] = [spotOf(rng, c), rng.int(90, 160) / 20, rng.int(20, 70) / 20];
    if (h - f < 1.5) return null;
    const later = roundTo(paceRate(s, h, f), 2);
    const answer = home ? homeInflation(s, later, f) : foreignInflation(s, later, h);
    const known = home ? f : h;
    const change = changePct(s, later);
    const where = (x: boolean) => (x ? 'India' : placeOf(c));
    return {
      text: `One ${c.one} cost ${rs4(s)} at the start of the year and ${rs4(later)} at the end. Inflation in ${where(!home)} was ${pct(known)}. Which inflation in ${where(home)} would fit purchasing power parity?`,
      conventions: [GIVES(c), TWO],
      hints: ['Write down the rule: later rate = first rate × growth of prices in India ÷ growth of prices abroad.', 'Solve it for the missing growth.'],
      working: [
        { title: `Growth of prices in ${where(home)}`, text: home ? `${r4(later)} ÷ ${r4(s)} × ${growthText(f)} = ${growthText(answer)}` : `${r4(s)} ÷ ${r4(later)} × ${growthText(h)} = ${growthText(answer)}` },
        { title: 'Inflation', text: p2(answer) },
      ],
      explanation: `The ${c.one} has risen by ${p2(change)}. ${home ? 'Prices in India must have risen by this much on top of those abroad.' : 'Prices abroad must have risen by so much less than those in India.'}`,
      answer,
      errors: keyed(rng, [
        err(home ? known + change : known - change, home ? 'Added the change of the rate to inflation abroad.' : 'Took the change of the rate off inflation in India.', 'This is a rule of thumb. Exactly, growth factors are multiplied or divided.'),
        err(home ? Math.abs(change - known) : known + change, 'Turned the direction round.', `The ${c.one} has become dearer, so prices in India have risen by more.`),
        err(change, 'Gave the change of the rate.', 'It shows the gap between two inflation rates, and not one of them.'),
        err(home ? known + change + change : ((later / s) * (1 + known / 100) - 1) * 100, home ? 'Counted the change of the rate twice.' : 'Multiplied where one has to divide.', 'Put the known figures into the rule and solve it.'),
        err((known + change) / 2, 'Took the middle of both figures.', 'The change of the rate is a gap, and not an inflation rate.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const t = q.prompt.text;
    const [a, b, k] = [grab(q, /cost ₹ ([\d.]+\d) at/), grab(q, /and ₹ ([\d.]+\d) at/), grab(q, /was ([\d.]+)%/)];
    return /Inflation in India was/.test(t) ? ((a * (100 + k)) / b - 100) : ((b * (100 + k)) / a - 100);
  },
});

// ---------------------------------------------------------------- c3

const severalYears = fineTemplate({
  id: 'R16.rate-after-several-years',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const [c, n] = [rng.pick(PAIRS), rng.pick([3, 4, 5, 6])];
    const [s, h, f] = [spotOf(rng, c), inflIndia(rng), inflAbroad(rng)];
    if (h - f < 1.5) return null;
    const answer = paceRate(s, h, f, n);
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)}. Prices are expected to rise by ${pct(h)} a year in India and by ${pct(f)} a year in ${placeOf(c)}. Which rate does purchasing power parity give for the end of year ${n}?`,
      conventions: [GIVES(c), `${YEARLY} ${FOUR}`],
      hints: ['The same factor works once in each year.'],
      working: [
        { title: 'Factor of one year', text: `${growthText(h)} ÷ ${growthText(f)}, so prices in India on top` },
        { title: `Rate after ${n} years`, text: `${r4(s)} × (${growthText(h)} ÷ ${growthText(f)}) to the power of ${n} = ${rs4(answer)}` },
      ],
      explanation: `The ${c.one} rises by ${p2(changePct(s, paceRate(s, h, f)))} a year, each time from a higher level. Over ${n} years this makes ${p2(changePct(s, answer))}.`,
      answer,
      errors: keyed(rng, [
        err(s * (1 + (n * (paceRate(1, h, f) - 1))), `Added ${n} times the change of the first year.`, 'Each year starts from the higher rate of the year before.'),
        err(paceRate(s, h, f), 'Stopped after one year.', `The gap works in each of ${n} years.`),
        err(s * (1 + (h - f) / 100) ** n, 'Used the gap in inflation as the yearly factor.', 'The two growth factors must be divided.'),
        err(paceRate(s, h, f, n - 1), 'Used one year too few.', `From today to the end of year ${n}, there are ${n} years.`),
        err(paceRate(s, h, 0, n), 'Left out inflation abroad.', `The ${c.one} loses some of its worth too.`),
      ], 4),
    };
  }),
  check(q) {
    let v = spotIn(q);
    const [h, f] = infl(q);
    for (let i = 0; i < grab(q, /end of year (\d+)/); i++) v *= (100 + h) / (100 + f);
    return v;
  },
});

const changing = fineTemplate({
  id: 'R16.rate-with-inflation-that-changes',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.004,
  build: patiently((rng) => {
    const c = rng.pick(PAIRS);
    const s = spotOf(rng, c);
    const [h, f] = [[0, 0, 0].map(() => inflIndia(rng)), [0, 0, 0].map(() => inflAbroad(rng))] as [number[], number[]];
    const path = pacePath(s, h, f);
    const answer = path[2] as number;
    if (new Set(h).size < 2 || new Set(f).size < 2 || h.some((x, i) => x - (f[i] as number) < 0.5)) return null;
    const avg = (x: number[]) => x.reduce((a, b) => a + b, 0);
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)}. For the next three years, these rates of inflation are expected: ${h.map(pct).join(', ')} in India, and ${f.map(pct).join(', ')} in ${placeOf(c)}. Which rate does purchasing power parity give for the end of the third year?`,
      conventions: [GIVES(c), `The rates are given in the order of the years. ${FOUR}`],
      hints: ['Go on year by year. The rate at the end of one year is the start of the next one.'],
      working: path.map((x, i) => ({ title: `Year ${i + 1}`, text: `${r4(s)}${h.slice(0, i + 1).map((v, k) => ` × ${growthText(v)} ÷ ${growthText(f[k] as number)}`).join('')} = ${rs4(x)}` })),
      explanation: `Each year has a factor of its own. The order of the years does not matter for the result, but each rate must be used once.`,
      answer,
      errors: keyed(rng, [
        err(s * (1 + avg(h) / 100) / (1 + avg(f) / 100), 'Added up the rates of three years.', 'Prices rise from the level of the year before, so growth factors are multiplied.'),
        err(path[1] as number, 'Stopped after the second year.', 'The rate at the end of the third year is asked for.'),
        err(paceRate(s, h[2] as number, f[2] as number, 3), 'Used the rates of the last year for all years.', 'Each year has rates of its own.'),
        err(paceRate(s, h[0] as number, f[0] as number, 3), 'Used the rates of the first year for all years.', 'Each year has rates of its own.'),
        err(s * (1 + (avg(h) - avg(f)) / 100), 'Added up the gaps of three years.', 'The gaps work on each other, and growth factors must be divided.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const list = (re: RegExp) => ((re.exec(q.prompt.text) as RegExpExecArray)[1] as string).split(', ').map((x) => 1 + parseFloat(x) / 100);
    const up = list(/expected: ([\d.%, ]+) in India/).reduce((a, b) => a * b, 1);
    const down = list(/India, and ([\d.%, ]+) in/).reduce((a, b) => a * b, 1);
    return (spotIn(q) * up) / down;
  },
});

const fall = fineTemplate({
  id: 'R16.fall-of-the-rupee-over-years',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: patiently((rng) => {
    const [c, n] = [rng.pick([USD, EUR, GBP, SGD]), rng.pick([4, 5, 8, 10])];
    const [h, f] = [inflIndia(rng), inflAbroad(rng)];
    if (h - f < 2) return null;
    const factor = paceRate(1, h, f, n);
    const answer = (1 - 1 / factor) * 100;
    return {
      text: `Prices rise by ${pct(h)} a year in India and by ${pct(f)} a year in ${placeOf(c)}. Purchasing power parity holds. By how many per cent does the rupee fall against the ${c.one} in ${n} years?`,
      conventions: [`Measure the ${c.many} that one rupee buys. ${YEARLY} ${TWO}`],
      hints: [`By which factor does the price of ${aOne(c)} in rupees grow?`, 'What does a rupee then still buy?'],
      working: [
        { title: `Price of ${aOne(c)}`, text: `(${growthText(h)} ÷ ${growthText(f)}) to the power of ${n} = ${factor.toLocaleString('en-IN', { minimumFractionDigits: 6, maximumFractionDigits: 6 })}` },
        { title: 'Worth of a rupee', text: `(${growthText(f)} ÷ ${growthText(h)}) to the power of ${n} = ${(1 / factor).toLocaleString('en-IN', { minimumFractionDigits: 6, maximumFractionDigits: 6 })}` },
        { title: 'Fall', text: p2(answer) },
      ],
      explanation: `The ${c.one} rises by ${p2((factor - 1) * 100)}, but the rupee falls by ${p2(answer)}. The two are measured from different starting points.`,
      answer,
      errors: keyed(rng, [
        err((factor - 1) * 100, `Gave the rise of the ${c.one}.`, 'The fall of the rupee is measured on what a rupee bought before.'),
        err(n * (1 - 1 / paceRate(1, h, f)) * 100, `Took ${n} times the fall of one year.`, 'Each fall starts from a smaller worth.'),
        err(n * (h - f), 'Added up the gaps in inflation.', 'Growth factors have to be multiplied and divided.'),
        err((1 - 1 / paceRate(1, h, f)) * 100, 'Stopped after one year.', `The question is about ${n} years.`),
        err((1 - 1 / paceRate(1, h, f, n - 1)) * 100, 'Used one year too few.', `${n} years are asked for.`),
      ], 5),
    };
  }, 40),
  check(q) {
    const [h, f, n] = [grab(q, /by ([\d.]+)% a year in India/), grab(q, /by ([\d.]+)% a year in (?!India)/), grab(q, /in (\d+) years\?/)];
    return 100 * (1 - ((100 + f) / (100 + h)) ** n);
  },
});

// ---------------------------------------------------------------- c7

const INDEX = 'The real rate = rate in rupees × price level abroad ÷ price level in India. At the start, all three are set to 100.';
const index = fineTemplate({
  id: 'R16.index-of-the-real-rate',
  conceptId: 'c7',
  difficulty: 'medium',
  format: NUMBER,
  apart: 0.4,
  build: patiently((rng) => {
    const [c, up] = [rng.pick(PAIRS), rng.bool()];
    const s = spotOf(rng, c);
    const [h, f] = [rng.int(8, 30), rng.int(3, 18)];
    const even = paceRate(s, h, f);
    const later = roundTo(even * (1 + ((up ? 1 : -1) * rng.int(20, 110)) / 1000), 1);
    const answer = realIndex(s, later, h, f);
    const nominal = (later / s) * 100;
    if (h - f < 3 || Math.abs(answer - 100) < 1.5) return null;
    return {
      text: `Within some years, the rate of the ${c.one} went from ${rs4(s)} to ${rs4(later)}. In the same time, prices rose by ${h}% in India and by ${f}% in ${placeOf(c)}. What is the index of the real rate of exchange now?`,
      conventions: [GIVES(c), `${INDEX} Round to one decimal place.`],
      hints: ['Work out the index of the nominal rate first.', 'Then correct it for prices on both sides.'],
      working: [
        { title: 'Nominal rate', text: `${r4(later)} ÷ ${r4(s)} × 100 = ${roundTo(nominal, 2)}` },
        { title: 'Real rate', text: `${r4(later)} ÷ ${r4(s)} × ${growthText(f)} ÷ ${growthText(h)} × 100 = ${NUMBER.text(answer)}` },
      ],
      explanation: `${answer > 100 ? 'Above 100: the rupee is cheaper in real terms. Indian goods can be sold more easily abroad, and foreign goods are harder to sell in India.' : 'Below 100: the rupee is dearer in real terms, although it may have lost in nominal terms. Exporters have a harder time.'} A rate of ${rs4(even)} would have kept the index at 100.`,
      answer,
      errors: keyed(rng, [
        err((nominal * (1 + h / 100)) / (1 + f / 100), 'Turned the two price levels round.', 'Prices abroad go on top: dearer goods abroad help Indian sellers.'),
        err(nominal, 'Gave the index of the nominal rate.', 'It leaves out that prices have changed on both sides.'),
        err(nominal / (1 + h / 100), 'Left out prices abroad.', 'They have risen too, and this helps Indian sellers.'),
        err(200 - answer, 'Turned the result round.', `${answer > 100 ? 'The rate has risen by more' : 'The rate has risen by less'} than the gap in prices.`),
        err(nominal * (1 + f / 100), 'Left out prices in India.', 'Indian costs have risen as well.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const [a, b] = [grab(q, /from ₹ ([\d.]+\d)/), grab(q, /to ₹ ([\d.]+\d)/)];
    return ((b * (100 + grab(q, /and by (\d+)% in/))) / (a * (100 + grab(q, /by (\d+)% in India/)))) * 100;
  },
});

const exporter = fineTemplate({
  id: 'R16.gain-of-an-exporter-after-inflation',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => Math.max(3, Math.abs(a) * 0.01),
  build: patiently((rng) => {
    const [t, c] = [pickTrader(rng), rng.pick([USD, EUR, GBP, SGD])];
    const s = spotOf(rng, c);
    const [h, f] = [rng.int(8, 24), rng.int(3, 12)];
    const price = rng.int(4, 40) * 50;
    const later = roundTo(paceRate(s, h, f) * (1 + rng.int(-70, 60) / 1000), 1);
    const newPrice = price * (1 + f / 100);
    const cost = roundTo((price * s * rng.int(74, 90)) / 100, -2);
    const newCost = cost * (1 + h / 100);
    const answer = newPrice * later - newCost;
    const before = price * s - cost;
    if (h - f < 3 || Math.abs(newPrice * 100 - Math.round(newPrice * 100)) > 1e-6 || Math.abs(answer - Math.round(answer)) > 1e-6 || answer < 200 || Math.abs(answer - before) < 100) return null;
    return {
      text: `${t.firm} gets ${fc(c, price)} in ${placeOf(c)} for a standard order of ${t.sells}, at a rate of ${rs4(s)}. The order costs the firm ${inr(cost)}. Some years later, the rate is ${rs4(later)}. The price abroad has risen by ${f}%, like all prices there, and the cost by ${h}%, like all prices in India. What does the firm gain on one order now?`,
      conventions: [GIVES(c), 'Gain = price in rupees − cost. There are no other costs.'],
      hints: ['Three figures have changed: the price abroad, the rate and the cost.'],
      working: [
        { title: 'Price now', text: `${plain(price)} × ${growthText(f)} × ${r4(later)} = ${inr(newPrice * later)}` },
        { title: 'Cost now', text: `${plain(cost)} × ${growthText(h)} = ${inr(newCost)}` },
        { title: 'Gain', text: `${inr(answer)}, against ${inr(before)} before` },
      ],
      explanation: `To keep pace with prices, the rate would have had to reach ${rs4(paceRate(s, h, f))}. It is ${later > paceRate(s, h, f) ? 'higher, so the rupee is cheaper in real terms and the gain has grown by more than costs' : 'lower, so the rupee is dearer in real terms and the gain has not kept pace with costs'}.`,
      answer,
      errors: keyed(rng, [
        err(price * later - newCost, 'Left the price abroad unchanged.', `It has risen by ${f}%.`),
        err(newPrice * later - cost, 'Left the cost unchanged.', `It has risen by ${h}%.`),
        err(newPrice * s - newCost, 'Used the old rate.', `The ${c.one} now brings ${rs4(later)}.`),
        err(before * (1 + h / 100), 'Raised the old gain by Indian inflation.', 'This would be right only if the rate had kept pace with prices.'),
        err(before, 'Took the old gain.', 'Price, rate and cost have all changed.'),
      ], 4),
    };
  }, 200),
  check(q) {
    const [p, s2, f, h, c] = [grab(q, /gets \D+([\d,]+) in/), grab(q, /later, the rate is ₹ ([\d.]+\d)/), grab(q, /risen by (\d+)%, like all prices there/), grab(q, /cost by (\d+)%/), grab(q, /costs the firm ₹ ([\d,]+\d)/)];
    return Math.round((p * (100 + f) * s2 - c * (100 + h)) / 100);
  },
});

export const priceTemplates: Template[] = [basket, valued, oneYear, missing, severalYears, changing, fall, index, exporter].map(twoMarks);
