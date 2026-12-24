/** T02.d6: sales and the figure that drives them: the least-squares line from five or six pairs, a forecast, and the limits of the line. */
import { fitLine, onLine } from '@/engine/operations/forecast';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, plainCheck, printedColumn } from './T02.kit';
import { agrees, clean, step, unitsFor } from './kit';

interface Case { who: string; places: string; x: string; y: string; unit: string; next: string; other: string }
const CASES: Case[] = [
  { who: 'A maker of water filters', places: 'District', x: 'New houses (hundred)', y: 'Filters sold (hundred)', unit: 'hundred filters', next: 'a new district, where', other: 'rivals, incomes and the quality of the water' },
  { who: 'A dealer in tractors', places: 'Year', x: 'Farm loans (₹ crore)', y: 'Tractors sold', unit: 'tractors', next: 'next year, when', other: 'rain, prices of crops and the age of the old tractors' },
  { who: 'A seller of ice cream', places: 'Shop', x: 'Schools near the shop', y: 'Litres sold a day', unit: 'litres a day', next: 'a new shop, where', other: 'weather, prices and other shops in the street' },
  { who: 'A maker of school bags', places: 'Year', x: 'Spent on advertising (₹ lakh)', y: 'Bags sold (thousand)', unit: 'thousand bags', next: 'next year, when', other: 'prices, rivals and the number of pupils' },
];

const upperFirst = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const n = rng.pick([5, 6]);
  const got = drawUntil(() => {
    const xs = rng.shuffle(Array.from({ length: 11 }, (_, i) => i + 3)).slice(0, n);
    const mean = add(xs) / n;
    const [a, b] = [rng.int(8, 40), rng.int(2, 7)];
    const free = Array.from({ length: n - 2 }, () => rng.int(-4, 4));
    // The last two deviations bring the sum, and the sum with X, to nil.
    const [p, q] = [xs[n - 2] as number, xs[n - 1] as number];
    const [sum, cross] = [add(free), add(free.map((e, i) => e * (xs[i] as number)))];
    const u = (sum * q - cross) / (p - q);
    const noise = [...free, u, -sum - u];
    if (!clean(mean, u) || noise.some((e) => Math.abs(e) > 6) || noise.filter((e) => e !== 0).length < n - 1) return null;
    const ys = xs.map((x, i) => a + b * x + (noise[i] as number));
    const x0 = Math.max(...xs) + rng.int(1, 2);
    return { xs, ys, x0, line: fitLine(xs, ys) };
  });
  if (!got) return null;
  const { xs, ys, x0, line } = got;
  const [a, b] = [Math.round(line.a * 1e6) / 1e6, Math.round(line.b * 1e6) / 1e6];
  const [sx, sy, sxy, sxx] = [add(xs), add(ys), add(xs.map((x, i) => x * (ys[i] as number))), add(xs.map((x) => x * x))];
  const [above, below] = [n * sxy - sx * sy, n * sxx - sx * sx];
  const forecast = onLine({ a, b }, x0);
  const k = rng.int(0, n - 1);
  const off = (ys[k] as number) - onLine({ a, b }, xs[k] as number);
  if (!clean(a, b, forecast)) return null;
  const name = (i: number) => (c.places === 'Year' ? String(2026 - n + 1 + i) : `${c.places} ${i + 1}`);
  const where = (i: number) => (c.places === 'Year' ? `for ${name(i)}` : `for ${name(i).toLowerCase()}`);
  return {
    prompt: {
      text: `${c.who} believes that its sales depend on one figure. The table shows both for ${n === 5 ? 'five' : 'six'} ${c.places.toLowerCase()}s.\n\n(a) Fit the regression line of Y on X by least squares.\n(b) What does the line forecast for ${c.next} X will be ${x0}?\n(c) What does the slope mean here? How far was the line from the actual sales ${where(k)}?\n(d) Name two reasons why the forecast may still go wrong.`,
      tables: [{ head: [c.places, `X: ${c.x}`, `Y: ${c.y}`], rows: xs.map((x, i) => [name(i), String(x), count(ys[i] as number)]) }],
    },
    conventions: ['The line is Y = a + bX. State Y in the measure of the table.'],
    checkpoints: [
      plainCheck('sxy', 'ΣXY', sxy, 'Multiply X by Y in each line, then add.'),
      plainCheck('sxx', 'ΣX²', sxx, 'Square each X, then add. This is not the square of ΣX.'),
      plainCheck('b', 'Slope b', b, '(nΣXY − ΣX × ΣY) ÷ (nΣX² − (ΣX)²)', (o) => (n * (o.sxy ?? 0) - sx * sy) / (n * (o.sxx ?? 0) - sx * sx)),
      plainCheck('a', 'Height a', a, '(ΣY − bΣX) ÷ n', (o) => (sy - (o.b ?? 0) * sx) / n),
      plainCheck('y', `Forecast of Y for X = ${x0}`, forecast, 'Put X into the line.', (o) => (o.a ?? 0) + (o.b ?? 0) * x0),
    ],
    answer: [
      {
        text: '**(a) The line**',
        tables: [
          {
            caption: 'Working for the line',
            head: [c.places, 'X', 'Y', 'XY', 'X²'],
            rows: [...xs.map((x, i) => [name(i), String(x), count(ys[i] as number), count(x * (ys[i] as number)), String(x * x)]), ['**Total**', `**${sx}**`, `**${count(sy)}**`, `**${count(sxy)}**`, `**${count(sxx)}**`]],
          },
        ],
      },
      { text: `b = (${n} × ${count(sxy)} − ${sx} × ${count(sy)}) ÷ (${n} × ${count(sxx)} − ${sx}²) = ${count(above)} ÷ ${count(below)} = **${b}**.\na = (${count(sy)} − ${b} × ${sx}) ÷ ${n} = **${a}**.\nThe line is Y = ${a} + ${b}X. Check: it runs through the point of the averages, (${sx / n}, ${count(a + (b * sx) / n)}).` },
      { text: `**(b) Forecast**\nY = ${a} + ${b} × ${x0} = **${count(forecast)}** ${c.unit}.` },
      { text: `**(c) Slope and distance**\nWhere X is higher by 1, Y is higher by ${b} on average, going by these figures. ${upperFirst(where(k))}, the line gives ${a} + ${b} × ${xs[k]} = ${count(onLine({ a, b }, xs[k] as number))}, and Y was in fact ${count(ys[k] as number)}. ${off === 0 ? 'So the line hits this point.' : `So the line lies ${Math.abs(off)} too ${off > 0 ? 'low' : 'high'}.`}` },
      { text: `**(d) Limits**\nTwo of these are enough:\n- Other things count as well: ${c.other}.\n- X = ${x0} lies outside the figures that were used, ${Math.min(...xs)} to ${Math.max(...xs)}. Nobody knows whether the line goes on straight there.\n- ${n === 5 ? 'Five' : 'Six'} pairs are few, and one odd pair can turn the line.\n- Two figures may rise together without one being the cause of the other.\n- X itself may have to be forecast.` },
    ],
    guide: [
      step(1, 'Table with XY and X², and all four sums'),
      step(1, `Slope b = ${b}, by the full formula`),
      step(1, `Height a = ${a}, and the line`),
      step(1, `Forecast of ${count(forecast)} for X = ${x0}`),
      step(1, 'Meaning of the slope, in the words of the case'),
      step(1, `Distance of the line from the sales ${where(k)}`),
      step(1, 'Two good reasons for doubt'),
    ],
    watch: [
      'The short formula b = ΣXY ÷ ΣX² holds only if ΣX is nil. Here it is not.',
      'ΣX² and (ΣX)² are two different figures.',
      'The measure of Y is the one in the table. Say it with the answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cells = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]), Number(r[2]?.replace(/,/g, ''))] as const);
  const [x, y] = [printedColumn(s, 1), printedColumn(s, 2)];
  const [mx, my] = [add(x) / x.length, add(y) / y.length];
  // By deviations from the two averages.
  const b = cells.reduce((t, [p, q]) => t + (p - mx) * (q - my), 0) / cells.reduce((t, [p]) => t + (p - mx) ** 2, 0);
  const a = my - b * mx;
  return x.length >= 5 && agrees(s, { sxy: cells.reduce((t, [p, q]) => t + p * q, 0), sxx: cells.reduce((t, [p]) => t + p ** 2, 0), b, a, y: a + b * grab(s, /X will be (\d+)\?/) });
}

export const causeUnit = unitsFor('T02')(6, 'Sales and the figure that drives them', 'A regression line from five or six pairs, a forecast, the meaning of the slope, and the limits of the method', { build, verify });
