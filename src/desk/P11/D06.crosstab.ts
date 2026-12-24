/** D06.d2: a crosstab to complete and to read: a missing figure, shares of the row and of the column, a rate against a number, the angle and the cut axis. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, plainCheck, statement, tidy } from './finance.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const FIRMS = ['Narmada Electricals', 'Chenab Shoes', 'Tungabhadra Paints', 'Brahmani Cycles'] as const;
const SHOPS = [['Main Road', 'Station', 'Airport'], ['City', 'Harbour', 'Market'], ['North', 'Centre', 'South']] as const;

type Three = readonly [number, number, number];
const span = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
/** Bills of the three shops with their web shares, such that both later answers come out whole. The first shop is the largest. */
const SETS: [Three, Three][] = span(1500, 3000, 100).flatMap((a) => span(800, 1600, 100).flatMap((b) => span(400, 700, 100).flatMap((c) => {
  if (a <= b + 100 || c >= b || (a - c + 100) / (b - c + 100) < (1.25 * a) / b || (b * 360) % (a + b + c) !== 0) return [];
  return [20, 25, 30, 35].flatMap((x) => [40, 45, 50].flatMap((y) => [10, 15, 55].flatMap((z): [Three, Three][] => {
    const [w, all] = [b * y, a * x + b * y + c * z];
    return (w * 100) % all === 0 && (w * 100) / all !== y ? [[[a, b, c], [x, y, z]]] : [];
  })));
})));

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const names = rng.pick(SHOPS);
  // The first shop has the most returns, and the third the highest rate of them.
  const [size, online] = rng.pick(SETS);
  const rate = [rng.pick([3, 4]), rng.pick([2, 3]), rng.pick([7, 8, 9])];
  const web = size.map((x, i) => (x * (online[i] as number)) / 100);
  const till = size.map((x, i) => x - (web[i] as number));
  const back = size.map((x, i) => (x * (rate[i] as number)) / 100);
  const all = size.reduce((a, b) => a + b, 0);
  const allWeb = web.reduce((a, b) => a + b, 0);
  const allBack = back.reduce((a, b) => a + b, 0);
  const share = ((web[1] as number) * 100) / allWeb;
  const degrees = ((size[1] as number) * 360) / all;
  if (!clean(...web, ...back, share, degrees) || (back[2] as number) >= (back[0] as number)) return null;
  const S = (i: number) => size[i] as number;
  const W = (i: number) => web[i] as number;
  const B = (i: number) => back[i] as number;
  const from = S(2) - 100;
  const looks = Math.round((10 * (S(0) - from)) / (S(1) - from)) / 10;
  return {
    prompt: {
      text: `${firm} has three shops. This table shows the bills of one month by shop and by way of sale, and how many of the bills ended in a return of goods.\n\n(a) Find the bills at the counter in ${names[1]}. What percentage of the bills of ${names[1]} came over the web?\n(b) What percentage of all web bills came from ${names[1]}? Why does this differ from your answer in (a)?\n(c) Work out the rate of returns of each shop. A manager says that ${names[0]} has the worst problem with returns, since it has the most of them. Comment.\n(d) A pie is to show the bills by shop. How many degrees belong to ${names[1]}?\n(e) The trainee draws the bills by shop as bars, with an axis that begins at ${num(from)}. What is wrong with this for ${names[0]} and ${names[1]}?`,
      tables: [{ head: ['Shop', 'At the counter', 'Over the web', 'All bills', 'Bills with a return'], rows: [...names.map((n, i) => [n, i === 1 ? '?' : num(till[i] as number), num(W(i)), num(S(i)), num(B(i))]), ['Total', '?', num(allWeb), num(all), num(allBack)]] }],
    },
    conventions: ['The rate of returns is bills with a return ÷ all bills of the shop.'],
    checkpoints: [
      plainCheck('till', `Bills at the counter, ${names[1]}`, till[1] as number, 'All bills of the shop less its web bills.'),
      percentCheck('row', `Share of the web in the bills of ${names[1]}`, online[1] as number, 'Web bills over all bills of this shop.', (x) => tidy(((S(1) - (x.till ?? 0)) * 100) / S(1))),
      percentCheck('column', `Share of ${names[1]} in all web bills`, share, 'Web bills of this shop over web bills of all shops.', (x) => tidy(((S(1) - (x.till ?? 0)) * 100) / allWeb)),
      percentCheck('big', `Rate of returns, ${names[0]}`, rate[0] as number, 'Bills with a return over all bills of the shop.'),
      percentCheck('small', `Rate of returns, ${names[2]}`, rate[2] as number, 'Bills with a return over all bills of the shop.'),
      plainCheck('degrees', `Degrees for ${names[1]}`, degrees, 'The share of its bills in all bills, of 360.'),
    ],
    answer: [
      { text: `**(a) A share of the row**\nAt the counter: ${num(S(1))} − ${num(W(1))} = ${num(till[1] as number)}\nOver the web: ${num(W(1))} ÷ ${num(S(1))} = ${online[1]}%` },
      { text: `**(b) A share of the column**\n${num(W(1))} ÷ ${num(allWeb)} = ${tidy(share)}%\nThe two answers have the same figure above and different ones below. In (a) the whole is the bills of ${names[1]}, in (b) the web bills of all shops.` },
      { text: '**(c) Number and rate**', tables: [statement('Rate of returns by shop', ['Returns', 'All bills', 'Rate'], [...names.map((n, i) => [n, num(B(i)), num(S(i)), `${rate[i]}%`] as [string, string, string, string]), ['All shops', num(allBack), num(all), `${toDecimals((allBack / all) * 100, 1)}%`]])] },
      { text: `${names[0]} has the most returns, ${num(B(0))}, because it has the most bills. Its rate is ${rate[0]}%. The rate of ${names[2]} is ${rate[2]}%, so the search for causes should begin there. A bar chart of the rates shows this, and a chart of the numbers hides it.` },
      { text: `**(d) The angle of the slice**\n${num(S(1))} ÷ ${num(all)} × 360 = ${tidy(degrees)} degrees` },
      { text: `**(e) The cut axis**\nThe bars would be ${num(S(0) - from)} and ${num(S(1) - from)} units long. So ${names[0]} would look about ${toDecimals(looks, 1)} times as large as ${names[1]}, while it has only ${toDecimals(S(0) / S(1), 1)} times as many bills. Bars have to begin at zero, since the eye compares their lengths.` },
    ],
    guide: [
      step(0.5, `${num(till[1] as number)} bills at the counter`),
      step(0.5, `${online[1]}% of the bills of ${names[1]} over the web`),
      step(1, `${tidy(share)}% of all web bills from ${names[1]}`),
      step(0.5, 'The reason: another whole, the row in one case and the column in the other'),
      step(1, `Rates of returns of ${rate[0]}% in ${names[0]} and ${rate[2]}% in ${names[2]}`),
      step(0.5, `Rate of returns of ${rate[1]}% in ${names[1]}`),
      step(1, `The comment: ${names[2]} has the highest rate, ${names[0]} only the largest number`),
      step(1, `${tidy(degrees)} degrees`),
      step(1, 'The cut axis makes the difference look larger than it is'),
    ],
    watch: ['Ask “a share of what?” before you divide.', 'Shops of different size are compared by rates and not by numbers.', 'The numbers on a cut axis are right. It is the lengths that mislead.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [a, b, c] = rows.map((r) => r[0] as string) as [string, string, string];
  const web = figure(s, b, 2);
  const all = [a, b, c].map((n) => figure(s, n, 3));
  const start = grab(s, /begins at ([\d,]+)/);
  if (start >= Math.min(...all)) return false;
  return agrees(s, {
    till: (all[1] as number) - web,
    row: (web / (all[1] as number)) * 100,
    column: (web / [a, b, c].reduce((t, n) => t + figure(s, n, 2), 0)) * 100,
    big: (figure(s, a, 4) / (all[0] as number)) * 100,
    small: (figure(s, c, 4) / (all[2] as number)) * 100,
    degrees: ((all[1] as number) / all.reduce((x, y) => x + y, 0)) * 360,
  });
}

export const crosstabUnit = unitsFor('D06')(2, 'Reading a crosstab: shares, rates, a slice and a cut axis', 'A missing figure, a share of the row and of the column, number against rate, degrees, and a misleading axis', { build, verify });
