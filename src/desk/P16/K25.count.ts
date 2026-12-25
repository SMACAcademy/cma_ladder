/** K25.d2: two materials, two months of counts. A steady gap belongs in the bill of materials, a sudden one is a loss with a cause. */
import { workedBack } from '@/engine/strategic/backflush';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rate, rupeeCheck, step, unitsFor } from './K21.kit';

const CASES = [
  { goods: 'school bags', one: 'bag', parts: [['Cloth', 'metres', 'metre'], ['Zips', 'pieces', 'piece']] },
  { goods: 'garden chairs', one: 'chair', parts: [['Steel tube', 'metres', 'metre'], ['End caps', 'pieces', 'piece']] },
  { goods: 'table lamps', one: 'lamp', parts: [['Cable', 'metres', 'metre'], ['Rubber feet', 'pieces', 'piece']] },
  { goods: 'picture frames', one: 'frame', parts: [['Wooden strip', 'metres', 'metre'], ['Hooks', 'pieces', 'piece']] },
  { goods: 'raincoats', one: 'coat', parts: [['Fabric', 'metres', 'metre'], ['Buttons', 'pieces', 'piece']] },
] as const;

interface Part { name: string; many: string; per: string; bill: number; price: number; open: number; buy: [number, number]; count: [number, number]; gap: [number, number]; steady: boolean }

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(CASES);
  const n = [rng.step(1000, 4000, 100), rng.step(1000, 4000, 100)] as [number, number];
  if (Math.abs(n[0] - n[1]) < 300) return null;
  const part = (i: 0 | 1): Part | null => {
    const [name, many, per] = x.parts[i];
    const [bill, price] = [i === 0 ? rng.pick([1.5, 2, 2.5, 3]) : rng.pick([2, 3, 4]), i === 0 ? rng.step(60, 240, 10) : rng.step(6, 40, 2)];
    const steady = rng.bool();
    const waste = rng.pick([0.02, 0.03, 0.04, 0.05, 0.06]);
    const gap = (steady ? n.map((k) => Math.round(k * bill * waste * 1e6) / 1e6) : [0, rng.step(60, 400, 10)]) as [number, number];
    const [open, c1, c2] = [rng.step(400, 1500, 50), rng.step(400, 1500, 50), rng.step(400, 1500, 50)];
    const buy = [n[0] * bill + gap[0] + c1 - open, n[1] * bill + gap[1] + c2 - c1] as [number, number];
    if (![...gap, ...buy].every(Number.isInteger) || buy.some((b) => b <= 0)) return null;
    return { name, many, per, bill, price, open, buy, count: [c1, c2], gap, steady };
  };
  const [p, q] = [part(0), part(1)];
  if (!p || !q) return null;
  const parts = [p, q] as const;
  const back = parts.map((y) => [workedBack({ opening: y.open, bought: y.buy[0], counted: y.count[0], made: n[0], each: y.bill }), workedBack({ opening: y.count[0], bought: y.buy[1], counted: y.count[1], made: n[1], each: y.bill })] as const);
  const missing = parts.map((y) => y.gap[0] + y.gap[1]) as [number, number];
  const value = parts.map((y, i) => (missing[i] as number) * y.price) as [number, number];
  if (value.some((v) => v < 1000) || value[0] === value[1]) return null;
  const books = back.map((b) => b[1].book) as [number, number];
  const newBill = (y: Part) => Math.round((y.bill + y.gap[0] / n[0]) * 1e6) / 1e6;
  const each = (y: Part) => Math.round((y.gap[0] / n[0]) * y.price * 100) / 100;
  if (parts.some((y) => y.steady && !Number.isInteger(each(y) * 100))) return null;
  const total = value[0] + value[1];
  const perUnit = (k: number, i: 0 | 1) => String(Math.round((k / n[i]) * 10_000) / 10_000);
  const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${x.goods} and uses backflush accounting. Material leaves the books only when units are finished: ${p.bill} ${p.many} of ${lower(p.name)} at ${inr(p.price)}, and ${q.bill} ${lower(q.name)} at ${inr(q.price)}, for each ${x.one}. In June ${num(n[0])} ${x.goods} were finished, in July ${num(n[1])}. The store was counted three times. No scrap was reported. Nothing was half done on the days of the counts.\n\nThe storekeeper says: “The gaps are small, and they will even out.” The accountant wants to raise the quantities in the bill of materials until books and count agree.\n\n(a) After the June count the books were set right. Work out for each material what the books show at the end of June and of July, and what is missing.\n(b) What do the gaps of the two months tell about each material?\n(c) Say for each material what should be done with the bill of materials and with the gap. Give the value of the gaps.\n(d) Answer the storekeeper and the accountant.`,
      tables: [
        {
          head: ['Particulars', `${p.name} (${p.many})`, `${q.name} (${q.many})`],
          rows: [
            ['Count on 1 June', num(p.open), num(q.open)],
            ['Bought in June', num(p.buy[0]), num(q.buy[0])],
            ['Count on 30 June', num(p.count[0]), num(q.count[0])],
            ['Bought in July', num(p.buy[1]), num(q.buy[1])],
            ['Count on 31 July', num(p.count[1]), num(q.count[1])],
          ],
        },
      ],
    },
    conventions: ['Take a gap as steady if it is the same quantity for each finished unit in both months.'],
    checkpoints: [
      plainCheck('bookP', `${p.name}: ${p.many} in the books on 31 July, before the count`, books[0], 'Count of 30 June + purchases of July − units of July × the bill.'),
      plainCheck('bookQ', `${q.name}: ${q.many} in the books on 31 July, before the count`, books[1], 'The same way for the second material.'),
      rupeeCheck('valP', `${p.name}: value of the gaps of both months`, value[0], 'Books less count, for June and for July, at the price of the material.', (own) => (p.gap[0] + (own.bookP ?? 0) - p.count[1]) * p.price),
      rupeeCheck('valQ', `${q.name}: value of the gaps of both months`, value[1], 'Books less count, for June and for July, at the price of the material.', (own) => (q.gap[0] + (own.bookQ ?? 0) - q.count[1]) * q.price),
      rupeeCheck('total', 'Value of all gaps', total, 'Add both materials.', (own) => (own.valP ?? 0) + (own.valQ ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Books against count**',
        tables: parts.map((y, i) => ({
          caption: `${y.name} (${y.many})`,
          head: ['Particulars', 'June', 'July'],
          rows: [
            ['Count at the start', num(y.open), num(y.count[0])],
            ['Bought', num(y.buy[0]), num(y.buy[1])],
            [`Taken out: units × ${y.bill}`, `(${num(n[0] * y.bill)})`, `(${num(n[1] * y.bill)})`],
            ['**In the books**', `**${num((back[i] as (typeof back)[number])[0].book)}**`, `**${num((back[i] as (typeof back)[number])[1].book)}**`],
            ['Count at the end', num(y.count[0]), num(y.count[1])],
            ['**Missing**', y.gap[0] === 0 ? 'Nil' : `**${num(y.gap[0])}**`, `**${num(y.gap[1])}**`],
            ['Missing for each finished unit', y.gap[0] === 0 ? 'Nil' : perUnit(y.gap[0], 0), y.steady ? perUnit(y.gap[1], 1) : '—'],
          ],
        })),
      },
      {
        text: [
          '**(b) What the gaps tell**',
          ...parts.map((y) => (y.steady
            ? `- **${y.name}: a steady gap.** In both months ${perUnit(y.gap[0], 0)} ${y.many} are missing for each finished ${x.one}, though the output was very different. So the use goes with the output. The bill of materials is too low: it leaves out normal waste.`
            : `- **${y.name}: a sudden gap.** In June books and count agreed to the last ${y.per === 'piece' ? 'piece' : y.per}. In July ${num(y.gap[1])} ${y.many} are missing. The bill was right for a whole month, so something happened in July: scrap without a report, a theft, a delivery that was booked and not received, or a mistake in the count.`)),
        ].join('\n'),
      },
      {
        text: [
          '**(c) What to do**',
          ...parts.map((y, i) => (y.steady
            ? `- **${y.name}:** raise the bill from ${y.bill} to ${newBill(y)} ${y.many} for each ${x.one}. The standard cost rises by ${rate(each(y))}. The gap of both months, ${num(missing[i] as number)} × ${inr(y.price)} = **${inr(value[i] as number)}**, is material that was used. It is charged to the ${x.goods} of the two months. Those that are still unsold carry their share.`
            : `- **${y.name}:** leave the bill at ${y.bill}. Take the ${num(missing[i] as number)} ${y.many}, worth **${inr(value[i] as number)}**, out of the stock as a loss of July, and look for the cause.`)),
          `All gaps together: ${inr(value[0])} + ${inr(value[1])} = **${inr(total)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Answers**',
          `1. **To the storekeeper:** gaps do not even out here. The books only take out what the bill says, and nothing in them brings missing material back. ${p.steady || q.steady ? `The gap in ${lower((p.steady ? p : q).name)}${p.steady && q.steady ? ` and in ${lower(q.name)}` : ''} grows with each unit until the bill is right.` : 'What was lost in July would stay in the books as stock until a count takes it out.'}`,
          p.steady && q.steady
            ? '2. **To the accountant:** this is right here, as both gaps go with the output. But it needs proof each time. A sudden gap must never be put into the bill.'
            : p.steady || q.steady
              ? `2. **To the accountant:** this is right for the ${lower((p.steady ? p : q).name)} only. For the ${lower((p.steady ? q : p).name)} it would hide a loss, and charge each ${x.one} with material that it does not hold.`
              : `2. **To the accountant:** this would be wrong for both. The bill was right in June. A higher one would hide the losses of July and charge each ${x.one} with material that it does not hold.`,
          '3. **For both:** backflush books cannot tell on which day material went. Count more often where value and risk are high, and have scrap reported when it arises.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${p.name}: gaps of ${p.gap[0] === 0 ? 'nil' : num(p.gap[0])} and ${num(p.gap[1])}`),
      step(1, `${q.name}: gaps of ${q.gap[0] === 0 ? 'nil' : num(q.gap[0])} and ${num(q.gap[1])}`),
      step(1, `${p.name}: ${p.steady ? 'steady, goes with the output' : 'sudden, an event of July'}`),
      step(1, `${q.name}: ${q.steady ? 'steady, goes with the output' : 'sudden, an event of July'}`),
      step(1, `Treatment of the ${lower(p.name)}: ${p.steady ? `new bill of ${newBill(p)}` : 'loss of July'}, ${inr(value[0])}`),
      step(1, `Treatment of the ${lower(q.name)}: ${q.steady ? `new bill of ${newBill(q)}` : 'loss of July'}, ${inr(value[1])}`),
      step(1, 'Answers to the storekeeper and to the accountant'),
    ],
    watch: [
      'July begins with the count of 30 June, not with the figure in the books.',
      'Compare gaps for each finished unit, as the output of the two months differs.',
      'A loss does not belong in the standard cost of the goods.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = [grab(s, /In June ([\d,]+) /), grab(s, /in July ([\d,]+)\./)] as const;
  const bills = [grab(s, /finished: ([\d.]+) /), grab(s, /, and ([\d.]+) /)] as const;
  const prices = [...s.prompt.text.matchAll(/at ₹ ([\d,]+)/g)].map((x) => Number((x[1] ?? '').replace(/,/g, '')));
  const look = ([0, 1] as const).map((i) => {
    const f = (r: number) => at(s, 0, r, i + 1);
    const used = [f(0) + f(1) - f(2), f(2) + f(3) - f(4)] as const;
    const gap = used.map((u, k) => u - (n[k] as number) * bills[i]) as [number, number];
    return { gap, book: f(4) + gap[1], value: (gap[0] + gap[1]) * (prices[i] as number), steady: Math.abs(gap[0] / n[0] - gap[1] / n[1]) < 1e-9 };
  });
  const [p, q] = look as [(typeof look)[number], (typeof look)[number]];
  const names = [1, 2].map((c) => (s.prompt.tables?.[0]?.head[c] ?? '').replace(/ \(.*/, ''));
  const said = look.every((y, i) => allText(s).includes(`**${names[i]}: a ${y.steady ? 'steady' : 'sudden'} gap.**`));
  return said && agrees(s, { bookP: p.book, bookQ: q.book, valP: p.value, valQ: q.value, total: p.value + q.value });
}

export const countUnit = unitsFor('K25')(2, 'Books, counts and two gaps', 'Material worked back over two months, a gap that goes with the output or one that does not, and what to do with each', { build: patient(build, 400), verify });
