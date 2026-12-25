import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K28';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('K28 written units', () => {
  it('belong to Paper 16, one of them a whole question, and every box names the direction that the answer gives', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) {
      expect(u.paperId).toBe('P16');
      const seen = new Set<string>();
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
      expect(seen.size, u.id).toBe(2);
    }
  });

  it('worked by hand: a month against two standards', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['15 kg at ₹ 105 | 16 kg at ₹ 109 | 6,850 kg at ₹ 114', '3 hours at ₹ 70 | 3 hours at ₹ 75 | 1,110 hours at ₹ 76']);
    expect(s.prompt.text).toContain('it made 400.');
    const [workPrice, workUse, work] = [-5 * 6850, (6400 - 6850) * 105, -1110 + 90 * 70];
    expect(values(s)).toEqual({ planPrice: 4 * 6850, workPrice: -workPrice, planUse: 400 * 105, workUse: -workUse, work, operating: -(workPrice + workUse + work) });
  });

  it('worked by hand: is the bonus due?', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/market of 25,000 units and a share of 20%.* came to 33,000 units\. The firm sold 6,400\./);
    expect(cells(s)[0]).toBe('₹ 1,050 | ₹ 1,080 | ₹ 1,088');
    expect(values(s)).toEqual({ size: 1600 * 270, share: 200 * 270, volume: 1400 * 270, planPrice: 30 * 6400, ownPrice: 8 * 6400, own: 54_000 - 51_200 });
    expect(s.answer.at(-1)!.text).toContain('**No.**');
  });

  it('the bonus is due in some seasons and not in others, with sales above the budget and below it', () => {
    const ends = new Set<string>();
    sweep(unit(2), (s) => ends.add(`${/\*\*(Yes|No)\.\*\*/.exec(s.answer.at(-1)!.text)![1]} ${/sold (more|less) than/.exec(s.prompt.text)![1]}`));
    expect(ends.size).toBe(4);
  });

  it('worked by hand: the buyer who pays in dollars', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['$ 3.40 | $ 3.80 | $ 3.90', '₹ 87 | ₹ 84 | ₹ 84']);
    expect(s.prompt.text).toContain('used 4,500 kg');
    // In rupees a kg: 295.80 planned, 285.60 at the new rate, 319.20 in the world market, 327.60 paid.
    expect(values(s)).toEqual({ total: 143_100, exchange: 45_900, market: 151_200, planning: 105_300, buyer: 37_800 });
    expect((327.6 - 295.8) * 4500).toBeCloseTo(143_100, 6);
  });

  it('worked by hand: three requests, of which one is refused', () => {
    const s = deskSheet(unit(4), 11);
    expect(s.prompt.text).toMatch(/made 1,500 cooking pots.*standard is 2 kg.*at ₹ 90\. In the month 3,980 kg were bought and used at ₹ 84\. .* ₹ 64,320 adverse/);
    const planning = -1500 * 0.6 * 90 + 5 * 3980;
    expect(values(s)).toEqual({ event: 27_000, plan: 54_000, market: 19_900, planning: -planning, operating: 64_320 + planning });
    const places = new Set<string>();
    sweep(unit(4), (x) => places.add(/Reason (\d)\D[^\n]*: no\./.exec(x.answer[0]!.text)![1]!));
    expect(places).toEqual(new Set(['1', '2', '3']));
  });

  it('a slip in the first part moves the second one as well', () => {
    // The price revised by 3 and not by 4: the usual 61,650 leaves more for the buyer.
    expect(deskSheet(unit(1), 11).checkpoints.find((c) => c.id === 'workPrice')!.fromOwn!({ planPrice: 3 * 6850 })).toBe(61_650 - 20_550);
    expect(deskSheet(unit(3), 11).checkpoints.find((c) => c.id === 'buyer')!.fromOwn!({ total: 143_100, planning: 100_000 })).toBe(43_100);
  });

  it('a month against two standards: each cause fits the direction, and the answer names only what the case names', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const text = s.answer.at(-1)!.text;
      const [, way, paid] = /The other ₹ [\d,]+ (adverse|favourable) is the firm’s own doing: it paid (less|more) than/.exec(text)!;
      expect(paid).toBe(way === 'favourable' ? 'less' : 'more');
      expect(/overtime|higher-paid/.test(text)).toBe(way === 'adverse');
      const cause = /comes from (?:the )(?:new )?(.+?) \(₹ [\d,]+ (adverse|favourable)\)/.exec(text)!;
      const word = { 'demand of the city': 'the city now asks', 'health rule': 'new health rule', 'safety rule': 'new safety rule', design: 'new design', frame: 'the frame was redesigned', lid: 'the lid was redesigned' }[cause[1]!];
      expect(s.prompt.text).toContain(word);
      // A rule asks for more material, and a redesign saves some.
      expect(cause[2]).toBe(/demand|rule/.test(cause[1]!) ? 'adverse' : 'favourable');
      expect(s.prompt.text).toContain('expected to last');
      seen.add(`${way} ${cause[1]}`);
    });
    expect(seen.size).toBeGreaterThan(8);
  });

  it('the season: “but” and “although” fit what the market did', () => {
    sweep(unit(2), (s) => {
      const [, sales, word, now, plan] = /Sales were (above|below) the budget, (but|although) the market came to (?:only )?([\d,]+) units in place of ([\d,]+)\./.exec(s.answer.at(-1)!.text)!;
      const grew = Number(now!.replace(/,/g, '')) > Number(plan!.replace(/,/g, ''));
      expect(word).toBe((sales === 'above') === grew ? 'but' : 'although');
    }, 600);
  });

  it('three requests: a rule is named in every case, and the works did use more than the revised standard', () => {
    sweep(unit(4), (s) => {
      expect(s.prompt.text).toMatch(/A new (safety |electrical |health )?rule/);
      expect(s.answer.at(-1)!.text).toMatch(/Usage: [^=]+= ₹ [\d,]+ adverse\./);
    }, 600);
  });
});
