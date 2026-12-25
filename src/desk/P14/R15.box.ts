/** R15.d1, whole question: covered interest arbitrage with both sides of every rate. Fair rate, both directions step by step, the range without a gain, and what the deals do to the rates. */
import { borrowAbroad, borrowHome, fairForward, forwardBand, grown, type CarryMarket } from '@/engine/markets/forwardRates';
import { f6, monthsText, pct, rateFor, rupeeRate } from '@/generators/R/R15.shared';
import type { Rng } from '@/generators/rng';
import { roundTo } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, drawQuote, fc, fc2, grab, inRupees, inr, near, patient, pickBank, plain, priceCheck, quotesOf, r4, step, typed, unitsFor, type Quote } from './R13.kit';

const term = (m: number) => (m === 12 ? 'one year' : monthsText(m));
const ten = (x: number) => Math.round(x * 10_000 + 1e-6);

function build(rng: Rng): DeskSheet | null {
  const home = rng.bool();
  const [c, m] = [rng.pick([USD, USD, EUR, GBP]), rng.pick([3, 6, 12])];
  const t = m / 12;
  const [h, f] = [rupeeRate(rng, 0.5), rateFor(rng, c, 0.2)];
  const base = { spot: drawQuote(rng, c, [0.03, 0.08]), t, home: { deposit: h, loan: roundTo(h + rng.pick([0.2, 0.3, 0.4]), 2) }, foreign: { deposit: f, loan: roundTo(f + rng.pick([0.2, 0.3, 0.4]), 2) } };
  const band = forwardBand(base);
  const g = rng.int(16, 60) * 0.0125;
  const w = rng.int(4, 10) * 0.0125;
  const edge = home ? Math.ceil(band.high * 80) / 80 + g : Math.floor(band.low * 80) / 80 - g;
  const forward: Quote = home ? { bid: roundTo(edge, 4), ask: roundTo(edge + w, 4) } : { bid: roundTo(edge - w, 4), ask: roundTo(edge, 4) };
  const k: CarryMarket = { ...base, forward };
  const { spot } = k;
  const unsure = (x: number) => Math.abs(x - Math.floor(x) - 0.5) < 0.01;
  const n = rng.int(2, 10) * 1_00_000;
  // The same size of business both ways: n of the foreign currency, or the rupees that buy it.
  const sum = near(n * spot.ask);
  if (Math.abs(sum - n * spot.ask) > 1e-6) return null;
  const mid = (x: { loan: number; deposit: number }) => (x.loan + x.deposit) / 2;
  const fair = fairForward((spot.bid + spot.ask) / 2, mid(k.home), mid(k.foreign), t);
  const [gHome, gAbroad] = [near(borrowHome(sum, k)), near(borrowAbroad(n, k) * forward.ask)];
  const [gain, loss] = home ? [gHome, -gAbroad] : [gAbroad, -gHome];
  if (gain < 25_000 || loss < 25_000 || Math.abs(loss - gain) < 5_000) return null;
  const inA = n * grown(k.foreign.deposit, t);
  const owedA = near(sum * grown(k.home.loan, t));
  const getA = near(inA * forward.bid);
  const inB = near(n * spot.bid * grown(k.home.deposit, t));
  const owedF = n * grown(k.foreign.loan, t);
  const owedB = near(owedF * forward.ask);
  if ([borrowHome(sum, k), n * spot.bid * grown(k.home.deposit, t), owedF * forward.ask, borrowAbroad(n, k) * forward.ask, inA * forward.bid].some(unsure)) return null;
  // The printed steps must end at the printed gain and loss.
  if (getA - owedA !== gHome || inB - owedB !== gAbroad) return null;
  const bank = pickBank(rng);
  const cap = c.many.charAt(0).toUpperCase() + c.many.slice(1);
  const wayA = {
    head: ['Step', 'Working', 'Result'],
    rows: [
      [`1. Borrow rupees at ${pct(k.home.loan)}`, '', inr(sum)],
      [`2. Buy ${c.many} at the spot ask`, `÷ ${r4(spot.ask)}`, fc(c, n)],
      [`3. Lend them at ${pct(k.foreign.deposit)}`, `× ${f6(grown(k.foreign.deposit, t))}`, fc2(c, inA)],
      ['4. Sell this sum forward at the bid', `× ${r4(forward.bid)}`, inr(getA)],
      ['5. Pay back the loan', `${plain(sum)} × ${f6(grown(k.home.loan, t))}`, inr(owedA)],
      ['Left', '', `**${gHome < 0 ? '−' : ''}${inr(Math.abs(gHome))}**`],
    ],
  };
  const wayB = {
    head: ['Step', 'Working', 'Result'],
    rows: [
      [`1. Borrow ${c.many} at ${pct(k.foreign.loan)}`, '', fc(c, n)],
      ['2. Sell them at the spot bid', `× ${r4(spot.bid)}`, inr(near(n * spot.bid))],
      [`3. Lend the rupees at ${pct(k.home.deposit)}`, `× ${f6(grown(k.home.deposit, t))}`, inr(inB)],
      ['4. Buy forward at the ask what will be owed', `${fc2(c, owedF)} × ${r4(forward.ask)}`, inr(owedB)],
      ['Left', '', `**${gAbroad < 0 ? '−' : ''}${inr(Math.abs(gAbroad))}**`],
    ],
  };
  return {
    prompt: {
      text: `The money desk of ${bank} looks for a gain without risk between rupees and ${c.many}. Other banks quote for customers:\n- Spot: ${inRupees(c, spot)}\n- Delivery in ${term(m)}: ${inRupees(c, forward)}\n- Interest on loans for ${term(m)}: ${pct(k.home.loan)} on rupees, ${pct(k.foreign.loan)} on ${c.many}\n- Interest on deposits for ${term(m)}: ${pct(k.home.deposit)} on rupees, ${pct(k.foreign.deposit)} on ${c.many}\n\nThe desk may borrow either **${inr(sum)}** or **${fc(c, n)}**.\n\n(a) Work out the fair forward rate from the middle of each pair of rates. What does it let you expect?\n(b) Show step by step what is left if the desk borrows rupees.\n(c) Show step by step what is left in rupees if it borrows ${c.many}.\n(d) Between which forward rates does nobody gain in either direction? Show that the quotation lies outside this range.\n(e) Which deals should the desk make? How will they move the four markets, and why does the higher interest on rupees alone not decide the matter?`,
    },
    conventions: [
      `The quotations give the rupees for one ${c.one}. Bid and ask are the rates of the other banks, and the desk is their customer.`,
      'Interest rates are per cent a year. Interest is simple, and a month is a twelfth of a year. There are no charges.',
      'Do not round between the steps. Round rates to four decimal places and rupees to the nearest rupee.',
    ],
    checkpoints: [
      amount('get', 'Rupees from the forward sale in (b)', getA, 'Capital and interest are sold forward.', undefined, 0.00001),
      amount('one', `${home ? 'Gain' : 'Loss'} with a loan in rupees`, Math.abs(gHome), 'Take off the loan with its interest.', (o) => Math.abs((o.get ?? 0) - owedA), 0.0001),
      amount('owe', 'Cost of the forward purchase in (c)', owedB, `All ${c.many} that are owed, at the forward ask.`, undefined, 0.00001),
      amount('two', `${home ? 'Loss' : 'Gain'} with a loan in ${c.many}`, Math.abs(gAbroad), 'Rupees with interest, less the cost of what is owed.', (o) => Math.abs(inB - (o.owe ?? 0)), 0.0001),
      priceCheck('low', 'Lower end of the range', band.low, `Spot bid, deposit in rupees, loan in ${c.many}.`),
      priceCheck('high', 'Upper end of the range', band.high, `Spot ask, loan in rupees, deposit in ${c.many}.`),
    ],
    answer: [
      { text: `**(a) Fair forward rate**\nMiddle spot rate: ${((spot.bid + spot.ask) / 2).toLocaleString('en-IN', { maximumFractionDigits: 6 })}. Middle interest: ${pct(mid(k.home))} on rupees and ${pct(mid(k.foreign))} on ${c.many}.\nFair: ${((spot.bid + spot.ask) / 2).toLocaleString('en-IN', { maximumFractionDigits: 6 })} × ${f6(grown(mid(k.home), t))} ÷ ${f6(grown(mid(k.foreign), t))} = **${r4(fair)}**\nThe market quotes ${r4(forward.bid)} to ${r4(forward.ask)}. So ${c.many} are **${home ? 'dear' : 'cheap'} forward**. They should be ${home ? 'sold' : 'bought'} forward, and this fits a loan in ${home ? 'rupees' : c.many}.` },
      { text: `**(b) Loan in rupees**`, tables: [wayA] },
      { text: `**(c) Loan in ${c.many}**`, tables: [wayB] },
      { text: `**(d) Range without a gain**\nA loan in rupees pays above ${r4(spot.ask)} × ${f6(grown(k.home.loan, t))} ÷ ${f6(grown(k.foreign.deposit, t))} = **${r4(band.high)}** ${typed(ten(band.high))}\nA loan in ${c.many} pays below ${r4(spot.bid)} × ${f6(grown(k.home.deposit, t))} ÷ ${f6(grown(k.foreign.loan, t))} = **${r4(band.low)}** ${typed(ten(band.low))}\nThe forward ${home ? `bid of ${r4(forward.bid)} lies above the upper end` : `ask of ${r4(forward.ask)} lies below the lower end`}, so ${home ? 'a loan in rupees' : `a loan in ${c.many}`} gains.` },
      { text: `**(e) Advice**\n**The desk should borrow ${home ? 'rupees' : c.many}** and fix all four deals at the same moment. ${home ? `It borrows rupees, buys ${c.many} spot, lends them and sells capital and interest forward.` : `It borrows ${c.many}, sells them spot, lends the rupees and buys forward capital and interest of its debt.`} This leaves ${inr(gain)}. Charges of more than this sum would turn the advice round.\nIf many do the same, ${home ? `interest on rupees rises, ${c.many} become dearer spot, interest on ${c.many} falls and ${c.many} become cheaper forward` : `interest on ${c.many} rises, ${c.many} become cheaper spot, interest on rupees falls and ${c.many} become dearer forward`}. All four moves close the gap.\nRupees bring more interest, but ${c.many} cost more forward than spot. **Only interest and forward premium together** show where a gain lies. ${home ? `Here the premium pays more than the ${pct(roundTo(k.home.loan - k.foreign.deposit, 2))} by which the loan costs more than the deposit brings.` : `Here the premium eats up less than the ${pct(roundTo(k.home.deposit - k.foreign.loan, 2))} by which the deposit brings more than the loan costs.`}` },
    ],
    guide: [
      step(1, `Fair forward rate of about ${r4(fair)}, and ${c.many} found ${home ? 'dear' : 'cheap'} forward`),
      step(1, `Loan in rupees: ${fc(c, n)} bought at the ask, lent, and sold forward with the interest`),
      step(0.5, `Result of the loan in rupees: ${gHome < 0 ? 'loss' : 'gain'} of ${inr(Math.abs(gHome))}`),
      step(1, `Loan in ${c.many}: sold at the bid, rupees lent, the whole debt bought forward`),
      step(0.5, `Result of the loan in ${c.many}: ${gAbroad < 0 ? 'loss' : 'gain'} of ${inr(Math.abs(gAbroad))}`),
      step(1, `Range from ${r4(band.low)} to ${r4(band.high)}`),
      step(1, `Advice: borrow ${home ? 'rupees' : c.many}, all deals at once`),
      step(1, 'Moves of the four markets, and interest seen together with the premium'),
    ],
    watch: [
      'The desk is a customer: it buys at asks, sells at bids, borrows at the higher and lends at the lower rate.',
      `${cap} are dealt forward with their interest, not the capital alone.`,
      'Middle rates show the direction. Whether anything is left, only the real sides show.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [a, b] = quotesOf(s) as unknown as [Quote, Quote];
  const r = (what: string) => new RegExp(`${what} for [^:]+: ([\\d.]+)% on rupees, ([\\d.]+)% on`).exec(t) as RegExpExecArray;
  const months = /in one year:/.test(t) ? 12 : grab(s, /Delivery in (\d+) months/);
  const g = (x: string | number | undefined) => 1 + (Number(x) * months) / 1200;
  const [l, d] = [r('loans'), r('deposits')];
  const sum = grab(s, /either \*\*₹ ([\d,]+\d)/);
  const n = grab(s, /or \*\*\D+([\d,]+\d)\*\*/);
  const get = near((sum / a.ask) * g(d[2]) * b.bid);
  const one = near((sum / a.ask) * g(d[2]) * b.bid - sum * g(l[1]));
  const two = near(n * a.bid * g(d[1]) - n * g(l[2]) * b.ask);
  return one * two < 0 && (s.answer[4]?.text ?? '').includes(one > 0 ? 'should borrow rupees' : 'should borrow') && agrees(s, {
    get, owe: near(n * g(l[2]) * b.ask), one: Math.abs(one), two: Math.abs(two), low: near(((a.bid * g(d[1])) / g(l[2])) * 10_000), high: near(((a.ask * g(l[1])) / g(d[2])) * 10_000),
  });
}

export const boxUnit = wholeQuestion(unitsFor('R15')(1, 'A gain without risk between two currencies', 'Fair forward rate, a loan in rupees and a loan abroad step by step, the range without a gain, advice, and what the deals do to the rates', { build: patient(build, 1500), verify }));
