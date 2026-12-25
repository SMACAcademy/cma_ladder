/** A84.d2: a mixed stock at the lower of cost and net realisable value: a firm contract, materials for use, work in progress and goods for resale; then the effect on a draft profit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement, working } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  // (i) finished goods, a part under a firm contract
  const c1 = 10 * rng.int(30, 80);
  const held = 100 * rng.int(8, 20);
  const k = 100 * rng.int(3, held / 100 - 3);
  const firm = c1 - 5 * rng.int(4, 12);
  const open = c1 + 5 * rng.int(6, 16);
  const s = 5 * rng.int(1, 3);
  const goods = k * (firm - s) + (held - k) * c1;
  // (ii) raw material for use
  const kg = 100 * rng.int(20, 60);
  const c2 = rng.int(50, 120);
  const r2 = c2 - rng.int(8, 25);
  const pays = rng.bool();
  const material = kg * (pays ? c2 : r2);
  // (iii) work in progress
  const spent = 10_000 * rng.int(12, 30);
  const more = 5000 * rng.int(4, 12);
  const sale = spent + more - 5000 * rng.int(3, 9);
  const agent = 5;
  const wip = sale - more - (sale * agent) / 100;
  // (iv) goods for resale, all right
  const c4 = 10_000 * rng.int(8, 25);
  const n4 = c4 + 5000 * rng.int(3, 9);
  const total = goods + material + wip + c4;
  const cost = held * c1 + kg * c2 + spent + c4;
  const profit = 10_000 * rng.int(120, 300);
  if (!clean(goods, material, wip, total) || wip >= spent || cost - total <= 0 || firm - s <= 0) return null;
  return {
    prompt: {
      text: `The draft accounts of ${who} for 2026-27 show a profit before tax of ${inr(profit)}, with all of the closing stock at cost. The stock on 31 March 2027 is made up as follows.\n\n(i) Finished pumps: ${num(held)}, at a cost of ${inr(c1)} each. A firm contract covers ${num(k)} of them at ${inr(firm)} each. The market price is ${inr(open)}. Delivery costs the company ${inr(s)} a pump in every case.\n(ii) Steel for making pumps: ${num(kg)} kg, at a cost of ${inr(c2)} a kg. It could now be bought at ${inr(r2)} a kg. The pumps to be made from it are expected to sell ${pays ? 'above' : 'below'} their cost.\n(iii) A machine in progress: cost so far ${inr(spent)}. It will take ${inr(more)} to finish it, and it will sell for ${inr(sale)}. An agent will get ${agent}% of the price.\n(iv) Spare parts for resale: cost ${inr(c4)}, net realisable value ${inr(n4)}.\n\nPrepare a statement of the value of the closing stock, and find the correct profit before tax.`,
    },
    conventions: ['The four lots are not similar to one another. If steel has to be written down, its buying price is the best measure of net realisable value.', 'Ind AS 2 and AS 2 lead to the same figures here.'],
    checkpoints: [
      money('goods', '(i) Finished pumps', goods, 'Two parts, each with a price of its own. Delivery comes off the price.'),
      money('material', '(ii) Steel', material, 'Look at the pumps that will be made from it.'),
      money('wip', '(iii) Machine in progress', wip, 'Take the cost to finish and the commission off the price.'),
      money('total', 'Closing stock', total, 'Add the four lots. The fourth stays at cost.', (o) => (o.goods ?? 0) + (o.material ?? 0) + (o.wip ?? 0) + c4),
      money('profit', 'Correct profit before tax', profit - (cost - total), 'Closing stock falls from cost to this value, and profit with it.', (o) => profit - cost + (o.total ?? 0)),
    ],
    answer: [
      {
        text: [
          '**1. Net realisable value of each lot**',
          `(i) Under the contract: ${num(firm)} − ${num(s)} = ${inr(firm - s)}, below the cost of ${inr(c1)}. The rest: ${num(open)} − ${num(s)} = ${inr(open - s)}, above cost.`,
          pays ? `(ii) The pumps will bring back their cost, so the steel stays at cost although its price has fallen.` : `(ii) The pumps will sell below cost, so the steel is written down to its buying price of ${inr(r2)}.`,
          `(iii) ${num(sale)} − ${num(more)} − ${agent}% of ${num(sale)} = ${inr(wip)}, below the cost of ${inr(spent)}.`,
          `(iv) ${inr(n4)} is above cost.`,
        ].join('\n'),
      },
      {
        text: '**2. Value of the stock**',
        tables: [
          working(`Closing stock of ${who} on 31 March 2027`, ['Lot', 'Cost ₹', 'Shown at ₹', 'Write-down ₹'], [
            [`(i) ${num(k)} pumps under the contract`, k * c1, k * (firm - s), k * (c1 - firm + s)],
            [`(i) ${num(held - k)} other pumps`, (held - k) * c1, (held - k) * c1, 0],
            ['(ii) Steel', kg * c2, material, kg * c2 - material],
            ['(iii) Machine in progress', spent, wip, spent - wip],
            ['(iv) Spare parts', c4, c4, 0],
            ['**Total**', cost, total, cost - total],
          ]),
        ],
      },
      {
        text: `**3. Profit**\nThe pumps are shown at ${inr(goods)} in all.`,
        tables: [statement('Profit before tax for 2026-27', [['Draft profit', profit], ['Less: Write-down of the closing stock', -(cost - total)], ['**Correct profit before tax**', profit - (cost - total)]])],
      },
    ],
    guide: [
      step(1, 'Pumps split into those under the contract and the rest'),
      step(1, `Pumps at ${inr(goods)}, after the cost of delivery`),
      step(1, pays ? 'Steel left at cost, with the reason' : 'Steel written down to its buying price, with the reason'),
      step(1, 'Cost to finish and commission taken off the price of the machine'),
      step(1, `Machine at ${inr(wip)}, and spare parts at cost`),
      step(1, `Closing stock of ${inr(total)} in a statement, lot by lot`),
      step(1, `Correct profit of ${inr(profit - (cost - total))}`),
    ],
    watch: [
      'Compare lot by lot. The total net realisable value may hide a loss.',
      'A fall in the price of a material is not a loss by itself. Ask what the finished goods will bring.',
      'The spare parts are not raised above cost, however good their price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [held, c1, k, firm, open, d] = [g(/pumps: ([\d,]+)/), g(/pumps: [\d,]+, at a cost of ₹ ([\d,]+)/), g(/covers ([\d,]+)/), g(/of them at ₹ ([\d,]+)/), g(/market price is ₹ ([\d,]+)/), g(/costs the company ₹ ([\d,]+)/)];
  const goods = k * Math.min(c1, firm - d) + (held - k) * Math.min(c1, open - d);
  const [kg, c2, r2] = [g(/making pumps: ([\d,]+)/), g(/kg, at a cost of ₹ ([\d,]+)/), g(/bought at ₹ ([\d,]+)/)];
  const material = kg * (s.prompt.text.includes('sell above their cost') ? c2 : r2);
  const [spent, more, sale] = [g(/so far ₹ ([\d,]+)/), g(/take ₹ ([\d,]+)/), g(/will sell for ₹ ([\d,]+)/)];
  const wip = Math.min(spent, sale * 0.95 - more);
  const total = goods + material + wip + Math.min(g(/resale: cost ₹ ([\d,]+)/), g(/net realisable value ₹ ([\d,]+)/));
  const cost = held * c1 + kg * c2 + spent + g(/resale: cost ₹ ([\d,]+)/);
  return agrees(s, { goods, material, wip, total, profit: g(/before tax of ₹ ([\d,]+)/) - cost + total });
}

export const itemsUnit = unitsFor('A84')(2, 'A mixed stock, lot by lot', 'Value of four lots, a statement, and the correct profit', { build, verify });
