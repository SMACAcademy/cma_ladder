/** C38.d1 and C38.d3: the profit of two divisions at three transfer prices, and dual prices against a two-part charge. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, listed, pickFirm, pickTwo, rupeeCheck, statement } from './C38.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C38');
const said = (x: number) => (x < 0 ? `a loss of ${inr(-x)}` : `a profit of ${inr(x)}`);

// ---------------------------------------------------------------- d1

function buildThree(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const inside = rng.step(2000, 6000, 500);
  const outside = rng.step(3000, 9000, 500);
  const made = inside + outside;
  const mark = rng.pick([10, 15, 20, 25]);
  const variable = rng.step(200, 460, 20);
  const each = rng.pick([40, 60, 80, 100]);
  const full = variable + each;
  const plus = (full * (100 + mark)) / 100;
  const market = plus + rng.step(20, 80, 5);
  const own = rng.step(150, 400, 10);
  const price = market + own + rng.step(80, 200, 10);
  const [fixed, fixedUser] = [made * each, inside * rng.step(20, 60, 5)];
  const offer = variable + rng.step(15, market - variable - 10, 5);
  if (!clean(plus) || [full, plus, market].includes(offer) || inside === outside) return null;
  const maker = (t: number) => outside * market + inside * t - made * variable - fixed;
  const user = (t: number) => inside * (price - own - t) - fixedUser;
  const [a, b, company] = [maker(plus), user(plus), maker(plus) + user(plus)];
  const loss = inside * (offer - variable);
  if (!clean(a, b) || a === b || user(market) <= 0 || loss === company) return null;
  const basis: [string, number][] = [['Full cost plus', plus], ['Market price', market], ['Variable cost', variable]];
  const lost = basis.filter(([, t]) => t > offer).map(([l]) => (l === 'Full cost plus' ? `full cost plus ${mark}%` : l === 'Market price' ? 'the market price' : 'variable cost'));

  return {
    prompt: {
      text: `${firm} has two profit centres. The ${d.maker} makes ${d.parts}. It sells ${num(outside)} a year outside and transfers ${num(inside)} to the ${d.user}, which uses one in each ${d.product}. Transfers are priced at full cost plus ${mark}% of cost.\n\n(a) Work out the present transfer price, and prepare a statement of the profit of each division and of the company.\n(b) Show what the statement would be if transfers were priced at the market price, and at variable cost. What do you notice?\n(c) An outside firm offers to supply the ${d.user} at ${inr(offer)} for each ${d.part}. The ${d.maker} could not sell more outside. Under which of the three transfer prices would the manager of the ${d.user} accept, and what would the company lose in a year?`,
      tables: [
        {
          head: ['Particulars', d.maker, d.user],
          rows: [
            ['Outside selling price per unit', inr(market), inr(price)],
            [`Variable cost per unit (without the ${d.part})`, inr(variable), inr(own)],
            ['Fixed cost for the year', inr(fixed), inr(fixedUser)],
          ],
        },
      ],
    },
    conventions: [`Full cost takes the fixed cost of the ${d.maker} over all the units it makes, ${num(made)} a year.`, 'All units made are sold or transferred. Fixed cost does not change.', 'Each manager looks only at the profit of the division.'],
    checkpoints: [
      rupeeCheck('tp', 'Present transfer price per unit', plus, 'Variable cost and fixed cost per unit, then the mark-up on the total.'),
      rupeeCheck('maker', `Profit of the ${d.maker} at that price`, a, 'Outside sales and transfers, less the cost of all units made.', (o) => maker(o.tp ?? 0)),
      rupeeCheck('user', `Profit of the ${d.user} at that price`, b, `Its sales, less the ${d.parts} at the transfer price, its own variable cost and its fixed cost.`, (o) => user(o.tp ?? 0)),
      rupeeCheck('company', 'Profit of the company', company, 'Add the two divisions. The transfers cancel out.', (o) => (o.maker ?? 0) + (o.user ?? 0)),
      rupeeCheck('loss', `Yearly loss to the company if the ${d.parts} are bought outside`, loss, 'Outside price less the cost that would really stop, for each unit.'),
    ],
    answer: [
      {
        text: `**(a) Transfer price**\nFixed cost per unit: ${inr(fixed)} ÷ ${num(made)} = ${inr(each)}. Full cost: ${inr(variable)} + ${inr(each)} = ${inr(full)}.\nTransfer price: ${inr(full)} × ${100 + mark}% = ${inr(plus)}.`,
      },
      {
        text: '**(a) and (b) Profit at the three prices**',
        tables: [
          statement(`${d.maker} (₹)`, basis.map(([l, t]) => `${l}, ${inr(t)}`), [
            [`Outside sales, ${num(outside)} × ${inr(market)}`, ...basis.map(() => outside * market)],
            [`Transfers, ${num(inside)} units`, ...basis.map(([, t]) => inside * t)],
            [`Less: Variable cost, ${num(made)} × ${inr(variable)}`, ...basis.map(() => made * variable)],
            ['Less: Fixed cost', ...basis.map(() => fixed)],
            ['**Profit or (loss)**', ...basis.map(([, t]) => maker(t))],
          ]),
          statement(`${d.user} (₹)`, basis.map(([l, t]) => `${l}, ${inr(t)}`), [
            [`Sales, ${num(inside)} × ${inr(price)}`, ...basis.map(() => inside * price)],
            [`Less: ${d.parts.charAt(0).toUpperCase()}${d.parts.slice(1)} from the ${d.maker}`, ...basis.map(([, t]) => inside * t)],
            [`Less: Own variable cost, ${num(inside)} × ${inr(own)}`, ...basis.map(() => inside * own)],
            ['Less: Fixed cost', ...basis.map(() => fixedUser)],
            ['**Profit or (loss)**', ...basis.map(([, t]) => user(t))],
            ['**Profit of the company**', ...basis.map(() => company)],
          ]),
        ],
      },
      { text: `The company earns ${inr(company)} in every case. The transfer price only moves profit between the divisions, as long as the same goods are made and sold.` },
      {
        text: `**(c) The outside offer**\nThe manager buys outside when the transfer price is above ${inr(offer)}, that is, under ${listed(lost)}.\nThe company would pay ${inr(offer)} for a ${d.part} that costs it ${inr(variable)} to make, as the fixed cost goes on. Loss: ${num(inside)} × (${inr(offer)} − ${inr(variable)}) = ${inr(loss)} a year.\nSo a price above ${inr(offer)} does not give goal congruence. While the ${d.maker} cannot sell more outside, a price between ${inr(variable)} and ${inr(offer)} would keep the work inside.`,
      },
    ],
    guide: [
      step(1, `Transfer price of ${inr(plus)}: fixed cost per unit found first, and the mark-up put on full cost`),
      step(1, `Profit of the ${d.maker} at that price, ${inr(a)}, with transfers shown as income`),
      step(1, `Profit of the ${d.user} at that price, ${inr(b)}, with transfers shown as cost`),
      step(1, 'Both divisions worked out again at the market price and at variable cost'),
      step(1, `Company profit of ${inr(company)} at every price, with the remark that profit only moves`),
      step(1, `Loss to the company of ${inr(loss)}, measured against variable cost`),
      step(1, `Names the prices above ${inr(offer)} as the ones that send the manager outside, and says that they work against the company`),
    ],
    watch: [
      'Spread the fixed cost over **all** the units made, and not only over those transferred.',
      'In part (c), do not compare the offer with full cost. The fixed cost goes on when the part is bought.',
      'The saving of the division is not the saving of the company. The transfer price never leaves the company.',
    ],
  };
}

function verifyThree(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const [labelV] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string).filter((l) => l.startsWith('Variable'));
  const [v, own] = [f(labelV as string, 1), f(labelV as string, 2)];
  const [p, sells] = [f('Outside selling price per unit', 1), f('Outside selling price per unit', 2)];
  const [out, inside] = [grab(s, /sells ([\d,]+) a year/), grab(s, /transfers ([\d,]+) to/)];
  const [f1, f2] = [f('Fixed cost for the year', 1), f('Fixed cost for the year', 2)];
  const tp = ((v + f1 / (out + inside)) * (100 + grab(s, /plus (\d+)%/))) / 100;
  // The company: goods sold to outsiders less all its costs.
  const company = out * p + inside * sells - (out + inside) * v - inside * own - f1 - f2;
  const maker = out * (p - v) + inside * (tp - v) - f1;
  return agrees(s, { tp, maker, user: company - maker, company, loss: inside * (grab(s, /at ₹ ([\d,]+) for each/) - v) });
}

// ---------------------------------------------------------------- d3

function buildTwoWays(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const units = rng.step(4000, 12_000, 1000);
  const variable = rng.step(150, 400, 10);
  const gap = rng.step(60, 160, 10);
  const own = rng.step(120, 300, 10);
  const price = variable + gap + own + rng.step(70, 160, 10);
  const share = rng.pick([50, 60, 70, 75, 80]);
  const fixed = 100_000 * Math.max(3, Math.round((units * gap * (0.55 + 0.3 * rng.next())) / 100_000));
  const pct = rng.pick([10, 12, 15]);
  const capital = 100_000 * rng.int(8, 30);
  const fixedUser = 10_000 * Math.max(5, Math.round((units * (price - own - variable - gap) * (0.3 + 0.3 * rng.next())) / 10_000));
  const cover = (fixed * share) / 100;
  const gain = (capital * pct) / 100;
  const fee = cover + gain;
  const credit = units * gap;
  const makerDual = credit - fixed;
  const userDual = units * (price - own - variable) - fixedUser;
  const userTwo = userDual - fee;
  const makerTwo = fee - fixed;
  const company = userDual - fixed;
  if (!clean(cover, gain, makerDual, userDual, userTwo, company) || Math.abs(makerTwo) < 5000 || new Set([makerDual, userDual, userTwo, company]).size < 4) return null;

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} makes ${num(units)} ${d.parts} a year, all for the ${d.user}, which builds one into each ${d.product}. Similar ${d.parts} sell outside at ${inr(variable + gap)}. Both managers are judged on profit. The company is thinking of two systems:\n\n**System 1, dual prices.** The ${d.maker} is credited with the outside price and the ${d.user} is charged variable cost.\n**System 2, a two-part charge.** The ${d.user} pays variable cost for each unit and a yearly fee. The fee is ${share}% of the fixed cost of the ${d.maker}, plus ${pct}% on ${inr(capital)} of capital.\n\n(a) Show the profit of each division under System 1, and reconcile them with the profit of the company.\n(b) Show the profit of each division under System 2.\n(c) What is the cost of one more ${d.part} to the ${d.user} under each system? State one advantage and one weakness of each system.`,
      tables: [
        {
          head: ['Particulars', d.maker, d.user],
          rows: [
            ['Variable cost per unit', inr(variable), `${inr(own)}, without the ${d.part}`],
            ['Fixed cost for the year', inr(fixed), inr(fixedUser)],
            ['Selling price of the final product', 'None', inr(price)],
          ],
        },
      ],
    },
    conventions: ['All units made are sold. Fixed cost is the same under both systems.', `The ${d.maker} has capacity to spare.`],
    checkpoints: [
      rupeeCheck('maker', `System 1: profit of the ${d.maker}`, makerDual, 'Units at the outside price, less its variable and fixed cost.'),
      rupeeCheck('user', `System 1: profit of the ${d.user}`, userDual, 'Its sales, less the parts at variable cost and its own cost.'),
      rupeeCheck('company', 'Profit of the company', company, 'Take out what one division is credited with and nobody is charged.', (o) => (o.maker ?? 0) + (o.user ?? 0) - credit),
      rupeeCheck('fee', 'System 2: yearly fee', fee, 'Two parts: a share of fixed cost, and a return on capital.'),
      rupeeCheck('userTwo', `System 2: profit of the ${d.user}`, userTwo, 'It pays variable cost for the units as before, and now the fee.', (o) => (o.user ?? 0) - (o.fee ?? 0)),
    ],
    answer: [
      {
        text: '**(a) System 1: dual prices**',
        tables: [
          statement('Profit under dual prices (₹)', [d.maker, d.user], [
            [`${d.maker}: ${num(units)} × ${inr(variable + gap)}`, units * (variable + gap), null],
            [`${d.user}: ${num(units)} × ${inr(price)}`, null, units * price],
            [`Less: ${num(units)} ${d.parts} at ${inr(variable)}`, null, units * variable],
            ['Less: Own variable cost', units * variable, units * own],
            ['Less: Fixed cost', fixed, fixedUser],
            ['**Profit**', makerDual, userDual],
          ]),
          statement('Reconciliation with the profit of the company', ['₹'], [
            [`Profit of the ${d.maker}`, makerDual],
            [`Profit of the ${d.user}`, userDual],
            [`Less: Credited but not charged, ${num(units)} × (${inr(variable + gap)} − ${inr(variable)})`, credit],
            ['**Profit of the company**', company],
          ]),
        ],
      },
      {
        text: `**(b) System 2: a two-part charge**\nFee: ${share}% of ${inr(fixed)} = ${inr(cover)}, plus ${pct}% of ${inr(capital)} = ${inr(gain)}. Total ${inr(fee)}.`,
        tables: [
          statement('Profit under a two-part charge (₹)', [d.maker, d.user], [
            ['Sales outside', null, units * price],
            [`Transfers at variable cost`, units * variable, null],
            ['Yearly fee', fee, null],
            [`Less: ${num(units)} ${d.parts} at ${inr(variable)}`, null, units * variable],
            ['Less: Yearly fee paid', null, fee],
            ['Less: Own variable cost', units * variable, units * own],
            ['Less: Fixed cost', fixed, fixedUser],
            ['**Profit or (loss)**', makerTwo, userTwo],
          ]),
        ],
      },
      { text: `The ${d.maker} shows ${said(makerTwo)} and the ${d.user} ${said(userTwo)}. Together they make ${inr(company)}, the profit of the company, so nothing has to be reconciled.` },
      {
        text: [
          `**(c) Comparison**\nOne more ${d.part} costs the ${d.user} ${inr(variable)} under both systems. With capacity to spare, that is also what it costs the company, so both systems guide the manager well on quantity.`,
          `1. **Dual prices, advantage.** The ${d.maker} is rewarded as if it had sold outside, so it is glad to supply.`,
          '2. **Dual prices, weakness.** The divisional profits add up to more than the company earns, and neither manager feels pressure to save.',
          '3. **Two-part charge, advantage.** The supplier gets something for the capacity it keeps ready, and the profits add up.',
          '4. **Two-part charge, weakness.** The fee has to be agreed, and the supplier earns nothing extra from a further unit, so it has little reason to hurry.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `System 1: ${d.maker} credited with the outside price, profit ${inr(makerDual)}`),
      step(1, `System 1: ${d.user} charged variable cost, profit ${inr(userDual)}`),
      step(1, `Reconciliation: ${inr(credit)} taken out, leaving ${inr(company)}`),
      step(1, `Fee of ${inr(fee)}, with both of its parts`),
      step(1, `System 2: profit of the ${d.user}, ${inr(userTwo)}, and the result of the ${d.maker}`),
      step(1, `One more unit costs the ${d.user} ${inr(variable)} under both systems, as it does the company`),
      step(1, 'One advantage and one weakness of each system'),
    ],
    watch: [
      'Do not add the two profits under dual prices and call the sum the profit of the company.',
      'The fee does not change with the units taken, so it is no part of the cost of one more unit.',
      'Take out only the **gap** between the two prices. The variable cost is charged and credited, and cancels already.',
    ],
  };
}

function verifyTwoWays(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const units = grab(s, /makes ([\d,]+) /);
  const [v, own, price] = [f('Variable cost per unit', 1), f('Variable cost per unit', 2), f('Selling price of the final product', 2)];
  const [f1, f2] = [f('Fixed cost for the year', 1), f('Fixed cost for the year', 2)];
  const company = units * price - units * (v + own) - f1 - f2;
  const fee = (f1 * grab(s, /fee is (\d+)%/) + grab(s, /on ₹ ([\d,]+) of capital/) * grab(s, /plus (\d+)% on/)) / 100;
  const maker = units * grab(s, /sell outside at ₹ ([\d,]+)/) - units * v - f1;
  return agrees(s, { maker, user: company + f1, company, fee, userTwo: company + f1 - fee });
}

export const threePrices = unitOf(1, 'Two divisions at three transfer prices', 'Transfer price at cost plus, profit of each division at three prices, and an outside offer', { build: buildThree, verify: verifyThree });
export const twoSystems = unitOf(3, 'Dual prices against a two-part charge', 'Profit of each division under both systems, a reconciliation, and a comparison', { build: buildTwoWays, verify: verifyTwoWays });
