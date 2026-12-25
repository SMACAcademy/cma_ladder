/** V20.d3: a rights issue. Price after it, value of a right, three choices of one holder, the profit that the new money has to earn, and a remark on the discount. */
import { priceAfterRights } from '@/engine/investment/firmValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, cr, crore, dec, grab, inCrore, patient, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Meghdoot Umbrellas Ltd', use: 'a plant for raincoats', holder: 'A schoolteacher' },
  { firm: 'Gomti Pumps Ltd', use: 'pumps that run on sunlight', holder: 'A shopkeeper' },
  { firm: 'Sharada Pens Ltd', use: 'a line of drawing tablets', holder: 'A retired postmaster' },
  { firm: 'Ashwa Cycles Ltd', use: 'a works for electric cycles', holder: 'A nurse' },
  { firm: 'Malhar Fans Ltd', use: 'motors that save power', holder: 'A bus driver' },
] as const;
const WORDS = ['', 'one', 'two', 'three', 'four', 'five'];

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const held = rng.pick([2, 3, 4, 5]);
  const right = rng.int(6, 40);
  const issue = rng.step(80, 480, 10);
  const price = issue + right * (held + 1);
  const after = priceAfterRights(price, held, 1, issue);
  const lot = held * rng.step(40, 200, 20);
  const shares = held * rng.pick([1, 2, 3, 4]);
  const fresh = shares / held;
  const m = rng.pick([10, 12, 15, 16, 18, 20, 24]);
  const eps = price / m;
  const raised = fresh * issue;
  const extra = tidy(fresh * eps);
  const need = (extra / raised) * 100;
  const plan = rng.int(5, 16);
  const cut = 1 - issue / price;
  if (price % 5 !== 0 || tidy(eps * 2) % 1 !== 0 || extra % 1 !== 0 || extra < 5 || cut < 0.15 || cut > 0.45 || Math.abs(plan - need) < 1 || lot < 100 || need > 15) return null;
  const take = lot / held;
  const sale = lot * right;
  const profit = tidy(shares * eps);
  const later = tidy(profit + (raised * plan) / 100);
  const newEps = later / (shares + fresh);
  const good = plan > need;
  const pocket = 200_000;
  return {
    prompt: {
      text: `${c.firm} has ${shares} crore shares, which trade at ${inr(price)}. It earns ${price % m === 0 ? inr(eps) : `₹ ${dec(eps, 2)}`} a share. It now offers one new share for every ${WORDS[held]} held, at ${inr(issue)}, to pay for ${c.use}. The rights can be sold on the exchange. The new money is expected to earn ${plan}% a year after tax.\n\n(a) Work out the theoretical price after the issue and the value of the right on one old share.\n(b) ${c.holder} owns ${lot} shares and has ${inr(pocket)} in the bank. Show what this holder owns if all rights are used, if all are sold, and if they lapse.\n(c) How much does the company raise? How much more profit is needed so that earnings per share do not fall? Will the plan reach this?\n(d) A newspaper writes: “A gift of ${inr(price - issue)} for each new share!” Comment.\n(e) What should a holder think about before choosing between using and selling the rights?`,
    },
    conventions: ['All rights are used by someone, and the price moves to its theoretical value.', 'Ignore the costs of the issue and of selling the rights.'],
    checkpoints: [
      amount('after', 'Theoretical price after the issue', after, `Look at one who holds ${WORDS[held]} shares and buys one more.`),
      amount('right', 'Value of the right on one old share', right, 'What does an old share lose when the right leaves it?', (o) => price - (o.after ?? 0)),
      amount('sale', 'Cash from selling all the rights', sale, 'Each old share carries one right.', (o) => lot * (o.right ?? 0)),
      inCrore('raised', 'Money raised by the company', raised, 'How many new shares are there in all?'),
      inCrore('extra', 'Further profit needed', extra, 'Each new share has to earn as much as an old one does now.'),
    ],
    answer: [
      { text: `**(a) Price and right**\n(${held} × ${inr(price)} + ${inr(issue)}) ÷ ${held + 1} = **${inr(after)}**. Value of the right: ${inr(price)} − ${inr(after)} = **${inr(right)}**.` },
      {
        text: '**(b) Three choices**',
        tables: [{
          head: ['Line', 'Uses all rights', 'Sells all rights', 'Lets them lapse'],
          rows: [
            ['Shares after the issue', cr(lot + take), cr(lot), cr(lot)],
            [`Their value at ${inr(after)}`, inr((lot + take) * after), inr(lot * after), inr(lot * after)],
            ['Cash', inr(pocket - take * issue), inr(pocket + sale), inr(pocket)],
            ['**Together**', `**${inr((lot + take) * after + pocket - take * issue)}**`, `**${inr(lot * after + pocket + sale)}**`, `**${inr(lot * after + pocket)}**`],
          ],
        }],
      },
      { text: `Before the issue, the holder owned ${lot} × ${inr(price)} + ${inr(pocket)} = ${inr(lot * price + pocket)}. Using and selling the rights leave this sum as it was. The sale brings ${lot} × ${inr(right)} = **${inr(sale)}**. If the rights lapse, just this sum is lost.` },
      { text: `**(c) The company**\nNew shares: ${shares} crore ÷ ${held} = ${fresh} crore. Money raised: ${fresh} × ${inr(issue)} = **${crore(raised)}**.\nEach new share has to earn ₹ ${dec(eps, 2)}: ${fresh} × ${dec(eps, 2)} = **${crore(extra)}** more profit, or ${dec(need, 1)}% on the new money. The plan expects ${plan}%, or ${crore((raised * plan) / 100)}. ${good ? 'This is enough' : 'This is not enough'}: earnings per share would be (${cr(profit)} + ${cr((raised * plan) / 100)}) ÷ ${shares + fresh} = ₹ ${dec(newEps, 2)}, against ₹ ${dec(eps, 2)} now.${good ? '' : ' Lower earnings per share are no proof of a bad plan, though. The issue price lies below the market price, and this alone spreads the profit over more shares.'}` },
      { text: `**(d) No gift**\nThe new share costs ${inr(issue)} and is worth ${inr(after)} afterwards, a gain of ${inr(after - issue)}. But each of the ${WORDS[held]} old shares loses ${inr(right)}, which is the same sum. A lower issue price would make the right worth more and the shares worth less. What counts is whether the new money earns more than holders require.` },
      { text: '**(e) Before choosing**\nBoth ways are worth the same on the day. The question is whether the holder wants to put more money into this one company. Points to weigh are the plan and its return, the cash that the holder needs for other things, how much of all savings would lie in one share, and the smaller part of the company that is left after a sale of the rights. Only doing nothing costs money.' },
    ],
    guide: [
      step(1, `Price after the issue of ${inr(after)} and value of a right of ${inr(right)}`),
      step(1, 'Using and selling the rights shown to leave the holder as rich as before'),
      step(1, `Loss of ${inr(sale)} if the rights lapse`),
      step(1, `${crore(raised)} raised, and ${crore(extra)} more profit needed`),
      step(1, `Plan of ${plan}% set against the ${dec(need, 1)}% needed, with a clear result`),
      step(1, `“Gift” refuted: old shares lose what the new one gains`),
      step(1, 'Two or more sensible points for the choice, without advice to buy or sell'),
    ],
    watch: [
      `The right belongs to an old share. It takes ${WORDS[held]} rights to buy one new share.`,
      'Value all shares at the price after the issue, the old ones too.',
      'Take the money paid for new shares off the cash of the holder.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const held = WORDS.indexOf(/every (\w+) held/.exec(s.prompt.text)?.[1] ?? '');
  const [shares, price, eps, issue, plan, lot] = [grab(s, /has (\d+) crore shares/), grab(s, /trade at ₹ ([\d,]+)/), Number(/earns ₹ ([\d.]+) a share/.exec(s.prompt.text)?.[1]), grab(s, /held, at ₹ ([\d,]+)/), grab(s, /earn (\d+)% a year/), grab(s, /owns ([\d,]+) shares/)];
  const right = (price - issue) / (held + 1);
  const raised = (shares / held) * issue;
  const extra = tidy((shares / held) * eps);
  return (s.answer[3]?.text ?? '').includes(raised * plan > 100 * extra ? 'This is enough' : 'This is not enough') && s.guide.length === 7
    && agrees(s, { after: price - right, right, sale: lot * right, raised, extra });
}

export const rightsUnit = unitsFor('V20')(3, 'One new share for some old ones', 'Price after a rights issue, value of a right, three choices of a holder, profit needed on the new money, and a headline', { build: patient(build, 5000), verify });
