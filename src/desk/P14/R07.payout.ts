/** R07.d2: a dividend that was forgotten. Call and put with the dividend, the size of the mistake, and a purchase to judge. */
import type { Rng } from '@/generators/rng';
import { AREAS, LEFT_NOTE, TWO, clean, factorText, halfText, lnText, n4, nosText, pickTerms, r2, r4, ratesText, rootText, s2, s4, termsOf, twoRows } from '@/generators/R/R07.shared';
import { f4 } from '@/generators/R/R04.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, grab, p2, patient, pickPerson, pickShare, plainNumber, rowsIn } from './R04.kit';

const two = (x: number): string => p2(x).replace('₹ ', '');

function build(rng: Rng): DeskSheet | null {
  const u = pickTerms(rng, [-40, -20, -10, 10, 20, 40]);
  if (u === null || u.months < 6) return null;
  const n = rng.pick([1000, 2000]);
  const m = rng.pick([1, 2, 3, 4]);
  const d = rng.int(12, 28);
  const fd = r4(Math.exp((-u.ratePct / 100) * (m / 12)));
  // The price without the dividend must have one clear second decimal.
  if (Math.abs(((d * fd * 100) % 1) - 0.5) < 1e-4) return null;
  const base = r2(u.spot - d * fd);
  const t = termsOf(u.spot, u.strike, u.months, u.ratePct, u.vol, base);
  if (!clean(t)) return null;
  const [n1, n2] = [n4(r2(t.d1)), n4(r2(t.d2))];
  const pv = t.strike * t.factor;
  const call = base * n1 - pv * n2;
  const put = call + pv - base;
  const without = r2(u.spot * n4(r2(u.d1)) - pv * n4(r2(u.d2)));
  const quote = Math.round((call + without) / 2);
  if (call < 15 || put < 10 || without - call < 5 || quote - call < 2 || without - quote < 2) return null;
  const [firm, who] = [pickShare(rng), pickPerson(rng)];
  // Half a rupee would leave the rounding open.
  if ([call * n, put * n, (without - call) * n].some((v) => Math.abs((Math.abs(v) % 1) - 0.5) < 1e-5)) return null;
  const [callAll, putAll, over] = [Math.round(call * n), Math.round(put * n), Math.round((without - call) * n)];
  const minus = (z: number, a: number) => (z < 0 ? `1 − N(${s2(-z)})` : `N(${s2(z)})`).concat(` = ${f4(a)}`);
  return {
    prompt: {
      text: `${who} wants to buy ${num(n)} European calls on the share of ${firm} with an exercise price of ${inr(t.strike)}, each for one share. They end in ${t.months} months and are quoted at ${inr(quote)}. The share costs ${inr(t.spot)}. With the Black-Scholes model ${who} finds a value of ${p2(without)} and calls the quote a bargain. But the calculation leaves out that the firm will pay a dividend of ${inr(d)} a share in ${m} ${m === 1 ? 'month' : 'months'}. ₹ 1 due then is worth ₹ ${f4(fd)} today.\n\n${ratesText(t)} ${factorText(t)}. Given: ${lnText(t, nosText(base))}${rootText(t)}.\n\n(a) Which share price has to go into the model, and why?\n(b) Find the value of the ${num(n)} calls with the dividend.\n(c) Find the value of ${num(n)} European puts with the same terms, using parity with the dividend.\n(d) By how much was the value of the calls overstated? Is the quote a bargain?`,
      tables: [twoRows(t.d1, t.d2)],
    },
    conventions: ['Take the share price without the dividend to two decimal places.', TWO, LEFT_NOTE, 'Round amounts for all options to whole rupees at the end.'],
    checkpoints: [
      amount('call', `Value of ${num(n)} calls with the dividend`, callAll, 'The lower share price belongs in the logarithm and in the last line.', undefined, 0.004),
      amount('put', `Value of ${num(n)} puts with the dividend`, putAll, 'Call + present value of the exercise price − share without the dividend.', (own) => (own.call ?? 0) + (pv - base) * n, 0.004),
      amount('over', 'Overstatement for all calls', over, 'Compare the two values of the model.', (own) => without * n - (own.call ?? 0), 0.004),
    ],
    answer: [
      { text: `**(a) Share price for the model**\n${t.spot} − ${d} × ${f4(fd)} = **${p2(base)}**.\nWhoever holds the calls does not receive the dividend. It leaves the firm before the calls can be used, and the share price falls by about this sum. So only the share without the dividend counts.` },
      { text: `**(b) Calls**\nAbove the line: ${s4(t.ln)} + ${halfText(t)}, together ${s4(t.top)}. Below the line: ${t.vol / 100} × ${Number.isInteger(t.root) ? '√1' : f4(t.root)} = ${f4(t.spread)}.\nd1 = ${s4(t.top)} ÷ ${f4(t.spread)} = ${s4(t.d1)}, d2 = ${s4(t.d1)} − ${f4(t.spread)} = ${s4(t.d2)}.\nN(d1) = ${minus(r2(t.d1), n1)}, N(d2) = ${minus(r2(t.d2), n2)}.\nCall: ${two(base)} × ${f4(n1)} − ${t.strike} × ${f4(t.factor)} × ${f4(n2)} = ${p2(call)}. For ${num(n)} calls: **${inr(callAll)}**.` },
      { text: `**(c) Puts**\n${two(call)} + ${two(pv)} − ${two(base)} = ${p2(put)}. For ${num(n)} puts: **${inr(putAll)}**.\nThe dividend makes puts dearer, as it makes calls cheaper.` },
      { text: `**(d) The mistake**\n(${two(without)} − ${two(call)}) × ${num(n)} = **${inr(over)}** too much.\n**The quote of ${inr(quote)} is no bargain.** It is ${p2(quote - call)} above the value with the dividend. ${who} would pay ${inr(quote * n)} for calls that the model puts at ${inr(callAll)}.\nThis does not prove that the quote is wrong, either. A little more volatility than ${t.vol}% would explain it. Before buying, ${who} should ask whether larger swings are likely, and keep in mind that the whole ${inr(quote * n)} can be lost.` },
    ],
    guide: [
      step(1, 'Present value of the dividend taken off the share, with the reason'),
      step(1, 'd1 and d2 with the lower share price'),
      step(1, 'Both areas read from the right side of the curve'),
      step(1, `Calls: ${inr(callAll)}`),
      step(1, `Puts by parity with the dividend: ${inr(putAll)}`),
      step(1, `Overstatement of ${inr(over)}`),
      step(1, 'No bargain; volatility and full loss of the premium mentioned'),
    ],
    watch: [
      'Use the lower share price in the last line too, not only in the logarithm.',
      'The dividend is discounted for its own time, not up to the last day of the calls.',
      'In parity the share stands without the dividend as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [spot, strike, months] = [grab(s, /The share costs ₹ ([\d,]+)\./), grab(s, /exercise price of ₹ ([\d,]+), each/), grab(s, /They end in (\d+) months/)];
  const [n, quote, first] = [grab(s, /to buy ([\d,]+) European/), grab(s, /quoted at ₹ ([\d,]+)\./), grab(s, /finds a value of ₹ ([\d.]+\d) and/)];
  const base = Math.round((spot - grab(s, /dividend of ₹ ([\d,]+) a share/) * grab(s, /due then is worth ₹ (0\.\d+) today/)) * 100) / 100;
  const t = termsOf(spot, strike, months, grab(s, /risk-free rate (\d+)% a year/), grab(s, /volatility is (\d+)% a year/), base);
  const pv = strike * grab(s, /months is worth ₹ (0\.\d+) today/);
  const rows = rowsIn(s, AREAS).map((r) => r.map(plainNumber)) as [number, number][];
  const area = (d: number) => { const v = rows.find((r) => Math.abs(r[0] - Math.abs(r2(d))) < 1e-9)?.[1] ?? NaN; return d < 0 ? 1 - v : v; };
  const call = base * area(t.d1) - pv * area(t.d2);
  return quote > call && quote < first && agrees(s, { call: Math.round(call * n), put: Math.round((call + pv - base) * n), over: Math.round((first - call) * n) });
}

export const payoutUnit = unitsFor('R07')(2, 'A dividend that was forgotten', 'Call and put on a share that pays a dividend, the size of a mistake, and a quote that looks cheap', { build: patient(build, 1500), verify });
