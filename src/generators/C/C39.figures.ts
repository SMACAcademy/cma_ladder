/**
 * C39 figure templates: the least a supplying division can accept, the most a buying division can pay,
 * the range between them, scarce hours, the best plan for the company, and transfers across a border with
 * tax and duty at rates given in the question. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { CommonError } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, rupees, sum, val } from './costing.shared';
import { pickPair, setting, signedErrors, twoMarks, whole } from './C38.shared';

const either = (yes: string, no: string) => (n: number) => `${n > 0 ? yes : no} by ${rupees(Math.abs(n))}`;
const best = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));

// ---------------------------------------------------------------- c1 and c2: the least price

const leastPrice = figureTemplate({
  id: 'C39.least-price-for-the-supplier',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const full = rng.bool();
    const [variable, fixed, margin, selling] = [rng.int(120, 420), rng.int(20, 60), rng.int(15, 60), rng.int(8, 30)];
    const market = variable + fixed + margin + selling;
    const answer = full ? market - selling : variable;
    return {
      text: `${setting(f, p)} The ${p.maker} also sells ${p.parts} outside. ${full ? `The ${p.maker} works at full capacity and can sell all it makes.` : `The ${p.maker} has idle capacity, enough for all that the ${p.user} needs, and outside buyers want no more.`} Transfers need no selling cost. What is the least transfer price that leaves the ${p.maker} no worse off?`,
      tables: [table([p.maker, 'Per unit'], [
        ['Outside selling price', rupees(market)],
        ['Variable cost of making', rupees(variable)],
        ['Variable selling cost on outside sales', rupees(selling)],
        ['Share of fixed cost', rupees(fixed)],
      ])],
      hints: ['Does a transfer push out an outside sale?'],
      working: full
        ? [
            { title: 'Contribution lost on an outside sale', text: `${rupees(market)} − ${rupees(variable)} − ${rupees(selling)} = ${rupees(market - selling - variable)}` },
            { title: 'Least price', text: `${rupees(variable)} + ${rupees(market - selling - variable)} = ${rupees(answer)}` },
          ]
        : [{ title: 'Least price', text: `Variable cost ${rupees(variable)} + contribution lost, nil = ${rupees(answer)}` }],
      explanation: full ? `Each transfer gives up an outside sale that leaves ${rupees(answer)} after selling cost.` : 'A transfer uses capacity that would stand idle. It costs the division only the variable cost of making.',
      answer,
      errors: [
        full
          ? err(variable, 'Took variable cost alone.', 'At full capacity each transfer also costs the contribution on an outside sale.', true)
          : err(market - selling, 'Added the contribution of an outside sale.', 'No outside sale is lost while capacity is idle.', true),
        err(market, 'Took the full market price.', full ? `The selling cost of ${rupees(selling)} is not paid on a transfer.` : 'No outside sale is lost while capacity is idle.'),
        err(variable + fixed, 'Took full cost.', 'The fixed cost is the same with or without the transfer.'),
        full ? err(market - variable - selling, 'Gave the contribution alone.', 'The price must return the variable cost as well.') : err(variable + selling, 'Added the selling cost of outside sales.', 'Transfers need no selling cost.'),
      ],
    };
  },
  check: (q) => (q.prompt.text.includes('full capacity') ? val(q, 'Outside selling price') - val(q, 'Variable selling cost on outside sales') : val(q, 'Variable cost of making')),
});

const partSpare = figureTemplate({
  id: 'C39.least-price-with-some-idle-capacity',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const wanted = rng.step(1000, 5000, 500);
    const spare = wanted * rng.pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8]);
    const lost = wanted - spare;
    const [variable, each] = [rng.int(120, 420), 20 * rng.int(2, 7)];
    const outside = rng.step(4000, 12_000, 1000);
    const add = (lost * each) / wanted;
    const answer = variable + add;
    if (!whole(spare, add) || spare % 50 !== 0) return null;
    return {
      text: `The ${p.maker} of ${f} can make ${count(outside + spare)} ${p.parts} a year and sells ${count(outside)} outside at ${rupees(variable + each)}. Variable cost is ${rupees(variable)} each. The ${p.user} now asks for ${count(wanted)} a year, all or none, at one price. What is the least price per unit that leaves the ${p.maker} no worse off?`,
      conventions: ['Capacity cannot be raised. The transfer would come before outside sales.'],
      hints: ['How many outside sales would be lost?', 'Spread the contribution lost over all the units transferred.'],
      working: [
        { title: 'Outside sales lost', text: `${count(wanted)} − (${count(outside + spare)} − ${count(outside)}) = ${count(lost)}` },
        { title: 'Contribution lost', text: `${count(lost)} × ${rupees(each)} = ${rupees(lost * each)}, or ${rupees(add)} on each unit transferred` },
        { title: 'Least price', text: `${rupees(variable)} + ${rupees(add)} = ${rupees(answer)}` },
      ],
      explanation: `${count(spare)} units use idle capacity and cost only ${rupees(variable)}. The other ${count(lost)} push out sales at ${rupees(variable + each)}. The average is ${rupees(answer)}.`,
      answer,
      errors: [
        err(variable + each, 'Charged every unit with a lost sale.', `${count(spare)} of the units use idle capacity.`, true),
        err(variable, 'Took variable cost alone.', `${count(lost)} outside sales have to be given up.`),
        err(variable + (spare * each) / wanted, 'Counted the units that use idle capacity as the lost sales.', 'The lost sales are those beyond the idle capacity.'),
        err(variable + (lost * each) / outside, 'Spread the loss over the outside sales.', 'It must be recovered from the units transferred.'),
        err(variable + each / 2, 'Took the point halfway between variable cost and the outside price.', 'The two groups of units are not equal in number.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN] = amounts(q);
    const wanted = grab(q, /asks for ([\d,]+)/);
    const spare = grab(q, /can make ([\d,]+)/) - grab(q, /sells ([\d,]+)/);
    return (spare * variable + (wanted - spare) * price) / wanted;
  },
});

const behindCostPlus = figureTemplate({
  id: 'C39.least-price-behind-a-cost-plus-price',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const full = rng.bool();
    const [cost, mark, share] = [20 * rng.int(8, 24), rng.pick([10, 15, 20, 25, 30]), rng.pick([60, 65, 70, 75, 80])];
    const price = (cost * (100 + mark)) / 100;
    const variable = (cost * share) / 100;
    const packing = rng.int(6, 24);
    const market = price + rng.int(0, 40);
    if (!whole(price, variable) || market - packing <= cost) return null;
    const answer = full ? market - packing : variable;
    return {
      text: `The ${p.maker} of ${f} transfers ${p.parts} to the ${p.user} at full cost plus ${mark}% of cost, which comes to ${rupees(price)} each. Of the full cost, ${share}% is variable and the rest is fixed. Outside, a ${p.part} sells at ${rupees(market)}. Each outside sale also needs packing of ${rupees(packing)}, which is not in the cost above and is not needed on a transfer. ${full ? `The ${p.maker} is full and can sell all it makes outside.` : `The ${p.maker} has idle capacity, enough for the ${p.user}, and outside buyers want no more.`} What is the least transfer price that leaves the ${p.maker} no worse off?`,
      hints: ['Go back from the price to full cost, and from full cost to variable cost.', 'Is an outside sale given up?'],
      working: [
        { title: 'Full cost', text: `${rupees(price)} ÷ ${1 + mark / 100} = ${rupees(cost)}` },
        { title: 'Variable cost', text: `${share}% of ${rupees(cost)} = ${rupees(variable)}` },
        full
          ? { title: 'Least price', text: `${rupees(variable)} + contribution lost (${rupees(market)} − ${rupees(packing)} − ${rupees(variable)}) = ${rupees(answer)}` }
          : { title: 'Least price', text: `Variable cost ${rupees(variable)} + contribution lost, nil = ${rupees(answer)}` },
      ],
      explanation: full ? `Each transfer gives up an outside sale that leaves ${rupees(answer)} after packing. The way the present price was built does not matter.` : 'With idle capacity a transfer costs the division only the variable cost. The fixed part and the mark-up are no part of the least price.',
      answer,
      errors: full
        ? [
            err(variable, 'Took variable cost alone.', `The ${p.maker} is full, so each transfer also gives up the contribution of an outside sale.`, true),
            err(market, 'Took the full outside price.', `Packing of ${rupees(packing)} is saved on a transfer.`),
            err(cost, 'Took full cost.', 'What counts is the outside sale given up.'),
            err(variable + market - packing - cost, 'Added the profit on an outside sale, not the contribution.', 'The fixed cost goes on, so the whole contribution is lost.'),
          ]
        : [
            err(cost, 'Took off the mark-up and stopped at full cost.', 'The fixed part of the cost is there with or without the transfer.', true),
            err((price * share) / 100, `Took ${share}% of the transfer price.`, `The ${share}% is a part of cost, so take off the mark-up first.`),
            err(market - packing, 'Counted a lost outside sale.', 'No outside sale is lost while capacity is idle.'),
            err(cost - variable, 'Gave the fixed part of the cost.', 'It is the variable part that a transfer adds.'),
          ],
    };
  },
  check: (q) => {
    const [price = NaN, market = NaN, packing = NaN] = amounts(q);
    const [mark = NaN, share = NaN] = percents(q);
    return q.prompt.text.includes('is full') ? market - packing : ((price / (100 + mark)) * 100 * share) / 100;
  },
});

// ---------------------------------------------------------------- c3: the most price

const mostPrice = figureTemplate({
  id: 'C39.most-the-buyer-can-pay',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [outside, freight, own] = [rng.int(180, 520), rng.int(8, 28), rng.int(80, 260)];
    const landed = outside + freight;
    const room = landed + rng.pick([-1, 1]) * rng.int(12, 60);
    const fixed = rng.int(10, 40);
    const price = room + own;
    const answer = Math.min(landed, room);
    const byProduct = room < landed;
    return {
      text: `${setting(f, p)} An outside maker offers the ${p.part} at ${rupees(outside)}, and the ${p.user} would have to pay ${rupees(freight)} more on each for freight. A ${p.product} sells at ${rupees(price)}. The ${p.user} spends ${rupees(own)} of its own variable cost on it, and charges ${rupees(fixed)} for its present fixed cost. What is the most it can pay the ${p.maker} for a ${p.part} without being worse off?`,
      hints: ['Two limits apply: the cost of buying outside, and what the final product can bear.'],
      working: [
        { title: 'Cost of buying outside', text: `${rupees(outside)} + ${rupees(freight)} = ${rupees(landed)}` },
        { title: 'What the product can bear', text: `${rupees(price)} − ${rupees(own)} = ${rupees(room)}` },
        { title: 'Most it can pay', text: `The lower of the two: ${rupees(answer)}` },
      ],
      explanation: byProduct ? `Above ${rupees(answer)} the ${p.product} would not cover its own variable cost, so the division would sooner stop making it.` : `Above ${rupees(answer)} the division would buy outside.`,
      answer,
      errors: [
        err(byProduct ? landed : room, byProduct ? 'Looked at the outside offer only.' : 'Looked only at what the final product can bear.', byProduct ? `The ${p.product} leaves only ${rupees(room)} for the part.` : `The part can be had outside for ${rupees(landed)}.`, true),
        err(outside, 'Left out the freight on an outside purchase.', byProduct ? 'It is part of the cost of buying outside, and the final product sets a lower limit still.' : 'It is saved when the part comes from inside.'),
        err(room - fixed, 'Deducted the present fixed cost as well.', 'It goes on whether or not this product is made.'),
        err(outside - freight, 'Took the freight off the outside price.', 'It is an extra cost of buying outside.'),
        err(price - landed, 'Deducted the outside price from the selling price.', 'Deduct the division’s own cost to see what is left for the part.'),
      ],
    };
  },
  check: (q) => {
    const [outside = NaN, freight = NaN, price = NaN, own = NaN] = amounts(q);
    return Math.min(outside + freight, price - own);
  },
});

// ---------------------------------------------------------------- c4: the range, and the gain

const NONE = 'No price suits both divisions';
const range = (lo: number, hi: number) => `From ${rupees(lo)} to ${rupees(hi)}`;
const roomToAgree = computedTextTemplate({
  id: 'C39.room-to-agree',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const full = rng.next() < 0.65;
    const [variable, each, selling, inspect, fixed] = [rng.int(120, 360), rng.int(40, 120), rng.int(8, 26), rng.int(5, 20), rng.int(12, 35)];
    const market = variable + each + selling;
    const least = full ? market - selling : variable;
    const offer = full ? (rng.next() < 0.55 ? market + rng.int(-6, 25) : least - inspect - rng.int(8, 30)) : variable + rng.int(20, each + 20);
    const most = offer + inspect;
    if (Math.abs(most - least) < 6 || offer === market || offer <= variable + fixed || Math.abs(most - market) < 2) return null;
    const exists = most > least;
    const noSale = `The ${p.maker} has idle capacity, so no sale is lost.`;
    const errors: CommonError<string>[] = [];
    // Each slip moves one limit. Where that leaves the least price above the most, the slip gives no range at all.
    if (full) errors.push(err(range(variable, most), 'Took variable cost as the least price.', `The ${p.maker} is full, so each transfer gives up an outside sale.`, true));
    else if (market - selling < most) errors.push(err(range(market - selling, most), 'Counted a lost outside sale in the least price.', noSale, true));
    else errors.push(err(NONE, 'Counted a lost outside sale, which puts the least price above the most.', noSale, true), err(range(variable, market), `Took the outside price of the ${p.maker} as the most price.`, `The ${p.user} can have the part from the other firm for ${rupees(most)}, tested.`));
    if (!exists) errors.push(err(range(most, least), 'Took the gap between the two limits as a range.', `The least the ${p.maker} can accept is above the most the ${p.user} would pay.`));
    else if (full || market - selling < most) errors.push(err(NONE, 'Set the least price above the most price.', `The ${p.maker} can accept ${rupees(least)}, and the ${p.user} can pay up to ${rupees(most)}.`));
    if (offer > least) errors.push(err(range(least, offer), 'Left out the cost of testing parts bought outside.', 'It is saved when the part is made inside, so the buyer can pay that much more.'));
    else errors.push(err(range(variable, offer), 'Took variable cost as the least price, and left out the cost of testing.', `The ${p.maker} gives up an outside sale on each unit, and the ${p.user} saves the testing.`));
    if (full && market < most) errors.push(err(range(market, most), 'Left out the selling cost that a transfer saves.', 'The supplier is as well off at the outside price less this cost.'));
    else errors.push(err(range(variable + fixed, most), 'Took full cost as the least price.', full ? 'What counts is the outside sale given up, and not a share of fixed cost.' : 'The fixed cost does not change with the transfer.'));
    const correct = exists ? range(least, most) : NONE;
    if (new Set([correct, ...errors.map((e) => e.value)]).size < 5) return null;
    return {
      text: `The ${p.maker} of ${f} makes a ${p.part} at a variable cost of ${rupees(variable)}, or ${rupees(variable + fixed)} with fixed cost. Outside it sells at ${rupees(market)}, after spending ${rupees(selling)} on selling it. ${full ? 'It can sell all it makes.' : 'It has idle capacity that outside buyers do not need.'} The ${p.user} can buy the same ${p.part} from another firm at ${rupees(offer)}, but then has to spend ${rupees(inspect)} on testing it. Transfers need no selling cost and no testing. Between which prices can the two managers agree?`,
      hints: ['The least: variable cost plus what the supplier gives up.', 'The most: all that the buyer would pay by going outside.'],
      working: [
        { title: 'Least price', text: full ? `${rupees(market)} − ${rupees(selling)} = ${rupees(least)}` : `Variable cost only: ${rupees(least)}` },
        { title: 'Most price', text: `${rupees(offer)} + ${rupees(inspect)} = ${rupees(most)}` },
      ],
      explanation: exists ? `Any price from ${rupees(least)} to ${rupees(most)} leaves both divisions no worse off.` : `The ${p.maker} needs at least ${rupees(least)}, but the ${p.user} would pay no more than ${rupees(most)}. It is better for the company too that one sells outside and the other buys outside.`,
      correct,
      errors,
    };
  },
  check: (q) => {
    const [variable = NaN, , market = NaN, selling = NaN, offer = NaN, inspect = NaN] = amounts(q);
    const least = q.prompt.text.includes('can sell all it makes') ? market - selling : variable;
    return offer + inspect > least ? range(least, offer + inspect) : NONE;
  },
});

const gainFromTransfer = figureTemplate({
  id: 'C39.company-gain-when-the-supplier-is-full',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 6000, 500);
    const variable = rng.int(120, 360);
    const [selling, freight] = [rng.int(8, 30), rng.int(6, 28)];
    const market = variable + rng.int(50, 130);
    if (selling === freight) return null;
    const answer = units * (selling + freight);
    return {
      text: `At ${f}, a ${p.part} costs ${rupees(variable)} to make and has one market price, ${rupees(market)}. The ${p.maker} can sell all it makes at that price, but spends ${rupees(selling)} on selling each. The ${p.user} buys ${count(units)} a year outside at the same price and spends ${rupees(freight)} on freight for each. How much would the company gain in a year if the ${p.maker} supplied these units itself, with no selling cost and no freight?`,
      hints: ['The market price would be lost on one side and saved on the other.'],
      working: [
        { title: 'Given up on an outside sale', text: `${rupees(market)} − ${rupees(selling)} = ${rupees(market - selling)}` },
        { title: 'Saved on an outside purchase', text: `${rupees(market)} + ${rupees(freight)} = ${rupees(market + freight)}` },
        { title: 'Gain', text: `${count(units)} × (${rupees(market + freight)} − ${rupees(market - selling)}) = ${rupees(answer)}` },
      ],
      explanation: `The market price cancels out. What the company saves is the cost of selling on one side and of freight on the other: ${rupees(selling + freight)} a unit.`,
      answer,
      errors: [
        err(units * (market + freight - variable), 'Compared the cost of buying with variable cost.', `The ${p.maker} is full, so the outside sales are lost.`, true),
        err(units * freight, 'Counted the freight only.', 'The selling cost is saved as well.'),
        err(units * selling, 'Counted the selling cost only.', 'The freight is saved as well.'),
        err(units * Math.abs(selling - freight), 'Set one saving against the other.', 'Both costs stop, so add them.'),
        err(units * (market - variable), 'Took the contribution on outside sales as the gain.', 'That contribution is earned already.'),
      ],
    };
  },
  check: (q) => {
    const [, , selling = NaN, freight = NaN] = amounts(q);
    return grab(q, /buys ([\d,]+) a year/) * (selling + freight);
  },
});

// ---------------------------------------------------------------- c5: scarce hours in the supplying division

const scarceHour = figureTemplate({
  id: 'C39.price-when-hours-are-short',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [mine, other] = [rng.int(2, 6), rng.int(2, 6)];
    const per = rng.int(12, 36);
    const variable = rng.int(110, 320);
    const cost = rng.int(90, 260);
    const each = other * per;
    if (mine === other) return null;
    const answer = variable + mine * per;
    return {
      text: `The ${p.maker} of ${f} is asked to make a special ${p.part} for the ${p.user}. Nobody outside buys it. It would cost ${rupees(variable)} in material, wages and other variable cost, and take ${mine} machine hours. All the machine hours of the ${p.maker} are now used for a valve that sells at ${rupees(cost + each)}, has a variable cost of ${rupees(cost)} and takes ${other} machine hours. What is the least transfer price that leaves the ${p.maker} no worse off?`,
      hints: ['What does a machine hour earn now?'],
      working: [
        { title: 'Contribution per machine hour now', text: `(${rupees(cost + each)} − ${rupees(cost)}) ÷ ${other} = ${rupees(per)}` },
        { title: 'Given up for one unit', text: `${mine} hours × ${rupees(per)} = ${rupees(mine * per)}` },
        { title: 'Least price', text: `${rupees(variable)} + ${rupees(mine * per)} = ${rupees(answer)}` },
      ],
      explanation: `The part has no outside market, yet it has an opportunity cost: the ${mine} hours could earn ${rupees(mine * per)} on valves.`,
      answer,
      errors: [
        err(variable + each, 'Added the contribution of one valve.', `The part takes ${mine} hours and a valve ${other}, so work with hours.`, true),
        err(variable, 'Took variable cost alone.', 'The hours are earning something now.'),
        err(variable + per, 'Added what one hour earns.', `The part takes ${mine} hours.`),
        err(variable + (mine * (cost + each)) / other, 'Valued the hours at the selling price of valves.', 'The variable cost of the valves is saved, so use contribution.'),
      ],
    };
  },
  check: (q) => {
    const [variable = NaN, price = NaN, cost = NaN] = amounts(q);
    return variable + (grab(q, /take (\d+) machine/) * (price - cost)) / grab(q, /takes (\d+) machine/);
  },
});

const hoursDiverted = figureTemplate({
  id: 'C39.price-from-the-product-pushed-out',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
    const per = rng.shuffle(Array.from({ length: 20 }, (_, i) => 10 + i)).slice(0, 3);
    if (Math.abs((per[0] as number) - (per[1] as number)) < 3 || Math.abs((per[1] as number) - (per[2] as number)) < 3 || Math.abs((per[0] as number) - (per[2] as number)) < 3) return null;
    const each = hours.map((h, i) => h * (per[i] as number));
    const cost = hours.map(() => rng.int(80, 260));
    const demand = hours.map(() => rng.step(400, 1200, 100));
    const order = [0, 1, 2].sort((a, b) => (per[b] as number) - (per[a] as number));
    const [first, second, third] = order as [number, number, number];
    const at = (xs: readonly number[], i: number) => xs[i] as number;
    const out = rng.bool() ? second : third;
    const h = rng.int(2, 5);
    const wanted = rng.step(100, 300, 50);
    const partly = rng.step(Math.ceil((wanted * h) / at(hours, out) / 50) * 50, at(demand, out), 50);
    if (partly * at(hours, out) < wanted * h || partly >= at(demand, out) || (wanted * h) % at(hours, out) !== 0) return null;
    const total = at(demand, first) * at(hours, first) + (out === third ? at(demand, second) * at(hours, second) : 0) + partly * at(hours, out);
    const variable = rng.int(90, 280);
    const rate = at(per, out);
    const answer = variable + h * rate;
    if (h === at(hours, out)) return null;
    const name = 'ABC';
    const others = [0, 1, 2].filter((i) => i !== out);
    return {
      text: `The ${p.maker} of ${f} has ${count(total)} labour hours a month and sells three products outside. It is now asked for ${count(wanted)} special ${p.parts} a month for the ${p.user}. Each takes ${h} labour hours and has a variable cost of ${rupees(variable)}. Nobody outside buys them. What is the least transfer price per unit that leaves the ${p.maker} no worse off?`,
      tables: [table(['Per unit', 'A', 'B', 'C'], [
        ['Selling price', ...each.map((c, i) => rupees(c + at(cost, i)))],
        ['Variable cost', ...cost.map(rupees)],
        ['Labour hours', ...hours.map(String)],
        ['Most that can be sold in a month (units)', ...demand.map(count)],
      ])],
      conventions: ['Without the transfer, the division makes the mix that earns the most from its hours. Hours cannot be raised.'],
      hints: ['Rank the products by contribution per hour, and see which is the last one made.', 'The special parts take their hours from that product.'],
      working: [
        { title: 'Contribution per hour', text: per.map((x, i) => `${name[i]} ${rupees(x)}`).join(', ') },
        { title: 'Last product made', text: `The hours reach as far as ${count(partly)} units of ${name[out]}, so ${name[out]} gives way first` },
        { title: 'Hours needed', text: `${count(wanted)} × ${h} = ${count(wanted * h)}, all taken from the ${count(partly * at(hours, out))} hours on ${name[out]}` },
        { title: 'Least price', text: `${rupees(variable)} + ${h} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `Each special part takes ${h} hours from ${name[out]}, where an hour earns ${rupees(rate)}. So it must return ${rupees(h * rate)} on top of its variable cost.`,
      answer,
      errors: [
        err(variable + h * at(per, others.reduce((a, b) => (Math.abs(at(per, a) - rate) < Math.abs(at(per, b) - rate) ? a : b))), `Took the hours from the wrong product.`, `The hours come from ${name[out]}, the last product in the ranking that is being made.`, true),
        err(variable + h * at(per, others.reduce((a, b) => (Math.abs(at(per, a) - rate) < Math.abs(at(per, b) - rate) ? b : a))), 'Took the hours from another product.', `The mix gives way at ${name[out]}, the last product made.`),
        err(variable + at(each, out), `Added the contribution of one unit of ${name[out]}.`, `A special part takes ${h} hours and a unit of ${name[out]} takes ${at(hours, out)}.`),
        err(variable, 'Took variable cost alone.', 'The hours are all in use, so something has to be given up.'),
        err(variable + (h * sum(per)) / 3, 'Took the average earning of an hour.', 'The hours come from one product, not from all three alike.'),
      ],
    };
  },
  check: (q) => {
    let left = grab(q, /has ([\d,]+) labour/);
    const v = (l: string, c: number) => val(q, l, c);
    const rate = (c: number) => (v('Selling price', c) - v('Variable cost', c)) / v('Labour hours', c);
    let last = NaN;
    for (const c of [1, 2, 3].sort((a, b) => rate(b) - rate(a))) {
      const used = Math.min(left, v('Most that can be sold in a month (units)', c) * v('Labour hours', c));
      if (used > 0) last = rate(c);
      left -= used;
    }
    return (amounts(q)[0] ?? NaN) + last * grab(q, /takes (\d+) labour/);
  },
});

// ---------------------------------------------------------------- c6: the best plan for the company

const bestPlan = figureTemplate({
  id: 'C39.best-use-of-the-output',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const half = rng.step(1000, 4000, 500);
    const outside = half * rng.pick([1, 2, 3]);
    const all = outside + half * rng.pick([1, 2]);
    const variable = rng.step(150, 350, 10);
    const market = variable + rng.step(80, 200, 20);
    const cut = rng.pick([5, 10, 15]);
    const low = (market * (100 - cut)) / 100;
    const own = rng.step(80, 240, 10);
    const net = variable + rng.step(20, 220, 10);
    if (!whole(low) || low <= variable || net === market) return null;
    const plans = [all * (net - variable), outside * (market - variable) + (all - outside) * (net - variable), all * (low - variable)];
    if (new Set(plans).size < 3) return null;
    const top = best(plans);
    const answer = plans[top] as number;
    const names = [`Sent every ${p.part} to the ${p.user}.`, `Sold ${count(outside)} outside and sent the rest to the ${p.user}.`, 'Cut the outside price and sold everything there.'];
    const why = `The best plan earns ${rupees(answer)}. Work out all three before choosing.`;
    const rest = [0, 1, 2].filter((i) => i !== top).sort((a, b) => (plans[b] as number) - (plans[a] as number)) as [number, number];
    return {
      text: `The ${p.maker} of ${f} can make ${count(all)} ${p.parts} a year at a variable cost of ${rupees(variable)}. Outside it can sell only ${count(outside)} at ${rupees(market)}. To sell all of them there, it would have to cut the price of every unit by ${cut}%. The ${p.user} can take any number. It adds ${rupees(own)} of variable cost to each and sells the ${p.product} at ${rupees(net + own)}. What is the highest contribution the company can earn in a year?`,
      conventions: [`The plans to compare are: all units to the ${p.user}; ${count(outside)} outside and the rest to the ${p.user}; all units outside at the lower price.`],
      hints: ['What does a unit leave for the company when it goes through each door?'],
      working: [
        { title: 'Contribution of a unit', text: `Through the ${p.user}: ${rupees(net + own)} − ${rupees(own)} − ${rupees(variable)} = ${rupees(net - variable)}. Outside: ${rupees(market - variable)}, or ${rupees(low - variable)} at the lower price` },
        { title: 'All inside', text: rupees(plans[0] as number) },
        { title: 'Some outside, the rest inside', text: `${count(outside)} × ${rupees(market - variable)} + ${count(all - outside)} × ${rupees(net - variable)} = ${rupees(plans[1] as number)}` },
        { title: 'All outside at the lower price', text: `${count(all)} × ${rupees(low - variable)} = ${rupees(plans[2] as number)}` },
      ],
      explanation: `${['The product of the buying division earns more from each part than the outside market does.', 'Each unit goes first where it earns the most, as long as the market lasts, and the rest go inside.', 'Even at the lower price the outside market earns more than a mix.'][top]} The company earns ${rupees(answer)}.`,
      answer,
      errors: [
        err(plans[rest[0]] as number, names[rest[0]] as string, why, true),
        err(plans[rest[1]] as number, names[rest[1]] as string, why),
        err(all * (net + own - variable), `Left out the cost that the ${p.user} adds.`, `Its ${rupees(own)} a unit has to come off the price of the ${p.product}.`),
        err(outside * (market - variable), 'Left the rest of the capacity idle.', 'Any further unit that earns more than its variable cost adds to contribution.'),
        err(all * (market - variable), 'Took it that all units can be sold at the full market price.', `Only ${count(outside)} can be sold at that price.`),
        err(outside * (low - variable) + (all - outside) * (net - variable), 'Cut the outside price even though only a part is sold there.', 'The cut is needed only if all units are sold outside.'),
      ],
    };
  },
  check: (q) => {
    const [variable = NaN, market = NaN, own = NaN, price = NaN] = amounts(q);
    const [all, outside] = [grab(q, /can make ([\d,]+)/), grab(q, /sell only ([\d,]+)/)];
    const inside = price - own - variable;
    return Math.max(all * inside, outside * (market - variable) + (all - outside) * inside, all * (market * (1 - (percents(q)[0] ?? NaN) / 100) - variable));
  },
});

const GROUP = either('The company’s profit rises', 'The company’s profit falls');
const thirdDivision = computedTextTemplate({
  id: 'C39.effect-on-a-third-division',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 6000, 500);
    const [variable, a, b, z] = [rng.int(120, 380), rng.int(8, 40), rng.int(8, 40), rng.int(10, 75)];
    const [price, offer] = [variable + a, variable + a + b];
    const net = units * (a + b - z);
    if (Math.abs(a + b - z) < 4) return null;
    const options = signedErrors(rng, net, [
      err(units * (a + b), 'Left out the profit that the third division would lose.', 'The outside firm would stop buying from it.', true),
      err(units * (b - z), `Left out the gain of the ${p.maker}.`, 'It earns the transfer price less its variable cost.'),
      err(units * (a - z), `Left out the saving of the ${p.user}.`, 'It pays less than it paid outside.'),
      err(-units * z, 'Counted the loss of the third division only.', 'The other two divisions gain.'),
      err(units * (a + b + z), 'Added the profit of the third division.', 'That profit would be lost.'),
    ], GROUP, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set what two divisions gain against what the third one loses.' });
    if (options === null) return null;
    return {
      text: `The ${p.user} of ${f} buys ${count(units)} ${p.parts} a year from an outside firm at ${rupees(offer)}. In return, for each ${p.part} it sells, that firm buys one item from the company’s Tools Division, which earns a contribution of ${rupees(z)} on it. The ${p.maker} has idle capacity. It could supply the ${p.parts} at a transfer price of ${rupees(price)}, and its variable cost is ${rupees(variable)}. If the ${p.user} moves its orders to the ${p.maker}, the outside firm will stop buying from the Tools Division. What is the effect on the company for a year?`,
      hints: ['Three divisions are touched. Work out the change in each.'],
      working: [
        { title: `Gain of the ${p.maker}`, text: `${rupees(price)} − ${rupees(variable)} = ${rupees(a)} a unit` },
        { title: `Gain of the ${p.user}`, text: `${rupees(offer)} − ${rupees(price)} = ${rupees(b)} a unit` },
        { title: 'Loss of the Tools Division', text: `${rupees(z)} a unit` },
        { title: 'Company', text: `${count(units)} × ${rupees(Math.abs(a + b - z))} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${GROUP(net)}. ${net > 0 ? 'The two divisions gain more than the third one loses.' : 'Both managers like the transfer, but the third division loses more than they gain.'}`,
      correct: GROUP(net),
      errors: options,
    };
  },
  check: (q) => {
    const [offer = NaN, z = NaN, , variable = NaN] = amounts(q);
    return GROUP(grab(q, /buys ([\d,]+) /) * (offer - variable - z));
  },
});

// ---------------------------------------------------------------- c7: across a border

const RATES = 'Tax is charged on the profit of each company at the rate of its own country. Both companies make a profit.';
const GOODS = ['valves', 'sensors', 'gear sets', 'lamps', 'filters', 'control panels', 'pump sets', 'hinges'] as const;

const taxMoved = figureTemplate({
  id: 'C39.tax-saved-by-a-new-price',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const [home, away] = rng.shuffle([10, 12, 15, 25, 30, 35, 40]).slice(0, 2) as [number, number];
    const units = rng.step(2000, 9000, 1000);
    const [old, by] = [rng.step(300, 900, 10), rng.step(20, 80, 10)];
    const rise = away > home;
    const answer = (units * by * Math.abs(home - away)) / 100;
    const high = Math.max(home, away);
    const low = Math.min(home, away);
    return {
      text: `${f} sells ${count(units)} ${g} a year to a company it owns abroad. Its own profit is taxed at ${home}%, and that of the company abroad at ${away}%. The transfer price is ${rise ? 'raised' : 'cut'} from ${rupees(old)} to ${rupees(rise ? old + by : old - by)}, and both tax offices accept the new price. How much tax does the group save in a year?`,
      conventions: [RATES, 'There is no import duty.'],
      hints: ['How much profit moves, and from which rate to which?'],
      working: [
        { title: 'Profit moved', text: `${count(units)} × ${rupees(by)} = ${rupees(units * by)}, from the ${high}% country to the ${low}% country` },
        { title: 'Tax saved', text: `${rupees(units * by)} × (${high}% − ${low}%) = ${rupees(answer)}` },
      ],
      explanation: `The profit before tax of the group is the same. ${rupees(units * by)} of it is now taxed at ${low}% and not at ${high}%.`,
      answer,
      errors: [
        err((units * by * high) / 100, `Took the whole tax at ${high}% as saved.`, `The same profit is now taxed at ${low}% in the other country.`, true),
        err((units * by * low) / 100, `Took the tax at ${low}%.`, 'That is the tax now paid on the profit moved, not the saving.'),
        err((units * by * (high + low)) / 100, 'Added the two rates.', 'One rate stops and the other starts, so take the difference.'),
        err((answer * (100 - low)) / 100, 'Took tax off the saving.', 'Tax saved is not a profit that is taxed again.'),
        err(units * by, 'Gave the profit moved.', 'Only the difference in tax on it is saved.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = percents(q);
    const [x = NaN, y = NaN] = amounts(q);
    return (grab(q, /sells ([\d,]+) /) * Math.abs(x - y) * Math.abs(a - b)) / 100;
  },
});

const HIGH = 'The highest price that the rules allow';
const LOW = 'The lowest price that the rules allow';
const ANY = 'Any price in the range, as it makes no difference';
const MIDDLE = 'A price in the middle of the range';
const whichEnd = computedTextTemplate({
  id: 'C39.high-or-low-price-abroad',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const [home, away, duty] = rng.pick(
      [
        [[30, 20, 5], [35, 25, 0], [25, 15, 10], [30, 30, 10], [20, 25, 10], [28, 30, 10], [15, 20, 20], [25, 25, 5]],
        [[20, 35, 5], [15, 30, 10], [25, 40, 10], [20, 30, 0], [15, 25, 5], [10, 30, 20], [22, 36, 10], [12, 28, 10]],
        [[10, 25, 20], [30, 30, 0], [16, 20, 5], [12, 20, 10], [25, 25, 0], [28, 40, 20], [34, 40, 10]],
      ][rng.int(0, 2)] as [number, number, number][],
    );
    const keep = 100 - home;
    const give = ((100 + duty) * (100 - away)) / 100;
    const correct = Math.abs(keep - give) < 1e-9 ? ANY : keep > give ? HIGH : LOW;
    const byTax = away > home ? HIGH : away < home ? LOW : ANY;
    const why = `A rupee more on the price leaves the seller ${count(keep)} paise after tax and costs the buyer ${Number(toDecimals(give, 2))} paise after tax relief.`;
    const told: Record<string, [string, string]> = {
      [HIGH]: ['Wanted as much profit as possible in the selling company.', why],
      [LOW]: ['Wanted as much profit as possible in the buying company.', why],
      [ANY]: ['Took it that a transfer price cannot change the profit of a group after tax.', why],
      [MIDDLE]: ['Took a middle course without comparing the two ends.', 'Each rupee on the price has the same effect, so an end of the range is best unless there is no effect at all.'],
    };
    const key = byTax !== correct ? byTax : correct === ANY ? LOW : correct === HIGH ? LOW : HIGH;
    return {
      text: `${f} sells ${g} to a company it owns abroad. Its own profit is taxed at ${home}%, and that of the company abroad at ${away}%. ${duty > 0 ? `The country abroad charges import duty of ${duty}% on the transfer price, and the duty is deducted before tax is worked out there.` : 'There is no import duty.'} The tax rules of both countries allow prices within a certain range. Which price leaves the group the most profit after tax and duty?`,
      conventions: [RATES],
      hints: ['Follow one more rupee on the price: what does the seller keep, and what does it cost the buyer?'],
      working: [
        { title: 'One rupee more to the seller', text: `₹ 1 less ${home}% tax: ${count(keep)} paise kept` },
        { title: 'One rupee more from the buyer', text: `₹ 1${duty > 0 ? ` and ${duty} paise of duty` : ''}, less ${away}% tax saved: ${Number(toDecimals(give, 2))} paise lost` },
      ],
      explanation: `${correct}. ${why}`,
      correct,
      errors: [HIGH, LOW, ANY, MIDDLE].filter((x) => x !== correct).map((x) => err(x, x === key && x === byTax && duty > 0 ? 'Looked at the tax rates and forgot the duty.' : (told[x] as [string, string])[0], (told[x] as [string, string])[1], x === key ? true : undefined)),
    };
  },
  check: (q) => {
    const [home = NaN, away = NaN, duty = 0] = percents(q);
    // In paise of a hundred rupees, so that the test for equality is exact.
    const [keep, give] = [100 * (100 - home), (100 + duty) * (100 - away)];
    return keep === give ? ANY : keep > give ? HIGH : LOW;
  },
});

const buyFromGroup = figureTemplate({
  id: 'C39.supply-from-home-after-tax',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const [home, away] = rng.shuffle([15, 20, 25, 30, 35, 40]).slice(0, 2) as [number, number];
    const units = rng.step(2000, 9000, 1000);
    const [variable, a, b] = [rng.step(150, 420, 10), rng.step(20, 90, 5), rng.step(20, 90, 5)];
    if (a === b) return null;
    const answer = (units * (a * (100 - home) + b * (100 - away))) / 100;
    return {
      text: `A company owned abroad by ${f} buys ${count(units)} ${g} a year from a local maker at a price equal to ${rupees(variable + a + b)}. ${f} has enough idle capacity and can supply them all at a transfer price of ${rupees(variable + a)}. Its variable cost, with freight, is ${rupees(variable)}. Profit is taxed at ${home}% at home and at ${away}% abroad. By how much would the yearly profit of the group after tax rise if the supply came from home?`,
      conventions: [RATES, 'Both tax offices accept the transfer price. There is no import duty.'],
      hints: ['Work out the gain of each company, and tax each at its own rate.'],
      working: [
        { title: 'At home', text: `${count(units)} × (${rupees(variable + a)} − ${rupees(variable)}) = ${rupees(units * a)}, less ${home}% = ${rupees((units * a * (100 - home)) / 100)}` },
        { title: 'Abroad', text: `${count(units)} × (${rupees(variable + a + b)} − ${rupees(variable + a)}) = ${rupees(units * b)}, less ${away}% = ${rupees((units * b * (100 - away)) / 100)}` },
        { title: 'Group', text: rupees(answer) },
      ],
      explanation: `The group gains ${rupees(units * (a + b))} before tax. The transfer price decides how much of it is taxed in each country.`,
      answer,
      errors: [
        err((units * (a * (100 - away) + b * (100 - home))) / 100, 'Exchanged the two tax rates.', 'The gain at home is taxed at the home rate, and the saving abroad at the rate there.', true),
        err(units * (a + b), 'Left out the tax.', 'The question asks for profit after tax.'),
        err((units * a * (100 - home)) / 100, 'Counted the company at home only.', 'The company abroad pays less for its supplies.'),
        err((units * (a + b) * (100 - home)) / 100, 'Taxed the whole gain at the home rate.', 'A part of it arises abroad.'),
        err((units * (a + b) * (100 - away)) / 100, 'Taxed the whole gain at the rate abroad.', 'A part of it arises at home.'),
      ],
    };
  },
  check: (q) => {
    const [local = NaN, price = NaN, variable = NaN] = amounts(q);
    const [home = NaN, away = NaN] = percents(q);
    const units = grab(q, /buys ([\d,]+) /);
    return units * (price - variable) * (1 - home / 100) + units * (local - price) * (1 - away / 100);
  },
});

const AFTER = either('Group profit after tax rises', 'Group profit after tax falls');
const switchSupplier = computedTextTemplate({
  id: 'C39.supply-that-pushes-out-sales-after-tax',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const [home, away] = rng.shuffle([15, 20, 25, 30, 35, 40]).slice(0, 2) as [number, number];
    const wanted = rng.step(2000, 8000, 1000);
    const spare = wanted * rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]);
    const outside = wanted + rng.step(4000, 12_000, 1000);
    const lost = wanted - spare;
    const variable = rng.step(150, 400, 10);
    const [each, onTransfer, local] = [rng.step(60, 180, 5), rng.step(20, 120, 5), rng.step(20, 120, 5)];
    if (each === onTransfer || local === onTransfer || local === each || spare % 50 !== 0) return null;
    const [here, there] = [wanted * onTransfer - lost * each, wanted * (local - onTransfer)];
    const after = (a: number, b: number) => (a * (100 - home) + b * (100 - away)) / 100;
    const net = after(here, there);
    if (here === 0 || Math.abs(net) < 5000) return null;
    const options = signedErrors(rng, net, [
      err(after(wanted * onTransfer, there), 'Left out the outside sales that are pushed out.', `Only ${count(spare)} units fit the idle capacity, so ${count(lost)} outside sales are lost.`, true),
      err(here + there, 'Left out the tax.', 'The question asks for profit after tax.'),
      err(after(wanted * (onTransfer - each), there), 'Took every unit supplied as an outside sale lost.', `${count(spare)} of the units use idle capacity.`),
      err(after(here, 0), 'Counted the company at home only.', 'The cost of the company abroad changes too.'),
      err((here * (100 - away) + there * (100 - home)) / 100, 'Exchanged the two tax rates.', 'Each change is taxed at the rate of its own country.'),
    ], AFTER, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set the change at home against the change abroad, each after its own tax.' });
    if (options === null) return null;
    const change = (n: number) => (n < 0 ? `a fall of ${rupees(-n)}` : `a rise of ${rupees(n)}`);
    const taxed = (n: number, t: number) => `${change(n)} before tax, and of ${rupees((Math.abs(n) * (100 - t)) / 100)} after ${t}% tax`;
    return {
      text: `${f} can make ${count(outside + spare)} ${g} a year. It sells ${count(outside)} to outside buyers at ${rupees(variable + each)}. A company it owns abroad needs ${count(wanted)} a year and buys them from a local maker at a price equal to ${rupees(variable + local)}. It is suggested that ${f} supply all ${count(wanted)} at a transfer price of ${rupees(variable + onTransfer)}, and give up outside sales where it has to. Its variable cost is ${rupees(variable)} on every unit, sold or transferred. Profit is taxed at ${home}% at home and at ${away}% abroad. What is the effect in a year?`,
      conventions: ['Tax is charged on the profit of each company at the rate of its own country. Both make a profit before and after the change.', 'Both tax offices accept the transfer price. There is no import duty.'],
      hints: ['How many outside sales have to be given up?', 'Work out the change in each company, and tax each at its own rate.'],
      working: [
        { title: 'Outside sales lost', text: `${count(wanted)} − ${count(spare)} units of idle capacity = ${count(lost)}` },
        { title: 'At home', text: `${count(wanted)} × ${rupees(onTransfer)} − ${count(lost)} × ${rupees(each)}: ${taxed(here, home)}` },
        { title: 'Abroad', text: `${count(wanted)} units at ${rupees(variable + onTransfer)} and not ${rupees(variable + local)}: ${taxed(there, away)}` },
        { title: 'Group', text: `${change(net)} after tax` },
      ],
      explanation: `${AFTER(net)}. The lost outside sales count at home, the change in price paid counts abroad, and each is taxed at its own rate before the two are put together.`,
      correct: AFTER(net),
      errors: options,
    };
  },
  check: (q) => {
    const [market = NaN, local = NaN, price = NaN, variable = NaN] = amounts(q);
    const [home = NaN, away = NaN] = percents(q);
    const [all, sold, wanted] = [grab(q, /can make ([\d,]+)/), grab(q, /sells ([\d,]+) to/), grab(q, /needs ([\d,]+) a year/)];
    const left = all - wanted;
    const atHome = left * (market - variable) + wanted * (price - variable) - sold * (market - variable);
    return AFTER((atHome * (100 - home) + wanted * (local - price) * (100 - away)) / 100);
  },
});

const groupProfit = figureTemplate({
  id: 'C39.group-profit-after-tax-and-duty',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const [home, away] = rng.shuffle([15, 20, 25, 30, 35, 40]).slice(0, 2) as [number, number];
    const duty = rng.pick([5, 10, 15, 20]);
    const units = rng.step(1000, 6000, 1000);
    const cost = rng.step(200, 420, 20);
    const price = cost + rng.step(60, 200, 20);
    const paid = (price * duty) / 100;
    const own = rng.step(40, 160, 10);
    const sells = price + own + rng.step(100, 260, 10);
    const [a, b] = [price - cost, sells - price - paid - own];
    if (!whole(paid) || b < 20 || a === b) return null;
    const answer = (units * (a * (100 - home) + b * (100 - away))) / 100;
    return {
      text: `${f} makes ${g} and sells ${count(units)} a year to a company it owns abroad, which sells them there. The country abroad charges import duty of ${duty}% on the transfer price, and the duty is a cost of the company abroad. Profit is taxed at ${home}% at home and at ${away}% abroad. What is the yearly profit of the group after tax?`,
      tables: [table(['Per unit', 'Amount'], [
        ['Cost at home', rupees(cost)],
        ['Transfer price', rupees(price)],
        ['Selling cost abroad', rupees(own)],
        ['Selling price abroad', rupees(sells)],
      ])],
      conventions: [RATES],
      hints: ['Work out the profit of each company on one unit, with the duty abroad.'],
      working: [
        { title: 'At home, per unit', text: `${rupees(price)} − ${rupees(cost)} = ${rupees(a)}` },
        { title: 'Abroad, per unit', text: `${rupees(sells)} − ${rupees(price)} − ${rupees(paid)} − ${rupees(own)} = ${rupees(b)}` },
        { title: 'After tax', text: `${rupees(units * a)} less ${home}% is ${rupees((units * a * (100 - home)) / 100)}. ${rupees(units * b)} less ${away}% is ${rupees((units * b * (100 - away)) / 100)}` },
        { title: 'Group', text: rupees(answer) },
      ],
      explanation: `The transfer price is income at home and cost abroad, but the duty of ${rupees(paid)} a unit leaves the group. Each company then pays tax at its own rate.`,
      answer,
      errors: [
        err((units * (a * (100 - home) + (b + paid) * (100 - away))) / 100, 'Left out the import duty.', `The company abroad pays ${rupees(paid)} on each unit.`, true),
        err((units * (a * (100 - away) + b * (100 - home))) / 100, 'Exchanged the two tax rates.', 'Each profit is taxed at the rate of its own country.'),
        err(units * (a + b), 'Left out the tax.', 'The question asks for profit after tax.'),
        err((units * (a * (100 - home) + (b + paid) * (100 - away))) / 100 - units * paid, 'Deducted the duty after tax.', 'It is a cost of the company abroad, so it reduces the profit taxed there.'),
      ],
    };
  },
  check: (q) => {
    const [duty = NaN, home = NaN, away = NaN] = percents(q);
    const t = val(q, 'Transfer price');
    const here = (t - val(q, 'Cost at home')) * (1 - home / 100);
    const there = (val(q, 'Selling price abroad') - val(q, 'Selling cost abroad') - t * (1 + duty / 100)) * (1 - away / 100);
    return grab(q, /sells ([\d,]+) a year/) * (here + there);
  },
});

const taxAgainstDuty = computedTextTemplate({
  id: 'C39.tax-set-against-duty',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const away = rng.pick([25, 30, 35, 40]);
    const home = away - rng.pick([5, 5, 8, 10, 15]);
    const duty = rng.pick([5, 8, 10, 12, 15, 20]);
    const units = rng.step(2000, 9000, 1000);
    const [old, by] = [rng.step(300, 900, 10), rng.step(20, 90, 10)];
    const moved = units * by;
    const relief = (moved * duty * (100 - away)) / 10_000;
    const net = (moved * (away - home)) / 100 - relief;
    if (Math.abs(net) < 1000) return null;
    const options = signedErrors(rng, net, [
      err((moved * (away - home)) / 100, 'Left out the import duty.', 'A higher price brings a higher duty abroad.', true),
      err((moved * (away - home - duty)) / 100, 'Left out the tax saved on the duty.', 'The duty is a cost abroad, so it also cuts the tax there.'),
      err(-relief, 'Counted the duty only.', 'The profit moved is also taxed at a lower rate.'),
      err((moved * (away - home)) / 100 + relief, 'Added the duty as a gain.', 'More duty is paid when the price goes up.'),
      err((moved * (100 - home)) / 100, 'Counted the company at home only.', 'What it gains is a cost to the company abroad.'),
    ], AFTER, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set the tax saved against the duty paid, after its tax relief.' });
    if (options === null) return null;
    return {
      text: `${f} sells ${count(units)} ${g} a year to a company it owns abroad. Profit is taxed at ${home}% at home and at ${away}% abroad. Import duty abroad is ${duty}% of the transfer price, and it is deducted before tax is worked out there. The transfer price is raised from ${rupees(old)} to ${rupees(old + by)}, and both tax offices accept it. What is the effect in a year?`,
      conventions: [RATES, 'Quantities and outside prices do not change.'],
      hints: ['How much profit moves to the lower rate?', 'How much more duty is paid, and how much tax does that duty save?'],
      working: [
        { title: 'Profit moved', text: `${count(units)} × ${rupees(by)} = ${rupees(moved)}` },
        { title: 'Tax saved on it', text: `${rupees(moved)} × (${away}% − ${home}%) = ${rupees((moved * (away - home)) / 100)}` },
        { title: 'Extra duty after tax relief', text: `${rupees((moved * duty) / 100)} less ${away}% = ${rupees(relief)}` },
        { title: 'Net effect', text: `${rupees(Math.max(net + relief, relief))} − ${rupees(Math.min(net + relief, relief))} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${AFTER(net)}. ${net > 0 ? 'The gap between the tax rates is worth more than the duty.' : 'The extra duty costs more than the lower tax rate saves.'}`,
      correct: AFTER(net),
      errors: options,
    };
  },
  check: (q) => {
    const [home = NaN, away = NaN, duty = NaN] = percents(q);
    const [x = NaN, y = NaN] = amounts(q);
    const moved = grab(q, /sells ([\d,]+) /) * (y - x);
    return AFTER((moved * (100 * (100 - home) - (100 + duty) * (100 - away))) / 10_000);
  },
});

// ---------------------------------------------------------------- c8: the arm’s length price

const armsLength = figureTemplate({
  id: 'C39.extra-tax-at-arms-length',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const units = rng.step(2000, 9000, 1000);
    const [freight, credit] = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const short = rng.step(70, 160, 10);
    const used = rng.step(300, 700, 10);
    const fair = used + short;
    const others = fair + freight - credit;
    const tax = rng.pick([20, 25, 30, 35]);
    if (freight === credit) return null;
    const answer = (units * short * tax) / 100;
    return {
      text: `${f} sold ${count(units)} ${g} to a company it owns abroad at ${rupees(used)} each. It sells the same goods to firms abroad that it does not own at ${rupees(others)}. For that price they also get delivery worth ${rupees(freight)} a unit, which the group company pays for itself. The group company gets longer credit, worth ${rupees(credit)} a unit, which the others do not get. The tax office at home puts the transfer price at arm’s length and taxes the extra profit at ${tax}%. How much more tax must ${f} pay?`,
      conventions: ['Quantity and other terms are alike in both kinds of sale, so no other adjustment is needed.'],
      hints: ['Make the outside price comparable first.', 'A buyer who gets something more would pay more for it.'],
      working: [
        { title: 'Arm’s length price', text: `${rupees(others)} − ${rupees(freight)} for delivery + ${rupees(credit)} for credit = ${rupees(fair)}` },
        { title: 'Extra profit', text: `${count(units)} × (${rupees(fair)} − ${rupees(used)}) = ${rupees(units * short)}` },
        { title: 'Extra tax', text: `${tax}% of ${rupees(units * short)} = ${rupees(answer)}` },
      ],
      explanation: `On the terms that the group company gets, firms with no link would have agreed on ${rupees(fair)}. The shortfall of ${rupees(short)} a unit is added to the profit taxed at home.`,
      answer,
      errors: [
        err((units * (others - used) * tax) / 100, 'Compared the two prices as they stand.', 'The terms differ in delivery and in credit.', true),
        err((units * (short - credit) * tax) / 100, 'Left out the longer credit.', 'The group company gets it, so a firm with no link would have paid more.'),
        err((units * (short + freight) * tax) / 100, 'Left out the delivery.', 'The outside price pays for it and the transfer price does not.'),
        err((units * (others + freight - credit - used) * tax) / 100, 'Made both adjustments the wrong way round.', 'Take off what only the others get, and add what only the group company gets.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [used = NaN, others = NaN, freight = NaN, credit = NaN] = amounts(q);
    return (grab(q, /sold ([\d,]+) /) * (others - freight + credit - used) * (percents(q)[0] ?? NaN)) / 100;
  },
});

export const figureTemplates: Template[] = [
  ...[leastPrice, partSpare, behindCostPlus, mostPrice, roomToAgree, gainFromTransfer, scarceHour, hoursDiverted, bestPlan, thirdDivision, taxMoved, whichEnd, buyFromGroup, switchSupplier, groupProfit, taxAgainstDuty, armsLength].map((t) => twoMarks(t)),
];
