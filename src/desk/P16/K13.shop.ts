/** K13.d3: the trade chain. What the maker gets through shops, what it keeps when it sells on its own web page, and how many shop buyers move over. */
import type { Rng } from '@/generators/rng';
import { goods } from '@/generators/K/K12.shared';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, g] = [pickFirm(rng), rng.pick(goods)];
  const shop = rng.step(1000, 4000, 100);
  const r = rng.pick([20, 25, 30, 40]);
  const w = rng.pick([10, 12, 20, 25]);
  const toShop = (shop * (100 - r)) / 100;
  const maker = (toShop * 100) / (100 + w);
  const v = 10 * Math.round((maker * rng.pick([0.55, 0.6, 0.65, 0.7])) / 10);
  const less = rng.pick([5, 10, 15]);
  const web = (shop * (100 - less)) / 100;
  const carry = rng.step(60, 240, 20);
  const fixed = 50_000 * rng.int(6, 40);
  const sold = 100 * rng.int(20, 90);
  const move = rng.pick([20, 25, 30, 40, 50, 60]);
  const units = 1000 * rng.int(6, 20);
  const [cs, cw] = [maker - v, web - carry - v];
  const moved = (sold * move) / 100;
  const gain = sold * cw - moved * cs - fixed;
  const least = Math.ceil(fixed / (cw - (move / 100) * cs) - 1e-9);
  if (!clean(toShop, maker, cs, web, cw, moved, sold * cw, Math.abs(gain)) || cs < 80 || cw <= cs + 40 || moved > units / 2 || sold >= units - moved || Math.abs(gain) < 0.08 * fixed || Math.abs(least - sold) < 50) return null;
  const good = gain > 0;
  const quit = Math.floor(gain / cs);

  return {
    prompt: {
      text: `Shops sell the ${g.one} of ${firm} at ${inr(shop)}. A shop keeps a margin of ${r}% of this price. It buys from a wholesaler, who adds a mark-up of ${w}% on cost. The variable cost of the maker is ${inr(v)}, and ${num(units)} units a year are sold in this way.\n\nThe maker thinks of selling on a web page of its own as well, at ${less}% below the price in the shops. Packing, carriage and card fees would come to ${inr(carry)} a unit. The page, the staff who answer buyers and the returns would cost ${inr(fixed)} a year. It expects to sell ${num(sold)} units there. Of these, ${move}% would go to people who would otherwise have bought in a shop.\n\n(a) What does the maker get for a ${g.one} sold through the shops, and what does it contribute?\n(b) What does a unit sold on the web page contribute?\n(c) Find the yearly effect of the web page on profit, and the least number of web sales at which it pays.\n(d) Advise the maker. How may the traders react?`,
    },
    conventions: [`The part of web buyers who would have bought in a shop stays at ${move}% at any number of web sales.`, 'Round the least number up to the next whole unit. Leave tax out.'],
    checkpoints: [
      rupeeCheck('maker', 'Price that the maker gets through the shops', maker, 'Work back: first the margin of the shop, then the mark-up of the wholesaler.'),
      rupeeCheck('cs', 'Contribution of a unit sold through the shops', cs, 'Take the variable cost off what the maker gets.', (o) => (o.maker ?? 0) - v, 0),
      rupeeCheck('cw', 'Contribution of a unit sold on the web page', cw, 'Web price less variable cost, packing, carriage and fees.', undefined, 0),
      rupeeCheck('gain', 'Yearly gain or loss from the web page', Math.abs(gain), 'Some web sales only replace sales in shops. Take off what those would have brought.', (o) => Math.abs(sold * (o.cw ?? 0) - moved * (o.cs ?? 0) - fixed), 1),
      unitCheck('least', 'Least web sales a year', least, 'Divide the fixed cost by what a web sale adds on average, after the sales lost in shops.', (o) => Math.ceil(fixed / ((o.cw ?? 0) - (move / 100) * (o.cs ?? 0)) - 1e-9)),
    ],
    answer: [
      {
        text: `**(a) Through the shops**\nThe shop pays ${inr(shop)} × ${100 - r}% = ${inr(toShop)}. The wholesaler pays ${inr(toShop)} ÷ ${(100 + w) / 100} = **${inr(maker)}**. This is what the maker gets.\nContribution: ${inr(maker)} − ${inr(v)} = **${inr(cs)}**.\n**(b) On the web page**\nPrice: ${inr(shop)} × ${100 - less}% = ${inr(web)}. Contribution: ${inr(web)} − ${inr(v)} − ${inr(carry)} = **${inr(cw)}**.`,
      },
      {
        text: '**(c) Yearly effect**',
        tables: [
          statement('Effect of the web page on profit (₹)', ['Units', 'Per unit', 'Amount'], [
            ['Contribution of web sales', num(sold), cw, sold * cw],
            ['Contribution lost in shops', num(moved), cs, -moved * cs],
            ['Cost of the page, staff and returns', '–', '–', -fixed],
            [good ? '**Gain**' : '**Loss**', '–', '–', gain],
          ]),
        ],
      },
      {
        text: `The page brings **${good ? 'a gain' : 'a loss'} of ${inr(Math.abs(gain))}** a year.\nOn average a web sale adds ${inr(cw)} − ${move}% of ${inr(cs)} = ${inr(Math.round((cw - (move / 100) * cs) * 100) / 100)}. The page pays from ${inr(fixed)} ÷ this = **${num(least)}** web sales a year.`,
      },
      {
        text: `**(d) Advice**\n${good ? `On these figures the page pays, with ${num(sold - least)} sales to spare.` : `On these figures the page does not pay. It would need ${num(least - sold)} more sales a year.`} It should not be judged by the ${inr(cw - cs)} that a web sale brings more than a sale in a shop, since most of its cost is fixed and ${move}% of its buyers are old ones.\n**The traders** will see their own product ${less}% cheaper on the maker’s page. Some may ask for better terms, hide the ${g.one} on the back shelf, or stop selling it. ${!good || quit <= 0 ? 'Each unit lost in this way makes the result worse.' : quit < units - moved ? `If ${num(quit + 1)} units a year were lost in this way, the gain would be gone.` : `Each unit lost costs ${inr(cs)}. Even if the shops stopped altogether, the ${num(units - moved)} units that they still sell would cost less than the gain, but the maker would then rest on the page alone.`}\n${good ? 'The maker could start' : 'If the maker still wants to try, it could start'} with a model that shops do not carry, or sell at the shop price and offer something else, such as a longer warranty. Then the two ways to the buyer do not fight each other.`,
      },
    ],
    guide: [
      step(1, `Works back to ${inr(maker)}: margin on the selling price, mark-up on cost`),
      step(1, `Contribution of ${inr(cs)} and ${inr(cw)}`),
      step(1, 'Takes off the contribution of buyers who move over from the shops'),
      step(1, `Yearly ${good ? 'gain' : 'loss'} of ${inr(Math.abs(gain))}`),
      step(1, `Least web sales of ${num(least)}`),
      step(1, 'Advice that rests on the figures'),
      step(1, 'Names a likely reaction of the traders, and a way to soften it'),
    ],
    watch: [
      'The mark-up of the wholesaler was added to a lower price. Divide by it, and do not take the same percentage off.',
      'A web sale to an old buyer adds only the difference between the two contributions.',
      'Do not leave the traders out of the advice. They still sell most of the units.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [shop, r, w, v, less, carry, fixed, sold, move] = [q(/ at ₹ ([\d,]+)\. A shop/), q(/margin of (\d+)%/), q(/mark-up of (\d+)%/), q(/maker is ₹ ([\d,]+)/), q(/at (\d+)% below/), q(/come to ₹ ([\d,]+)/), q(/would cost ₹ ([\d,]+) a year/), q(/sell ([\d,]+) units there/), q(/Of these, (\d+)%/)];
  const maker = (shop * (100 - r)) / (100 + w);
  const cw = (shop * (100 - less)) / 100 - v - carry;
  // New buyers bring the whole web contribution, old ones only the difference.
  const adds = (n: number) => (n * (100 - move) * cw) / 100 + (n * move * (cw - maker + v)) / 100 - fixed;
  let least = Math.max(0, Math.floor((fixed / (adds(1) + fixed)) * 0.9));
  while (adds(least) < -1e-6) least += 1;
  return agrees(s, { maker, cs: maker - v, cw, gain: Math.abs(adds(sold)), least });
}

export const shopUnit = unitsFor('K13')(3, 'Through the shops or on a web page', 'Maker’s price through the trade chain, contribution of both ways to sell, yearly effect, least sales, and the traders', { build, verify });
