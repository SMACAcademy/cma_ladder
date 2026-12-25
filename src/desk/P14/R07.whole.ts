/** R07.d1: the whole model for a call and a put, a comparison with the market, implied volatility, and what follows from the gap. */
import type { Rng } from '@/generators/rng';
import { modelValue } from '@/engine/markets/optionModels';
import { AREAS, LEFT_NOTE, LINE, clear, factorText, fourRows, halfText, lnText, pickTerms, r2, ratesText, rootText, s4, smooth, termsOf } from '@/generators/R/R07.shared';
import { f4 } from '@/generators/R/R04.shared';
import { toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, grab, p2, patient, pickPerson, pickShare, plainNumber, rowsIn } from './R04.kit';

const two = (x: number): string => p2(x).replace('₹ ', '');
const NEWS = ['The firm will publish its results of the year before the options end', 'A court will rule on a large claim against the firm before the options end', 'The regulator will decide on a merger of the firm before the options end'] as const;

function build(rng: Rng): DeskSheet | null {
  const t = pickTerms(rng, [-40, -20, 20, 40]);
  if (t === null || t.months === 12 || !clear(t.d1) || !clear(t.d2)) return null;
  const n = rng.pick([1000, 2000]);
  const [n1, n2] = [smooth(t.d1), smooth(t.d2)];
  const pv = t.strike * t.factor;
  const call = t.spot * n1 - pv * n2;
  const put = call + pv - t.spot;
  const higher = t.vol + 5;
  const upper = r2(modelValue('call', { spot: t.spot, strike: t.strike, years: t.years, ratePct: t.ratePct, volatilityPct: higher }));
  const part = rng.pick([0.4, 0.6, 0.8, 1.2, 1.4]);
  const quote = Math.round((call + part * (upper - call)) * 2) / 2;
  const share = (quote - call) / (upper - call);
  const implied = t.vol + share * 5;
  const gap = quote - call;
  if (put < 10 || call < 15 || gap < 2.5 || Math.abs(((implied * 10) % 1) - 0.5) < 0.1) return null;
  const [firm, who] = [pickShare(rng), pickPerson(rng)];
  // Half a rupee would leave the rounding open.
  if ([call * n, put * n, (quote - call) * n].some((v) => Math.abs((Math.abs(v) % 1) - 0.5) < 1e-5)) return null;
  const [callAll, putAll] = [Math.round(call * n), Math.round(put * n)];
  const extra = Math.round(quote * n - call * n);
  const areaText = (name: string, d: number, a: number) => {
    const rows = fourRows(t.d1, t.d2).rows;
    const i = rows.findIndex((r) => Number(r[0]) > Math.abs(d));
    const [lo, hi] = [rows[i - 1] as string[], rows[i] as string[]];
    const inner = `${lo[1]} + ${toDecimals((Math.abs(d) - Number(lo[0])) * 100, 2)} × (${hi[1]} − ${lo[1]})`;
    return d < 0 ? `N(${name}) = 1 − [${inner}] = **${f4(a)}**` : `N(${name}) = ${inner} = **${f4(a)}**`;
  };
  return {
    prompt: {
      text: `The share of ${firm} costs ${inr(t.spot)}. ${who} looks at European options on it with an exercise price of ${inr(t.strike)} that end in ${t.months} months. ${ratesText(t).replace('The volatility is', 'From past prices, volatility is')} No dividend is due. Given: ${lnText(t)}${rootText(t)}. ${factorText(t)}.\n\n(a) Work out d1 and d2 of the Black-Scholes model.\n(b) Find N(d1) and N(d2) from the table.\n(c) What are ${num(n)} calls and ${num(n)} puts worth, each for one share?\n(d) The call is quoted at ${p2(quote)}. How much more than the value of the model do ${num(n)} calls cost? With a volatility of ${higher}% the model gives ${p2(upper)}. Find the implied volatility on the straight line between the two values.\n(e) ${rng.pick(NEWS)}. ${who} says: “The call is overpriced. Let us write as many as we can, without cover.” Comment on this, and name three assumptions of the model that matter here.`,
      tables: [fourRows(t.d1, t.d2)],
    },
    conventions: [LINE, LEFT_NOTE, 'Round amounts for all options to whole rupees at the end.'],
    checkpoints: [
      amount('call', `Value of ${num(n)} calls`, callAll, 'Share part less exercise price part. The exercise price has to be discounted.', undefined, 0.004),
      amount('put', `Value of ${num(n)} puts`, putAll, 'Put-call parity is the short way.', (own) => (own.call ?? 0) + (pv - t.spot) * n, 0.004),
      amount('gap', 'What the calls cost above their value', extra, 'Quote for all calls less the value.', (own) => quote * n - (own.call ?? 0), 0.004),
    ],
    answer: [
      { text: `**(a) d1 and d2**\nAbove the line: ${s4(t.ln)} + ${halfText(t)}, together ${s4(t.top)}.\nBelow the line: ${t.vol / 100} × ${f4(t.root)} = ${f4(t.spread)}.\nd1 = ${s4(t.top)} ÷ ${f4(t.spread)} = **${s4(t.d1)}**.\nd2 = ${s4(t.d1)} − ${f4(t.spread)} = **${s4(t.d2)}**.` },
      { text: `**(b) Areas**\n${areaText('d1', t.d1, n1)}\n${areaText('d2', t.d2, n2)}` },
      { text: `**(c) Values**\nPresent value of the exercise price: ${t.strike} × ${f4(t.factor)} = ${p2(pv)}.\nCall: ${t.spot} × ${f4(n1)} − ${two(pv)} × ${f4(n2)} = ${p2(call)}. For ${num(n)} calls: **${inr(callAll)}**.\nPut by parity: ${two(call)} + ${two(pv)} − ${t.spot} = ${p2(put)}. For ${num(n)} puts: **${inr(putAll)}**.` },
      { text: `**(d) Model and market**\n${two(quote)} × ${num(n)} − ${num(callAll)} = **${inr(extra)}** more than the value of the model.\nImplied volatility: ${t.vol} + (${two(quote)} − ${two(call)}) ÷ (${two(upper)} − ${two(call)}) × 5 = **${toDecimals(implied, 1)}%**.${share > 1 ? ` The quote lies beyond the value at ${higher}%, so the line is carried on.` : ''}` },
      { text: `**(e) Comment**\n**The gap does not show that the call is overpriced.** ${t.vol}% comes from the past. The market knows that news is due and expects swings of about ${toDecimals(implied, 1)}%. If it is right, the quote is fair, and ${who} would sell cheap insurance.\n**Without cover the loss has no limit.** A jump after good news would cost far more than the ${inr(extra)}. Even with a delta hedge a jump hurts, since the cover fits small moves only.\nAssumptions that matter here:\n- Volatility stays the same up to the last day. News makes it change.\n- The price moves without jumps. A decision of this kind is a typical jump.\n- Cover can be adjusted at any time and for nothing. In truth trades cost money and markets close.\nOnly someone with good reasons to expect smaller swings than ${toDecimals(implied, 1)}% has a view worth trading on, and even then with a limit on the loss, for example a bought call with a higher exercise price.` },
    ],
    guide: [
      step(1, 'd1 with half the variance and the square root of the time'),
      step(0.5, 'd2 from d1'),
      step(1, 'Both areas between the rows, with the right side of the curve'),
      step(1, `Calls: ${inr(callAll)}, exercise price discounted`),
      step(0.5, `Puts: ${inr(putAll)}`),
      step(1, `Gap of ${inr(extra)} and implied volatility of ${toDecimals(implied, 1)}%`),
      step(1, 'Past volatility is no proof that the quote is too high; loss without limit'),
      step(1, 'Three fitting assumptions, each linked to the news'),
    ],
    watch: [
      t.d2 < 0 ? 'For a d below nil take the area from the table off 1.' : 'd2 is smaller than d1. Check this before you read the table.',
      'The share is not discounted, the exercise price is.',
      'Implied volatility is no probability and shows no direction.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [spot, strike, months] = [grab(s, /costs ₹ ([\d,]+)\. /), grab(s, /exercise price of ₹ ([\d,]+) that/), grab(s, /end in (\d+) months\./)];
  const [vol, rate, factor] = [grab(s, /volatility is (\d+)% a year/), grab(s, /risk-free rate (\d+)% a year/), grab(s, /is worth ₹ (0\.\d+) today/)];
  const [quote, upper, n] = [grab(s, /quoted at ₹ ([\d.]+\d)\./), grab(s, /model gives ₹ ([\d.]+\d)\. Find/), grab(s, /What are ([\d,]+) calls/)];
  const t = termsOf(spot, strike, months, rate, vol);
  const rows = rowsIn(s, AREAS).map((r) => r.map(plainNumber)) as [number, number][];
  const area = (d: number) => { const z = Math.abs(d); const i = rows.findIndex((r) => r[0] > z); const [a, b] = [rows[i - 1] as [number, number], rows[i] as [number, number]]; const v = Math.round((a[1] + ((z - a[0]) / (b[0] - a[0])) * (b[1] - a[1])) * 1e4) / 1e4; return d < 0 ? 1 - v : v; };
  const call = spot * area(t.d1) - strike * factor * area(t.d2);
  const implied = vol + (5 * (quote - call)) / (upper - call);
  return (s.answer[4]?.text ?? '').includes(`about ${toDecimals(implied, 1)}%`) && agrees(s, { call: Math.round(call * n), put: Math.round((call + strike * factor - spot) * n), gap: Math.round((quote - call) * n) });
}

export const wholeUnit = wholeQuestion(unitsFor('R07')(1, 'Model against market', 'The Black-Scholes value of a call and a put, implied volatility, and a plan to write calls without cover', { build: patient(build, 900), verify }));
