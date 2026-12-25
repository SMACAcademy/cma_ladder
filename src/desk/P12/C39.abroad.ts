/** C39.d3: a transfer price between two countries, with tax and import duty at rates given in the question. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickFirm, rupeeCheck, statement } from './C38.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const GOODS = ['water pumps', 'hand drills', 'ceiling lamps', 'pressure cookers', 'sewing machines', 'mixer jars', 'garden sprayers', 'wall clocks'] as const;
const LAKH = 100_000;

function build(rng: Rng): DeskSheet | null {
  const [firm, goods] = [pickFirm(rng), rng.pick(GOODS)];
  const units = rng.step(4000, 12_000, 1000);
  const cost = rng.step(400, 900, 50);
  const now = cost + rng.step(100, 300, 50);
  const top = now + rng.pick([100, 150, 200]);
  const fair = now + rng.step(20, top - now - 20, 10);
  const [freight, warranty] = rng.shuffle([20, 30, 40, 50, 60]).slice(0, 2) as [number, number];
  const away = rng.pick([25, 30, 35, 40]);
  const home = rng.pick([15, 20, 25, 30, 35]);
  const duty = rng.pick([5, 10, 15, 20]);
  const own = rng.step(100, 250, 10);
  const price = Math.ceil((top * (1 + duty / 100) + own) / 50) * 50 + rng.step(100, 300, 50);
  const [fixedHome, fixedAway] = [LAKH * rng.int(1, 4), LAKH * rng.int(1, 4)];
  const work = (t: number) => {
    const paid = (units * t * duty) / 100;
    const a = units * (t - cost) - fixedHome;
    const b = units * (price - t - own) - paid - fixedAway;
    return { paid, a, b, taxA: (a * home) / 100, taxB: (b * away) / 100, net: a - (a * home) / 100 + b - (b * away) / 100 };
  };
  const [x, y, z] = [work(now), work(top), work(fair)];
  const change = y.net - x.net;
  const effect = z.net - x.net;
  if (home === away || Math.min(x.a, x.b, y.a, y.b) < LAKH || Math.abs(change) < 10_000 || Math.abs(effect) < 1000) return null;
  if (!clean(x.paid, y.paid, x.taxA, x.taxB, y.taxA, y.taxB, x.net, y.net, z.net)) return null;
  const up = change > 0;
  const perRupee = (100 - home) / 100 - ((1 + duty / 100) * (100 - away)) / 100;
  const paise = (n: number) => `${Number(toDecimals(100 * n, 2))} paise`;
  const word = (n: number) => (n > 0 ? 'rises' : 'falls');

  return {
    prompt: {
      text: `${firm} sells ${num(units)} ${goods} a year to a company it owns abroad, which sells them there. The present transfer price is ${inr(now)}. The finance head suggests ${inr(top)}. Profit is taxed at ${home}% at home and at ${away}% abroad. The country abroad charges import duty of ${duty}% on the transfer price. The duty is a cost of the company abroad.\n\n(a) Work out the profit of the group after tax at the present price.\n(b) Work it out at the price suggested. Is the change a good one for the group?\n(c) A firm abroad with no link to the group buys the same ${goods} from ${firm} at ${inr(fair + freight + warranty)} each. This includes ${inr(freight)} for freight and ${inr(warranty)} for a warranty, which the group company does not get. What is the arm’s length price? If both tax offices insist on it, how does group profit after tax change from the present?`,
      tables: [
        {
          head: ['Particulars', firm, 'Company abroad'],
          rows: [
            ['Variable cost per unit', inr(cost), `${inr(own)}, for selling`],
            ['Fixed cost for the year', inr(fixedHome), inr(fixedAway)],
            ['Final selling price per unit', 'None', inr(price)],
          ],
        },
      ],
    },
    conventions: ['All amounts are in rupees. Quantities and the final selling price do not change.', 'Each company is taxed on its own profit in its own country. No tax is charged on dividends.', 'Import duty follows the transfer price in every part, and is deducted before tax abroad.'],
    checkpoints: [
      rupeeCheck('now', 'Group profit after tax at the present price', x.net, 'Work out each company down to its own tax, with the duty abroad.'),
      rupeeCheck('top', 'Group profit after tax at the price suggested', y.net, 'More income at home, more cost and more duty abroad.'),
      rupeeCheck('change', `Size of the change in group profit from (a) to (b)`, Math.abs(change), 'Compare the two totals after tax.', (o) => Math.abs((o.top ?? 0) - (o.now ?? 0))),
      rupeeCheck('fair', 'Arm’s length price', fair, 'Make the terms alike: take out what the group company does not get.'),
      rupeeCheck('effect', 'Size of the change in group profit at the arm’s length price', Math.abs(effect), 'Each rupee on the price has the same effect, so take a share of the change in (b).', (o) => ((o.change ?? 0) * Math.abs((o.fair ?? 0) - now)) / (top - now)),
    ],
    answer: [
      {
        text: '**(a) and (b) Profit of the group**',
        tables: [
          statement('At home (₹)', [`Price ${inr(now)}`, `Price ${inr(top)}`], [
            [`Transfers, ${num(units)} units`, units * now, units * top],
            ['Less: Variable cost', units * cost, units * cost],
            ['Less: Fixed cost', fixedHome, fixedHome],
            ['Profit before tax', x.a, y.a],
            [`Less: Tax at ${home}%`, x.taxA, y.taxA],
            ['**Profit after tax**', x.a - x.taxA, y.a - y.taxA],
          ]),
          statement('Abroad (₹)', [`Price ${inr(now)}`, `Price ${inr(top)}`], [
            ['Sales', units * price, units * price],
            ['Less: Transfers', units * now, units * top],
            [`Less: Import duty at ${duty}%`, x.paid, y.paid],
            ['Less: Selling cost', units * own, units * own],
            ['Less: Fixed cost', fixedAway, fixedAway],
            ['Profit before tax', x.b, y.b],
            [`Less: Tax at ${away}%`, x.taxB, y.taxB],
            ['**Profit after tax**', x.b - x.taxB, y.b - y.taxB],
            ['**Group profit after tax**', x.net, y.net],
          ]),
        ],
      },
      {
        text: `At ${inr(top)} the group’s profit ${word(change)} by **${inr(Math.abs(change))}**, so the change is ${up ? 'a good one for the group, if the tax rules allow the price' : 'not a good one'}.\nThe reason: one rupee more on the price leaves ${paise((100 - home) / 100)} at home after tax. Abroad it costs ₹ 1 and ${duty} paise of duty, or ${paise(((1 + duty / 100) * (100 - away)) / 100)} after tax. ${home > away ? `Profit also moves to the higher tax rate here, so tax and duty pull the same way.` : up ? 'The lower tax rate at home is worth more than the duty.' : 'The duty costs more than the lower tax rate at home saves.'}`,
      },
      {
        text: `**(c) Arm’s length price**\n${inr(fair + freight + warranty)} − ${inr(freight)} − ${inr(warranty)} = **${inr(fair)}**.\nThis is ${inr(fair - now)} above the present price. Each rupee changes group profit by ${paise(Math.abs(perRupee))} a unit. So it ${word(effect)} by ${inr(Math.abs(change))} × ${fair - now} ÷ ${top - now} = **${inr(Math.abs(effect))}** a year.\nThe price of ${inr(top)} is above what a firm with no link would pay. The tax office abroad could refuse to accept it as a cost, and the same profit might then be taxed twice.`,
      },
    ],
    guide: [
      step(1, `At ${inr(now)}: profit at home after ${home}% tax, ${inr(x.a - x.taxA)}`),
      step(1, `At ${inr(now)}: import duty of ${inr(x.paid)} deducted abroad before tax`),
      step(1, `Group profit after tax of ${inr(x.net)}`),
      step(1, `At ${inr(top)}: both companies worked out again, with more duty, and a group profit of ${inr(y.net)}`),
      step(1, `Change of ${inr(Math.abs(change))} and a clear answer, with the reason`),
      step(1, `Arm’s length price of ${inr(fair)}, after taking out freight and warranty`),
      step(1, `Effect of ${inr(Math.abs(effect))} on the group, and a word on the risk of a price that firms with no link would not agree`),
    ],
    watch: [
      'Duty is worked out on the transfer price, and not on the final selling price.',
      'Deduct the duty before the tax abroad. It saves tax there.',
      'Do not judge by the tax rates alone. The duty may turn the answer round.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const units = grab(s, /sells ([\d,]+) /);
  const [now, top] = [grab(s, /present transfer price is ₹ ([\d,]+)/), grab(s, /suggests ₹ ([\d,]+)/)];
  const [home, away, duty] = [grab(s, /at (\d+)% at home/), grab(s, /at (\d+)% abroad/), grab(s, /duty of (\d+)%/)];
  const fair = grab(s, /from .+? at ₹ ([\d,]+) each/) - grab(s, /₹ ([\d,]+) for freight/) - grab(s, /₹ ([\d,]+) for a warranty/);
  // Profit before tax and duty does not depend on the price. Then take off duty and both taxes.
  const total = units * (f('Final selling price per unit', 2) - f('Variable cost per unit', 1) - f('Variable cost per unit', 2)) - f('Fixed cost for the year', 1) - f('Fixed cost for the year', 2);
  const net = (t: number) => {
    const paid = (units * t * duty) / 100;
    const a = units * (t - f('Variable cost per unit', 1)) - f('Fixed cost for the year', 1);
    return Math.round(total - paid - (a * home) / 100 - ((total - a - paid) * away) / 100);
  };
  return agrees(s, { now: net(now), top: net(top), change: Math.abs(net(top) - net(now)), fair, effect: Math.abs(net(fair) - net(now)) });
}

export const abroadUnit = unitsFor('C39')(3, 'A transfer price between two countries', 'Group profit after tax and import duty at two prices, and the arm’s length price', { build, verify });
