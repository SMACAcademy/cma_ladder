/** V06 figure templates on prices: goods at the border and foreign exchange (c3), wages (c4), weights and savings (c5), conversion factors (c6), the social rate (c7). */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import { atBorderPrices, incomeWeight, shadowWage, socialRate, valueOfSaving, weightAdjustment } from '@/engine/investment/social';
import type { Template } from '../api';
import { PERCENT_1, INDEX, LAKH, RUPEES, at, err, figureTemplate, grab, keyed, lakh, percents, pickSite, readNumber, rupees, tidy, twoMarks } from './V06.shared';

type Q = Pick<McqQuestion, 'prompt'>;
export const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const figure = (q: Q, start: string, col = 1): number => readNumber(rowsOf(q).find((r) => r[0]?.startsWith(start))?.[col]);
const lines = (head: string, rows: readonly (readonly [string, number])[]): Table => table([head, '₹ lakh'], rows.map(([l, v]) => [l, String(v)]));

// ---------------------------------------------------------------- c3: goods and foreign exchange

const IMPORTS = [
  { firm: 'Prabhat Print Ltd', what: 'a printing press' }, { firm: 'Nirog Labs Ltd', what: 'a testing machine' }, { firm: 'Sushma Knits Ltd', what: 'a knitting machine' },
  { firm: 'Bhandar Cold Chain Ltd', what: 'a freezing plant' }, { firm: 'Kaveri Bottlers Ltd', what: 'a bottling line' }, { firm: 'Dharti Drills Ltd', what: 'a drilling rig' },
] as const;
const importAtBorder = figureTemplate({
  id: 'V06.import-at-its-border-price',
  conceptId: 'c3',
  difficulty: 'easy',
  format: LAKH,
  build(rng) {
    const s = rng.pick(IMPORTS);
    const cif = rng.step(100, 480, 20);
    const duty = rng.pick([10, 15, 20, 25]);
    const inland = rng.step(5, 25, 1);
    const dues = tidy((cif * duty) / 100);
    const answer = cif + inland;
    return {
      text: `${s.firm} imports ${s.what}. The price at the Indian port is ₹ ${cif} lakh, with freight and insurance to the port included (CIF). Customs duty is ${duty}% of it. Unloading and the way to the site cost another ₹ ${inland} lakh. What does the machine cost **society**?`,
      conventions: ['Foreign exchange is valued at the market rate, with no premium. The unloading and transport cost holds no tax.'],
      hints: ['Which of the three payments uses something up, and which only moves money to the State?'],
      working: [{ title: 'Cost to society', text: `₹ ${cif} lakh + ₹ ${inland} lakh = ${lakh(answer)}` }],
      explanation: `${lakh(answer)}. The country gives up foreign exchange and transport work. The duty of ${lakh(dues)} goes from the firm to the State and stays in the country.`,
      answer,
      errors: keyed(rng, [
        err(cif + dues + inland, 'Counted the duty as a cost to society.', 'That is what the firm pays. The duty is a transfer.'),
        err(cif, 'Left out the way from the port to the site.', 'Trucks, fuel and work are used up. This is a real cost.'),
        err(cif + inland - dues, 'Took the duty off the border price.', 'The CIF price holds no duty yet.'),
        err(cif + dues, 'Counted the duty, but not the transport.', 'It is the other way round: transport is real, the duty is a transfer.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /port is ₹ ([\d,]+) lakh/) + grab(q, /another ₹ ([\d,]+) lakh/),
});

const EXPORTERS = [
  { firm: 'Resham Silks Ltd', goods: 'silk cloth', input: 'imported yarn' }, { firm: 'Jaladhi Prawns Ltd', goods: 'frozen prawns', input: 'imported feed' }, { firm: 'Yantra Pumps Ltd', goods: 'pumps', input: 'imported motors' },
  { firm: 'Ratna Gems Ltd', goods: 'cut stones', input: 'imported rough stones' }, { firm: 'Phalahar Juices Ltd', goods: 'fruit juice', input: 'imported cartons' },
] as const;
const exchangePremium = figureTemplate({
  id: 'V06.foreign-exchange-at-a-premium',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const s = rng.pick(EXPORTERS);
    const exports = rng.step(300, 900, 20);
    const inputs = rng.step(60, 220, 10);
    const home = rng.step(100, 300, 10);
    const premium = rng.pick([5, 8, 10, 12, 15]);
    const net = exports - inputs;
    const answer = tidy(net * (1 + premium / 100) - home);
    if (net - home < 40) return null;
    return {
      text: `${s.firm} plans to export ${s.goods}. The table shows the yearly flows, each without taxes and converted at the market rate of exchange. The planners hold that foreign exchange is worth ${premium}% more to the country than the market rate says. What is the yearly net benefit at shadow prices?`,
      tables: [lines('Yearly flows', [['Exports, received in US $', exports], [`${s.input.charAt(0).toUpperCase()}${s.input.slice(1)}, paid in US $`, inputs], ['Costs at home, paid in rupees', home]])],
      conventions: ['The costs at home are valued rightly by their market prices.'],
      hints: ['The premium belongs to every flow in foreign exchange: to those that come in and to those that go out.'],
      working: [
        { title: 'Net foreign exchange', text: `${exports} − ${inputs} = ${net}` },
        { title: 'At the shadow rate', text: `${net} × ${tidy(1 + premium / 100)} = ${tidy(net * (1 + premium / 100))}` },
        { title: 'Net benefit', text: `${tidy(net * (1 + premium / 100))} − ${home} = ${lakh(answer)}` },
      ],
      explanation: `${lakh(answer)}. The premium adds ${lakh((net * premium) / 100)}, as the project earns more foreign exchange than it uses.`,
      answer,
      errors: keyed(rng, [
        err(tidy(exports * (1 + premium / 100) - inputs - home), 'Raised the exports only.', 'The dollars paid for inputs are just as scarce.'),
        err(net - home, 'Left the premium out.', 'This is the result at the market rate of exchange.'),
        err(tidy((net - home) * (1 + premium / 100)), 'Raised the home costs too.', 'They use no foreign exchange.'),
        err(tidy(net / (1 + premium / 100) - home), 'Divided by the premium.', 'Scarce exchange is worth more rupees, not fewer.'),
      ], 2),
    };
  },
  check: (q) => tidy(((figure(q, 'Exports') - readNumber(rowsOf(q)[1]?.[1])) * (100 + at(percents(q), 0))) / 100 - figure(q, 'Costs')),
});

// ---------------------------------------------------------------- c4: wages

const wageBill = figureTemplate({
  id: 'V06.wage-bill-at-shadow-wages',
  conceptId: 'c4',
  difficulty: 'easy',
  format: LAKH,
  build(rng) {
    const v = pickSite(rng);
    const skilled = rng.step(40, 160, 10);
    const other = rng.step(60, 240, 10);
    const share = rng.pick([30, 40, 45, 60, 70]);
    const answer = tidy(skilled + (other * share) / 100);
    return {
      text: `${v.firm} will pay yearly wages of ₹ ${skilled} lakh to skilled and ₹ ${other} lakh to unskilled workers in ${v.thing}. Skilled people are short, and their market wage shows what they are worth elsewhere. The shadow wage of unskilled work is ${share}% of the market wage. Which labour cost belongs in the social statement?`,
      hints: ['What would each group have produced without the project?'],
      working: [{ title: 'Labour at shadow wages', text: `₹ ${skilled} lakh + ${share}% of ₹ ${other} lakh = ${skilled} + ${tidy((other * share) / 100)} = ${lakh(answer)}` }],
      explanation: `${lakh(answer)}. Many of the unskilled workers had little work before, so the country gives up less than their wage.`,
      answer,
      errors: keyed(rng, [
        err(tidy(((skilled + other) * share) / 100), 'Cut the skilled wages as well.', 'Skilled people are taken from other work, at their full worth.'),
        err(skilled + other, 'Took the wages that the firm pays.', 'This is the private cost.'),
        err(tidy(skilled + (other * (100 - share)) / 100), 'Counted the part that the shadow wage leaves out.', `The cost is ${share}% of the wage. The rest is a gain of the workers.`),
        err(skilled, 'Took unskilled work as free.', 'It has a shadow wage above nil here.'),
        err(tidy((other * share) / 100), 'Left the skilled workers out.', 'Their work is given up elsewhere too.'),
      ], 2),
    };
  },
  check: (q) => tidy(grab(q, /wages of ₹ (\d+) lakh/) + (grab(q, /and ₹ (\d+) lakh to unskilled/) * at(percents(q), 0)) / 100),
});

const composedWage = figureTemplate({
  id: 'V06.shadow-wage-from-its-sources',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickSite(rng);
    const [farm, odd] = [rng.pick([30, 40, 50, 60]), rng.pick([20, 30])];
    const none = 100 - farm - odd;
    const a = rng.step(150, 300, 10);
    const b = rng.step(320, 480, 10);
    const move = rng.step(10, 50, 5);
    const wage = rng.step(520, 700, 20);
    const answer = tidy(shadowWage([{ part: farm / 100, forgone: a }, { part: odd / 100, forgone: b }, { part: none / 100, forgone: 0 }], move));
    return {
      text: `${v.firm} will hire unskilled workers at ${rupees(wage)} a day. The table shows where they come from. To live near the site costs society ${rupees(move)} a day for each worker, in transport and housing. What is the shadow wage for a day?`,
      tables: [table(['Work before', 'Share of the workers', 'Output lost there for each day'], [['Family farms', `${farm}%`, rupees(a)], ['Odd jobs in town', `${odd}%`, rupees(b)], ['No work at all', `${none}%`, 'nil']])],
      conventions: ['The value of free time, and any effect of the wages on saving, are left out.'],
      hints: ['What does the country give up when a worker comes to the site? Take the average.'],
      working: [
        { title: 'Output lost, on average', text: `${farm}% × ${rupees(a)} + ${odd}% × ${rupees(b)} + ${none}% × 0 = ${rupees(tidy(answer - move))}` },
        { title: 'With the cost of the move', text: `${rupees(tidy(answer - move))} + ${rupees(move)} = ${rupees(answer)}` },
      ],
      explanation: `The shadow wage is ${rupees(answer)}, well below the ${rupees(wage)} that is paid. The difference is a gain of the workers, not a cost to society.`,
      answer,
      errors: keyed(rng, [
        err(tidy(answer - move), 'Left out the cost of the move.', 'Transport and housing are used up because of the project.'),
        err(tidy((answer - move) / ((100 - none) / 100) + move), 'Took the average of those who had work.', 'Workers without work belong in the average, with nil.'),
        err(tidy((a + b) / 3 + move), 'Took the plain average of the three groups.', 'The groups are not of the same size.'),
        err(tidy((a * farm) / 100 + move), 'Counted the family farms only.', 'Odd jobs in town are given up as well.'),
        err(wage - tidy(answer), 'Gave the difference between the wage and the shadow wage.', 'That is the gain of the worker.'),
        err(wage + move, 'Took the wage paid as the cost.', 'It is what the firm pays, not what the country gives up.'),
      ], 2),
    };
  },
  check(q) {
    return tidy(rowsOf(q).reduce((s, r) => s + (parseFloat(r[1] ?? '') / 100) * (r[2] === 'nil' ? 0 : readNumber(r[2])), 0) + grab(q, /society ₹ (\d+) a day/));
  },
});

// ---------------------------------------------------------------- c7: the social rate

const rateOfSociety = figureTemplate({
  id: 'V06.social-rate-of-discount',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const p = rng.step(1, 3, 0.5);
    const e = rng.pick([1.2, 1.4, 1.5, 1.6, 1.8, 2]);
    const g = rng.step(2.5, 5, 0.5);
    const answer = tidy(socialRate(p, e, g));
    if (Math.abs(answer * 10 - Math.round(answer * 10)) > 1e-6) return null;
    const market = rng.pick([12, 13, 14, 15]);
    return {
      text: `A planning office sets its social rate of discount by the **time preference** of society. For its impatience alone it asks for ${p}% a year. Consumption per head is expected to grow by ${g}% a year, and the elasticity of the marginal value of consumption is ${e}. Firms in the country use a cost of capital of about ${market}%. Which social rate follows?`,
      conventions: ['Use the approximate rule in which the parts are added.'],
      hints: ['People who will be richer value one more rupee less. By how much less each year?'],
      working: [{ title: 'Social rate', text: `${p}% + ${e} × ${g}% = ${p}% + ${tidy(e * g)}% = ${answer}%` }],
      explanation: `${toDecimals(answer, 1)}%. The second part, ${tidy(e * g)}%, stands for growth: later generations are expected to be richer, so a rupee counts for less then.`,
      answer,
      errors: keyed(rng, [
        err(p + g, 'Left out the elasticity.', 'Growth has to be multiplied by it.'),
        err(tidy(e * g), 'Left out the pure preference for the present.', 'It comes on top of the part for growth.'),
        err(tidy((p + g) * e), 'Multiplied both parts by the elasticity.', 'It belongs to growth only.'),
        err(tidy(p + g / e), 'Divided growth by the elasticity.', 'The faster the worth of a rupee falls with wealth, the higher the rate.'),
        err(market, 'Took the cost of capital of the firms.', 'It says what lenders and owners ask for, not how society weighs the years.'),
        err(tidy(p * e + g), 'Multiplied the wrong part by the elasticity.', 'It belongs to growth.'),
      ], 2),
    };
  },
  check(q) {
    const [p = NaN, g = NaN] = percents(q);
    return tidy(p + grab(q, /consumption is (\d+(?:\.\d+)?)\. Firms/) * g);
  },
});

// ---------------------------------------------------------------- c5: weights and savings

const weighted = figureTemplate({
  id: 'V06.gain-with-income-weights',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const base = rng.pick([60, 120]);
    const [poor, rich] = base === 60 ? [rng.pick([30, 40]), rng.pick([120, 150])] : [rng.pick([60, 80]), rng.pick([200, 240])];
    const groups = [
      { who: 'Farm workers', income: poor, gain: rng.step(20, 90, 10) },
      { who: 'Small traders', income: base, gain: rng.step(20, 80, 10) },
      { who: 'Owners of the project', income: rich, gain: rng.step(30, 120, 10) },
    ];
    const weights = groups.map((g) => incomeWeight(base, g.income));
    const plain = groups.reduce((s, g) => s + g.gain, 0);
    const answer = tidy(plain + weightAdjustment(groups.map((g, i) => ({ gain: g.gain, weight: at(weights, i) }))));
    if (Math.abs(answer - plain) < 4) return null;
    const upside = tidy(groups.reduce((s, g) => s + (g.gain * g.income) / base, 0));
    return {
      text: `A project brings yearly gains to three groups. The planners give each rupee a weight of ₹ ${base},000 ÷ income of the group, so that a rupee counts more for poorer people. What is the weighted gain of the year?`,
      tables: [table(['Group', 'Income of a head in a year', 'Gain (₹ lakh)'], groups.map((g) => [g.who, rupees(g.income * 1000), String(g.gain)]))],
      hints: ['Find the three weights first. Which group has the weight 1?'],
      working: [
        { title: 'Weights', text: groups.map((g, i) => `${g.who} ${base} ÷ ${g.income} = ${tidy(at(weights, i))}`).join('; ') },
        { title: 'Weighted gain', text: `${groups.map((g, i) => `${g.gain} × ${tidy(at(weights, i))}`).join(' + ')} = ${lakh(answer)}` },
      ],
      explanation: `${lakh(answer)}, against ${lakh(plain)} without weights. Weights show who gains. They rest on a judgement of the planners, so they should be stated openly.`,
      answer,
      errors: keyed(rng, [
        err(plain, 'Added the gains without weights.', 'This is the plain sum. The question asks for the weighted one.'),
        err(upside, 'Turned the weights round.', 'A higher income must give a lower weight.'),
        err(tidy(at(groups, 0).gain * at(weights, 0) + at(groups, 1).gain + at(groups, 2).gain), 'Raised the gain of the poor, but left that of the rich as it is.', 'The weight of the owners is below 1.'),
        err(tidy(at(groups, 0).gain * at(weights, 0) + at(groups, 1).gain), 'Left the owners out.', 'Their gain counts too, with a lower weight.'),
      ], 2),
    };
  },
  check(q) {
    const base = grab(q, /weight of ₹ ([\d,]+) ÷/);
    return tidy(rowsOf(q).reduce((s, r) => s + (readNumber(r[2]) * base) / readNumber(r[1]), 0));
  },
});

const rupeeSaved = figureTemplate({
  id: 'V06.worth-of-a-rupee-saved',
  conceptId: 'c5',
  difficulty: 'complex',
  format: INDEX,
  build(rng) {
    const r = rng.pick([12, 14, 15, 16, 18, 20]);
    const a = rng.pick([20, 25, 30, 40]);
    const k = rng.pick([8, 9, 10, 11, 12]);
    const answer = valueOfSaving(r, a / 100, k);
    if (!(answer > 1.1 && answer < 3.5) || Math.abs(answer * 100 - Math.floor(answer * 100) - 0.5) < 0.03) return null;
    const use = tidy((1 - a / 100) * r);
    const net = tidy(k - (a / 100) * r);
    return {
      text: `In a country, a rupee invested yields ${r}% a year for good. Of each yield, ${a}% is invested again at the same rate, and the rest is consumed. The social rate of discount is ${k}%. How many rupees of consumption today is one rupee of **savings** worth?`,
      hints: ['How much is consumed in the first year? At which rate does this grow from year to year?', 'Present value of a flow that grows for ever = first flow ÷ (rate − growth).'],
      working: [
        { title: 'Consumed in the first year', text: `${100 - a}% of ${r}% = ${use}%, that is ₹ ${toDecimals(use / 100, 4)}` },
        { title: 'Growth of this flow', text: `${a}% of ${r}% = ${tidy((a / 100) * r)}% a year` },
        { title: 'Value today', text: `${use} ÷ (${k} − ${tidy((a / 100) * r)}) = ${use} ÷ ${net} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `₹ 1 saved is worth ₹ ${toDecimals(answer, 2)} of consumption. In the third stage of the UNIDO approach, each rupee that the project adds to savings therefore gets an extra ₹ ${toDecimals(answer - 1, 2)}, as the first rupee has been counted already.`,
      answer,
      errors: keyed(rng, [
        err(r / k, 'Divided the full yield by the social rate.', 'That would be right if all of the yield were consumed.'),
        err(use / k, 'Left out that the part invested again makes the flow grow.', 'The rate has to be cut by the growth.'),
        err(r / net, 'Counted the whole yield as consumed.', 'The part that is invested again is not consumed as well.'),
        err(answer - 1, 'Gave the premium only.', 'The question asks for the full worth of the rupee.'),
      ], 2),
    };
  },
  check(q) {
    const [r = NaN, a = NaN, k = NaN] = percents(q);
    return ((100 - a) * r) / (100 * k - a * r);
  },
});

const stages = figureTemplate({
  id: 'V06.value-after-the-unido-stages',
  conceptId: 'c5',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const v = pickSite(rng);
    const economic = rng.step(100, 400, 10);
    const saved = rng.step(40, 160, 10);
    const worth = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5]);
    const [poor, rich] = [rng.step(30, 100, 10), rng.step(40, 120, 10)];
    const [wp, wr] = [rng.pick([1.3, 1.4, 1.5]), rng.pick([0.7, 0.8, 0.9])];
    const [output, factor] = [rng.step(150, 400, 50), rng.pick([-0.1, -0.2, 0.1, 0.2])];
    const saving = tidy(saved * (worth - 1));
    const income = tidy(weightAdjustment([{ gain: poor, weight: wp }, { gain: rich, weight: wr }]));
    const merit = tidy(output * factor);
    const answer = tidy(economic + saving + income + merit);
    if (Math.abs(income) < 3 || answer < 60) return null;
    return {
      text: `At shadow prices, the project of ${v.firm} has a net present value of ₹ ${economic} lakh. The planners go on with the later stages of the UNIDO approach. The table shows present values. What is the value of the project after all stages?`,
      tables: [table(['Effect', 'Present value (₹ lakh)', 'What the planners hold'], [
        ['Rise in savings', String(saved), `A rupee saved is worth ₹ ${worth} of consumption`],
        ['Gain of poor families', String(poor), `Weight ${wp}`],
        ['Gain of rich families', String(rich), `Weight ${wr}`],
        ['Output at shadow prices', String(output), `Social value ${tidy(1 + factor)} times this`],
      ])],
      conventions: ['All effects are already in the ₹ lakh of the first figure, with a weight of 1. The adjustments do not overlap.'],
      hints: ['Each rupee is in the first figure once. Add only what goes beyond 1 (or falls short of 1).'],
      working: [
        { title: 'Savings', text: `${saved} × (${worth} − 1) = ${saving}` },
        { title: 'Income', text: `${poor} × (${wp} − 1) + ${rich} × (${wr} − 1) = ${income < 0 ? '−' : ''}${Math.abs(income)}` },
        { title: factor > 0 ? 'Merit good' : 'Demerit good', text: `${output} × (${tidy(1 + factor)} − 1) = ${merit < 0 ? '−' : ''}${Math.abs(merit)}` },
        { title: 'Total', text: `${economic} ${[saving, income, merit].map((x) => `${x < 0 ? '−' : '+'} ${Math.abs(x)}`).join(' ')} = ${lakh(answer)}` },
      ],
      explanation: `${lakh(answer)}. ${factor > 0 ? 'The output is a merit good, so society values it above what buyers pay.' : 'The output is a demerit good, so society values it below what buyers pay.'} The later stages rest on judgements, so the report should show each step and not only the last figure.`,
      answer,
      errors: keyed(rng, [
        err(tidy(economic + saved * worth + income + merit), 'Counted the savings again in full.', 'The first rupee is in the net present value already. Only the premium is added.'),
        err(tidy(economic + saving + poor * wp + rich * wr + merit), 'Counted the gains of the families again in full.', 'They are in the first figure with a weight of 1.'),
        err(tidy(economic + saving + income - merit), 'Turned the sign of the last stage round.', factor > 0 ? 'A merit good adds value.' : 'A demerit good takes value away.'),
        err(tidy(economic + saving + poor * (wp - 1) + rich * (1 - wr) + merit), 'Added the shortfall for the rich families.', 'A weight below 1 takes value away.'),
        err(economic, 'Stopped after the second stage.', 'Savings, income and merit goods are still to come.'),
      ], 2),
    };
  },
  check(q) {
    const k = (i: number) => Number(/(\d+(?:\.\d+)?)(?! lakh)(?= of| times|$)/.exec(rowsOf(q)[i]?.[2] ?? '')?.[1]);
    return tidy(rowsOf(q).reduce((s, r, i) => s + Number(r[1]) * (k(i) - 1), grab(q, /value of ₹ (\d+) lakh/)));
  },
});

// ---------------------------------------------------------------- c6: conversion factors

const HOME_GOODS = ['electric power', 'road transport', 'building work', 'repair services', 'water supply', 'warehouse services'] as const;
const homeGood = figureTemplate({
  id: 'V06.home-good-at-border-prices',
  conceptId: 'c6',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const v = pickSite(rng);
    const good = rng.pick(HOME_GOODS);
    const [traded, labour, tax, other] = [rng.step(40, 120, 10), rng.step(20, 80, 10), rng.step(10, 30, 5), rng.step(10, 40, 10)];
    const [ft, fl, fo] = [rng.pick([0.8, 0.85, 0.9]), rng.pick([0.5, 0.6, 0.7]), rng.pick([0.75, 0.8, 0.9])];
    if (ft === fo) return null;
    const answer = tidy(atBorderPrices([{ cost: traded, factor: ft }, { cost: labour, factor: fl }, { cost: tax, factor: 0 }, { cost: other, factor: fo }]));
    const total = traded + labour + tax + other;
    return {
      text: `${v.firm} will use ${good} for ${v.thing}. This input is not traded with other countries, and its suppliers would produce more of it for the project. By the Little-Mirrlees approach, its cost is split into parts and brought to border prices. What does it cost at accounting prices?`,
      tables: [table(['Part of the yearly cost', '₹ lakh', 'Conversion factor'], [['Fuel and spares that could be exported', String(traded), String(ft)], ['Unskilled labour', String(labour), String(fl)], ['Taxes', String(tax), '?'], ['All other parts', String(other), String(fo)]])],
      conventions: ['A conversion factor is the accounting price for ₹ 1 of market price. The one for taxes follows from what taxes are.'],
      hints: ['What does society give up when a tax is paid?'],
      working: [{ title: 'At accounting prices', text: `${traded} × ${ft} + ${labour} × ${fl} + ${tax} × 0 + ${other} × ${fo} = ${lakh(answer)}` }],
      explanation: `${lakh(answer)}, against a market cost of ₹ ${total} lakh. Taxes are a transfer, so their factor is nil. The factor of the whole good is ${toDecimals(answer / total, 2)}.`,
      answer,
      errors: keyed(rng, [
        err(tidy(answer + tax * fo), 'Gave the taxes the factor of the other parts.', 'A tax is a transfer and falls out.'),
        err(tidy(answer - labour * fl), 'Left labour out, as wages are not traded.', 'Workers would have produced something elsewhere. Their factor is above nil.'),
        err(tidy((total - tax) * fl), 'Used the factor of labour for all parts.', 'Each part has a factor of its own.'),
        err(tidy(answer + tax), 'Took the taxes at their full amount.', 'They use up nothing. Their factor is nil.'),
        err(total - tax, 'Took off the taxes and stopped.', 'The other parts have to be brought to border prices too.'),
        err(tidy((total - tax) * ft), 'Used the factor of the traded part for all.', 'Labour and the other parts have factors of their own.'),
      ], 2),
    };
  },
  check: (q) => tidy(rowsOf(q).reduce((s, r) => s + (r[2] === '?' ? 0 : Number(r[1]) * Number(r[2])), 0)),
});

export const valueTemplates: Template[] = [importAtBorder, exchangePremium, wageBill, composedWage, rateOfSociety, weighted, rupeeSaved, stages, homeGood].map((t) => twoMarks(t as Template));

