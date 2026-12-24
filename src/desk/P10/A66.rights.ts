/** A66.d2: the price after a rights issue, the value of a right, and the wealth of a holder under three choices. */
import { rightsValue } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inText, money, pickCompany, pickPerson, sharesInText, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A66');
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'] as const;

function build(rng: Rng): DeskSheet | null {
  const [held, fresh] = rng.pick([[4, 1], [3, 1], [5, 1], [3, 2], [5, 2], [2, 1]] as const);
  const k = rng.int(3, 12);
  const price = 5 * rng.int(8, 40);
  const market = price + k * (held + fresh);
  const v = rightsValue({ held, fresh, market, price });
  const lots = 20 * rng.int(4, 25);
  const [mine, offered] = [lots * held, lots * fresh];
  const old = 10_000 * held * rng.int(2, 8);
  const issued = (old / held) * fresh;
  const before = mine * market;
  const paid = offered * price;
  const sale = offered * v.perFreshShare;
  const loss = mine * v.perShareHeld;
  const takes = (mine + offered) * v.exRights;
  if (!clean(v.exRights, v.perFreshShare, sale) || Math.abs(v.exRights - v.perFreshShare) < 1) return null;
  const [company, who] = [pickCompany(rng), pickPerson(rng)];
  return {
    prompt: {
      text: `${company} has ${num(old)} equity shares, which sell at ${inr(market)} each with the right to a new issue attached. It makes a rights issue of ${WORDS[fresh]} new share${fresh > 1 ? 's' : ''} for every ${WORDS[held]} held, at ${inr(price)} each.\n\n${who} holds ${num(mine)} shares.\n\n(a) Work out the theoretical price of a share after the issue, and the value of the right to one new share.\n(b) Show the effect on ${who}, in shares and cash together, of taking up all the new shares, of selling all the rights, and of doing nothing.\n(c) Advise ${who}, who has no spare cash.`,
    },
    conventions: ['All shares offered are taken up in the end, by the holders or by those who buy the rights.', 'Rights are sold at their theoretical value: the price after the issue less the price of a rights share. Leave out tax and dealing costs.'],
    checkpoints: [
      { ...money('ex', 'Theoretical price after the issue', v.exRights, `Take ${held} old shares and ${fresh} new together, and divide by ${held + fresh}.`), tolerance: 0.4 },
      { ...money('right', 'Value of the right to one new share', v.perFreshShare, 'What a buyer of the right saves on one new share.', (own) => (own.ex ?? 0) - price), tolerance: 0.4 },
      money('sale', `Received by ${who} if all the rights are sold`, sale, `First find the number of new shares that ${who} may take.`, (own) => offered * (own.right ?? 0)),
      money('nothing', `Lost by ${who} if nothing is done`, loss, 'The fall in the price, on all the shares held.', (own) => mine * (market - (own.ex ?? 0))),
    ],
    answer: [
      {
        text: [
          `**(a)** Price after the issue: (${held} × ${num(market)} + ${fresh} × ${num(price)}) ÷ ${held + fresh} = ${num(held * market + fresh * price)} ÷ ${held + fresh} = ${inr(v.exRights)}.`,
          `Check with the whole company: (${num(old)} × ${num(market)} + ${num(issued)} × ${num(price)}) ÷ ${num(old + issued)} = ${inr(v.exRights)}.`,
          `Right to one new share: ${num(v.exRights)} − ${num(price)} = ${inr(v.perFreshShare)}. For one share held: ${num(market)} − ${num(v.exRights)} = ${inr(v.perShareHeld)}.`,
        ].join('\n'),
      },
      {
        text: `**(b)** ${who} may take ${num(mine)} × ${fresh} ÷ ${held} = ${num(offered)} new shares, for ${inr(paid)}. Before the issue the shares are worth ${num(mine)} × ${num(market)} = ${inr(before)}.`,
        tables: [
          statement(`Position of ${who}`, [
            ['Shares held after', num(mine + offered), num(mine), num(mine)],
            [`Value at ${inr(v.exRights)}`, takes, mine * v.exRights, mine * v.exRights],
            ['Cash paid for new shares', -paid, 0, 0],
            ['Cash received for rights', 0, sale, 0],
            ['**Shares and cash after**', takes - paid, mine * v.exRights + sale, mine * v.exRights],
            ['Before the issue', before, before, before],
            ['**Loss**', 0, 0, -loss],
          ], ['Takes all', 'Sells all', 'Does nothing']),
        ],
      },
      { text: `**(c)** ${who} should sell the rights and receive ${inr(sale)}. This makes up exactly for the fall in the price of the shares held. If nothing is done, ${inr(loss)} is lost, since others then gain from the low price of the new shares.` },
    ],
    guide: [
      step(1, 'Old value and new money added, and divided by all the shares'),
      step(0.5, `Price after the issue: ${inr(v.exRights)}`),
      step(1, `Right to one new share: ${inr(v.perFreshShare)}`),
      step(1, `Taking up all: ${num(offered)} new shares for ${inr(paid)}, and no gain or loss`),
      step(1, `Selling all: ${inr(sale)} received, and no gain or loss`),
      step(1, `Doing nothing: a loss of ${inr(loss)}`),
      step(0.5, 'The three choices set against the same value before the issue'),
      step(1, 'Advice to sell the rights, with the reason'),
    ],
    watch: [
      'Do not value the right at the market price before the issue. The buyer gets a share at the lower price after it.',
      'A rights share looks cheap, but the holder who takes it gains nothing in theory: the old shares fall in price.',
      `${who} has a right to ${num(offered)} new shares, not to ${num(mine)}.`,
    ],
  };
}

export const rightsUnit = unitOf(2, 'What a right is worth to a holder', 'Price after the issue, value of a right, and three choices compared', {
  build,
  verify(s) {
    const [, mine = NaN] = sharesInText(s);
    const [market = NaN, price = NaN] = inText(s);
    const m = /issue of (\w+) new shares? for every (\w+) held/.exec(s.prompt.text);
    const x = (WORDS as readonly string[]).indexOf(m?.[1] ?? '') / (WORDS as readonly string[]).indexOf(m?.[2] ?? '');
    const ex = Math.round(((market + x * price) / (1 + x)) * 1e6) / 1e6;
    const fall = Math.round(mine * (market - ex));
    return agrees(s, { ex, right: ex - price, sale: fall, nothing: fall });
  },
});
