/**
 * C19 figure templates: the cost of a contract, plant at site by both methods, work certified and
 * uncertified, retention, price terms, and profit on a contract that is not finished. The options are
 * the exact results of named slips, and each `check` works the figure again from the printed question.
 */
import { contractWip, escalation, estimatedProfit, notionalProfit, profitTaken, thirdsTaken } from '@/engine/costing/contract';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, cell, computedTextTemplate, err, figureTemplate, grab, money, percents, rupees, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { NO_OPENING, SHARE_RULE, UNCERTIFIED_AT_COST, YEAR_END, pickBuilder, pickWork } from './C19.shared';

const FRACTION = ['none', 'one-third', 'two-thirds'] as const;
const DEPRECIATION = (pct: number) => `Plant is depreciated at ${pct}% a year on its cost, for the months it was at the site.`;

// ---------------------------------------------------------------- c1: what the contract is charged with

const STOCK_LINES = ['Materials returned to the store', 'Materials stolen from the site'] as const;

const costToDate = figureTemplate({
  id: 'C19.cost-of-work-to-date',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const line = rng.pick(STOCK_LINES);
    const materials = rng.step(300_000, 900_000, 10_000);
    const gone = rng.step(12_000, 40_000, 1000);
    const left = rng.step(42_000, 90_000, 1000);
    const wages = rng.step(200_000, 600_000, 5000);
    const owed = rng.step(9000, 30_000, 1000);
    const direct = rng.step(20_000, 60_000, 1000);
    const plant = rng.step(25_000, 80_000, 1000);
    const answer = materials - gone - left + wages + owed + direct + plant;
    return {
      text: `${f} began to build ${w} during the year. The records of the contract on ${YEAR_END} show the figures below. What is the cost of the work done to date?`,
      tables: [money([
        ['Materials sent to the site', materials],
        [line, gone],
        ['Materials at the site on 31 March 2026', left],
        ['Wages paid', wages],
        ['Wages outstanding', owed],
        ['Direct expenses', direct],
        ['Depreciation of plant used', plant],
      ])],
      conventions: [NO_OPENING],
      hints: ['Which materials have not gone into the work?', 'Wages belong to the work when they are earned, not when they are paid.'],
      working: [
        { title: 'Materials used', text: `${rupees(materials)} − ${rupees(gone)} − ${rupees(left)} = ${rupees(materials - gone - left)}` },
        { title: 'Wages', text: `${rupees(wages)} + ${rupees(owed)} = ${rupees(wages + owed)}` },
        { title: 'Cost to date', text: `${rupees(materials - gone - left)} + ${rupees(wages + owed)} + ${rupees(direct)} + ${rupees(plant)} = ${rupees(answer)}` },
      ],
      explanation: `Only materials built into the work count, with all the wages earned: ${rupees(answer)}.${line === STOCK_LINES[1] ? ' The stolen materials are charged to the Costing Profit and Loss Account.' : ''}`,
      answer,
      errors: [
        err(answer + left, 'Left the materials at the site in the cost.', 'They have not been used yet, so they are carried down.', true),
        err(answer + gone, line === STOCK_LINES[0] ? 'Left the returned materials in the cost.' : 'Left the stolen materials in the cost of the work.', line === STOCK_LINES[0] ? 'They went back to the store and are credited to the contract.' : 'A theft is not a cost of building; it goes to the Costing Profit and Loss Account.'),
        err(answer - owed, 'Left out the wages outstanding.', 'The work has been done, so its wages are part of the cost.'),
        err(answer - 2 * owed, 'Took the outstanding wages off.', 'They are owed on top of the wages paid.'),
        err(answer - plant, 'Left out the use of plant.', 'Depreciation is the charge for plant used on the contract.'),
      ],
    };
  },
  check: (q) => {
    const gone = STOCK_LINES.find((l) => cell(q, l) !== undefined) as string;
    return ['Materials sent to the site', 'Wages paid', 'Wages outstanding', 'Direct expenses', 'Depreciation of plant used'].reduce((t, l) => t + val(q, l), 0) - val(q, gone) - val(q, 'Materials at the site on 31 March 2026');
  },
});

// ---------------------------------------------------------------- c2: plant at the site

const machineCharge = figureTemplate({
  id: 'C19.plant-charge-for-months',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const life = rng.pick([4, 5, 8, 10]);
    const months = rng.pick([4, 5, 7, 8, 9, 10]);
    const yearly = 1200 * rng.int(20, 90);
    const scrap = rng.step(10_000, 60_000, 5000);
    const cost = yearly * life + scrap;
    const answer = (yearly * months) / 12;
    return {
      text: `${f} used a concrete mixer for ${months} months of the year on its contract for ${w}. The mixer cost ${rupees(cost)}, should last ${life} years and will then sell for ${rupees(scrap)}. How much depreciation is charged to the contract for the year?`,
      conventions: ['Depreciation is by the straight-line method and is charged by the month.'],
      hints: ['Find the charge for a full year first.', 'The contract pays only for the months of use.'],
      working: [
        { title: 'A full year', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ ${life} = ${rupees(yearly)}` },
        { title: 'Months of use', text: `${rupees(yearly)} × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `The contract had the mixer for ${months} months, so it bears ${rupees(answer)} of the year’s ${rupees(yearly)}.`,
      answer,
      errors: [
        err(yearly, 'Charged a full year.', 'The mixer was on this contract for only part of the year.', true),
        err((cost * months) / (12 * life), 'Left out the scrap value.', 'Only the part of the cost that will be lost is spread over the life.'),
        err((yearly * (months - 1)) / 12, 'Counted one month too few.', `The mixer was in use for ${months} months.`),
        err((yearly * (12 - months)) / 12, 'Charged the months when the mixer was elsewhere.', 'The contract bears the months of use.'),
        err(((cost + scrap) * months) / (12 * life), 'Added the scrap value to the cost.', 'Scrap value comes back, so it is taken off the cost.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, scrap = NaN] = amounts(q);
    return (((cost - scrap) / grab(q, /last (\d+) years/)) * grab(q, /for (\d+) months/)) / 12;
  },
});

const plantCredit = figureTemplate({
  id: 'C19.plant-at-site-credit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const [from, months] = rng.pick([['1 July 2025', 9], ['1 August 2025', 8], ['1 October 2025', 6], ['1 December 2025', 4]] as const);
    const pct = rng.pick([15, 20, 30]);
    const cost = 2000 * rng.int(60, 300);
    const year = (cost * pct) / 100;
    const used = (year * months) / 12;
    const answer = cost - used;
    return {
      text: `${f} sent plant costing ${rupees(cost)} to the site of its contract for ${w} on ${from} and debited the full cost to the Contract Account. All of it was still at the site on ${YEAR_END}. What amount is credited to the Contract Account for plant at site on that date?`,
      conventions: [DEPRECIATION(pct)],
      hints: ['The credit is what the plant is still worth to the business.', `How many months are there from ${from} to ${YEAR_END}?`],
      working: [
        { title: 'Depreciation', text: `${rupees(cost)} × ${pct}% × ${months} ÷ 12 = ${rupees(used)}` },
        { title: 'Plant at site', text: `${rupees(cost)} − ${rupees(used)} = ${rupees(answer)}` },
      ],
      explanation: `The debit of ${rupees(cost)} and the credit of ${rupees(answer)} leave ${rupees(used)} on the contract: the cost of using the plant for ${months} months.`,
      answer,
      errors: [
        err(cost - year, 'Took off a full year’s depreciation.', `The plant was at the site for ${months} months.`, true),
        err(used, 'Gave the depreciation.', 'With the full cost on the debit side, it is the value left that is credited.'),
        err(cost - (year * (12 - months)) / 12, 'Counted the months before the plant came.', 'Depreciation is charged from the day it was sent to the site.'),
        err(cost, 'Credited the full cost.', 'The contract would then bear nothing for using the plant.'),
        err(cost + used, 'Added the depreciation.', 'Plant is worth less after use, not more.'),
      ],
    };
  },
  check: (q) => {
    const month = ['December', 'October', 'August', 'July'].indexOf(/on 1 (\w+) 2025/.exec(q.prompt.text)?.[1] ?? '');
    const months = [4, 6, 8, 9][month] ?? NaN;
    const pct = Number(/at (\d+)% a year/.exec(q.conventions[0] ?? '')?.[1]);
    return (amounts(q)[0] ?? NaN) * (1 - (pct * months) / 1200);
  },
});

const plantNet = figureTemplate({
  id: 'C19.plant-net-charge-after-return',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const [until, months] = rng.pick([['30 June 2025', 3], ['31 July 2025', 4], ['30 November 2025', 8], ['31 December 2025', 9]] as const);
    const pct = rng.pick([10, 15, 20, 25]);
    const all = 6000 * rng.int(50, 120);
    const back = 6000 * rng.int(12, 40);
    const kept = all - back;
    const part = (back * pct * months) / 1200;
    const answer = (kept * pct) / 100 + part;
    return {
      text: `Plant costing ${rupees(all)} was sent to the site of a contract of ${f} for ${w} on 1 April 2025. Part of it, which had cost ${rupees(back)}, went back to the store on ${until}. The rest stayed until after ${YEAR_END}. What is the net charge to the contract for plant in the year?`,
      conventions: [DEPRECIATION(pct)],
      hints: ['Treat the plant as two lots.', 'The lot that went back was used for part of the year only.'],
      working: [
        { title: 'Plant that stayed', text: `(${rupees(all)} − ${rupees(back)}) × ${pct}% = ${rupees((kept * pct) / 100)}` },
        { title: 'Plant that went back', text: `${rupees(back)} × ${pct}% × ${months} ÷ 12 = ${rupees(part)}` },
        { title: 'Net charge', text: `${rupees((kept * pct) / 100)} + ${rupees(part)} = ${rupees(answer)}` },
      ],
      explanation: `The charge is ${rupees(answer)}. It is the same whether depreciation alone is debited, or the cost is debited and the value returned and left at the site is credited.`,
      answer,
      errors: [
        err((all * pct) / 100, 'Charged a full year on all the plant.', `The lot that went back was at the site for ${months} months.`, true),
        err((all * pct) / 100 + part, 'Counted the plant that went back in both lots.', 'It is taken out of the plant that stayed.'),
        err((kept * pct) / 100, 'Left out the plant that went back.', 'It was used on the contract before it left.'),
        err((kept * pct) / 100 + (back * pct * (12 - months)) / 1200, 'Charged the months after the plant had left.', 'The contract bears the months of use.'),
        err((all * pct * months) / 1200, 'Charged all the plant for the shorter time.', 'The rest of the plant stayed for the whole year.'),
      ],
    };
  },
  check: (q) => {
    const [all = NaN, back = NaN] = amounts(q);
    const gone = /store on \d+ (\w+) 2025/.exec(q.prompt.text)?.[1] ?? '';
    const months = ({ June: 3, July: 4, November: 8, December: 9 } as Record<string, number>)[gone] ?? NaN;
    const pct = Number(/at (\d+)% a year/.exec(q.conventions[0] ?? '')?.[1]);
    return (pct / 1200) * (12 * all - (12 - months) * back);
  },
});

// ---------------------------------------------------------------- c3: work certified, work uncertified, retention

const certifiedFromCash = figureTemplate({
  id: 'C19.work-certified-from-cash',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const pct = rng.pick([75, 80, 85, 90]);
    const certified = 20_000 * rng.int(30, 160);
    const cash = (certified * pct) / 100;
    return {
      text: `${f} is building ${w}. The contractee pays ${pct}% of the value of work certified and holds back the rest. By ${YEAR_END} ${rupees(cash)} had been received. What is the value of the work certified?`,
      conventions: ['Every certificate given up to that date has been paid on these terms.'],
      hints: ['Which figure stands for 100%?'],
      working: [{ title: 'Work certified', text: `${rupees(cash)} ÷ ${pct}% = ${rupees(certified)}` }],
      explanation: `The cash is ${pct}% of the certificate, so the certificate is ${rupees(certified)}, and ${rupees(certified - cash)} is retention money.`,
      answer: certified,
      errors: [
        err((cash * (200 - pct)) / 100, `Added ${100 - pct}% to the cash.`, 'The part held back is a percentage of the work certified, not of the cash.', true),
        err((cash * pct) / 100, `Took ${pct}% of the cash.`, 'The cash is already the smaller figure.'),
        err(cash, 'Took the cash as the value certified.', 'Part of each certificate is held back.'),
        err((certified * (200 - pct)) / 100, 'Added the retention to the value certified.', 'The certificate already includes the money held back.'),
      ],
    };
  },
  check: (q) => (100 * (amounts(q)[0] ?? NaN)) / (percents(q)[0] ?? NaN),
});

const retention = figureTemplate({
  id: 'C19.retention-money',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const price = 100_000 * rng.int(12, 60);
    const done = rng.pick([30, 35, 40, 55, 60, 65, 70]);
    const pct = rng.pick([75, 80, 85, 90]);
    const certified = (price * done) / 100;
    const held = (certified * (100 - pct)) / 100;
    return {
      text: `The price of a contract of ${f} for ${w} is ${rupees(price)}. The architect has certified ${done}% of the work, and the contractee has paid ${pct}% of the value certified. How much retention money does the contractee hold?`,
      hints: ['Retention is held on work that has been certified.'],
      working: [
        { title: 'Work certified', text: `${rupees(price)} × ${done}% = ${rupees(certified)}` },
        { title: 'Retention', text: `${rupees(certified)} × ${100 - pct}% = ${rupees(held)}` },
      ],
      explanation: `The contractee holds back ${100 - pct}% of ${rupees(certified)}, which is ${rupees(held)}, as cover against defects.`,
      answer: held,
      errors: [
        err((price * (100 - pct)) / 100, 'Took the percentage on the contract price.', 'Nothing can be held back on work that is not certified yet.', true),
        err(certified - held, 'Gave the cash received.', 'Retention is the part not paid.'),
        err((price * (100 - done) * (100 - pct)) / 10_000, 'Worked on the part still to be certified.', 'Payment and retention both follow the certificate.'),
        err((held * pct) / 100, 'Took the percentages one after the other.', `The part held back is simply 100% − ${pct}% of the work certified.`),
      ],
    };
  },
  check: (q) => {
    const [done = NaN, pct = NaN] = percents(q);
    const certified = ((amounts(q)[0] ?? NaN) * done) / 100;
    return certified - (certified * pct) / 100;
  },
});

const uncertifiedCost = figureTemplate({
  id: 'C19.cost-of-work-uncertified',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const done = rng.pick([50, 60, 75, 80]);
    const seen = done - rng.pick([10, 15, 20]);
    const cost = done * 100 * rng.int(60, 300);
    const whole = (cost * 100) / done;
    const price = Math.round((whole * (1.12 + 0.12 * rng.next())) / 10_000) * 10_000;
    const answer = (cost * (done - seen)) / done;
    return {
      text: `${f} has a contract for ${w} at ${rupees(price)}. On ${YEAR_END} ${done}% of the work is complete, but the architect has certified only ${seen}% of the contract. The cost of all the work done to date is ${rupees(cost)}. What is the cost of the work not yet certified?`,
      conventions: ['Cost is spread evenly over the work.', UNCERTIFIED_AT_COST],
      hints: [`The cost to date stands for ${done}% of the contract.`, 'What share of the contract is done but not certified?'],
      working: [
        { title: 'Cost of 1% of the work', text: `${rupees(cost)} ÷ ${done} = ${rupees(cost / done)}` },
        { title: 'Done but not certified', text: `${done}% − ${seen}% = ${done - seen}%` },
        { title: 'Cost uncertified', text: `${rupees(cost / done)} × ${done - seen} = ${rupees(answer)}` },
      ],
      explanation: `${done - seen} parts of every ${done} parts of the cost to date belong to work without a certificate: ${rupees(answer)}.`,
      answer,
      errors: [
        err((cost * (done - seen)) / 100, `Took ${done - seen}% of the cost to date.`, `The cost to date covers ${done}% of the contract, not 100%.`, true),
        err((cost * seen * (done - seen)) / (100 * done), 'Took the gap on the cost of the certified work.', 'The gap is a share of the contract, and the certified work is only part of it.'),
        err((price * (done - seen)) / 100, 'Valued the work at contract price.', 'Uncertified work is shown at cost, because no one has yet agreed to pay for it.'),
        err((cost * seen) / done, 'Gave the cost of the work certified.', 'The question asks for the rest of the cost to date.'),
        err((cost * (100 - done)) / done, 'Gave the cost of the work still to be done.', 'That money has not been spent yet.'),
      ],
    };
  },
  check: (q) => {
    const [done = NaN, seen = NaN] = percents(q);
    return (amounts(q)[1] ?? NaN) * (1 - seen / done);
  },
});

// ---------------------------------------------------------------- c4: price terms

const escalated = figureTemplate({
  id: 'C19.escalation-amount',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const free = rng.pick([5, 10]);
    const share = rng.pick([25, 40, 50, 60]);
    const [riseM, riseW] = rng.shuffle([15, 20, 25, 30]).slice(0, 2) as [number, number];
    const [oldM, oldW] = [10_000 * rng.int(20, 70), 10_000 * rng.int(12, 50)];
    const [m, wg] = [(oldM * (100 + riseM)) / 100, (oldW * (100 + riseW)) / 100];
    const part = (spent: number, rise: number) => escalation(spent, rise, free, share);
    const answer = part(m, riseM) + part(wg, riseW);
    return {
      text: `A contract of ${f} for ${w} has this clause: if the price of materials or the rate of wages rises by more than ${free}%, the contract price goes up by ${share}% of the rise in cost beyond ${free}%, taken for each separately. Material prices have risen by ${riseM}% and wage rates by ${riseW}% since the contract was signed. ${rupees(m)} was spent on materials and ${rupees(wg)} on wages, all at the new rates. By how much does the contract price go up?`,
      conventions: ['The rises are measured on the prices and rates at the date of the contract.'],
      hints: ['What would the same materials and work have cost at the old rates?', `The first ${free}% of each rise is borne by the contractor.`],
      working: [
        { title: 'At the old rates', text: `Materials ${rupees(m)} × 100 ÷ ${100 + riseM} = ${rupees(oldM)}; wages ${rupees(wg)} × 100 ÷ ${100 + riseW} = ${rupees(oldW)}` },
        { title: `Rise beyond ${free}%`, text: `${rupees(oldM)} × ${riseM - free}% + ${rupees(oldW)} × ${riseW - free}% = ${rupees((oldM * (riseM - free) + oldW * (riseW - free)) / 100)}` },
        { title: 'Rise in the price', text: `${share}% of that = ${rupees(answer)}` },
      ],
      explanation: `The clause covers ${share}% of the rise beyond the first ${free}%, so ${rupees(answer)} is added to the contract price.`,
      answer,
      errors: [
        err(((m - oldM + wg - oldW) * share) / 100, `Did not leave out the first ${free}%.`, `The contractor bears the first ${free}% of each rise.`, true),
        err(((m * (riseM - free) + wg * (riseW - free)) * share) / 10_000, 'Took the percentages on the amounts spent.', 'What was spent already includes the rise; the percentages are on the old rates.'),
        err((oldM * (riseM - free) + oldW * (riseW - free)) / 100, `Passed on the whole rise beyond ${free}%.`, `The contractee has agreed to bear ${share}% of it.`),
        err(part(m, riseM), 'Left out the rise in wages.', 'The clause covers materials and wages.'),
        err(((oldM * (riseM - free) + oldW * (riseW - free)) * (100 - share)) / 10_000, 'Gave the part borne by the contractor.', `The price goes up by ${share}% of the rise beyond ${free}%.`),
      ],
    };
  },
  check: (q) => {
    const [free = NaN, share = NaN, , riseM = NaN, riseW = NaN] = percents(q);
    const [m = NaN, w = NaN] = amounts(q);
    return (share / 100) * ((m * (riseM - free)) / (100 + riseM) + (w * (riseW - free)) / (100 + riseW));
  },
});

const costPlus = figureTemplate({
  id: 'C19.cost-plus-price',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const [m, wages] = [10_000 * rng.int(30, 90), 10_000 * rng.int(20, 60)];
    const oh = rng.pick([20, 25, 30, 40]);
    const p = rng.pick([10, 15, 20, 25]);
    // Direct expenses are chosen so that the most common mistake also gives whole rupees.
    const direct = Array.from({ length: 51 }, (_, i) => 1000 * (i + 10)).filter((x) => ((m + wages + x + (wages * oh) / 100) * 100) % (100 - p) === 0);
    if (direct.length === 0) return null;
    const d = rng.pick(direct);
    const cost = m + wages + d + (wages * oh) / 100;
    const answer = (cost * (100 + p)) / 100;
    return {
      text: `${f} is to build ${w} on cost-plus terms. The agreement allows actual materials, wages and direct expenses, overheads at ${oh}% of wages, and a profit of ${p}% on total cost. The work took materials of ${rupees(m)}, wages of ${rupees(wages)} and direct expenses of ${rupees(d)}. What is the contract price?`,
      hints: ['Build up the total cost first, overheads included.', 'Is the profit a percentage of cost or of price?'],
      working: [
        { title: 'Overheads', text: `${oh}% of ${rupees(wages)} = ${rupees((wages * oh) / 100)}` },
        { title: 'Total cost', text: `${rupees(m)} + ${rupees(wages)} + ${rupees(d)} + ${rupees((wages * oh) / 100)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} + ${p}% = ${rupees(answer)}` },
      ],
      explanation: `The contractee pays the allowed cost of ${rupees(cost)} and ${p}% of it as profit: ${rupees(answer)}.`,
      answer,
      errors: [
        err((cost * 100) / (100 - p), 'Took the profit as a percentage of the price.', 'The agreement states it on total cost.', true),
        err(((m + wages + d) * (100 + p)) / 100, 'Left out the overheads.', 'The agreement allows overheads as part of the cost.'),
        err(cost, 'Stopped at the total cost.', 'Cost plus means the agreed profit is added.'),
        err(((m + wages + d) * (100 + p)) / 100 + (wages * oh) / 100, 'Took the profit on prime cost only.', 'It is agreed on total cost, and overheads are part of that.'),
        err(((m + wages + d) * (100 + oh) * (100 + p)) / 10_000, 'Took the overheads on all direct costs.', 'The rate is agreed on wages.'),
      ],
    };
  },
  check: (q) => {
    const [oh = NaN, p = NaN] = percents(q);
    const [m = NaN, w = NaN, d = NaN] = amounts(q);
    return (m + d + w * (1 + oh / 100)) * (1 + p / 100);
  },
});

// ---------------------------------------------------------------- c5: notional profit and the share taken

/** A contract part-way: price, certificate, cash and notional profit that divide cleanly. */
function midway(rng: Rng) {
  const thirds = rng.pick([1, 2] as const);
  const done = thirds === 1 ? rng.pick([30, 35, 40, 45]) : rng.pick([55, 60, 65, 70, 75]);
  const paid = rng.pick([75, 80, 90]);
  const price = 100_000 * rng.int(15, 60);
  const certified = (price * done) / 100;
  const notional = 3000 * Math.round((certified * (0.09 + 0.1 * rng.next())) / 3000);
  const cash = (certified * paid) / 100;
  return { thirds, done, paid, price, certified, notional, cash, ...profitTaken({ notional, certified, price, cash }) };
}

const notional = figureTemplate({
  id: 'C19.notional-profit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    const uncertified = 1000 * Math.round((c.certified * (0.03 + 0.04 * rng.next())) / 1000);
    const site = 1000 * rng.int(8, 30);
    const cost = c.certified + uncertified - c.notional;
    return {
      text: `These figures are for a contract of ${f} for ${w} on ${YEAR_END}. What is the notional profit?`,
      tables: [money([
        ['Contract price', c.price],
        ['Total cost charged to the contract', cost + site],
        ['Materials at the site, included in that cost', site],
        ['Work certified', c.certified],
        ['Cost of work not yet certified', uncertified],
        ['Cash received', c.cash],
      ])],
      conventions: [NO_OPENING],
      hints: ['What did the work done to date cost?', 'Which two figures show what that work is worth in the books?'],
      working: [
        { title: 'Cost of work to date', text: `${rupees(cost + site)} − ${rupees(site)} = ${rupees(cost)}` },
        { title: 'Notional profit', text: `${rupees(c.certified)} + ${rupees(uncertified)} − ${rupees(cost)} = ${rupees(c.notional)}` },
      ],
      explanation: `Work certified is taken at contract price and uncertified work at cost. Together they exceed the cost to date by ${rupees(c.notional)}. Cash received does not enter into it.`,
      answer: notionalProfit(c.certified, uncertified, cost),
      errors: [
        err(c.notional - uncertified, 'Left out the work not yet certified.', 'Its cost is in the cost to date, so it must be on the other side too.', true),
        err(c.notional - site, 'Left the materials at the site in the cost.', 'They have not been used, so they are no part of the cost of work done.'),
        err(c.notional + uncertified, 'Counted the uncertified work twice.', 'It is added once, at cost.'),
        err(c.notional + site, 'Took the materials at the site off twice.', 'They come off the total cost once.'),
        err(c.cash + uncertified - cost, 'Used the cash received in place of the work certified.', 'Profit is measured on the work certified; the money held back has been earned too.'),
      ],
    };
  },
  check: (q) => val(q, 'Work certified') + val(q, 'Cost of work not yet certified') + val(q, 'Materials at the site, included in that cost') - val(q, 'Total cost charged to the contract'),
});

const RULE_TEXT = [
  'Nothing is taken; all of it is held back',
  'One-third, reduced for cash not received',
  'Two-thirds, reduced for cash not received',
  'The whole amount is taken at once',
] as const;

const whichShare = computedTextTemplate({
  id: 'C19.which-share-of-profit',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const loss = rng.bool(0.25);
    const done = loss ? rng.pick([15, 20, 35, 40, 60]) : rng.pick([10, 12, 15, 20, 30, 35, 40, 45, 50, 55, 60, 65]);
    const price = 100_000 * rng.int(15, 70);
    const certified = (price * done) / 100;
    const result = 1000 * Math.round((certified * (0.06 + 0.1 * rng.next())) / 1000);
    const right = loss ? 3 : thirdsTaken(certified, price);
    const why = [
      'Below one-fourth it is too early to be sure of a profit, so all of it is held back.',
      'From one-fourth to below one-half, one-third is taken, in proportion to cash received.',
      'From one-half on, two-thirds is taken, in proportion to cash received.',
      'Only a loss goes in full to the Costing Profit and Loss Account.',
    ];
    const said = loss ? 'A loss is never held back, however early the contract is.' : (why[right] as string);
    const key = loss ? thirdsTaken(certified, price) : right === 1 ? 2 : 1;
    return {
      text: `The price of a contract of ${f} for ${w} is ${rupees(price)}. By ${YEAR_END} work worth ${rupees(certified)} has been certified and 80% of that has been received. The Contract Account shows a notional ${loss ? 'loss' : 'profit'} of ${rupees(result)}. How much of it goes to the Costing Profit and Loss Account?`,
      conventions: ['The firm follows the usual costing convention for contracts that are not near completion, based on the share of the contract price certified.'],
      hints: ['What fraction of the contract price has been certified?', 'Is it a profit or a loss?'],
      working: [
        { title: 'Stage of the contract', text: `${rupees(certified)} ÷ ${rupees(price)} = ${done}%` },
        { title: 'Rule', text: said },
      ],
      explanation: `${done}% has been certified. ${said}`,
      correct: RULE_TEXT[right] as string,
      errors: [0, 1, 2, 3].filter((i) => i !== right).map((i) =>
        err(RULE_TEXT[i] as string, i === 3 ? 'Took the whole of a profit that is not certain yet.' : loss ? 'Treated a loss like a profit.' : 'Used the rule for a different stage of the contract.', loss ? 'A loss is charged in full as soon as it is known.' : said, i === key ? true : undefined),
      ),
    };
  },
  check: (q) => {
    const [price = NaN, certified = NaN] = amounts(q);
    if (q.prompt.text.includes('notional loss')) return RULE_TEXT[3];
    const share = certified / price;
    return share < 0.25 ? RULE_TEXT[0] : share < 0.5 ? RULE_TEXT[1] : RULE_TEXT[2];
  },
});

const profitShare = figureTemplate({
  id: 'C19.profit-taken-from-notional',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    const other = c.thirds === 1 ? 2 : 1;
    return {
      text: `A contract of ${f} for ${w} has a price of ${rupees(c.price)}. On ${YEAR_END} the work certified was ${rupees(c.certified)}, the cash received was ${rupees(c.cash)} and the notional profit was ${rupees(c.notional)}. How much profit is taken to the Costing Profit and Loss Account?`,
      conventions: [SHARE_RULE],
      hints: ['What part of the contract price has been certified?', 'Then allow for the money that has not come in.'],
      working: [
        { title: 'Stage', text: `${rupees(c.certified)} ÷ ${rupees(c.price)} = ${c.done}%, so ${FRACTION[c.thirds]} is taken` },
        { title: 'Cash share', text: `${rupees(c.cash)} ÷ ${rupees(c.certified)} = ${c.paid}%` },
        { title: 'Profit taken', text: `${rupees(c.notional)} × ${c.thirds}/3 × ${c.paid}% = ${rupees(c.taken)}` },
      ],
      explanation: `With ${c.done}% certified, ${FRACTION[c.thirds]} of the notional profit is taken, cut to ${c.paid}% for cash: ${rupees(c.taken)}. The other ${rupees(c.reserve)} is held back.`,
      answer: c.taken,
      errors: [
        err((c.notional * c.thirds) / 3, 'Did not reduce the share for cash not received.', 'Profit is taken only as far as the contractee has paid.', true),
        err((c.taken * other) / c.thirds, `Took ${FRACTION[other]} in place of ${FRACTION[c.thirds]}.`, `${c.done}% of the price has been certified, which calls for ${FRACTION[c.thirds]}.`),
        err((c.notional * c.paid) / 100, 'Reduced for cash but took no fraction.', 'The convention takes only a part of the notional profit.'),
        err((c.notional * c.thirds * c.cash) / (3 * c.price), 'Compared the cash with the contract price.', 'Cash is compared with the work certified.'),
        err(c.reserve, 'Gave the part held back.', 'The question asks for the part taken.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, certified = NaN, cash = NaN, profit = NaN] = amounts(q);
    return ((certified / price < 0.5 ? 1 : 2) * profit * cash) / certified / 3;
  },
});

const profitFromRecords = figureTemplate({
  id: 'C19.profit-taken-from-records',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    const uncertified = 1000 * Math.round((c.certified * (0.02 + 0.03 * rng.next())) / 1000);
    const cost = c.certified + uncertified - c.notional;
    const take = (n: number, thirds: number = c.thirds) => (n * thirds * c.paid) / 300;
    return {
      text: `A contract of ${f} for ${w} is under way. The contractee pays ${c.paid}% of the value certified. Using the figures of ${YEAR_END} below, how much profit is taken to the Costing Profit and Loss Account?`,
      tables: [money([
        ['Contract price', c.price],
        ['Cost of work done to date', cost],
        ['Cost of work not yet certified', uncertified],
        ['Cash received', c.cash],
      ])],
      conventions: [NO_OPENING, SHARE_RULE],
      hints: ['Find the work certified from the cash.', 'Then the notional profit, and only then the share.'],
      working: [
        { title: 'Work certified', text: `${rupees(c.cash)} ÷ ${c.paid}% = ${rupees(c.certified)}, which is ${c.done}% of the price` },
        { title: 'Notional profit', text: `${rupees(c.certified)} + ${rupees(uncertified)} − ${rupees(cost)} = ${rupees(c.notional)}` },
        { title: 'Profit taken', text: `${rupees(c.notional)} × ${c.thirds}/3 × ${c.paid}% = ${rupees(c.taken)}` },
      ],
      explanation: `${c.done}% is certified, so ${FRACTION[c.thirds]} of ${rupees(c.notional)} is taken in proportion to cash: ${rupees(c.taken)}.`,
      answer: c.taken,
      errors: [
        err((c.notional * c.thirds) / 3, 'Did not reduce the share for cash not received.', 'Profit is taken only as far as the contractee has paid.', true),
        err(take(c.notional - uncertified), 'Left the uncertified work out of the notional profit.', 'Its cost is in the cost to date, so it is added to the work certified.'),
        err(take(c.notional, c.thirds === 1 ? 2 : 1), `Took ${FRACTION[c.thirds === 1 ? 2 : 1]} in place of ${FRACTION[c.thirds]}.`, `${c.done}% of the price has been certified.`),
        err((c.notional * c.paid) / 100, 'Reduced for cash but took no fraction.', 'The convention takes only a part of the notional profit.'),
        err(take(c.notional + uncertified), 'Counted the uncertified work twice.', 'It is added once, at cost.'),
      ],
    };
  },
  check: (q) => {
    const paid = percents(q)[0] ?? NaN;
    const certified = (val(q, 'Cash received') * 100) / paid;
    const profit = certified - (val(q, 'Cost of work done to date') - val(q, 'Cost of work not yet certified'));
    return ((certified * 2 < val(q, 'Contract price') ? 1 : 2) / 3) * profit * (paid / 100);
  },
});

// ---------------------------------------------------------------- c6: contracts near completion

/** A contract near its end whose four versions of profit to date are whole rupees. */
function nearEnd(rng: Rng) {
  const [done, spent] = [rng.pick([80, 85, 90]), rng.pick([75, 80, 85, 90, 95])];
  const price = 100_000 * rng.int(20, 80);
  const total = 10_000 * Math.round((price * (0.1 + 0.1 * rng.next())) / 10_000);
  const costToDate = ((price - total) * spent) / 100;
  const costToCome = price - total - costToDate;
  const certified = (price * done) / 100;
  const paid = rng.pick([75, 80, 90]);
  const cash = (certified * paid) / 100;
  if (done === spent) return null;
  return { done, spent, paid, ...estimatedProfit({ price, costToDate, costToCome, certified, cash }), price, costToDate, costToCome, certified, cash };
}

const estimatedTotal = figureTemplate({
  id: 'C19.estimated-total-profit',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = nearEnd(rng);
    if (c === null) return null;
    const allowance = 1000 * rng.int(10, 30);
    const further = c.costToCome - allowance;
    if (further < 30_000) return null;
    return {
      text: `${f} has nearly finished ${w}. The contract price is ${rupees(c.price)}. The cost to ${YEAR_END} is ${rupees(c.costToDate)}. The firm expects to spend a further ${rupees(further)} and adds an allowance of ${rupees(allowance)} for contingencies. What is the estimated profit on the whole contract?`,
      hints: ['What will the whole contract cost by the time it is finished?'],
      working: [
        { title: 'Estimated total cost', text: `${rupees(c.costToDate)} + ${rupees(further)} + ${rupees(allowance)} = ${rupees(c.totalCost)}` },
        { title: 'Estimated profit', text: `${rupees(c.price)} − ${rupees(c.totalCost)} = ${rupees(c.total)}` },
      ],
      explanation: `The whole contract should cost ${rupees(c.totalCost)}, which leaves ${rupees(c.total)} of the price as profit.`,
      answer: c.total,
      errors: [
        err(c.price - c.costToDate, 'Took only the cost to date.', 'The cost still to come must be allowed for as well.', true),
        err(c.total + allowance, 'Left out the allowance for contingencies.', 'It is part of the cost the firm expects.'),
        err(c.total - allowance, 'Took the allowance off twice.', 'It is part of the cost once.'),
        err(c.total + further, 'Left out the further cost and kept the allowance.', 'Both are still to come.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, ...costs] = amounts(q);
    return costs.reduce((left, x) => left - x, price);
  },
});

const profitByWork = figureTemplate({
  id: 'C19.estimated-profit-by-work',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = nearEnd(rng);
    if (c === null) return null;
    return {
      text: `${f} is close to finishing ${w}. Figures on ${YEAR_END} are below. The firm takes estimated profit in the proportion of work certified to contract price. How much profit is taken to date?`,
      tables: [money([
        ['Contract price', c.price],
        ['Estimated total cost of the contract', c.totalCost],
        ['Cost to date', c.costToDate],
        ['Work certified', c.certified],
      ])],
      conventions: ['The profit is not reduced for cash still to be received.'],
      hints: ['Start with the profit on the whole contract.'],
      working: [
        { title: 'Estimated total profit', text: `${rupees(c.price)} − ${rupees(c.totalCost)} = ${rupees(c.total)}` },
        { title: 'Profit to date', text: `${rupees(c.total)} × ${rupees(c.certified)} ÷ ${rupees(c.price)} = ${rupees(c.byWork)}` },
      ],
      explanation: `${c.done}% of the price has been certified, so ${c.done}% of the estimated profit is taken: ${rupees(c.byWork)}.`,
      answer: c.byWork,
      errors: [
        err(c.byCost, 'Used cost to date ÷ total cost.', 'That is another accepted basis, but this firm goes by work certified.', true),
        err(c.total, 'Took the whole estimated profit.', 'Part of the work is still to be certified.'),
        err((c.total * 2) / 3, 'Took two-thirds, as for a contract half done.', 'That fraction is applied to notional profit, not to estimated profit near completion.'),
        err((c.total * c.certified) / c.totalCost, 'Divided by the total cost.', 'Work certified is a part of the price, so it is compared with the price.'),
        err(c.total - c.byWork, 'Gave the profit still to be earned.', 'The question asks for the profit to date.'),
      ],
    };
  },
  check: (q) => (1 - val(q, 'Estimated total cost of the contract') / val(q, 'Contract price')) * val(q, 'Work certified'),
});

const profitByCostAndCash = figureTemplate({
  id: 'C19.estimated-profit-by-cost-and-cash',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = nearEnd(rng);
    if (c === null) return null;
    return {
      text: `${f} is close to finishing ${w}. Figures on ${YEAR_END} are below. The firm takes estimated profit in the proportion of cost to date to total cost, and then reduces it in the proportion of cash received to work certified. How much profit is taken to date?`,
      tables: [money([
        ['Contract price', c.price],
        ['Cost to date', c.costToDate],
        ['Further cost to finish', c.costToCome],
        ['Work certified', c.certified],
        ['Cash received', c.cash],
      ])],
      hints: ['Work out the total cost and the total profit first.', 'Two proportions are applied, one after the other.'],
      working: [
        { title: 'Total cost', text: `${rupees(c.costToDate)} + ${rupees(c.costToCome)} = ${rupees(c.totalCost)}` },
        { title: 'Estimated profit', text: `${rupees(c.price)} − ${rupees(c.totalCost)} = ${rupees(c.total)}` },
        { title: 'Profit to date', text: `${rupees(c.total)} × ${c.spent}% (cost) × ${c.paid}% (cash) = ${rupees(c.byCostAndCash)}` },
      ],
      explanation: `${c.spent}% of the total cost has been spent and ${c.paid}% of the work certified has been paid for, so ${rupees(c.byCostAndCash)} is taken.`,
      answer: c.byCostAndCash,
      errors: [
        err(c.byCost, 'Did not reduce the profit for cash.', 'This firm also allows for the money held back.', true),
        err(c.byWorkAndCash, 'Used work certified ÷ contract price.', 'This firm goes by cost to date ÷ total cost.'),
        err((c.total * c.costToDate * c.cash) / (c.totalCost * c.price), 'Compared the cash with the contract price.', 'Cash is compared with the work certified.'),
        err((c.total * c.paid) / 100, 'Reduced for cash only.', 'The stage of the work must be allowed for too.'),
        err((c.total * c.costToDate * c.paid) / (100 * c.price), 'Compared the cost to date with the price.', 'Cost is compared with total cost.'),
      ],
    };
  },
  check: (q) => {
    const [spent, further] = [val(q, 'Cost to date'), val(q, 'Further cost to finish')];
    return (((val(q, 'Contract price') - spent - further) * spent) / (spent + further) / val(q, 'Work certified')) * val(q, 'Cash received');
  },
});

// ---------------------------------------------------------------- c7: profit held back and work in progress

const reserveHeld = figureTemplate({
  id: 'C19.profit-held-back',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    return {
      text: `On ${YEAR_END} ${c.done}% of the price of a contract of ${f} for ${w} had been certified. The contractee pays ${c.paid}% of work certified, and has done so. The notional profit is ${rupees(c.notional)}. How much of it is held back in the Work in Progress Account?`,
      conventions: [SHARE_RULE],
      hints: ['Find the profit taken first.', 'What happens to the rest of the notional profit?'],
      working: [
        { title: 'Profit taken', text: `${rupees(c.notional)} × ${c.thirds}/3 × ${c.paid}% = ${rupees(c.taken)}` },
        { title: 'Held back', text: `${rupees(c.notional)} − ${rupees(c.taken)} = ${rupees(c.reserve)}` },
      ],
      explanation: `${rupees(c.taken)} goes to the Costing Profit and Loss Account. The other ${rupees(c.reserve)} is a reserve against contingencies and is taken off work in progress.`,
      answer: c.reserve,
      errors: [
        err((c.notional * (3 - c.thirds)) / 3, `Held back ${FRACTION[3 - c.thirds]} and forgot the cut for cash.`, 'The part cut for cash not received is held back as well.', true),
        err(c.notional, 'Held back the whole notional profit.', `That is done only while less than one-fourth is certified; here it is ${c.done}%.`),
        err(c.taken, 'Gave the profit taken.', 'The question asks for what is held back.'),
        err((c.notional * c.thirds * (100 - c.paid)) / 300, 'Gave only the cut for cash.', `The fraction not taken is held back too.`),
        err((c.notional * (100 - c.paid)) / 100, 'Held back only the share of cash not received.', 'The convention takes no more than a fraction of the notional profit to begin with.'),
        err(c.notional - (c.taken * (3 - c.thirds)) / c.thirds, `Took ${FRACTION[3 - c.thirds]} as the profit to be recognised.`, `With ${c.done}% certified, ${FRACTION[c.thirds]} is the right fraction.`),
      ],
    };
  },
  check: (q) => {
    const [done = NaN, paid = NaN] = percents(q);
    return (amounts(q)[0] ?? NaN) * (1 - ((done < 50 ? 1 : 2) / 3) * (paid / 100));
  },
});

const wipAsset = figureTemplate({
  id: 'C19.work-in-progress-in-balance-sheet',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    const uncertified = 1000 * Math.round((c.certified * (0.02 + 0.04 * rng.next())) / 1000);
    const answer = contractWip(c.certified, uncertified, c.reserve, c.cash);
    return {
      text: `The figures below are for a contract of ${f} for ${w}. At what net amount does the contract appear as work in progress in the balance sheet of ${YEAR_END}?`,
      tables: [money([
        ['Work certified', c.certified],
        ['Cost of work not yet certified', uncertified],
        ['Notional profit', c.notional],
        ['Profit taken to the Costing Profit and Loss Account', c.taken],
        ['Cash received from the contractee', c.cash],
      ])],
      conventions: ['Profit held back and cash received are both shown as deductions from work in progress.'],
      hints: ['How much of the notional profit has not been taken?', 'The contractee has already paid for part of the work.'],
      working: [
        { title: 'Work done', text: `${rupees(c.certified)} + ${rupees(uncertified)} = ${rupees(c.certified + uncertified)}` },
        { title: 'Less profit held back', text: `${rupees(c.notional)} − ${rupees(c.taken)} = ${rupees(c.reserve)}, which leaves ${rupees(c.certified + uncertified - c.reserve)}` },
        { title: 'Less cash received', text: `${rupees(c.certified + uncertified - c.reserve)} − ${rupees(c.cash)} = ${rupees(answer)}` },
      ],
      explanation: `The asset is ${rupees(answer)}: the cost of the work plus the profit taken, less the cash that has come in.`,
      answer,
      errors: [
        err(answer + c.reserve, 'Did not take off the profit held back.', 'Work certified is at contract price, so it holds profit that has not been taken.', true),
        err(answer + 2 * c.reserve, 'Added the profit held back.', 'It is a deduction: it has not been taken as profit.'),
        err(answer + c.reserve - c.taken, 'Took off the profit taken in place of the profit held back.', 'Profit already taken stays in the asset; the rest comes off.'),
        err(answer - uncertified, 'Left out the work not yet certified.', 'It has been done and paid for by the contractor, so it is part of the asset.'),
        err(answer + c.reserve - c.notional, 'Took off the whole notional profit.', 'Part of it has been taken as profit and stays in the asset.'),
      ],
    };
  },
  check: (q) => {
    const cost = val(q, 'Work certified') + val(q, 'Cost of work not yet certified') - val(q, 'Notional profit');
    return cost + val(q, 'Profit taken to the Costing Profit and Loss Account') - val(q, 'Cash received from the contractee');
  },
});

const finalYear = figureTemplate({
  id: 'C19.profit-in-final-year',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const c = midway(rng);
    const uncertified = 1000 * Math.round((c.certified * (0.02 + 0.04 * rng.next())) / 1000);
    const answer = 3000 * Math.round((c.reserve + (c.price - c.certified) * (0.06 + 0.1 * rng.next())) / 3000);
    const opening = c.certified + uncertified - c.reserve;
    const costs = c.price - opening - answer;
    const plant = 1000 * rng.int(18, 60);
    if (costs < 4 * plant) return null;
    return {
      text: `${f} finished ${w} in January 2026, in the second year of the contract. The figures are below. How much profit does the contract bring to the Costing Profit and Loss Account in the year ended ${YEAR_END}?`,
      tables: [money([
        ['Contract price', c.price],
        ['Brought forward: work certified', c.certified],
        ['Brought forward: cost of work not certified', uncertified],
        ['Profit held back last year', c.reserve],
        ['Profit taken last year', c.taken],
        ['Materials, wages and other costs of this year', costs - plant],
        ['Depreciation of plant this year', plant],
      ])],
      conventions: ['The whole work has been certified, and the contractee owes the full contract price.'],
      hints: ['At what net amount was the contract brought forward?', 'Is there any reason to hold profit back now?'],
      working: [
        { title: 'Work in progress brought forward', text: `${rupees(c.certified)} + ${rupees(uncertified)} − ${rupees(c.reserve)} = ${rupees(opening)}` },
        { title: 'Costs of this year', text: `${rupees(costs - plant)} + ${rupees(plant)} = ${rupees(costs)}` },
        { title: 'Profit of this year', text: `${rupees(c.price)} − ${rupees(opening)} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: `The profit held back last year comes in now that the work is finished: ${rupees(answer)} in all, on top of the ${rupees(c.taken)} taken last year.`,
      answer,
      errors: [
        err(answer - c.reserve, 'Left out the profit held back last year.', 'It lowers the work in progress brought forward, so it is part of this year’s profit.', true),
        err(answer - 2 * c.reserve, 'Debited the profit held back.', 'It was a deduction from work in progress, so it comes in on the credit side.'),
        err((answer * 2) / 3, 'Took two-thirds of the profit.', 'The fractions are for contracts under way. This one is finished.'),
        err(answer + uncertified, 'Left out the uncertified work brought forward.', 'Its cost was spent last year and has not been charged against any price yet.'),
        err(answer + c.taken, 'Gave the profit of the whole contract.', `${rupees(c.taken)} of it was taken last year.`),
        err(answer + plant, 'Left out the depreciation of plant.', 'The use of the plant is a cost of finishing the work.'),
      ],
    };
  },
  check: (q) => {
    const lastYear = val(q, 'Brought forward: work certified') + val(q, 'Brought forward: cost of work not certified') - val(q, 'Profit held back last year');
    return val(q, 'Contract price') - (lastYear + val(q, 'Materials, wages and other costs of this year') + val(q, 'Depreciation of plant this year'));
  },
});

// ---------------------------------------------------------------- c8: what the accounting standard requires

const ONLY_STANDARD = 'Follow the accounting standard on construction contracts, not the costing convention.';

const standardProfit = figureTemplate({
  id: 'C19.standard-profit-by-stage',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const spent = rng.pick([30, 40, 45, 55, 60, 70]);
    const price = 100_000 * rng.int(20, 80);
    const total = 30_000 * Math.round((price * (0.1 + 0.1 * rng.next())) / 30_000);
    const costToDate = ((price - total) * spent) / 100;
    const paid = rng.pick([75, 80, 90]);
    const certified = 10_000 * Math.round((price * (spent - 4)) / 1_000_000);
    const cash = (certified * paid) / 100;
    const answer = (total * spent) / 100;
    const thirds = spent < 50 ? 1 : 2;
    return {
      text: `${f} is building ${w} at a fixed price. Its profit can be estimated reliably, and the stage of completion is measured by cost to date ÷ estimated total cost. How much profit should the published accounts show on the contract by ${YEAR_END}?`,
      tables: [money([
        ['Contract price', price],
        ['Cost to date', costToDate],
        ['Estimated further cost', price - total - costToDate],
        ['Work certified', certified],
        ['Cash received', cash],
      ])],
      conventions: [ONLY_STANDARD, 'The contract began during the year.'],
      hints: ['What share of the total cost has been spent?', 'Does the standard cut the profit for cash not received?'],
      working: [
        { title: 'Expected profit', text: `${rupees(price)} − ${rupees(price - total)} = ${rupees(total)}` },
        { title: 'Stage', text: `${rupees(costToDate)} ÷ ${rupees(price - total)} = ${spent}%` },
        { title: 'Profit to date', text: `${rupees(total)} × ${spent}% = ${rupees(answer)}` },
      ],
      explanation: `The standard takes profit in step with the work: ${spent}% of ${rupees(total)} is ${rupees(answer)}. It has no one-third or two-thirds rule and makes no cut for cash.`,
      answer,
      errors: [
        err((answer * paid) / 100, 'Cut the profit for cash not received.', 'Payments by the customer do not show how much work has been done.', true),
        err((total * thirds) / 3, `Took ${FRACTION[thirds]} of the profit.`, 'Those fractions belong to the costing convention.'),
        err((total * cash) / price, 'Went by cash ÷ contract price.', 'The stage is measured by cost here, and cash is no measure of work.'),
        err(total, 'Took the profit of the whole contract.', 'Only the part earned by the work done so far is taken.'),
        err((total * costToDate) / price, 'Compared the cost to date with the contract price.', 'Cost is compared with total cost.'),
      ],
    };
  },
  check: (q) => {
    const [spent, further] = [val(q, 'Cost to date'), val(q, 'Estimated further cost')];
    return ((val(q, 'Contract price') - spent - further) * spent) / (spent + further);
  },
});

const expectedLoss = figureTemplate({
  id: 'C19.standard-expected-loss',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, w] = [pickBuilder(rng), pickWork(rng)];
    const price = 100_000 * rng.int(20, 80);
    const loss = 3000 * rng.int(20, 70);
    const spent = rng.pick([25, 30, 40, 60]);
    const totalCost = price + loss;
    const costToDate = (totalCost * spent) / 100;
    const certified = (price * (spent + 5)) / 100;
    return {
      text: `The costs of ${f} on a fixed-price contract for ${w} have run ahead of plan. The figures of ${YEAR_END} are below. How much loss must the accounts for this first year show on the contract in all?`,
      tables: [money([
        ['Contract price', price],
        ['Cost to date', costToDate],
        ['Estimated further cost', totalCost - costToDate],
        ['Work certified', certified],
      ])],
      conventions: [ONLY_STANDARD, 'The estimates are reliable, and nothing more can be claimed from the customer.'],
      hints: ['Compare the whole cost with the whole price.', 'May part of a loss that is already expected wait until next year?'],
      working: [
        { title: 'Total cost expected', text: `${rupees(costToDate)} + ${rupees(totalCost - costToDate)} = ${rupees(totalCost)}` },
        { title: 'Expected loss', text: `${rupees(totalCost)} − ${rupees(price)} = ${rupees(loss)}` },
        { title: 'Shown now', text: 'All of it, whatever the stage of the work' },
      ],
      explanation: `Once total cost is expected to exceed the price, the whole expected loss of ${rupees(loss)} is shown at once.`,
      answer: loss,
      errors: [
        err((loss * costToDate) / totalCost, 'Took only the share of the loss for work done.', 'A profit is taken in stages; an expected loss is taken in full at once.', true),
        err((loss * 2) / 3, 'Took two-thirds of the loss.', 'That fraction belongs to profit under the costing convention.'),
        err((loss * certified) / price, 'Took the loss in proportion to work certified.', 'The stage of the work does not matter for an expected loss.'),
        err(loss + (loss * costToDate) / totalCost, 'Added the loss on the work done so far to the whole expected loss.', 'The whole expected loss already includes it.'),
        err(loss / 3, 'Took one-third of the loss.', 'That fraction belongs to profit under the costing convention.'),
      ],
    };
  },
  check: (q) => val(q, 'Cost to date') + val(q, 'Estimated further cost') - val(q, 'Contract price'),
});

export const figureTemplates: Template[] = [
  costToDate, machineCharge, plantCredit, plantNet, certifiedFromCash, retention, uncertifiedCost, escalated, costPlus,
  notional, whichShare, profitShare, profitFromRecords, estimatedTotal, profitByWork, profitByCostAndCash, reserveHeld, wipAsset, finalYear, standardProfit, expectedLoss,
].map((t) => twoMarks(t));
