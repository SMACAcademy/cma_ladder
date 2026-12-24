/**
 * C35 figure templates: what a bought part really costs, parts that compete for machine hours, price steps,
 * faulty parts, subcontracting and ancillary units. Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { Template } from '../api';
import type { CommonError } from '@/content/types';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickProduct, rupees, val } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';

const CHANGE = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;
const COST_FLIP = { mistake: 'Read a saving as an extra cost, or an extra cost as a saving.', why: 'Cost falls only if the new way costs less in all.' };
const PROFIT_FLIP = { mistake: 'Read a fall as a rise, or a rise as a fall.', why: 'Set what the freed hours earn against the extra cost of buying.' };

/** The usable slips in random order, so that the right figure is not always the largest or the smallest. */
function mix(rng: Rng, answer: number, slips: readonly CommonError<number>[]): CommonError<number>[] | null {
  const good: CommonError<number>[] = [];
  for (const e of rng.shuffle(slips)) {
    if (isWhole(e.value) && e.value > 0 && e.value !== answer && good.every((g) => g.value !== e.value)) good.push(e);
  }
  if (good.length < 3) return null;
  return good.map((e, i) => err(e.value, e.mistake, e.why, i === 0 ? true : undefined));
}

// ---------------------------------------------------------------- c1 and c2: what buying costs and saves

const landed = figureTemplate({
  id: 'C35.full-cost-of-a-bought-part',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, d, units] = [pickFirm(rng), rng.pick([5, 10, 15, 20]), rng.step(2000, 9000, 500)];
    const list = 20 * rng.int(5, 20);
    const net = (list * (100 - d)) / 100;
    const [carriage, check, share] = [rng.int(3, 14), rng.int(2, 9), rng.int(4, 15)];
    const answer = net + carriage + check;
    const errors = mix(rng, answer, [
      err(list + carriage + check, 'Left out the trade discount.', 'The firm pays the price after the discount.'),
      err(answer - check, 'Left out the inspection.', 'It is needed only for bought parts, so it is a cost of buying.'),
      err(answer - carriage, 'Left out the carriage.', 'The part is of no use until it reaches the works.'),
      err(answer + share, 'Added the share of storekeeping cost.', 'That cost is there already and does not grow with the bought parts.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A supplier lists a part at ${rupees(list)}, less a trade discount of ${d}%. Carriage is ${rupees(carriage)} a part. ${f} would buy ${count(units)} parts a year and would have to pay an inspector ${rupees(units * check)} a year to check them. The books would also charge each part with ${rupees(share)} of the present storekeeping cost. What does each bought part cost the firm, counting only the costs that buying brings?`,
      hints: ['Which of these sums would not be paid if no part were bought?'],
      working: [
        { title: 'Price paid', text: `${rupees(list)} − ${d}% = ${rupees(net)}` },
        { title: 'Inspection', text: `${rupees(units * check)} ÷ ${count(units)} = ${rupees(check)}` },
        { title: 'Full cost of buying', text: `${rupees(net)} + ${rupees(carriage)} + ${rupees(check)} = ${rupees(answer)}` },
      ],
      explanation: `Each bought part costs ${rupees(answer)} by the time it can be used. The storekeeping cost is paid in any case.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [list, carriage, inspector] = amounts(q) as [number, number, number];
    return list - (list * (percents(q)[0] ?? NaN)) / 100 + carriage + inspector / grab(q, /buy ([\d,]+) parts/);
  },
});

const keptOn = computedTextTemplate({
  id: 'C35.buying-with-workers-kept-on',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const [f, units, k] = [pickFirm(rng), rng.step(3000, 9000, 500), rng.pick([25, 40, 50, 60, 75])];
    const [m, w, o, g] = [rng.int(40, 110), 20 * rng.int(2, 6), rng.int(8, 30), rng.int(12, 40)];
    const price = m + w + o + rng.int(-24, 10);
    const salary = 12_000 * rng.int(5, 14);
    const stays = (w * k) / 100;
    const answer = units * (price - m - w - o + stays) - salary;
    if (Math.abs(answer) < 4000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer - units * stays, 'Took all the wages as saved.', 'Part of the wages would still be paid.', true),
      err(answer + units * (w - stays), 'Took none of the wages as saved.', 'The rest of the wages would stop.'),
      err(answer + salary, 'Left out the supervisor.', 'The salary stops only if the part is bought.'),
      err(answer - units * g, 'Took the fixed overhead charged to the part as saved.', 'It is a share of cost that goes on.'),
      err(answer + 2 * salary, 'Added the supervisor’s salary as a cost of buying.', 'It would no longer be paid, so it is a saving.'),
    ], CHANGE, COST_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(units)} parts a year at the cost below. A supplier offers the part at ${rupees(price)}. If the firm buys, a supervisor paid ${rupees(salary)} a year would leave, but ${k}% of the direct wages would still be paid for the whole of the year, as some workers could not be moved. How does the cost of the year change if the part is bought?`,
      tables: [table(['Cost of making a part', 'Amount'], [['Direct material', rupees(m)], ['Direct wages', rupees(w)], ['Variable overhead', rupees(o)], ['General fixed overhead', rupees(g)]])],
      conventions: ['The supervisor’s salary is not part of the cost in the table. General fixed overhead does not change.'],
      hints: ['How much of the cost of making a part really stops?'],
      working: [
        { title: 'Cost that stops, a part', text: `${rupees(m)} + ${100 - k}% of ${rupees(w)} + ${rupees(o)} = ${rupees(m + w + o - stays)}` },
        { title: 'Cost that stops in the year', text: `${count(units)} × ${rupees(m + w + o - stays)} + ${rupees(salary)} = ${rupees(units * (m + w + o - stays) + salary)}` },
        { title: 'Cost of buying', text: `${count(units)} × ${rupees(price)} = ${rupees(units * price)}` },
        { title: 'Change', text: CHANGE(answer) },
      ],
      explanation: `The cost of the year ${CHANGE(answer).toLowerCase()}. Wages that go on are not saved by buying, whatever the cost sheet of the part says.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const units = grab(q, /makes ([\d,]+) parts/);
    const wages = val(q, 'Direct wages');
    const make = units * (val(q, 'Direct material') + wages + val(q, 'Variable overhead')) + (amounts(q)[1] ?? NaN);
    const buy = units * (amounts(q)[0] ?? NaN) + (units * wages * (percents(q)[0] ?? NaN)) / 100;
    return CHANGE(buy - make);
  },
});

const fullMachine = figureTemplate({
  id: 'C35.most-to-pay-when-machines-are-full',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p, h, big] = [pickFirm(rng), pickProduct(rng), rng.int(2, 4), rng.int(2, 6)];
    const [hour, variable, share] = [rng.int(12, 45), rng.int(60, 200), rng.int(15, 60)];
    const each = big * hour;
    const answer = variable + h * hour;
    if (h === big) return null;
    const errors = mix(rng, answer, [
      err(variable, 'Took the variable cost alone.', 'The machine hours would earn contribution elsewhere, and making the part gives that up.'),
      err(variable + each, `Added the contribution of one whole ${p.one}.`, 'The part and the product do not take the same time. Work by the hour.'),
      err(variable + hour, 'Added the contribution of one machine hour only.', `The part takes ${h} hours.`),
      err(answer + share, 'Added the share of fixed overhead as well.', 'That overhead goes on whether the part is made or bought.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes a part for its own use. Its variable cost is ${rupees(variable)}, its share of fixed overhead is ${rupees(share)}, and it takes ${h} machine hours. The machines are busy all the time. They could make more ${p.many} instead, each with a contribution of ${rupees(each)} and ${big} machine hours, and all of them would be sold. What is the most the firm should pay for the part?`,
      conventions: ['Total fixed overhead is the same whether the part is made or bought.'],
      hints: ['What does a machine hour earn in the other work?'],
      working: [
        { title: 'A machine hour earns', text: `${rupees(each)} ÷ ${big} = ${rupees(hour)}` },
        { title: 'Given up for one part', text: `${h} × ${rupees(hour)} = ${rupees(h * hour)}` },
        { title: 'Most to pay', text: `${rupees(variable)} + ${rupees(h * hour)} = ${rupees(answer)}` },
      ],
      explanation: `Making the part really costs ${rupees(answer)}: its variable cost and the contribution that its machine hours would earn elsewhere.`,
      answer,
      errors,
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + (grab(q, /takes (\d+) machine hours/) * (amounts(q)[2] ?? NaN)) / grab(q, /and (\d+) machine hours, and all/),
});

const freed = computedTextTemplate({
  id: 'C35.new-product-in-the-freed-hours',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [h, h2] = rng.pick([[2, 4], [2, 5], [3, 4], [3, 6], [4, 5], [2, 3], [3, 5]] as const);
    const could = h * rng.step(400, 1600, 100);
    const parts = (could / h) * h2;
    const sold = could - rng.step(100, Math.floor(could / 300) * 100, 100);
    const [variable, more, each] = [rng.int(60, 180), rng.int(18, 60), rng.int(40, 110)];
    const launch = 1000 * rng.int(6, 40);
    const answer = sold * each - launch - parts * more;
    if (Math.abs(answer) < 3000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + (could - sold) * each, 'Took every unit that the hours could make as sold.', 'The market will take fewer.', true),
      err(answer + launch, 'Left out the cost of the launch.', 'It is spent only if the new product is made.'),
      err(sold * each - launch, 'Left out the extra cost of buying the part.', 'The hours are free only because the part is bought.'),
      err(answer - launch, 'Took off the cost of the launch twice.', 'It is spent once.'),
      err(sold * each - launch - sold * more, 'Took the extra cost of buying on the units of the new product.', 'It is paid on every part bought.'),
    ], CHANGE, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(parts)} parts a year at a variable cost of ${rupees(variable)}. Each takes ${h} machine hours. A supplier offers the part at ${rupees(variable + more)}. If the firm buys, it can use the free hours to make ${p.many}. Each takes ${h2} machine hours and gives a contribution of ${rupees(each)}, but no more than ${count(sold)} can be sold in a year, and the launch would cost ${rupees(launch)}. How does the profit of the year change if the firm buys the part and makes ${p.many}?`,
      conventions: ['General fixed cost does not change.'],
      hints: ['How many can the free hours make, and how many of them can be sold?'],
      working: [
        { title: 'Units of the new product', text: `${count(parts * h)} hours ÷ ${h2} = ${count(could)}, but only ${count(sold)} can be sold` },
        { title: 'What they add', text: `${count(sold)} × ${rupees(each)} − ${rupees(launch)} = ${rupees(sold * each - launch)}` },
        { title: 'Extra cost of buying', text: `${count(parts)} × ${rupees(more)} = ${rupees(parts * more)}` },
        { title: 'Change in profit', text: CHANGE(answer) },
      ],
      explanation: `Profit ${CHANGE(answer).toLowerCase()}. The free hours are worth only what the market lets them earn.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const [variable, price, each, launch] = amounts(q) as [number, number, number, number];
    const parts = grab(q, /makes ([\d,]+) parts/);
    const made = Math.min((parts * grab(q, /Each takes (\d+) machine hours\./)) / grab(q, /Each takes (\d+) machine hours and/), grab(q, /than ([\d,]+) can/));
    return CHANGE(made * each - launch - parts * price + parts * variable);
  },
});

// ---------------------------------------------------------------- c3: limited hours

const howMany = figureTemplate({
  id: 'C35.parts-to-buy-in-a-busy-month',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [h, k] = rng.pick([[2, 3], [3, 2], [4, 3], [4, 2], [5, 2], [3, 4], [2, 5]] as const);
    const [needP, needQ] = [rng.step(800, 2000, 100), rng.step(500, 1500, 100)];
    const answer = 20 * rng.int(Math.ceil(needP * 0.012), Math.floor(needP * 0.035));
    const short = answer * h;
    const have = needP * h + needQ * k - short;
    const errors = mix(rng, answer, [
      err(short, 'Gave the hours that are short.', `Each part P that is bought sets ${h} hours free.`),
      err(Math.round(short / k), 'Divided by the hours of part Q.', 'Part P is the one to be bought.'),
      err(needP - answer, 'Gave the parts P that are still made.', 'The question asks for the number bought.'),
      err(Math.round(short / (h + k)), 'Divided by the hours of both parts.', 'Only part P is bought, so only its hours are set free.'),
      err(Math.floor(have / h), 'Gave the number that all the hours could make.', 'First find how many hours are short.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} needs ${count(needP)} of part P and ${count(needQ)} of part Q next month. Part P takes ${h} machine hours and part Q takes ${k}. There are only ${count(have)} machine hours. Part Q is a secret design and must be made inside, but part P can be bought. How many of part P must be bought?`,
      conventions: ['Figures in the options are rounded to the nearest whole number.'],
      hints: ['How many hours would both parts need?'],
      working: [
        { title: 'Hours needed', text: `${count(needP)} × ${h} + ${count(needQ)} × ${k} = ${count(needP * h + needQ * k)}` },
        { title: 'Hours short', text: `${count(needP * h + needQ * k)} − ${count(have)} = ${count(short)}` },
        { title: 'Parts to buy', text: `${count(short)} ÷ ${h} = ${count(answer)}` },
      ],
      explanation: `Buying ${count(answer)} of part P sets just enough hours free. To buy more would only add to cost.`,
      answer,
      errors,
    };
  },
  check: (q) => grab(q, /needs ([\d,]+) of part P/) - (grab(q, /only ([\d,]+) machine hours/) - grab(q, /and ([\d,]+) of part Q/) * grab(q, /part Q takes (\d+)/)) / grab(q, /Part P takes (\d+)/),
});

const rivalPrice = figureTemplate({
  id: 'C35.price-that-would-win-the-order',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, h, k] = [pickFirm(rng), rng.int(2, 6), rng.int(2, 6)];
    const [rate, more, v, w] = [rng.int(6, 16), rng.int(3, 8), rng.int(60, 200), rng.int(60, 200)];
    if (h === k) return null;
    const [extra, now] = [rate * h, w + (rate + more) * k];
    const answer = w + rate * k;
    const errors = mix(rng, answer, [
      err(w + extra, 'Allowed part Q the same extra cost as part P in rupees.', 'The two parts do not set the same hours free. Compare by the hour.'),
      err(w + rate, 'Allowed the extra cost of one hour only.', `Buying one of part Q sets ${k} hours free.`),
      err(v + extra, 'Gave the price of part P.', 'What counts is the extra cost over making, for each hour set free.'),
      err(now - rate, 'Took the extra cost of one hour off the present price.', 'Start from the cost of making part Q.'),
      err(w, 'Gave the variable cost of making part Q.', 'The firm is ready to pay more than that, as hours are short.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} is short of machine hours and so buys some of its parts P, which are the cheapest way to set hours free. The supplier of part Q would like this order. All other terms stay as they are. At what price for part Q would buying it be just as good as buying part P?`,
      tables: [table(['One part', 'Part P', 'Part Q'], [
        ['Variable cost of making', rupees(v), rupees(w)],
        ['Price if bought', rupees(v + extra), rupees(now)],
        ['Machine hours', String(h), String(k)],
      ])],
      hints: ['What does the firm now pay for each hour set free?'],
      working: [
        { title: 'Part P, for an hour', text: `(${rupees(v + extra)} − ${rupees(v)}) ÷ ${h} = ${rupees(rate)}` },
        { title: 'The same for part Q', text: `${k} × ${rupees(rate)} = ${rupees(rate * k)} above the cost of making` },
        { title: 'Price', text: `${rupees(w)} + ${rupees(rate * k)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} both parts set an hour free for ${rupees(rate)}. The supplier of part Q has to come down from ${rupees(now)} to below this price to win the order.`,
      answer,
      errors,
    };
  },
  check(q) {
    const cell = (label: string, c: number) => val(q, label, c);
    return cell('Variable cost of making', 2) + ((cell('Price if bought', 1) - cell('Variable cost of making', 1)) * cell('Machine hours', 2)) / cell('Machine hours', 1);
  },
});

const oneOperation = figureTemplate({
  id: 'C35.send-out-only-the-busy-operation',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, h, need] = [pickFirm(rng), rng.int(2, 4), rng.step(1000, 3000, 100)];
    const over = rng.step(200, Math.floor(need / 200) * 100, 50);
    const [m, cut, grind] = [rng.int(40, 120), rng.int(15, 45), rng.int(20, 50)];
    const [carriage, viaOut, viaBuy] = [rng.int(4, 10), rng.int(8, 40), rng.int(8, 40)];
    const charge = grind + viaOut - carriage;
    const price = m + cut + grind + viaBuy;
    const best = Math.min(viaOut, viaBuy);
    const answer = over * best;
    if (Math.abs(viaOut - viaBuy) < 3 || charge < 15) return null;
    const errors = mix(rng, answer, [
      err(over * Math.max(viaOut, viaBuy), viaOut < viaBuy ? 'Bought the finished part.' : 'Sent the parts out for grinding.', 'Work out both ways. The other one adds less.'),
      err(over * (viaOut - carriage), 'Left out the carriage of parts sent for grinding.', 'The firm pays it on each part that goes out.'),
      err(over * (charge + carriage), 'Counted the whole charge for grinding as extra.', 'The firm saves its own grinding cost on these parts.'),
      err(need * best, 'Counted all the parts of the month.', 'Only the parts that its own grinders cannot do cost more.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} needs ${count(need)} of a part each month. The part is cut and then ground. There is time enough for cutting, but only ${count((need - over) * h)} grinding hours, and a part takes ${h}. For the parts that cannot be ground inside, there are two ways. The firm can buy the finished part at ${rupees(price)}. Or it can cut the part and send it to a grinding shop, which charges ${rupees(charge)} each, with carriage of ${rupees(carriage)}. By how much will the cheaper way raise the cost of the month, compared with doing everything inside?`,
      tables: [table(['Variable cost of a part made inside', 'Amount'], [['Material', rupees(m)], ['Cutting', rupees(cut)], ['Grinding', rupees(grind)]])],
      hints: ['How many parts cannot be ground inside?', 'What does each way add for one part?'],
      working: [
        { title: 'Parts that cannot be ground inside', text: `${count(need)} − ${count((need - over) * h)} ÷ ${h} = ${count(over)}` },
        { title: 'Extra for a part bought', text: `${rupees(price)} − ${rupees(m + cut + grind)} = ${rupees(viaBuy)}` },
        { title: 'Extra for a part sent out', text: `${rupees(charge)} + ${rupees(carriage)} − ${rupees(grind)} = ${rupees(viaOut)}` },
        { title: 'Extra cost of the month', text: `${count(over)} × ${rupees(best)} = ${rupees(answer)}` },
      ],
      explanation: viaOut < viaBuy ? `Sending out the grinding alone adds ${rupees(answer)}. Only one operation is short of time, so only that one need go outside.` : `Buying the finished part adds ${rupees(answer)}. The grinding shop is too dear, although only grinding is short of time.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [price, charge, carriage] = amounts(q) as [number, number, number];
    const parts = grab(q, /needs ([\d,]+) of a part/) - grab(q, /only ([\d,]+) grinding hours/) / grab(q, /a part takes (\d+)\./);
    const [first, grind] = [val(q, 'Material') + val(q, 'Cutting'), val(q, 'Grinding')];
    return parts * (Math.min(price, first + charge + carriage) - first - grind);
  },
});

// ---------------------------------------------------------------- c4: price steps

const bulkPrice = computedTextTemplate({
  id: 'C35.buying-more-for-a-lower-price',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [f, need] = [pickFirm(rng), rng.step(4000, 12_000, 500)];
    const over = rng.step(500, Math.max(1000, Math.floor(need / 2500) * 500), 100);
    const [price, cut] = [rng.int(60, 180), rng.int(3, 14)];
    const low = price - cut;
    const resale = rng.int(Math.ceil(low * 0.2), Math.floor(low * 0.6));
    const answer = (need + over) * low - over * resale - need * price;
    if (Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + over * resale, 'Left out what the extra parts would fetch.', 'They can be sold, so their cost is not all lost.', true),
      err(-need * cut, 'Counted the lower price on the parts needed and forgot the extra parts.', 'The lower price is given only if the extra parts are bought too.'),
      err(-(need + over) * cut, 'Took the cut in price on every part bought as a saving.', 'The extra parts are not needed, so buying them saves nothing.'),
      err(over * low, 'Counted only the price of the extra parts.', 'The parts that are needed become cheaper.'),
      err(over * (low - resale), 'Counted only the loss on the extra parts.', 'The parts that are needed become cheaper.'),
    ], CHANGE, COST_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} needs ${count(need)} parts a year and buys them at ${rupees(price)} each. The supplier offers a price of ${rupees(low)} on every part if the firm takes at least ${count(need + over)} a year. Parts that are not needed could be sold at ${rupees(resale)} each. How does the cost of the year change if the firm takes ${count(need + over)} parts?`,
      conventions: ['No other cost changes. Storing the extra parts costs nothing.'],
      hints: ['Work out what is paid in all, and then what comes back.'],
      working: [
        { title: 'Paid to the supplier', text: `${count(need + over)} × ${rupees(low)} = ${rupees((need + over) * low)}` },
        { title: 'Less: Sale of extra parts', text: `${count(over)} × ${rupees(resale)} = ${rupees(over * resale)}` },
        { title: 'Cost now', text: `${count(need)} × ${rupees(price)} = ${rupees(need * price)}` },
        { title: 'Change', text: CHANGE(answer) },
      ],
      explanation: `The cost of the year ${CHANGE(answer).toLowerCase()}. A lower price is worth taking only if it saves more on the parts needed than is lost on the rest.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const [price, low, resale] = amounts(q) as [number, number, number];
    const [need, take] = [grab(q, /needs ([\d,]+) parts/), grab(q, /at least ([\d,]+)/)];
    return CHANGE(take * low - (take - need) * resale - need * price);
  },
});

const slabEqual = figureTemplate({
  id: 'C35.output-where-making-equals-a-stepped-price',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, step] = [pickFirm(rng), rng.step(1000, 4000, 500)];
    const [variable, late, cut] = [rng.int(40, 140), rng.int(15, 40), rng.int(5, 20)];
    const answer = step + rng.int(Math.ceil(step * 0.3), step * 2);
    const fixed = answer * late + cut * step;
    const [p1, p2] = [variable + late + cut, variable + late];
    const errors = mix(rng, answer, [
      err(Math.round(fixed / late), 'Took the lower price for every part.', 'The first parts of each year still cost the higher price.'),
      err(Math.round(fixed / (late + cut)), 'Took the higher price for every part.', 'Parts beyond the first step cost less.'),
      err(answer - step, 'Counted only the parts beyond the first step.', 'The parts of the first step are needed too.'),
      err(Math.round((fixed + cut * step) / late), 'Added the extra price of the first step to the fixed cost.', 'That extra price is saved by making, so it goes towards the fixed cost.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} can buy a part at ${rupees(p1)} each for the first ${count(step)} in a year and at ${rupees(p2)} for each one after that. Making it would need a special machine and an operator at ${rupees(fixed)} a year in all, with a variable cost of ${rupees(variable)} a part. At what number of parts a year do making and buying cost the same?`,
      conventions: ['Figures in the options are rounded to the nearest whole number.'],
      hints: ['What does making save on the first step, and what is still to be saved?'],
      working: [
        { title: 'Saved on the first step', text: `${count(step)} × (${rupees(p1)} − ${rupees(variable)}) = ${rupees(step * (late + cut))}` },
        { title: 'Still to be saved', text: `${rupees(fixed)} − ${rupees(step * (late + cut))} = ${rupees(fixed - step * (late + cut))}` },
        { title: 'Parts beyond the first step', text: `${rupees(fixed - step * (late + cut))} ÷ ${rupees(late)} = ${count(answer - step)}` },
        { title: 'Parts in all', text: `${count(step)} + ${count(answer - step)} = ${count(answer)}` },
      ],
      explanation: `The two ways cost the same at ${count(answer)} parts. Making is cheaper above that number and buying below it.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [p1, p2, fixed, variable] = amounts(q) as [number, number, number, number];
    const step = grab(q, /first ([\d,]+) in a year/);
    return (fixed - (p1 - p2) * step) / (p2 - variable);
  },
});

// ---------------------------------------------------------------- c5: faulty parts

const goodPart = figureTemplate({
  id: 'C35.cost-of-a-good-part',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, k] = [pickFirm(rng), rng.pick([4, 9, 19])];
    const lot = 100 * rng.int(4, 20);
    const bad = lot / (k + 1);
    const [m, s, check] = [rng.int(Math.ceil(76 / k), Math.floor(280 / k)), rng.int(2, Math.max(3, Math.floor(60 / k))), rng.int(3, 12)];
    const [price, scrap] = [k * m, k * s];
    if (scrap > price * 0.5 || s === check) return null;
    const answer = price + m - s + check;
    const errors = mix(rng, answer, [
      err(answer + s, 'Left out the sale of the faulty parts.', 'What they fetch brings down the cost of the good ones.'),
      err(answer + 2 * s, 'Added the sale of the faulty parts to the cost.', 'It is money received.'),
      err(answer - check, 'Left out the cost of checking.', 'The lot cannot be used until it is checked.'),
      err(price, 'Gave the price paid for each part of the lot.', 'The good parts have to bear the cost of the whole lot.'),
      err(answer - m, 'Took the price as if all parts were good.', 'The lot is paid for in full, but fewer parts can be used.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} buys a lot of ${count(lot)} parts at ${rupees(price)} each. Checking the lot costs ${rupees((lot - bad) * check)}. It finds ${count(bad)} faulty parts, which cannot be sent back and are sold as scrap at ${rupees(scrap)} each. What does each good part cost?`,
      hints: ['How many parts can be used, and what did the lot cost after the sale of scrap?'],
      working: [
        { title: 'Cost of the lot', text: `${count(lot)} × ${rupees(price)} + ${rupees((lot - bad) * check)} − ${count(bad)} × ${rupees(scrap)} = ${rupees((lot - bad) * answer)}` },
        { title: 'Good parts', text: `${count(lot)} − ${count(bad)} = ${count(lot - bad)}` },
        { title: 'Cost of a good part', text: `${rupees((lot - bad) * answer)} ÷ ${count(lot - bad)} = ${rupees(answer)}` },
      ],
      explanation: `Each good part costs ${rupees(answer)}, though the supplier’s price is only ${rupees(price)}. This is the figure to compare with the cost of making.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [price, checking, scrap] = amounts(q) as [number, number, number];
    const [lot, bad] = [grab(q, /lot of ([\d,]+)/), grab(q, /finds ([\d,]+) faulty/)];
    return (lot * price + checking - bad * scrap) / (lot - bad);
  },
});

const twoSuppliers = computedTextTemplate({
  id: 'C35.cheaper-supplier-with-more-faults',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const [f, units] = [pickFirm(rng), rng.step(4000, 20_000, 1000)];
    const [pa, pb] = [rng.int(1, 3), rng.int(5, 10)];
    const [price, cut] = [rng.int(70, 200), rng.int(4, 18)];
    const repair = 10 * rng.int(6, 30);
    const [saved, faults] = [units * cut, (units * (pb - pa) * repair) / 100];
    const answer = faults - saved;
    if (Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(-saved, 'Compared the prices only.', 'Faulty parts cost money too, and the second supplier sends more of them.', true),
      err((units * pb * repair) / 100 - saved, 'Left out the faulty parts that come from the present supplier.', 'Only the extra faulty parts are due to the change.'),
      err(faults, 'Counted only the extra faulty parts.', 'The lower price saves money on every part.'),
      err((units * (pb + pa) * repair) / 100 - saved, 'Added the faulty parts of both suppliers.', 'The firm would buy from one of them. Take the difference.'),
    ], CHANGE, COST_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} buys ${count(units)} parts a year at ${rupees(price)} each, and ${pa}% of them turn out to be faulty. A second supplier asks ${rupees(price - cut)}, but ${pb}% of its parts are faulty. Each faulty part is found only after it is fitted, and putting it right costs ${rupees(repair)} in all. How does the cost of the year change if the firm moves to the second supplier?`,
      hints: ['How many more faulty parts would there be in a year?'],
      working: [
        { title: 'Saved on the price', text: `${count(units)} × ${rupees(cut)} = ${rupees(saved)}` },
        { title: 'More faulty parts', text: `${pb - pa}% of ${count(units)} = ${count((units * (pb - pa)) / 100)}` },
        { title: 'Cost of putting them right', text: `${count((units * (pb - pa)) / 100)} × ${rupees(repair)} = ${rupees(faults)}` },
        { title: 'Change', text: CHANGE(answer) },
      ],
      explanation: `The cost of the year ${CHANGE(answer).toLowerCase()}. A price has to be read together with the quality it buys.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const [a, b, repair] = amounts(q) as [number, number, number];
    const [pa, pb] = percents(q) as [number, number];
    const yearly = (price: number, pct: number) => grab(q, /buys ([\d,]+) parts/) * (price + (pct / 100) * repair);
    return CHANGE(Math.round(yearly(b, pb) - yearly(a, pa)));
  },
});

// ---------------------------------------------------------------- c6: subcontracting

const overtimeOrOut = computedTextTemplate({
  id: 'C35.subcontract-or-work-overtime',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, p, units, more] = [pickFirm(rng), pickProduct(rng), rng.step(1000, 5000, 200), rng.pick([50, 100])];
    const [w, o, carriage] = [10 * rng.int(4, 12), rng.int(8, 30), rng.int(4, 15)];
    const guard = 1000 * rng.int(6, 30);
    const overtime = (w * (100 + more)) / 100;
    const charge = overtime + o - carriage + rng.int(-10, 24);
    const answer = units * (charge + carriage - overtime - o) - guard;
    if (Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + units * (overtime - w), 'Took wages at the normal rate.', 'These hours would be paid at the overtime rate.', true),
      err(answer - units * carriage, 'Left out the carriage.', 'Goods have to go to the subcontractor and come back.'),
      err(answer + guard, 'Left out the evening supervision.', 'It is paid only if overtime is worked.'),
      err(answer + units * o, 'Left out variable overhead.', 'It is saved if the work is done outside.'),
      err(answer + 2 * guard, 'Added the evening supervision as a cost of subcontracting.', 'It would no longer be paid, so it is a saving.'),
    ], CHANGE, COST_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} must make ${count(units)} more ${p.many} than its normal hours allow. It plans to work overtime. Wages are ${rupees(w)} each at normal rates, and overtime is paid ${more}% more. Variable overhead is ${rupees(o)} each, and evening supervision would cost ${rupees(guard)} in all. A subcontractor would do the same work for ${rupees(charge)} each, with carriage of ${rupees(carriage)} each to be paid by the firm. How does cost change if the subcontractor is used instead of overtime?`,
      conventions: ['The firm supplies the material either way, so its cost is the same.'],
      hints: ['List only what would be paid in overtime, and only what would be paid for the work outside.'],
      working: [
        { title: 'Overtime', text: `${count(units)} × (${rupees(overtime)} + ${rupees(o)}) + ${rupees(guard)} = ${rupees(units * (overtime + o) + guard)}` },
        { title: 'Subcontractor', text: `${count(units)} × (${rupees(charge)} + ${rupees(carriage)}) = ${rupees(units * (charge + carriage))}` },
        { title: 'Change', text: CHANGE(answer) },
      ],
      explanation: `Cost ${CHANGE(answer).toLowerCase()}. The subcontractor is compared with what overtime really costs, not with the usual cost of the goods.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const [w, o, guard, charge, carriage] = amounts(q) as [number, number, number, number, number];
    const units = grab(q, /make ([\d,]+) more/);
    return CHANGE(Math.round(units * charge + units * carriage - units * w * (1 + (percents(q)[0] ?? NaN) / 100) - units * o - guard));
  },
});

const ownMaterial = figureTemplate({
  id: 'C35.unit-cost-with-material-sent-out',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, sent, pct] = [pickFirm(rng), rng.pick([2, 2.5, 4, 5, 10]), rng.pick([10, 20])];
    const lost = Math.round(sent * pct) / 100;
    const kept = Math.round((sent - lost) * 100) / 100;
    const [rate, scrap] = [20 * rng.int(3, 9), 20 * rng.int(1, 2)];
    const [charge, carriage] = [rng.int(60, 240), rng.int(5, 20)];
    const back = Math.round(lost * scrap);
    const answer = sent * rate - back + charge + carriage;
    const errors = mix(rng, answer, [
      err(answer + back, 'Left out the sale of the waste.', 'It brings back a part of the cost of material.'),
      err(answer + 2 * back, 'Added the sale of the waste to the cost.', 'It is money received.'),
      err(Math.round(kept * rate) + charge + carriage, 'Counted only the material left in the finished unit.', 'The material that is lost has been paid for too.'),
      err(answer - carriage, 'Left out the carriage.', 'The firm pays to send material out and to bring the goods back.'),
      err(kept * rate * (1 + pct / 100) - back + charge + carriage, 'Took the loss as a percentage of the material in the finished unit.', 'It is a percentage of the material sent out.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} sends material to a subcontractor, who charges ${rupees(charge)} for work on each unit. A finished unit holds ${kept} kg of the material, and ${pct}% of the material sent out is lost in the work. Material costs ${rupees(rate)} a kg. The waste comes back to the firm, which sells it at ${rupees(scrap)} a kg. Carriage both ways is ${rupees(carriage)} a unit. What does a finished unit cost the firm?`,
      hints: ['How much material must be sent out for one finished unit?'],
      working: [
        { title: 'Material sent out', text: `${kept} ÷ ${100 - pct}% = ${sent} kg; ${sent} × ${rupees(rate)} = ${rupees(sent * rate)}` },
        { title: 'Less: Waste sold', text: `${lost} kg × ${rupees(scrap)} = ${rupees(back)}` },
        { title: 'Cost of a unit', text: `${rupees(sent * rate)} − ${rupees(back)} + ${rupees(charge)} + ${rupees(carriage)} = ${rupees(answer)}` },
      ],
      explanation: `A unit costs ${rupees(answer)}. The charge for the work is only part of what subcontracting costs.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [charge, rate, scrap, carriage] = amounts(q) as [number, number, number, number];
    const kept = grab(q, /holds ([\d.]+) kg/);
    const sent = kept / (1 - (percents(q)[0] ?? NaN) / 100);
    return Math.round((sent * rate - (sent - kept) * scrap + charge + carriage) * 1000) / 1000;
  },
});

const topCharge = figureTemplate({
  id: 'C35.highest-charge-for-a-subcontractor',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p, units] = [pickFirm(rng), pickProduct(rng), rng.step(1000, 4000, 200)];
    const [m, w, g, carriage, tool, want] = [rng.int(60, 180), rng.int(25, 60), rng.int(10, 35), rng.int(4, 14), rng.int(3, 15), rng.int(12, 45)];
    const answer = w + rng.int(30, 80);
    const price = answer + m + carriage + tool + want;
    if (answer - g < 10) return null;
    const errors = mix(rng, answer, [
      err(answer + carriage, 'Left out the carriage.', 'The firm pays it on every unit sent out.'),
      err(answer + tool, 'Left out the tools.', 'They are bought only for this work.'),
      err(answer + want, 'Left out the profit wanted.', 'The charge must leave that profit for the firm.'),
      err(answer - w, 'Took off the firm’s own wages as well.', 'Its own workers would not make these goods.'),
      err(answer - g, 'Took off a share of fixed overhead as well.', 'That cost is there already and is met by the usual output.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} has no spare capacity. A buyer wants ${count(units)} ${p.many} at ${rupees(price)} each, and the firm can have them made by a subcontractor. The firm would supply material at ${rupees(m)} each, pay carriage of ${rupees(carriage)} each and buy tools for ${rupees(units * tool)}, which will have no use later. In its own works each would also take ${rupees(w)} of wages and ${rupees(g)} of fixed overhead. What is the highest charge for each that still leaves the firm ${rupees(units * want)} better off?`,
      hints: ['Start from the price and take off everything else that this order costs.'],
      working: [
        { title: 'Tools and profit wanted, each', text: `(${rupees(units * tool)} + ${rupees(units * want)}) ÷ ${count(units)} = ${rupees(tool + want)}` },
        { title: 'Highest charge', text: `${rupees(price)} − ${rupees(m)} − ${rupees(carriage)} − ${rupees(tool + want)} = ${rupees(answer)}` },
      ],
      explanation: `The firm can pay up to ${rupees(answer)}. Its own wages and overhead do not enter, as the goods are made elsewhere.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [price, m, carriage, tools, , , want] = amounts(q) as [number, number, number, number, number, number, number];
    const units = grab(q, /wants ([\d,]+)/);
    return (units * (price - m - carriage) - tools - want) / units;
  },
});

const hireAndSend = figureTemplate({
  id: 'C35.machines-and-a-subcontractor',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, each] = [pickFirm(rng), pickProduct(rng), rng.pick([1000, 1500, 2000, 2500])];
    const [full, variable, save] = [rng.int(2, 3), rng.int(60, 180), rng.int(20, 60)];
    // One more machine pays from `even` units: below that the rest goes out.
    const even = Math.round((each * rng.int(35, 65)) / 100 / 50) * 50;
    const rent = even * save;
    const rest = 50 * rng.int(Math.ceil(each / 250), Math.floor(each / 62));
    if (rest >= each || Math.abs(rest - even) < 100) return null;
    const demand = full * each + rest;
    const charge = variable + save;
    const base = full * (rent + each * variable);
    const [out, inside] = [rest * charge, rent + rest * variable];
    const answer = base + Math.min(out, inside);
    const errors = mix(rng, answer, [
      err(base + Math.max(out, inside), out < inside ? 'Hired one more machine for the last units.' : 'Sent the last units to the subcontractor.', 'Compare the two ways for the last units before choosing.'),
      err(demand * charge, 'Sent all the work to the subcontractor.', 'A machine that is kept busy costs less.'),
      err((demand / each) * rent + demand * variable, 'Hired a part of a machine.', 'A machine is hired as a whole, for the full rent.'),
      err(base, 'Left out the last units.', 'They must be made or bought too.'),
      err(demand * variable + full * rent, 'Made more on the machines than they can turn out.', 'The last units need one more machine or a subcontractor.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} must supply ${count(demand)} more ${p.many} next year. A machine can be hired for ${rupees(rent)} a year. It makes up to ${count(each)} a year at a variable cost of ${rupees(variable)} each, and any number of machines can be hired. A subcontractor would supply any number at ${rupees(charge)} each. What is the **lowest** cost at which the whole quantity can be supplied?`,
      hints: ['How many machines can be kept fully busy?', 'What is the cheaper way for the units that are left?'],
      working: [
        { title: 'Full machines', text: `${full}, for ${count(full * each)} units: ${full} × (${rupees(rent)} + ${count(each)} × ${rupees(variable)}) = ${rupees(base)}` },
        { title: `Last ${count(rest)} units outside`, text: `${count(rest)} × ${rupees(charge)} = ${rupees(out)}` },
        { title: `Last ${count(rest)} units on one more machine`, text: `${rupees(rent)} + ${count(rest)} × ${rupees(variable)} = ${rupees(inside)}` },
        { title: 'Lowest cost', text: `${rupees(base)} + ${rupees(Math.min(out, inside))} = ${rupees(answer)}` },
      ],
      explanation: out < inside ? `The lowest cost is ${rupees(answer)}, with ${full} machines and ${count(rest)} units from the subcontractor. One more machine would stand idle too long to earn its rent.` : `The lowest cost is ${rupees(answer)}, with ${full + 1} machines. The last one is not full, but it still costs less than the subcontractor.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [rent, variable, charge] = amounts(q) as [number, number, number];
    const [demand, each] = [grab(q, /supply ([\d,]+) more/), grab(q, /up to ([\d,]+) a year/)];
    const costs = Array.from({ length: Math.ceil(demand / each) + 1 }, (_, n) => {
      const own = Math.min(demand, n * each);
      return n * rent + own * variable + (demand - own) * charge;
    });
    return Math.min(...costs);
  },
});

// ---------------------------------------------------------------- c7: ancillary units

const ancillary = figureTemplate({
  id: 'C35.part-from-an-ancillary-unit',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, years, units] = [pickFirm(rng), rng.int(2, 4), rng.pick([6000, 9000, 12_000, 15_000, 18_000, 24_000])];
    const [price, die, visit, share] = [rng.int(60, 220), rng.int(3, 14), 2 * rng.int(2, 6), rng.int(5, 20)];
    const answer = price + die + visit;
    const errors = mix(rng, answer, [
      err(answer + die * (years - 1), 'Charged the whole cost of the dies to one year.', 'They serve for all the parts that can be made with them.'),
      err(answer + share, 'Added a share of the firm’s own works overhead.', 'That cost does not change with the arrangement.'),
      err(answer - visit, 'Left out the pay of the inspector.', 'The firm would not need the inspector without this unit.'),
      err(answer - die, 'Left out the dies.', 'The firm pays for them, so they are a part of its cost.'),
      err(price, 'Took the price alone.', 'The help given to the unit costs the firm money as well.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} helps a small unit nearby to make a part for it. The unit sells the part to the firm at ${rupees(price)}. The firm lends the unit dies that cost ${rupees(die * units * years)} and can make ${count(units * years)} parts, and appoints an inspector for the unit at ${rupees((units * visit) / 12)} a **month**. It takes ${count(units)} parts a year. The firm’s own works overhead is ${rupees(share)} for each part it uses. What does a part from this unit cost the firm?`,
      conventions: ['The dies will have no value at the end. Interest on the money put into them is left out.', 'Total works overhead of the firm does not change.'],
      hints: ['What does the firm pay besides the price?', 'Over how many parts does each sum run?'],
      working: [
        { title: 'Dies', text: `${rupees(die * units * years)} ÷ ${count(units * years)} = ${rupees(die)}` },
        { title: 'Inspector', text: `12 × ${rupees((units * visit) / 12)} ÷ ${count(units)} = ${rupees(visit)}` },
        { title: 'Cost of a part', text: `${rupees(price)} + ${rupees(die)} + ${rupees(visit)} = ${rupees(answer)}` },
      ],
      explanation: `A part costs ${rupees(answer)}. Help given to an ancillary unit has to be added to its price before it is compared with making.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [price, dies, pay] = amounts(q) as [number, number, number];
    return price + dies / grab(q, /can make ([\d,]+) parts/) + (pay * 12) / grab(q, /takes ([\d,]+) parts a year/);
  },
});

export const figureTemplates: Template[] = [
  landed, keptOn, fullMachine, freed, howMany, rivalPrice, oneOperation, bulkPrice, slabEqual, goodPart, twoSuppliers, overtimeOrOut, ownMaterial, topCharge, hireAndSend, ancillary,
].map((t) => twoMarks(t));
