import { describe, expect, it } from 'vitest';
import { ABSOLUTE, CLINIC_NEED, COMMERCIAL, COST, FARE_ROUTE, LODGE, LODGE_TAKINGS, PASSENGER_KM, SINGLE_DAYS, SINGLE_RENT, STANDING, TAKINGS, pack } from '@/content/C/C21.pack';
import { templates } from '@/generators/C/C21';
import { packSuite } from './C01.suite';

describe('C21 topic pack', () => {
  packSuite(pack, templates, 12);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
  });

  it('the trip and the mini-bus agree with a hand working', () => {
    expect([ABSOLUTE, COMMERCIAL]).toEqual([2550, 2700]);
    // 60,000 standing + 7,200 + 60 × 1,880 = 1,80,000; 6,000 km × 30 passengers.
    expect([STANDING, COST, PASSENGER_KM]).toEqual([60_000, 180_000, 180_000]);
    // 1,80,000 ÷ 75% = 2,40,000 over 6,000 journeys (4 × 2 × 25 × 30).
    expect([TAKINGS, Math.round(FARE_ROUTE * 1e6) / 1e6]).toEqual([240_000, 40]);
  });

  it('the lodge and the clinic agree with a hand working', () => {
    // 5,760 + 2,160 × 1.5 = 9,000; 54,00,000 ÷ 75% = 72,00,000.
    expect([LODGE.single, LODGE.double, SINGLE_DAYS, LODGE_TAKINGS, SINGLE_RENT]).toEqual([5760, 2160, 9000, 7_200_000, 800]);
    expect(CLINIC_NEED).toBe(4000);
    // The second check: 60% of 90,00,000 is the cost; each wrong option is the slip it names.
    expect([0.6 * 9_000_000, 1.4 * LODGE.cost, 1.15 * LODGE_TAKINGS, Math.round(LODGE.cost / 0.85)].map(Math.round)).toEqual([5_400_000, 7_560_000, 8_280_000, 6_352_941]);
  });
});
