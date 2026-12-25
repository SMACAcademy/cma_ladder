/** R06.d2: one period. A bank writes calls that are not traded, values them in two ways and covers them exactly. */
import type { Rng } from '@/generators/rng';
import { copyOf } from '@/engine/markets/optionModels';
import { movesText, pickStep, q as chance, ratePct } from '@/generators/R/R06.shared';
import { p2, tidyTo } from './R06.kit';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, patient, pickPerson, pickShare } from './R04.kit';

function build(rng: Rng): DeskSheet | null {
  const s = rng.pick([200, 300, 400, 500, 600, 800]);
  const m = pickStep(rng);
  const kind = rng.pick(['call', 'put'] as const);
  const [hi, lo] = [tidyTo(s * m.up), tidyTo(s * m.down)];
  const n = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
  const k = tidyTo(kind === 'call' ? hi - n * (hi - lo) : lo + n * (hi - lo));
  if (![hi, lo, k].every(Number.isInteger) || Math.abs(chance(m) - 0.5) < 0.01) return null;
  const [a, b] = kind === 'call' ? [hi - k, 0] : [0, k - lo];
  const lot = rng.pick([1000, 2000, 4000]);
  const c = copyOf(s, m, a, b);
  const q = chance(m);
  const [shares, lent, value] = [c.shares * lot, c.lent * lot, c.value * lot];
  const margin = rng.pick([2, 3, 4]);
  const price = Math.round(c.value) + margin;
  const extra = (price * lot - value) * m.growth;
  const view = rng.pick([60, 65, 70, 75]);
  if (c.value < 5 || !Number.isInteger(tidyTo(shares)) || price * lot - value < 1000) return null;
  const [firm, who] = [pickShare(rng), pickPerson(rng)];
  const call = kind === 'call';
  const [owed, cover] = [[a * lot, b * lot], [shares * hi, shares * lo]] as [[number, number], [number, number]];
  const money = -lent * m.growth;
  const row = (name: string, x: number, y: number) => [name, cell(Math.round(x)), cell(Math.round(y))];
  return {
    prompt: {
      text: `A client asks a bank for ${num(lot)} European ${kind}s on the share of ${firm} with an exercise price of ${inr(k)}, ending in three months. No such option is traded. The share costs ${inr(s)}. ${who}, who has to name a price, assumes that in three months it can only ${movesText(m)}. The risk-free rate is ${ratePct(m)}% for the three months.\n\n(a) How many shares and how much money ${call ? 'borrowed' : 'lent'} copy all ${num(lot)} ${kind}s? What are the ${kind}s worth?\n(b) Find the value of one ${kind} again with risk-neutral chances.\n(c) The client pays ${inr(price)} for each ${kind}. The bank covers itself with the copy and lends what is left over. Show that its result in three months is the same in both cases.\n(d) A colleague is ${view}% sure that the share will ${call ? 'rise' : 'fall'}, and says that the bank should therefore ask for more. Comment, and name one weak point of the cover in real life.`,
    },
    conventions: ['No dividend is due. The share can also be sold short. Ignore margin, tax and dealing costs.', 'Round amounts for all options to whole rupees at the end.'],
    checkpoints: [
      amount('shares', `Shares ${call ? 'bought' : 'sold short'} for the copy, taken as a plain number`, tidyTo(Math.abs(shares)), 'Difference of the two pay-offs over the difference of the two prices, times all options.'),
      amount('money', `Money ${call ? 'borrowed' : 'lent'} today`, Math.round(Math.abs(lent)), call ? 'After a fall the calls are worth nothing. So the shares have to repay the loan.' : 'After a rise the puts are worth nothing. So the money lent has to buy back the shares.', (own) => ((own.shares ?? 0) * (call ? lo : hi)) / m.growth, 0.002),
      amount('value', `Value of all ${kind}s`, Math.round(value), call ? 'Cost of the shares less the loan.' : 'Money lent less what the short sale brings in.', (own) => (call ? 1 : -1) * ((own.shares ?? 0) * s - (own.money ?? 0)), 0.004),
      amount('extra', 'Result of the bank in three months', Math.round(extra), 'What the client pays above the value is lent until then.', (own) => (price * lot - (own.value ?? 0)) * m.growth, 0.004),
    ],
    answer: [
      { text: `**(a) Copy**\nIn three months the share costs ${inr(hi)} or ${inr(lo)}. One ${kind} then pays ${inr(a)} or ${inr(b)}.\nShares for one ${kind}: ${call ? a : `−${b}`} ÷ (${num(hi)} − ${num(lo)}) = ${call ? '' : '−'}${tidyTo(Math.abs(c.shares))}. For all: **${num(tidyTo(Math.abs(shares)))} shares ${call ? 'bought' : 'sold short'}**.\n${call ? `After a fall they bring ${num(tidyTo(shares))} × ${num(lo)} = ${inr(shares * lo)}. This repays a loan of ${num(shares * lo)} ÷ ${m.growth} = **${inr(Math.round(-lent))}**.\nValue: ${num(tidyTo(shares))} × ${s} − ${num(Math.round(-lent))} = **${inr(Math.round(value))}**, or ${p2(c.value)} a call.` : `After a rise they cost ${num(tidyTo(-shares))} × ${num(hi)} = ${inr(-shares * hi)} to buy back. So ${num(-shares * hi)} ÷ ${m.growth} = **${inr(Math.round(lent))}** has to be lent.\nValue: ${num(Math.round(lent))} − ${num(tidyTo(-shares))} × ${s} = **${inr(Math.round(value))}**, or ${p2(c.value)} a put.`}` },
      { text: `**(b) Risk-neutral chances**\nRise: (${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = ${tidyTo(q)}. Fall: ${tidyTo(1 - q)}.\nValue: ${call ? tidyTo(q) : tidyTo(1 - q)} × ${call ? a : b} ÷ ${m.growth} = **${p2(c.value)}**, as in (a).` },
      {
        text: `**(c) The bank in three months**\nReceived ${price} × ${num(lot)} = ${inr(price * lot)}. After the cost of the copy ${num(price * lot)} − ${num(Math.round(value))} = ${inr(Math.round(price * lot - value))} is left over and lent.`,
        tables: [{ caption: 'Cash flows in three months (₹)', head: ['', `Share at ${num(hi)}`, `Share at ${num(lo)}`], rows: [row(call ? 'Shares sold' : 'Shares bought back', cover[0], cover[1]), row(call ? 'Loan repaid' : 'Money lent comes back', -money, -money), row(`Paid to the client`, -owed[0], -owed[1]), row('Money left over, with interest', extra, extra), row('Result', extra, extra)] }],
      },
      { text: `The bank has **${inr(Math.round(extra))}** in both cases.` },
      { text: `**(d) Comment**\n**The view does not change the value.** The copy costs ${p2(c.value)} for each ${kind}, however likely a ${call ? 'rise' : 'fall'} may be. The covered bank has the same result in both cases, so it has no use for a view. If the colleague is right, the market should price the share differently, and only a new share price would change the value.\n**Weak point:** real shares do not have just two possible prices. The copy has to be adjusted often, each time with dealing costs, and it fails if the price jumps. ${call ? 'The bank may also have to pay more than the risk-free rate for its loan.' : 'The shares for the short sale must also be found and borrowed.'} This is why the bank asks for more than the value.` },
    ],
    guide: [
      step(1, 'Two prices, two pay-offs, and the number of shares for one option'),
      step(1, `Shares and money for the whole copy: ${inr(Math.round(Math.abs(lent)))}`),
      step(1, `Value of all options: ${inr(Math.round(value))}`),
      step(1, 'Risk-neutral chance and the same value'),
      step(1, `Flows in both cases, result ${inr(Math.round(extra))} each time`),
      step(1, 'Real chances do not matter for a covered bank'),
      step(1, 'A weak point named and explained'),
    ],
    watch: [
      call ? 'The loan is what the shares bring after a fall, discounted. Do not leave out the discounting.' : 'A put is copied by a short sale. The number of shares has a minus sign.',
      `The chance of ${view}% is there to lead you astray. It belongs in no calculation.`,
      'Both columns of the table must end with the same sum. If they do not, look for a wrong sign.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const call = /European calls/.test(t);
  const [lot, k, spot, price] = [grab(s, /bank for ([\d,]+) European/), grab(s, /exercise price of ₹ ([\d,]+), ending/), grab(s, /share costs ₹ ([\d,]+)\./), grab(s, /client pays ₹ ([\d,]+) for/)];
  const [u, d, g] = [1 + grab(s, /rise by ([\d.]+)%/) / 100, 1 - grab(s, /fall by ([\d.]+)%/) / 100, 1 + grab(s, /rate is ([\d.]+)%/) / 100];
  const pay = (x: number) => Math.max(0, call ? x - k : k - x);
  const p = (g - d) / (u - d);
  const value = ((p * pay(spot * u) + (1 - p) * pay(spot * d)) / g) * lot;
  const shares = Math.abs((pay(spot * u) - pay(spot * d)) / (spot * (u - d))) * lot;
  const last = s.answer[2]?.tables?.[0]?.rows.at(-1);
  return last !== undefined && last[1] === last[2] && agrees(s, { shares, money: Math.round(Math.abs(shares * spot + (call ? -1 : 1) * value)), value: Math.round(value), extra: Math.round((price * lot - value) * g) });
}
export const onceUnit = unitsFor('R06')(2, 'An option that nobody trades', 'Copy with shares and a loan, value by risk-neutral chances, and a bank that covers itself', { build: patient(build, 1500), verify });
