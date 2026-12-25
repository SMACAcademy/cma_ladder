/** R15.d3: a firm has spare rupees for some months. Deposit at home, or deposit abroad with cover: result, yield in rupees, the forward bid at which both are equal, and an open deposit. */
import { fairForward, grown } from '@/engine/markets/forwardRates';
import { f6, monthsText, pct, rateFor, rupeeRate } from '@/generators/R/R15.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, SGD, USD, agrees, amount, drawQuote, fc, fc2, grab, inRupees, inr, near, p2, patient, pickTrader, plain, priceCheck, quotesOf, r4, rateCheck, step, typed, unitsFor, type Quote } from './R13.kit';

const term = (m: number) => (m === 12 ? 'one year' : monthsText(m));
const ten = (x: number) => Math.round(x * 10_000 + 1e-6);

function build(rng: Rng): DeskSheet | null {
  const abroad = rng.bool();
  const t = pickTrader(rng);
  const [c, m] = [rng.pick([USD, EUR, GBP, SGD]), rng.pick([3, 6, 12])];
  const part = m / 12;
  const [h, f] = [rupeeRate(rng, 0.25), rateFor(rng, c, 0.2)];
  const spot = drawQuote(rng, c, [0.05, 0.12]);
  const even = fairForward(spot.ask, h, f, part);
  const gap = (abroad ? 1 : -1) * rng.int(12, 48) * 0.0125;
  const bid = Math.round((even + gap) * 80) / 80;
  const forward: Quote = { bid, ask: Math.round((bid + rng.int(6, 12) * 0.0125) * 10_000) / 10_000 };
  const n = rng.int(2, 9) * 1_00_000;
  const sum = near(n * spot.ask);
  if (Math.abs(sum - n * spot.ask) > 1e-6) return null;
  const unsure = (x: number) => Math.abs(x - Math.floor(x) - 0.5) < 0.01;
  const home = near(sum * grown(h, part));
  const grownF = n * grown(f, part);
  const covered = near(grownF * forward.bid);
  const diff = covered - home;
  const yieldF = ((covered / sum - 1) / part) * 100;
  if (Math.abs(diff) < 12_000 || (diff > 0) !== abroad || yieldF < 1 || Math.abs(yieldF * 100 - Math.round(yieldF * 100)) > 0.4) return null;
  // The open deposit: the spot bid at the end that a colleague hopes for, and one that is as far below today's bid.
  const move = rng.pick([2, 2.5, 3, 4]);
  const later = Math.round(spot.bid * (1 - move / 100) * 80) / 80;
  const open = near(grownF * later);
  if ([sum * grown(h, part), grownF * forward.bid, grownF * later].some(unsure)) return null;
  const many = c.many;
  const cap = many.charAt(0).toUpperCase() + many.slice(1);
  return {
    prompt: {
      text: `${t.firm} does not need **${inr(sum)}** for ${term(m)}. The treasurer compares two safe places for the money:\n- a deposit in rupees at **${pct(h)}** a year,\n- a deposit in ${many} at **${pct(f)}** a year.\n\nThe bank quotes ${inRupees(c, spot)} for spot delivery, and ${inRupees(c, forward)} for delivery in ${term(m)}.\n\n(a) What does each place bring in rupees at the end, if the deposit in ${many} is covered by a forward sale on the first day?\n(b) Which yearly rate of interest in rupees does the covered deposit in ${many} give?\n(c) At which forward bid would both places bring the same?\n(d) A colleague says: “Leave the cover away. ${cap} always rise against the rupee.” What would come in if the bank paid only **₹ ${r4(later)}** for one ${c.one} at the end?\n(e) Advise the treasurer.`,
    },
    conventions: [`The quotations give the rupees for one ${c.one}. Bid and ask are the rates of the bank.`, 'Interest is simple, and a month is a twelfth of a year. There are no charges or taxes. Round to the nearest rupee, to two decimal places for per cent and to four for rates of exchange.'],
    checkpoints: [
      amount('home', 'End of the deposit in rupees', home, 'Capital and interest for the time.', undefined, 0.00001),
      amount('covered', `End of the covered deposit in ${many}`, covered, 'Buy at the ask, add interest, sell at the forward bid.', undefined, 0.00001),
      rateCheck('yield', 'Yearly rate of the covered deposit', yieldF, 'Growth over the time, brought to a year.', (o) => (((o.covered ?? 0) / sum - 1) / part) * 10_000, 1),
      priceCheck('even', 'Forward bid at which both are equal', even, `Spot ask × growth of the rupee ÷ growth of the ${c.one}.`),
      amount('open', 'End of the open deposit', open, `The same ${many}, at another rate.`, (o) => ((o.covered ?? 0) / forward.bid) * later, 0.00001),
    ],
    answer: [
      { text: `**(a) The two places**\nRupees: ${plain(sum)} × ${f6(grown(h, part))} = **${inr(home)}**\n${cap}: ${plain(sum)} ÷ ${r4(spot.ask)} = ${fc(c, n)}. With interest: × ${f6(grown(f, part))} = ${fc2(c, grownF)}. Sold forward: × ${r4(forward.bid)} = **${inr(covered)}**\nThe covered deposit brings ${inr(Math.abs(diff))} **${abroad ? 'more' : 'less'}**.` },
      { text: `**(b) Yearly rate in rupees**\n${plain(covered)} ÷ ${plain(sum)} − 1 = ${((covered / sum - 1) * 100).toLocaleString('en-IN', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}%${m === 12 ? '' : `. Times 12 ÷ ${m}`}: **${p2(yieldF)}** a year ${typed(Math.round(yieldF * 100 + 1e-7))}\nSo ${pct(f)} on ${many} have become ${p2(yieldF)} on rupees, against ${pct(h)} at home. The rest comes from the forward premium.` },
      { text: `**(c) Point of balance**\n${r4(spot.ask)} × ${f6(grown(h, part))} ÷ ${f6(grown(f, part))} = **${r4(even)}** ${typed(ten(even))}\nThe bank pays ${r4(forward.bid)}, which is ${abroad ? 'more' : 'less'}.` },
      { text: `**(d) Without cover**\n${fc2(c, grownF)} × ${r4(later)} = **${inr(open)}**. This is ${inr(home - open)} less than the deposit in rupees, and ${inr(Math.abs(sum - open))} ${open < sum ? 'less' : 'more'} than the capital itself.\n${cap} have risen over many years, but not in each year and not by a sure amount. The forward premium already contains the gap in interest.` },
      { text: `**(e) Advice**\n**${abroad ? `The covered deposit in ${many} is better` : 'The deposit in rupees is better'}**, by ${inr(Math.abs(diff))}. ${abroad ? 'Both places are equally certain, as the rate for the way back is fixed on the first day. The purchase, the deposit and the forward sale must be agreed at the same time, and the forward sale must cover the interest too.' : `The lower interest on ${many} is not made up by the forward premium. It would take a forward bid of more than ${r4(even)}.`}\nThe open deposit is **not** a third choice of the same kind: it is a bet on the rate. Money that the firm needs for its business in ${term(m)} should not carry such a risk. Before anything is signed, the treasurer should ask whether the rules allow the firm a deposit abroad, and what charges and taxes do to a difference of ${p2(Math.abs(yieldF - h))} a year.` },
    ],
    guide: [
      step(1, `Deposit in rupees: ${inr(home)}`),
      step(1, `Covered deposit: ${fc2(c, grownF)} sold forward for ${inr(covered)}`),
      step(1, `Yearly rate of ${p2(yieldF)}`),
      step(1, `Point of balance: ${r4(even)}`),
      step(1, `Open deposit: ${inr(open)}, a loss against the deposit in rupees`),
      step(1, `Advice: ${abroad ? 'covered deposit abroad' : 'deposit in rupees'}, with the difference`),
      step(1, 'Open deposit named as a bet, and rules, charges and taxes to be looked at'),
    ],
    watch: [
      'The firm buys at the spot ask and sells at the forward bid.',
      'Compare both places in the same currency and for the same time.',
      `Do not set ${pct(f)} on ${many} against ${pct(h)} on rupees without the forward rate.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [a, b] = quotesOf(s) as unknown as [Quote, Quote];
  const sum = grab(s, /not need \*\*₹ ([\d,]+\d)/);
  const months = /for one year\. The treasurer/.test(t) ? 12 : grab(s, /for (\d+) months\. The treasurer/);
  const [h, f] = [grab(s, /in rupees at \*\*([\d.]+)%/), grab(s, /- a deposit in (?!rupees)[^*]+\*\*([\d.]+)%/)];
  const [gh, gf] = [1200 + h * months, 1200 + f * months];
  const money = ((sum / a.ask) * gf) / 1200;
  const [home, covered] = [near((sum * gh) / 1200), near(money * b.bid)];
  return (s.answer[4]?.text ?? '').includes(covered > home ? 'The covered deposit' : 'The deposit in rupees is better')
    && agrees(s, { home, covered, yield: near(((covered / sum - 1) * 120_000) / months), even: near(((a.ask * gh) / gf) * 10_000), open: near(money * grab(s, /only \*\*₹ ([\d.]+\d)\*\*/)) });
}

export const surplusUnit = unitsFor('R15')(3, 'Spare rupees: at home or abroad?', 'A deposit in rupees against a covered deposit in another currency, the yield in rupees, the point of balance, an open deposit, and advice to the treasurer', { build: patient(build, 3000), verify });
