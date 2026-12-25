import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N13';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['N13.d5'] });
const unit = (n: number) => units[n - 1]!;
const text = (s: { answer: { text: string }[] }) => s.answer.map((p) => p.text).join('\n');
const counts = (k: number, re: RegExp) => {
  const seen: Record<string, number> = {};
  let all = 0;
  sweep(unit(k), (s) => { all += 1; const key = re.exec(text(s))?.[1] ?? 'none'; seen[key] = (seen[key] ?? 0) + 1; });
  return { seen, all };
};

/** The factor of a printed table, worked out here with whole numbers of thousandths, a half going up. */
const factorOf = (n: number, rate: number) => Math.floor(n ** Math.log2(rate / 100) * 1000 + 0.500001) / 1000;
const money = (x: string | undefined) => Number((x ?? '').replace(/[^0-9]/g, ''));

describe('N13 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it.each([
    [1, /\*\*Take (way \d)/, ['way 1', 'way 2', 'way 3']],
    [2, /1\. \*\*(Build|Buy) all/, ['Build', 'Buy']],
    [3, /1\. \*\*(Accept the order and keep|Accept the order and let|Decline)/, ['Accept the order and keep', 'Accept the order and let', 'Decline']],
    [4, /\*\*Take (offer \d)/, ['offer 1', 'offer 2']],
  ] as const)('the advice of unit %i comes out differently', (k, re, ways) => {
    const { seen, all } = counts(k, re);
    expect(Object.keys(seen).sort()).toEqual([...ways].sort());
    for (const n of Object.values(seen)) expect(n / all).toBeGreaterThan(0.15);
  });

  it('no number built between none and all is cheaper than the advice of unit 2, tools included', () => {
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const [first, rate, all, buy] = [/would take ([0-9,]+) hours/, /curve of ([0-9]+)%/, /needs ([0-9]+) /, /fixed ₹ ([0-9,]+) each/].map((re) => money(re.exec(t)?.[1])) as [number, number, number, number];
      const [material, hour, tools] = [0, 1, 2].map((r) => money(s.prompt.tables![0]!.rows[r]![1])) as [number, number, number];
      const cost = (n: number) => (n === 0 ? 0 : n * material + first * n * factorOf(n, rate) * hour + tools) + (all - n) * buy;
      const best = Math.min(cost(0), cost(all));
      for (let n = 1; n < all; n++) expect(cost(n)).toBeGreaterThan(best);
      const value = (id: string) => s.checkpoints.find((c) => c.id === id)!.value;
      expect(value('plan') - value('gain')).toBeCloseTo(best, 0);
    });
  });

  it('in unit 4 offer 1 always brings more in all, and leaves a gap after two quarters', () => {
    sweep(unit(4), (s) => {
      expect(money(/Offer 1 brings ₹ ([0-9,]+) more/.exec(s.prompt.text)?.[1])).toBeGreaterThanOrEqual(5000);
      expect(text(s)).toMatch(/offer 1 would have left a gap of ₹ [1-9]/);
    });
  });

  it('the rate of the whole question varies', () => {
    const rates = new Set<number>();
    sweep(unit(1), (s) => rates.add(s.checkpoints.find((c) => c.id === 'rate')!.value));
    expect(rates.size).toBe(4);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(5), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(6 + 3);
  });
});
