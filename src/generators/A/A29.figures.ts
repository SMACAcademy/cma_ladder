/** A29 figure templates: accrual profit, prudence, cost of assets, income of the year, and the effect of a wrong class on two years. */
import type { Template } from '../api';
import { amounts, err, figureTemplate, grab, percents, rupees as r, RUPEES, val } from '../C/costing.shared';
import { firstDay, list, monthsBetween, pickTrader, twoMarks, whole } from './A29.shared';

const round = (x: number) => Math.round(x);

// ---------------------------------------------------------------- c2

const accrual = figureTemplate({
  id: 'A29.from-cash-surplus-to-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const surplus = rng.step(2_00_000, 4_00_000, 1000);
    const [d0, d1] = [rng.step(20_000, 90_000, 1000), rng.step(20_000, 90_000, 1000)];
    const [k0, k1] = [rng.step(10_000, 50_000, 1000), rng.step(10_000, 50_000, 1000)];
    const ahead = rng.step(6000, 20_000, 1000);
    if (Math.abs(d1 - d0) < 8000 || Math.abs(k1 - k0) < 8000) return null;
    const answer = surplus + d1 - d0 - (k1 - k0) + ahead;
    return {
      text: `${pickTrader(rng)} repairs machines for others. In the year to 31 March 2026 it received ${r(surplus)} more from customers than it paid for expenses. The owner calls this the profit. What is the profit on the accrual basis?`,
      tables: list('Balances', [['Customers owed on 1 April 2025', d0], ['Customers owed on 31 March 2026', d1], ['Unpaid expenses on 1 April 2025', k0], ['Unpaid expenses on 31 March 2026', k1], ['Rent paid for April 2026', ahead]]),
      conventions: ['There was no stock, and no rent had been paid in advance on 1 April 2025. Leave out depreciation.'],
      hints: ['Ask for each balance whether the year earned more or less than it received, and used more or less than it paid.'],
      working: [
        { title: 'Income', text: `Debts of customers changed from ${r(d0)} to ${r(d1)}: ${d1 > d0 ? 'add' : 'deduct'} ${r(Math.abs(d1 - d0))}` },
        { title: 'Unpaid expenses', text: `They changed from ${r(k0)} to ${r(k1)}: ${k1 > k0 ? 'deduct' : 'add'} ${r(Math.abs(k1 - k0))}` },
        { title: 'Rent', text: `${r(ahead)} belongs to the next year: add` },
        { title: 'Profit', text: r(answer) },
      ],
      explanation: 'The balances at the start belong to last year, and those at the end belong to this year.',
      answer,
      errors: [
        err(surplus + d1 - k1 + ahead, 'Left out the balances at the start.', 'Money for work of last year is in the receipts, and old bills are in the payments.', true),
        err(surplus, 'Took the surplus of cash for the profit.', 'It mixes the years.'),
        err(surplus + d1 - d0 - (k1 - k0) - ahead, 'Deducted the rent of the next year.', 'It was paid but not used, so it is no expense of this year.'),
        err(surplus - (d1 - d0) + (k1 - k0) + ahead, 'Adjusted customers and unpaid expenses the wrong way round.', 'A larger debt of customers means that more was earned than received.'),
        err(surplus + d1 - d0 + (k1 - k0) + ahead, 'Adjusted the unpaid expenses the wrong way round.', 'A rise in unpaid bills means that more was used than paid.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + val(q, 'Customers owed on 31 March 2026') + val(q, 'Unpaid expenses on 1 April 2025') + val(q, 'Rent paid for April 2026') - val(q, 'Customers owed on 1 April 2025') - val(q, 'Unpaid expenses on 31 March 2026'),
});

// ---------------------------------------------------------------- c3

const prudence = figureTemplate({
  id: 'A29.profit-after-prudence',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const draft = rng.step(6_00_000, 12_00_000, 10_000);
    const [cost1, cost2] = [rng.step(80_000, 2_00_000, 5000), rng.step(80_000, 2_00_000, 5000)];
    const [fall, rise] = [rng.step(12_000, 40_000, 2000), rng.step(12_000, 40_000, 2000)];
    const [lose, win] = [rng.step(50_000, 1_20_000, 5000), rng.step(40_000, 1_50_000, 5000)];
    if (Math.abs(lose - win) < 10_000 || Math.abs(fall - rise) < 6000) return null;
    const claim = lose + rng.step(30_000, 80_000, 10_000);
    const answer = draft - fall - lose;
    const mixed = [err(answer + win, 'Added the income that is hoped for.', 'A claim that has not been settled is not yet a realised gain.', true), err(answer + rise, 'Added the gain on the second group of stock.', 'It is earned only when the goods are sold.')];
    const low = [err(draft - fall - claim, 'Provided for the whole claim.', 'The provision is the best estimate of what will be paid.'), err(answer - rise, 'Deducted the difference on the second group too.', 'These goods can be sold above their cost, so nothing is lost.')];
    return {
      text: `The draft accounts of a company show a profit of ${r(draft)}. All stock stands there at cost. The table shows what is known when the accounts are completed. A customer claims ${r(claim)} in court, and the lawyers expect that the company will probably have to pay ${r(lose)}. In another case the company will probably receive ${r(win)}. What is the profit after all these facts have been considered?`,
      tables: [{ head: ['Stock', 'Cost', 'Net realisable value'], rows: [['First group', r(cost1), r(cost1 - fall)], ['Second group', r(cost2), r(cost2 + rise)]] }],
      conventions: ['The lower of cost and net realisable value is applied to each group by itself. Ignore tax.'],
      hints: ['Likely losses are counted now, and likely gains wait.'],
      working: [
        { title: 'Stock', text: `First group: ${r(cost1)} − ${r(cost1 - fall)} = ${r(fall)} less. The second group stays at cost.` },
        { title: 'Court cases', text: `Provision of ${r(lose)}. The gain of ${r(win)} is not entered.` },
        { title: 'Profit', text: `${r(draft)} − ${r(fall)} − ${r(lose)} = ${r(answer)}` },
      ],
      explanation: 'Prudence does not treat both directions alike. A probable payment is provided for, and a probable receipt waits.',
      answer,
      errors: rng.bool() ? [...mixed, ...low] : [mixed[0]!, ...low, err(draft - lose, 'Left the stock at cost.', 'The first group will bring less than it cost.')],
    };
  },
  check(q) {
    const lost = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, row) => s + Math.max(0, val(q, row[0] ?? '', 1) - val(q, row[0] ?? '', 2)), 0);
    return (amounts(q)[0] as number) - lost - grab(q, /have to pay ₹ ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c4

const delivered = figureTemplate({
  id: 'A29.cost-of-a-machine-in-place',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const listed = rng.step(4_00_000, 9_00_000, 20_000);
    const off = rng.pick([5, 10]);
    const net = (listed * (100 - off)) / 100;
    const tax = (net * 18) / 100;
    const [freight, base, course] = [rng.step(8000, 24_000, 1000), rng.step(15_000, 45_000, 1000), rng.step(10_000, 30_000, 1000)];
    const answer = net + freight + base;
    if (!whole(net, tax) || Math.abs(freight - base) < 4000) return null;
    const above = [err(answer + tax, 'Added the GST.', 'The company gets it back as a credit, so it is no cost.', true), err(answer + course, 'Added the course for the workers.', 'AS 10 keeps staff training out of the cost of an asset.')];
    const below = [err(net + freight, 'Left out the foundation.', 'The machine cannot run without it.'), err(net, 'Took the price only.', 'Freight and foundation bring the machine to its place and make it ready.')];
    return {
      text: `A company buys a machine with a list price of ${r(listed)}. The maker allows a trade discount of ${off}% and adds GST of ${r(tax)}, for which the company gets full input tax credit. Freight is ${r(freight)}. A special foundation costs ${r(base)}, and a course for the workers costs ${r(course)}. At what cost does the company enter the machine under AS 10?`,
      hints: ['Which of the amounts were needed to get the machine ready, and which come back?'],
      working: [
        { title: 'Price', text: `${r(listed)} less ${off}% = ${r(net)}` },
        { title: 'Cost', text: `${r(net)} + ${r(freight)} + ${r(base)} = ${r(answer)}` },
      ],
      explanation: 'Tax that comes back and the course for the workers stay out.',
      answer,
      errors: rng.bool() ? [...above, below[0]!] : [above[0]!, ...below],
    };
  },
  check(q) {
    const [listed, , freight, base] = amounts(q) as [number, number, number, number];
    return listed - (listed * (percents(q)[0] as number)) / 100 + freight + base;
  },
});

const built = figureTemplate({
  id: 'A29.cost-of-a-self-built-store',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [goods, spoilt, wages, plans, huts] = [rng.step(4_00_000, 8_00_000, 5000), rng.step(15_000, 45_000, 1000), rng.step(1_50_000, 3_00_000, 5000), rng.step(20_000, 50_000, 1000), rng.step(20_000, 45_000, 1000)];
    const [back, office, feast] = [rng.step(4000, 14_000, 1000), rng.step(30_000, 70_000, 1000), rng.step(12_000, 28_000, 1000)];
    const answer = goods - spoilt + wages + plans + huts - back;
    if (Math.abs(spoilt - back) < 3000) return null;
    const above = [err(answer + spoilt, 'Left the ruined material in the cost.', 'The flood gave nothing to the building. The loss is an expense.', true), err(answer + office, 'Added a share of the general office costs.', 'They would have arisen without the building too.'), err(answer + feast, 'Added the opening ceremony.', 'The building was ready before it.')];
    const below = [err(answer - huts + back, 'Left out the huts.', 'They were needed for the building work, and only their price on sale came back.'), err(answer - wages, 'Left out the wages of the own workers.', 'Their work went into the building.'), err(answer - plans, 'Left out the plans.', 'No building without plans: the fee is a direct cost.')];
    const [one, two] = rng.shuffle(below) as [(typeof below)[number], (typeof below)[number]];
    return {
      text: 'A company has built a store with its own workers. It follows AS 10. The table shows the amounts of the year. Material is given with everything that was bought for the store. What is the cost of the store?',
      tables: list('Item', [['Material for the store', goods], ['Part of this material ruined by a flood', spoilt], ['Wages of the workers on the site', wages], ['Fee for the plans', plans], ['Huts on the site, taken down later', huts], ['Received for the huts', back], ['Share of general office costs', office], ['Opening ceremony', feast]]),
      hints: ['Take what was needed to build the store. Leave out accidents, general costs and parties.'],
      working: [
        { title: 'Material used', text: `${r(goods)} − ${r(spoilt)} = ${r(goods - spoilt)}` },
        { title: 'Huts', text: `${r(huts)} − ${r(back)} = ${r(huts - back)}` },
        { title: 'Cost of the store', text: `${r(goods - spoilt)} + ${r(wages)} + ${r(plans)} + ${r(huts - back)} = ${r(answer)}` },
      ],
      explanation: 'The ruined material, the office costs and the ceremony are expenses of the year.',
      answer,
      errors: rng.bool() ? [above[0]!, above[1]!, above[2]!, one] : [above[0]!, one, two],
    };
  },
  check(q) {
    const total = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, row) => s + val(q, row[0] ?? ''), 0);
    return total - 2 * (val(q, 'Part of this material ruined by a flood') + val(q, 'Received for the huts')) - val(q, 'Share of general office costs') - val(q, 'Opening ceremony');
  },
});

const replaced = figureTemplate({
  id: 'A29.asset-after-a-part-is-replaced',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([10, 12, 15]);
    const used = rng.int(4, life - 4);
    const unit = life * 1000;
    const [part, whole0] = [unit * rng.int(12, 24), unit * rng.int(50, 90)];
    const fresh = part + rng.step(20_000, 1_20_000, 10_000);
    const left = (x: number) => (x * (life - used)) / life;
    const answer = left(whole0 - part) + fresh;
    return {
      text: `A company bought a ship’s crane on 1 April ${2026 - used} for ${r(whole0)}. Its motor made up ${r(part)} of this cost. All parts are written off by the straight-line method over ${life} years, with no residual value. On 1 April 2026 a new motor for ${r(fresh)} takes the place of the old one, which is worth nothing. The company follows AS 10. At what amount does the crane stand in the books after the exchange?`,
      hints: ['How much of the old motor is still in the books?'],
      working: [
        { title: 'Crane before the exchange', text: `${used} of ${life} years are written off. Carrying amount: ${r(whole0)} × ${life - used}/${life} = ${r(left(whole0))}` },
        { title: 'Old motor', text: `${r(part)} × ${life - used}/${life} = ${r(left(part))}, taken out as a loss` },
        { title: 'After the exchange', text: `${r(left(whole0))} − ${r(left(part))} + ${r(fresh)} = ${r(answer)}` },
      ],
      explanation: `The new motor is an asset, and the ${r(left(part))} left of the old one is charged to profit.`,
      answer,
      errors: [
        err(left(whole0) + fresh, 'Left the old motor in the books.', 'It has been scrapped, so its carrying amount has to go.', true),
        ...(rng.bool()
          ? [err(whole0 - part + fresh, 'Forgot the depreciation of the crane.', `${used} years of use have been written off.`), err(left(whole0) - part + fresh, 'Took the old motor out at its full cost.', 'A part of its cost has already been written off.')]
          : [err(left(whole0), 'Charged the new motor as a repair.', 'A significant part with a life of its own is an asset under AS 10.'), err(left(whole0 - part), 'Took the old motor out and left the new one out.', 'The new motor is a part of the crane now.')]),
      ],
    };
  },
  check(q) {
    const [cost, part, fresh] = amounts(q) as [number, number, number];
    const life = grab(q, /over (\d+) years/);
    const used = 2026 - Number(/1 April (20\d\d) for/.exec(q.prompt.text)?.[1]);
    return cost - part - ((cost - part) / life) * used + fresh;
  },
});

const launch = figureTemplate({
  id: 'A29.charge-of-the-launch-year',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const months = rng.pick([3, 4, 6, 8, 9]);
    const life = rng.pick([5, 8, 10]);
    const yearly = rng.step(48_000, 1_44_000, 12_000);
    const [test, samples] = [rng.step(16_000, 40_000, 1000), rng.step(3000, 12_000, 1000)];
    const price = yearly * life - test + samples;
    const [search, ads, course] = [rng.step(60_000, 1_50_000, 5000), rng.step(90_000, 2_40_000, 6000), rng.step(12_000, 36_000, 2000)];
    const worn = (yearly * months) / 12;
    const rest = search + ads + course;
    const answer = rest + worn;
    const more = [err(rest + yearly, 'Charged depreciation for a full year.', `The machine was ready for ${months} months of the year.`), err(answer + test - samples, 'Charged the test run as an expense as well.', 'Testing a new machine is part of its cost, less what the samples bring.')];
    const less = [err(answer - course, 'Added the course to the cost of the machine.', 'Under AS 10, training is an expense.'), err(answer - search, 'Carried the research forward.', 'Under AS 26, research is charged at once.'), err(rest, 'Forgot the depreciation.', 'The machine was in use during a part of the year.')];
    const picked = rng.shuffle(less).slice(0, 2);
    return {
      text: `A company brings out a new product. The table shows its spending in the year to 31 March 2026. The machine was ready for use on ${firstDay(months, 2025)} and will last ${life} years with no residual value. Samples made during the test run were sold for ${r(samples)}. The company follows AS 10 and AS 26. How much of all this is charged to the profit of the year?`,
      tables: list('Spending', [['Research before the product was planned', search], ['Machine', price], ['Test run of the machine', test], ['Course for the workers', course], ['Advertising of the new product', ads]]),
      conventions: ['Straight-line method, by months.'],
      hints: ['Sort the items first: which belong to the machine? Only depreciation of them is charged.'],
      working: [
        { title: 'Expenses at once', text: `${r(search)} + ${r(course)} + ${r(ads)} = ${r(rest)}` },
        { title: 'Cost of the machine', text: `${r(price)} + ${r(test)} − ${r(samples)} = ${r(yearly * life)}` },
        { title: 'Depreciation', text: `${r(yearly * life)} ÷ ${life} × ${months}/12 = ${r(worn)}` },
        { title: 'Charge of the year', text: `${r(rest)} + ${r(worn)} = ${r(answer)}` },
      ],
      explanation: 'Research, training and advertising give no asset that the company controls. The machine is charged by degrees.',
      answer,
      errors: [err(round(answer - (2 * ads) / 3), 'Spread the advertising over three years.', 'Under AS 26, advertising is charged when it is incurred.', true), ...(rng.bool() ? more : [more[0]!, picked[0]!]), picked[1]!],
    };
  },
  check(q) {
    const cost = val(q, 'Machine') + val(q, 'Test run of the machine') - (amounts(q)[0] as number);
    const on = /ready for use on (\d+ [A-Z][a-z]+ 20\d\d)/.exec(q.prompt.text)?.[1] ?? '';
    const part = monthsBetween(on, '1 April 2026') / (12 * grab(q, /last (\d+) years/));
    return val(q, 'Research before the product was planned') + val(q, 'Course for the workers') + val(q, 'Advertising of the new product') + cost * part;
  },
});

// ---------------------------------------------------------------- c5

const income = figureTemplate({
  id: 'A29.sales-income-behind-the-receipts',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [cash, now, old, ahead, loan, van, owed] = [rng.step(2_00_000, 4_00_000, 5000), rng.step(1_50_000, 3_00_000, 5000), rng.step(20_000, 60_000, 1000), rng.step(15_000, 50_000, 1000), rng.step(1_00_000, 2_00_000, 10_000), rng.step(40_000, 90_000, 5000), rng.step(25_000, 70_000, 1000)];
    if (Math.abs(old - ahead) < 4000 || Math.abs(owed - old) < 4000 || Math.abs(owed - ahead) < 4000 || Math.abs(owed - old - ahead) < 5000) return null;
    const answer = cash + now + owed;
    const above = [err(answer + old, 'Added the payments for last year’s sales.', 'These sales were an income of last year.'), err(answer + ahead, 'Added the advance.', 'The goods are still owed to the customers.'), err(answer + van, 'Added the price of the old van.', 'The van was an asset and not a part of the goods for sale.')];
    const below = [err(cash + now, 'Forgot the sales that are not yet paid.', 'Goods have been delivered, so the income is earned.'), err(now + owed, 'Left out the cash sales.', 'Goods sold for cash are sales as well.')];
    return {
      text: `The table shows all the money that ${pickTrader(rng)} received in the year to 31 March 2026. On that day customers still owe ${r(owed)} for goods delivered during the year. What is the income from sales for the year?`,
      tables: list('Received', [['Cash sales', cash], ['From customers for sales of this year', now], ['From customers for sales of last year', old], ['Advance for goods to be sent in May 2026', ahead], ['Loan from a bank', loan], ['Price of an old van', van]]),
      hints: ['Income follows the goods that were delivered in the year.'],
      working: [{ title: 'Income from sales', text: `${r(cash)} + ${r(now)} + ${r(owed)} = ${r(answer)}` }],
      explanation: 'The other receipts settle an old debt, create a new one, or take the place of an asset.',
      answer,
      errors: [err(cash + now + old + ahead, 'Added up all the money from customers.', 'One part belongs to last year, one part to the next, and unpaid sales are missing.', true), ...(rng.bool() ? [...rng.shuffle(above).slice(0, 2), below[0]!] : [...below, rng.pick(above)])],
    };
  },
  check: (q) => val(q, 'Cash sales') + val(q, 'From customers for sales of this year') + (amounts(q)[0] as number),
});

const regular = figureTemplate({
  id: 'A29.result-of-the-regular-trade',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const profit = rng.step(5_00_000, 9_00_000, 1000);
    const land = rng.step(3_00_000, 6_00_000, 10_000);
    const [gain, fee] = [rng.step(60_000, 1_60_000, 2000), rng.step(5000, 20_000, 1000)];
    const [book, claim] = [rng.step(90_000, 1_80_000, 5000), rng.step(30_000, 70_000, 5000)];
    const [bad, stock] = [rng.step(12_000, 36_000, 1000), rng.step(14_000, 40_000, 1000)];
    const loss = book - claim;
    const answer = profit - gain + loss;
    if (Math.abs(gain - loss) < 10_000 || Math.abs(bad - stock) < 3000) return null;
    const above = [err(answer + bad, 'Added back the bad debts.', 'Debts that fail are a part of selling on credit.'), err(answer + stock, 'Added back the loss on old stock.', 'Goods that lose value are a risk of the regular trade.'), err(profit + loss, 'Left the gain on the land in the result.', 'Selling land is not the trade of this firm.')];
    const below = [err(profit - gain, 'Left the loss of the van in the result.', 'The van was held for use, so its loss is a capital loss.'), err(profit - gain - loss, 'Deducted the loss of the van once more.', 'It lowered the reported profit, so it is added back.'), err(answer - fee, 'Took the gain on the land without its fee.', 'The fee of the agent lowers the gain.')];
    const key = err(profit + gain - loss, 'Adjusted both items the wrong way round.', 'The gain raised the reported profit and is taken out. The loss is added back.', true);
    return {
      text: `${pickTrader(rng)} deals in furniture and reports a profit of ${r(profit)}. All the facts in the table went through its Profit and Loss Account. What is the profit without capital profits and capital losses?`,
      tables: list('Facts of the year', [['Land sold: price', land + gain + fee], ['Land sold: cost', land], ['Land sold: fee of the agent', fee], ['Van destroyed by fire: book value', book], ['Van destroyed by fire: paid by the insurer', claim], ['Bad debts', bad], ['Old chairs sold below cost: loss', stock]]),
      hints: ['Which gains and losses have nothing to do with dealing in furniture?'],
      working: [
        { title: 'Capital profit on the land', text: `${r(land + gain + fee)} − ${r(land)} − ${r(fee)} = ${r(gain)}` },
        { title: 'Capital loss on the van', text: `${r(book)} − ${r(claim)} = ${r(loss)}` },
        { title: 'Regular profit', text: `${r(profit)} − ${r(gain)} + ${r(loss)} = ${r(answer)}` },
      ],
      explanation: 'Bad debts and goods sold below cost are losses of the regular trade, so they stay in.',
      answer,
      errors: [key, ...(rng.bool() ? [...rng.shuffle(above).slice(0, 2), rng.pick(below)] : [...rng.shuffle(below).slice(0, 2), rng.pick(above)])],
    };
  },
  check: (q) =>
    (amounts(q)[0] as number) - (val(q, 'Land sold: price') - val(q, 'Land sold: cost') - val(q, 'Land sold: fee of the agent')) + val(q, 'Van destroyed by fire: book value') - val(q, 'Van destroyed by fire: paid by the insurer'),
});

// ---------------------------------------------------------------- c6

const nextYear = figureTemplate({
  id: 'A29.second-year-after-a-wrong-class',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const months = rng.pick([3, 6, 9]);
    const cost = rng.step(2_00_000, 5_00_000, 20_000);
    const first = (cost * rate * months) / 1200;
    const second = ((cost - first) * rate) / 100;
    const profit = rng.step(3_00_000, 5_00_000, 1000);
    if (!whole(first, second)) return null;
    const answer = profit - second;
    const [above, below] = [
      [err(profit + second, 'Added the depreciation.', 'The second year has a cost that is missing in its profit.'), err(profit, 'Thought that the error ended with the first year.', 'The machine was used in the second year, and no cost was charged for it.')],
      [err(profit - second - first, 'Charged the depreciation of both years.', 'The first year bears its own part.'), err(profit - (cost * rate) / 100, 'Took the rate on the full cost.', 'By the reducing balance method, the depreciation of the first year is taken off first.')],
    ];
    return {
      text: `${pickTrader(rng)} bought a machine for ${r(cost)} on ${firstDay(months, 2024)} and charged it to Repairs by mistake. The accounts of 2025-26 show a profit of ${r(profit)}. The error has not been noticed so far. What is the correct profit of 2025-26?`,
      conventions: [`Machines are depreciated at ${rate}% a year by the reducing balance method, by months in the year of purchase.`],
      hints: ['What does the machine cost the second year?'],
      working: [
        { title: 'Depreciation of 2024-25', text: `${r(cost)} × ${rate}% × ${months}/12 = ${r(first)}` },
        { title: 'Depreciation of 2025-26', text: `(${r(cost)} − ${r(first)}) × ${rate}% = ${r(second)}` },
        { title: 'Correct profit of 2025-26', text: `${r(profit)} − ${r(second)} = ${r(answer)}` },
      ],
      explanation: 'The first year bore the whole cost, so the second year shows a profit that is too high.',
      answer,
      errors: [rng.bool() ? err(answer - first, 'Charged the depreciation of both years.', 'The first year bears its own part.', true) : err(profit + second, 'Added the depreciation.', 'The second year has a cost that is missing in its profit.', true), ...above, ...below].filter((e, i, all) => all.findIndex((x) => x.value === e.value) === i),
    };
  },
  check(q) {
    const [cost, profit] = amounts(q) as [number, number];
    const rate = Number(/(\d+)%/.exec(q.conventions.join(' '))?.[1]) / 100;
    const on = /on (\d+ [A-Z][a-z]+ 20\d\d)/.exec(q.prompt.text)?.[1] ?? '';
    return profit - cost * (1 - (rate * monthsBetween(on, '1 April 2025')) / 12) * rate;
  },
});

const netAssets = figureTemplate({
  id: 'A29.capital-after-three-corrections',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const capital = rng.step(12_00_000, 20_00_000, 10_000);
    const [plant, fixing, advance] = [rng.step(1_20_000, 3_00_000, 10_000), rng.step(40_000, 1_00_000, 5000), rng.step(30_000, 90_000, 2000)];
    const keep = (x: number) => (x * (100 - rate)) / 100;
    const answer = capital + keep(plant) - keep(fixing) - advance;
    if (!whole(keep(plant), keep(fixing)) || Math.abs(keep(plant) - keep(fixing) - advance) < 15_000) return null;
    const key = err(capital + plant - fixing - advance, 'Forgot the depreciation on both items.', 'One year of depreciation is missing on the machine, and one was charged on the painting.', true);
    const extra = rng.shuffle([
      err(capital + keep(plant) - keep(fixing), 'Left out the advance.', 'It is a debt to the customers and not an income.'),
      err(capital + keep(plant) - keep(fixing) + advance, 'Added the advance.', 'A liability lowers the capital.'),
      err(capital + keep(plant) + keep(fixing) - advance, 'Added the painting.', 'It is no asset, so it leaves the books.'),
      err(capital + keep(plant) - fixing - advance, 'Took the painting out at its full cost.', 'One year of depreciation has already lowered the asset.'),
      err(capital - keep(plant) + keep(fixing) + advance, 'Made all corrections the wrong way round.', 'The machine is an asset that is missing. The other two make the capital too large.'),
      err(capital - keep(fixing) - advance, 'Left out the machine.', 'It is an asset that was charged as an expense.'),
    ]).slice(0, 3);
    return {
      text: `The Balance Sheet of ${pickTrader(rng)} on 31 March 2026 shows a capital of ${r(capital)}. Three errors of 2025-26 are found. A machine bought on 1 April 2025 for ${r(plant)} was charged as an expense. Painting of ${r(fixing)}, also on 1 April 2025, was added to Buildings. An advance of ${r(advance)} for goods to be delivered in May 2026 was credited to Sales. What is the correct capital?`,
      conventions: [`Machines and buildings are both depreciated at ${rate}% a year on cost.`],
      hints: ['Correct the assets and the liabilities. The capital follows.'],
      working: [
        { title: 'Machine', text: `Missing asset: ${r(plant)} less ${rate}% = ${r(keep(plant))}` },
        { title: 'Painting', text: `Asset that is none: ${r(fixing)} less ${rate}% = ${r(keep(fixing))}` },
        { title: 'Advance', text: `Missing liability: ${r(advance)}` },
        { title: 'Correct capital', text: `${r(capital)} + ${r(keep(plant))} − ${r(keep(fixing))} − ${r(advance)} = ${r(answer)}` },
      ],
      explanation: 'Capital is assets less liabilities, so each correction of them moves the capital by the same amount.',
      answer,
      errors: [key, ...extra],
    };
  },
  check(q) {
    const [capital, plant, fixing, advance] = amounts(q) as [number, number, number, number];
    const rate = Number(/(\d+)%/.exec(q.conventions.join(' '))?.[1]) / 100;
    // Through the profit of the year: expense out, depreciation in; painting charged, its depreciation back; sale out.
    const profitMoves = plant - plant * rate - fixing + fixing * rate - advance;
    return capital + profitMoves;
  },
});

export const figureTemplates: Template[] = [accrual, prudence, delivered, built, replaced, launch, income, regular, nextYear, netAssets].map((t) => twoMarks(t as Template));
