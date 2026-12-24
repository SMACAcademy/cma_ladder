/** V03 templates: yearly cost after tax (c2), chains of replacement (c3), and how often to replace (c4). */
import { cycleCost, cycleYearly, endlessChain, level, risingChain } from '@/engine/investment/lives';
import type { Template } from '../api';
import {
  ADD_FACTORS, NEAREST, OTHER_PROFIT, PAY, RATES, RUPEES, TAX_NOW, amounts, at, computedTextTemplate, dec, err, factorText, factorsOf, figureTemplate, grab,
  keyed, levelOf, near, percents, pickFleet, pickPlant, rupees, share, sum, sumIn, twoMarks, yearColumn, yearsTable,
} from './V03.shared';

// ---------------------------------------------------------------- c2

const yearly = figureTemplate({
  id: 'V03.yearly-cost-after-tax',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([4, 5, 6]);
    const a = levelOf(k, n);
    const price = rng.step(3, 12, 1) * n * 1_00_000;
    const run = share(price, rng.pick([10, 12, 15, 18]), 10_000);
    const t = rng.pick([25, 30]);
    const dep = price / n;
    const cost = (own: number, r: number, d: number) => near(own + r - (d * t) / 100);
    const after = (run * (100 - t)) / 100;
    const answer = cost(price / a, after, dep);
    return {
      text: `${p.firm} buys a ${p.one} for ${rupees(price)}. It runs for ${n} years and is then worthless. Running it costs ${rupees(run)} a year before tax. For tax, it is written off by equal amounts over ${n} years. Tax is ${t}%, the cost of capital is ${k}%, and the annuity factor for ${n} years is ${factorText(a)}. What is the equivalent annual cost after tax?`,
      conventions: [PAY, TAX_NOW, OTHER_PROFIT, NEAREST],
      hints: ['Spread the price with the annuity factor.', 'Which two effects does tax have on a year?'],
      working: [
        { title: 'Price, spread with interest', text: `${rupees(price)} ÷ ${factorText(a)} = ${rupees(near(price / a))}` },
        { title: 'Running cost after tax', text: `${rupees(run)} × ${100 - t}% = ${rupees(after)}` },
        { title: 'Tax saved by depreciation', text: `${rupees(dep)} × ${t}% = ${rupees((dep * t) / 100)}` },
        { title: 'Equivalent annual cost', text: `${rupees(near(price / a))} + ${rupees(after)} − ${rupees((dep * t) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `A machine with another life can be compared with this yearly figure, if the work goes on. All parts of it are cash after tax, or the price turned into a yearly sum.`,
      answer,
      errors: keyed(rng, [
        err(cost(price / a, after, 0), 'Left out the tax saved by depreciation.', `It saves ${rupees((dep * t) / 100)} each year.`),
        err(cost(price / a, run, dep), 'Took the running cost before tax.', 'It lowers the taxable profit.'),
        err(cost(dep, after, dep), 'Spread the price without interest.', `The money costs ${k}% a year.`),
        err(near(price / a + run), 'Left tax out.', 'Running cost and depreciation both save tax.'),
        err(near((price / a + run) * (1 - t / 100)), 'Took the tax off the yearly price too.', 'The price is allowed for tax as depreciation, not as a yearly sum with interest.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, run = NaN] = amounts(q);
    const t = at(percents(q), 0) / 100;
    return near(price / grab(q, /years is (\d\.\d+)/) + run * (1 - t) - (price / grab(q, /over (\d) years/)) * t);
  },
});

const highest = figureTemplate({
  id: 'V03.highest-price-when-tax-counts',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([6, 7, 8]);
    const a = levelOf(k, n);
    const t = rng.pick([25, 30]);
    const now = rng.step(3_00_000, 9_00_000, 20_000);
    const run = share(now, rng.pick([35, 40, 45, 50]), 10_000);
    const free = now - (run * (100 - t)) / 100;
    const each = 1 / a - t / 100 / n;
    const answer = near(free / each);
    return {
      text: `${p.firm} now uses a ${p.one} whose equivalent annual cost is ${rupees(now)} after tax. A new make would last ${n} years and cost ${rupees(run)} a year to run, before tax. For tax, its price would be written off by equal amounts over the ${n} years, and it would be worthless then. Tax is ${t}%, the cost of capital is ${k}%, and the annuity factor for ${n} years is ${factorText(a)}. What is the highest price at which the new make costs no more a year?`,
      conventions: [PAY, TAX_NOW, OTHER_PROFIT, 'Do not round the yearly share of the price. Round the answer to the nearest rupee.'],
      hints: ['What is left each year for the price, after the running cost?', 'Each rupee of price costs something a year and saves some tax a year.'],
      working: [
        { title: 'Left for the price each year', text: `${rupees(now)} − ${rupees(run)} × ${100 - t}% = ${rupees(free)}` },
        { title: 'Yearly cost of one rupee of price', text: `1 ÷ ${factorText(a)} − ${dec(t / 100, 2)} ÷ ${n} = ${dec(each, 6)}` },
        { title: 'Highest price', text: `${rupees(free)} ÷ (1 ÷ ${factorText(a)} − ${dec(t / 100, 2)} ÷ ${n}) = ${rupees(answer)}` },
      ],
      explanation: `The price pays a part of itself back through depreciation. So the firm can pay more than ${rupees(near(free * a))}, the figure without this tax.`,
      answer,
      errors: keyed(rng, [
        err(near(free * a), 'Left out the tax that depreciation saves.', 'A higher price also means more depreciation, and so less tax.'),
        err(near((now - run) * a), 'Left tax out for the new make.', `Its running cost and its depreciation save tax. The ${rupees(now)} is a figure after tax.`),
        err(near(free * n), 'Multiplied by the years and not by the annuity factor.', 'Later years are worth less.'),
        err(near((now - run) / each), 'Took the running cost before tax.', `The firm bears only ${100 - t}% of it.`),
      ], 2),
    };
  },
  check(q) {
    const [now = NaN, run = NaN] = amounts(q);
    const [t, n, a] = [at(percents(q), 0) / 100, grab(q, /last (\d) years/), grab(q, /years is (\d\.\d+)/)];
    return near(((now - run * (1 - t)) * a) / (1 - (t * a) / n));
  },
});

// ---------------------------------------------------------------- c3

const endless = figureTemplate({
  id: 'V03.value-of-an-endless-chain',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([3, 4, 5, 6]);
    const a = levelOf(k, n);
    const npv = rng.step(1_00_000, 9_00_000, 10_000);
    const answer = near((npv / a / k) * 100);
    return {
      text: `A ${p.one} of ${p.firm} runs for ${n} years and has a net present value of ${rupees(npv)}. It will be replaced again and again, without end, by one with the same flows. The cost of capital is ${k}%, and the annuity factor for ${n} years is ${factorText(a)}. What is the whole chain worth today?`,
      conventions: ['Do not round the yearly value. Round the answer to the nearest rupee.'],
      hints: ['Turn the net present value into an equal value for each year.', 'What is an equal yearly sum without end worth?'],
      working: [
        { title: 'Equivalent annual value', text: `${rupees(npv)} ÷ ${factorText(a)} = ${rupees(near(npv / a))}` },
        { title: 'Without end', text: `${rupees(npv)} ÷ ${factorText(a)} ÷ ${dec(k / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `In a chain, each year brings the same value of ${rupees(near(npv / a))}. A yearly sum without end is worth the sum divided by the rate.`,
      answer,
      errors: keyed(rng, [
        err(near((npv / k) * 100), 'Treated the net present value as a yearly sum.', `It covers ${n} years.`),
        err(near(npv / a), 'Stopped at the value for one year.', 'The question asks for the whole chain.'),
        err(near((npv / n / k) * 100), 'Divided by the years and not by the annuity factor.', 'This leaves out interest.'),
        err(npv * 2, 'Counted two machines.', 'The chain has no end, and later machines are worth less today.'),
      ], 3),
    };
  },
  check(q) {
    const [k, a] = [at(percents(q), 0), grab(q, /years is (\d\.\d+)/)];
    return near((at(amounts(q), 0) * 100) / (a * k));
  },
});

const dearer = figureTemplate({
  id: 'V03.one-machine-or-two-in-a-row',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickFleet(rng);
    const k = rng.pick([10, 12, 14]);
    const n = rng.pick([3, 4]);
    const f = at(factorsOf(k, n), n - 1);
    const g = rng.pick([4, 5, 6, 8]);
    const price = rng.step(2, 9, 1) * 1_00_000;
    const next = near(price * (1 + g / 100) ** n);
    const answer = near(price + next * f);
    return {
      text: `${p.firm} needs a ${p.one} for the next ${2 * n} years. It can buy one for ${rupees(price)} that lasts ${n} years, and a second one of the same kind after that. Prices of such machines rise by ${g}% a year. Or it can buy a strong one today that lasts all ${2 * n} years. Running costs are the same, and nothing is worth anything at the end. Up to which price is the strong one the better buy? The factor for year ${n} at ${k}% is ${factorText(f)}.`,
      conventions: ['Ignore tax.', 'Round the later price and the answer to the nearest rupee.'],
      hints: ['What will the second machine cost on the day it is bought?', 'What is that price worth today?'],
      working: [
        { title: `Price of the second machine in year ${n}`, text: `${rupees(price)} × ${dec(1 + g / 100, 2)}${n === 3 ? '³' : '⁴'} = ${rupees(next)}` },
        { title: 'Two machines, in money of today', text: `${rupees(price)} + ${rupees(next)} × ${factorText(f)} = ${rupees(answer)}` },
      ],
      explanation: `The strong machine saves the second purchase. That one would cost ${rupees(near(next * f))} in money of today. A rule with equal yearly costs would assume an unchanged price and give too little.`,
      answer,
      errors: keyed(rng, [
        err(near(price + price * f), 'Left the price of the second machine unchanged.', `It rises by ${g}% a year for ${n} years.`),
        err(price + next, 'Did not discount the second purchase.', `It is paid only at the end of year ${n}.`),
        err(near(price + price * (1 + g / 100) * f), 'Let the price rise for one year only.', `The second machine is bought after ${n} years.`),
        err(2 * price, 'Took the price of today twice.', 'The second machine costs more, but later.'),
      ], 2),
    };
  },
  check(q) {
    const g = 1 + at(percents(q), 0) / 100;
    const n = grab(q, /lasts (\d) years/);
    const price = at(amounts(q), 0);
    return near(price + near(price * Array.from({ length: n }, () => g).reduce((a, b) => a * b, 1)) * grab(q, /% is (\d\.\d+)/));
  },
});

const rising = figureTemplate({
  id: 'V03.endless-chain-with-rising-prices',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickFleet(rng);
    const k = rng.pick([10, 12, 14]);
    const g = rng.pick([3, 4, 5, 6]);
    const n = rng.pick([3, 4, 5]);
    const cost = rng.step(4, 20, 1) * 50_000;
    const ratio = ((100 + g) / (100 + k)) ** n;
    const answer = near(risingChain(cost, n, k, g));
    return {
      text: `${p.firm} will need a ${p.one} for as long as it exists. Over its life of ${n} years, each one costs ${rupees(cost)} in all, in money of the day on which it is bought. This sum rises by ${g}% a year. The cost of capital is ${k}%. What does the endless chain, with the first purchase today, cost in money of today?`,
      conventions: ['The first machine costs the stated sum.', 'Do not round powers. Round the answer to the nearest rupee.'],
      hints: [`By which figure is each link of the chain multiplied to get the next one, in money of today?`, 'A chain without end comes to: first link ÷ (1 − that figure).'],
      working: [
        { title: 'From link to link', text: `(${dec(1 + g / 100, 2)} ÷ ${dec(1 + k / 100, 2)})${n === 3 ? '³' : n === 4 ? '⁴' : '⁵'} = ${dec(ratio, 6)}` },
        { title: 'Whole chain', text: `${rupees(cost)} ÷ (1 − ${dec(ratio, 6)}) = ${rupees(answer)}` },
      ],
      explanation: `Each later link is dearer by ${g}% a year, but discounted by ${k}%. With unchanged prices the chain would cost only ${rupees(near(endlessChain(cost, n, k)))}.`,
      answer,
      errors: keyed(rng, [
        err(near(endlessChain(cost, n, k)), 'Left the price rise out.', `The sum for each new one rises by ${g}% a year.`),
        err(near(risingChain(cost, 1, k, g)), 'Bought a new one every year.', `Each one lasts ${n} years.`),
        err(near((cost / (k - g)) * 100), 'Took the sum for a yearly payment.', `It covers ${n} years, and the first payment is made today.`),
        err(near(cost / (1 - (1 + g / 100) / (1 + k / 100) ** n)), 'Let the price rise by one year for each link.', `Between two purchases lie ${n} years of rising prices.`),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    // Add the links up until they no longer matter.
    const [g, k] = percents(q) as [number, number];
    const n = grab(q, /life of (\d) years/);
    const step = ((100 + g) / (100 + k)) ** n;
    let [link, all] = [at(amounts(q), 0), 0];
    for (let i = 0; i < 2000; i++) {
      all += link;
      link *= step;
    }
    return near(all);
  },
});

// ---------------------------------------------------------------- c4

const onceOrAgain = computedTextTemplate({
  id: 'V03.once-or-again-and-again',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const p = pickFleet(rng);
    const k = rng.pick([10, 12]);
    const f = factorsOf(k, 5);
    const lives = [2, 3, 4, 5];
    const base = rng.step(40, 90, 5) * 1000;
    const shape = [100, rng.int(130, 156), rng.int(150, 196), rng.int(145, 215)].map((x) => x / 100);
    const npv = shape.map((x) => Math.round((base * x * 1.7) / 500) * 500);
    const each = npv.map((x, i) => x / level(f, at(lives, i)));
    const again = rng.bool();
    const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const [once, chain] = [top(npv), top(each)];
    const good = again ? chain : once;
    const sorted = [...each].sort((a, b) => b - a);
    if (once === chain || at(sorted, 0) - at(sorted, 1) < 0.01 * at(sorted, 0)) return null;
    const other = again ? once : chain;
    const rest = [0, 1, 2, 3].filter((i) => i !== good && i !== other);
    const name = (i: number) => `After ${at(lives, i)} years`;
    return {
      text: `${p.firm} earns its money by ${p.work}. A ${p.one} can be sold after 2, 3, 4 or 5 years. The table shows its net present value for each choice, with the sale price in it. ${again ? 'The firm will go on with this work **without end** and buy a new one each time, with the same flows.' : 'The firm will buy **only one** and will then give this work up for good.'} When should it sell?`,
      tables: [{ head: ['Sold after', 'Net present value', `Sum of the factors at ${k}%`], rows: lives.map((n, i) => [`${n} years`, rupees(at(npv, i)), factorText(level(f, n))]) }],
      hints: [again ? 'What does each choice bring for one year of the chain?' : 'What follows after the sale? Does the length of life matter then?'],
      working: again
        ? lives.map((n, i) => ({ title: `${n} years`, text: `${rupees(at(npv, i))} ÷ ${factorText(level(f, n))} = ${rupees(near(at(each, i)))} a year` }))
        : [{ title: 'Highest net present value', text: `${rupees(at(npv, once))}, after ${at(lives, once)} years` }],
      explanation: again
        ? `In a chain, a sale makes room for the next one. So the best value for each year counts, and that is ${rupees(near(at(each, chain)))} with a sale after ${at(lives, chain)} years.`
        : `Nothing follows, so the total counts. In an endless chain, the sale should come after ${at(lives, chain)} years.`,
      correct: name(good),
      errors: [
        err(name(other), again ? 'Went by the highest total.' : 'Went by the highest value for each year.', again ? 'It keeps the next one waiting. In a chain the value for each year counts.' : 'That is right only if a new one follows. Here nothing follows.', true),
        ...rest.map((i) => err(name(i), 'Chose a life that is best in neither way.', `It brings ${rupees(at(npv, i))} in all, or ${rupees(near(at(each, i)))} for each year.`)),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = rows.map((r) => sumIn(r[1]) / (q.prompt.text.includes('without end') ? Number(r[2]) : 1));
    return `After ${rows[v.indexOf(Math.max(...v))]?.[0]}`;
  },
});

const cycle = figureTemplate({
  id: 'V03.yearly-cost-of-a-cycle',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickFleet(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 4);
    const n = rng.pick([2, 3]);
    const price = rng.step(4, 20, 1) * 50_000;
    const run = [10, 15, 23, 34].map((x) => share(price, x + rng.int(-1, 2)));
    const sale = [68, 48, 33, 20].map((x) => share(price, x + rng.int(-2, 2)));
    const answer = near(cycleYearly(price, run, sale, f, n));
    const pv = near(cycleCost(price, run, sale, f, n));
    const worth = (r: readonly number[], s: number) => price + r.reduce((v, x, i) => v + x * at(f, i), 0) - s;
    return {
      text: `${p.firm} always needs one ${p.one}. It costs ${rupees(price)}. Running costs rise with age, and the sale price falls, as the table shows. What is the equivalent annual cost if the firm buys a new one **every ${n} years**?`,
      tables: [yearsTable([['Running cost', run], ['Sale price at the end', sale], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, 'The firm pays no tax.', ADD_FACTORS, NEAREST],
      hints: [`Which lines belong to a cycle of ${n} years?`, 'Divide the cost of the cycle by the sum of its factors.'],
      working: [
        { title: 'Running costs today', text: `${run.slice(0, n).map((x, i) => `${rupees(x)} × ${factorText(at(f, i))}`).join(' + ')} = ${rupees(near(sum(run.slice(0, n).map((x, i) => x * at(f, i)))))}` },
        { title: 'Sale today', text: `${rupees(at(sale, n - 1))} × ${factorText(at(f, n - 1))} = ${rupees(near(at(sale, n - 1) * at(f, n - 1)))}` },
        { title: 'Cost of the cycle', text: rupees(pv) },
        { title: 'For each year', text: `÷ ${factorText(level(f, n))} = ${rupees(answer)}` },
      ],
      explanation: `The same sum for cycles of 1, 2, 3 and 4 years shows how often the firm should replace: ${[1, 2, 3, 4].map((y) => rupees(near(cycleYearly(price, run, sale, f, y)))).join(', ')}. The lowest one wins.`,
      answer,
      errors: keyed(rng, [
        err(near(worth(run.slice(0, n), 0) / level(f, n)), 'Left out the sale.', 'The old one brings money at the end of each cycle.'),
        err(near(worth(run.slice(0, n), at(sale, n - 1)) / level(f, n)), 'Did not discount the sale price.', `It comes at the end of year ${n}.`),
        err(near(worth(run.slice(0, n), at(sale, n - 1) * at(f, n - 1)) / n), `Divided by ${n}.`, 'Yearly payments with interest need the sum of the factors.'),
        err(near((price + sum(run.slice(0, n)) - at(sale, n - 1)) / n), 'Left out interest.', `The money costs ${k}% a year.`),
        err(near(worth(run.slice(0, n - 1), at(sale, n - 1) * at(f, n - 1)) / level(f, n)), 'Left out the running cost of the last year.', 'The machine works until the day of the sale.'),
      ], 3),
    };
  },
  check(q) {
    const [r, s, f] = [yearColumn(q, 'Running'), yearColumn(q, 'Sale'), yearColumn(q, 'Factor')];
    const n = grab(q, /every (\d) years/);
    let [cost, all] = [at(amounts(q), 0), 0];
    for (let i = 0; i < n; i++) {
      cost += at(r, i) * at(f, i);
      all += at(f, i);
    }
    return near((cost - at(s, n - 1) * at(f, n - 1)) / all);
  },
});

const habit = figureTemplate({
  id: 'V03.what-a-bad-habit-costs',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickFleet(rng);
    const k = rng.pick([10, 12]);
    const f = factorsOf(k, 6);
    const lives = [2, 3, 4, 5, 6];
    const low = rng.step(80_000, 2_40_000, 5_000);
    const best = rng.pick([1, 2]);
    const over = lives.map((_, i) => (i === best ? 1 : 1 + Math.abs(i - best) * rng.pick([0.05, 0.06, 0.07]) + (i > best ? 0.02 : 0)));
    const cost = lives.map((n, i) => Math.round((low * at(over, i) * level(f, n)) / 500) * 500);
    const each = cost.map((x, i) => x / level(f, at(lives, i)));
    if (each.indexOf(Math.min(...each)) !== best) return null;
    const used = rng.pick([best + 1, best + 2]);
    const gap = at(each, used) - at(each, best);
    const answer = near((gap * 100) / k);
    const wrongBest = cost.indexOf(Math.min(...cost));
    return {
      text: `${p.firm} always needs one ${p.one} and has the habit of replacing it every ${at(lives, used)} years. The table shows what one cycle costs, for each length, in money of its first day. A new one is due today, and all cycles are alike. How much would the firm gain today, in money of today, by changing to the best cycle for ever?`,
      tables: [{ head: ['Length of the cycle', 'Cost of one cycle', `Sum of the factors at ${k}%`], rows: lives.map((n, i) => [`${n} years`, rupees(at(cost, i)), factorText(level(f, n))]) }],
      conventions: [`The cost of capital is ${k}%. Ignore tax.`, 'Do not round the yearly costs. Round the answer to the nearest rupee.'],
      hints: ['Find the yearly cost of each cycle.', 'The saving of a year goes on without end.'],
      working: [
        { title: 'Yearly cost now', text: `${rupees(at(cost, used))} ÷ ${factorText(level(f, at(lives, used)))} = ${rupees(near(at(each, used)))}` },
        { title: 'Best cycle', text: `${at(lives, best)} years: ${rupees(at(cost, best))} ÷ ${factorText(level(f, at(lives, best)))} = ${rupees(near(at(each, best)))}` },
        { title: 'Saving without end', text: `about ${rupees(near(gap))} a year ÷ ${dec(k / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `A cycle that is ${at(lives, used) - at(lives, best)} ${at(lives, used) - at(lives, best) === 1 ? 'year' : 'years'} too long costs about ${rupees(near(gap))} each year, and this never ends.`,
      answer,
      errors: keyed(rng, [
        err(near(gap), 'Stopped at the saving of one year.', 'The firm saves it every year, without end.'),
        err(at(cost, used) - at(cost, best), 'Compared the costs of single cycles.', `They cover ${at(lives, used)} and ${at(lives, best)} years.`),
        err(near((gap * 100) / k + gap), 'Counted a first saving on the day of today.', 'The yearly costs are sums at the end of each year.'),
        err(near(((at(cost, used) - at(cost, best)) * 100) / k), 'Took the difference between two single cycles for a yearly saving.', `They cover ${at(lives, used)} and ${at(lives, best)} years.`),
        err(near(gap * level(f, at(lives, used))), 'Counted the saving for one cycle only.', 'The work goes on after it.'),
        err(near(((at(each, used) - at(each, wrongBest)) * 100) / k), 'Took the cheapest single cycle for the best one.', 'A short cycle costs less in all, but more a year.'),
        err(near(((at(cost, used) / at(lives, used) - at(cost, best) / at(lives, best)) * 100) / k), 'Divided by the years and not by the sum of the factors.', 'This leaves out interest.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const each = rows.map((r) => sumIn(r[1]) / Number(r[2]));
    const now = rows.findIndex((r) => r[0] === `${grab(q, /every (\d) years/)} years`);
    return near(((at(each, now) - Math.min(...each)) * 100) / Number(/(\d+)%/.exec(q.prompt.tables?.[0]?.head[2] ?? '')?.[1]));
  },
});

export const chainTemplates: Template[] = [yearly, highest, endless, dearer, rising, onceOrAgain, cycle, habit].map((t) => twoMarks(t as Template));
