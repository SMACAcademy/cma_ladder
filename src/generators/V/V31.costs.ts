/** V31 figure templates on active and passive investing: costs, the sum of all active investors, and a core with satellites. */
import { afterCosts, othersReturn, satelliteNeeds } from '@/engine/investment/allocation';
import type { Template } from '../api';
import { LAKH, PERCENT, PERCENT_1, RUPEES, err, figureTemplate, grab, keyed, patiently, percents, pickFunds, pickPerson, plain, rate, rupees, twoMarks, within } from './V28.shared';

/** 12 as '¹²'. */
const raised = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(Number(c))).join('');

const activeMust = figureTemplate({
  id: 'V31.return-that-an-active-fund-must-earn',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const index = rng.int(20, 30) / 2;
    const [fee, own] = [rng.int(1, 4) / 10, rng.int(8, 18) / 10];
    const turn = rng.int(4, 14) * 10;
    const deal = rng.pick([0.3, 0.4, 0.5, 0.6, 0.8]);
    const trades = (turn * deal) / 100;
    const answer = index - fee + own + trades;
    const p = pickFunds(rng, 1)[0] as string;
    return {
      text: `An index is expected to return ${rate(index)}. An index fund on it costs ${rate(fee)} a year. ${p} is an active fund: it costs ${rate(own)} a year and replaces ${turn}% of its shares each year. Selling a share and buying another one costs ${rate(deal)} of the sum. Which return must its shares earn, before all costs, so that investors do as well as with the index fund?`,
      conventions: ['Add and subtract yearly rates. Leave tax out.', 'The index fund earns the return of the index before its cost.'],
      hints: ['What do investors in the index fund get after costs?', 'The active fund has two kinds of cost.'],
      working: [
        { title: 'Index fund after costs', text: `${plain(index)} − ${plain(fee)} = ${rate(index - fee)}` },
        { title: 'Dealing costs of the active fund', text: `${turn}% × ${plain(deal)}% = ${rate(trades)}` },
        { title: 'Needed return', text: `${plain(index - fee)} + ${plain(own)} + ${plain(trades)} = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)}, so its shares must beat the index by ${plain(answer - index, 2)} ${plain(answer - index, 2) === '1' ? 'point' : 'points'} each year just to draw level.`,
      answer,
      errors: keyed(rng, [
        err(answer - trades, 'Left the dealing costs out.', 'They are paid out of the fund, though they are not a part of the yearly charge.'),
        err(answer + 2 * fee, 'Added the cost of the index fund.', 'It lowers the mark that has to be reached.'),
        err(index - fee + own + deal, 'Charged the dealing costs on all the shares.', `The cost follows the part that is replaced: ${turn}% of the shares.`),
        err(index + trades, 'Counted only the dealing costs.', 'The yearly charge has to be earned as well.'),
        err(index - fee - own - trades, 'Took the costs of the active fund off.', 'The question asks for the return before its costs.'),
      ].filter((x) => Math.abs(x.value - answer) > 0.04), 2),
    };
  }),
  check: (q) => {
    const [index, fee, own, turn, deal] = percents(q) as [number, number, number, number, number];
    return index - fee + own + (turn * deal) / 100;
  },
});

const theOthers = figureTemplate({
  id: 'V31.return-of-the-other-active-investors',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const market = rng.int(16, 30) / 2;
    const passive = rng.pick([20, 25, 30, 40, 50]);
    const part = rng.pick([20, 25, 30, 40, 50, 60]);
    const lead = rng.int(2, 8) / 4;
    const cost = rng.int(6, 16) / 10;
    const others = othersReturn(market, part / 100, market + lead);
    const answer = others - cost;
    if (answer < 1) return null;
    return {
      text: `Last year a share market returned ${rate(market)}. Index funds held ${passive}% of it, and active investors the rest. Among the active investors, large funds held ${part}% of the active money and earned ${rate(market + lead)} before costs. All other active investors had costs of ${rate(cost)}. What was left to these others on average, after their costs?`,
      conventions: ['The index funds held each share by its market value.', 'Leave money that came in or went out during the year aside.'],
      hints: ['What did all active investors together earn before costs?', 'If one group was ahead, who was behind?'],
      working: [
        { title: 'All active investors before costs', text: `The index funds earned ${rate(market)}, like the market. So the rest of the market earned ${rate(market)} too.` },
        { title: 'The others before costs', text: `(${plain(market)} − ${plain(part / 100)} × ${plain(market + lead)}) ÷ ${plain(1 - part / 100)} = ${rate(others)}` },
        { title: 'After costs', text: `${plain(others, 2)} − ${plain(cost)} = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)}. What some active investors gain over the market, others lose. Before costs the group as a whole earns the return of the market, and after costs less. The part of the index funds plays no role.`,
      answer,
      errors: keyed(rng, [
        err(others, 'Forgot the costs.', 'The question asks for the return after costs.'),
        err(market - cost, 'Gave the others the return of the market.', 'The large funds were ahead of the market, so the others were behind.'),
        err(market - lead - cost, 'Took the others to be behind by the same number of points.', 'This holds only if both groups are equally large.'),
        err((market - (part / 100) * (market + lead) - (passive / 100) * market) / (1 - part / 100 - passive / 100) - cost, 'Took the parts of both groups from the whole market.', `The ${part}% are a part of the active money.`),
        err(others + cost, 'Added the costs.', 'Costs lower what is left to the investors.'),
      ].filter((x) => Number.isFinite(x.value) && Math.abs(x.value) < 40 && Math.abs(x.value - answer) > 0.05), 2),
    };
  }),
  check: (q) => {
    const [market, passive, part, lead, cost] = percents(q) as [number, number, number, number, number];
    const active = 100 - passive;
    const big = (active * part) / 100;
    return (100 * market - passive * market - big * lead) / (active - big) - cost;
  },
});

const satellites = figureTemplate({
  id: 'V31.lead-that-the-satellites-must-earn',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const part = rng.pick([10, 15, 20, 25, 30, 40]);
    const [core, sat] = [rng.int(1, 4) / 10, rng.int(8, 20) / 10];
    const answer = satelliteNeeds(part / 100, core, sat);
    return {
      text: `A pension fund keeps ${100 - part}% of its money in an index fund that costs ${rate(core)} a year, and ${part}% with active managers who cost ${rate(sat)}. By how many percentage points must the active managers beat the index **before their costs**, so that the whole fund equals the index **after all costs**?`,
      hints: ['Add up the costs of the whole fund first.', 'Who has to earn these costs, and with which part of the money?'],
      working: [
        { title: 'Costs of the whole', text: `${plain((100 - part) / 100)} × ${plain(core)} + ${plain(part / 100)} × ${plain(sat)} = ${plain(((100 - part) * core + part * sat) / 100)} ${plain(((100 - part) * core + part * sat) / 100) === '1' ? 'point' : 'points'}` },
        { title: 'Lead of the active part', text: `${plain(((100 - part) * core + part * sat) / 100)} ÷ ${plain(part / 100)} = ${plain(answer, 2)} ${plain(answer, 2) === '1' ? 'point' : 'points'}` },
      ],
      explanation: `${plain(answer, 2)} ${plain(answer, 2) === '1' ? 'point' : 'points'}. The small active part has to earn the costs of the large core as well.`,
      answer,
      errors: keyed(rng, [
        err(sat, 'Counted only the costs of the active managers.', 'The core costs money too, and it cannot earn it back.'),
        err(((100 - part) * core + part * sat) / 100, 'Gave the costs of the whole.', `Only ${part}% of the money can earn them.`),
        err(sat + core, 'Added both rates.', 'They belong to parts of different size.'),
        err(sat - core, 'Subtracted the cost of the core.', 'It has to be earned on top.'),
        err((core + sat) / (part / 100), 'Did not weight the two costs.', 'Each cost belongs to its own part of the money.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [a, core, b, sat] = percents(q) as [number, number, number, number];
    return (a * core) / b + sat;
  },
});

const riskBudget = figureTemplate({
  id: 'V31.largest-satellite-for-a-limit',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT_1,
  build: patiently((rng) => {
    const own = rng.int(8, 28) / 2;
    const limit = rng.int(2, 10) / 2;
    const answer = (100 * limit) / own;
    const beta = rng.int(12, 24);
    if (answer < 10 || answer > 80) return null;
    return {
      text: `A fund holds a core that copies an index with a standard deviation of ${beta}%. A satellite is run by an active manager. The gap between the return of the satellite and that of the index has a standard deviation of ${rate(own)}. For the whole fund, this gap may have a standard deviation of ${rate(limit)} at most. How large may the satellite be, as a part of the fund?`,
      hints: ['The core has no gap to the index.', 'Gap of the whole = part of the satellite × gap of the satellite.'],
      working: [{ title: 'Largest part', text: `${plain(limit)} ÷ ${plain(own)} = ${rate(answer, 1)}` }],
      explanation: `At most ${rate(answer, 1)}. The standard deviation of the index itself plays no role, as core and index move together.`,
      answer,
      errors: keyed(rng, within([
        err(100 - answer, 'Gave the part of the core.', 'The question asks for the satellite.'),
        err((100 * limit) / beta, 'Divided by the risk of the index.', 'Only the gap to the index counts here.'),
        err((100 * limit) / (limit + own), 'Divided by the sum of both figures.', 'The core adds nothing to the gap, so the two are simply proportional.'),
        err(100 * (limit / own) ** 2, 'Compared variances.', 'The gap of the whole is the part × the gap, and its standard deviation follows the part itself.'),
        err(100 * Math.sqrt(limit / own), 'Took the root.', 'The standard deviation grows evenly with the part.'),
      ], 1, 99), 3),
    };
  }),
  check: (q) => {
    const [, own, limit] = percents(q) as [number, number, number];
    return 100 / (own / limit);
  },
});

const costOverYears = figureTemplate({
  id: 'V31.what-a-higher-cost-takes-in-years',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const money = rng.pick([5, 8, 10, 12, 15, 20, 25]) * LAKH;
    const n = rng.pick([5, 8, 10, 12, 15]);
    const g = rng.int(9, 13);
    const [low, high] = [rng.pick([0.2, 0.25, 0.5]), rng.pick([1.25, 1.5, 1.75, 2, 2.25])];
    const [a, b] = [Math.round(afterCosts(money, g, low, n)), Math.round(afterCosts(money, g, high, n))];
    const answer = a - b;
    return {
      text: `${pickPerson(rng)} puts ${rupees(money)} aside for ${n} years. An index fund costs ${rate(low)} a year, an active fund ${rate(high)}. Before costs both earn ${g}% a year. How much less is in the active fund at the end?`,
      conventions: ['Take the yearly cost off the yearly return. Both work once a year.'],
      hints: ['Work out the two growth factors.', `Raise each one to the power ${n} before you subtract.`],
      working: [
        { title: 'Index fund', text: `${rupees(money)} × ${plain(1 + (g - low) / 100)}${raised(n)} = ${rupees(a)}` },
        { title: 'Active fund', text: `${rupees(money)} × ${plain(1 + (g - high) / 100)}${raised(n)} = ${rupees(b)}` },
        { title: 'Difference', text: rupees(answer) },
      ],
      explanation: `${rupees(answer)}, or ${rate((answer / money) * 100, 0)} of the first sum. A cost of ${rate(high)} sounds small. But it is paid every year on all the money, and the lost sums would have grown too.`,
      answer,
      errors: keyed(rng, [
        err((money * (high - low) * n) / 100, 'Charged the gap on the first sum only.', 'The cost is paid on the money as it grows.'),
        err(money * ((1 + (high - low) / 100) ** n - 1), 'Let the gap in cost grow by itself.', 'Both sums grow with the market. Work them out one by one.'),
        err(money * (1 + g / 100) ** n - b, 'Took the index fund to be free.', `It costs ${rate(low)} a year.`),
        err(a - money * (1 + (g - high) / 100) ** (n - 1), 'Let the active fund grow for one year less.', `Both grow for ${n} years.`),
      ], 2),
    };
  }),
  check: (q) => {
    const money = grab(q, /₹ ([\d,]+)/);
    const [low, high, g] = percents(q) as [number, number, number];
    let [a, b] = [money, money];
    for (let i = 0; i < grab(q, /for (\d+) years/); i++) { a *= 1 + (g - low) / 100; b *= 1 + (g - high) / 100; }
    return Math.round(a) - Math.round(b);
  },
});

export const costTemplates: Template[] = [activeMust, theOthers, satellites, riskBudget, costOverYears].map((t) => twoMarks(t as Template));
