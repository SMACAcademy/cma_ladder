/**
 * K23 figure templates: money that smaller stocks set free, what the change costs, suppliers compared, late deliveries and buffers in
 * rupees, a season met by stock or by overtime, and measures of delivery.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, cell, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { PAISE, at, dec, keyed, pct, pickFirm, rate, retry, twoMarks, whole } from './K22.shared';

// ---------------------------------------------------------------- the yearly gain (c2)

const setFree = figureTemplate({
  id: 'K23.interest-saved-by-faster-turns',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const [now, then] = [rng.int(4, 10), rng.pick([20, 24, 25, 30, 40, 50])];
    const used = rng.step(1_200_000, 12_000_000, 200_000);
    const r = rng.pick([10, 12, 15]);
    const [before, after] = [used / now, used / then];
    const answer = ((before - after) * r) / 100;
    if (!whole(before, after, answer)) return null;
    return {
      text: `${pickFirm(rng)} uses material for ${rupees(used)} a year. Its stock of material turned over ${now} times last year. With daily deliveries it is to turn over ${then} times. The money that is set free repays a loan at ${r}% a year. How much **interest** does the firm save in a year?`,
      hints: ['How much stock lies in the store before and after?', 'Only the difference is set free.'],
      working: [
        { title: 'Stock before', text: `${rupees(used)} ÷ ${now} = ${rupees(before)}` },
        { title: 'Stock after', text: `${rupees(used)} ÷ ${then} = ${rupees(after)}` },
        { title: 'Interest', text: `${r}% of ${rupees(before - after)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(before - after)} come out of the store once, and the interest of ${rupees(answer)} is saved every year. The two must not be mixed: the first is a sum of money set free, and only the second is a yearly gain.`,
      answer,
      errors: keyed(rng, [
        err((before * r) / 100, 'Took the whole stock as set free.', 'A smaller stock is still needed.'),
        err((used * r * (then - now)) / 100 / then, 'Compared the turns and not the stocks.', 'The stock is the yearly use divided by the turns.'),
        err((after * r) / 100, 'Gave the interest on the stock that remains.', 'It is still paid.'),
        err(((before + after) * r) / 200, 'Took the average of the two stocks.', 'What counts is the difference.'),
        err(before - after, 'Gave the money that is set free.', 'The question asks for the interest of a year.'),
      ], 5),
    };
  }),
  check: (q) => ((amounts(q)[0]! / grab(q, /over (\d+) times last/) - amounts(q)[0]! / grab(q, /turn over (\d+) times\./)) * (percents(q)[0] ?? NaN)) / 100,
});

const yearlyGain = figureTemplate({
  id: 'K23.net-gain-of-the-change',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const [cut, r] = [rng.step(1_000_000, 4_000_000, 100_000), rng.pick([10, 12, 15])];
    const [people, let_, pay] = [rng.int(3, 6), rng.int(1, 3), rng.step(120_000, 240_000, 10_000)];
    const rent = rng.step(100_000, 400_000, 20_000);
    const part = rng.pick([40, 50, 60]);
    const [lease, stops, each] = [rng.step(100_000, 400_000, 20_000), rng.int(4, 15), rng.step(4000, 20_000, 1000)];
    const [interest, space, wages] = [(cut * r) / 100, (rent * part) / 100, let_ * pay];
    const answer = interest + space + wages - lease - stops * each;
    if (let_ >= people || answer < 30_000) return null;
    return {
      text: `By just in time deliveries ${pickFirm(rng)} can bring its stock of material down by ${rupees(cut)}. Money costs it ${r}% a year. The store is rented for ${rupees(rent)} a year. ${part}% of it would stand empty and could be let to a neighbour at the same rent. Of ${people} storekeepers, each paid ${rupees(pay)} a year, ${let_} would move to posts that would otherwise be filled from outside at the same pay. New gates and software are leased for ${rupees(lease)} a year. ${stops} times a year the line is expected to stop for want of material, at a cost of ${rupees(each)} each time. What does the firm **gain in a year**?`,
      hints: ['Sort the points into yearly savings and yearly costs.', 'The money set free is not itself a yearly gain.'],
      working: [
        { title: 'Savings', text: `Interest ${rupees(interest)} + rent ${rupees(space)} + pay ${let_} × ${rupees(pay)} = ${rupees(interest + space + wages)}` },
        { title: 'Costs', text: `Lease ${rupees(lease)} + stops ${stops} × ${rupees(each)} = ${rupees(lease + stops * each)}` },
        { title: 'Net gain', text: rupees(answer) },
      ],
      explanation: `The firm gains ${rupees(answer)} a year. It rests on ${stops} stops. ${Math.floor(answer / each) + 1} more of them would turn it into a loss, so the firm should watch the deliveries closely.`,
      answer,
      errors: keyed(rng, [
        err(answer + rent - space, 'Took the whole rent as saved.', `Only ${part}% of the store stands empty.`),
        err(answer + (people - let_) * pay, 'Took the pay of all storekeepers as saved.', `${let_} of the ${people} move to other posts.`),
        err(answer + stops * each, 'Left out the stops of the line.', 'They are expected every year and belong to the price of the change.'),
        err(answer - interest, 'Left out the interest on the money set free.', 'It is a saving of every year.'),
        err(answer - wages, 'Left out the storekeepers.', 'Their pay ends in the store, and nobody has to be hired for the vacant posts.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [cut = NaN, rent = NaN, pay = NaN, lease = NaN, each = NaN] = amounts(q);
    const [r = NaN, part = NaN] = percents(q);
    return (cut * r + rent * part) / 100 + grab(q, /a year, (\d+) would move/) * pay - lease - grab(q, /a year\. (\d+) times a year/) * each;
  },
});

const leastCut = figureTemplate({
  id: 'K23.least-cut-in-stock-that-pays',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const r = rng.pick([10, 12, 15]);
    const other = rng.pick([3, 4, 5, 6]);
    const [drops, more, each] = [rng.pick([50, 100, 150]), rng.pick([250, 300]), rng.step(400, 1200, 100)];
    const [lease, rent] = [rng.step(60_000, 300_000, 10_000), rng.step(40_000, 160_000, 10_000)];
    const need = (more - drops) * each + lease - rent;
    const answer = (100 * need) / (r + other);
    if (need < 30_000 || !whole(answer / 1000)) return null;
    const all = (100 * (more * each + lease - rent)) / (r + other);
    return {
      text: `${pickFirm(rng)} thinks of daily deliveries: ${more} a year in place of ${drops}. Each delivery costs ${rupees(each)}. Scales at the gate would be leased for ${rupees(lease)} a year, and a rented shed for ${rupees(rent)} a year could be given up. For each rupee of stock the firm pays ${r}% a year for capital and ${other}% for insurance and loss. By **how much must the average stock fall** at least, so that the change does not lose money?`,
      hints: ['What does the change cost in a year, apart from the stock?', 'What does each rupee less in stock save in a year?'],
      working: [
        { title: 'Yearly cost of the change', text: `${more - drops} × ${rupees(each)} + ${rupees(lease)} − ${rupees(rent)} = ${rupees(need)}` },
        { title: 'Saved on each ₹ 100 of stock', text: `${rupees(r + other)}` },
        { title: 'Least fall in stock', text: `${rupees(need)} ÷ ${r + other}% = ${rupees(answer)}` },
      ],
      explanation: `The stock must fall by ${rupees(answer)}. If the firm does not even hold that much, daily deliveries cannot pay at these terms. Then it should first talk about the cost of a delivery.`,
      answer,
      errors: keyed(rng, [
        err((100 * need) / r, 'Counted only the cost of capital.', 'Insurance and loss fall with the stock as well.'),
        err(all, 'Took the cost of all deliveries.', `${drops} of them are made today already.`),
        err((100 * (need + rent)) / (r + other), 'Left out the shed.', 'Its rent is saved.'),
        err((100 * (need - lease)) / (r + other), 'Left out the lease of the scales.', 'It is paid every year.'),
        err((100 * (need + 2 * rent)) / (r + other), 'Added the rent of the shed.', 'It is a saving, not a cost.'),
      ].filter((e) => e.value > 0).map((e) => ({ ...e, value: Math.round(e.value) })), 4),
    };
  }),
  check: (q) => {
    const [each = NaN, lease = NaN, rent = NaN] = amounts(q);
    return ((grab(q, /deliveries: (\d+) a year/) - grab(q, /in place of (\d+)\./)) * each + lease - rent) / (sum(percents(q).slice(0, 2)) / 100);
  },
});

// ---------------------------------------------------------------- lots that become small (c1)

const orderCost = figureTemplate({
  id: 'K23.order-cost-that-makes-small-lots-right',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const [q0, share] = [rng.step(600, 2400, 100), rng.pick([2, 3, 4, 5])];
    const small = q0 / share;
    const hold = rng.pick([4, 5, 6, 8, 10, 12, 15, 20]);
    const days = 300;
    const D = small * rng.pick([50, 60, 100, 150, 300]);
    const answer = (small * small * hold) / (2 * D);
    const today = (q0 * q0 * hold) / (2 * D);
    if (!whole(small, answer, today) || answer < 20 || today > 60_000 || D < 4 * q0) return null;
    return {
      text: `${pickFirm(rng)} uses ${count(D)} valves a year, at an even rate over ${days} days. It orders ${count(q0)} at a time, which is the best lot at today’s cost of ${rupees(today)} for each order and delivery. To keep a valve in stock for a year costs ${rupees(hold)}. The firm wants to order only ${count(small)} at a time. **To what sum** must the cost of an order fall, so that this small lot is the best one?`,
      hints: ['At the best lot, the yearly cost of ordering equals the yearly cost of holding.', 'Holding cost follows half the lot.'],
      working: [
        { title: 'Holding with small lots', text: `${count(small)} ÷ 2 × ${rupees(hold)} = ${rupees((small * hold) / 2)} a year` },
        { title: 'Orders in a year', text: `${count(D)} ÷ ${count(small)} = ${count(D / small)}` },
        { title: 'Cost of an order', text: `${rupees((small * hold) / 2)} ÷ ${count(D / small)} = ${rupees(answer)}` },
      ],
      explanation: `The lot is divided by ${share}, so the cost of an order has to be divided by ${share} × ${share} = ${share * share}: this gives ${rupees(answer)}. Small lots are not right by themselves. They become right when an order costs next to nothing, through standing contracts and short ways.`,
      answer,
      errors: keyed(rng, [
        err(today / share, 'Let the cost of an order fall in the same ratio as the lot.', 'The best lot follows the square root of the order cost.'),
        err((small * small * hold) / D, 'Took the whole lot as the average stock.', 'On average half a lot lies in the store.'),
        err(today - answer, 'Gave the fall and not the new cost.', 'The question asks to what sum it must fall.'),
        err(today / 2 / share, 'Took half the lot and the plain ratio.', 'Work it out from the balance of the two costs.'),
        err((((q0 + small) / 2) ** 2 * hold) / (2 * D), 'Worked with the average of the two lots.', 'The small lot alone has to be the best one.'),
        err((small * small * hold) / (4 * D), 'Halved the stock twice.', 'On average half a lot lies in the store, not a quarter.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })), 6),
    };
  }),
  check: (q) => {
    const D = grab(q, /uses ([\d,]+) valves/);
    const small = grab(q, /order only ([\d,]+) at/);
    return ((small / 2) * (amounts(q)[1] ?? NaN)) / (D / small);
  },
});

// ---------------------------------------------------------------- suppliers (c3)

const dearer = figureTemplate({
  id: 'K23.price-rise-that-uses-up-the-gain',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PAISE,
  build: retry((rng) => {
    const D = rng.step(12_000, 60_000, 3000);
    const [n0, n1] = [rng.pick([6, 10, 12]), rng.pick([100, 150, 200, 300])];
    const [lot0, lot1] = [D / n0, D / n1];
    const [hold, order] = [rng.step(12, 60, 2), rng.step(40, 200, 10)];
    const scan = rng.step(10_000, 60_000, 5000);
    const saved = ((lot0 - lot1) / 2) * hold + scan;
    const extra = (n1 - n0) * order;
    const answer = (saved - extra) / D;
    if (!whole(lot0 / 2, lot1 / 2) || answer < 0.4) return null;
    return {
      text: `${pickFirm(rng)} buys ${count(D)} tins of glue a year in ${n0} equal lots. The supplier offers to bring them in ${n1} equal lots, but wants a higher price. To keep a tin for a year costs ${rupees(hold)}, counted on half a lot. Each order costs ${rupees(order)}. The supplier would also take over the inspection, which costs the firm ${rupees(scan)} a year. Up to **which rise in price a tin** does the firm not lose by the offer?`,
      conventions: ['The holding cost of a tin is taken as unchanged by the rise in price. No spare stock is kept in either case.'],
      hints: ['What does the firm save on stock and inspection?', 'What do the additional orders cost?'],
      working: [
        { title: 'Stock', text: `(${count(lot0)} − ${count(lot1)}) ÷ 2 × ${rupees(hold)} = ${rupees(((lot0 - lot1) / 2) * hold)} saved` },
        { title: 'Inspection', text: `${rupees(scan)} saved` },
        { title: 'Orders', text: `${n1 - n0} × ${rupees(order)} = ${rupees(extra)} more` },
        { title: 'For each tin', text: `${rupees(saved - extra)} ÷ ${count(D)} = ${rate(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `The firm saves ${rupees(saved - extra)} a year before the price. Spread over ${count(D)} tins this is ${rate(Math.round(answer * 100) / 100)}. A small rise can eat up the whole gain, since it is paid on every tin.`,
      answer,
      errors: keyed(rng, [
        err(saved / D, 'Left out the additional orders.', `There are ${n1 - n0} more in a year.`),
        err(((lot0 - lot1) * hold + scan - extra) / D, 'Counted the whole lot as the average stock.', 'On average half a lot lies in the store.'),
        err((saved - scan - extra) / D, 'Left out the inspection.', 'The supplier takes it over.'),
        err((saved - n1 * order) / D, 'Counted all the small orders as additional.', `${n0} orders are placed today.`),
        err((saved + extra) / D, 'Added the cost of the orders to the saving.', 'More orders cost more.'),
      ], 5),
    };
  }),
  check: (q) => {
    const D = grab(q, /buys ([\d,]+) tins/);
    const [n0, n1] = [grab(q, /in (\d+) equal lots\. The/), grab(q, /in (\d+) equal lots, but/)];
    const [hold = NaN, order = NaN, scan = NaN] = amounts(q);
    return ((D / n0 / 2) * hold + n0 * order + scan - (D / n1 / 2) * hold - n1 * order) / D;
  },
});

const cheaper = figureTemplate({
  id: 'K23.price-at-which-a-weak-supplier-is-even',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PAISE,
  build: retry((rng) => {
    const D = rng.step(10_000, 40_000, 2000);
    const price = rng.step(80, 400, 10);
    const [look, back, each] = [rng.pick([0.25, 0.5, 0.75, 1]), rng.pick([1, 2, 3]), rng.step(60, 240, 20)];
    const [lost, margin] = [rng.step(200, 900, 50), rng.step(20, 90, 5)];
    const extra = D * look + ((D * back) / 100) * each + lost * margin;
    const answer = price - extra / D;
    if (answer < price * 0.7 || extra / D < price * 0.01) return null;
    return {
      text: `${pickFirm(rng)} needs ${count(D)} screens a year. A sound supplier sends them each day at ${rupees(price)}, and nothing goes wrong. A second supplier would also deliver each day, but the screens would have to be inspected at ${rate(look)} each. ${back}% of them would come back from customers, at a cost of ${rupees(each)} for each. Late lorries would cost the firm the sale of ${count(lost)} units a year, each with a contribution of ${rupees(margin)}. At **which price** would the second supplier be just as good as the first?`,
      conventions: [`The second supplier is paid for all ${count(D)} screens. A returned screen is repaired and not bought again.`],
      hints: ['What do the three weak points cost in a year?', 'Spread this over all screens.'],
      working: [
        { title: 'Inspection', text: `${count(D)} × ${rate(look)} = ${rupees(D * look)}` },
        { title: 'Returns', text: `${back}% of ${count(D)} × ${rupees(each)} = ${rupees(((D * back) / 100) * each)}` },
        { title: 'Lost sales', text: `${count(lost)} × ${rupees(margin)} = ${rupees(lost * margin)}` },
        { title: 'Price', text: `${rupees(price)} − ${rupees(extra)} ÷ ${count(D)} = ${rate(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `The weak points cost ${rate(Math.round((100 * extra) / D) / 100)} on each screen. Only below ${rate(Math.round(answer * 100) / 100)} is the second supplier the better one. Even then the firm should ask what returned screens do to its name, for which there is no figure here.`,
      answer,
      errors: keyed(rng, [
        err(price + extra / D, 'Added the cost of the weak points to the price.', 'The second supplier has to be cheaper to make up for them.'),
        err(price - extra / D + (lost * margin) / D, 'Left out the lost sales.', 'The contribution would be missing in the year.'),
        err(price - extra / D + look, 'Left out the inspection.', 'It is needed for each screen.'),
        err(price - (look + each * 0.01 + (lost * margin) / D), 'Took returns of 1%.', `${back}% come back.`),
        err(answer - (price * back) / 100, 'Let the firm buy the returned screens again.', 'They are repaired. The repair is part of the cost of a return.'),
        err(price - look - ((D * back) / 100 / D) * each - margin, 'Spread the lost contribution as if each screen lost it.', `Only ${count(lost)} sales are lost.`),
      ].filter((e) => e.value > 0), 6),
    };
  }),
  check: (q) => {
    const D = grab(q, /needs ([\d,]+) screens/);
    const [price = NaN, look = NaN, each = NaN, margin = NaN] = amounts(q);
    return (D * price - D * look - ((D * (percents(q)[0] ?? NaN)) / 100) * each - grab(q, /sale of ([\d,]+) units/) * margin) / D;
  },
});

// ---------------------------------------------------------------- risk in rupees (c4)

const stopped = figureTemplate({
  id: 'K23.yearly-cost-of-late-lorries',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const [lorries, late] = [rng.pick([200, 250, 300, 400, 500]), rng.pick([2, 3, 4, 5, 6])];
    const [hours, units] = [rng.int(2, 6), rng.step(20, 80, 10)];
    const [margin, more] = [rng.step(40, 160, 10), rng.step(10, 35, 5)];
    const made = rng.pick([50, 60, 75, 80]);
    const events = (lorries * late) / 100;
    const missed = events * hours * units;
    const [later, gone] = [(missed * made) / 100, (missed * (100 - made)) / 100];
    const answer = later * more + gone * margin;
    if (!whole(events, later, gone)) return null;
    return {
      text: `${pickFirm(rng)} gets ${lorries} lorries of parts a year and keeps no spare parts. ${late}% of the lorries come late, and each time the line stands still for ${hours} hours. It makes ${units} units an hour. ${made}% of the missing units are made up in overtime, for ${rupees(more)} more a unit. The rest are never sold, and each would have brought a contribution of ${rupees(margin)}. What do the **late lorries** cost in a year?`,
      conventions: ['The workers are paid while the line stands still, as they are at any other time.'],
      hints: ['How many units are missing in a year?', 'They fall into two groups with different costs.'],
      working: [
        { title: 'Units missing', text: `${late}% of ${lorries} × ${hours} × ${units} = ${count(missed)}` },
        { title: 'Made in overtime', text: `${count(later)} × ${rupees(more)} = ${rupees(later * more)}` },
        { title: 'Lost', text: `${count(gone)} × ${rupees(margin)} = ${rupees(gone * margin)}` },
        { title: 'Together', text: rupees(answer) },
      ],
      explanation: `The late lorries cost ${rupees(answer)} a year. This is the price of having no buffer, and it belongs beside the savings on stock. It also shows what the firm could pay for more reliable deliveries.`,
      answer,
      errors: keyed(rng, [
        err(missed * margin, 'Took all missing units as lost.', `${made}% of them are made up in overtime.`),
        err(gone * margin, 'Left out the overtime.', 'It costs more than the usual hours.'),
        err(later * more, 'Left out the lost sales.', `${100 - made}% of the units are never sold.`),
        err(later * margin + gone * more, 'Exchanged the two groups.', `The ${made}% are made up, and the others are lost.`),
        err(missed * (margin + more), 'Charged both costs on every unit.', 'A unit is either made up or lost.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [more = NaN, margin = NaN] = amounts(q);
    const [late = NaN, made = NaN] = percents(q);
    const missed = ((grab(q, /gets (\d+) lorries/) * late) / 100) * grab(q, /still for (\d+) hours/) * grab(q, /makes (\d+) units/);
    return (missed * (made * more + (100 - made) * margin)) / 100;
  },
});

const lateLimit = figureTemplate({
  id: 'K23.late-share-that-ends-the-gain',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: retry((rng) => {
    const lorries = rng.pick([200, 250, 300, 400, 500]);
    const save = rng.step(150_000, 600_000, 10_000);
    const lease = rng.step(20_000, 120_000, 10_000);
    const each = rng.step(8000, 30_000, 1000);
    const back = rng.pick([20, 25, 40, 50]);
    const own = (each * (100 - back)) / 100;
    const answer = ((save - lease) / own / lorries) * 100;
    if (!whole(own) || answer < 3 || answer > 45) return null;
    return {
      text: `Daily deliveries, ${lorries} a year, would save ${pickFirm(rng)} ${rupees(save)} a year on stock and space. New gates would be leased for ${rupees(lease)} a year. A delivery that comes late stops the line and costs ${rupees(each)}. Under the contract the carrier pays back ${back}% of this. Up to **what share of late deliveries** does the change still pay?`,
      conventions: ['A delivery on time causes no other cost. Give the percentage to two decimal places.'],
      hints: ['What is left of the saving after the lease?', 'What does the firm itself bear for a late delivery?'],
      working: [
        { title: 'Left for late deliveries', text: `${rupees(save)} − ${rupees(lease)} = ${rupees(save - lease)}` },
        { title: 'Borne for each', text: `${100 - back}% of ${rupees(each)} = ${rupees(own)}` },
        { title: 'Late deliveries', text: `${rupees(save - lease)} ÷ ${rupees(own)} = ${dec((save - lease) / own)} in a year` },
        { title: 'Share', text: `${dec((save - lease) / own)} ÷ ${lorries} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Up to ${dec(answer)}% late deliveries the firm does not lose. The firm should compare this with what the carrier really does. If the usual share lies close to the limit, a small buffer or a better carrier comes first.`,
      answer,
      errors: keyed(rng, [
        err(((save - lease) / each / lorries) * 100, 'Forgot what the carrier pays back.', `The firm bears only ${100 - back}% of the cost.`),
        err((save / own / lorries) * 100, 'Left out the lease of the gates.', 'It has to be earned first.'),
        err(((save - lease) / ((each * back) / 100) / lorries) * 100, 'Used the part that the carrier pays.', 'The firm bears the other part.'),
        err(((save + lease) / own / lorries) * 100, 'Added the lease to the saving.', 'It is a cost of the change.'),
        err((save / each / lorries) * 100, 'Left out both the lease and the payment of the carrier.', 'Both change the limit.'),
      ], 5),
    };
  }),
  check: (q) => {
    const [save = NaN, lease = NaN, each = NaN] = amounts(q);
    return ((save - lease) / (each * (1 - (percents(q)[0] ?? NaN) / 100)) / grab(q, /deliveries, (\d+) a year/)) * 100;
  },
});

const buffer = figureTemplate({
  id: 'K23.buffer-with-the-least-cost',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const orders = rng.pick([50, 100, 200]);
    const share = rng.pick([[80, 12, 5, 3], [70, 18, 8, 4], [85, 9, 4, 2], [75, 15, 6, 4], [60, 25, 10, 5]] as const);
    const [stop, keep] = [rng.step(3000, 15_000, 1000), rng.step(20_000, 90_000, 5000)];
    // Expected days without parts in a year, for a buffer of 0, 1, 2 or 3 days.
    const dry = [0, 1, 2, 3].map((b) => (orders * sum(share.map((p, d) => p * Math.max(0, d - b)))) / 100);
    const cost = dry.map((d, b) => d * stop + b * keep);
    const answer = Math.min(...cost);
    const best = cost.indexOf(answer);
    if (best === 0 || best === 3 || cost.some((c, b) => b !== best && c - answer < 0.03 * answer) || !whole(...cost)) return null;
    return {
      text: `${pickFirm(rng)} gets ${orders} deliveries of castings a year. The table shows how late they come. For each day without castings the line loses ${rupees(stop)}. A buffer that covers one day costs ${rupees(keep)} a year, one for two days twice as much, and so on. What is the **least expected yearly cost** of buffer and lost days together?`,
      tables: [table(['Delay', 'Share of deliveries'], share.map((p, d) => [d === 0 ? 'On time' : d === 1 ? '1 day' : `${d} days`, `${p}%`]))],
      conventions: ['The buffer is full again before the next delay. Only whole days are considered.'],
      hints: ['With a buffer of one day, a delay of three days stops the line for two.', 'Work out the cost for each size of the buffer.'],
      working: [
        { title: 'Lost days in a year', text: `No buffer: ${orders} × (${share[1]}% × 1 + ${share[2]}% × 2 + ${share[3]}% × 3) = ${dec(at(dry, 0), 1)}; one day: ${dec(at(dry, 1), 1)}; two days: ${dec(at(dry, 2), 1)}; three days: 0` },
        { title: 'Yearly cost', text: cost.map((c, b) => `${b === 0 ? 'no buffer' : `${b} ${b === 1 ? 'day' : 'days'}`} ${rupees(c)}`).join('; ') },
        { title: 'Least', text: `Buffer of ${best} ${best === 1 ? 'day' : 'days'}: ${rupees(answer)}` },
      ],
      explanation: `A buffer of ${best} ${best === 1 ? 'day' : 'days'} is cheapest. Neither a store without any stock nor full safety is best here. If delays become rarer, the buffer can be made smaller. That is the right order: first the cause, then the stock.`,
      answer,
      errors: keyed(rng, [
        err(at(cost, 0), 'Gave the cost without a buffer.', 'The first day of the buffer saves more than it costs.'),
        err(at(cost, 3), 'Gave the cost of full safety.', 'The last day of the buffer is hardly ever needed.'),
        err(at(cost, best === 1 ? 2 : 1), `Chose a buffer of ${best === 1 ? 'two days' : 'one day'}.`, 'Compare all four sizes.'),
        err(best * keep, 'Left out the days that are still lost.', 'Longer delays stop the line in spite of the buffer.'),
        err((orders * (100 - share[0]) * stop) / 100, 'Counted one lost day for every late delivery.', 'Some come two or three days late.'),
      ], 5),
    };
  }),
  check: (q) => {
    const p = ['1 day', '2 days', '3 days'].map((l) => parseFloat(cell(q, l) ?? '') / 100);
    const [stop = NaN, keep = NaN] = amounts(q);
    const n = grab(q, /gets (\d+) deliveries/);
    return Math.min(...[0, 1, 2, 3].map((b) => b * keep + n * stop * sum(p.map((x, i) => x * Math.max(0, i + 1 - b)))));
  },
});

// ---------------------------------------------------------------- to demand, or for stock (c5)

const season = figureTemplate({
  id: 'K23.busy-month-by-stock-or-overtime',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const cap = rng.step(2000, 5000, 500);
    const [f1, f2] = [rng.step(200, 900, 50), rng.step(200, 900, 50)];
    const hold = rng.step(4, 15, 1);
    const over = hold * rng.pick([1, 2]) + rng.int(1, hold - 1);
    const excess = f1 + rng.step(100, f2, 50);
    // Overtime may cost less or more than two months in stock. Then April has its part too, if May is full.
    const april = over > 2 * hold ? Math.min(f2, excess - f1) : 0;
    const rest = excess - f1 - april;
    const answer = f1 * hold + april * 2 * hold + rest * over;
    if (over === 2 * hold) return null;
    return {
      text: `${pickFirm(rng)} can make ${count(cap)} fans a month in normal hours. For April ${count(cap - f2)} are ordered, for May ${count(cap - f1)} and for June ${count(cap + excess)}. Fans can be made early and stored, for ${rupees(hold)} a fan and month. Or they can be made in overtime in June, for ${rupees(over)} more a fan. What is the **least extra cost** at which all orders can be met on time?`,
      conventions: ['There is no stock on 1 April and none is wanted at the end of June. A fan made in May and sold in June is stored for one month. Overtime has no limit.'],
      hints: ['What does a fan for June cost more if it is made in May, in April, or in overtime?', 'How many can be made in the cheapest way?'],
      working: [
        { title: 'Missing in June', text: `${count(cap + excess)} − ${count(cap)} = ${count(excess)}` },
        { title: 'Cost for each', text: `Made in May ${rupees(hold)}, in overtime ${rupees(over)}, in April ${rupees(2 * hold)}` },
        { title: 'May', text: `Room for ${count(f1)}: × ${rupees(hold)} = ${rupees(f1 * hold)}` },
        ...(april > 0 ? [{ title: 'April', text: `${count(april)} × ${rupees(2 * hold)} = ${rupees(april * 2 * hold)}` }] : []),
        { title: 'Overtime', text: rest > 0 ? `${count(rest)} × ${rupees(over)} = ${rupees(rest * over)}; together ${rupees(answer)}` : `None is needed; together ${rupees(answer)}` },
      ],
      explanation: `For June, make ${count(f1)} fans in May${april > 0 && rest > 0 ? `, ${count(april)} in April and ${count(rest)} in overtime` : april > 0 ? ` and ${count(april)} in April` : ` and ${count(rest)} in overtime`}. Each fan takes the cheapest way that still has room: one month in stock comes first, and overtime at ${rupees(over)} is ${over > 2 * hold ? 'dearer' : 'cheaper'} than two months in stock.`,
      answer,
      errors: keyed(rng, [
        err(excess * over, 'Made all the missing fans in overtime.', `${count(f1)} can be made in May for less.`),
        april > 0
          ? err(f1 * hold + (excess - f1) * over, 'Used overtime for all that May cannot make.', `Two months in stock cost ${rupees(2 * hold)}, less than overtime.`)
          : err(f1 * hold + rest * 2 * hold, 'Made all the missing fans ahead.', 'A fan made in April is stored for two months, which costs more than overtime.'),
        err(excess * hold, 'Stored all of them for one month.', `May has room for only ${count(f1)}.`),
        err(Math.min(f2, excess) * 2 * hold + Math.max(0, excess - f2) * hold, 'Filled April first.', 'Fans made in April are stored longest.'),
        err(rest * over, 'Left out the cost of storing.', 'The fans made in May are stored for a month.'),
      ].filter((e) => e.value > 0), 5),
    };
  }),
  check: (q) => {
    const cap = grab(q, /make ([\d,]+) fans/);
    const [hold = NaN, over = NaN] = amounts(q);
    const [apr, may] = [cap - grab(q, /April ([\d,]+) are/), cap - grab(q, /May ([\d,]+) and/)];
    let need = grab(q, /June ([\d,]+)\./) - cap;
    let cost = 0;
    for (const [room, each] of ([[may, hold], [apr, 2 * hold], [Infinity, over]] as [number, number][]).sort((a, b) => a[1] - b[1])) {
      const x = Math.min(room, need);
      cost += x * each;
      need -= x;
    }
    return cost;
  },
});

// ---------------------------------------------------------------- measures (c6)

const inFull = figureTemplate({
  id: 'K23.on-time-and-in-full',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build: retry((rng) => {
    const orders = rng.pick([200, 240, 250, 300, 400, 500, 600, 800]);
    const [late, short] = [rng.int(12, Math.floor(orders / 6)), rng.int(8, Math.floor(orders / 7))];
    const both = rng.int(3, Math.min(late, short) - 3);
    const answer = (100 * (orders - late - short + both)) / orders;
    return {
      text: `Last month ${pickFirm(rng)} sent out ${orders} orders. ${late} of them came late, and in ${short} something was missing. ${both} orders are in both groups. What percentage of the orders came **on time and in full**?`,
      conventions: ['Give the percentage to two decimal places.'],
      hints: ['How many orders had at least one fault?', 'The orders in both groups must be counted once.'],
      working: [
        { title: 'Orders with a fault', text: `${late} + ${short} − ${both} = ${late + short - both}` },
        { title: 'Without a fault', text: `${orders} − ${late + short - both} = ${orders - late - short + both}` },
        { title: 'Share', text: `${orders - late - short + both} ÷ ${orders} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `${dec(answer)}% of the orders were right in both ways. The firm might report ${dec((100 * (orders - late)) / orders)}% on time and ${dec((100 * (orders - short)) / orders)}% in full, and both look better than this.`,
      answer,
      errors: keyed(rng, [
        err((100 * (orders - late - short)) / orders, 'Took off the orders in both groups twice.', `The ${both} orders are in each of the two numbers.`),
        err((100 * (orders - late)) / orders, 'Looked at the time only.', 'An order with a missing part is not in full.'),
        err((100 * (orders - both)) / orders, 'Took off only the orders with both faults.', 'One fault is enough.'),
        err((100 * (orders - short)) / orders, 'Looked at the missing goods only.', 'A late order fails as well.'),
        err((100 * (orders - late - short - both)) / orders, 'Took off the orders in both groups a third time.', 'They should be counted once.'),
      ], 5),
    };
  }),
  check: (q) => {
    const n = grab(q, /sent out (\d+) orders/);
    return (100 * (n - grab(q, /\. (\d+) of them came late/) - grab(q, /and in (\d+) something/) + grab(q, /missing\. (\d+) orders are/))) / n;
  },
});

const longDelays = figureTemplate({
  id: 'K23.cost-share-of-the-long-delays',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build: retry((rng) => {
    const n = [rng.int(30, 90), rng.int(8, 25), rng.int(2, 9)];
    const each = [rng.step(100, 500, 50), rng.step(1000, 4000, 500), rng.step(15_000, 60_000, 5000)];
    const cost = n.map((x, i) => x * at(each, i));
    const answer = (100 * at(cost, 2)) / sum(cost);
    if (answer > 95) return null;
    const names = ['Up to an hour', 'Later the same day', 'One day or more'];
    return {
      text: `${pickFirm(rng)} counts ${sum(n)} missed deliveries in a year. The table shows by how much they were missed, and what one of them costs. What share of the **cost** comes from deliveries that were a day or more late?`,
      tables: [table(['Late by', 'Number', 'Cost of each'], names.map((x, i) => [x, String(at(n, i)), rupees(at(each, i))]))],
      conventions: ['Give the percentage to two decimal places.'],
      hints: ['Work out the cost of each group.', 'Set one group against the sum of all three.'],
      working: [
        { title: 'Cost of the groups', text: names.map((x, i) => `${x}: ${rupees(at(cost, i))}`).join('; ') },
        { title: 'Share', text: `${rupees(at(cost, 2))} ÷ ${rupees(sum(cost))} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Only ${dec((100 * at(n, 2)) / sum(n))}% of the missed deliveries were a day or more late, but they cause ${dec(answer)}% of the cost. So “${sum(n)} missed” says little. A good measure also tells by how much a delivery was missed.`,
      answer,
      errors: keyed(rng, [
        err((100 * at(n, 2)) / sum(n), 'Gave the share of the number.', 'The groups differ widely in cost.'),
        err((100 * at(each, 2)) / sum(each), 'Compared the cost of one delivery of each kind.', 'The numbers in the groups differ.'),
        err((100 * at(cost, 2)) / (at(cost, 1) + at(cost, 2)), 'Left out the short delays.', 'They belong to the total cost too.'),
        err((100 * at(each, 2)) / sum(cost), 'Took only one of the long delays.', `There were ${at(n, 2)} of them.`),
        err((100 * at(cost, 1)) / sum(cost), 'Gave the share of the group in the middle.', 'The question asks for a day or more.'),
        err((100 * at(cost, 2)) / (at(cost, 0) + at(cost, 1)), 'Set the group against the two others.', 'A share is a part of the whole.'),
      ].filter((e) => e.value < 100), 6),
    };
  }),
  check: (q) => {
    const c = ['Up to an hour', 'Later the same day', 'One day or more'].map((l) => val(q, l, 1) * val(q, l, 2));
    return (100 * c[2]!) / sum(c);
  },
});

const shorter = figureTemplate({
  id: 'K23.waiting-to-cut-for-a-better-share',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build: retry((rng) => {
    const work = rng.int(4, 18);
    const other = [rng.int(2, 8), rng.int(2, 8)];
    const wait = rng.step(30, 160, 2);
    const goal = rng.pick([10, 12.5, 20, 25]);
    const total = work + sum(other) + wait;
    const then = (100 * work) / goal;
    const answer = total - then;
    if (!isWhole(then) || answer < 10 || answer >= wait || (100 * work) / total >= goal) return null;
    return {
      text: `An order at ${pickFirm(rng)} is worked on for ${work} hours. It is inspected for ${at(other, 0)} hours and moved for ${at(other, 1)} hours, and it waits for ${wait} hours. The firm wants the hours of work to be ${goal}% of the whole time. **How many hours of waiting** must go, if nothing else changes?`,
      hints: ['How long may the order take in all, if the hours of work are to be this share?', 'Compare this with the time today.'],
      working: [
        { title: 'Time today', text: `${work} + ${at(other, 0)} + ${at(other, 1)} + ${wait} = ${total} hours, of which ${dec((100 * work) / total)}% is work` },
        { title: 'Time allowed', text: `${work} ÷ ${goal}% = ${count(then)} hours` },
        { title: 'Waiting to go', text: `${total} − ${count(then)} = ${count(answer)} hours` },
      ],
      explanation: `${count(answer)} of the ${wait} hours of waiting have to go. The ratio of working time to the whole time is called the throughput time ratio. It rises fastest where the order only lies and waits, not by working faster.`,
      answer,
      errors: keyed(rng, [
        err(then, 'Gave the whole time that is allowed.', 'The question asks for the waiting that must go.'),
        err(wait - then, 'Left out inspection and moving.', 'They are part of the whole time.'),
        err(work + wait - then, 'Counted only work and waiting in today’s time.', `Inspection and moving take ${sum(other)} hours more.`),
        err(wait - answer, 'Gave the waiting that remains.', 'The question asks for the hours that must go.'),
        err((wait * (100 - goal)) / 100, 'Cut the waiting by the rest of the share.', 'The share belongs to the hours of work.'),
        err(total, 'Gave the whole time of today.', 'A part of it remains.'),
      ].filter((e) => isWhole(e.value) && e.value > 0), 6),
    };
  }),
  check: (q) => {
    const work = grab(q, /worked on for (\d+) hours/);
    const all = work + grab(q, /inspected for (\d+) hours/) + grab(q, /moved for (\d+) hours/) + grab(q, /waits for (\d+) hours/);
    return all - work / ((percents(q)[0] ?? NaN) / 100);
  },
});

export const figureTemplates: Template[] = [
  setFree, stopped, inFull, longDelays, yearlyGain, orderCost, dearer, cheaper, shorter, leastCut, lateLimit, buffer, season,
].map(twoMarks);
