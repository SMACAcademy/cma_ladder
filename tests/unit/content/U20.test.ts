import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U20.pack';
import { templates } from '@/generators/U/U20';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const cellOf = (q: McqQuestion, label: string) => n(rowsOf(q).find((r) => r[0]!.startsWith(label))?.[1]);
/** The numbers of the text in the order in which they are printed. */
const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => n(m[0].replace(/,$/, '')));

describe('U20 audit of schools, hospitals and hotels: templates', () => {
  theorySuite(templates, pack, {
    'U20.fees-that-the-roll-promises': (q) => {
      const [fee, pupils, left, joined, free, booked] = nums(q) as [number, number, number, number, number, number];
      let due = 0;
      for (let quarter = 1; quarter <= 4; quarter++) due += (pupils - free + (quarter > 2 ? joined - left : 0)) * fee;
      return due - booked;
    },
    'U20.sales-the-pharmacy-should-show': (q) => {
      const [rate, booked] = nums(q) as [number, number];
      const sold = cellOf(q, 'Stock on 1 April') + cellOf(q, 'Bought') - cellOf(q, 'Issued') - cellOf(q, 'Out of date') - cellOf(q, 'Stock on 31');
      return sold + (sold * rate) / 100 - booked;
    },
    'U20.ward-income-not-billed': (q) => {
      const [free, booked] = nums(q) as [number, number];
      let due = 0;
      for (const [kind, days, rate] of rowsOf(q)) due += (n(days) - (kind === 'General ward' ? free : 0)) * n(rate);
      return due - booked;
    },
    'U20.room-income-from-occupancy': (q) => {
      const [rooms, tariff, share, days, corp, off, free] = nums(q) as [number, number, number, number, number, number, number];
      const full = (rooms * days * share) / 100 - corp - free;
      return full * tariff + corp * (tariff - (tariff * off) / 100);
    },
    'U20.nights-that-nobody-billed': (q) => {
      const [slept, billed, tariff, , approved, staff] = nums(q) as [number, number, number, number, number, number];
      return (slept - (billed + approved + staff)) * tariff;
    },
    'U20.restaurant-sales-from-food-cost': (q) => {
      const [rate, bought, open, close, meals, booked] = nums(q) as [number, number, number, number, number, number];
      return (100 / rate) * (open + bought - close - meals) - booked;
    },
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U20.where-does-the-receipt-go', /Caution money|next school year|State board/, /^Liability/],
      ['U20.where-does-the-receipt-go', /tuition|wedding|returned late/, /^Income/],
      ['U20.where-does-the-receipt-go', /Admission fees|nothing on its use/, /^Capital/],
      ['U20.where-does-the-receipt-go', /prize|swimming pool|laboratory/, /^Fund/],
      ['U20.kitchen-banquet-and-tickets', /airlines/, /₹ 4\.5 lakh/],
      ['U20.kitchen-banquet-and-tickets', /352 plates/, /₹ 46,800/],
      ['U20.at-the-front-desk', /paid ₹ 6 lakh in advance/, /liability/],
    ];
    const seen = new Set<string>();
    for (const [id, words, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (words.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });
});
