/**
 * F22 figure templates: gross and net working capital, the permanent level, the periods of the operating cycle each on
 * its own base, the cash cycle, return under three policies on current assets, and ways to finance them.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { held, periodOf } from '@/engine/finance/workingCapital';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { COUNT, DAYS, PERCENT_1, RATIO, RUPEES, amounts, err, figureTemplate, grab, percents, pickCompany, rupees, twoMarks, val, whole } from './F23.shared';

const Y360 = 'Take a year of 360 days.';
const pctText = (n: number) => `${toDecimals(n, 1)}%`;
const days = (n: number) => `${n} days`;
const at = (q: McqQuestion, row: number, col: number) => Number(/\d[\d,]*/.exec(q.prompt.tables?.[0]?.rows[row]?.[col] ?? '')?.[0].replace(/,/g, ''));

// ---------------------------------------------------------------- c1

const fromRatio = figureTemplate({
  id: 'F22.current-assets-behind-a-ratio',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const owed = rng.step(2_00_000, 9_00_000, 50_000);
    const r = rng.pick([1.4, 1.5, 1.6, 1.8, 2.2, 2.4, 2.5]);
    const net = Math.round(owed * (r - 1));
    const assets = Math.round(owed * r);
    if (!whole(net / 1000)) return null;
    return {
      text: `${f} has a current ratio of ${r}:1 and net working capital of ${rupees(net)}. What is its gross working capital?`,
      hints: ['Gross working capital is another name for total current assets.', `For each ₹ 1 of current liabilities there are ₹ ${r} of current assets.`],
      working: [
        { title: 'Net working capital per ₹ 1 of current liabilities', text: `₹ ${r} − ₹ 1 = ₹ ${toDecimals(r - 1, 1)}` },
        { title: 'Current liabilities', text: `${rupees(net)} ÷ ${toDecimals(r - 1, 1)} = ${rupees(owed)}` },
        { title: 'Current assets', text: `${rupees(owed)} × ${r} = ${rupees(assets)}` },
      ],
      explanation: `Current assets of ${rupees(assets)} less current liabilities of ${rupees(owed)} leave ${rupees(net)}.`,
      answer: assets,
      errors: [
        err(owed, 'Stopped at the current liabilities.', 'Gross working capital is the total of current assets.', true),
        err(net * r, 'Multiplied net working capital by the ratio.', 'The ratio compares current assets with current liabilities, not with the net figure.'),
        err(assets + net, 'Added the net figure to current assets.', 'The net figure is already a part of current assets.'),
        err(net / r, 'Divided net working capital by the ratio.', 'The ratio compares current assets with current liabilities.'),
      ],
    };
  },
  check: (q) => {
    const r = grab(q, /ratio of ([\d.]+):1/);
    return (amounts(q)[0]! * r) / (r - 1);
  },
});

const permanent = figureTemplate({
  id: 'F22.temporary-need-at-the-peak',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const base = rng.step(4_00_000, 9_00_000, 20_000);
    const ups = rng.shuffle([0, rng.step(40_000, 1_00_000, 20_000), rng.step(1_20_000, 1_80_000, 20_000), rng.step(2_00_000, 2_60_000, 20_000), rng.step(3_00_000, 6_00_000, 20_000)]);
    const need = ups.map((u) => base + u);
    const [top, low] = [Math.max(...need), Math.min(...need)];
    const mean = need.reduce((a, b) => a + b, 0) / 5;
    const names = ['April and May', 'June and July', 'August and September', 'October and November', 'December to March'];
    return {
      text: `The table shows the working capital that ${f} needs through the year. How large is the temporary part when the need is at its highest?`,
      tables: [table(['Period', 'Working capital needed'], names.map((n, i) => [n, rupees(need[i] as number)]))],
      conventions: ['Permanent working capital is the level below which the need does not fall during the year.'],
      hints: ['First find the level that is needed all through the year.'],
      working: [
        { title: 'Permanent level', text: `The lowest need: ${rupees(low)}` },
        { title: 'Temporary part at the peak', text: `${rupees(top)} − ${rupees(low)} = ${rupees(top - low)}` },
      ],
      explanation: `${rupees(low)} is needed at all times. The rest of the ${rupees(top)} comes and goes with the season.`,
      answer: top - low,
      errors: [
        err(top - mean, 'Measured the peak from the average of the periods.', 'The average is not needed all the time. The permanent level is the lowest one.', true),
        err(low, 'Gave the permanent part.', 'The question asks for what is needed on top of it.'),
        err(top, 'Gave the whole need at the peak.', 'A part of it is permanent.'),
        err(top - (need[0] as number), 'Measured the peak from the first period.', 'The permanent level is the lowest of all the periods.'),
      ],
    };
  },
  check: (q) => {
    const v = [0, 1, 2, 3, 4].map((i) => at(q, i, 1));
    return Math.max(...v) - Math.min(...v);
  },
});

// ---------------------------------------------------------------- c3: periods, each on its own base

const DAILY = (rng: Rng) => {
  const material = rng.step(2000, 6000, 500);
  const production = material + rng.step(1500, 4000, 500);
  const sold = production + rng.step(500, 1500, 500);
  const sales = sold + rng.step(1000, 3000, 500);
  return { material, production, sold, sales };
};

const materialDays = figureTemplate({
  id: 'F22.days-in-the-material-store',
  conceptId: 'c3',
  difficulty: 'easy',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const d = DAILY(rng);
    const n = rng.int(20, 60);
    const bought = d.material + 100 * rng.pick([-4, -3, 3, 4, 5]);
    const stock = n * d.material;
    return {
      text: `For how many days does raw material lie in the store of ${f}, on average?`,
      tables: [table(['Figures of the year', 'Amount'], [['Average stock of raw material', rupees(stock)], ['Purchases of raw material', rupees(bought * 360)], ['Raw material used', rupees(d.material * 360)], ['Cost of production', rupees(d.production * 360)]])],
      conventions: [Y360],
      hints: ['Material leaves the store when it is used. What is the use of one day?'],
      working: [
        { title: 'Used in a day', text: `${rupees(d.material * 360)} ÷ 360 = ${rupees(d.material)}` },
        { title: 'Days in store', text: `${rupees(stock)} ÷ ${rupees(d.material)} = ${days(n)}` },
      ],
      explanation: `The stock is enough for ${n} days of use.`,
      answer: n,
      errors: [
        err(stock / bought, 'Divided by the purchases of a day.', 'Stock runs down as material is used, so the base is material used.', true),
        err(stock / d.production, 'Divided by the cost of production of a day.', 'That has wages and overheads in it, and the store holds material only.'),
        err((stock * 300) / (d.material * 360), 'Took a year of 300 working days.', 'The question gives a year of 360 days.'),
        err(360 / n, 'Gave how often the stock is used up in a year.', 'The question asks for days.'),
        err((stock * 2) / d.material, 'Doubled the stock.', 'The stock given is an average already.'),
      ],
    };
  },
  check: (q) => periodOf(val(q, 'Average stock of raw material'), val(q, 'Raw material used'), 360),
});

const goodsDays = figureTemplate({
  id: 'F22.days-in-one-stage',
  conceptId: 'c3',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const d = DAILY(rng);
    const [w, g] = [rng.int(8, 25), rng.int(15, 45)];
    const [wip, stock] = [w * d.production, g * d.sold];
    const which = rng.pick(['production', 'store'] as const);
    const [n, bal, base, other] = which === 'production' ? [w, wip, d.production, d.sold] : [g, stock, d.sold, d.production];
    const ask = which === 'production' ? 'How many days does a unit spend in production?' : 'How many days do finished goods wait before they are sold?';
    return {
      text: `The figures of ${f} for the year are given below. ${ask}`,
      tables: [table(['Figures of the year', 'Amount'], [
        ['Average work in progress', rupees(wip)], ['Average stock of finished goods', rupees(stock)], ['Raw material used', rupees(d.material * 360)],
        ['Cost of production', rupees(d.production * 360)], ['Cost of goods sold', rupees(d.sold * 360)], ['Sales', rupees(d.sales * 360)],
      ])],
      conventions: [Y360, 'Work in progress is compared with cost of production, and finished goods with cost of goods sold, which includes office overheads.'],
      hints: ['Each balance is divided by the yearly figure that passes through it.'],
      working: [
        { title: 'Flow of a day', text: `${rupees(base * 360)} ÷ 360 = ${rupees(base)}` },
        { title: 'Days', text: `${rupees(bal)} ÷ ${rupees(base)} = ${days(n)}` },
      ],
      explanation: `${which === 'production' ? 'Work in progress' : 'The stock of finished goods'} stands for ${n} days of ${which === 'production' ? 'production' : 'goods sold'}.`,
      answer: n,
      errors: [
        err(bal / d.sales, 'Divided by the sales of a day.', 'Sales have profit in them. The stock is held at cost.', true),
        err(bal / other, which === 'production' ? 'Used the cost of goods sold.' : 'Used the cost of production.', which === 'production' ? 'Units in the works become units produced, so cost of production is the base.' : 'Finished goods leave the store as goods sold.'),
        err((which === 'production' ? stock : wip) / base, 'Took the wrong balance.', which === 'production' ? 'That is the stock of finished goods.' : 'That is work in progress.'),
        err(bal / d.material, 'Divided by the material used in a day.', 'The goods have wages and overheads in them as well.'),
      ],
    };
  },
  check: (q) => (/in production\?/.test(q.prompt.text)
    ? periodOf(val(q, 'Average work in progress'), val(q, 'Cost of production'), 360)
    : periodOf(val(q, 'Average stock of finished goods'), val(q, 'Cost of goods sold'), 360)),
});

const gross = figureTemplate({
  id: 'F22.operating-cycle-from-balances',
  conceptId: 'c3',
  difficulty: 'complex',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const d = DAILY(rng);
    const [r, w, g, c, s] = [rng.int(20, 45), rng.int(8, 18), rng.int(12, 30), rng.int(25, 50), rng.int(15, 35)];
    const bal = [r * d.material, w * d.production, g * d.sold, c * d.sales, s * d.material];
    const answer = r + w + g + c;
    const total = bal.slice(0, 4).reduce((a, b) => a + b, 0);
    return {
      text: `How long is the operating cycle of ${f}, from the arrival of raw material to the receipt of cash from customers?`,
      tables: [table(['Average balance', 'Amount', 'Yearly figure', 'Amount for the year'], [
        ['Raw material', rupees(bal[0]!), 'Material used', rupees(d.material * 360)],
        ['Work in progress', rupees(bal[1]!), 'Cost of production', rupees(d.production * 360)],
        ['Finished goods', rupees(bal[2]!), 'Cost of goods sold', rupees(d.sold * 360)],
        ['Debtors', rupees(bal[3]!), 'Credit sales', rupees(d.sales * 360)],
        ['Creditors', rupees(bal[4]!), 'Credit purchases', rupees(d.material * 360)],
      ])],
      conventions: [Y360, 'The operating cycle is the gross cycle, before suppliers’ credit. Cost of goods sold includes office overheads.'],
      hints: ['Divide each balance by one day of the figure beside it.', 'Which balance is not part of the gross cycle?'],
      working: [
        { title: 'Raw material', text: `${rupees(bal[0]!)} ÷ ${rupees(d.material)} a day = ${days(r)}` },
        { title: 'Work in progress', text: `${rupees(bal[1]!)} ÷ ${rupees(d.production)} a day = ${days(w)}` },
        { title: 'Finished goods', text: `${rupees(bal[2]!)} ÷ ${rupees(d.sold)} a day = ${days(g)}` },
        { title: 'Debtors', text: `${rupees(bal[3]!)} ÷ ${rupees(d.sales)} a day = ${days(c)}` },
        { title: 'Operating cycle', text: `${r} + ${w} + ${g} + ${c} = ${days(answer)}` },
      ],
      explanation: `Money is locked up for ${answer} days on its way round. Suppliers carry the first ${s} days of it, which gives a cash cycle of ${answer - s} days.`,
      answer,
      errors: [
        err(answer - s, 'Took off the credit of the suppliers.', 'That gives the cash cycle, or net cycle. The question asks for the operating cycle.', true),
        err(total / d.sales, 'Divided all balances by sales.', 'Each balance has its own base. Stocks are held at cost, not at the selling price.'),
        err(answer - c, 'Left out the time that customers take to pay.', 'The cycle ends with cash, and not with a sale.'),
        err(answer + s, 'Added the credit of the suppliers.', 'It shortens the time for which the company’s own money is needed.'),
        err(total / d.sold, 'Divided all balances by the cost of goods sold.', 'Each balance has its own base.'),
      ],
    };
  },
  check: (q) => [0, 1, 2, 3].reduce((s, i) => s + periodOf(at(q, i, 1), at(q, i, 3), 360), 0),
});

// ---------------------------------------------------------------- c4: the cash cycle

const cashCycle = figureTemplate({
  id: 'F22.cash-cycle-in-days',
  conceptId: 'c4',
  difficulty: 'easy',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const [r, w, g, c, s] = [rng.int(15, 45), rng.int(5, 20), rng.int(10, 35), rng.int(20, 60), rng.int(15, 50)];
    const answer = r + w + g + c - s;
    if (s === r || s === w || s === g || answer < 25) return null;
    return {
      text: `Use the periods below to find the cash cycle of ${f}.`,
      tables: [table(['Stage', 'Average time'], [['Raw material in store', days(r)], ['In production', days(w)], ['Finished goods in store', days(g)], ['Credit given to customers', days(c)], ['Credit received from suppliers', days(s)]])],
      hints: ['For how long is money locked up in all, and who bears the first part of that time?'],
      working: [
        { title: 'Operating cycle', text: `${r} + ${w} + ${g} + ${c} = ${days(r + w + g + c)}` },
        { title: 'Cash cycle', text: `${r + w + g + c} − ${s} = ${days(answer)}` },
      ],
      explanation: `The company pays its suppliers after ${s} days, so its own cash is out for the other ${answer} days.`,
      answer,
      errors: [
        err(r + w + g + c, 'Stopped at the operating cycle.', 'For part of that time the suppliers are waiting, not the company.', true),
        err(answer - w, 'Left out the time in production.', 'Money is locked up in unfinished goods as well.'),
        err(r + w + g + c + s, 'Added the suppliers’ credit.', 'It is time that the company does not have to finance.'),
        err(r + w + g - s, 'Left out the credit given to customers.', 'Cash comes back only when they pay.'),
        err(r + w + g + s - c > 0 ? r + w + g + s - c : NaN, 'Exchanged the two credit periods.', 'Credit given to customers lengthens the cycle, and credit from suppliers shortens it.'),
      ],
    };
  },
  check: (q) => at(q, 0, 1) + at(q, 1, 1) + at(q, 2, 1) + at(q, 3, 1) - at(q, 4, 1),
});

const turns = figureTemplate({
  id: 'F22.cash-cycles-in-a-year',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const f = pickCompany(rng);
    const net = rng.pick([30, 36, 40, 45, 60, 72, 90]);
    const credit = rng.step(10, 45, 5);
    const op = net + credit;
    const [first, second] = [Math.round((op * rng.int(50, 65)) / 100), 0];
    const customers = op - first - second;
    return {
      text: `In ${f}, ${days(first)} pass from the arrival of material to the sale of the goods, and customers pay ${customers} days after the sale. Suppliers wait ${credit} days for payment. How many cash cycles does the company complete in a year?`,
      conventions: [Y360],
      hints: ['First find how long one cash cycle takes.'],
      working: [
        { title: 'Cash cycle', text: `${first} + ${customers} − ${credit} = ${days(net)}` },
        { title: 'Cycles in a year', text: `360 ÷ ${net} = ${360 / net}` },
      ],
      explanation: `The same money goes round ${360 / net} times a year. More rounds mean that less working capital is needed for the same output.`,
      answer: 360 / net,
      errors: [
        err(360 / op, 'Used the operating cycle.', 'The suppliers’ credit shortens the time for which cash is out.', true),
        err(360 / (op + credit), 'Added the suppliers’ credit.', 'It has to be taken off.'),
        err(360 / first, 'Stopped the cycle at the sale.', 'The cash comes back only when customers pay.'),
        err(360 / customers, 'Took the customers’ credit as the whole cycle.', 'Money is out from the day the suppliers are paid.'),
        err(360 / Math.max(1, first - credit), 'Left out the credit given to customers.', 'The cycle ends when they pay.'),
      ],
    };
  },
  check: (q) => 360 / (grab(q, /, (\d+) days pass/) + grab(q, /pay (\d+) days after/) - grab(q, /wait (\d+) days/)),
});

const fromCycle = figureTemplate({
  id: 'F22.working-capital-from-the-cycle',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const daily = rng.step(4000, 15_000, 1000);
    const [op, credit] = [rng.step(70, 130, 5), rng.step(20, 50, 5)];
    const cash = rng.step(50_000, 3_00_000, 50_000);
    const depreciation = rng.step(500, 1500, 500) * 360;
    const answer = daily * (op - credit) + cash;
    return {
      text: `${f} expects operating costs of ${rupees(daily * 360 + depreciation)} next year, with ${rupees(depreciation)} of depreciation in them. Its operating cycle is ${days(op)}, and its suppliers and workers wait ${days(credit)} on average. It also wants to keep ${rupees(cash)} in the bank. How much working capital does it need?`,
      conventions: [Y360, 'Work from the cash cost of one day and the length of the cash cycle.'],
      hints: ['How much cash goes out in a day?', 'For how many days is it out?'],
      working: [
        { title: 'Cash cost of a day', text: `${rupees(daily * 360)} ÷ 360 = ${rupees(daily)}` },
        { title: 'Cash cycle', text: `${op} − ${credit} = ${days(op - credit)}` },
        { title: 'Working capital', text: `${rupees(daily)} × ${op - credit} + ${rupees(cash)} = ${rupees(answer)}` },
      ],
      explanation: `The company has ${op - credit} days of cost out at any time, and a bank balance on top of that.`,
      answer,
      errors: [
        err((daily + depreciation / 360) * (op - credit) + cash, 'Counted depreciation.', 'No cash goes out for it.', true),
        err(daily * op + cash, 'Used the operating cycle.', 'For part of it suppliers and workers are waiting for their money.'),
        err(daily * (op - credit), 'Left out the bank balance.', 'The question says it must be kept as well.'),
        err(daily * credit + cash, 'Used the credit period in place of the cash cycle.', 'Those are the days that others finance.'),
      ],
    };
  },
  check: (q) => {
    const [cost, dep, cash] = amounts(q) as [number, number, number];
    return held(cost - dep, grab(q, /cycle is (\d+)/) - grab(q, /wait (\d+)/), 360) + cash;
  },
});

const freed = figureTemplate({
  id: 'F22.cash-freed-by-a-shorter-cycle',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const daily = rng.step(3000, 12_000, 500);
    const [stock, collect, credit] = [rng.int(5, 18), rng.int(4, 14), rng.int(3, 10)];
    const longer = rng.pick([true, false]);
    const cut = stock + collect + (longer ? credit : -credit);
    if (cut < 6 || stock === collect) return null;
    const answer = cut * daily;
    return {
      text: `${f} has yearly cash operating costs of ${rupees(daily * 360)}. It cuts the time that goods lie in store by ${stock} days and collects from customers ${collect} days sooner. At the same time suppliers now want to be paid ${credit} days ${longer ? 'later' : 'sooner'} than before. How much cash do these changes free?`.replace('suppliers now want to be paid', longer ? 'suppliers agree to be paid' : 'suppliers now want to be paid'),
      conventions: [Y360, 'Every balance is measured at the cash cost of a day.'],
      hints: ['Which of the three changes shorten the cash cycle, and which lengthen it?'],
      working: [
        { title: 'Change in the cash cycle', text: `${stock} + ${collect} ${longer ? '+' : '−'} ${credit} = ${days(cut)} shorter` },
        { title: 'Cash cost of a day', text: `${rupees(daily * 360)} ÷ 360 = ${rupees(daily)}` },
        { title: 'Cash freed', text: `${cut} × ${rupees(daily)} = ${rupees(answer)}` },
      ],
      explanation: `Each day cut from the cycle frees one day of cash cost. ${longer ? 'Paying suppliers later also shortens the cycle.' : 'Paying suppliers sooner lengthens the cycle again.'}`,
      answer,
      errors: [
        err((stock + collect + (longer ? -credit : credit)) * daily, 'Took the change in suppliers’ credit the wrong way.', longer ? 'Paying later leaves cash with the company for longer.' : 'Paying sooner takes cash out earlier.', true),
        err((stock + collect) * daily, 'Left out the suppliers.', 'Their credit is part of the cash cycle.'),
        err(collect * daily, 'Counted only the faster collection.', 'All three changes move the cycle.'),
        err(stock * daily, 'Counted only the stock.', 'All three changes move the cycle.'),
      ],
    };
  },
  check: (q) => {
    const credit = grab(q, /paid (\d+) days/);
    return (amounts(q)[0]! / 360) * (grab(q, /store by (\d+)/) + grab(q, /customers (\d+)/) + (/days later/.test(q.prompt.text) ? credit : -credit));
  },
});

const target = figureTemplate({
  id: 'F22.supplier-credit-for-a-target',
  conceptId: 'c4',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const [stock, collect] = [rng.int(35, 80), rng.int(25, 60)];
    const cut = rng.int(3, 12);
    const goal = rng.step(40, 80, 5);
    const answer = stock + collect - cut - goal;
    if (answer < 15 || answer > 60 || [cut, goal].includes(answer)) return null;
    return {
      text: `Goods lie with ${f} for ${stock} days in all, from purchase to sale, and customers now take ${collect} days to pay. The company can get them to pay ${cut} days sooner. It wants a cash cycle of ${goal} days. How many days of credit must it get from its suppliers?`,
      hints: ['Write the cash cycle with the suppliers’ credit left as an unknown.'],
      working: [
        { title: 'Operating cycle after the change', text: `${stock} + (${collect} − ${cut}) = ${days(stock + collect - cut)}` },
        { title: 'Credit needed', text: `${stock + collect - cut} − ${goal} = ${days(answer)}` },
      ],
      explanation: `With ${answer} days of credit, the ${stock + collect - cut} days of the operating cycle leave a cash cycle of ${goal} days.`,
      answer,
      errors: [
        err(answer + cut, 'Left out the faster collection.', `Customers will pay ${cut} days sooner, which already shortens the cycle.`, true),
        err(answer + 2 * cut, 'Added the days saved on collection.', 'Faster collection shortens the cycle.'),
        ...(stock > goal ? [err(stock - goal, 'Left out the credit given to customers.', 'The cycle lasts until they pay.')] : []),
        err(goal, 'Gave the target itself.', 'The target is the cash cycle, not the credit from suppliers.'),
        err(collect - cut, 'Matched the suppliers’ credit to the customers’ credit.', 'The time in store has to be covered as well.'),
      ],
    };
  },
  check: (q) => grab(q, /for (\d+) days in all/) + grab(q, /take (\d+) days/) - grab(q, /pay (\d+) days sooner/) - grab(q, /cycle of (\d+)/),
});

const traderCycle = figureTemplate({
  id: 'F22.cash-cycle-of-a-trader',
  conceptId: 'c4',
  difficulty: 'complex',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const daily = rng.step(3000, 9000, 500);
    const [s, c, p] = [rng.int(30, 60), rng.int(20, 45), rng.int(18, 40)];
    const rise = rng.pick([200, 300, 400, 500]);
    const mean = s * daily;
    const [open, close] = [mean - 180 * rise, mean + 180 * rise];
    const buy = daily + rise;
    const sale = daily + rng.step(1000, 3000, 500);
    if (open < 0.3 * mean) return null;
    const answer = s + c - p;
    return {
      text: `${f} buys and sells goods, all on credit. How long is its cash cycle?`,
      tables: [table(['Figures of the year', 'Amount'], [
        ['Stock at the start', rupees(open)], ['Stock at the end', rupees(close)], ['Purchases', rupees(buy * 360)], ['Sales', rupees(sale * 360)],
        ['Average debtors', rupees(c * sale)], ['Average creditors', rupees(p * buy)],
      ])],
      conventions: [Y360, 'Use the average stock. Debtors go with sales, creditors with purchases, and stock with the cost of goods sold.'],
      hints: ['The cost of goods sold is not printed. Which three figures give it?'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(open)} + ${rupees(buy * 360)} − ${rupees(close)} = ${rupees(daily * 360)}` },
        { title: 'Days in store', text: `Average stock ${rupees(mean)} ÷ ${rupees(daily)} a day = ${days(s)}` },
        { title: 'Days to collect', text: `${rupees(c * sale)} ÷ ${rupees(sale)} a day = ${days(c)}` },
        { title: 'Days to pay', text: `${rupees(p * buy)} ÷ ${rupees(buy)} a day = ${days(p)}` },
        { title: 'Cash cycle', text: `${s} + ${c} − ${p} = ${days(answer)}` },
      ],
      explanation: 'A trader has no material store and no production, so the cycle has only three periods.',
      answer,
      errors: [
        err(close / daily + c - p, 'Used the stock at the end of the year.', 'The question asks for the average stock.', true),
        err(open / daily + c - p, 'Used the stock at the start of the year.', 'The question asks for the average stock.'),
        err(mean / sale + c - p, 'Compared stock with sales.', 'Stock is held at cost, so its base is the cost of goods sold.'),
        err(s + c, 'Stopped at the operating cycle.', 'The suppliers’ credit has to come off.'),
        err(mean / buy + c - p, 'Compared stock with purchases.', 'Goods leave the stock when they are sold.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, p] = [val(q, 'Stock at the start'), val(q, 'Stock at the end'), val(q, 'Purchases')];
    return periodOf((a + b) / 2, a + p - b, 360) + periodOf(val(q, 'Average debtors'), val(q, 'Sales'), 360) - periodOf(val(q, 'Average creditors'), p, 360);
  },
});

// ---------------------------------------------------------------- c5: how much to keep

const planReturn = figureTemplate({
  id: 'F22.return-under-a-policy',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const fixed = rng.step(20, 50, 5) * 1_00_000;
    const cas = rng.shuffle([rng.step(10, 14, 1), rng.step(18, 23, 1), rng.step(28, 36, 1)]).map((x) => x * 1_00_000) as [number, number, number];
    const profit = rng.step(6, 12, 1) * 1_00_000;
    const kind = rng.pick(['aggressive', 'conservative', 'moderate'] as const);
    const sorted = [...cas].sort((a, b) => a - b);
    const ca = sorted[kind === 'aggressive' ? 0 : kind === 'moderate' ? 1 : 2] as number;
    const others = sorted.filter((x) => x !== ca) as [number, number];
    const r = (x: number) => (profit / (fixed + x)) * 100;
    const name = 'PQR'[cas.indexOf(ca)] as string;
    return {
      text: `${f} can run the same sales on three levels of current assets. Operating profit is ${rupees(profit)} under each plan. What return on total assets does the ${kind} plan give?`,
      tables: [table(['Plan', 'Fixed assets', 'Current assets'], cas.map((x, i) => [`Plan ${'PQR'[i]}`, rupees(fixed), rupees(x)]))],
      conventions: ['Return on total assets is operating profit as a percentage of fixed and current assets together.'],
      hints: ['Does a cautious manager keep more current assets, or fewer?'],
      working: [
        { title: 'The plan', text: `Plan ${name}, with ${kind === 'moderate' ? 'the middle level of' : kind === 'aggressive' ? 'the lowest' : 'the highest'} current assets, is the ${kind} one.` },
        { title: 'Total assets', text: `${rupees(fixed)} + ${rupees(ca)} = ${rupees(fixed + ca)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(fixed + ca)} = ${pctText(r(ca))}` },
      ],
      explanation: 'The profit is the same, so the plan with fewer assets shows the higher return. It also runs a higher risk of being short of stock or cash.',
      answer: r(ca),
      errors: [
        err(r(others[kind === 'aggressive' ? 1 : 0]), 'Took the wrong plan.', 'A conservative plan has the most current assets, and an aggressive one the fewest.', true),
        err(r(others[kind === 'aggressive' ? 0 : 1]), 'Took another of the three plans.', 'Put the plans in order of current assets first.'),
        err((profit / fixed) * 100, 'Divided by the fixed assets only.', 'Current assets have to be financed too.'),
        err((profit / ca) * 100, 'Divided by the current assets only.', 'The question asks for the return on total assets.'),
      ],
    };
  },
  check: (q) => {
    const kind = /the (\w+) plan give/.exec(q.prompt.text)?.[1];
    const v = [0, 1, 2].map((i) => at(q, i, 2)).sort((a, b) => a - b);
    return (amounts(q)[0]! / (at(q, 0, 1) + v[kind === 'aggressive' ? 0 : kind === 'moderate' ? 1 : 2]!)) * 100;
  },
});

const shifted = figureTemplate({
  id: 'F22.return-after-moving-assets',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const [fixed, current] = [rng.step(30, 80, 5), rng.step(20, 60, 5)];
    const [hi, lo] = [rng.int(14, 22), rng.int(3, 8)];
    const move = rng.step(5, 15, 5);
    const to = rng.pick(['fixed', 'current'] as const);
    if (current - move < 10) return null;
    const s = to === 'fixed' ? move : -move;
    const all = fixed + current;
    const before = (fixed * hi + current * lo) / all;
    const answer = ((fixed + s) * hi + (current - s) * lo) / all;
    const L = 1_00_000;
    return {
      text: `${f} has fixed assets of ${rupees(fixed * L)}, which earn ${hi}% a year, and current assets of ${rupees(current * L)}, which earn ${lo}%. It decides to move ${rupees(move * L)} from ${to === 'fixed' ? 'current assets to fixed assets' : 'fixed assets to current assets'}. What will its return on total assets be?`,
      conventions: ['Both kinds of assets go on earning at the same rates.'],
      hints: ['Total assets do not change. Only the mix does.'],
      working: [
        { title: 'Assets after the move', text: `Fixed ${rupees((fixed + s) * L)}, current ${rupees((current - s) * L)}, total ${rupees(all * L)}` },
        { title: 'Income', text: `${rupees((fixed + s) * hi * 1000)} + ${rupees((current - s) * lo * 1000)} = ${rupees(answer * all * 1000)}` },
        { title: 'Return', text: `${rupees(answer * all * 1000)} ÷ ${rupees(all * L)} = ${pctText(answer)}, against ${pctText(before)} before` },
      ],
      explanation: to === 'fixed'
        ? 'Return rises, as fixed assets earn more. Risk rises too, as fewer current assets stand behind the same current liabilities.'
        : 'Return falls, as current assets earn less. Risk falls too, as more current assets stand behind the same current liabilities.',
      answer,
      errors: [
        err(((fixed - s) * hi + (current + s) * lo) / all, 'Moved the money the wrong way.', `The company is moving into ${to} assets.`, true),
        err(before, 'Gave the return before the move.', 'The mix of assets has changed.'),
        err((hi + lo) / 2, 'Took a plain average of the two rates.', 'Each rate has to be weighted by its own assets.'),
        err(((fixed + s) * hi + (current - s) * lo) / (all + move), 'Added the sum moved to total assets.', 'The money only changes its place.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, m] = amounts(q) as [number, number, number];
    const [h, l] = percents(q) as [number, number];
    const s = /to fixed assets\./.test(q.prompt.text) ? m : -m;
    return ((a + s) * h + (b - s) * l) / (a + b);
  },
});

const ownersReturn = figureTemplate({
  id: 'F22.owners-return-under-a-policy',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const L = 1_00_000;
    const [fixed, sales] = [rng.step(40, 80, 10), rng.step(100, 200, 20)];
    const share = rng.pick([30, 40, 50, 60]);
    const ca = (sales * share) / 100;
    const total = fixed + ca;
    const [rate, tax, margin] = [rng.pick([8, 10, 12]), rng.pick([25, 30]), rng.pick([12, 14, 15])];
    const ebit = (sales * margin) / 100;
    const half = total / 2;
    const interest = (half * rate) / 100;
    const pat = ((ebit - interest) * (100 - tax)) / 100;
    const pc = (x: number, y: number) => (x / y) * 100;
    // Leave out a return that lies on the edge between two tenths.
    const edge = Math.abs(((pc(pat, half) * 10) % 1) - 0.5) < 0.01;
    if (!whole(half * L, interest * L, pat * L) || pat <= 0 || edge) return null;
    return {
      text: `${f} has fixed assets of ${rupees(fixed * L)} and expects sales of ${rupees(sales * L)}. It plans to keep current assets equal to ${share}% of sales. Operating profit is ${margin}% of sales. Half of all assets are financed by loans at ${rate}%, and the rest by the owners. The tax rate is ${tax}%. What return do the owners earn on their funds after tax?`,
      hints: ['Total assets come first, for they fix both the loan and the owners’ funds.'],
      working: [
        { title: 'Total assets', text: `${rupees(fixed * L)} + ${share}% of ${rupees(sales * L)} = ${rupees(total * L)}` },
        { title: 'Loans and owners’ funds', text: `Half each: ${rupees(half * L)}` },
        { title: 'Profit after tax', text: `(${rupees(ebit * L)} − ${rupees(interest * L)}) × ${100 - tax}% = ${rupees(pat * L)}` },
        { title: 'Return', text: `${rupees(pat * L)} ÷ ${rupees(half * L)} = ${pctText(pc(pat, half))}` },
      ],
      explanation: 'With a higher level of current assets, sales and operating profit would be the same, but loans, interest and owners’ funds would all be larger. The owners’ return would then be lower.',
      answer: pc(pat, half),
      errors: [
        err(pc(ebit - interest, half), 'Left out the tax.', 'The question asks for the return after tax.', true),
        err(pc((ebit * (100 - tax)) / 100, half), 'Left out the interest.', 'Interest is paid before the owners earn anything.'),
        err(pc(pat, total), 'Divided by total assets.', 'The owners have put in only half of them.'),
        err(pc(((ebit - (total * rate) / 100) * (100 - tax)) / 100, half), 'Took interest on all the assets.', 'Only half of them are financed by loans.'),
      ],
    };
  },
  check: (q) => {
    const [fixed, sales] = amounts(q) as [number, number];
    const [share, margin, rate, tax] = percents(q) as [number, number, number, number];
    const own = (fixed + (sales * share) / 100) / 2;
    return ((((sales * margin) / 100 - (own * rate) / 100) * (1 - tax / 100)) / own) * 100;
  },
});

// ---------------------------------------------------------------- c6: how to finance it

const ratioAfter = figureTemplate({
  id: 'F22.current-ratio-after-new-finance',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const f = pickCompany(rng);
    const [ca, cl, x] = [rng.step(16, 40, 2), rng.step(8, 18, 1), rng.step(2, 6, 1)];
    if (ca / cl < 1.3 || ca / cl > 2.8) return null;
    const kind = rng.pick(['repay', 'stock', 'long'] as const);
    const L = 1_00_000;
    const [a, b] = kind === 'repay' ? [ca, cl + x] : kind === 'stock' ? [ca + x, cl + x] : [ca + x, cl];
    const act = {
      repay: `It takes a short-term bank loan of ${rupees(x * L)} and uses it to repay a long-term loan.`,
      stock: `It takes a short-term bank loan of ${rupees(x * L)} and buys more stock with it.`,
      long: `It issues debentures of ${rupees(x * L)}, due after eight years, and buys more stock with the money.`,
    }[kind];
    return {
      text: `${f} has current assets of ${rupees(ca * L)} and current liabilities of ${rupees(cl * L)}. ${act} What is its current ratio now?`,
      hints: ['Ask what happens to current assets, and then what happens to current liabilities.'],
      working: [
        { title: 'Current assets', text: a === ca ? `No change: ${rupees(a * L)}` : `${rupees(ca * L)} + ${rupees(x * L)} = ${rupees(a * L)}` },
        { title: 'Current liabilities', text: b === cl ? `No change: ${rupees(b * L)}` : `${rupees(cl * L)} + ${rupees(x * L)} = ${rupees(b * L)}` },
        { title: 'Current ratio', text: `${rupees(a * L)} ÷ ${rupees(b * L)} = ${toDecimals(a / b, 2)}:1` },
      ],
      explanation: {
        repay: `The ratio falls from ${toDecimals(ca / cl, 2)}:1. The company has more to repay soon, and no more current assets to do it with.`,
        stock: `The ratio falls from ${toDecimals(ca / cl, 2)}:1. Adding the same sum to both sides pulls a ratio above 1 down towards 1.`,
        long: `The ratio rises from ${toDecimals(ca / cl, 2)}:1. Long-term money now stands behind part of the current assets, which is the cautious way.`,
      }[kind],
      answer: a / b,
      errors: [
        err(kind === 'long' ? (ca + x) / (cl + x) : kind === 'stock' ? ca / (cl + x) : (ca + x) / (cl + x), kind === 'long' ? 'Took the debentures as a current liability.' : kind === 'stock' ? 'Left out the new stock.' : 'Added the loan to current assets.', kind === 'long' ? 'They fall due after eight years.' : kind === 'stock' ? 'The money was spent on a current asset.' : 'The money went out again to repay the old loan.', true),
        err(ca / cl, 'Gave the ratio before the change.', 'The loan or the stock has changed it.'),
        err(kind === 'long' ? ca / (cl + x) : (ca + x) / cl, kind === 'long' ? 'Added the sum to the wrong side.' : 'Left the new loan out of current liabilities.', kind === 'long' ? 'The stock rises, and the debt is long-term.' : 'A short-term loan is a current liability.'),
        err((ca - x) / cl, 'Took the sum off current assets.', 'Current assets have not fallen.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, x] = amounts(q) as [number, number, number];
    return (a + (/more stock/.test(q.prompt.text) ? x : 0)) / (b + (/short-term bank/.test(q.prompt.text) ? x : 0));
  },
});

interface Season { firm: string; fixed: number; base: number; extra: number; n: number; long: number; short: number }
const season = (rng: Rng): Season => ({
  firm: pickCompany(rng), fixed: rng.step(30, 60, 5) * 1_00_000, base: rng.step(10, 25, 1) * 1_00_000, extra: rng.step(6, 18, 2) * 1_00_000, n: rng.int(3, 6),
  long: rng.pick([11, 12, 13]), short: rng.pick([8, 9, 10]),
});

const matching = figureTemplate({
  id: 'F22.yearly-interest-of-a-matched-plan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { firm, fixed, base, extra, n, long, short } = season(rng);
    const a = ((fixed + base) * long) / 100;
    const b = (extra * short * n) / 1200;
    if (!whole(a, b)) return null;
    return {
      text: `${firm} has fixed assets of ${rupees(fixed)} and needs current assets of ${rupees(base)} all through the year. For ${n} months of the season it needs ${rupees(extra)} more. Long-term funds cost ${long}% a year and short-term loans ${short}%. What does its finance cost in a year if each source matches the life of what it pays for?`,
      conventions: ['A short-term loan is taken only for the months in which it is needed.', 'Take the cost of all long-term funds at the one rate given.'],
      hints: ['Which assets are there all the year round?'],
      working: [
        { title: 'Long-term funds', text: `(${rupees(fixed)} + ${rupees(base)}) × ${long}% = ${rupees(a)}` },
        { title: 'Short-term loan', text: `${rupees(extra)} × ${short}% × ${n} ÷ 12 = ${rupees(b)}` },
        { title: 'Yearly cost', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
      ],
      explanation: 'Under the matching, or hedging, plan, long-term funds pay for fixed assets and for the permanent part of current assets. Short-term loans pay for the seasonal part alone.',
      answer: a + b,
      errors: [
        err((fixed * long) / 100 + (base * short) / 100 + b, 'Took all current assets as a short-term need.', `${rupees(base)} is needed all the year round, so it calls for long-term funds.`, true),
        err(a + (extra * short) / 100, 'Charged the seasonal loan for the whole year.', `It is needed for ${n} months only.`),
        err(((fixed + base + extra) * long) / 100, 'Financed everything with long-term funds.', 'That is the conservative plan.'),
        err(a, 'Left out the seasonal need.', `The company needs ${rupees(extra)} more for ${n} months.`),
      ],
    };
  },
  check: (q) => {
    const [f, b, x] = amounts(q) as [number, number, number];
    const [l, s] = percents(q) as [number, number];
    return ((f + b) * l) / 100 + ((x * s) / 100) * (grab(q, /For (\d+) months/) / 12);
  },
});

const caution = figureTemplate({
  id: 'F22.price-of-a-cautious-plan',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { firm, extra, n, long, short } = season(rng);
    const idle = rng.pick([4, 5, 6]);
    const cost = (extra * long) / 100;
    const earned = (extra * idle * (12 - n)) / 1200;
    const loan = (extra * short * n) / 1200;
    const answer = cost - earned - loan;
    if (!whole(cost, earned, loan, answer)) return null;
    return {
      text: `${firm} needs ${rupees(extra)} for ${n} months of each year, on top of its permanent assets. It can take a bank loan at ${short}% a year for those months only, or raise the sum for good from long-term sources at ${long}%. In the idle months it can put the long-term money in deposits at ${idle}%. By how much does the long-term plan cost more in a year?`,
      hints: ['The long-term money costs interest for twelve months.', 'What does it bring in while it is idle?'],
      working: [
        { title: 'Long-term funds', text: `${rupees(extra)} × ${long}% = ${rupees(cost)}` },
        { title: 'Less income in the idle months', text: `${rupees(extra)} × ${idle}% × ${12 - n} ÷ 12 = ${rupees(earned)}` },
        { title: 'Bank loan', text: `${rupees(extra)} × ${short}% × ${n} ÷ 12 = ${rupees(loan)}` },
        { title: 'Extra cost', text: `${rupees(cost)} − ${rupees(earned)} − ${rupees(loan)} = ${rupees(answer)}` },
      ],
      explanation: `The company pays ${rupees(answer)} a year for safety: it never depends on the bank to renew the loan, and its rate is fixed.`,
      answer,
      errors: [
        err(cost - loan, 'Left out the income of the idle months.', `The money earns ${idle}% while it is not needed.`, true),
        err(cost - earned, 'Gave the whole net cost of the long-term plan.', 'The question asks for the difference from the bank loan.'),
        err((extra * (long - short)) / 100, 'Compared the two rates for a full year.', `The bank loan runs for ${n} months only.`),
        err(cost + earned - loan, 'Added the income to the cost.', 'Income from deposits lowers the cost.'),
        err(cost - (extra * idle) / 100 - loan, 'Took income for the whole year.', `The money is in use for ${n} months.`),
      ],
    };
  },
  check: (q) => {
    const x = amounts(q)[0]!;
    const [s, l, i] = percents(q) as [number, number, number];
    const n = grab(q, /for (\d+) months/);
    return (x * (l * 12 - i * (12 - n) - s * n)) / 1200;
  },
});

const aggressive = figureTemplate({
  id: 'F22.short-term-loan-in-the-season',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { firm, fixed, base, extra } = season(rng);
    const k = rng.pick([20, 40, 50, 60]);
    const part = (base * k) / 100;
    const answer = base - part + extra;
    const trade = rng.step(2, 5, 1) * 1_00_000;
    const loan = answer - trade;
    if (!whole(part) || loan <= 2_00_000) return null;
    return {
      text: `${firm} follows an aggressive plan of finance. Long-term funds pay for its fixed assets of ${rupees(fixed)} and for ${k}% of its permanent current assets of ${rupees(base)}. In the season it needs ${rupees(extra)} more. Suppliers give credit of ${rupees(trade)} at all times. How large a short-term bank loan does it need in the season?`,
      hints: ['Add up all the assets of the season. What do long-term funds and suppliers pay for?'],
      working: [
        { title: 'Permanent current assets not covered', text: `${rupees(base)} × ${100 - k}% = ${rupees(base - part)}` },
        { title: 'Short-term funds needed', text: `${rupees(base - part)} + ${rupees(extra)} = ${rupees(answer)}` },
        { title: 'Bank loan', text: `${rupees(answer)} − ${rupees(trade)} = ${rupees(loan)}` },
      ],
      explanation: 'Part of a permanent need now rests on loans that must be renewed again and again. That is cheaper while short-term rates are lower, and riskier.',
      answer: loan,
      errors: [
        err(answer, 'Left out the credit from suppliers.', 'It is a short-term source as well, so the bank has less to lend.', true),
        err(part + extra - trade, `Took the ${k}% as the part not covered.`, 'That is the part which long-term funds pay for.'),
        err(extra - trade > 0 ? extra - trade : extra, 'Financed only the seasonal part by short-term funds.', 'Under this plan a part of the permanent current assets rests on them too.'),
        err(base + extra - trade, 'Put all current assets on short-term funds.', `Long-term funds pay for ${k}% of the permanent part.`),
      ],
    };
  },
  check: (q) => {
    const [, b, x, t] = amounts(q) as [number, number, number, number];
    return b * (1 - percents(q)[0]! / 100) + x - t;
  },
});

export const figureTemplates: Template[] = [
  fromRatio, permanent, materialDays, goodsDays, gross, cashCycle, turns, fromCycle, freed, target, traderCycle, planReturn, shifted, ownersReturn, ratioAfter, matching, caution, aggressive,
].map((t) => twoMarks(t));
