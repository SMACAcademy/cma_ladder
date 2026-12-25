/**
 * K24 figure templates: throughput, investment and operating expense, the chain and its bottleneck, ratios of products and of the
 * factory, a week's efficiency, outside help and a bottleneck that moves, labour that can be avoided, and stock at material cost.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { INDEX, at, dec, keyed, pct, pickFirm, rate, retry, twoMarks, whole } from './K22.shared';

// ---------------------------------------------------------------- the core measures (c1)

const roi = figureTemplate({
  id: 'K24.return-on-investment-from-core-measures',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build: retry((rng) => {
    const units = rng.step(4000, 20_000, 1000);
    const [price, material, freight] = [rng.step(300, 900, 20), rng.step(80, 260, 10), rng.step(10, 40, 5)];
    const t = units * (price - material - freight);
    const [pay, rest] = [rng.step(400_000, 1_800_000, 50_000), rng.step(200_000, 900_000, 50_000)];
    const inv = rng.step(3_000_000, 12_000_000, 500_000);
    const profit = t - pay - rest;
    const answer = (100 * profit) / inv;
    if (answer < 5 || answer > 45) return null;
    return {
      text: `${pickFirm(rng)} sold ${count(units)} lamps in the year at ${rupees(price)} each. Material cost ${rupees(material)} and freight ${rupees(freight)} for each lamp. Pay, by the month, came to ${rupees(pay)}, and rent, power and other cost of the year to ${rupees(rest)}. The money tied up in stock, machines and buildings is ${rupees(inv)}. What is the **return on investment** in throughput accounting?`,
      conventions: ['Give the percentage to two decimal places.'],
      hints: ['Throughput is sales less all cost that is totally variable.', 'Take off the operating expense, and compare with the investment.'],
      working: [
        { title: 'Throughput', text: `${count(units)} × (${rupees(price)} − ${rupees(material)} − ${rupees(freight)}) = ${rupees(t)}` },
        { title: 'Net profit', text: `${rupees(t)} − ${rupees(pay + rest)} = ${rupees(profit)}` },
        { title: 'Return', text: `${rupees(profit)} ÷ ${rupees(inv)} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Throughput is ${rupees(t)}. Monthly pay belongs to the operating expense, since it does not move with single lamps. Three figures are enough: throughput, operating expense and investment give the return of ${dec(answer)}%.`,
      answer,
      errors: keyed(rng, [
        err((100 * t) / inv, 'Forgot the operating expense.', 'This is the investment turnover, written as a percentage.'),
        err((100 * (t - pay)) / inv, 'Took off the pay only.', 'Rent, power and the rest are operating expense too.'),
        err((100 * (profit + units * freight)) / inv, 'Left out the freight.', 'It is paid for each lamp sold, so it lowers throughput.'),
        err((100 * profit) / (inv + pay + rest), 'Added the operating expense to the investment.', 'It is money spent, not money tied up.'),
        err((100 * (t - rest)) / inv, 'Left out the pay.', 'It is part of the operating expense.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [price = NaN, material = NaN, freight = NaN, pay = NaN, rest = NaN, inv = NaN] = amounts(q);
    return (100 * (grab(q, /sold ([\d,]+) lamps/) * (price - material - freight) - pay - rest)) / inv;
  },
});

const productivity = figureTemplate({
  id: 'K24.throughput-needed-for-a-productivity',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build: retry((rng) => {
    const expense = rng.step(300_000, 1_500_000, 50_000);
    const goal = rng.pick([1.2, 1.25, 1.4, 1.5, 1.6]);
    const [price, material] = [rng.step(200, 800, 20), rng.step(50, 300, 10)];
    const piece = rng.step(10, 40, 5);
    const t = price - material - piece;
    const answer = (expense * goal) / t;
    if (t < 60 || !whole(answer)) return null;
    return {
      text: `A workshop of ${pickFirm(rng)} has an operating expense of ${rupees(expense)} a month. It makes one kind of bag, sold at ${rupees(price)}. Material costs ${rupees(material)} a bag, and the sewers are paid only by the piece, ${rupees(piece)} a bag, which is **not** in the operating expense. How many bags must be sold in a month for a **productivity of ${goal}**?`,
      conventions: ['Productivity is throughput ÷ operating expense.'],
      hints: ['Pay that is due only for each piece is totally variable.', 'Which throughput is needed in the month?'],
      working: [
        { title: 'Throughput of a bag', text: `${rupees(price)} − ${rupees(material)} − ${rupees(piece)} = ${rupees(t)}` },
        { title: 'Throughput needed', text: `${goal} × ${rupees(expense)} = ${rupees(expense * goal)}` },
        { title: 'Bags', text: `${rupees(expense * goal)} ÷ ${rupees(t)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)} bags. Labour is mostly operating expense, but pay by the piece ends with the piece. So it is taken off the price like material.`,
      answer,
      errors: keyed(rng, [
        err((expense * goal) / (price - material), 'Left out the pay for each piece.', 'It is paid only if a bag is made, so it is totally variable.'),
        err(expense / t, 'Stopped where throughput equals the operating expense.', 'This is a productivity of one.'),
        err((expense * goal) / price, 'Used the price as throughput.', 'Material and pay for each piece come off first.'),
        err((expense * (goal + 1)) / t, 'Added the ratio to the expense.', 'Throughput is the ratio times the expense, not more.'),
        err((expense * goal) / (t - piece), 'Took off the pay for a piece twice.', 'It is paid once for each bag.'),
      ].map((e) => ({ ...e, value: Math.ceil(e.value - 1e-9) })), 5),
    };
  }),
  check: (q) => {
    const [expense = NaN, price = NaN, material = NaN, piece = NaN] = amounts(q);
    return (expense * grab(q, /productivity of ([\d.]+)\*\*/)) / (price - material - piece);
  },
});

// ---------------------------------------------------------------- the chain (c2)

const chain = figureTemplate({
  id: 'K24.units-the-chain-can-make',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build: retry((rng) => {
    const hours = rng.pick([40, 45, 48]);
    const names = ['Cutting', 'Welding', 'Painting', 'Packing'];
    const minutes = names.map(() => rng.pick([2, 2.5, 3, 4, 5, 6, 7.5, 8, 10]));
    const machines = names.map(() => rng.int(1, 4));
    const stop = names.map(() => rng.pick([0, 2, 3, 4, 5]));
    const cap = names.map((_, i) => (at(machines, i) * (hours - at(stop, i)) * 60) / at(minutes, i));
    const answer = Math.min(...cap);
    const slow = cap.indexOf(answer);
    const order = Math.ceil((answer * rng.pick([1.1, 1.2, 1.3])) / 10) * 10;
    if (!whole(...cap) || cap.filter((c) => c < answer * 1.08).length !== 1 || at(stop, slow) === 0) return null;
    const plain = names.map((_, i) => (at(machines, i) * hours * 60) / at(minutes, i));
    return {
      text: `Each frame at ${pickFirm(rng)} passes four stations in turn. A week has ${hours} hours. The stops in the table are for each machine and week. Customers would take ${count(order)} frames a week. How many **can be sold** in a week?`,
      tables: [table(['Station', 'Machines', 'Minutes for a frame', 'Stops in hours'], names.map((x, i) => [x, String(at(machines, i)), String(at(minutes, i)), String(at(stop, i))]))],
      conventions: ['There is no stock between the stations. All frames are sound.'],
      hints: ['How many frames can each station make in the week?', 'The chain is as strong as its weakest station.'],
      working: [
        { title: 'Frames each station can make', text: names.map((x, i) => `${x} ${count(at(cap, i))}`).join('; ') },
        { title: 'Bottleneck', text: `${at(names, slow)}: ${at(machines, slow)} × ${hours - at(stop, slow)} × 60 ÷ ${at(minutes, slow)} = ${count(answer)}` },
      ],
      explanation: `${at(names, slow)} sets the pace, with ${count(answer)} frames. The other stations have hours to spare. To use them would only pile up half-made frames. The first thing to do is to cut the ${at(stop, slow)} hours of stops at this station.`,
      answer,
      errors: keyed(rng, [
        err(at(plain, slow), 'Left out the stops of the slowest station.', 'Frames are lost for good while the bottleneck stands.'),
        err([...cap].sort((a, b) => a - b)[1] ?? NaN, 'Took the second slowest station.', 'One station makes still fewer.'),
        err(order, 'Took what customers would buy.', 'The chain cannot make so many.'),
        err(sum(cap) / 4, 'Took the average of the stations.', 'A fast station cannot make up for a slow one.'),
        err(answer / at(machines, slow), 'Counted one machine only.', `${at(names, slow)} has ${at(machines, slow)} of them.`),
        err((answer * (hours - 2 * at(stop, slow))) / (hours - at(stop, slow)), 'Took off the stops twice.', 'The capacity left after the stops is the answer.'),
      ].map((e) => ({ ...e, value: Math.floor(e.value + 1e-9) })), 6),
    };
  }),
  check: (q) => {
    const h = grab(q, /has (\d+) hours/);
    return Math.min(grab(q, /take ([\d,]+) frames/), ...['Cutting', 'Welding', 'Painting', 'Packing'].map((s) => (val(q, s, 1) * (h - val(q, s, 3)) * 60) / val(q, s, 2)));
  },
});

// ---------------------------------------------------------------- the best use of the bottleneck (c3)

const mix = figureTemplate({
  id: 'K24.throughput-of-the-best-mix',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const names = ['Chairs', 'Tables', 'Shelves'];
    const ones = ['chair', 'table', 'shelf'];
    const [prices, materials] = [names.map(() => rng.step(400, 1600, 50)), names.map(() => rng.step(100, 700, 20))];
    const minutes = names.map(() => rng.pick([5, 8, 10, 12, 15, 20, 25]));
    const demand = names.map(() => rng.step(40, 200, 10));
    const t = names.map((_, i) => at(prices, i) - at(materials, i));
    const each = t.map((x, i) => x / at(minutes, i));
    const byMinute = [0, 1, 2].sort((a, b) => at(each, b) - at(each, a));
    const byUnit = [0, 1, 2].sort((a, b) => at(t, b) - at(t, a));
    const have = rng.step(1800, 3600, 60);
    const fill = (order: number[]) => {
      let left = have;
      return order.reduce((s, i) => {
        const n = Math.min(at(demand, i), left / at(minutes, i));
        left -= n * at(minutes, i);
        return s + n * at(t, i);
      }, 0);
    };
    const units = (order: number[]) => { let left = have; return order.map((i) => { const n = Math.min(at(demand, i), left / at(minutes, i)); left -= n * at(minutes, i); return n; }); };
    const made = units(byMinute);
    const answer = fill(byMinute);
    if (t.some((x) => x < 60) || !whole(...made) || at(made, 2) <= 0 || at(made, 2) >= at(demand, at(byMinute, 2)) || byMinute[0] === byUnit[0]) return null;
    if (at(each, at(byMinute, 0)) - at(each, at(byMinute, 1)) < 2 || at(each, at(byMinute, 1)) - at(each, at(byMinute, 2)) < 2) return null;
    const last = at(byMinute, 2);
    return {
      text: `At ${pickFirm(rng)} all goods pass one spray booth, which is the bottleneck. It is open for ${count(have)} minutes a week. All other cost is fixed. What is the **highest throughput** that the firm can earn in a week?`,
      tables: [table(['Product', 'Price (₹)', 'Material (₹)', 'Minutes in the booth', 'Most that can be sold'], names.map((x, i) => [x, count(at(prices, i)), count(at(materials, i)), String(at(minutes, i)), String(at(demand, i))]))],
      hints: ['What does each product earn for a minute in the booth?', 'Fill the minutes in this order, up to the demand.'],
      working: [
        { title: 'Throughput for a minute', text: names.map((x, i) => `${x} ${rupees(at(t, i))} ÷ ${at(minutes, i)} = ${rate(at(each, i))}`).join('; ') },
        { title: 'Plan', text: byMinute.map((i, k) => `${count(at(made, k))} ${at(made, k) === 1 ? at(ones, i) : at(names, i).toLowerCase()} (${count(at(made, k) * at(minutes, i))} minutes)`).join(', ') },
        { title: 'Throughput', text: `${byMinute.map((i, k) => `${count(at(made, k))} × ${rupees(at(t, i))}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `${at(names, at(byMinute, 0))} come first, since they earn most for each minute in the booth. ${at(names, at(byUnit, 0))} earn most for each piece, but they hold the booth longer for it. The last minutes go to ${at(names, last).toLowerCase()}.`,
      answer,
      errors: keyed(rng, [
        err(fill(byUnit), 'Ranked by throughput for each piece.', 'What is scarce is the minutes, so rank by what a minute earns.'),
        err(sum(names.map((_, i) => at(demand, i) * at(t, i))), 'Met the whole demand.', 'The booth is not open long enough.'),
        err(answer - at(made, 2) * at(t, last), 'Left the last minutes empty.', `They still earn ${rate(at(each, last))} each.`),
        err(have * at(each, at(byMinute, 0)), 'Gave all minutes to the best product.', `Only ${count(at(demand, at(byMinute, 0)))} of it can be sold.`),
        err(fill([...byMinute].reverse()), 'Began with the product that earns least for a minute.', 'Turn the order round.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })), 5),
    };
  }),
  check: (q) => {
    const rows = ['Chairs', 'Tables', 'Shelves'].map((l) => ({ t: val(q, l, 1) - val(q, l, 2), m: val(q, l, 3), d: val(q, l, 4) }));
    let left = grab(q, /open for ([\d,]+) minutes/);
    let s = 0;
    for (const r of rows.sort((a, b) => b.t / b.m - a.t / a.m)) { const n = Math.min(r.d, left / r.m); s += n * r.t; left -= n * r.m; }
    return s;
  },
});

// ---------------------------------------------------------------- ratios (c4)

const ratio = figureTemplate({
  id: 'K24.ratio-of-a-product',
  conceptId: 'c4',
  difficulty: 'easy',
  format: INDEX,
  build: retry((rng) => {
    const hours = rng.step(400, 2000, 100);
    const cost = hours * rng.step(200, 900, 20);
    const [price, material, other] = [rng.step(300, 1500, 50), rng.step(80, 600, 20), rng.step(20, 90, 10)];
    const time = rng.pick([0.25, 0.4, 0.5, 0.75, 0.8, 1.25, 1.5, 2]);
    const answer = (price - material) / time / (cost / hours);
    if (price - material < 100 || price - material - other < 40 || answer < 0.6 || answer > 4) return null;
    return {
      text: `A press is the bottleneck of ${pickFirm(rng)}. It runs ${count(hours)} hours a month. All factory cost except material comes to ${rupees(cost)} a month. A gear is sold at ${rupees(price)} and needs material for ${rupees(material)} and ${time} hours at the press. The cost records also show ${rupees(other)} of wages for each gear, which are part of the monthly factory cost. What is the **throughput accounting ratio** of the gear?`,
      hints: ['Return for an hour at the bottleneck: throughput of a gear ÷ its hours there.', 'Cost of an hour: factory cost ÷ hours of the bottleneck.'],
      working: [
        { title: 'Return for an hour', text: `(${rupees(price)} − ${rupees(material)}) ÷ ${time} = ${rate((price - material) / time)}` },
        { title: 'Cost of an hour', text: `${rupees(cost)} ÷ ${count(hours)} = ${rupees(cost / hours)}` },
        { title: 'Ratio', text: `${rate((price - material) / time)} ÷ ${rupees(cost / hours)} = ${dec(answer)}` },
      ],
      explanation: answer > 1
        ? `An hour spent on gears earns ${dec(answer)} times what an hour of the factory costs. If the whole month could be filled with gears, the firm would make a profit.`
        : `An hour spent on gears earns less than an hour of the factory costs. A month filled with gears alone would end in a loss. Even so, gears help as long as no better product wants the hours, since the factory cost is due in any case.`,
      answer,
      errors: keyed(rng, [
        err((price - material - other) / time / (cost / hours), 'Took off the wages as well.', 'They are already in the factory cost.'),
        err((cost / hours) / ((price - material) / time), 'Turned the ratio round.', 'The return stands above, and the cost below.'),
        err(((price - material) * time) / (cost / hours), 'Multiplied by the hours.', 'A gear that takes longer earns less in an hour.'),
        err(price / time / (cost / hours), 'Used the price and not the throughput.', 'Material has to be paid first.'),
        err((price - material) / (cost / hours), 'Left out the hours of a gear.', `It holds the press for ${time} hours.`),
      ], 5),
    };
  }),
  check: (q) => {
    const [cost = NaN, price = NaN, material = NaN] = amounts(q);
    return ((price - material) * grab(q, /runs ([\d,]+) hours/)) / (grab(q, /and ([\d.]+) hours at/) * cost);
  },
});

const priceFor = figureTemplate({
  id: 'K24.price-for-a-ratio',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const minutes = rng.step(6000, 15_000, 600);
    const perMinute = rng.step(10, 40, 2);
    const cost = minutes * perMinute;
    const [material, fee] = [rng.step(60, 500, 10), rng.pick([4, 5, 8, 10])];
    const [time, goal] = [rng.pick([4, 5, 6, 8, 10, 12, 15]), rng.pick([1.2, 1.25, 1.4, 1.5])];
    const need = time * perMinute * goal;
    const answer = (material + need) / (1 - fee / 100);
    if (!whole(need, answer)) return null;
    return {
      text: `${pickFirm(rng)} plans a new tap. It would need material for ${rupees(material)} and ${time} minutes in the furnace, which is the bottleneck. The furnace runs ${count(minutes)} minutes a week, and the factory costs ${rupees(cost)} a week. The seller gets ${fee}% of the price of each tap. At **which price** would the tap have a throughput accounting ratio of ${goal}?`,
      hints: ['Which throughput does a tap need for its minutes in the furnace?', 'The fee is a part of the price and is totally variable.'],
      working: [
        { title: 'Cost of a minute', text: `${rupees(cost)} ÷ ${count(minutes)} = ${rupees(perMinute)}` },
        { title: 'Throughput needed', text: `${time} × ${rupees(perMinute)} × ${goal} = ${rupees(need)}` },
        { title: 'Price', text: `(${rupees(material)} + ${rupees(need)}) ÷ ${dec(1 - fee / 100)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the tap leaves ${rupees(need)} after material and fee. Whether it should be made depends on more than its own ratio: it must earn more for a minute than the product whose minutes it would take.`,
      answer,
      errors: keyed(rng, [
        err(material + need, 'Left out the fee of the seller.', `It takes ${fee}% of the price.`),
        err((material + need) * (1 + fee / 100), 'Added the fee to the sum of material and throughput.', 'The fee is a part of the price, not of the cost.'),
        err((material + time * perMinute) / (1 - fee / 100), 'Aimed at a ratio of one.', 'Then the tap would only cover the cost of its minutes.'),
        err(((material + time * perMinute) * goal) / (1 - fee / 100), 'Multiplied the material by the ratio as well.', 'The ratio belongs to the cost of the minutes.'),
        err(need / (1 - fee / 100), 'Forgot the material.', 'It has to be paid from the price.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })), 5),
    };
  }),
  check: (q) => {
    const [material = NaN, cost = NaN] = amounts(q);
    return (material + (grab(q, /and (\d+) minutes in the furnace/) * cost * grab(q, /ratio of ([\d.]+)\?/)) / grab(q, /runs ([\d,]+) minutes/)) / (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

const factory = figureTemplate({
  id: 'K24.ratio-of-the-factory',
  conceptId: 'c4',
  difficulty: 'complex',
  format: INDEX,
  build: retry((rng) => {
    const have = rng.step(2000, 6000, 200);
    const [ma, mb] = [rng.pick([4, 5, 8, 10]), rng.pick([4, 5, 8, 10, 12])];
    const [ta, tb] = [rng.step(120, 600, 20), rng.step(80, 500, 20)];
    const da = rng.step(80, 400, 20);
    const cost = have * rng.pick([15, 18, 20, 24, 25, 30]);
    const left = have - da * ma;
    const nb = left / mb;
    const db = Math.ceil((nb * rng.pick([1.2, 1.4, 1.6])) / 10) * 10;
    const total = da * ta + nb * tb;
    const answer = total / cost;
    const [ra, rb] = [(ta / ma) / (cost / have), (tb / mb) / (cost / have)];
    if (left < 0.25 * have || !whole(nb) || ra <= rb + 0.2 || answer < 0.8 || answer > 2.6 || Math.abs(rb - 1) < 0.05) return null;
    return {
      text: `The oven of ${pickFirm(rng)} is its bottleneck and runs ${count(have)} minutes a week. The factory costs ${rupees(cost)} a week. Rolls bring a throughput of ${rupees(ta)} a box and need ${ma} minutes a box. Cakes bring ${rupees(tb)} and need ${mb} minutes. At most ${count(da)} boxes of rolls and ${count(db)} boxes of cakes can be sold. The firm uses the oven in the best way. What is the ratio of the **whole factory** in a week?`,
      conventions: ['The ratio of the factory is its whole throughput ÷ its whole factory cost.'],
      hints: ['Which product earns more for a minute in the oven?', 'Add up the throughput of the best plan, and compare it with the cost of the week.'],
      working: [
        { title: 'For a minute', text: `Rolls ${rate(ta / ma)}, cakes ${rate(tb / mb)}` },
        { title: 'Plan', text: `${count(da)} rolls take ${count(da * ma)} minutes. The other ${count(left)} minutes make ${count(nb)} cakes` },
        { title: 'Throughput', text: `${count(da)} × ${rupees(ta)} + ${count(nb)} × ${rupees(tb)} = ${rupees(total)}` },
        { title: 'Ratio', text: `${rupees(total)} ÷ ${rupees(cost)} = ${dec(answer)}` },
      ],
      explanation: `The ratio of the factory is ${dec(answer)}, between ${dec(ra)} for rolls and ${dec(rb)} for cakes, weighted with the minutes of each.${rb < 1 ? ' Cakes have a ratio below one, but to drop them would lower the profit: their minutes would stand empty, and the factory costs the same.' : ' It shows at once whether the week ends with a profit.'}`,
      answer,
      errors: keyed(rng, [
        err((ra + rb) / 2, 'Took the plain average of the two ratios.', 'The minutes of the two products differ.'),
        err((da * ta) / cost, 'Counted the rolls only.', 'The cakes add throughput in the minutes that are left.'),
        err((da * ta + db * tb) / cost, 'Took all cakes that can be sold.', `There are minutes for only ${count(nb)}.`),
        err(ra, 'Gave the ratio of the better product.', 'Not all minutes can be filled with rolls.'),
        err(have / mb >= db ? (db * tb + ((have - db * mb) / ma) * ta) / cost : (have / mb) * (tb / cost), 'Began with the cakes.', 'They earn less for a minute.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [cost = NaN, ta = NaN, tb = NaN] = amounts(q);
    const [have, ma, mb] = [grab(q, /runs ([\d,]+) minutes/), grab(q, /need (\d+) minutes a box/), grab(q, /and need (\d+) minutes\./)];
    const da = grab(q, /most ([\d,]+) boxes/);
    return (da * ta + ((have - da * ma) / mb) * tb) / cost;
  },
});

// ---------------------------------------------------------------- the week (c5)

const efficiency = figureTemplate({
  id: 'K24.efficiency-of-the-week',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: retry((rng) => {
    const have = rng.step(4000, 12_000, 200);
    const perMinute = rng.pick([12, 15, 18, 20, 25, 30]);
    const plan = have * perMinute;
    const actual = Math.round((plan * rng.pick([0.96, 0.98, 1.03, 1.05, 1.08])) / 1000) * 1000;
    const [ma, mb] = [rng.pick([4, 5, 6]), rng.pick([8, 10, 12])];
    const na = rng.step(400, 1200, 20);
    const nb = Math.round((have * rng.pick([0.82, 0.86, 0.9, 0.94]) - na * ma) / mb / 5) * 5;
    const earned = na * ma + nb * mb;
    const answer = (100 * earned * perMinute) / actual;
    if (nb < 50 || earned >= have || actual === plan || answer > 99 || answer < 70) return null;
    return {
      text: `The mill is the bottleneck of ${pickFirm(rng)}. It was open for ${count(have)} minutes last week, and the factory was planned to cost ${rupees(plan)}. It made ${count(na)} rods of ${ma} standard minutes and ${count(nb)} plates of ${mb} standard minutes. The factory really cost ${rupees(actual)}. What was the **throughput efficiency** of the week?`,
      conventions: ['Throughput efficiency is throughput cost ÷ actual factory cost. The standard minutes are valued at the planned cost of a minute. Give the percentage to two decimal places.'],
      hints: ['What did the week’s output earn in standard minutes?', 'Value them at the planned cost of a minute.'],
      working: [
        { title: 'Planned cost of a minute', text: `${rupees(plan)} ÷ ${count(have)} = ${rupees(perMinute)}` },
        { title: 'Standard minutes made', text: `${count(na)} × ${ma} + ${count(nb)} × ${mb} = ${count(earned)}` },
        { title: 'Throughput cost', text: `${count(earned)} × ${rupees(perMinute)} = ${rupees(earned * perMinute)}` },
        { title: 'Efficiency', text: `${rupees(earned * perMinute)} ÷ ${rupees(actual)} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `The week reached ${dec(answer)}%. ${count(have - earned)} minutes of the mill brought nothing, and the factory cost ${rupees(Math.abs(actual - plan))} ${actual > plan ? 'more' : 'less'} than planned. The lost minutes matter most: each would have brought throughput, not only its cost.`,
      answer,
      errors: keyed(rng, [
        err((100 * earned) / have, 'Compared the minutes only.', 'The actual cost of the week differs from the plan.'),
        err((100 * plan) / actual, 'Compared planned with actual cost.', 'What counts is the output, in standard minutes.'),
        err((100 * actual) / (earned * perMinute), 'Turned the ratio round.', 'The throughput cost stands above.'),
        err((100 * earned * perMinute * plan) / (actual * actual), 'Took off the change in cost twice.', 'It is in the actual cost already.'),
        err((100 * (na + nb) * ((ma + mb) / 2) * perMinute) / actual, 'Used the average of the two standard times.', 'The numbers of rods and plates differ.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [plan = NaN, actual = NaN] = amounts(q);
    const minutes = grab(q, /made ([\d,]+) rods/) * grab(q, /rods of (\d+) standard/) + grab(q, /and ([\d,]+) plates/) * grab(q, /plates of (\d+) standard/);
    return ((minutes * plan) / grab(q, /open for ([\d,]+) minutes/) / actual) * 100;
  },
});

const lostTime = figureTemplate({
  id: 'K24.what-a-stop-of-the-bottleneck-costs',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const lost = rng.step(60, 300, 15);
    const [ta, ma] = [rng.step(200, 800, 20), rng.pick([4, 5, 6, 8, 10])];
    const [tb, mb] = [rng.step(100, 600, 20), rng.pick([4, 5, 6, 8, 10, 12, 15])];
    const [ra, rb] = [ta / ma, tb / mb];
    const cost = rng.step(12, 30, 2);
    const save = rng.step(300, 1500, 50);
    const answer = lost * rb - save;
    if (ra < rb * 1.25 || !whole(lost / mb, answer) || answer < 500 || rb <= cost + 2) return null;
    return {
      text: `The saw is the bottleneck of ${pickFirm(rng)}. Each week it makes all the doors that can be sold, at a throughput of ${rupees(ta)} for ${ma} minutes. The rest of its time goes to window frames, at ${rupees(tb)} for ${mb} minutes, and more frames could be sold than there is time for. The cost of the factory is ${rupees(cost)} for each minute of the saw. The saw stands still for ${lost} minutes a week while its blade is changed. A second set of blades would end this at a cost of ${rupees(save)} a week. What would the firm **gain in a week**?`,
      conventions: ['The minutes that are lost do not make fewer doors, since the doors are cut first.'],
      hints: ['What would be made in the minutes that are won?', 'The cost of the factory is the same with or without the stop.'],
      working: [
        { title: 'Won minutes', text: `${lost} ÷ ${mb} = ${count(lost / mb)} more frames` },
        { title: 'Throughput', text: `${count(lost / mb)} × ${rupees(tb)} = ${rupees(lost * rb)}` },
        { title: 'Gain', text: `${rupees(lost * rb)} − ${rupees(save)} = ${rupees(answer)}` },
      ],
      explanation: `The firm gains ${rupees(answer)} a week. A minute of the bottleneck is worth what it would earn in its **next** use, which is ${rate(rb)} here. Doors earn more for a minute, but all doors are sold already.`,
      answer,
      errors: keyed(rng, [
        err(lost * ra - save, 'Valued the minutes at the better product.', 'No more doors can be sold.'),
        err(lost * cost - save, 'Valued the minutes at the cost of the factory.', 'This cost is due in any case. What was lost is throughput.'),
        err(lost * rb, 'Forgot the cost of the blades.', `They cost ${rupees(save)} a week.`),
        err((lost * (ra + rb)) / 2 - save, 'Took the average of the two products.', 'Only frames would be added.'),
        err(lost * (rb - cost) - save, 'Charged the factory cost to the new frames.', 'The factory does not cost more when the saw runs longer.'),
      ].filter((e) => e.value > 0).map((e) => ({ ...e, value: Math.round(e.value) })), 5),
    };
  }),
  check: (q) => {
    const [, tb = NaN, , save = NaN] = amounts(q);
    return (grab(q, /still for (\d+) minutes/) / grab(q, /window frames, at ₹ [\d,]+ for (\d+) minutes/)) * tb - save;
  },
});

// ---------------------------------------------------------------- widening the bottleneck (c6)

const outside = figureTemplate({
  id: 'K24.most-to-pay-for-outside-work',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const [ta, ma] = [rng.step(200, 900, 20), rng.pick([5, 6, 8, 10])];
    const [tb, mb] = [rng.step(100, 600, 10), rng.pick([4, 5, 8, 10, 12, 15])];
    const worth = tb / mb;
    const answer = ma * worth;
    const [cost, fetch] = [rng.step(10, 30, 2), rng.step(10, 40, 5)];
    if (ta / ma < worth * 1.2 || !whole(answer) || worth <= cost + 2 || answer - fetch < 30) return null;
    return {
      text: `Drilling is the bottleneck of ${pickFirm(rng)}. All pumps that can be sold are made, and each brings a throughput of ${rupees(ta)} for ${ma} minutes of drilling. The other minutes go to valves, with ${rupees(tb)} for ${mb} minutes, and many more valves could be sold. The factory cost is ${rupees(cost)} for a minute of drilling. An outside shop offers to drill some of the pumps. To bring a pump there and back costs ${rupees(fetch)}. What is the **most** that the firm can pay the shop for a pump without losing by it?`,
      hints: ['How many minutes of drilling does the firm win for each pump?', 'What would it make in these minutes?'],
      working: [
        { title: 'Won for each pump', text: `${ma} minutes of drilling` },
        { title: 'Worth in valves', text: `${ma} × ${rupees(tb)} ÷ ${mb} = ${rupees(answer)}` },
        { title: 'Most to pay', text: `${rupees(answer)} − ${rupees(fetch)} = ${rupees(answer - fetch)}` },
      ],
      explanation: `Up to ${rupees(answer - fetch)} for a pump the firm wins. The pump is sold in any case. What the shop adds are valves, so their throughput sets the limit, and not the throughput of the pump or the cost of the drilling hour.`,
      answer: answer - fetch,
      errors: keyed(rng, [
        err(ta - fetch, 'Took the throughput of the pump.', 'The pump is made and sold without the shop as well.'),
        err(ma * cost - fetch, 'Took the factory cost of the minutes.', 'This cost does not end when the shop drills.'),
        err(answer, 'Left out the transport.', `It costs ${rupees(fetch)} for a pump.`),
        err(answer + fetch, 'Added the transport.', 'The firm pays it, so less is left for the shop.'),
        err(tb - fetch, 'Took one valve for each pump.', `In ${ma} minutes the firm drills ${dec(ma / mb)} valves.`),
      ].filter((e) => e.value > 0), 5),
    };
  }),
  check: (q) => {
    const [, tb = NaN, , fetch = NaN] = amounts(q);
    return (tb * grab(q, /for (\d+) minutes of drilling/)) / grab(q, /valves, with ₹ [\d,]+ for (\d+) minutes/) - fetch;
  },
});

const moves = figureTemplate({
  id: 'K24.gain-when-the-bottleneck-moves',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const names = ['Casting', 'Milling', 'Coating'];
    const low = rng.step(400, 700, 20);
    const second = low + rng.step(40, 160, 20);
    const third = second + rng.step(40, 200, 20);
    const demand = third + rng.step(-20, 200, 20);
    const t = rng.step(80, 400, 10);
    const [c1, c2] = [rng.step(2000, 18_000, 500), rng.step(2000, 18_000, 500)];
    const [a1, a2] = [second - low + rng.step(100, 300, 20), third - second + rng.step(100, 300, 20)];
    const top = Math.min(low + a1, second + a2, third, demand);
    const one = (second - low) * t - c1;
    const both = (top - low) * t - c1 - c2;
    const answer = Math.max(one, both);
    const order = rng.shuffle([0, 1, 2]);
    const cap = [low, second, third];
    if (answer < 2000 || Math.abs(one - both) < 1000 || demand <= second || (one <= 0 && both <= 0)) return null;
    const bothBest = both > one;
    // Both offers win far more often. Most of these are passed over, so that each answer turns up.
    if (bothBest && rng.next() > 0.12) return null;
    const place = (k: number) => at(names, order.indexOf(k));
    return {
      text: `Each valve body at ${pickFirm(rng)} passes three stations. The table shows what each can do in a week. Customers would take ${count(demand)} a week, and each one brings a throughput of ${rupees(t)}. Two offers can be taken alone or together. **First:** ${count(a1)} more units a week at ${place(0)}, for ${rupees(c1)} a week. **Second:** ${count(a2)} more units a week at ${place(1)}, for ${rupees(c2)} a week. What is the **highest gain** in a week?`,
      tables: [table(['Station', 'Units a week today'], names.map((x, i) => [x, count(at(cap, at(order, i)))]))],
      conventions: ['All other cost stays the same. Each offer is taken as a whole or not at all.'],
      hints: ['After the first offer, which station is the slowest?', 'Test each offer alone and both together.'],
      working: [
        { title: 'Today', text: `${count(low)} units, limited by ${place(0)}` },
        { title: 'First offer alone', text: `Now ${place(1)} is the limit, at ${count(second)}: ${count(second - low)} × ${rupees(t)} − ${rupees(c1)} = ${one >= 0 ? rupees(one) : `−${rupees(-one)}`}` },
        { title: 'Second offer alone', text: `No more units, as ${place(0)} is still the limit: a loss of ${rupees(c2)}` },
        { title: 'Both', text: `${count(top)} units: ${count(top - low)} × ${rupees(t)} − ${rupees(c1 + c2)} = ${both >= 0 ? rupees(both) : `−${rupees(-both)}`}` },
      ],
      explanation: `${bothBest ? 'Both offers together' : 'The first offer alone'}: ${rupees(answer)}. When a bottleneck is widened, another one takes its place. So the additional units have to be counted up to the next limit, and offers must be tested together.`,
      answer,
      errors: keyed(rng, [
        err(a1 * t - c1, `Counted all ${count(a1)} additional units of ${place(0)}.`, `${place(1)} can do only ${count(second)}.`),
        err(bothBest ? one : both, bothBest ? 'Stopped after the first offer.' : 'Took both offers.', bothBest ? 'With the second offer as well, the gain is higher.' : 'The second offer costs more than it adds.'),
        err((top - low) * t - c1, 'Forgot the cost of the second offer.', 'Without it, this number of units cannot be made.'),
        err((demand - low) * t - c1 - c2, 'Raised the output up to the demand.', 'A station stops it before.'),
        err((second - low) * t, 'Left out the cost of the offer.', 'It has to be paid each week.'),
      ].filter((e) => e.value > 0), 5),
    };
  }),
  check: (q) => {
    const stations = ['Casting', 'Milling', 'Coating'];
    const cap = stations.map((s) => val(q, s));
    const [t = NaN, c1 = NaN, c2 = NaN] = amounts(q);
    const add = (re: RegExp) => { const m = re.exec(q.prompt.text); return { n: Number((m?.[1] ?? '').replace(/,/g, '')), at: stations.indexOf(m?.[2] ?? '') }; };
    const [one, two] = [add(/First:\*\* ([\d,]+) more units a week at (\w+)/), add(/Second:\*\* ([\d,]+) more units a week at (\w+)/)];
    const demand = grab(q, /take ([\d,]+) a week/);
    const profit = (x: boolean, y: boolean) => Math.min(demand, ...cap.map((c, i) => c + (x && one.at === i ? one.n : 0) + (y && two.at === i ? two.n : 0))) * t - (x ? c1 : 0) - (y ? c2 : 0);
    return Math.max(profit(true, false), profit(false, true), profit(true, true)) - profit(false, false);
  },
});

// ---------------------------------------------------------------- labour that can be avoided, and stock (c7)

const hoursOf = (h: number) => `${h} ${h === 1 ? 'hour' : 'hours'}`;
const avoidable = figureTemplate({
  id: 'K24.lost-by-the-throughput-ranking',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const have = rng.step(300, 900, 60);
    const [ma, mb] = [rng.pick([1, 1.5, 2, 3]), rng.pick([1, 1.5, 2, 3, 4])];
    const [ta, tb] = [rng.step(200, 900, 20), rng.step(200, 900, 20)];
    const [wa, wb] = [rng.step(80, 400, 10), rng.step(20, 200, 10)];
    const [na, nb] = [have / ma, have / mb];
    const profit = [na * (ta - wa), nb * (tb - wb)] as const;
    const answer = profit[1] - profit[0];
    if (!whole(na, nb) || ta / ma <= (tb / mb) * 1.05 || answer < 5000 || profit[0] <= 0 ) return null;
    const fixed = rng.step(20_000, 60_000, 5000);
    return {
      text: `The kiln of ${pickFirm(rng)} is its bottleneck, with ${count(have)} hours a month. It can be filled with vases or with bowls, and all of either can be sold. A vase brings a throughput of ${rupees(ta)} and needs ${hoursOf(ma)}. A bowl brings ${rupees(tb)} and needs ${hoursOf(mb)}. Painters from outside are paid only for each piece: ${rupees(wa)} for a vase and ${rupees(wb)} for a bowl. The accountant has put this pay into the operating expense, with ${rupees(fixed)} of rent, and has ranked by throughput. How much **profit** does this ranking cost the firm in a month?`,
      hints: ['Which product does the accountant choose?', 'The painters are paid only if a piece is made. What does an hour of the kiln really leave?'],
      working: [
        { title: 'The accountant’s ranking', text: `Vases ${rate(ta / ma)} an hour, bowls ${rate(tb / mb)}: vases` },
        { title: 'After the painters', text: `Vases (${rupees(ta)} − ${rupees(wa)}) ÷ ${ma} = ${rate((ta - wa) / ma)}; bowls (${rupees(tb)} − ${rupees(wb)}) ÷ ${mb} = ${rate((tb - wb) / mb)}: bowls` },
        { title: 'Month', text: `Bowls ${count(nb)} × ${rupees(tb - wb)} = ${rupees(profit[1])}; vases ${count(na)} × ${rupees(ta - wa)} = ${rupees(profit[0])}` },
        { title: 'Lost', text: rupees(answer) },
      ],
      explanation: `${rupees(answer)} a month. Throughput ranks well when labour is paid in any case. Here it is paid for each piece, so it has to be taken off like material. Throughput and contribution then give the same answer.`,
      answer,
      errors: keyed(rng, [
        err(na * ta - nb * tb, 'Gave the lead of vases in throughput.', 'The pay of the painters has to be taken off.'),
        err(profit[1] - fixed, 'Gave the profit from bowls.', 'The question asks for the difference between the two plans.'),
        err(na * wa - nb * wb, 'Compared only what the painters get.', 'The two products also differ in throughput.'),
        err(answer + fixed, 'Counted the rent as well.', 'It is the same with both plans.'),
        err(profit[1] - na * ta + nb * wb, 'Took off the pay for one product only.', 'Both products are painted from outside.'),
        err(answer - fixed, 'Took the rent off the difference.', 'It is the same with both plans.'),
      ].filter((e) => e.value > 0).map((e) => ({ ...e, value: Math.round(e.value) })), 6),
    };
  }),
  check: (q) => {
    const [ta = NaN, tb = NaN, wa = NaN, wb = NaN] = amounts(q);
    const [have, ma, mb] = [grab(q, /with ([\d,]+) hours/), grab(q, /and needs ([\d.]+) hours?\. A bowl/), grab(q, /and needs ([\d.]+) hours?\. Painters/)];
    return (have / mb) * (tb - wb) - (have / ma) * (ta - wa);
  },
});

const costing = figureTemplate({
  id: 'K24.profit-with-stock-at-material-cost',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const made = rng.step(2000, 9000, 500);
    const sold = made - rng.step(200, 1200, 100);
    const [price, material, vary] = [rng.step(200, 700, 20), rng.step(50, 220, 10), rng.step(10, 60, 5)];
    const fixed = made * rng.step(20, 100, 10);
    const answer = sold * (price - material) - made * vary - fixed;
    if (sold < made * 0.7 || answer < 40_000) return null;
    const stock = made - sold;
    return {
      text: `In its first month ${pickFirm(rng)} made ${count(made)} fans and sold ${count(sold)} at ${rupees(price)}. Material cost ${rupees(material)} a fan. Wages and power came to ${rupees(vary)} for each fan made, and fixed factory cost to ${rupees(fixed)}. What profit does a statement in **throughput costing** show?`,
      hints: ['In throughput costing, stock is valued at material only.', 'All other cost of the month is charged at once.'],
      working: [
        { title: 'Throughput', text: `${count(sold)} × (${rupees(price)} − ${rupees(material)}) = ${rupees(sold * (price - material))}` },
        { title: 'Operating expense', text: `${count(made)} × ${rupees(vary)} + ${rupees(fixed)} = ${rupees(made * vary + fixed)}` },
        { title: 'Profit', text: rupees(answer) },
      ],
      explanation: `The profit is ${rupees(answer)}. Marginal costing would show ${rupees(stock * vary)} more, and absorption costing another ${rupees((stock * fixed) / made)}, since they keep a part of the month’s cost in the ${count(stock)} fans in stock. In throughput costing no profit can be made by filling the store.`,
      answer,
      errors: keyed(rng, [
        err(answer + stock * vary, 'Kept wages and power in the stock.', 'This is marginal costing.'),
        err(answer + stock * (vary + fixed / made), 'Kept a share of all factory cost in the stock.', 'This is absorption costing.'),
        err(answer - stock * material, 'Charged the material of all fans made.', 'The material of unsold fans stays in the stock.'),
        err(sold * (price - material) - fixed, 'Left out wages and power.', 'They belong to the operating expense.'),
        err(answer - stock * vary, 'Charged wages and power of the stock twice.', 'They are due once for each fan made.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [price = NaN, material = NaN, vary = NaN, fixed = NaN] = amounts(q);
    return grab(q, /and sold ([\d,]+) at/) * (price - material) - grab(q, /made ([\d,]+) fans/) * vary - fixed;
  },
});

export const figureTemplates: Template[] = [
  roi, productivity, chain, ratio, mix, priceFor, efficiency, lostTime, outside, costing, factory, moves, avoidable,
].map(twoMarks);
