/**
 * C04 figure templates: prime cost, raw material consumed, works cost, overhead rates, cost of
 * production, conversion cost and cost of sales, forwards and backwards, and lists that hold items
 * to be left out. The answers come from the cost sheet engine; `verify` works from the printed page.
 */
import { table } from '@/content/rich';
import { costSheet, materialConsumed, overheadRate } from '@/engine/costing/costSheet';
import type { Template } from '../api';
import {
  PERCENT,
  RUPEES,
  amounts,
  count,
  err,
  figureTemplate,
  grab,
  money,
  percents,
  pickFirm,
  pickMonth,
  rupees,
  val,
} from './costing.shared';
import { ADMIN, ADMIN_NOTE, EXCLUDED, FACTORY, NO_STOCKS, SELLING, group, low, rowsOf, some, total2 } from './sheet.shared';

const join = (rows: readonly (readonly [string, number])[]) => rows.map((r) => rupees(r[1])).join(' + ');

// ---------------------------------------------------------------- c1: prime cost

export const primeCostTemplate = figureTemplate({
  id: 'C04.prime-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [mat, wages, exp, fo] = [rng.step(60000, 200000, 1000), rng.step(40000, 120000, 1000), rng.step(4000, 24000, 1000), rng.step(26000, 70000, 1000)];
    const answer = costSheet({ material: mat, directWages: wages, directExpenses: exp }).primeCost;
    return {
      text: `From these costs of ${f} for ${m}, what is the prime cost?`,
      tables: [money([['Direct material used', mat], ['Direct wages', wages], ['Direct expenses', exp], ['Factory overheads', fo]])],
      hints: ['Prime cost holds only direct costs.'],
      working: [{ title: 'Prime cost', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(exp)} = ${rupees(answer)}` }],
      explanation: `The three direct costs make up the prime cost: ${rupees(answer)}. Factory overheads come at the next stage.`,
      answer,
      errors: [
        err(mat + wages, 'Left out the direct expenses.', 'Direct expenses are the third part of prime cost.', true),
        err(answer + fo, 'Added the factory overheads.', 'That gives works cost, the next total.'),
        err(mat + wages + fo, 'Took factory overheads in place of direct expenses.', 'Factory overheads are indirect.'),
        err(wages + exp, 'Left out the material.', 'Direct material is a direct cost.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct material used') + val(q, 'Direct wages') + val(q, 'Direct expenses'),
});

// ---------------------------------------------------------------- c2: raw material consumed

export const materialEasyTemplate = figureTemplate({
  id: 'C04.material-consumed',
  conceptId: 'c2',
  difficulty: 'easy',
  version: 2,
  format: RUPEES,
  build(rng) {
    const m = pickMonth(rng);
    const [o, p, c] = [rng.step(10000, 50000, 1000), rng.step(90000, 260000, 1000), rng.step(10000, 50000, 1000)];
    if (Math.abs(o - c) < 3000) return null;
    const answer = materialConsumed({ opening: o, purchases: p, closing: c });
    return {
      text: `A factory gives these figures of raw material for ${m}. What is the cost of the raw material consumed?`,
      tables: [money([['Opening stock', o], ['Purchases', p], ['Closing stock', c]], ['Raw material', 'Amount'])],
      hints: ['Start with what was there, add what came in, take away what is left.'],
      working: [
        { title: 'Available', text: `${rupees(o)} + ${rupees(p)} = ${rupees(o + p)}` },
        { title: 'Consumed', text: `${rupees(o + p)} - ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `Material worth ${rupees(o + p)} was available and ${rupees(c)} is left, so ${rupees(answer)} was used.`,
      answer,
      errors: [
        err(p + c - o, 'Exchanged the opening and closing stocks.', 'Opening stock is added and closing stock is deducted.', true),
        err(p, 'Took the purchases alone.', 'Stocks at the start and at the end also matter.'),
        err(o + p, 'Did not deduct the closing stock.', 'What is still in the store has not been used.'),
        err(o + p + c, 'Added both stocks.', 'The closing stock has not been used.'),
      ],
    };
  },
  check: (q) => val(q, 'Opening stock') + val(q, 'Purchases') - val(q, 'Closing stock'),
});

export const materialMediumTemplate = figureTemplate({
  id: 'C04.material-with-freight-and-returns',
  conceptId: 'c2',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const m = pickMonth(rng);
    const [o, p, c] = [rng.step(15000, 60000, 1000), rng.step(120000, 300000, 1000), rng.step(15000, 60000, 1000)];
    const [ci, r, co] = [rng.step(3000, 12000, 500), rng.step(4000, 14000, 500), rng.step(5000, 16000, 500)];
    if (new Set([ci, r, co]).size < 3) return null;
    const answer = materialConsumed({ opening: o, purchases: p, closing: c, carriageInward: ci, returns: r });
    return {
      text: `What is the cost of the raw material consumed in ${m}?`,
      tables: [money([['Opening stock of raw material', o], ['Purchases of raw material', p], ['Raw material returned to suppliers', r], ['Freight on raw material bought', ci], ['Freight on goods sent to customers', co], ['Closing stock of raw material', c]])],
      hints: ['One freight belongs to the material and the other does not.', 'Goods sent back were never used.'],
      working: [
        { title: 'Net cost of purchases', text: `${rupees(p)} - ${rupees(r)} + ${rupees(ci)} = ${rupees(p - r + ci)}` },
        { title: 'Consumed', text: `${rupees(o)} + ${rupees(p - r + ci)} - ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `Returns lower the purchases and freight inward raises their cost. Freight to customers is a distribution cost. The material consumed cost ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - ci, 'Left out the freight on the material bought.', 'It is paid to bring the material in, so it is part of its cost.', true),
        err(answer + r, 'Did not deduct the returns to suppliers.', 'That material was sent back and not used.'),
        err(answer + co, 'Added the freight on goods sent to customers.', 'That is a distribution cost.'),
        err(answer - ci + co, 'Used the wrong freight.', 'Freight on material bought is part of material cost; freight to customers is not.'),
      ],
    };
  },
  check: (q) =>
    val(q, 'Opening stock of raw material') + val(q, 'Purchases of raw material') - val(q, 'Raw material returned to suppliers') +
    val(q, 'Freight on raw material bought') - val(q, 'Closing stock of raw material'),
});

export const missingPurchasesTemplate = figureTemplate({
  id: 'C04.purchases-from-prime-cost',
  conceptId: 'c2',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [o, p, c] = [rng.step(15000, 60000, 1000), rng.step(110000, 280000, 1000), rng.step(15000, 60000, 1000)];
    const w = rng.step(50000, 130000, 1000);
    if (Math.abs(o - c) < 3000) return null;
    const prime = costSheet({ material: { opening: o, purchases: p, closing: c }, directWages: w }).primeCost;
    return {
      text: 'The figure of purchases of raw material has been lost. There were no direct expenses. From the other figures, how much raw material was bought?',
      tables: [money([['Prime cost', prime], ['Direct wages', w], ['Opening stock of raw material', o], ['Closing stock of raw material', c]])],
      hints: ['Find the material consumed first.', 'Then work back: material consumed = opening stock + purchases - closing stock.'],
      working: [
        { title: 'Material consumed', text: `${rupees(prime)} - ${rupees(w)} = ${rupees(prime - w)}` },
        { title: 'Purchases', text: `${rupees(prime - w)} + ${rupees(c)} - ${rupees(o)} = ${rupees(p)}` },
      ],
      explanation: `The material used came to ${rupees(prime - w)}. Enough was bought to cover that and the closing stock, less what was already there: ${rupees(p)}.`,
      answer: p,
      errors: [
        err(prime - w + o - c, 'Added the opening stock and deducted the closing stock.', 'Working backwards, the signs are reversed.', true),
        err(prime - w, 'Took the material consumed as the purchases.', 'The two differ whenever the stocks change.'),
        err(prime + c - o, 'Did not take the direct wages out of prime cost.', 'Prime cost holds wages as well as material.'),
        err(prime - w + c, 'Left out the opening stock.', 'Material already in the store did not have to be bought.'),
      ],
    };
  },
  check: (q) => val(q, 'Prime cost') - val(q, 'Direct wages') + val(q, 'Closing stock of raw material') - val(q, 'Opening stock of raw material'),
});

// ---------------------------------------------------------------- c3: works cost

export const worksCostTemplate = figureTemplate({
  id: 'C04.works-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [prime, fo, adm, sd] = [rng.step(150000, 350000, 5000), rng.step(30000, 80000, 1000), rng.step(12000, 40000, 1000), rng.step(10000, 36000, 1000)];
    const answer = prime + fo;
    return {
      text: `From these figures of ${f} for ${m}, what is the works cost?`,
      tables: [money([['Prime cost', prime], ['Factory overheads', fo], [ADMIN, adm], ['Selling and distribution overheads', sd]])],
      conventions: [NO_STOCKS],
      hints: ['Works cost stops at the factory gate.'],
      working: [{ title: 'Works cost', text: `${rupees(prime)} + ${rupees(fo)} = ${rupees(answer)}` }],
      explanation: `Works cost is prime cost and factory overheads: ${rupees(answer)}. Office and selling costs come later.`,
      answer,
      errors: [
        err(answer + adm, 'Added the administration overheads.', 'That gives cost of production, the next total.', true),
        err(answer + adm + sd, 'Added every overhead.', 'That gives cost of sales.'),
        err(prime + adm, 'Added administration overheads in place of factory overheads.', 'Factory overheads come first.'),
        err(prime, 'Stopped at prime cost.', 'Factory overheads must be added.'),
      ],
    };
  },
  check: (q) => val(q, 'Prime cost') + val(q, 'Factory overheads'),
});

export const worksFromListTemplate = figureTemplate({
  id: 'C04.works-cost-from-a-list',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [mat, wages] = [rng.step(80000, 200000, 1000), rng.step(50000, 120000, 1000)];
    const fo = rowsOf(some(rng, FACTORY, 3), () => rng.step(6000, 30000, 500));
    const office = rng.step(8000, 26000, 500);
    const sell = rowsOf(some(rng, SELLING, 1), () => rng.step(7000, 28000, 500));
    const answer = costSheet({ material: mat, directWages: wages, factoryOverheads: total2(fo) }).worksCost;
    const lost = rng.pick(fo);
    const sold = sell[0] as [string, number];
    return {
      text: 'From this list of costs for the month, find the works cost.',
      tables: [money([['Direct material used', mat], ['Direct wages', wages], ...rng.shuffle([...fo, ['Salaries of the general office', office] as [string, number], ...sell])])],
      conventions: [NO_STOCKS],
      hints: ['Pick out the three costs that belong to the factory but not to any one product.'],
      working: [
        { title: 'Prime cost', text: `${rupees(mat)} + ${rupees(wages)} = ${rupees(mat + wages)}` },
        { title: 'Factory overheads', text: `${join(fo)} = ${rupees(total2(fo))}` },
        { title: 'Works cost', text: `${rupees(mat + wages)} + ${rupees(total2(fo))} = ${rupees(answer)}` },
      ],
      explanation: `The factory’s own indirect costs come to ${rupees(total2(fo))}. Office salaries and ${low(sold[0])} belong to later stages. The works cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + office, 'Included the office salaries.', 'They are an administration overhead, added after works cost.', true),
        err(answer - lost[1], `Left out ${low(lost[0])}.`, 'This is a cost of the factory.'),
        err(answer + sold[1], `Included ${low(sold[0])}.`, 'This is a selling and distribution overhead.'),
        err(mat + wages, 'Stopped at prime cost.', 'The three factory overheads must be added.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct material used') + val(q, 'Direct wages') + group(q, FACTORY),
});

// ---------------------------------------------------------------- c4: overhead rates

export const percentOnWagesTemplate = figureTemplate({
  id: 'C04.overhead-as-percent-of-wages',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [mat, wages, pct] = [rng.step(20000, 90000, 1000), rng.step(16000, 60000, 1000), rng.pick([40, 50, 60, 75, 80])];
    if (mat === wages) return null;
    const fo = (wages * pct) / 100;
    const answer = costSheet({ material: mat, directWages: wages, factoryOverheads: fo }).worksCost;
    return {
      text: `A job uses direct material of ${rupees(mat)} and direct wages of ${rupees(wages)}. Factory overheads are charged at ${pct}% of direct wages. What is the works cost of the job?`,
      hints: ['Find the overhead first. What is it a percentage of?'],
      working: [
        { title: 'Factory overheads', text: `${pct}% of ${rupees(wages)} = ${rupees(fo)}` },
        { title: 'Works cost', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(fo)} = ${rupees(answer)}` },
      ],
      explanation: `The overhead follows the wages: ${rupees(fo)}. The works cost of the job is ${rupees(answer)}.`,
      answer,
      errors: [
        err(mat + wages + (mat * pct) / 100, 'Took the percentage on material.', 'The base given is direct wages.', true),
        err(((mat + wages) * (100 + pct)) / 100, 'Took the percentage on prime cost.', 'The base given is direct wages.'),
        err(mat + wages, 'Did not add the overhead.', 'Works cost includes factory overheads.'),
        err(wages + fo, 'Left out the material.', 'Works cost includes direct material.'),
      ],
    };
  },
  check(q) {
    const [mat = NaN, wages = NaN] = amounts(q);
    return mat + wages + (wages * (percents(q)[0] ?? NaN)) / 100;
  },
});

export const machineHourTemplate = figureTemplate({
  id: 'C04.overhead-by-machine-hours',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const total = rng.step(1000, 4000, 200);
    const rate = rng.int(30, 90);
    const [mat, wages] = [rng.step(12000, 50000, 500), rng.step(8000, 30000, 500)];
    const mh = rng.step(40, 200, 10);
    const lh = mh + rng.step(30, 160, 10);
    const answer = costSheet({ material: mat, directWages: wages, factoryOverheads: mh * rate }).worksCost;
    return {
      text: `Factory overheads of ${rupees(total * rate)} are expected for ${count(total)} machine hours in the month, and are charged by a machine hour rate. What is the works cost of the job shown below?`,
      tables: [table(['The job', 'Figure'], [['Direct material', rupees(mat)], ['Direct wages', rupees(wages)], ['Machine hours', count(mh)], ['Labour hours', count(lh)]])],
      hints: ['Find the rate for one machine hour first.'],
      working: [
        { title: 'Rate', text: `${rupees(total * rate)} ÷ ${count(total)} = ${rupees(rate)} a machine hour` },
        { title: 'Overhead of the job', text: `${count(mh)} × ${rupees(rate)} = ${rupees(mh * rate)}` },
        { title: 'Works cost', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(mh * rate)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(rate)} for each machine hour the job bears ${rupees(mh * rate)} of overhead. Its works cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err(mat + wages + lh * rate, 'Charged the rate on labour hours.', 'The rate was worked out for machine hours.', true),
        err(mat + wages, 'Stopped at prime cost.', 'The job must bear its share of factory overheads.'),
        err(mat + wages + (mh + lh) * rate, 'Charged the rate on all the hours.', 'Only machine hours are the base.'),
        err(mat + mh * rate, 'Left out the direct wages.', 'They are part of prime cost.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct material') + val(q, 'Direct wages') + (val(q, 'Machine hours') * (amounts(q)[0] ?? NaN)) / grab(q, /for ([\d,]+) machine hours/),
});

export const findRateTemplate = figureTemplate({
  id: 'C04.find-the-overhead-rate',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const wages = rng.step(50000, 160000, 2000);
    const mat = rng.step(60000, 220000, 2000);
    const pct = rng.pick([30, 35, 40, 45, 55, 60, 65, 70, 75, 80]);
    const fo = (wages * pct) / 100;
    if (!Number.isInteger(fo) || mat === wages) return null;
    return {
      text: `${f} charges factory overheads as a percentage of direct wages. The figures of last year are shown below. What is the rate?`,
      tables: [money([['Direct material used', mat], ['Direct wages', wages], ['Factory overheads', fo]])],
      hints: ['Overhead over its base, times 100.'],
      working: [{ title: 'Rate', text: `${rupees(fo)} ÷ ${rupees(wages)} × 100 = ${pct}%` }],
      explanation: `The base is direct wages, so the rate is ${rupees(fo)} as a percentage of ${rupees(wages)}: ${pct}%.`,
      answer: overheadRate(fo, wages),
      errors: [
        err(overheadRate(fo, mat), 'Took the percentage on material.', 'The base given is direct wages.', true),
        err(overheadRate(fo, mat + wages), 'Took the percentage on prime cost.', 'The base given is direct wages alone.'),
        err(overheadRate(wages, fo), 'Divided the wages by the overhead.', 'The overhead goes on top and the base below.'),
        err(overheadRate(fo, wages + fo), 'Added the overhead to the wages in the base.', 'The base is direct wages alone.'),
      ],
    };
  },
  check: (q) => (val(q, 'Factory overheads') * 100) / val(q, 'Direct wages'),
});

export const applyRateTemplate = figureTemplate({
  id: 'C04.job-cost-from-last-years-rates',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [w0, m0] = [rng.step(100000, 240000, 10000), rng.step(120000, 300000, 10000)];
    const [fp, ap] = [rng.pick([40, 50, 60, 80]), rng.pick([5, 10, 15, 20])];
    const f0 = (w0 * fp) / 100;
    const works0 = m0 + w0 + f0;
    const a0 = (works0 * ap) / 100;
    const [m1, w1] = [rng.step(10000, 40000, 1000), rng.step(5000, 25000, 1000)];
    const f1 = (w1 * fp) / 100;
    const works1 = m1 + w1 + f1;
    const answer = costSheet({ material: m1, directWages: w1, factoryOverheads: f1, administration: (works1 * ap) / 100 }).costOfProduction;
    if (!Number.isInteger(a0) || !Number.isInteger(answer) || !Number.isInteger(f1)) return null;
    return {
      text: `Last year’s figures of a factory are shown below. A new job needs direct material of ${rupees(m1)} and direct wages of ${rupees(w1)}. What is its cost of production, using the overhead rates of last year?`,
      tables: [money([['Direct material used', m0], ['Direct wages', w0], ['Factory overheads', f0], [ADMIN, a0]], ['Last year', 'Amount'])],
      conventions: ['Factory overheads are a percentage of direct wages, and administration overheads (all related to production) a percentage of works cost.', NO_STOCKS],
      hints: ['You need two rates. Find last year’s works cost for the second.', 'Then build the cost of the job step by step.'],
      working: [
        { title: 'Factory rate', text: `${rupees(f0)} ÷ ${rupees(w0)} = ${fp}% of direct wages` },
        { title: 'Administration rate', text: `${rupees(a0)} ÷ ${rupees(works0)} = ${ap}% of works cost` },
        { title: 'Works cost of the job', text: `${rupees(m1)} + ${rupees(w1)} + ${rupees(f1)} = ${rupees(works1)}` },
        { title: 'Cost of production', text: `${rupees(works1)} + ${ap}% of it, ${rupees((works1 * ap) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `At ${fp}% of wages and ${ap}% of works cost the job costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(works1, 'Stopped at works cost.', 'Administration overheads related to production must be added.', true),
        err(m1 + w1 + f1 + (w1 * a0) / w0, 'Took the administration rate on direct wages.', 'Its base is works cost.'),
        err(((m1 + w1) * (m0 + w0 + f0 + a0)) / (m0 + w0), 'Raised prime cost by one rate for both overheads.', 'Each overhead has its own base.'),
        err(m1 + w1 + f1 + ((m1 + w1) * ap) / 100, 'Took the administration rate on prime cost.', 'Works cost includes factory overheads too.'),
      ],
    };
  },
  check(q) {
    const [m = NaN, w = NaN] = amounts(q);
    const [m0, w0, f0, a0] = ['Direct material used', 'Direct wages', 'Factory overheads', ADMIN].map((l) => val(q, l)) as [number, number, number, number];
    const works = m + w + (w * f0) / w0;
    return works + (works * a0) / (m0 + w0 + f0);
  },
});

export const wagesFromWorksTemplate = figureTemplate({
  id: 'C04.wages-from-works-cost',
  conceptId: 'c4',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [mat, wages, pct] = [rng.step(40000, 150000, 1000), rng.step(20000, 90000, 1000), rng.pick([25, 40, 50, 60, 75, 80])];
    const fo = (wages * pct) / 100;
    const works = costSheet({ material: mat, directWages: wages, factoryOverheads: fo }).worksCost;
    const rest = works - mat;
    return {
      text: `The works cost of a batch is ${rupees(works)}. Direct material is ${rupees(mat)}, there are no direct expenses, and factory overheads are ${pct}% of direct wages. How much are the direct wages?`,
      hints: ['Take the material away. What two things are left?', `Wages are 100 parts and overheads ${pct} parts.`],
      working: [
        { title: 'Wages and overheads together', text: `${rupees(works)} - ${rupees(mat)} = ${rupees(rest)}` },
        { title: 'Wages', text: `${rupees(rest)} × 100 ÷ ${100 + pct} = ${rupees(wages)}` },
      ],
      explanation: `The ${rupees(rest)} is ${100 + pct}% of the wages, because it holds the wages and ${pct}% on top. The wages are ${rupees(wages)}.`,
      answer: wages,
      errors: [
        err((rest * (100 - pct)) / 100, `Deducted ${pct}% from the total of wages and overheads.`, 'The percentage is on wages, not on that total.', true),
        err(rest, 'Took the whole of the remainder as wages.', 'It also holds the factory overheads.'),
        err(fo, 'Gave the factory overheads.', 'The question asks for the wages.'),
        err((works * 100) / (100 + pct), 'Did not take the material away first.', 'Works cost holds material as well.'),
      ],
    };
  },
  check(q) {
    const [works = NaN, mat = NaN] = amounts(q);
    return ((works - mat) * 100) / (100 + (percents(q)[0] ?? NaN));
  },
});

// ---------------------------------------------------------------- c5: cost of production, conversion cost

export const productionCostTemplate = figureTemplate({
  id: 'C04.cost-of-production-by-rates',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [mat, wages] = [rng.step(40000, 120000, 1000), rng.step(20000, 80000, 1000)];
    const [fp, ap] = [rng.pick([40, 50, 60, 80]), rng.pick([5, 10, 15, 20])];
    const fo = (wages * fp) / 100;
    const works = mat + wages + fo;
    const answer = costSheet({ material: mat, directWages: wages, factoryOverheads: fo, administration: (works * ap) / 100 }).costOfProduction;
    if (!Number.isInteger(answer)) return null;
    return {
      text: `Direct material costs ${rupees(mat)} and direct wages ${rupees(wages)}. Factory overheads are ${fp}% of direct wages. Administration overheads are ${ap}% of works cost. What is the cost of production?`,
      conventions: [ADMIN_NOTE, NO_STOCKS],
      hints: ['The two percentages have different bases.'],
      working: [
        { title: 'Works cost', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(fo)} = ${rupees(works)}` },
        { title: 'Administration overheads', text: `${ap}% of ${rupees(works)} = ${rupees((works * ap) / 100)}` },
        { title: 'Cost of production', text: `${rupees(works)} + ${rupees((works * ap) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `Factory overheads follow the wages and administration overheads follow the works cost. The cost of production is ${rupees(answer)}.`,
      answer,
      errors: [
        err(works + (wages * ap) / 100, 'Took administration overheads on direct wages.', 'Their base is works cost.', true),
        err(works, 'Stopped at works cost.', 'Administration overheads related to production are added next.'),
        err(works + ((mat + wages) * ap) / 100, 'Took administration overheads on prime cost.', 'Their base is works cost, which includes factory overheads.'),
        err(mat + wages + (wages * ap) / 100 + ((mat + wages) * fp) / 100, 'Took factory overheads on prime cost and administration overheads on wages.', 'Factory overheads follow wages; administration overheads follow works cost.'),
      ],
    };
  },
  check(q) {
    const [mat = NaN, wages = NaN] = amounts(q);
    const [fp = NaN, ap = NaN] = percents(q);
    const works = mat + wages + (wages * fp) / 100;
    return works + (works * ap) / 100;
  },
});

export const conversionCostTemplate = figureTemplate({
  id: 'C04.conversion-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [mat, wages, exp, fo, adm] = [rng.step(80000, 220000, 1000), rng.step(40000, 110000, 1000), rng.step(5000, 20000, 1000), rng.step(24000, 70000, 1000), rng.step(10000, 32000, 1000)];
    const answer = wages + exp + fo;
    return {
      text: 'What is the conversion cost for the month?',
      tables: [money([['Direct material used', mat], ['Direct wages', wages], ['Direct expenses', exp], ['Factory overheads', fo], [ADMIN, adm]])],
      conventions: ['Conversion cost is the factory’s cost of turning material into finished goods: direct wages, direct expenses and factory overheads.'],
      hints: ['It is works cost without one item.'],
      working: [{ title: 'Conversion cost', text: `${rupees(wages)} + ${rupees(exp)} + ${rupees(fo)} = ${rupees(answer)}` }],
      explanation: `Leaving the material out of the works cost gives the cost of converting it: ${rupees(answer)}.`,
      answer,
      errors: [
        err(mat + wages + exp, 'Found the prime cost.', 'Conversion cost leaves the material out and takes the factory overheads in.', true),
        err(mat + wages + exp + fo, 'Found the works cost.', 'The material itself is not a cost of converting it.'),
        err(answer + adm, 'Added the administration overheads.', 'Conversion takes place in the factory.'),
        err(wages + fo, 'Left out the direct expenses.', 'They are part of the cost of converting the material.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct wages') + val(q, 'Direct expenses') + val(q, 'Factory overheads'),
});

export const primeFromProductionTemplate = figureTemplate({
  id: 'C04.prime-cost-worked-backwards',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 20, 25]);
    const works = rng.step(100000, 400000, 10000);
    const fo = rng.step(Math.ceil(works / 6000) * 1000, Math.floor(works / 3000) * 1000, 1000);
    const prod = (works * (100 + pct)) / 100;
    return {
      text: `The cost of production of a month is ${rupees(prod)}. Administration overheads are ${pct}% of works cost, and factory overheads are ${rupees(fo)}. What is the prime cost?`,
      conventions: [ADMIN_NOTE, NO_STOCKS],
      hints: ['Work backwards one total at a time.', `The cost of production is ${100 + pct}% of works cost.`],
      working: [
        { title: 'Works cost', text: `${rupees(prod)} × 100 ÷ ${100 + pct} = ${rupees(works)}` },
        { title: 'Prime cost', text: `${rupees(works)} - ${rupees(fo)} = ${rupees(works - fo)}` },
      ],
      explanation: `Works cost is ${rupees(works)}, not ${pct}% less than the cost of production, because the percentage is on works cost. The prime cost is ${rupees(works - fo)}.`,
      answer: works - fo,
      errors: [
        err((prod * (100 - pct)) / 100 - fo, `Deducted ${pct}% of the cost of production.`, 'The percentage is on works cost, so divide instead.', true),
        err(prod - fo, 'Did not take out the administration overheads.', 'The cost of production includes them.'),
        err(works, 'Stopped at works cost.', 'Factory overheads must also be taken out.'),
        err(works + fo, 'Added the factory overheads.', 'Going back to prime cost, they are deducted.'),
      ],
    };
  },
  check(q) {
    const [prod = NaN, fo = NaN] = amounts(q);
    return (prod * 100) / (100 + (percents(q)[0] ?? NaN)) - fo;
  },
});

// ---------------------------------------------------------------- c6: cost of sales

export const costOfSalesTemplate = figureTemplate({
  id: 'C04.cost-of-sales',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [mat, wages, fo, adm] = [rng.step(80000, 200000, 1000), rng.step(40000, 110000, 1000), rng.step(24000, 70000, 1000), rng.step(10000, 32000, 1000)];
    const sell = rowsOf(some(rng, SELLING, 2), () => rng.step(6000, 26000, 500));
    const out = rowsOf(some(rng, EXCLUDED, 1), () => rng.step(8000, 24000, 500));
    const x = out[0] as [string, number];
    const answer = costSheet({ material: mat, directWages: wages, factoryOverheads: fo, administration: adm, sellingDistribution: total2(sell) }).costOfSales;
    return {
      text: 'From these figures for the year, find the cost of sales.',
      tables: [money([['Direct material used', mat], ['Direct wages', wages], ['Factory overheads', fo], [ADMIN, adm], ...rng.shuffle([...sell, ...out])])],
      conventions: [ADMIN_NOTE, NO_STOCKS],
      hints: ['One item in the list is not a cost at all.'],
      working: [
        { title: 'Cost of production', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(fo)} + ${rupees(adm)} = ${rupees(mat + wages + fo + adm)}` },
        { title: 'Selling and distribution', text: `${join(sell)} = ${rupees(total2(sell))}` },
        { title: 'Cost of sales', text: `${rupees(mat + wages + fo + adm)} + ${rupees(total2(sell))} = ${rupees(answer)}` },
      ],
      explanation: `Without stocks, the cost of sales is the cost of production and the selling and distribution overheads: ${rupees(answer)}. ${x[0]} is left out.`,
      answer,
      errors: [
        err(answer + x[1], `Included ${low(x[0])}.`, 'This is a financial item or a share of profit, and never enters a cost sheet.', true),
        err(answer - total2(sell), 'Stopped at the cost of production.', 'Selling and distribution overheads must be added.'),
        err(answer - adm, 'Left out the administration overheads.', 'They are part of the cost of production.'),
        err(answer - (sell[0] as [string, number])[1], `Left out ${low((sell[0] as [string, number])[0])}.`, 'This is a selling and distribution overhead.'),
      ],
    };
  },
  check: (q) => group(q, ['Direct material used', 'Direct wages', 'Factory overheads', ADMIN, ...SELLING]),
});

export const materialToSalesTemplate = figureTemplate({
  id: 'C04.cost-of-sales-from-stocks',
  conceptId: 'c6',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [o, p, c] = [rng.step(12000, 45000, 1000), rng.step(110000, 240000, 1000), rng.step(12000, 45000, 1000)];
    const [wages, fp, sp] = [rng.step(40000, 100000, 2000), rng.pick([50, 60, 75, 80]), rng.pick([5, 10, 20])];
    if (Math.abs(o - c) < 4000) return null;
    const fo = (wages * fp) / 100;
    const works = costSheet({ material: { opening: o, purchases: p, closing: c }, directWages: wages, factoryOverheads: fo }).worksCost;
    const sd = (works * sp) / 100;
    if (!Number.isInteger(sd)) return null;
    const answer = works + sd;
    const swapped = p + c - o + wages + fo;
    return {
      text: `Factory overheads are ${fp}% of direct wages, and selling and distribution overheads are ${sp}% of works cost. There are no administration overheads. From the figures below, what is the cost of sales?`,
      tables: [money([['Opening stock of raw material', o], ['Purchases of raw material', p], ['Closing stock of raw material', c], ['Direct wages', wages]])],
      conventions: [NO_STOCKS],
      hints: ['Find the material consumed, then the works cost.', 'The last percentage is on works cost.'],
      working: [
        { title: 'Material consumed', text: `${rupees(o)} + ${rupees(p)} - ${rupees(c)} = ${rupees(o + p - c)}` },
        { title: 'Works cost', text: `${rupees(o + p - c)} + ${rupees(wages)} + ${rupees(fo)} = ${rupees(works)}` },
        { title: 'Cost of sales', text: `${rupees(works)} + ${sp}% of it, ${rupees(sd)} = ${rupees(answer)}` },
      ],
      explanation: `The works cost is ${rupees(works)}. With ${rupees(sd)} of selling and distribution overheads the cost of sales is ${rupees(answer)}.`,
      answer,
      errors: [
        err((swapped * (100 + sp)) / 100, 'Exchanged the opening and closing stocks.', 'Opening stock is added and closing stock is deducted.', true),
        err(works, 'Stopped at works cost.', 'Selling and distribution overheads must be added.'),
        err(works + (wages * sp) / 100, 'Took selling and distribution overheads on wages.', 'Their base is works cost.'),
        err(((o + p + wages + fo) * (100 + sp)) / 100, 'Did not deduct the closing stock of material.', 'Material still in the store has not been used.'),
      ],
    };
  },
  check(q) {
    const [fp = NaN, sp = NaN] = percents(q);
    const works = val(q, 'Opening stock of raw material') + val(q, 'Purchases of raw material') - val(q, 'Closing stock of raw material') + val(q, 'Direct wages') * (1 + fp / 100);
    return works * (1 + sp / 100);
  },
});

// ---------------------------------------------------------------- c7: items left out

export const leftOutTotalTemplate = figureTemplate({
  id: 'C04.total-of-items-left-out',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const out = rowsOf(some(rng, EXCLUDED, 3), () => rng.step(4000, 30000, 500));
    const dep: [string, number] = ['Depreciation of factory machines', rng.step(9000, 28000, 500)];
    const sell = rowsOf(some(rng, SELLING, 1), () => rng.step(6000, 24000, 500));
    const adm: [string, number] = [ADMIN, rng.step(8000, 26000, 500)];
    const answer = total2(out);
    const lost = rng.pick(out);
    const s = sell[0] as [string, number];
    return {
      text: 'The profit and loss account of a company shows the items below among others. What is the total of the items that must be left out of its cost sheet?',
      tables: [money(rng.shuffle([...out, dep, ...sell, adm]))],
      hints: ['Leave out what comes from finance or from sharing the profit.', 'Is depreciation a cost, even though no cash is paid?'],
      working: [{ title: 'Left out', text: `${out.map((x) => `${x[0]} ${rupees(x[1])}`).join('; ')}: ${rupees(answer)}` }],
      explanation: `Financial items and shares of profit are not costs. They come to ${rupees(answer)}. Depreciation of factory machines is a factory overhead and stays in.`,
      answer,
      errors: [
        err(answer + dep[1], 'Left out depreciation as well.', 'Depreciation is a cost, although no cash is paid.', true),
        err(answer - lost[1], `Kept ${low(lost[0])} in the cost sheet.`, 'This is a financial item or a share of profit.'),
        err(answer + s[1], `Left out ${low(s[0])} as well.`, 'This is a selling and distribution overhead.'),
        err(answer + adm[1], 'Left out the administration overheads as well.', 'They are a cost of managing the business.'),
      ],
    };
  },
  check: (q) => group(q, EXCLUDED),
});

export const overstatedCostTemplate = figureTemplate({
  id: 'C04.correct-a-wrong-cost-sheet',
  conceptId: 'c7',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const right = rng.step(300000, 700000, 5000);
    const ex = rowsOf(some(rng, EXCLUDED, 2), () => rng.step(6000, 30000, 500));
    const missed: [string, number] = [rng.pick(['Depreciation of factory machines', 'Freight on raw material', 'Wages of the storekeeper']), rng.step(8000, 32000, 500)];
    const [a, b] = ex as [[string, number], [string, number]];
    const wrong = right + a[1] + b[1] - missed[1];
    if (Math.abs(wrong - right) < 4000 || a[1] === b[1]) return null;
    return {
      text: `A trainee worked out a cost of sales of ${rupees(wrong)}. The total included ${low(a[0])} of ${rupees(a[1])} and ${low(b[0])} of ${rupees(b[1])}, and left out ${low(missed[0])} of ${rupees(missed[1])}. What is the correct cost of sales?`,
      conventions: [NO_STOCKS],
      hints: ['Two items must come out and one must go in.'],
      working: [
        { title: 'Take out', text: `${rupees(wrong)} - ${rupees(a[1])} - ${rupees(b[1])} = ${rupees(wrong - a[1] - b[1])}` },
        { title: 'Put in', text: `${rupees(wrong - a[1] - b[1])} + ${rupees(missed[1])} = ${rupees(right)}` },
      ],
      explanation: `${a[0]} and ${low(b[0])} are taken out, because they are not costs. The cost left out, ${low(missed[0])}, is added. The correct cost of sales is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(wrong - a[1] - b[1], `Did not put in ${low(missed[0])}.`, 'This is a cost of making the goods and belongs in the cost sheet.', true),
        err(wrong + missed[1], 'Did not take out the two financial items.', 'They are not costs of making or selling.'),
        err(wrong - a[1] - b[1] - missed[1], `Deducted ${low(missed[0])} instead of adding.`, 'This cost had been left out, so it must be added.'),
        err(wrong - b[1] + missed[1], `Did not take out ${low(a[0])}.`, 'This is not a cost of making or selling.'),
      ],
    };
  },
  check(q) {
    const [wrong = NaN, a = NaN, b = NaN, m = NaN] = amounts(q);
    return wrong - a - b + m;
  },
});

export const figureTemplates: Template[] = [
  primeCostTemplate,
  materialEasyTemplate,
  materialMediumTemplate,
  missingPurchasesTemplate,
  worksCostTemplate,
  worksFromListTemplate,
  percentOnWagesTemplate,
  machineHourTemplate,
  findRateTemplate,
  applyRateTemplate,
  wagesFromWorksTemplate,
  productionCostTemplate,
  conversionCostTemplate,
  primeFromProductionTemplate,
  costOfSalesTemplate,
  materialToSalesTemplate,
  leftOutTotalTemplate,
  overstatedCostTemplate,
] as Template[];
