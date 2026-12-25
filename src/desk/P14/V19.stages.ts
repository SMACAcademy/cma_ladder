/** V19.d1: a whole question. Four fast years and a lasting rate, the same share with growth that fades, a lower lasting rate, and the price against all three estimates. */
import { hModel, plainFactors, staged } from '@/engine/investment/dividendValue';
import type { Rng } from '@/generators/rng';
import { roundTo } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, dec, grab, near, paisa, paise, patient, sum } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Jaladhara Filters Ltd', goods: 'water filters', now: 'Its patent on a new membrane runs for four more years', fade: 'rivals will find ways round the patent year by year' },
  { firm: 'Vidyutgati Scooters Ltd', goods: 'electric scooters', now: 'A government scheme supports its buyers for four more years', fade: 'the scheme will be cut back a little each year' },
  { firm: 'Swasthya Labs Ltd', goods: 'blood tests', now: 'It has a contract with all public hospitals of a state for four more years', fade: 'private laboratories will take over the work step by step' },
  { firm: 'Nabhodrishti Drones Ltd', goods: 'drones for farms', now: 'Imports are barred for four more years', fade: 'the bar will be loosened a little each year' },
  { firm: 'Akshara Tablets Ltd', goods: 'tablets for schools', now: 'It supplies all schools of three states for four more years', fade: 'schools will change to other makers one after the other' },
] as const;
const YEARS = 4;
const factorsOf = (k: number): number[] => plainFactors(k, YEARS).map((f) => roundTo(f, 3));
/** The two-stage value as the answer works it: dividends to the paisa, price and value to the rupee. */
function valueOf(last: number, fast: number, slow: number, k: number) {
  const f = factorsOf(k);
  const s = staged(last, [fast, fast, fast, fast], slow, k, f, paisa);
  const raw = s.next / ((k - slow) / 100);
  const later = near(raw);
  const total = s.presentDividends + paisa(later * at(f, YEARS - 1));
  return { ...s, later, total, value: near(total), clear: [raw, total].every((x) => Math.abs((x % 1) - 0.5) > 0.03) };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([13, 14, 15, 16]);
  const fast = rng.pick([18, 20, 22, 25]);
  const slow = rng.pick([5, 6, 7]);
  const last = rng.int(4, 18);
  const f = factorsOf(k);
  const main = valueOf(last, fast, slow, k);
  const low = valueOf(last, fast, slow - 1, k);
  const fadeRaw = hModel(last, fast, slow, YEARS, k);
  const fade = near(fadeRaw);
  const quote = near((main.value * rng.pick([75, 82, 88, 94, 97, 108, 115, 125])) / 100);
  const three = [main.value, low.value, fade];
  if (k - slow < 7 || !main.clear || !low.clear || Math.abs((fadeRaw % 1) - 0.5) < 0.03 || new Set(three).size < 3) return null;
  if (three.some((v) => Math.abs(v - quote) < Math.max(4, 0.03 * v))) return null;
  const [min, max] = [Math.min(...three), Math.max(...three)];
  const where = quote > max ? 'above all three estimates' : quote < min ? 'below all three estimates' : 'within the range of the three estimates';
  const share = (main.total - main.presentDividends) / main.total;
  const lastFactor = at(f, YEARS - 1);
  const ways = `(${last} × [${dec(1 + slow / 100, 2)} + ${YEARS} × ${dec((fast - slow) / 100, 2)}]) ÷ ${dec((k - slow) / 100, 2)}`;
  return {
    prompt: {
      text: `${c.firm} makes ${c.goods === 'blood tests' ? 'its money with blood tests' : c.goods}. ${c.now}. Until then, its dividends should grow by ${fast}% a year. From year ${YEARS + 1} on, ${slow}% a year is expected. It has just paid a dividend of ${inr(last)} a share. Holders require ${k}%. The share trades at ${inr(quote)}.\n\n(a) Why can the formula for steady growth not be used with the growth of today? Name both reasons.\n(b) Estimate the value of a share in two stages.\n(c) A colleague objects: “Growth will not stop in one step, as ${c.fade}.” The colleague lets growth fall evenly from ${fast}% to ${slow}% over ${2 * YEARS} years. Estimate the value with the H-model.\n(d) Go back to (b). What is the estimate if the lasting growth is only ${slow - 1}%?\n(e) What should a note to clients say about the price of ${inr(quote)}? Name the input that matters most.`,
    },
    conventions: [
      `Present value factors at ${k}% for years 1 to ${YEARS}: ${f.map((x) => dec(x, 3)).join(', ')}.`,
      'Show dividends to two decimal places, and each price or value to the nearest rupee. Go on with the rounded figures.',
    ],
    checkpoints: [
      amount('later', `(b) Price at the end of year ${YEARS}`, main.later, `Which dividend does a buyer at the end of year ${YEARS} receive first?`),
      amount('value', '(b) Value today in two stages', main.value, 'Bring back the four dividends and the later price, each with the factor of its year.', (o) => near(main.presentDividends + (o.later ?? 0) * lastFactor)),
      amount('fade', '(c) Value today by the H-model', fade, 'H is half of the years in which growth falls.'),
      amount('later2', `(d) Price at the end of year ${YEARS} with ${slow - 1}%`, low.later, 'Both the next dividend and the gap between required return and growth change.'),
      amount('low', `(d) Value today with ${slow - 1}%`, low.value, 'The dividends of the four fast years stay as they were.', (o) => near(main.presentDividends + (o.later2 ?? 0) * lastFactor)),
    ],
    answer: [
      { text: `**(a) Two reasons**\nFirst, ${fast}% lies above the required ${k}%. The formula divides by required return less growth, and this would be a figure below nil. Second, the formula takes growth for ever, and ${fast}% will last for ${YEARS} years only. No company can outgrow the economy without an end.` },
      {
        text: '**(b) Two stages**',
        tables: [{
          caption: 'Dividends of the fast years',
          head: ['Year', 'Dividend (₹)', `Factor at ${k}%`, 'Present value (₹)'],
          rows: [
            ...main.dividends.map((d, i) => [String(i + 1), dec(d, 2), dec(at(f, i), 3), dec(d * at(f, i), 2)]),
            ['**Sum**', '', '', `**${dec(main.presentDividends, 2)}**`],
          ],
        }],
      },
      { text: `Dividend of year ${YEARS + 1}: ${dec(at(main.dividends, YEARS - 1), 2)} × ${dec(1 + slow / 100, 2)} = ${paise(main.next)}.\nPrice at the end of year ${YEARS}: ${dec(main.next, 2)} ÷ (${dec(k / 100, 2)} − ${dec(slow / 100, 2)}) = **${inr(main.later)}**.\nBrought back: ${inr(main.later)} × ${dec(lastFactor, 3)} = ${paise(main.later * lastFactor)}.\nValue today: ${dec(main.presentDividends, 2)} + ${dec(main.later * lastFactor, 2)} = **${inr(main.value)}**.` },
      { text: `**(c) H-model**\nH = ${2 * YEARS} ÷ 2 = ${YEARS}. Value = ${ways} = **${inr(fade)}**.\nThis is ${fade > main.value ? 'a little more' : 'a little less'} than in (b), though the two pictures differ. Four full years of extra growth and eight years of fading growth hold about the same amount of it.` },
      { text: `**(d) Lasting growth of ${slow - 1}%**\nDividend of year ${YEARS + 1}: ${dec(at(main.dividends, YEARS - 1), 2)} × ${dec(1 + (slow - 1) / 100, 2)} = ${paise(low.next)}. Price: ${dec(low.next, 2)} ÷ ${dec((k - slow + 1) / 100, 2)} = **${inr(low.later)}**.\nValue today: ${dec(main.presentDividends, 2)} + ${inr(low.later)} × ${dec(lastFactor, 3)} = **${inr(low.value)}**. One point less takes off ${dec((1 - low.value / main.value) * 100, 0)}%.` },
      {
        text: [
          '**(e) Note to clients**',
          `The estimates are ${inr(main.value)}, ${inr(fade)} and ${inr(low.value)}. The price of ${inr(quote)} lies **${where}**.`,
          quote > max
            ? 'It can be justified only by more growth, for a longer time, or by a lower required return than assumed here. The note should say which of these the market seems to expect, and how likely it is.'
            : quote < min
              ? 'Either the market expects less growth or sees more risk than the note does, or the share is priced low. The note should first ask what others may know, such as an earlier end of the good years.'
              : 'The gap to each estimate can be explained by a small change of one input. The note cannot call the share dear or cheap.',
          `**The lasting growth matters most**: ${dec(share * 100, 0)}% of the value in (b) comes from the price at the end of year ${YEARS}, which rests on it. The required return works through the same gap. The note should show a range and its assumptions, and not one figure.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Both reasons: growth above the required return, and growth that does not last'),
      step(1, `Four dividends with their present values, together ₹ ${dec(main.presentDividends, 2)}`),
      step(1, `Price at the end of year ${YEARS} of ${inr(main.later)}, from the dividend of year ${YEARS + 1}`),
      step(0.5, `Value of ${inr(main.value)} in two stages`),
      step(1, `H-model with H of ${YEARS}: ${inr(fade)}`),
      step(1, `Lower lasting growth: price of ${inr(low.later)} and value of ${inr(low.value)}`),
      step(1, `Conclusion that the price lies ${where}, with what this may mean`),
      step(0.5, 'Lasting growth named as the input that matters most, with its share of the value'),
    ],
    watch: [
      `The price at the end of year ${YEARS} rests on the dividend of year ${YEARS + 1}, but takes the factor of year ${YEARS}.`,
      `H is ${YEARS}, and not ${2 * YEARS}.`,
      'In (d), only the second stage changes. The four dividends can be taken over from (b).',
      'A price outside the range is a reason to ask questions. It is not a proof that the market is wrong.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [fast, slow, last, k, quote] = [grab(s, /should grow by (\d+)%/), grab(s, /on, (\d+)% a year is expected/), grab(s, /dividend of ₹ (\d+) a share/), grab(s, /Holders require (\d+)%/), grab(s, /trades at ₹ ([\d,]+)/)];
  const f = [...(s.conventions[0] ?? '').matchAll(/0\.\d{3}/g)].map((m) => Number(m[0]));
  const paid: number[] = [];
  for (let i = 0; i < 4; i++) paid.push(paisa(((paid[i - 1] ?? last) * (100 + fast)) / 100));
  const first = paisa(sum(paid.map((d, i) => d * at(f, i))));
  const later = (g: number) => near((paisa((at(paid, 3) * (100 + g)) / 100) * 100) / (k - g));
  const value = (g: number) => near(first + later(g) * at(f, 3));
  const fade = near((last * (100 + slow + 4 * (fast - slow))) / (k - slow));
  const all = [value(slow), value(slow - 1), fade];
  const where = quote > Math.max(...all) ? 'above all' : quote < Math.min(...all) ? 'below all' : 'within the range';
  return (s.answer[5]?.text ?? '').includes(`lies **${where}`) && s.guide.length === 8 && f.length === 4
    && agrees(s, { later: later(slow), value: value(slow), fade, later2: later(slow - 1), low: value(slow - 1) });
}

export const stagesUnit = wholeQuestion(unitsFor('V19')(1, 'Four good years, and then?', 'Two stages, the H-model, a lower lasting growth, and the price against three estimates', { build: patient(build, 400), verify }));
