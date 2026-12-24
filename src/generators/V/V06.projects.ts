/** V06 figure templates on whole projects: from private to social profit and support by the State (c2), the social net present value, the harm that a project can bear, and a better road (c8). */
import type { McqQuestion } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import { annuityFactor } from '@/engine/finance/investment';
import { roadGain } from '@/engine/investment/social';
import type { Template } from '../api';
import { RUPEES, YEAR_END, at, computedTextTemplate, count, err, figureTemplate, grab, keyed, money, percents, pickSite, rupees, signedErrors, signedRupees, tidy, twoMarks, val } from './V06.shared';
import { roundTo } from '@/engine/math/money';

const LAKH_RUPEES = 1_00_000;
const near = (x: number): number => roundTo(x, 0);
const factorsIn = (q: Pick<McqQuestion, 'conventions'>): number[] => [...q.conventions.join(' ').matchAll(/(\d\.\d{3})/g)].map((m) => Number(m[1]));
const dp3 = (x: number): string => toDecimals(x, 3);

// ---------------------------------------------------------------- c2: private and social profit

const socialProfit = figureTemplate({
  id: 'V06.from-private-to-social-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickSite(rng);
    const profit = rng.int(20, 90) * LAKH_RUPEES;
    const tax = rng.int(6, 30) * LAKH_RUPEES;
    const duty = rng.int(3, 15) * LAKH_RUPEES;
    const subsidy = rng.int(5, 40) * LAKH_RUPEES;
    const harm = rng.int(8, 45) * LAKH_RUPEES;
    const answer = profit + tax + duty - subsidy - harm;
    if (answer < 8 * LAKH_RUPEES || Math.abs(answer - profit) < 3 * LAKH_RUPEES) return null;
    return {
      text: `${v.firm} runs ${v.thing}. Its yearly surplus is ${rupees(profit)}, after the three payments in the table. The plant causes ${v.harm}. Repairs and doctors for this cost other people ${rupees(harm)} a year. What is the yearly surplus for society?`,
      tables: [money([['Income tax paid', tax], ['Electricity duty paid to the State', duty], ['Subsidy received from the State', subsidy]], ['Between the firm and the State', 'Amount'])],
      conventions: ['All other prices show the worth to society.'],
      hints: ['Undo each transfer. In which direction did it change the surplus of the firm?'],
      working: [{ title: 'Surplus for society', text: `${rupees(profit)} + ${rupees(tax)} + ${rupees(duty)} − ${rupees(subsidy)} − ${rupees(harm)} = ${rupees(answer)}` }],
      explanation: `${rupees(answer)}. What the firm pays to the State is not lost to the country, and what it receives is not won. The harm is real, although the firm does not pay for it.`,
      answer,
      errors: keyed(rng, [
        err(profit - harm, 'Left the transfers in the figure.', 'Tax and duty have lowered the surplus of the firm, the subsidy has raised it. All three must be undone.'),
        err(profit + tax + duty - harm, 'Undid the payments, but not the subsidy.', 'The subsidy is paid by other people in the country.'),
        err(profit + tax + duty - subsidy, 'Left out the harm to other people.', 'It is a cost to society, even if nobody sends a bill.'),
        err(profit - tax - duty + subsidy - harm, 'Undid the transfers in the wrong direction.', 'The surplus is stated after the taxes, so they are added back.'),
        err(profit + tax + duty + subsidy - harm, 'Added the subsidy.', 'It is in the surplus already and has to come out.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /surplus is ₹ ([\d,]+), after/) + val(q, 'Income tax paid') + val(q, 'Electricity duty paid to the State') - val(q, 'Subsidy received from the State') - grab(q, /other people ₹ ([\d,]+) a year/),
});

const support = figureTemplate({
  id: 'V06.smallest-yearly-support',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickSite(rng);
    const [k, years] = [rng.pick([12, 14, 15]), rng.pick([6, 8, 10])];
    const f = annuityFactor(k, years, 3);
    const outlay = rng.step(200, 600, 20) * LAKH_RUPEES;
    const flow = Math.round((outlay / f) * rng.pick([0.7, 0.75, 0.8, 0.85, 0.9]) / 10_000) * 10_000;
    const tax = rng.pick([20, 25, 30]);
    const gap = outlay - flow * f;
    const answer = near(gap / f / (1 - tax / 100));
    return {
      text: `Society would gain from ${v.thing}, but ${v.firm} would not. The outlay is ${rupees(outlay)}. The yearly inflow after tax is ${rupees(flow)} for ${years} years, and the firm discounts at ${k}%. The State is ready to pay a grant at the end of each year. The firm would pay tax of ${tax}% on it. Which yearly grant is just enough for the firm to break even?`,
      conventions: [YEAR_END, `Annuity factor for ${years} years at ${k}%: ${dp3(f)}. Give the grant to the nearest rupee.`],
      hints: ['Which yearly inflow makes the net present value nil?', 'What is left of ₹ 1 of grant after tax?'],
      working: [
        { title: 'Inflow needed', text: `${rupees(outlay)} ÷ ${dp3(f)} = ${rupees(near(outlay / f))}` },
        { title: 'Missing after tax', text: `${rupees(near(outlay / f))} − ${rupees(flow)} = ${rupees(near(outlay / f) - flow)}` },
        { title: 'Grant before tax', text: `${rupees(near(outlay / f) - flow)} ÷ ${tidy(1 - tax / 100)} = about ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} a year. For society the grant itself is a transfer: it moves money from taxpayers to the firm and changes nothing in the social net present value.`,
      answer,
      errors: keyed(rng, [
        err(near(gap / f), 'Left out the tax on the grant.', `Only ${100 - tax}% of it stays with the firm.`),
        err(near((gap / f) * (1 - tax / 100)), 'Took the tax off instead of adding it on top.', 'The grant must be larger than the sum that is missing.'),
        err(near(gap / years / (1 - tax / 100)), 'Spread the shortfall over the years without interest.', 'Later rupees are worth less, so the yearly sum is higher.'),
        err(near(gap), 'Gave the shortfall in money of today.', 'That would be a single grant now, free of tax.'),
      ], 2),
    };
  },
  check(q) {
    const f = at(factorsIn(q), 0);
    const [, tax = NaN] = percents(q);
    return near(((grab(q, /outlay is ₹ ([\d,]+)/) - grab(q, /after tax is ₹ ([\d,]+)/) * f) * 100) / (f * (100 - tax)));
  },
});

// ---------------------------------------------------------------- c8: the social statement

const socialVerdict = (x: number): string => `${x > 0 ? 'Carry it out' : 'Leave it'}, as the social NPV is ${signedRupees(x)}`;
const socialNpv = computedTextTemplate({
  id: 'V06.social-npv-of-a-project',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const v = pickSite(rng);
    const [k, s, years] = [rng.pick([14, 15, 16]), rng.pick([8, 9, 10]), rng.pick([8, 10, 12])];
    const [fk, fs] = [annuityFactor(k, years, 3), annuityFactor(s, years, 3)];
    const sales = rng.step(200, 420, 10) * LAKH_RUPEES;
    const materials = Math.round((sales * rng.pick([0.25, 0.3, 0.35])) / LAKH_RUPEES) * LAKH_RUPEES;
    const wages = rng.step(30, 80, 10) * LAKH_RUPEES;
    const share = rng.pick([50, 60, 70]);
    const taxes = rng.step(12, 40, 2) * LAKH_RUPEES;
    const harm = rng.step(12, 70, 2) * LAKH_RUPEES;
    const firmFlow = sales - materials - wages - taxes;
    const flow = sales - materials - (wages * share) / 100 - harm;
    if (firmFlow < 20 * LAKH_RUPEES || flow < 20 * LAKH_RUPEES) return null;
    const cost = Math.round((flow * fs * rng.pick([0.8, 0.88, 0.94, 1.05, 1.1, 1.18])) / (10 * LAKH_RUPEES)) * 10 * LAKH_RUPEES;
    const duty = rng.step(10, 40, 5) * LAKH_RUPEES;
    const npv = (y: number, f: number, o: number) => near(y * f - o);
    const answer = npv(flow, fs, cost);
    if (Math.abs(answer) < 5 * LAKH_RUPEES) return null;
    const errors = signedErrors(rng, answer, [
      err(npv(flow + harm, fs, cost), 'Left out the harm to other people.', 'Society bears it, whoever pays.'),
      err(npv(flow, fs, cost + duty), 'Counted the customs duty in the outlay.', 'It is a transfer to the State.', true),
      err(npv(flow - taxes, fs, cost), 'Took off the taxes of the firm.', 'They are a transfer, not a use of resources.'),
      err(npv(flow - (wages * (100 - share)) / 100, fs, cost), 'Took the wages as they are paid.', `Society gives up only ${share}% of them.`),
      err(npv(flow, fk, cost), 'Discounted at the rate of the firm.', 'The social statement uses the social rate of discount.'),
    ], socialVerdict, { mistake: 'Took benefits and outlay the wrong way round.', why: 'Net present value = present value of the net benefits less the outlay.' });
    if (errors === null) return null;
    return {
      text: `${v.firm} asks the State for land for ${v.thing}. The outlay is ${rupees(cost + duty)}, of which ${rupees(duty)} is customs duty. The table shows the yearly figures for ${years} years. The plant would cause ${v.harm}, valued at ${rupees(harm)} a year. The shadow wage is ${share}% of the wages paid. From the point of view of **society**, what should be decided?`,
      tables: [money([['Sales, at their worth to the buyers', sales], ['Materials, free of tax', materials], ['Wages paid to unskilled workers', wages], ['Taxes paid by the firm', taxes]], ['Yearly figures of the firm', 'Amount'])],
      conventions: [YEAR_END, `Annuity factors for ${years} years: ${dp3(fk)} at the firm’s ${k}%, ${dp3(fs)} at the social rate of ${s}%.`],
      hints: ['Which figures change when you look with the eyes of society? There are five of them.'],
      working: [
        { title: 'Yearly net benefit', text: `${rupees(sales)} − ${rupees(materials)} − ${rupees((wages * share) / 100)} − ${rupees(harm)} = ${rupees(flow)}` },
        { title: 'Outlay for society', text: `${rupees(cost + duty)} − ${rupees(duty)} = ${rupees(cost)}` },
        { title: 'Social NPV', text: `${rupees(flow)} × ${dp3(fs)} − ${rupees(cost)} = ${signedRupees(answer)}` },
      ],
      explanation: `Duty and taxes are left out, the wages stand at their shadow price, the harm is added, and the social rate is used. The firm itself would find a net present value of ${signedRupees(npv(firmFlow, fk, cost + duty))}.`,
      correct: socialVerdict(answer),
      errors,
    };
  },
  check(q) {
    const share = grab(q, /shadow wage is (\d+)%/);
    const flow = val(q, 'Sales, at their worth to the buyers') - val(q, 'Materials, free of tax') - (val(q, 'Wages paid to unskilled workers') * share) / 100 - grab(q, /valued at ₹ ([\d,]+) a year/);
    return socialVerdict(near(flow * at(factorsIn(q), 1) - grab(q, /outlay is ₹ ([\d,]+)/) + grab(q, /of which ₹ ([\d,]+) is/)));
  },
});

const bearable = figureTemplate({
  id: 'V06.harm-that-a-project-can-bear',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickSite(rng);
    const [k, s, years] = [rng.pick([13, 14, 15]), rng.pick([7, 8, 9]), rng.pick([10, 12, 15])];
    const [fk, fs] = [annuityFactor(k, years, 3), annuityFactor(s, years, 3)];
    const homes = rng.step(400, 2400, 100);
    const outlay = rng.step(200, 700, 20) * LAKH_RUPEES;
    const flow = Math.round(((outlay / fs) * rng.pick([1.2, 1.3, 1.4, 1.5, 1.6])) / LAKH_RUPEES) * LAKH_RUPEES;
    const total = flow - outlay / fs;
    const answer = near(total / homes);
    const byFirm = flow - outlay / fk;
    if (answer < 500) return null;
    return {
      text: `At shadow prices, ${v.thing} costs society ${rupees(outlay)} now and brings a net benefit of ${rupees(flow)} a year for ${years} years. One thing is not yet counted: ${v.harm}. ${count(homes)} families are touched by it. How large may the harm be **for each family and year** before the project loses its worth for society?`,
      conventions: [YEAR_END, 'The harm is the same for all families and in all years. Round to the nearest rupee.', `Annuity factors for ${years} years: ${dp3(fs)} at the social rate of ${s}%, ${dp3(fk)} at the firm’s cost of capital of ${k}%.`],
      hints: ['Turn the outlay into an equal sum for each year first.', 'What is left of the yearly benefit?'],
      working: [
        { title: 'Outlay as a yearly sum', text: `${rupees(outlay)} ÷ ${dp3(fs)} = ${rupees(near(outlay / fs))}` },
        { title: 'Harm that can be borne', text: `${rupees(flow)} − ${rupees(near(outlay / fs))} = ${rupees(near(total))} a year` },
        { title: 'For each family', text: `${rupees(near(total))} ÷ ${count(homes)} = ${rupees(answer)}` },
      ],
      explanation: `About ${rupees(answer)}. Harm is hard to value. This turns the question round: is the harm for a family likely to be larger than this sum? That is often easier to judge.`,
      answer,
      errors: keyed(rng, [
        err(near(byFirm / homes), 'Used the rate of the firm.', 'The question is about society, so the social rate belongs here.'),
        err(near(flow / homes), 'Left out the outlay.', 'The benefits must also pay back what the project costs.'),
        err(near((flow * years - outlay) / years / homes), 'Spread the outlay without a rate of discount.', 'Benefits come later and are worth less today.'),
        err(near((flow * fs - outlay) / homes), 'Gave the whole present value for each family.', 'The harm is asked for each year.'),
      ], 2),
    };
  },
  check(q) {
    const total = grab(q, /benefit of ₹ ([\d,]+) a year/) - grab(q, /society ₹ ([\d,]+) now/) / at(factorsIn(q), 0);
    return near(total / grab(q, /([\d,]+) families are/));
  },
});

const ROADS = [
  { from: 'Devgaon', to: 'Rampur', what: 'A bypass' }, { from: 'Tilakpur', to: 'the port', what: 'A bridge' }, { from: 'Sonapur', to: 'the district hospital', what: 'A tarred road' },
  { from: 'Mohanpur', to: 'the market town', what: 'A tunnel' }, { from: 'Kalipahar', to: 'the railway station', what: 'A flyover' }, { from: 'Navgram', to: 'the grain market', what: 'A new road' },
] as const;
const betterRoad = figureTemplate({
  id: 'V06.gain-from-a-better-road',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(ROADS);
    const old = rng.step(20_000, 90_000, 2000);
    const extra = Math.round((old * rng.pick([0.2, 0.25, 0.3, 0.4, 0.5])) / 1000) * 1000;
    const before = rng.step(90, 180, 10);
    const cut = rng.step(20, 60, 4);
    const upkeep = rng.step(1, 5, 1) * LAKH_RUPEES;
    const gain = roadGain(before, before - cut, old, extra);
    const answer = gain - upkeep;
    if (answer < 2 * LAKH_RUPEES) return null;
    return {
      text: `${r.what} is planned on the way from ${r.from} to ${r.to}. Today ${count(old)} trips are made in a year, and a trip costs ${rupees(before)} in fuel, wear and time. With the new link a trip will cost ${rupees(before - cut)}, and the number of trips will rise to ${count(old + extra)}. Upkeep will cost ${rupees(upkeep)} a year. What is the yearly net benefit for society?`,
      conventions: ['There is no toll. All costs are stated without taxes. Without the new link, traffic stays as it is.', 'The number of trips rises in a straight line as the cost of a trip falls.'],
      hints: ['What does someone gain who was just about to make the trip before? And someone who makes it only at the new cost?'],
      working: [
        { title: 'Trips made today', text: `${count(old)} × ${rupees(cut)} = ${rupees(old * cut)}` },
        { title: 'New trips, half the fall in cost', text: `${count(extra)} × ${rupees(cut)} ÷ 2 = ${rupees((extra * cut) / 2)}` },
        { title: 'Net benefit', text: `${rupees(old * cut)} + ${rupees((extra * cut) / 2)} − ${rupees(upkeep)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The first new traveller gains nearly the full ${rupees(cut)}, the last one almost nothing. On the average it is half. This is known as the **rule of half**.`,
      answer,
      errors: keyed(rng, [
        err((old + extra) * cut - upkeep, 'Gave the new trips the full fall in cost.', 'They were not worth the old cost, so the gain is smaller. On the average it is half.'),
        err(old * cut - upkeep, 'Left out the new trips.', 'People who can now travel gain something too.'),
        err(((old + extra) * cut) / 2 - upkeep, 'Halved the gain of all trips.', 'Trips made anyway save the full amount.'),
        err(gain, 'Left out the upkeep.', 'It uses up work and material each year.'),
      ], 2),
    };
  },
  check(q) {
    const [old, all] = [grab(q, /Today ([\d,]+) trips/), grab(q, /rise to ([\d,]+)\./)];
    const cut = grab(q, /trip costs ₹ (\d+)/) - grab(q, /will cost ₹ (\d+), and/);
    return ((old + all) * cut) / 2 - grab(q, /Upkeep will cost ₹ ([\d,]+)/);
  },
});

export const projectTemplates: Template[] = [socialProfit, support, socialNpv, bearable, betterRoad].map((t) => twoMarks(t as Template));
