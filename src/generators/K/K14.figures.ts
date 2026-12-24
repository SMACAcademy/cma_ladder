/**
 * K14 figure templates: prices built on part-variable cost, a shared profit, the market on like terms, two-part
 * charges and dual prices, the general rule when the outside price moves with quantity, and prices that keep a
 * return or a residual income. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, rupees, val } from '../C/costing.shared';
import { roundSafe } from '../shared/objective';
import { best, pickPair, setting, signedErrors, twoMarks, whole } from './K14.shared';

// ---------------------------------------------------------------- c2: prices built on cost

const marginalPlus = figureTemplate({
  id: 'K14.gain-at-marginal-cost-plus',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [m, l, o] = [rng.step(40, 160, 10), rng.step(40, 120, 10), rng.step(50, 150, 10)];
    const [x, y] = [rng.pick([40, 50, 60, 70]), rng.pick([20, 30, 40])];
    const [weekly, weeks, k] = [rng.step(200, 900, 100), rng.pick([13, 20, 25, 26]), rng.pick([10, 15, 20, 25])];
    const units = weekly * weeks;
    const mc = m + (l * x) / 100 + (o * y) / 100;
    const answer = (units * mc * k) / 100;
    if (!whole(mc, answer)) return null;
    return {
      text: `${setting(f, p)} The ${p.user} needs ${count(weekly)} more a week for ${weeks} weeks. The ${p.maker} has idle capacity for all of them. The price will be marginal cost plus ${k}% of marginal cost. By how much will the profit of the ${p.maker} rise over the ${weeks} weeks?`,
      tables: [table([`Cost of one ${p.part}`, 'Amount', 'Variable part'], [
        ['Direct material', rupees(m), '100%'],
        ['Labour', rupees(l), `${x}%`],
        ['Overhead', rupees(o), `${y}%`],
      ])],
      conventions: ['The fixed part of the cost does not change in total.'],
      hints: ['Find marginal cost from the variable parts first.', 'What is left on each unit after marginal cost?'],
      working: [
        { title: 'Marginal cost', text: `${rupees(m)} + ${x}% of ${rupees(l)} + ${y}% of ${rupees(o)} = ${rupees(mc)}` },
        { title: 'Units', text: `${count(weekly)} × ${weeks} = ${count(units)}` },
        { title: 'Rise in profit', text: `${count(units)} × ${k}% of ${rupees(mc)} = ${rupees(answer)}` },
      ],
      explanation: `At this price the marginal cost comes back and the ${k}% is left over. Fixed cost is the same with or without the transfer.`,
      answer,
      errors: [
        err((units * (m + l + o) * k) / 100, 'Put the percentage on total cost.', 'The price is based on marginal cost, so the fixed part of labour and overhead stays out.', true),
        err((units * (m + l + (o * y) / 100) * k) / 100, 'Took all the labour as variable.', `Only ${x}% of it moves with output.`),
        err((units * (m + (l * x) / 100) * k) / 100, 'Left out the variable part of overhead.', `${y}% of the overhead moves with output.`),
        err((units * m * k) / 100, 'Took material as the only marginal cost.', 'Parts of labour and overhead vary too.'),
      ],
    };
  },
  check(q) {
    const part = (l: string) => (val(q, l) * val(q, l, 2)) / 100;
    const mc = part('Direct material') + part('Labour') + part('Overhead');
    return (grab(q, /needs ([\d,]+) more/) * grab(q, /for (\d+) weeks/) * mc * (percents(q)[0] ?? NaN)) / 100;
  },
});

const sameMarkUp = figureTemplate({
  id: 'K14.mark-up-on-marginal-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const v = rng.step(120, 400, 10);
    const each = rng.step(30, 120, 5);
    const units = rng.step(4000, 12_000, 1000);
    const y = rng.pick([10, 15, 20, 25]);
    const price = (v + each) * (1 + y / 100);
    const answer = ((price - v) / v) * 100;
    if (!whole(price) || roundSafe(answer, 2) === null) return null;
    return {
      text: `${setting(f, p)} Transfers are priced at full cost plus ${y}% of full cost. The group now wants every division to quote marginal cost plus a mark-up. What mark-up on marginal cost would leave the transfer price as it is?`,
      tables: [table([p.maker, 'Amount'], [['Marginal cost per unit', rupees(v)], ['Fixed cost for the year', rupees(each * units)]])],
      conventions: [`Full cost spreads the fixed cost over the normal output of ${count(units)} units a year. Give the mark-up as a percentage of marginal cost, to two decimal places.`],
      hints: ['Find the present transfer price in rupees.', 'Compare it with marginal cost.'],
      working: [
        { title: 'Present price', text: `(${rupees(v)} + ${rupees(each * units)} ÷ ${count(units)}) × ${100 + y}% = ${rupees(price)}` },
        { title: 'Mark-up in rupees', text: `${rupees(price)} − ${rupees(v)} = ${rupees(price - v)}` },
        { title: 'As a percentage of marginal cost', text: `${rupees(price - v)} ÷ ${rupees(v)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The mark-up has to bring in the fixed cost of ${rupees(each)} a unit as well as the profit. So it is much larger than ${y}%.`,
      answer,
      errors: [
        err((each / v) * 100 + y, `Added ${y}% to the share of fixed cost in marginal cost.`, `The ${y}% is worked out on full cost, not on marginal cost.`, true),
        err((each / v) * 100, 'Covered the fixed cost and left out the profit.', `The present price has a profit of ${y}% of full cost in it.`),
        err(((v + each) / (1 - y / 100) / v - 1) * 100, `Took the ${y}% as a percentage of the price.`, 'It is stated as a percentage of full cost.'),
        err((price / v) * 100, 'Gave the whole price as a percentage of marginal cost.', 'The mark-up is only what comes on top of marginal cost.'),
        err(((price - v) / price) * 100, 'Took the mark-up as a percentage of the price.', 'It is asked as a percentage of marginal cost.'),
        err(((price - v) / (v + each)) * 100, 'Took the mark-up as a percentage of full cost.', 'The new base is marginal cost.'),
      ],
    };
  },
  check(q) {
    const units = Number((/output of ([\d,]+)/.exec(q.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
    const v = val(q, 'Marginal cost per unit');
    const price = ((v + val(q, 'Fixed cost for the year') / units) * (100 + (percents(q)[0] ?? NaN))) / 100;
    return (price / v - 1) * 100;
  },
});

// ---------------------------------------------------------------- c1: reading a price out of the results

const priceBehind = figureTemplate({
  id: 'K14.price-behind-the-results',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [v, s] = [rng.step(120, 420, 5), rng.step(10, 35, 5)];
    const c = rng.step(50, 130, 5);
    const [out, inside] = [rng.step(3000, 9000, 1000), rng.step(1000, 4000, 500)];
    const over = rng.step(40, 150, 5);
    const gross = out * c + inside * over;
    const fixed = 10_000 * Math.round((gross * (0.45 + 0.25 * rng.next())) / 10_000);
    const profit = gross - fixed;
    const answer = v + over;
    if (Math.abs(over - c) < 5 || !whole(profit)) return null;
    return {
      text: `${setting(f, p)} Last year the ${p.maker} sold ${count(out)} ${p.parts} outside at ${rupees(v + s + c)} and sent ${count(inside)} to the ${p.user}. It reported a profit of ${rupees(profit)}. The transfer price is missing from the report. What was it?`,
      tables: [table([p.maker, 'Amount'], [
        ['Variable cost of making, per unit', rupees(v)],
        ['Selling cost per unit sold outside', rupees(s)],
        ['Fixed cost for the year', rupees(fixed)],
      ])],
      conventions: ['Transfers carry no selling cost.'],
      hints: ['How much contribution did the division earn in all?', 'What part of it came from outside sales?'],
      working: [
        { title: 'Contribution earned', text: `${rupees(profit)} + ${rupees(fixed)} = ${rupees(gross)}` },
        { title: 'From outside sales', text: `${count(out)} × (${rupees(v + s + c)} − ${rupees(v)} − ${rupees(s)}) = ${rupees(out * c)}` },
        { title: 'From each transfer', text: `(${rupees(gross)} − ${rupees(out * c)}) ÷ ${count(inside)} = ${rupees(over)}` },
        { title: 'Transfer price', text: `${rupees(v)} + ${rupees(over)} = ${rupees(answer)}` },
      ],
      explanation: `What outside sales do not explain came from the transfers. That is ${rupees(over)} on each, above a cost of ${rupees(v)}.`,
      answer,
      errors: [
        err(v + (gross - out * (c + s)) / inside, 'Left the selling cost out of the outside sales.', 'An outside sale earns less than price minus making cost.', true),
        err(v + s + over, 'Added the selling cost to the price of a transfer.', 'Transfers carry no selling cost.'),
        err(v + gross / (out + inside), 'Spread the contribution evenly over all units.', 'The outside sales earn a known sum. Only the rest belongs to transfers.'),
        err(v + c, 'Took the outside price less selling cost.', 'That is a common rule, but it does not give the profit reported here.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, profit = NaN] = amounts(q);
    const [out, inside] = [grab(q, /sold ([\d,]+) /), grab(q, /sent ([\d,]+) to/)];
    const [v, s, fixed] = [val(q, 'Variable cost of making, per unit'), val(q, 'Selling cost per unit sold outside'), val(q, 'Fixed cost for the year')];
    // Income from transfers is all cost and profit less income from outside.
    return (profit + fixed + (out + inside) * v + out * s - out * price) / inside;
  },
});

// ---------------------------------------------------------------- c3: prices taken from the market

const leftBehind = figureTemplate({
  id: 'K14.contract-price-left-behind',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const old = rng.step(300, 900, 10);
    const fall = rng.step(20, 80, 5);
    const save = rng.pick([10, 15, 25, 30].filter((x) => x !== fall));
    const monthly = rng.step(300, 1500, 100);
    const [month, left] = rng.pick([['1 July 2026', 9], ['1 August 2026', 8], ['1 September 2026', 7], ['1 November 2026', 5], ['1 December 2026', 4], ['1 January 2027', 3]] as const);
    const answer = monthly * left * fall;
    return {
      text: `${setting(f, p)} It takes ${count(monthly)} a month. For the year to 31 March 2027 the transfer price was fixed at the market price of 1 April 2026, ${rupees(old)}, less ${rupees(save)} of selling cost saved. On ${month} the market price fell to ${rupees(old - fall)} and stayed there. The ${p.maker} refused to change the transfer price. How much more profit would the ${p.user} show for the year if the price had followed the market from that date?`,
      conventions: [`The saving in selling cost stays at ${rupees(save)} a unit.`],
      hints: ['For how many months was the old price too high?', 'Does the saving in selling cost change the difference?'],
      working: [
        { title: 'Units bought after the fall', text: `${count(monthly)} × ${left} months = ${count(monthly * left)}` },
        { title: 'Paid too much', text: `${count(monthly * left)} × (${rupees(old)} − ${rupees(old - fall)}) = ${rupees(answer)}` },
      ],
      explanation: `The selling cost saved is in both prices, so the gap is ${rupees(fall)} a unit. The ${p.maker} shows the same sum too much. The company’s total is not changed.`,
      answer,
      errors: [
        err(monthly * 12 * fall, 'Counted the whole year.', `The price was right until ${month}.`, true),
        err(monthly * (12 - left) * fall, 'Counted the months before the fall.', 'The overcharge starts when the market price falls.'),
        err(monthly * left * Math.abs(fall - save), 'Deducted the selling cost from the fall in price.', 'It is taken off both prices, so it cancels.'),
        err(monthly * left * (fall + save), 'Added the selling cost to the fall in price.', 'It is taken off both prices, so it cancels.'),
      ],
    };
  },
  check(q) {
    const months = ['April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026', 'December 2026', 'January 2027', 'February 2027', 'March 2027'];
    const from = months.indexOf(/On 1 (\w+ \d{4}) the market/.exec(q.prompt.text)?.[1] ?? '');
    const [old = NaN, , now = NaN] = amounts(q);
    return grab(q, /takes ([\d,]+) a month/) * (12 - from) * (old - now);
  },
});

const likeTerms = figureTemplate({
  id: 'K14.outside-offer-on-like-terms',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const j = rng.int(8, 22);
    const cuts = [10, 20, 25].filter((x) => (5000 * j) % (100 - x) === 0);
    if (cuts.length === 0) return null;
    const d = rng.pick(cuts);
    const net = 50 * j;
    const list = (100 * net) / (100 - d);
    const [months, monthly] = rng.pick([[2, 1], [3, 1], [2, 1.5], [2, 2]] as const);
    const credit = (net * months * monthly) / 100;
    const [freight, fit] = [rng.int(12, 40), rng.int(6, 30)];
    const answer = net - credit + freight - fit;
    if (!whole(net, credit) || Math.abs(freight - fit) < 4) return null;
    return {
      text: `The ${p.user} of ${f} can buy ${p.parts} outside. The list price is ${rupees(list)}, less a quantity discount of ${d}%. Freight of ${rupees(freight)} a unit is extra. The supplier gives ${months} months of credit. The ${p.maker} of the same company offers the same ${p.part}, delivered free, but wants to be paid on delivery. Its ${p.part} also needs ${rupees(fit)} of fitting work by the ${p.user}. What is the highest transfer price at which the ${p.user} is no worse off?`,
      conventions: [`A month of credit is worth ${monthly}% of the price after discount. Freight is paid at once in cash.`],
      hints: ['Turn the outside offer into a cost paid on delivery.', 'Then allow for the extra work on the inside part.'],
      working: [
        { title: 'Price after discount', text: `${rupees(list)} × ${100 - d}% = ${rupees(net)}` },
        { title: 'Worth of the credit', text: `${rupees(net)} × ${months} × ${monthly}% = ${rupees(credit)}` },
        { title: 'Outside cost on like terms', text: `${rupees(net)} − ${rupees(credit)} + ${rupees(freight)} = ${rupees(net - credit + freight)}` },
        { title: 'Highest transfer price', text: `${rupees(net - credit + freight)} − ${rupees(fit)} = ${rupees(answer)}` },
      ],
      explanation: 'Credit makes the outside offer better than it looks, and freight makes it worse. The fitting work must be met out of the inside price.',
      answer,
      errors: [
        err(answer + credit, 'Left out the credit.', `Paying ${months} months later is worth money to the buyer.`, true),
        err(answer + 2 * credit, 'Added the worth of the credit.', 'Credit makes the outside offer cheaper, not dearer.'),
        err(answer + fit, 'Left out the fitting work.', 'The buyer has to pay for it on each inside part.'),
        err(answer + 2 * fit, 'Added the fitting work.', 'It is a cost of taking the inside part, so it lowers what can be paid.'),
        err(answer - freight, 'Left out the freight.', 'It is saved when the part comes from inside.'),
      ],
    };
  },
  check(q) {
    const [list = NaN, freight = NaN, fit = NaN] = amounts(q);
    const [months, monthly] = [grab(q, /gives (\d+) months/), Number(/worth ([\d.]+)%/.exec(q.conventions[0] ?? '')?.[1])];
    return (list * (1 - (percents(q)[0] ?? NaN) / 100)) * (1 - (months * monthly) / 100) + freight - fit;
  },
});

// ---------------------------------------------------------------- c4: the general rule

const demandTable = figureTemplate({
  id: 'K14.least-price-when-the-outside-price-moves',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const v = rng.step(100, 300, 10);
    const cap = rng.pick([8000, 9000, 10_000, 12_000]);
    const wanted = rng.pick([3000, 4000, 5000]);
    const gap = rng.pick([10, 20]);
    const top = v + rng.step(70, 160, 10);
    const units = [cap];
    for (let i = 0; i < 3; i++) units.push((units[i] as number) - rng.pick([500, 1000, 1500, 2000]));
    units.reverse();
    const prices = units.map((_, i) => top - i * gap);
    const left = cap - wanted;
    const free = prices.map((x, i) => (x - v) * (units[i] as number));
    const held = prices.map((x, i) => (x - v) * Math.min(units[i] as number, left));
    const [a, b] = [best(free), best(held)];
    const [most, rest] = [free[a] as number, held[b] as number];
    if (new Set(free).size < 4 || new Set(held).size < 4 || a === b) return null;
    const add = (most - rest) / wanted;
    const answer = v + add;
    const now = (prices[a] as number) - v;
    const pushed = Math.max(0, (units[a] as number) - left);
    if (!whole(add) || pushed === 0) return null;
    return {
      text: `The ${p.maker} of ${f} can make ${count(cap)} ${p.parts} a year at a marginal cost of ${rupees(v)}. The table shows what outsiders buy at each of the four prices of its list. The ${p.user} now wants ${count(wanted)} a year, all or none. The ${p.maker} would then set the outside price that suits it best for the units left. What is the least transfer price it can accept?`,
      tables: [table(['Outside price', 'Units outsiders buy in a year'], prices.map((x, i) => [rupees(x), count(units[i] as number)]))],
      conventions: ['One of the four prices is charged to all outside buyers. If fewer units are left than outsiders want at a price, all that are left are sold at that price. Transfers and outside sales have the same marginal cost, and fixed cost does not change.'],
      hints: ['Find the best contribution from outside sales alone, without any transfer.', 'Then find the best contribution from outside sales with the units left.'],
      working: [
        { title: 'Best without a transfer', text: `At ${rupees(prices[a] as number)}: ${count(units[a] as number)} × ${rupees(now)} = ${rupees(most)}` },
        { title: `Best with ${count(left)} units left`, text: `At ${rupees(prices[b] as number)}: ${count(Math.min(units[b] as number, left))} × ${rupees((prices[b] as number) - v)} = ${rupees(rest)}` },
        { title: 'Given up on each transfer', text: `(${rupees(most)} − ${rupees(rest)}) ÷ ${count(wanted)} = ${rupees(add)}` },
        { title: 'Least price', text: `${rupees(v)} + ${rupees(add)} = ${rupees(answer)}` },
      ],
      explanation: `With fewer units to sell outside, the division can charge a higher price there. So it gives up only ${rupees(add)} on each transfer.`,
      answer,
      errors: [
        err(v + (pushed * now) / wanted, 'Kept the outside price as it was.', 'With fewer units left, a higher outside price pays better.', true),
        err(v + now, 'Charged the full outside contribution on every unit.', 'Not every unit sent inside pushes out a sale at that contribution.'),
        err(v, 'Took marginal cost alone.', 'Some contribution from outside sales is lost.'),
        err(v + (most - rest) / cap, 'Spread the lost contribution over the whole output.', 'The transferred units cause the loss, so they alone must make it good.'),
        err(prices[b] as number, 'Took the new outside price.', 'The division still earns that price on the units left. Only the fall in contribution is given up.'),
      ],
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => Number(c.replace(/[₹,\s]/g, ''))) as [number, number]);
    const [cap, v, wanted] = [grab(q, /can make ([\d,]+)/), amounts(q)[0] ?? NaN, grab(q, /now wants ([\d,]+)/)];
    const top = (room: number) => Math.max(...rows.map(([x, u]) => x * Math.min(u, room) - v * Math.min(u, room)));
    return (top(cap) - top(cap - wanted) + v * wanted) / wanted;
  },
});

// ---------------------------------------------------------------- c5: sharing the profit

const byCost = figureTemplate({
  id: 'K14.profit-shared-in-the-ratio-of-cost',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [a, b] = [rng.step(120, 700, 20), rng.step(120, 700, 20)];
    const pct = rng.pick([10, 15, 20, 25, 30]);
    const profit = ((a + b) * pct) / 100;
    const share = (a * pct) / 100;
    if (!whole(profit, share) || Math.abs(a - b) < 60) return null;
    const answer = a + share;
    return {
      text: `${setting(f, p)} No one outside makes such a ${p.part}. The managers agree to share the profit on each ${p.product} in the ratio of the cost that each division adds. What is the transfer price of a ${p.part}?`,
      tables: [table(['Per unit', 'Amount'], [
        [`Selling price of a ${p.product}`, rupees(a + b + profit)],
        [`Total cost of the ${p.maker}`, rupees(a)],
        [`Total cost added by the ${p.user}`, rupees(b)],
      ])],
      hints: ['What is the whole profit on one product?', 'The maker gets back its cost and its share.'],
      working: [
        { title: `Profit on a ${p.product}`, text: `${rupees(a + b + profit)} − ${rupees(a)} − ${rupees(b)} = ${rupees(profit)}` },
        { title: `Share of the ${p.maker}`, text: `${rupees(profit)} × ${count(a)}/${count(a + b)} = ${rupees(share)}` },
        { title: 'Transfer price', text: `${rupees(a)} + ${rupees(share)} = ${rupees(answer)}` },
      ],
      explanation: `Each division earns ${pct}% on the cost it adds. The price is ${rupees(answer)}.`,
      answer,
      errors: [
        err(a + profit / 2, 'Shared the profit equally.', 'The managers agreed on the ratio of cost.', true),
        err(a + profit - share, 'Gave the maker the other division’s share.', `The ${p.maker} adds ${rupees(a)} of the cost, so its share is ${count(a)}/${count(a + b)}.`),
        err(a, 'Stopped at cost.', 'The price returns the cost and a share of the profit.'),
        err(a + profit, 'Gave the whole profit to the maker.', `The ${p.user} must get its share too.`),
      ],
    };
  },
  check(q) {
    const [price, a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string)) as [number, number, number];
    return (price * a) / (a + b);
  },
});

const riseOrFall = (n: number) => `It ${n > 0 ? 'rises' : 'falls'} by ${rupees(Math.abs(n))}`;
const marketToShare = computedTextTemplate({
  id: 'K14.from-market-price-to-shared-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(2000, 9000, 1000);
    const [a, b] = [rng.step(100, 500, 20), rng.step(100, 500, 20)];
    const pct = rng.pick([10, 15, 20, 25, 30]);
    const each = ((a + b) * pct) / 100;
    const share = (a * pct) / 100;
    const own = rng.step(10, Math.max(20, 10 * Math.floor((each * 0.9) / 10)), 5);
    const change = units * (share - own);
    if (!whole(each, share) || share === own || Math.abs(change) < 10_000 || own >= each) return null;
    const errors = signedErrors(
      rng,
      change,
      [
        err(units * (each / 2 - own), 'Shared the profit equally.', 'The new rule shares it in the ratio of cost.', true),
        err(units * (each - share - own), 'Gave the maker the other division’s share.', 'The maker’s share follows the maker’s own cost.'),
        err(units * (share - each), 'Compared the share with the profit of the whole company.', `The ${p.maker} earns only a part of that profit now.`),
        err(units * share, 'Gave the new profit and not the change.', 'Take off what the division earns now.'),
      ],
      riseOrFall,
      { mistake: 'Turned the direction round.', why: 'Compare the profit after the change with the profit before it.' },
    );
    if (errors === null) return null;
    return {
      text: `The ${p.maker} of ${f} sends all its ${p.parts} to the ${p.user} at the market price of ${rupees(a + own)}. The group will change its rule: the total profit of the two divisions is to be shared in the ratio of the cost that each adds. Output and sales stay the same. What happens to the yearly profit of the ${p.maker}?`,
      tables: [table(['Figures of the year', 'Amount'], [
        [`Sales of ${count(units)} ${p.products}`, rupees(units * (a + b + each))],
        [`Total cost of the ${p.maker}`, rupees(units * a)],
        [`Cost added by the ${p.user}`, rupees(units * b)],
      ])],
      hints: ['What does the maker earn now at the market price?', 'What is its share of the total profit?'],
      working: [
        { title: 'Profit now', text: `${count(units)} × ${rupees(a + own)} − ${rupees(units * a)} = ${rupees(units * own)}` },
        { title: 'Profit of both divisions', text: `${rupees(units * (a + b + each))} − ${rupees(units * a)} − ${rupees(units * b)} = ${rupees(units * each)}` },
        { title: 'Share under the new rule', text: `${rupees(units * each)} × ${count(a)}/${count(a + b)} = ${rupees(units * share)}` },
        { title: 'Change', text: `${rupees(units * share)} against ${rupees(units * own)}: ${change > 0 ? 'a rise' : 'a fall'} of ${rupees(Math.abs(change))}` },
      ],
      explanation: `The ${p.user} ${change > 0 ? 'loses' : 'gains'} the same sum. The company earns ${rupees(units * each)} under both rules.`,
      correct: riseOrFall(change),
      errors,
    };
  },
  check(q) {
    const [s, a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string)) as [number, number, number];
    const units = Number((/Sales of ([\d,]+)/.exec(q.prompt.tables?.[0]?.rows[0]?.[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
    return riseOrFall(((s - a - b) * a) / (a + b) - (units * (amounts(q)[0] ?? NaN) - a));
  },
});

// ---------------------------------------------------------------- c6: two-part charges and dual prices

const capacityFee = figureTemplate({
  id: 'K14.monthly-bill-with-booked-capacity',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [what, one, many] = rng.pick([['Power House', 'unit of steam', 'units of steam'], ['Tool Room', 'machine hour', 'machine hours'], ['Cold Store', 'pallet', 'pallets'], ['Testing Laboratory', 'test', 'tests'], ['Printing Unit', 'job', 'jobs']] as const);
    const [x, y] = [rng.step(200, 800, 100), rng.step(200, 800, 100)];
    const v = rng.step(40, 180, 10);
    const each = rng.step(30, 150, 10);
    const fixed = each * (x + y);
    const a = rng.pick([0.6, 0.7, 0.8, 0.9]) * x;
    const b = rng.pick([0.7, 0.8, 0.9, 1]) * y;
    const answer = a * v + each * x;
    if (x === y || !whole(a, b) || a / (a + b) === x / (x + y)) return null;
    return {
      text: `The ${what} of ${f} serves two divisions, North and South. Each pays the variable cost of what it uses. The budgeted fixed cost of the month is shared in the ratio of the capacity each division has booked. What will North be charged for the month?`,
      tables: [table([what, 'North', 'South'], [[`Capacity booked (${many})`, count(x), count(y)], [`Used this month (${many})`, count(a), count(b)]])],
      conventions: [`Variable cost is ${rupees(v)} for each ${one}. Budgeted fixed cost is ${rupees(fixed)} a month.`],
      hints: ['Which part follows use, and which follows the booking?'],
      working: [
        { title: 'For use', text: `${count(a)} × ${rupees(v)} = ${rupees(a * v)}` },
        { title: 'For capacity', text: `${rupees(fixed)} × ${count(x)}/${count(x + y)} = ${rupees(each * x)}` },
        { title: 'Charge', text: `${rupees(a * v)} + ${rupees(each * x)} = ${rupees(answer)}` },
      ],
      explanation: 'North pays for the capacity it asked the company to keep ready, whether it uses it or not. What South uses does not change North’s bill.',
      answer,
      errors: [
        err(a * v + (fixed * a) / (a + b), 'Shared the fixed cost on use.', 'It is shared on the capacity booked. Otherwise North’s bill would move with what South uses.', true),
        err(x * v + each * x, 'Charged variable cost on the capacity booked.', 'Variable cost arises only on what is used.'),
        err(a * v + fixed / 2, 'Split the fixed cost equally.', 'The two divisions booked different amounts.'),
        err(a * v + each * a, 'Charged fixed cost only for the capacity used.', 'North pays for all the capacity it booked.'),
      ],
    };
  },
  check(q) {
    const [booked, used] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [val(q, r[0] as string), val(q, r[0] as string, 2)]) as [[number, number], [number, number]];
    const [v = NaN, fixed = NaN] = [...(q.conventions[0] ?? '').matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return used[0] * v + (fixed * booked[0]) / (booked[0] + booked[1]);
  },
});

const dualWithStock = figureTemplate({
  id: 'K14.dual-prices-with-stock-left',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const v = rng.step(120, 380, 10);
    const over = rng.step(30, 110, 5);
    const sent = rng.step(3000, 9000, 500);
    const stock = rng.step(300, 1200, 100);
    const [a, b] = [10_000 * rng.int(30, 90), 10_000 * rng.int(25, 90)];
    const answer = a + b - sent * over;
    if (answer < 0.35 * (a + b)) return null;
    return {
      text: `${setting(f, p)} The company uses dual prices: the ${p.maker} is credited with the market price of ${rupees(v + over)}, and the ${p.user} is charged marginal cost of ${rupees(v)}. In the first year ${count(sent)} ${p.parts} were transferred. The ${p.user} still had ${count(stock)} of them in stock at the end. What profit did the company make?`,
      tables: [table(['Profit reported for the year', 'Amount'], [[p.maker, rupees(a)], [p.user, rupees(b)]])],
      conventions: [`The company values stock at marginal cost. The ${p.user} carries the ${p.parts} in stock at the price it was charged.`],
      hints: ['On which units has the maker been credited with more than the user was charged?', 'Is the stock already at the value the company wants?'],
      working: [
        { title: 'Credited but not charged', text: `${count(sent)} × (${rupees(v + over)} − ${rupees(v)}) = ${rupees(sent * over)}` },
        { title: 'Profit of the company', text: `${rupees(a)} + ${rupees(b)} − ${rupees(sent * over)} = ${rupees(answer)}` },
      ],
      explanation: 'The difference arises on every unit sent, used or not. The stock stands at marginal cost in the books of the user, so it needs no change.',
      answer,
      errors: [
        err(a + b - (sent - stock) * over, 'Took out the difference on used units only.', 'The maker was credited with the higher price on the units in stock as well.', true),
        err(a + b - stock * over, 'Took out the difference on the stock only.', 'With dual prices the gap arises on all the units sent, not just those left over.'),
        err(a + b, 'Added the two profits.', 'The gap between the two prices has been counted as profit, and nobody outside paid it.'),
        err(answer - stock * v, 'Took out the stock as well.', 'The stock is properly valued at marginal cost.'),
      ],
    };
  },
  check(q) {
    const [high = NaN, low = NaN] = amounts(q);
    const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string)) as [number, number];
    const sent = grab(q, /year ([\d,]+) /);
    return a - sent * high + sent * low + b;
  },
});

const sharedGainFee = figureTemplate({
  id: 'K14.fee-that-shares-the-gain',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const v = rng.step(100, 300, 10);
    const over = rng.step(40, 120, 10);
    const own = rng.step(100, 300, 10);
    const [q1, more] = [rng.step(2000, 5000, 500), rng.step(1000, 3000, 500)];
    const cut = rng.step(10, 50, 10);
    const margin = rng.step(50, 140, 10);
    const p1 = v + over + own + margin;
    const [before, after] = [q1 * (margin + over), (q1 + more) * (margin + over - cut)];
    // At the present transfer price the lower selling price would not pay the user.
    if ((q1 + more) * (margin - cut) >= q1 * margin) return null;
    const gain = after - before;
    const answer = q1 * over + gain / 2;
    if (!whole(gain, answer) || gain < 0.1 * q1 * over) return null;
    return {
      text: `${setting(f, p)} The ${p.maker} has idle capacity and charges ${rupees(v + over)} for each ${p.part}. The company plans to charge marginal cost of ${rupees(v)} a unit and a yearly fee instead. The ${p.user} would then cut its selling price and sell more, as the table shows. Which fee shares the extra profit of the company equally between the two divisions?`,
      tables: [table([p.user, 'Now', 'Under the plan'], [
        [`Selling price of a ${p.product}`, rupees(p1), rupees(p1 - cut)],
        ['Units sold in a year', count(q1), count(q1 + more)],
        [`Own variable cost per unit, without the ${p.part}`, rupees(own), rupees(own)],
      ])],
      conventions: ['Fixed cost does not change.'],
      hints: ['By how much does the contribution of the company rise?', 'The fee must first make good what the maker earns on transfers now.'],
      working: [
        { title: 'Company now', text: `${count(q1)} × (${rupees(p1)} − ${rupees(own)} − ${rupees(v)}) = ${rupees(before)}` },
        { title: 'Company under the plan', text: `${count(q1 + more)} × (${rupees(p1 - cut)} − ${rupees(own)} − ${rupees(v)}) = ${rupees(after)}, a gain of ${rupees(gain)}` },
        { title: 'Maker’s contribution now', text: `${count(q1)} × (${rupees(v + over)} − ${rupees(v)}) = ${rupees(q1 * over)}` },
        { title: 'Fee', text: `${rupees(q1 * over)} + ${rupees(gain)} ÷ 2 = ${rupees(answer)}` },
      ],
      explanation: `With a price of ${rupees(v)} a unit the maker earns nothing on single units. The fee replaces its ${rupees(q1 * over)} and adds half of the gain.`,
      answer,
      errors: [
        err(q1 * over, 'Set the fee to leave the maker as it is.', 'That gives the whole gain to the other division.', true),
        err(q1 * over + gain, 'Gave the whole gain to the maker.', 'The gain is to be shared equally.'),
        err(gain / 2, 'Took half the gain as the fee.', 'The maker first has to be paid for the contribution it now loses on each unit.'),
        err((q1 + more) * over, 'Multiplied the old margin by the new units.', 'The fee is to be found from the gain of the company, not from the old price.'),
      ],
    };
  },
  check(q) {
    const [t = NaN, v = NaN] = amounts(q);
    const [price, units, own] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [val(q, r[0] as string), val(q, r[0] as string, 2)]) as [[number, number], [number, number], [number, number]];
    const maker = units[0] * (t - v);
    const user = units[0] * (price[0] - own[0] - t);
    const all = units[1] * (price[1] - own[1] - v);
    return maker + (all - maker - user) / 2;
  },
});

// ---------------------------------------------------------------- c7: a price for a return or a residual income

const returnAtVolume = figureTemplate({
  id: 'K14.return-when-volume-differs',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(10_000, 30_000, 5000);
    const [v, each] = [rng.step(60, 240, 10), rng.step(16, 50, 2)];
    const r = rng.pick([15, 16, 18, 20, 24]);
    const capital = 100_000 * rng.int(15, 60);
    const ret = (capital * r) / 100;
    const add = ret / units;
    const change = rng.pick([-20, -15, -10, 10, 15, 20]);
    const actual = (units * (100 + change)) / 100;
    const profit = actual * (each + add) - each * units;
    const answer = (profit / capital) * 100;
    if (!whole(add, actual) || add < 5 || !(answer > 2)) return null;
    return {
      text: `The transfer price of the ${p.maker} of ${f} was set on a budget of ${count(units)} ${p.parts}. It covers marginal cost of ${rupees(v)} a unit, fixed cost of ${rupees(each * units)} a year, and a return of ${r}% on capital of ${rupees(capital)}. All output goes to the ${p.user}, which in fact took ${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} than the budget at that price. What return on capital did the ${p.maker} earn?`,
      conventions: ['Costs were as budgeted, and fixed cost did not change. Give the return to two decimal places.'],
      hints: ['How much of the price is left after marginal cost?', 'Fixed cost stays the same in total.'],
      working: [
        { title: 'Transfer price above marginal cost', text: `(${rupees(each * units)} + ${rupees(ret)}) ÷ ${count(units)} = ${rupees(each + add)}` },
        { title: 'Profit', text: `${count(actual)} × ${rupees(each + add)} − ${rupees(each * units)} = ${rupees(profit)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(capital)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `Each unit ${change > 0 ? 'above' : 'below'} the budget ${change > 0 ? 'adds' : 'loses'} the full ${rupees(each + add)}, for the fixed cost does not move with it. So profit changes by a larger part than the units do.`,
      answer,
      errors: [
        err((r * (100 + change)) / 100, 'Moved the return in proportion to the units.', 'Fixed cost does not move with units, so profit changes by more than that.', true),
        err(r, 'Took the return of the budget.', 'The budgeted return is earned only at the budgeted units.'),
        err(r + (((actual - units) * each) / capital) * 100, 'Counted only the fixed cost in the change.', 'Each unit also carries the return in its price.'),
        err(r - (((actual - units) * (each + add)) / capital) * 100, 'Moved the return the wrong way.', 'More units bring more profit, and fewer bring less.'),
      ],
    };
  },
  check(q) {
    const [, fixed = NaN, capital = NaN] = amounts(q);
    const [r = NaN, by = NaN] = percents(q);
    const units = grab(q, /budget of ([\d,]+)/);
    const actual = units * (1 + ((q.prompt.text.includes('% more than') ? 1 : -1) * by) / 100);
    // Income above marginal cost, scaled by units, less the fixed cost.
    return (((fixed + (capital * r) / 100) * actual) / units - fixed) / (capital / 100);
  },
});

const keepsIncome = figureTemplate({
  id: 'K14.price-that-keeps-residual-income',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const wanted = rng.step(2000, 6000, 1000);
    const spare = wanted * rng.pick([0.4, 0.5, 0.6, 0.75, 0.8]);
    const lost = wanted - spare;
    const [v, c, extra] = [rng.step(120, 360, 10), rng.step(40, 120, 10), rng.int(4, 18)];
    const [life, k] = rng.pick([[5, 12], [4, 15], [5, 10], [4, 10]] as const);
    const tool = 10_000 * rng.int(8, 40);
    const [dep, charge] = [tool / life, (tool * k) / 100];
    const add = (lost * c + dep + charge) / wanted;
    const answer = v + extra + add;
    if (!whole(spare, dep, charge, add)) return null;
    return {
      text: `Managers at ${f} are judged on residual income. The ${p.user} wants ${count(wanted)} ${p.parts} a year from the ${p.maker}, which has idle capacity for only ${count(spare)}. Outside sales would give way for the rest. The order also needs a new tool costing ${rupees(tool)}, which lasts ${life} years and has no value after that, and ${rupees(extra)} more of variable cost on each unit. Which transfer price leaves the residual income of the ${p.maker} unchanged in the first year?`,
      tables: [table([p.maker, 'Per unit'], [['Variable cost of an ordinary unit', rupees(v)], ['Contribution on an outside sale', rupees(c)]])],
      conventions: [`Depreciation is by the straight-line method. The capital charge is ${k}% a year, and in the first year it is worked out on the cost of the tool.`],
      hints: ['List everything the order costs the division in a year.', 'Residual income is profit less a charge for capital.'],
      working: [
        { title: 'Contribution lost outside', text: `${count(lost)} × ${rupees(c)} = ${rupees(lost * c)}` },
        { title: 'Tool', text: `Depreciation ${rupees(tool)} ÷ ${life} = ${rupees(dep)}. Capital charge ${k}% of ${rupees(tool)} = ${rupees(charge)}` },
        { title: 'For each unit', text: `(${rupees(lost * c)} + ${rupees(dep)} + ${rupees(charge)}) ÷ ${count(wanted)} = ${rupees(add)}` },
        { title: 'Transfer price', text: `${rupees(v)} + ${rupees(extra)} + ${rupees(add)} = ${rupees(answer)}` },
      ],
      explanation: 'The price returns the extra variable cost, the outside contribution given up, and what the tool costs in depreciation and capital.',
      answer,
      errors: [
        err(answer - charge / wanted, 'Left out the charge for capital.', 'Residual income is measured after a charge on the capital used.', true),
        err(answer - dep / wanted, 'Left out the depreciation of the tool.', 'It lowers the profit of the division.'),
        err(answer - extra, 'Left out the extra variable cost.', 'Each unit of this order costs more than an ordinary one.'),
        err(v + extra + c + (dep + charge) / wanted, 'Charged a lost outside sale on every unit.', `Idle capacity covers ${count(spare)} units, and they push out nothing.`),
        err(v + extra + (lost * c + tool + charge) / wanted, 'Charged the whole cost of the tool to one year.', `The tool lasts ${life} years.`),
      ],
    };
  },
  check(q) {
    const [tool = NaN, extra = NaN] = amounts(q);
    const [wanted, spare, life] = [grab(q, /wants ([\d,]+)/), grab(q, /for only ([\d,]+)/), grab(q, /lasts (\d+) years/)];
    const k = Number(/charge is (\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
    const total = wanted * (val(q, 'Variable cost of an ordinary unit') + extra) + (wanted - spare) * val(q, 'Contribution on an outside sale') + tool / life + (tool * k) / 100;
    return total / wanted;
  },
});

export const figureTemplates: Template[] = [
  marginalPlus, byCost, leftBehind, capacityFee,
  sameMarkUp, priceBehind, likeTerms, dualWithStock, returnAtVolume,
  demandTable, marketToShare, sharedGainFee, keepsIncome,
].map((t) => twoMarks(t));
