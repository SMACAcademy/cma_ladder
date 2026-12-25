/** R20.d3: a firm that sells only at home, against imports that have become cheaper. Follow the price or hold it, and material from abroad as a cover. */
import { EUR, USD, dec, fc, plain } from '@/generators/R/R20.shared';
import { HOME } from '@/generators/R/R20.trade';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const r2 = (v: number) => dec(v, 2);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick([USD, USD, EUR] as const);
  const [firm, goods] = rng.pick(HOME);
  const a = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  const b = a - rng.int(8, 18) / 2;
  const [abroad, duty] = [rng.int(5, 20) * 4, rng.pick([10, 15, 20, 25])];
  const saved = (abroad * (100 + duty) * (a - b)) / 100;
  const price = Math.round((abroad * a * (100 + duty)) / 1000) * 10;
  const material = Math.round((price * rng.pick([0.3, 0.35, 0.4])) / 10) * 10;
  const other = Math.round((price * rng.pick([0.2, 0.25, 0.3])) / 10) * 10;
  const n = rng.int(10, 60) * 1000;
  const fixed = Math.round((n * price * rng.pick([0.08, 0.1, 0.14])) / 1_00_000) * 1_00_000;
  const lost = rng.int(4, 40);
  const [before, follow] = [n * (price - material - other) - fixed, n * (price - saved - material - other) - fixed];
  const units = (n * (100 - lost)) / 100;
  const hold = units * (price - material - other) - fixed;
  // The same material abroad: near the price at home at the new rate.
  const buy = Math.round((material / b) * rng.pick([0.94, 0.97, 1.02, 1.04, 1.07, 1.12]));
  const extra = n * (buy * b - material);
  const drop = n * (saved - buy * (a - b));
  const allowed = rng.pick([0.02, 0.03, 0.04]) * n * material;
  const most = Math.round(allowed / 50_000) * 50_000;
  if (!Number.isInteger(saved) || follow < 2_00_000 || hold < 2_00_000 || Math.abs(follow - hold) < 0.04 * before || Math.abs(extra) < 50_000 || Math.abs(extra - most) < 50_000 || drop < 1_00_000 || buy < 5) return null;
  const goWith = follow > hold;
  const change = extra <= most;
  return {
    prompt: {
      text: `${firm} makes ${goods} and sells them only in India. It has no payment in foreign money at all. Its main rival brings such goods in for ${fc(c, abroad)} each and pays ${duty}% import duty on this price. The ${c.one} has fallen for good from ₹ ${r2(a)} to ₹ ${r2(b)}, and the rival lowers its price by all that it saves.\n\n(a) How much does the rival save on each unit?\n(b) The firm can lower its price by the same sum and keep its units. Or it can hold its price and lose ${lost}% of its units. What is its yearly profit in each case, and which way is better?\n(c) The same material could be bought abroad for ${fc(c, buy)} per unit. Suppose the firm had always done so, and had lowered its price like the rival. By how much would its yearly profit have fallen, compared with the case in (b)?\n(d) What would the material from abroad cost more or less in a year at the new rate? The board would accept up to ${inr(most)} a year of extra cost for a steadier profit. Should the firm change its supplier? Name one point that speaks against it.`,
      tables: [{ head: [`${firm}, before the move`, 'Figure'], rows: [['Units sold in a year', plain(n)], ['Price per unit, in ₹', plain(price)], ['Material per unit, in ₹', plain(material)], ['Other cost per unit, in ₹', plain(other)], ['Fixed cost of a year, in ₹', plain(fixed)]] }],
    },
    conventions: [
      `The rates give the rupees for one ${c.one}.`,
      'Duty is worked out on the price in rupees. No duty and no freight fall on the material. Taxes that are refunded are left out.',
      'All costs per unit stay as they are unless the question says so. Leave income tax out. Round each sum to the nearest rupee.',
    ],
    checkpoints: [
      amount('saved', 'What the rival saves on each unit', saved, 'Price abroad with duty, times the move of the rate.'),
      amount('follow', 'Yearly profit if the firm lowers its price', follow, 'All units, but a lower price.'),
      amount('hold', 'Yearly profit if the firm holds its price', hold, 'Fewer units also save material and other cost per unit.'),
      amount('fallNow', 'Fall of the profit with material from India', before - follow, 'Lower price times units.', (own) => (own.saved ?? 0) * n, 0.0001),
      amount('fallThen', 'Fall of the profit with material from abroad', drop, 'The material gets cheaper together with the goods of the rival.', (own) => (own.fallNow ?? 0) - n * buy * (a - b), 0.0005),
      amount('extra', `Material from abroad at the new rate: ${extra > 0 ? 'extra cost' : 'saving'} of a year`, Math.abs(extra), 'Take the new rate, and compare with the rupees of today.'),
    ],
    answer: [
      { text: `**(a) Saving of the rival**\n${plain(abroad)} × ${dec(1 + duty / 100, 2)} × (${r2(a)} − ${r2(b)}) = **${inr(saved)}** per unit` },
      {
        text: [
          '**(b) Lower the price or hold it**',
          `Profit before: (${plain(price)} − ${plain(material)} − ${plain(other)}) × ${plain(n)} − ${plain(fixed)} = ${inr(before)}`,
          `**Lower price:** ${plain(price)} − ${plain(saved)} = ₹ ${plain(price - saved)}. (${plain(price - saved)} − ${plain(material + other)}) × ${plain(n)} − ${plain(fixed)} = **${inr(follow)}**`,
          `**Same price, fewer units:** ${plain(units)} units. ${plain(price - material - other)} × ${plain(units)} − ${plain(fixed)} = **${inr(hold)}**`,
          `It is better to **${goWith ? 'lower the price' : 'hold the price'}**, by ${inr(Math.abs(follow - hold))} a year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) With material from abroad**',
          `With material from India the profit falls by ${plain(saved)} × ${plain(n)} = **${inr(before - follow)}**.`,
          `The material from abroad gets cheaper by ${plain(buy)} × ${r2(a - b)} = ₹ ${plain(near(buy * (a - b) * 100) / 100)} per unit, or ${inr(n * buy * (a - b))} a year.`,
          `So the profit would have fallen by only ${inr(before - follow)} − ${inr(n * buy * (a - b))} = **${inr(drop)}**.`,
          `The exposure goes down from ${fc(c, near((abroad * (100 + duty) * n) / 100))} to ${fc(c, near((abroad * (100 + duty) * n) / 100 - buy * n))} a year.`,
        ].join('\n'),
      },
      {
        text: [
          `**(d) Advice: ${change ? 'change the supplier' : 'stay with the supplier in India'}.**`,
          `At the new rate the material from abroad costs ${plain(buy)} × ${r2(b)} = ₹ ${plain(near(buy * b * 100) / 100)} per unit, against ₹ ${plain(material)}. In a year this is a ${extra > 0 ? 'higher cost' : 'saving'} of **${inr(Math.abs(extra))}**.`,
          extra <= 0
            ? 'The firm would pay less and also be steadier: its costs would move with the prices of its rival.'
            : change
              ? `This is within the ${inr(most)} that the board accepts. For it, the firm gets costs that move with the prices of its rival.`
              : `This is more than the ${inr(most)} that the board accepts. The firm can look for a cheaper source, or buy only a part abroad.`,
          '**Against a change:** if the foreign currency rises, the firm no longer gains as it would today. Long ways, minimum orders and doubts about quality count, too. A mix of two suppliers keeps the choice open.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Saving of the rival with duty: ${inr(saved)} per unit`),
      step(1, `Profit with a lower price: ${inr(follow)}`),
      step(1, `Profit with the old price: ${inr(hold)}, and the better way named`),
      step(1, `Fall of the profit by ${inr(before - follow)} with material from India`),
      step(1, `Fall by only ${inr(drop)} with material from abroad`),
      step(1, `${extra > 0 ? 'Extra cost' : 'Saving'} of ${inr(Math.abs(extra))} a year at the new rate`),
      step(1, `Advice to ${change ? 'change' : 'stay'}, held against the limit of the board, and one point against a change`),
    ],
    watch: [
      'The firm has no foreign money, and yet it is exposed through its rival.',
      'Duty falls together with the price in rupees.',
      'For the past take the move of the rate, for the future the new rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables ?? [])[0]?.rows ?? [];
  const [n, price, material, other, fixed] = rows.map((r) => Number((r[1] ?? '').replaceAll(',', ''))) as [number, number, number, number, number];
  const [abroad, duty, a, b, lost, buy, most] = [/goods in for (?:US \$|€) ([\d,]*\d) each/, /pays (\d+)% import/, /from ₹ ([\d.]+\d) to/, /to ₹ ([\d.]+\d), and the rival/, /lose (\d+)% of its units/, /abroad for (?:US \$|€) ([\d,]*\d) per unit/, /up to ₹ ([\d,]*\d) a year/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number];
  const saved = (abroad * a - abroad * b) * (1 + duty / 100);
  const unit = price - material - other;
  const [follow, hold] = [n * (unit - saved) - fixed, n * (1 - lost / 100) * unit - fixed];
  const extra = n * buy * b - n * material;
  return (s.answer[1]?.text ?? '').includes(`**${follow > hold ? 'lower the price' : 'hold the price'}**`)
    && (s.answer[3]?.text ?? '').startsWith(`**(d) Advice: ${extra <= most ? 'change the supplier' : 'stay with the supplier in India'}.**`)
    && agrees(s, { saved, follow, hold, fallNow: n * saved, fallThen: n * saved - n * buy * a + n * buy * b, extra: Math.abs(extra) });
}

export const rivalUnit = unitsFor('R20')(3, 'Cheaper imports on the home market', 'A firm without any foreign money against a rival who imports: profit with a lower price and with fewer units, material from abroad as a cover, and advice on the supplier', { build: patient(build, 1500), verify });
