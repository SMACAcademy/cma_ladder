/** T28.d1: the best age of a machine with a falling resale value, the test of the next year, and the date for a change to a better kind. */
import { at, NO_INTEREST, pickMachine, wearCase, wearTable, wholeNumber, word, YEAR_END } from '@/generators/T/T28.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, rowsOf, rupeeCheck } from './T16.kit';

function build(rng: Rng): DeskSheet | null {
  const m = pickMachine(rng);
  const c = wearCase(rng, 6, 'falls', (x) => wholeNumber(x.best.average) && x.best.year >= 3);
  if (c === null) return null;
  const { rows, best } = c;
  const next = at(rows.map((r) => r.ofYear), best.year);
  // A better kind: below the lowest average, and reached by the old machine one or two years from now.
  const age = rng.int(1, 2);
  const ofYear = rows.map((r) => r.ofYear);
  const stays = rng.int(0, 2);
  const [last, first] = [stays === 0 ? 0 : Math.max(...ofYear.slice(age, age + stays)), at(ofYear, age + stays)];
  if (age + stays >= 6 || first - last < 4000) return null;
  const better = 1000 * Math.round((stays === 0 ? first * 0.85 : (last + first) / 2) / 1000);
  if (better >= best.average || better > first - 1500 || (stays > 0 && better < last + 1500)) return null;
  // Once the old machine costs more than the better kind, it goes on doing so.
  if (ofYear.slice(age + stays).some((y) => y <= better)) return null;
  const when = stays === 0 ? 'at once' : stays === 1 ? 'after one more year' : 'after two more years';
  const b = best.year;
  const seen = ofYear.slice(age, age + stays + 1);
  return {
    prompt: {
      text: `${m.a} costs ${inr(c.price)}. The table shows its running costs and what it can be sold for.\n\n(a) After how many years should ${m.the} be replaced by one of the same kind? Show the average cost for a year.\n(b) Confirm your answer with the cost of the next year alone.\n(c) The firm now has a ${m.one} of this kind that is ${word(age)} ${age === 1 ? 'year' : 'years'} old. A better kind does the same work and costs ${inr(better)} a year on average, if it is kept for its best time. When should the firm change to the better kind?`,
      tables: [wearTable(c)],
    },
    conventions: [YEAR_END, NO_INTEREST, 'Round averages to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('run', 'Best age: running costs of all years up to then', best.runningTotal, 'Add up the running costs from the first year on.', undefined, 0),
      rupeeCheck('total', 'Best age: total cost up to then', best.total, 'Add the price less what the machine is sold for.', (own) => (own.run ?? 0) + best.fall, 0),
      rupeeCheck('avg', 'Lowest average cost for a year', best.average, 'Divide the total by the number of years.', (own) => (own.total ?? 0) / b),
      rupeeCheck('next', 'Cost of the year after that, taken alone', next, 'Its running cost and the fall in resale value during it.', undefined, 0),
    ],
    answer: [
      {
        text: '**(a) Average cost for a year**',
        tables: [{
          caption: 'All figures in ₹',
          head: ['Years kept', 'Price less resale', 'Running costs so far', 'Total cost', 'Average for a year'],
          rows: rows.map((r) => [String(r.year), num(r.fall), num(r.runningTotal), num(r.total), r === best ? `**${num(r.average)}**` : num(Math.round(r.average))]),
        }],
      },
      { text: `The average falls to ${inr(best.average)} and then rises. ${m.the.charAt(0).toUpperCase()}${m.the.slice(1)} should be replaced **at the end of year ${b}**.` },
      { text: `**(b) The next year alone**\nYear ${b + 1}: running cost ${inr(at(c.running, b))} + fall in resale value (${inr(at(c.resale, b - 1))} − ${inr(at(c.resale, b))}) = **${inr(next)}**.\nThis is more than the average of ${inr(best.average)}, so year ${b + 1} would raise the average. Year ${b} cost only ${inr(best.ofYear)}, less than the average before it, so it was right to go on until then.` },
      { text: `**(c) Change to the better kind**\nWhat the old ${m.one} has cost up to now is past. Each coming year with it is compared with ${inr(better)}.\n${seen.map((y, i) => `- Year ${age + i + 1}: ${inr(at(c.running, age + i))} + (${inr(at(c.resale, age + i - 1))} − ${inr(at(c.resale, age + i))}) = ${inr(y)}, ${y < better ? 'less' : 'more'} than ${inr(better)}`).join('\n')}\nThe firm should change **${when}**${stays === 0 ? '. In each later year too, the old machine costs more than the better kind' : ''}.` },
    ],
    guide: [
      step(1, 'Price less resale value for each age'),
      step(1, 'Running costs added up from year to year'),
      step(1, `Averages, the lowest being ${inr(best.average)}`),
      step(1, `Replacement at the end of year ${b}`),
      step(1, `Next year alone costs ${inr(next)}, which is above the average`),
      step(1, `Compares single coming years of the old ${m.one} with ${inr(better)}`),
      step(1, `Change ${when}`),
    ],
    watch: [
      'Take the resale value of the year in which the machine goes. Do not add up the resale values of all years.',
      'The cost of one more year is its running cost and the fall in resale value, not the running cost alone.',
      'For a change to a better kind, the average of the old machine since its purchase plays no part.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const price = grab(s, /costs ₹ ([\d,]+)\./);
  const t = rowsOf(s).map((r) => ({ run: r.x[0] as number, sale: r.x[1] as number }));
  // Each year by itself: running cost and loss of value in it.
  const single = t.map((y, i) => y.run + (i === 0 ? price : (t[i - 1] as (typeof t)[number]).sale) - y.sale);
  let n = 1;
  let sum = single[0] as number;
  // Go on while the next year costs less than the average so far.
  while (n < 6 && (single[n] as number) < sum / n) { sum += single[n] as number; n++; }
  const better = grab(s, /same work and costs ₹ ([\d,]+)/);
  const age = / is two years old/.test(s.prompt.text) ? 2 : 1;
  let stay = 0;
  while ((single[age + stay] as number) < better) stay++;
  const when = ['at once', 'after one more year', 'after two more years'][stay] as string;
  return n < 6 && (s.answer[1]?.text.includes(`at the end of year ${n}**`) ?? false) && (s.answer[3]?.text.includes(`change **${when}**`) ?? false)
    && agrees(s, { run: t.slice(0, n).reduce((a, y) => a + y.run, 0), total: sum, avg: sum / n, next: single[n] as number });
}

export const ageUnit = unitsFor('T28')(1, 'How long to keep a machine', 'The best age without interest, the test of the next year, and the time to change to a better kind', { build, verify });
