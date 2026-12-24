/** K15.d2: an outside offer with conditions. K15.d4: a transfer price moved to save tax, and what the buying manager does. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickTwo, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('K15');

// ---------------------------------------------------------------- d2: three plans for one need

function buildOffer(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const need = rng.step(4000, 10_000, 1000);
  const idle = need * rng.pick([0.3, 0.4, 0.5, 0.6]);
  const rest = need - idle;
  const v = rng.step(200, 480, 10);
  const price = v + rng.step(30, 80, 5);
  const more = rng.pick([5, 8, 10, 12]);
  const c = rng.step(40, 140, 10);
  const lorry = 10_000 * rng.int(4, 14);
  const rent = 12 * 1000 * rng.int(3, 12);
  const costs = [need * price + lorry - rent, idle * v + rest * (price + more) + lorry, need * v + rest * c] as [number, number, number];
  const win = costs.indexOf(Math.min(...costs));
  if (win === 0) return null;
  const units = win === 1 ? idle : need;
  const save = costs[0] - (costs[win] as number);
  const least = v + ((win === 2 ? rest * c : 0) + rent) / units;
  const most = least + save / units;
  if (!clean(idle, ...costs, least, save) || save < 25_000 || Math.abs(costs[1] - costs[2]) < 25_000 || !Number.isInteger(least) || !Number.isInteger(most)) return null;
  const plans = ['All bought outside', `${num(idle)} made inside, ${num(rest)} bought outside`, 'All made inside'] as const;
  const other = win === 1 ? 2 : 1;

  return {
    prompt: {
      text: `The ${d.user} of ${firm} needs ${num(need)} ${d.parts} next year. The ${d.maker} has idle capacity for ${num(idle)} and could make the rest only by giving up outside sales. If it makes none, the idle capacity can be let for the year at ${inr(rent)}. If it makes any, it cannot be let.\n\nAn outside firm offers the parts at ${inr(price)} each for an order of ${num(need)}, and at ${inr(price + more)} each for a smaller order. A lorry to fetch them costs ${inr(lorry)} for the year, whatever the number.\n\n(a) Find the yearly cost to the company of each of these plans: buy all outside, make only what idle capacity allows, and make all inside.\n(b) Which plan is best, and what does the company save by it, compared with buying all outside?\n(c) For the best plan, find the least and the most transfer price per unit. Advise the two managers, who have quarrelled over a price of ${inr(price)}.`,
      tables: [{ caption: `Figures of the ${d.maker}, per unit`, head: ['Item', 'Amount'], rows: [['Marginal cost', inr(v)], ['Contribution on an outside sale', inr(c)]] }],
    },
    conventions: ['Count contribution and rent given up as a cost of the plan that gives them up. Take rent received off the cost of buying all outside.', 'Fixed cost does not change.'],
    checkpoints: [
      rupeeCheck('one', 'Cost to the company of buying all outside', costs[0], 'Parts and lorry, less the rent that comes in.'),
      rupeeCheck('two', 'Cost of using idle capacity only', costs[1], 'The smaller outside order is dearer per unit, and the lorry is still needed.'),
      rupeeCheck('three', 'Cost of making all inside', costs[2], 'Marginal cost on all units, and contribution given up on those beyond idle capacity.'),
      rupeeCheck('save', 'Yearly saving of the best plan against buying all outside', save, 'Take the lowest of the three from the first.', (o) => (o.one ?? 0) - Math.min(o.two ?? Infinity, o.three ?? Infinity)),
      rupeeCheck('most', 'Most transfer price for the best plan', most, 'Add the saving, spread over the units supplied inside, to the least price.', (o) => least + (o.save ?? 0) / units),
    ],
    answer: [
      {
        text: '**(a) Three plans**',
        tables: [
          statement('Yearly cost to the company (₹)', ['All outside', 'Idle capacity only', 'All inside'], [
            ['Parts bought', need * price, rest * (price + more), 0],
            ['Lorry', lorry, lorry, 0],
            ['Marginal cost of parts made', 0, idle * v, need * v],
            ['Contribution given up', 0, 0, rest * c],
            ['Rent received', -rent, 0, 0],
            ['**Cost**', ...costs],
          ]),
        ],
      },
      { text: `**(b) Best plan**\n${plans[win]}. Saving against buying all outside: ${inr(costs[0])} − ${inr(costs[win] as number)} = **${inr(save)}**.\nThe plan “${(plans[other] as string).toLowerCase()}” costs ${inr((costs[other] as number) - (costs[win] as number))} more. ${win === 1 ? `Each unit beyond idle capacity costs ${inr(v + c)} inside, which is too much even with the lorry saved.` : 'Making the last units inside also saves the lorry and avoids the dearer small order.'}` },
      {
        text: `**(c) Range and advice**\nLeast: ${inr(v)} + (${win === 2 ? `${inr(rest * c)} contribution + ` : ''}${inr(rent)} rent) ÷ ${num(units)} = **${inr(least)}**.\nMost: ${inr(least)} + ${inr(save)} ÷ ${num(units)} = **${inr(most)}**.\n${price >= least && price <= most ? `The price of ${inr(price)} lies in the range, so the plan can go ahead at it. It gives ${inr(units * (price - least))} of the saving to the ${d.maker} and ${inr(units * (most - price))} to the ${d.user}. If that is felt to be unfair, move the price towards the middle.` : `The price of ${inr(price)} is ${price < least ? 'below the least the seller can take' : 'above the most the buyer can pay'}. That explains the quarrel.`} A price near ${inr(Math.round((least + most) / 2))} shares the gain about equally.\nBoth managers should see the table above: they are not dividing a loss but a saving of ${inr(save)}. ${win === 1 ? `The buyer should not be charged the outside price on all units, for its other ${num(rest)} become dearer by ${inr(more)} each.` : 'The seller should show its order book, for the plan rests on the outside sales it says it gives up.'} Look at the price again if the idle capacity finds other work.`,
      },
    ],
    guide: [
      step(1, `Cost of buying all outside: ${inr(costs[0])}, with the rent taken off`),
      step(1, `Cost of using idle capacity only: ${inr(costs[1])}, at the higher outside price`),
      step(1, `Cost of making all inside: ${inr(costs[2])}, with contribution given up`),
      step(1, `Best plan named, with a saving of ${inr(save)}`),
      step(1, `Least price of ${inr(least)}, with the rent forgone in it`),
      step(1, `Most price of ${inr(most)}`),
      step(1, `Advice: whether ${inr(price)} fits the range, and a price that shares the gain`),
    ],
    watch: [
      'The lorry is saved only when nothing is bought outside.',
      'A smaller order loses the lower price on every unit still bought outside.',
      'Rent is lost as soon as any part is made inside.',
    ],
  };
}

function verifyOffer(s: DeskSheet): boolean {
  const [need, idle, rent] = [grab(s, /needs ([\d,]+)/), grab(s, /capacity for ([\d,]+) and/), grab(s, /year at ₹ ([\d,]+)\. If/)];
  const [low, high, lorry] = [grab(s, /parts at ₹ ([\d,]+) each/), grab(s, /and at ₹ ([\d,]+) each/), grab(s, /them costs ₹ ([\d,]+)/)];
  const [v, c] = [figure(s, 'Marginal cost'), figure(s, 'Contribution on an outside sale')];
  const cost = (inside: number) => inside * v + Math.max(0, inside - idle) * c + (need - inside) * (inside > 0 ? high : low) + (inside < need ? lorry : 0) - (inside === 0 ? rent : 0);
  const [one, two, three] = [cost(0), cost(idle), cost(need)];
  const units = two < three ? idle : need;
  // The most the buyer can pay leaves its yearly bill as if all were bought outside; the seller compares with the rent.
  const bill = need * low + lorry - ((need - units) * high + (units < need ? lorry : 0));
  return agrees(s, { one, two, three, save: one - Math.min(two, three), most: bill / units });
}

export const offerUnit = unitOf(2, 'An outside offer with conditions', 'Three plans compared for the company, the saving, the range of the transfer price, and advice to two managers', { build: buildOffer, verify: verifyOffer });

// ---------------------------------------------------------------- d4: tax and the buying manager

function buildTax(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const [low, high] = [rng.pick([10, 15, 20]), rng.pick([30, 35, 40])];
  const [main, weak] = [rng.step(4000, 9000, 1000), rng.step(1000, 2500, 500)];
  const [v, own] = [rng.step(200, 500, 20), rng.step(100, 300, 20)];
  const t0 = v + rng.step(40, 100, 20);
  const up = rng.step(40, 100, 10);
  const t1 = t0 + up;
  const p2 = t0 + own + rng.step(10, up - 10, 10);
  const p1 = p2 + rng.step(80, 200, 20);
  const parts = (t: number, units: number, sales: number) => ({ maker: units * (t - v), user: sales - units * (own + t) });
  const all = main + weak;
  const salesAll = main * p1 + weak * p2;
  const [a, b, c] = [parts(t0, all, salesAll), parts(t1, all, salesAll), parts(t1, main, main * p1)];
  const tax = (x: { maker: number; user: number }) => (x.maker * low + x.user * high) / 100;
  const net = (x: { maker: number; user: number }) => x.maker + x.user - tax(x);
  const [n0, n1, n2] = [net(a), net(b), net(c)];
  const [saved, lost] = [n1 - n0, n1 - n2];
  if (!clean(tax(a), tax(b), tax(c), n0, n1, n2) || b.user <= 0 || saved < 20_000 || lost < 20_000 || Math.abs(n2 - n0) < 10_000) return null;
  const worse = n2 < n0;

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} works in a country that taxes profit at ${low}%, and the ${d.user} in one that taxes it at ${high}%. The transfer price of a ${d.part} is ${inr(t0)}. The group plans to raise it to ${inr(t1)}, which the tax rules of both countries allow.\n\n(a) Find the profit of the group after tax at the present price, and at the new price if quantities stay as they are.\n(b) The manager of the ${d.user} is paid a bonus on the profit of the division. What will this manager do with sales in the weaker market once the price is ${inr(t1)}? Find the profit of the group after tax in that case.\n(c) Advise the group how to keep the tax saving without losing the sales.`,
      tables: [
        { caption: `Sales of the ${d.user}`, head: ['Market', `${d.products[0]?.toUpperCase()}${d.products.slice(1)} a year`, 'Selling price'], rows: [['Main market', num(main), inr(p1)], ['Weaker market', num(weak), inr(p2)]] },
        { caption: 'Marginal cost per unit', head: ['Division', 'Amount'], rows: [[d.maker, inr(v)], [`${d.user}, without the ${d.part}`, inr(own)]] },
      ],
    },
    conventions: [`Each ${d.product} needs one ${d.part}. Leave fixed cost out: it does not change.`, 'Tax is charged on contribution. The manager may stop selling in a market at any time.'],
    checkpoints: [
      rupeeCheck('n0', 'Profit after tax at the present price', n0, 'Work out both divisions before tax, then take tax off each at its own rate.'),
      rupeeCheck('n1', 'Profit after tax at the new price, same quantities', n1, 'Only the split between the two tax rates changes.'),
      rupeeCheck('saved', 'Tax saved by the new price', saved, 'Compare the two results after tax.', (o) => (o.n1 ?? 0) - (o.n0 ?? 0)),
      rupeeCheck('n2', 'Profit after tax if the weaker market is dropped', n2, 'Both divisions lose these units. Work the two profits out again.'),
      rupeeCheck('lost', 'What the manager’s choice costs the group after tax', lost, 'Compare with the new price and the same quantities.', (o) => (o.n1 ?? 0) - (o.n2 ?? 0)),
    ],
    answer: [
      {
        text: '**(a) and (b) Profit after tax**',
        tables: [
          statement('Profit of the group (₹)', ['Present price', 'New price, all sales', 'New price, main market only'], [
            [`${d.maker}, before tax`, a.maker, b.maker, c.maker],
            [`${d.user}, before tax`, a.user, b.user, c.user],
            ['**Before tax**', a.maker + a.user, b.maker + b.user, c.maker + c.user],
            [`Less: Tax at ${low}%`, (a.maker * low) / 100, (b.maker * low) / 100, (c.maker * low) / 100],
            [`Less: Tax at ${high}%`, (a.user * high) / 100, (b.user * high) / 100, (c.user * high) / 100],
            ['**After tax**', n0, n1, n2],
          ]),
        ],
      },
      { text: `The new price moves ${num(all)} × ${inr(up)} = ${inr(all * up)} of profit from ${high}% to ${low}%, and saves ${inr(saved)}, if nobody changes any quantity.` },
      {
        text: `**(b) What the manager does**\nA ${d.product} sold in the weaker market brings ${inr(p2)}. At the new price it costs the division ${inr(own)} + ${inr(t1)} = ${inr(own + t1)}. So the manager loses ${inr(own + t1 - p2)} on each, and stops. But it costs the group only ${inr(own)} + ${inr(v)} = ${inr(own + v)}, so the group gives up ${inr(p2 - own - v)} before tax on each.\nThe group is left with ${inr(n2)}, which is **${inr(lost)}** less than planned${worse ? `, and even ${inr(n0 - n2)} less than before the price was raised` : `, though still ${inr(n2 - n0)} more than before the price was raised`}.`,
      },
      {
        text: `**(c) Advice**\nUse two sets of figures. Keep ${inr(t1)} as the formal price for the accounts and for tax. For decisions and bonuses, charge the ${d.user} an inside price of ${inr(p2 - own)} or less. The weaker market then no longer shows a loss in the manager’s own figures. Marginal cost of ${inr(v)} with a yearly fee would give the clearest signal.\nAn order to go on selling in the weaker market would also keep the sales. But the manager would then lose bonus for obeying, and would no longer answer for the result. A formal price of only ${inr(p2 - own)} would keep them without a second set of figures, but the tax saved would then be ${inr((all * (p2 - own - t0) * (high - low)) / 100)} instead of ${inr(saved)}.\nTwo sets of figures cost some work. The group should be ready to explain to the tax offices why they differ, and should check each year that ${inr(t1)} is still allowed.`,
      },
    ],
    guide: [
      step(1, `Profit after tax of ${inr(n0)} at the present price`),
      step(1, `Profit after tax of ${inr(n1)} at the new price`),
      step(1, `Tax saved: ${inr(saved)}`),
      step(1, `The manager drops the weaker market, as each unit there shows a loss of ${inr(own + t1 - p2)}`),
      step(1, `Profit after tax of ${inr(n2)} without the weaker market`),
      step(1, `Cost of that choice: ${inr(lost)}, though each unit still pays the group`),
      step(1, 'Advice: a formal price for tax, and an inside price for decisions and bonuses'),
    ],
    watch: [
      'The transfer price does not change profit before tax while quantities stay the same.',
      'Test the weaker market twice: at the transfer price for the manager, and at marginal cost for the group.',
      'Do not advise the group to give up the tax saving. The trouble lies in the measure of the manager.',
    ],
  };
}

function verifyTax(s: DeskSheet): boolean {
  const [low, high] = [grab(s, /profit at (\d+)%, and/), grab(s, /taxes it at (\d+)%/)];
  const [t0, t1] = [grab(s, /is ₹ ([\d,]+)\. The group/), grab(s, /raise it to ₹ ([\d,]+)/)];
  const [main, weak] = [figure(s, 'Main market'), figure(s, 'Weaker market')];
  const [p1, p2] = [figure(s, 'Main market', 2), figure(s, 'Weaker market', 2)];
  const rows = s.prompt.tables?.[1]?.rows ?? [];
  const [v, own] = rows.map((r) => Number((r[1] ?? '').replace(/[₹,\s]/g, ''))) as [number, number];
  // What is left after tax of one unit in each market.
  const each = (p: number, t: number) => (t - v) * (1 - low / 100) + (p - own - t) * (1 - high / 100);
  const [n0, n1, n2] = [main * each(p1, t0) + weak * each(p2, t0), main * each(p1, t1) + weak * each(p2, t1), main * each(p1, t1)];
  return p2 - own - t1 < 0 && p2 - own - t0 > 0 && agrees(s, { n0, n1, n2, saved: n1 - n0, lost: n1 - n2 });
}

export const taxUnit = unitOf(4, 'A price that saves tax and misleads a manager', 'Group profit after tax at two prices, the choice of the buying manager, its cost, and two sets of figures', { build: buildTax, verify: verifyTax });
