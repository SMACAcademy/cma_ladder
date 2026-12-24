/**
 * C31 figure templates: what customers and channels cost to serve, prices and dropping a product with
 * activity costs, savings from better activities, used and unused capacity, and activity budgets.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { capacityCost } from '@/engine/costing/abc';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, sum, val, withRetries } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const TRIES = 400;
const SHOPS = ['Asha Stores', 'City Mart', 'Lotus Traders', 'Hill View Shops', 'Metro Bazaar', 'Sunrise Agencies'] as const;

// ---------------------------------------------------------------- c2: customers

const serve = figureTemplate({
  id: 'C31.cost-of-serving-a-customer',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, shop] = [pickFirm(rng), rng.pick(SHOPS)];
    const [order, drop, visit] = [10 * rng.int(12, 60), 10 * rng.int(20, 90), 50 * rng.int(6, 30)];
    const [n, each, calls] = [rng.int(12, 40), rng.int(2, 4), rng.int(4, 14)];
    const drops = n * each;
    const answer = n * order + drops * drop + calls * visit;
    return {
      text: `${shop}, a customer of ${f}, sent ${n} orders last year. Each order was delivered in ${each} lots. Sales staff also visited the customer ${calls} times. What did it cost to serve ${shop} for the year?`,
      tables: [table(['Activity', 'Driver', 'Rate'], [['Handling orders', 'Each order', rupees(order)], ['Delivery', 'Each lot delivered', rupees(drop)], ['Sales visits', 'Each visit', rupees(visit)]])],
      hints: ['How many lots were delivered in the year?'],
      working: [
        { title: 'Orders', text: `${n} × ${rupees(order)} = ${rupees(n * order)}` },
        { title: 'Deliveries', text: `${n} × ${each} = ${drops} lots; ${drops} × ${rupees(drop)} = ${rupees(drops * drop)}` },
        { title: 'Visits', text: `${calls} × ${rupees(visit)} = ${rupees(calls * visit)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `The customer used ${n} orders, ${drops} deliveries and ${calls} visits, which cost ${rupees(answer)} in all.`,
      answer,
      errors: [
        err(n * order + n * drop + calls * visit, 'Took one delivery for each order.', `Each order went out in ${each} lots, so there were ${drops} deliveries.`, true),
        err(drops * order + drops * drop + calls * visit, 'Charged the handling of an order for every lot.', 'An order is handled once, however many lots it is sent in.'),
        err(n * (order + each * drop + visit), 'Took one visit for each order.', `There were only ${calls} visits in the year.`),
        err(n * order + drops * drop, 'Left the visits out.', 'Visits are caused by the customer too.'),
        err(each * order + n * drop + calls * visit, 'Mixed up the number of orders and the lots in an order.', `There were ${n} orders and ${drops} lots.`),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /sent (\d+) orders/);
    return n * (val(q, 'Handling orders', 2) + grab(q, /delivered in (\d+) lots/) * val(q, 'Delivery', 2)) + grab(q, /visited the customer (\d+) times/) * val(q, 'Sales visits', 2);
  },
});

const pl = (n: number) => `${n > 0 ? 'Profit' : 'Loss'} of ${rupees(Math.abs(n))}`;

const customerProfit = computedTextTemplate({
  id: 'C31.profit-from-a-customer',
  conceptId: 'c2',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const [f, shop] = [pickFirm(rng), rng.pick(SHOPS)];
    const sales = 10_000 * rng.int(20, 90);
    const [disc, cost] = [rng.pick([5, 8, 10, 12]), rng.pick([60, 65, 70, 72, 75])];
    const [n, urgent, back] = [rng.int(40, 160), rng.int(5, 30), rng.int(4, 40)];
    const [order, rush, ret] = [10 * rng.int(30, 90), 100 * rng.int(8, 30), 50 * rng.int(8, 30)];
    if (urgent >= n) return null;
    const margin = (sales * (100 - disc - cost)) / 100;
    const service = n * order + urgent * rush + back * ret;
    const answer = margin - service;
    if (Math.abs(answer) < 2000 || Math.abs(answer) > 0.25 * sales) return null;
    const errors = signedErrors(rng, answer, [
      err(margin - n * order, 'Charged only the handling of orders.', 'Urgent deliveries and returns cost money too, and this customer caused them.', true),
      err((sales * (100 - cost)) / 100 - service, 'Left the discount out.', `The customer pays ${100 - disc}% of the list price.`),
      err((sales * (100 - disc) * (100 - cost)) / 10_000 - service, 'Took the cost of goods on the price after discount.', 'It is given as a percentage of the list price.'),
      err(margin - (n - urgent) * order - urgent * rush - back * ret, 'Left out the handling of the urgent orders.', 'An urgent order is handled like any other, and then costs extra to deliver.'),
      err(margin - n * order - n * rush - back * ret, 'Charged urgent delivery for every order.', `Only ${urgent} orders were urgent.`),
    ], pl, { mistake: 'Turned profit and loss round.', why: 'There is a loss when the cost to serve is more than the margin on the goods.' });
    if (errors === null) return null;
    return {
      text: `${shop} bought goods with a list price of ${rupees(sales)} from ${f} during the year, at a discount of ${disc}%. The goods cost ${cost}% of the list price. The customer sent ${n} orders, of which ${urgent} were urgent, and returned goods ${back} times. What did ${f} earn or lose on this customer?`,
      tables: [table(['Activity', 'Rate'], [['Handling an order', rupees(order)], ['Extra cost of an urgent delivery', rupees(rush)], ['Handling a return', rupees(ret)]])],
      conventions: ['Returned goods were replaced, so sales are not affected.'],
      hints: ['First find the margin on the goods, then what it cost to serve the customer.'],
      working: [
        { title: 'Margin on goods', text: `${rupees(sales)} × (100 − ${disc} − ${cost})% = ${rupees(margin)}` },
        { title: 'Cost to serve', text: `${n} × ${rupees(order)} + ${urgent} × ${rupees(rush)} + ${back} × ${rupees(ret)} = ${rupees(service)}` },
        { title: 'Result', text: `${rupees(margin)} − ${rupees(service)}: ${pl(answer).toLowerCase()}` },
      ],
      explanation: `The goods bring in ${rupees(margin)} and the service costs ${rupees(service)}, so the result is a ${pl(answer).toLowerCase()}.`,
      correct: pl(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [d = NaN, c = NaN] = percents(q);
    const list = amounts(q)[0] ?? NaN;
    return pl(
      list - (list * d) / 100 - (list * c) / 100 - grab(q, /sent (\d+) orders/) * val(q, 'Handling an order') -
        grab(q, /of which (\d+) were/) * val(q, 'Extra cost of an urgent delivery') - grab(q, /returned goods (\d+) times/) * val(q, 'Handling a return'),
    );
  },
});

const NAMES = ['A', 'B', 'C'] as const;
const bestOf = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
const named = (i: number, n: number) => `Customer ${NAMES[i as 0]}, ${rupees(n)}`;

const bestCustomer = computedTextTemplate({
  id: 'C31.most-profitable-customer',
  conceptId: 'c2',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const cost = rng.pick([60, 65, 70]);
    const sales = [0, 1, 2].map(() => 20_000 * rng.int(12, 45));
    const disc = rng.shuffle([0, 5, 10, 15]).slice(0, 3);
    const orders = [0, 1, 2].map(() => rng.int(10, 90));
    const stops = [0, 1, 2].map(() => rng.int(1, 6) * 10);
    const [order, trip] = [50 * rng.int(6, 20), 100 * rng.int(8, 25)];
    const gross = sales.map((s, i) => (s * (100 - cost - (disc[i] as number))) / 100);
    const net = gross.map((g, i) => g - (orders[i] as number) * order - (stops[i] as number) * trip);
    const best = bestOf(net);
    const big = bestOf(sales);
    const order2 = [...net].sort((a, b) => b - a) as [number, number, number];
    if (net.some((x) => x < 5000) || order2[0] < 1.08 * order2[1]) return null;
    const bestGross = bestOf(gross);
    const noTrip = gross.map((g, i) => g - (orders[i] as number) * order);
    const noDisc = net.map((x, i) => x + (sales[i] as number) * (disc[i] as number) / 100);
    if (best === big && best === bestGross) return null;
    const decoy = best === bestGross ? big : bestGross;
    const errors = [
      err(named(decoy, gross[decoy] as number), 'Ranked the customers by margin on goods and left out the cost of serving them.', 'Orders and deliveries differ from customer to customer.', true),
      err(named(decoy, net[decoy] as number), `Chose the customer with the larger ${decoy === big ? 'sales' : 'margin on goods'}.`, 'More has to be taken off for this customer, and less is left.'),
      err(named(best, noTrip[best] as number), 'Left the deliveries out.', 'Each trip to the customer has a cost.'),
      ...(noDisc[best] === net[best] ? [err(named(best, gross[best] as number), 'Stopped at the margin on goods.', 'The cost to serve comes off as well.')] : [err(named(best, noDisc[best] as number), 'Forgot the discount.', 'The discount lowers what the customer pays.')]),
    ];
    return {
      text: `${f} sells to three large customers. The goods cost ${cost}% of the list price. Handling one order costs ${rupees(order)} and one delivery trip costs ${rupees(trip)}. Which customer earns the most, and how much?`,
      tables: [table(['Per year', 'A', 'B', 'C'], [['Sales at list price', ...sales.map(rupees)], ['Discount', ...disc.map((d) => (d === 0 ? 'Nil' : `${d}%`))], ['Orders', ...orders.map(count)], ['Delivery trips', ...stops.map(count)]])],
      conventions: ['The discount is taken on the list price.'],
      hints: ['Take the discount and the cost of goods off the list price, then the orders and trips.'],
      working: NAMES.map((x, i) => ({ title: `Customer ${x}`, text: `${rupees(sales[i] as number)} × ${100 - cost - (disc[i] as number)}% = ${rupees(gross[i] as number)}; less ${orders[i]} × ${rupees(order)} and ${stops[i]} × ${rupees(trip)} = ${rupees(net[i] as number)}` })),
      explanation: `Customer ${NAMES[best as 0]} leaves ${rupees(net[best] as number)} after discount, goods, orders and trips, more than either of the others.`,
      correct: named(best, net[best] as number),
      errors: [errors[0]!, ...rng.shuffle(errors.slice(1))],
    };
  }, TRIES),
  check: (q) => {
    const c = percents(q)[0] ?? NaN;
    const [order = NaN, trip = NaN] = amounts(q);
    const d = (q.prompt.tables?.[0]?.rows[1] ?? []).slice(1).map((x) => (x === 'Nil' ? 0 : parseInt(x, 10)));
    const net = [1, 2, 3].map((i) => {
      const list = val(q, 'Sales at list price', i);
      return list - (list * (d[i - 1] as number)) / 100 - (list * c) / 100 - val(q, 'Orders', i) * order - val(q, 'Delivery trips', i) * trip;
    });
    return named(bestOf(net), Math.max(...net));
  },
});

// ---------------------------------------------------------------- c3: acting on customers and channels

const orderSize = figureTemplate({
  id: 'C31.order-size-that-breaks-even',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const size = rng.step(20, 150, 5);
    const orders = rng.int(12, 40);
    const n = size * orders;
    const c = rng.int(12, 60);
    const order = 20 * rng.int(10, 60);
    const visits = n * c - orders * order;
    const now = orders + rng.int(8, 30);
    if (visits < 0.12 * n * c || visits > 0.45 * n * c || n % now !== 0 || visits % 100 !== 0) return null;
    return {
      text: `A customer buys ${count(n)} units a year from ${f}, now in orders of ${n / now} units. Each unit earns ${rupees(c)} after its own cost. Handling and delivering an order costs ${rupees(order)}, whatever its size, and visits to the customer cost ${rupees(visits)} a year. If the yearly quantity stays the same, how many units, at the least, must an order have for the customer to break even?`,
      conventions: ['All orders are of the same size.'],
      hints: ['How much is left for orders after the visits are paid?', 'How many orders can that pay for?'],
      working: [
        { title: 'Left for orders', text: `${count(n)} × ${rupees(c)} − ${rupees(visits)} = ${rupees(orders * order)}` },
        { title: 'Orders that this pays for', text: `${rupees(orders * order)} ÷ ${rupees(order)} = ${orders}` },
        { title: 'Units in an order', text: `${count(n)} ÷ ${orders} = ${size}` },
      ],
      explanation: `The margin can pay for ${orders} orders a year, so each must have ${size} units.`,
      answer: size,
      errors: [
        err(order / c, 'Left the visits out.', 'The units must cover the visits as well as the orders.', true),
        err(orders, 'Stopped at the number of orders.', `The question asks for units in an order: ${count(n)} ÷ ${orders}.`),
        err((order + visits / now) / c, 'Spread the visits over the present number of orders.', 'With fewer orders, each one has to bear more of the visits.'),
        err(n / ((n * c + visits) / order), 'Added the visits to the margin.', 'The visits have to be paid out of the margin.'),
        err((order + visits / 12) / c, 'Spread the visits over twelve months.', 'The visits must be covered by the margin of the year.'),
        err((n * order) / visits, 'Set the orders against the visits.', 'Both are costs, and both have to be covered by the margin.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [c = NaN, order = NaN, visits = NaN] = amounts(q);
    const n = grab(q, /buys ([\d,]+) units/);
    return (n * order) / (n * c - visits);
  },
});

const chan = (n: number) => `${n > 0 ? 'Shops' : 'Website'}, by ${rupees(Math.abs(n))}`;

const channels = computedTextTemplate({
  id: 'C31.two-channels-compared',
  conceptId: 'c3',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const units = [100 * rng.int(20, 60), 100 * rng.int(15, 60)] as const;
    const price = 50 * rng.int(10, 24);
    const [comm, cost] = [rng.pick([8, 10, 12, 15]), rng.pick([0.5, 0.6])];
    const [lot, back] = [rng.pick([20, 25, 50]), rng.pick([5, 8, 10])];
    const [order, parcel, ret] = [50 * rng.int(8, 24), rng.int(30, 110), rng.int(40, 200)];
    const goods = price * cost;
    const [u, w] = units;
    const shops = u * (price - goods) - (u * price * comm) / 100 - (u / lot) * order;
    const web = w * (price - goods) - w * parcel - ((w * back) / 100) * ret;
    const answer = shops - web;
    if (!whole(u / lot, goods, shops, web) || Math.abs(answer) < 5000 || Math.abs(answer) > 0.7 * Math.max(shops, web)) return null;
    const errors = signedErrors(rng, answer, [
      err((u - w) * (price - goods), 'Compared the margin on goods only.', 'Commission, orders, parcels and returns differ between the two channels.', true),
      err(answer + (u * price * comm) / 100, 'Left the commission out.', `Shops keep ${comm}% of the price.`),
      err(answer - ((w * back) / 100) * ret, 'Left the returns out.', `${back}% of the units sold on the website come back.`),
      err(answer + (u * (price - goods) * comm) / 100, 'Took the commission on the cost of goods.', 'Shops keep a percentage of the selling price.'),
      err(answer - w * parcel, 'Left the parcels out.', 'Each unit sold on the website is sent in its own parcel.'),
    ], chan, { mistake: 'Named the wrong channel.', why: 'The channel with the larger amount left over is the better one.' });
    if (errors === null) return null;
    return {
      text: `${f} sells one product at ${rupees(price)} through shops and on its website. It costs ${rupees(goods)} a unit to make. Shops keep a commission of ${comm}% and order ${lot} units at a time; each order costs ${rupees(order)} to handle and deliver. On the website each unit goes out as one parcel at ${rupees(parcel)}, and ${back}% of the units come back, at ${rupees(ret)} a return. Which channel earned more, and by how much?`,
      tables: [table(['Per year', 'Shops', 'Website'], [['Units sold', count(u), count(w)]])],
      conventions: ['The commission is on the selling price. Units sent back are replaced at once with sound units, and the units returned are as good as new.'],
      hints: ['Prepare a small statement for each channel, starting from the margin on goods.'],
      working: [
        { title: 'Shops', text: `${count(u)} × ${rupees(price - goods)} − commission ${rupees((u * price * comm) / 100)} − ${count(u / lot)} orders × ${rupees(order)} = ${rupees(shops)}` },
        { title: 'Website', text: `${count(w)} × ${rupees(price - goods)} − parcels ${rupees(w * parcel)} − ${count((w * back) / 100)} returns × ${rupees(ret)} = ${rupees(web)}` },
        { title: 'Difference', text: rupees(Math.abs(answer)) },
      ],
      explanation: `The shops leave ${rupees(shops)} and the website ${rupees(web)}.`,
      correct: chan(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [price = NaN, goods = NaN, order = NaN, parcel = NaN, ret = NaN] = amounts(q);
    const [comm = NaN, back = NaN] = percents(q);
    const [u, w] = [val(q, 'Units sold', 1), val(q, 'Units sold', 2)];
    const perShop = price * (1 - comm / 100) - goods - order / grab(q, /order (\d+) units at a time/);
    const perWeb = price - goods - parcel - (back / 100) * ret;
    return chan(Math.round(u * perShop - w * perWeb));
  },
});

// ---------------------------------------------------------------- c1: products

const price = figureTemplate({
  id: 'C31.price-for-a-special-order',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const units = rng.pick([50, 100, 200, 250, 400, 500]);
    const run = units / rng.pick([2, 4, 5]);
    const direct = 10 * rng.int(8, 60);
    const [setup, check, design] = [100 * rng.int(5, 30), 50 * rng.int(4, 20), 1000 * rng.int(2, 20)];
    const m = rng.pick([10, 20, 25]);
    const runs = units / run;
    const act = runs * (setup + 2 * check) + design;
    const cost = direct + act / units;
    const answer = (cost * 100) / (100 - m);
    if (!whole(run, cost, answer) || act / units < 0.08 * cost) return null;
    return {
      text: `${f} is asked for a price for ${units} units of a special part. Material, labour and power cost ${rupees(direct)} a unit. The part would be made in runs of ${run} units. Each run needs one set-up at ${rupees(setup)} and two inspections at ${rupees(check)} each, and the design work for the order costs ${rupees(design)}. What price per unit gives a profit of ${m}% of the price?`,
      hints: ['Find the activity cost of the whole order first.', `If profit is ${m}% of the price, what percentage is cost?`],
      working: [
        { title: 'Activities', text: `${runs} runs × (${rupees(setup)} + 2 × ${rupees(check)}) + ${rupees(design)} = ${rupees(act)}, or ${rupees(act / units)} a unit` },
        { title: 'Cost per unit', text: `${rupees(direct)} + ${rupees(act / units)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} ÷ ${100 - m}% = ${rupees(answer)}` },
      ],
      explanation: `Cost is ${100 - m}% of the price, so a cost of ${rupees(cost)} needs a price of ${rupees(answer)}.`,
      answer,
      errors: [
        err((cost * (100 + m)) / 100, `Added ${m}% to the cost.`, `The profit is to be ${m}% of the **price**, so cost is ${100 - m}% of it.`, true),
        err(((direct + (setup + 2 * check + design) / units) * 100) / (100 - m), 'Counted one run only.', `The order needs ${runs} runs.`),
        err(((direct + (runs * (setup + 2 * check)) / units) * 100) / (100 - m), 'Left the design work out.', 'Design is caused by this order, so the price must cover it.'),
        err(((direct + (runs * (setup + 2 * check + design)) / units) * 100) / (100 - m), 'Charged the design work for every run.', 'The part is designed once.'),
        err(((direct + act / run) * 100) / (100 - m), 'Divided the activity cost of the order by the units in one run.', `The activity cost is for all ${units} units.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [direct = NaN, setup = NaN, check = NaN, design = NaN] = amounts(q);
    const units = grab(q, /for ([\d,]+) units of/);
    const total = units * direct + (units / grab(q, /runs of (\d+)/)) * (setup + check + check) + design;
    return total / units / (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

const change = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;

const drop = computedTextTemplate({
  id: 'C31.profit-if-a-product-is-dropped',
  conceptId: 'c1',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const sales = 10_000 * rng.int(30, 90);
    // Dropping the product helps only if little margin is lost and much of the activity cost ends.
    const helps = rng.bool();
    const direct = 10_000 * Math.round((sales * rng.pick(helps ? [0.8, 0.85, 0.88] : [0.6, 0.65, 0.7, 0.75])) / 10_000);
    const [setups, orders] = [2000 * rng.int(20, 70), 2000 * rng.int(15, 60)];
    const share = 2000 * rng.int(10, 50);
    const save = rng.pick(helps ? [60, 70, 75, 80] : [40, 50, 60, 70]);
    const other = 2000 * rng.int(1, 12);
    const act = setups + orders;
    const shown = sales - direct - act - share;
    const saved = (act * save) / 100;
    const answer = saved - (sales - direct) - other;
    if (shown > -5000 || shown < -0.45 * sales || Math.abs(answer) < 4000) return null;
    const errors = signedErrors(rng, answer, [
      err(-shown, 'Took the whole loss shown as a saving.', `Works rent stays, and only ${save}% of the set-up and ordering cost can be saved.`, true),
      err(act - (sales - direct) - other, 'Took all of the set-up and ordering cost as saved.', `Only ${save}% of it can be saved.`),
      err(saved - (sales - direct), 'Left out the sales lost on Product Q.', 'The contribution lost there is caused by the decision.'),
      err(saved + share - (sales - direct) - other, 'Took the share of works rent as saved.', 'The rent goes on, and other products will have to bear it.'),
      err((act * (100 - save)) / 100 - (sales - direct) - other, 'Took the part that cannot be saved.', `${save}% of the activity cost ends, not ${100 - save}%.`),
    ], change, { mistake: 'Turned the effect round.', why: 'Profit falls when the margin lost is more than the cost saved.' });
    if (errors === null) return null;
    return {
      text: `The activity based statement of ${f} shows a loss of ${rupees(-shown)} on Product R. If R is dropped, ${save}% of its set-up and ordering cost can be saved within the year; the rest is pay of permanent staff. Some buyers would also stop buying Product Q, which would lose a contribution of ${rupees(other)}. What happens to the profit of the firm for the year if R is dropped?`,
      tables: [table(['Product R', 'Amount'], [['Sales', rupees(sales)], ['Material, labour and power', rupees(direct)], ['Set-up cost', rupees(setups)], ['Ordering cost', rupees(orders)], ['Share of works rent', rupees(share)]])],
      conventions: ['Material, labour and power can be saved in full. The works rent will not change, and the freed capacity has no other use.'],
      hints: ['Set what would be saved against what would be lost.'],
      working: [
        { title: 'Margin lost on R', text: `${rupees(sales)} − ${rupees(direct)} = ${rupees(sales - direct)}` },
        { title: 'Lost on Q', text: rupees(other) },
        { title: 'Activity cost saved', text: `${save}% of ${rupees(act)} = ${rupees(saved)}` },
        { title: 'Effect', text: `${rupees(saved)} − ${rupees(sales - direct + other)}: profit ${change(answer).toLowerCase()}` },
      ],
      explanation: `The decision saves ${rupees(saved)} and loses ${rupees(sales - direct + other)}. The loss shown for R holds costs that would go on without it.`,
      correct: change(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const lost = val(q, 'Sales') - val(q, 'Material, labour and power') + (amounts(q)[1] ?? NaN);
    return change(((percents(q)[0] ?? NaN) / 100) * (val(q, 'Set-up cost') + val(q, 'Ordering cost')) - lost);
  },
});

// ---------------------------------------------------------------- c5: managing activities

const rework = figureTemplate({
  id: 'C31.net-saving-from-less-rework',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const n = 1000 * rng.int(8, 60);
    const [d, e] = rng.pick([[5, 2], [6, 2], [8, 3], [4, 1], [7, 4], [5, 3], [9, 4], [6, 4]] as const);
    const each = 5 * rng.int(6, 40);
    const training = 1000 * rng.int(4, 60);
    const gross = ((n * (d - e)) / 100) * each;
    const answer = gross - training;
    if (answer < 0.25 * gross || training < 0.08 * gross) return null;
    return {
      text: `${f} makes ${count(n)} units a year. Now ${d}% of them are found faulty and reworked, at ${rupees(each)} a unit. Training that costs ${rupees(training)} a year would bring the faulty units down to ${e}%. What is the net saving in a year?`,
      conventions: ['All of the rework cost varies with the number of units reworked.'],
      hints: ['How many units would no longer need rework?'],
      working: [
        { title: 'Units saved from rework', text: `${count(n)} × (${d} − ${e})% = ${count((n * (d - e)) / 100)}` },
        { title: 'Rework cost saved', text: `${count((n * (d - e)) / 100)} × ${rupees(each)} = ${rupees(gross)}` },
        { title: 'Less training', text: `${rupees(gross)} − ${rupees(training)} = ${rupees(answer)}` },
      ],
      explanation: `Rework adds no value for the customer. Cutting it saves ${rupees(gross)}, and ${rupees(answer)} is left after the training.`,
      answer,
      errors: [
        err(gross, 'Left the cost of training out.', 'The net saving is what remains after paying for the training.', true),
        err((n * d * each) / 100 - training, 'Took all the rework as saved.', `${e}% of the units would still be faulty.`),
        err((n * e * each) / 100 - training, 'Took the rework that remains as the saving.', `The saving is on the ${d - e}% that would no longer be faulty.`),
        err((n * e * each) / 100, 'Found the rework cost that remains.', 'The question asks for the saving.'),
        err(gross - 2 * training, 'Took the training off twice.', 'It is paid once a year.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [d = NaN, e = NaN] = percents(q);
    const [each = NaN, training = NaN] = amounts(q);
    const n = grab(q, /makes ([\d,]+) units/);
    return (n * d * each) / 100 - (n * e * each) / 100 - training;
  },
});

// ---------------------------------------------------------------- c6: capacity

const unused = figureTemplate({
  id: 'C31.cost-of-unused-capacity',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const [what, one] = rng.pick([['dispatch section', 'dispatches'], ['purchase office', 'purchase orders'], ['billing section', 'invoices'], ['inspection team', 'inspections']] as const);
    const top = 100 * rng.int(10, 60);
    const practical = 0.8 * top;
    const rate = 5 * rng.int(8, 60);
    const used = practical - 20 * rng.int(4, 30);
    if (!whole(practical) || used < 0.6 * practical) return null;
    const cost = rate * practical;
    const answer = capacityCost({ committed: cost, flexiblePerUnit: 0, practical, used }).unusedCost;
    return {
      text: `The ${what} of ${f} costs ${rupees(cost)} a month, all of it fixed. Its staff could handle ${count(top)} ${one} a month if nobody ever paused, but 80% of that is practical. In June it handled ${count(used)}. What was the cost of unused capacity in June?`,
      conventions: ['The rate is set on practical capacity.'],
      hints: ['Find practical capacity, and the cost of one unit of it.'],
      working: [
        { title: 'Practical capacity', text: `80% of ${count(top)} = ${count(practical)}` },
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(practical)} = ${rupees(rate)}` },
        { title: 'Unused', text: `${count(practical)} − ${count(used)} = ${count(practical - used)}; × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `${count(practical - used)} ${one} could have been handled for the money already spent. They cost ${rupees(answer)}.`,
      answer,
      errors: [
        err((top - used) * (cost / top), 'Used the capacity that could never be reached.', 'Rests, breakdowns and training are normal. Practical capacity is the sensible measure.', true),
        err(rate * used, 'Gave the cost of the capacity used.', 'The question asks for the part that was not used.'),
        err((practical - used) * (cost / top), 'Took the rate on the full capacity.', `The rate is ${rupees(cost)} ÷ ${count(practical)}.`),
        err((practical - used) * (cost / used), 'Divided the cost by the work done.', 'The rate rests on what could be done in practice, not on what was done.'),
        err((top - used) * rate, 'Counted from the full capacity.', `Only ${count(practical)} can be handled in practice.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const practical = grab(q, /handle ([\d,]+) /) * ((percents(q)[0] ?? NaN) / 100);
    return (amounts(q)[0] ?? NaN) * (1 - grab(q, /it handled ([\d,]+)\./) / practical);
  },
});

const clerks = figureTemplate({
  id: 'C31.saving-when-staff-come-in-whole-numbers',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const each = 100 * rng.int(8, 25);
    const wage = 12_000 * rng.int(15, 35);
    const now = each * rng.int(5, 12) - 100 * rng.int(1, 6);
    const cut = rng.pick([10, 15, 20, 25, 30, 40]);
    const later = (now * (100 - cut)) / 100;
    const [a, b] = [Math.ceil(now / each), Math.ceil(later / each)];
    const system = 10_000 * rng.int(5, 60);
    const answer = (a - b) * wage - system;
    const smooth = ((now - later) / each) * wage - system;
    const down = (Math.floor(now / each) - Math.floor(later / each)) * wage - system;
    if (!whole(later) || a - b < 1 || answer < 0.12 * wage || Math.abs(smooth - answer) < 0.1 * wage || later % each === 0 || now % each === 0) return null;
    return {
      text: `The billing section of ${f} raises ${count(now)} invoices a year. One clerk can raise ${count(each)} a year and is paid ${rupees(wage)} a year. If invoices are joined for regular customers, their number will fall by ${cut}%. The new software costs ${rupees(system)} a year. What will the firm save in a year?`,
      conventions: ['The firm has just as many clerks as the work needs. Clerks work full time, and those not needed move to vacant posts elsewhere in the firm.'],
      hints: ['How many clerks are needed before and after? Think in whole persons.'],
      working: [
        { title: 'Clerks now', text: `${count(now)} ÷ ${count(each)} = ${toDecimals(now / each, 2)}, so ${a} clerks` },
        { title: 'Clerks later', text: `${count(later)} ÷ ${count(each)} = ${toDecimals(later / each, 2)}, so ${b} ${b === 1 ? 'clerk' : 'clerks'}` },
        { title: 'Net saving', text: `${a - b} × ${rupees(wage)} − ${rupees(system)} = ${rupees(answer)}` },
      ],
      explanation: `The number of clerks falls from ${a} to ${b}. Cost is saved only when a whole post is no longer needed.`,
      answer,
      errors: [
        err(smooth, 'Let the pay fall in proportion to the invoices.', 'The firm pays whole clerks. Spare time saves nothing until a post is freed.', true),
        err((a - b) * wage, 'Left out the software.', 'Its yearly cost comes off the saving.'),
        err((a - b + 1) * wage - system, 'Freed one post too many.', `${count(later)} invoices still need ${b} clerks.`),
        err(down, 'Rounded the number of clerks down.', 'Part of the work would then have nobody to do it.'),
        err((a * wage * cut) / 100 - system, `Took ${cut}% off the pay.`, 'Pay depends on the number of clerks, not directly on invoices.'),
        err((a - b - 1) * wage - system, 'Freed one post too few.', `${count(later)} invoices need only ${b} clerks.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [wage = NaN, system = NaN] = amounts(q);
    const [now, each] = [grab(q, /raises ([\d,]+) invoices/), grab(q, /can raise ([\d,]+) a year/)];
    const posts = (n: number) => { let k = 0; while (k * each < n) k += 1; return k; };
    return (posts(now) - posts((now * (100 - (percents(q)[0] ?? NaN))) / 100)) * wage - system;
  },
});

const minutes = figureTemplate({
  id: 'C31.order-cost-from-minutes',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const [f, shop] = [pickFirm(rng), rng.pick(SHOPS)];
    const [staff, hours] = [rng.int(4, 12), rng.pick([150, 160, 175, 200])];
    const perMin = rng.int(4, 12);
    const time = staff * hours * 60 * 0.8;
    const cost = perMin * time;
    const [base, line, extra] = [rng.int(8, 25), rng.int(2, 6), rng.int(10, 40)];
    const [n, lines, urgent] = [rng.int(20, 60), rng.int(3, 9), rng.int(4, 18)];
    const all = n * (base + lines * line) + urgent * extra;
    const answer = perMin * all;
    if (!whole(time, answer)) return null;
    return {
      text: `The order section of ${f} has ${staff} staff, each paid for ${hours} hours a month. The section costs ${rupees(cost)} a month, and 80% of the paid time is available for work. An order takes ${base} minutes, plus ${line} minutes for each item on it. An urgent order takes ${extra} minutes more. In a month ${shop} sent ${n} orders of ${lines} items each, ${urgent} of them urgent. What order-handling cost should the customer bear?`,
      conventions: ['The rate per minute is set on the time available for work.'],
      hints: ['Find the cost of one available minute.', 'Then add up the minutes that the customer used.'],
      working: [
        { title: 'Time available', text: `${staff} × ${hours} × 60 × 80% = ${count(time)} minutes` },
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(time)} = ${rupees(perMin)} a minute` },
        { title: 'Minutes used', text: `${n} × (${base} + ${lines} × ${line}) + ${urgent} × ${extra} = ${count(all)}` },
        { title: 'Cost', text: `${count(all)} × ${rupees(perMin)} = ${rupees(answer)}` },
      ],
      explanation: `The customer used ${count(all)} minutes, at ${rupees(perMin)} for each minute that can be worked.`,
      answer,
      errors: [
        err(perMin * 0.8 * all, 'Divided the cost by all the paid time.', 'Only 80% of it can be used for work, so an available minute costs more.', true),
        err(perMin * (all - urgent * extra), 'Left out the extra time for urgent orders.', `${urgent} orders took ${extra} minutes more.`),
        err(perMin * n * (base + lines * line + extra), 'Treated every order as urgent.', `Only ${urgent} of the ${n} orders were urgent.`),
        err(perMin * (n * (base + line) + urgent * extra), 'Counted one item on each order.', `Each order had ${lines} items.`),
        err(perMin * (n * lines * (base + line) + urgent * extra), 'Gave every item the full time of an order.', `The ${base} minutes are spent once for an order.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const g = (re: RegExp) => grab(q, re);
    const free = g(/has (\d+) staff/) * g(/paid for (\d+) hours/) * 48;
    const used = g(/sent (\d+) orders/) * g(/order takes (\d+) minutes/) + g(/sent (\d+) orders/) * g(/of (\d+) items each/) * g(/plus (\d+) minutes/) + g(/each, (\d+) of them/) * g(/urgent order takes (\d+)/);
    return ((amounts(q)[0] ?? NaN) * used) / free;
  },
});

// ---------------------------------------------------------------- c7: activity based budgeting

const orderBudget = figureTemplate({
  id: 'C31.budget-of-the-purchase-office',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const runs = [rng.pick([100, 200, 250]), rng.pick([400, 500])] as const;
    const n = [rng.int(10, 30), rng.int(5, 20)] as const;
    const units = [runs[0] * n[0], runs[1] * n[1]] as const;
    const k = [rng.int(1, 3), rng.int(3, 6)] as const;
    const [fixed, each] = [1000 * rng.int(20, 90), 50 * rng.int(6, 24)];
    const orders = n[0] * k[0] + n[1] * k[1];
    const answer = fixed + orders * each;
    if (n[0] === n[1]) return null;
    return {
      text: `${f} prepares an activity based budget for the next quarter from the plan below. The purchase office has fixed costs of ${rupees(fixed)} a quarter, and each purchase order costs a further ${rupees(each)}. What should its budget be?`,
      tables: [table(['Plan for the quarter', 'Product P', 'Product Q'], [['Units to be made', ...units.map(count)], ['Units in a run', ...runs.map(count)], ['Purchase orders for each run', ...k.map(count)]])],
      hints: ['Go from output to runs, from runs to orders, and from orders to cost.'],
      working: [
        { title: 'Runs', text: `P ${count(units[0])} ÷ ${runs[0]} = ${n[0]}; Q ${count(units[1])} ÷ ${runs[1]} = ${n[1]}` },
        { title: 'Orders', text: `${n[0]} × ${k[0]} + ${n[1]} × ${k[1]} = ${orders}` },
        { title: 'Budget', text: `${rupees(fixed)} + ${orders} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `The planned output needs ${orders} purchase orders, so the office needs ${rupees(answer)}.`,
      answer,
      errors: [
        err(fixed + (n[0] + n[1]) * each, 'Took one order for each run.', 'The table gives the orders that a run of each product needs.', true),
        err(orders * each, 'Left the fixed cost out.', 'The office has to be kept open as well.'),
        err(fixed * 2 + orders * each, 'Added the fixed cost for each product.', 'The office serves both products and its fixed cost arises once.'),
        err(fixed + (n[0] + n[1]) * (k[0] + k[1]) * each, 'Applied the orders of both products to every run.', 'Keep the two products apart: runs × orders for each.'),
        err(fixed + (n[0] * k[1] + n[1] * k[0]) * each, 'Interchanged the orders needed by the two products.', `A run of P needs ${k[0]} and a run of Q needs ${k[1]}.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [fixed = NaN, each = NaN] = amounts(q);
    return fixed + each * sum([1, 2].map((c) => (val(q, 'Units to be made', c) / val(q, 'Units in a run', c)) * val(q, 'Purchase orders for each run', c)));
  },
});

const recovered = (n: number) => `${n > 0 ? 'Over' : 'Under'}-recovered by ${rupees(Math.abs(n))}`;

const recovery = computedTextTemplate({
  id: 'C31.activity-cost-over-or-under-recovered',
  conceptId: 'c7',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const months = rng.pick([12, 4]);
    const perPeriod = rng.int(20, 90);
    const rate = 20 * rng.int(8, 60);
    const year = perPeriod * months;
    const done = perPeriod + rng.int(-12, 14);
    const actual = Math.round((perPeriod * rate * rng.int(80, 122)) / 10_000) * 100;
    const budget = year * rate;
    const answer = done * rate - actual;
    if (done === perPeriod || done < 10 || Math.abs(answer) < 300) return null;
    const errors = signedErrors(rng, answer, [
      err(perPeriod * rate - actual, 'Compared the actual cost with the budget of the period.', `Products were charged for the ${done} set-ups that they really had.`, true),
      err((done - perPeriod) * rate, 'Compared the set-ups only.', 'The actual cost has to be brought in as well.'),
      err(Math.round((actual / done - rate) * year), 'Carried the difference in the rate to the whole year.', 'The question is about one period.'),
      err(Math.round(rate * done - (actual * done) / perPeriod), 'Adjusted the actual cost for the number of set-ups.', 'The actual cost is what was spent. It needs no change.'),
    ], recovered, { mistake: 'Turned the direction round.', why: 'The cost is over-recovered when products are charged more than was spent.' });
    if (errors === null) return null;
    const period = months === 12 ? 'month' : 'quarter';
    return {
      text: `${f} charges set-up cost to products at a rate fixed in the yearly budget: ${rupees(budget)} for ${count(year)} set-ups, spread evenly over the year. In the first ${period} there were ${done} set-ups, and set-up cost came to ${rupees(actual)}. By how much was set-up cost over- or under-recovered?`,
      hints: ['What did the products bear? What was spent?'],
      working: [
        { title: 'Rate', text: `${rupees(budget)} ÷ ${count(year)} = ${rupees(rate)} a set-up` },
        { title: 'Charged to products', text: `${done} × ${rupees(rate)} = ${rupees(done * rate)}` },
        { title: 'Spent', text: rupees(actual) },
        { title: 'Difference', text: recovered(answer) },
      ],
      explanation: `Products bore ${rupees(done * rate)} and the activity cost ${rupees(actual)}.`,
      correct: recovered(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [budget = NaN, actual = NaN] = amounts(q);
    return recovered((budget / grab(q, /for ([\d,]+) set-ups/)) * grab(q, /there were (\d+) set-ups/) - actual);
  },
});

const setupBudget = figureTemplate({
  id: 'C31.set-up-budget-after-improvement',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng: Rng) => {
    const f = pickFirm(rng);
    const [grow, cut] = [rng.pick([10, 20, 25, 50]), rng.pick([10, 20, 25, 40])];
    const [run0, run1] = rng.pick([[100, 150], [200, 250], [200, 300], [250, 300], [300, 200], [250, 200], [150, 100]] as const);
    const s0 = rng.int(20, 90);
    const hours = rng.pick([2, 2.5, 4, 5]);
    const perHour = 20 * rng.int(8, 40);
    const fixed = 5000 * rng.int(6, 40);
    const units0 = s0 * run0;
    const units1 = (units0 * (100 + grow)) / 100;
    const s1 = units1 / run1;
    const h1 = (hours * (100 - cut)) / 100;
    const answer = fixed + s1 * h1 * perHour;
    if (!whole(units1, s1, answer) || s1 === s0) return null;
    const cost0 = s0 * hours * perHour;
    return {
      text: `This year ${f} makes ${count(units0)} units in runs of ${run0}. Each run needs a set-up of ${hours} hours. Set-up cost is ${rupees(fixed)} fixed and ${rupees(perHour)} for each set-up hour. Next year output will rise by ${grow}%, runs will be of ${run1} units, and new tools will cut the time of a set-up by ${cut}%. What set-up budget does next year’s plan need?`,
      conventions: ['The fixed cost and the hourly cost stay the same.'],
      hints: ['Units, then runs, then set-up hours, then cost.'],
      working: [
        { title: 'Runs next year', text: `${count(units0)} × ${100 + grow}% = ${count(units1)} units; ÷ ${run1} = ${count(s1)} runs` },
        { title: 'Set-up hours', text: `${hours} × ${100 - cut}% = ${Number(toDecimals(h1, 3))} hours a run; ${count(s1)} × ${Number(toDecimals(h1, 3))} = ${Number(toDecimals(s1 * h1, 2)).toLocaleString('en-IN')} hours` },
        { title: 'Budget', text: `${rupees(fixed)} + ${rupees(answer - fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The budget follows the work planned: ${count(s1)} set-ups of ${Number(toDecimals(h1, 3))} hours, besides the fixed ${rupees(fixed)}.`,
      answer,
      errors: [
        err(((fixed + cost0) * (100 + grow)) / 100, `Added ${grow}% to this year’s budget.`, 'That ignores the new run size and the shorter set-ups, and lets fixed cost grow.', true),
        err(fixed + (cost0 * (100 + grow) * (100 - cut)) / 10_000, 'Kept the old size of run.', `Runs will have ${run1} units, not ${run0}.`),
        err(fixed + s1 * hours * perHour, 'Forgot the shorter set-up time.', `Each set-up will take ${cut}% less time.`),
        err(((fixed + s1 * hours * perHour) * (100 - cut)) / 100, 'Cut the fixed cost as well.', 'Shorter set-ups save only the hourly cost.'),
        err(fixed + (units0 / run1) * h1 * perHour, 'Forgot the growth in output.', `Output rises by ${grow}%.`),
        err(s1 * h1 * perHour, 'Left the fixed cost out.', 'The budget has to cover it too.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [grow = NaN, cut = NaN] = percents(q);
    const [fixed = NaN, perHour = NaN] = amounts(q);
    const next = grab(q, /makes ([\d,]+) units/) * (1 + grow / 100);
    const h = readNumber(/set-up of ([\d.]+) hours/.exec(q.prompt.text)?.[1]);
    return Math.round((fixed + ((next * perHour * h) / grab(q, /will be of (\d+) units/)) * (1 - cut / 100)) * 100) / 100;
  },
});

export const figureTemplates: Template[] = [serve, rework, unused, customerProfit, orderSize, price, orderBudget, recovery, bestCustomer, channels, drop, clerks, minutes, setupBudget].map((t) => twoMarks(t as Template) as Template);
