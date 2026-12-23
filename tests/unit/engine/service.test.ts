import { describe, expect, it } from 'vitest';
import { absoluteTonneKm, breakEvenDays, busKm, commercialTonneKm, fullRateDays, passengerKm, takingsFor } from '@/engine/costing/service';

describe('operating costing', () => {
  it('tonne-km: each stage by its own load, or total distance by the average load', () => {
    const trip = [{ km: 60, tonnes: 10 }, { km: 90, tonnes: 4 }, { km: 150, tonnes: 7 }];
    // 600 + 360 + 1,050; and 300 km × 7 tonnes.
    expect(absoluteTonneKm(trip)).toBe(2010);
    expect(commercialTonneKm(trip)).toBe(2100);
    expect(() => commercialTonneKm([])).toThrow(RangeError);
  });

  it('the two bases agree when the load does not change', () => {
    const trip = [{ km: 40, tonnes: 9 }, { km: 70, tonnes: 9 }];
    expect(absoluteTonneKm(trip)).toBe(commercialTonneKm(trip));
  });

  it('a round trip covers the route twice', () => {
    // 4 × 3 × 2 × 25 × 26 = 15,600 km; 30 passengers.
    const s = { buses: 4, roundTrips: 3, km: 25, days: 26 };
    expect(busKm(s)).toBe(15_600);
    expect(passengerKm({ ...s, passengers: 30 })).toBe(468_000);
  });

  it('takings leave room for commission and profit', () => {
    expect(takingsFor(75_000, 10, 15)).toBe(100_000);
    expect(takingsFor(500)).toBe(500);
    expect(() => takingsFor(1, 60, 40)).toThrow(RangeError);
  });

  it('days at a lower rate count for less', () => {
    expect(fullRateDays([{ days: 5000, rate: 1 }, { days: 2000, rate: 0.5 }])).toBe(6000);
  });

  it('break-even days cover the fixed cost', () => {
    expect(breakEvenDays(1_200_000, 1500, 900)).toBe(2000);
    expect(() => breakEvenDays(1, 10, 10)).toThrow(RangeError);
  });
});
