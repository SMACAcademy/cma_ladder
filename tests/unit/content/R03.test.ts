import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R03.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/R/R03';
import { answerOf, build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]!.replace(/,/g, ''));
const inr = (x: number) => `₹ ${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
const outcome = (x: number) => `${x < 0 ? 'Loss' : 'Gain'} of ${inr(x)}`;
const lots = (x: number) => `${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${Math.round(Math.abs(x)) === 1 ? 'lot' : 'lots'}`;
const fund = (q: Question) => ({ v: d(q, /worth ₹ ([\d,.]+) crore/) * 1e7, b: d(q, /a beta of ([\d.]+\d)/), lot: d(q, /Futures stand at ([\d,]+),/) * d(q, /stands for ₹ (\d+) for/) });
/** The printed number of lots brings the beta within half a lot of the aim. */
function near(q: McqQuestion, aim: number) {
  const { v, b, lot } = fund(q);
  const said = (answerOf(q).startsWith('Sell') ? -1 : 1) * n(answerOf(q).replace(/\D/g, ''));
  expect(Math.abs(b + (said * lot) / v - aim), q.id).toBeLessThanOrEqual(lot / v / 2 + 1e-9);
  return answerOf(q);
}

describe('R03 hedging with futures: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R03.price-after-the-hedge': (q) => {
        const [, f1, s2, f2] = rs(q) as [number, number, number, number];
        // First futures price less the last basis.
        return f1 - (f2 - s2);
      },
      'R03.result-of-goods-and-futures': (q) => {
        const [s1, f1, s2, f2] = rs(q) as [number, number, number, number];
        const units = d(q, /holds ([\d,]+) /);
        // The basis at the start less the basis at the end.
        return outcome((f1 - s1 - (f2 - s2)) * units);
      },
      'R03.lots-for-the-whole-quantity': (q) => `${q.prompt.text.includes(' need ') ? 'Buy' : 'Sell'} ${lots((d(q, /(?:need|for sale) ([\d,]+) /) * pc(q)[0]!) / 100 / d(q, /One lot has ([\d,]+) /))}`,
      'R03.lots-with-the-best-ratio': (q) => {
        const [s, f] = rs(q) as [number, number];
        const r = d(q, /correlation is \+([\d.]+\d)/);
        const all = d(q, /will (?:buy|sell) ([\d,]+) /) / d(q, /futures has ([\d,]+) /);
        const said = Number(answerOf(q).replace(/\D/g, ''));
        const spread = (h: number) => s * s + h * h * f * f - 2 * h * r * s * f;
        // One lot more or less gives a larger spread.
        for (const other of [said - 1, said + 1]) expect(spread(other / all)).toBeGreaterThan(spread(said / all));
        return answerOf(q);
      },
      'R03.ratio-of-least-variance': (q) => (d(q, /two is \+([\d.]+\d)/) * pc(q)[0]!) / pc(q)[1]!,
      'R03.how-much-of-the-variance-goes': (q) => d(q, /of \+([\d.]+\d)/) ** 2 * 100,
      'R03.risk-left-after-the-hedge': (q) => {
        const [s, f] = rs(q) as [number, number];
        const r = d(q, /correlation is \+([\d.]+\d)/);
        const h = (r * s) / f;
        return d(q, /holds ([\d,]+) /) * Math.sqrt(s * s + h * h * f * f - 2 * h * r * s * f);
      },
      'R03.price-after-rolling-over': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => [n(r[1]), n(r[2])] as const);
        return rows.reduce((p, [a, b]) => p + (a - b), rs(q)[0]!);
      },
      'R03.lots-for-a-whole-portfolio': (q) => near(q, 0),
      'R03.lots-for-a-part-cover': (q) => near(q, fund(q).b * (1 - pc(q)[0]! / 100)),
      'R03.lots-for-another-beta': (q) => near(q, d(q, /wants a beta of ([\d.]+\d)/)),
      'R03.beta-after-the-trade': (q) => {
        const { v, b, lot } = fund(q);
        return b + ((q.prompt.text.includes('has bought') ? 1 : -1) * d(q, /has (?:bought|sold) ([\d,]+) lots/) * lot) / v;
      },
      'R03.portfolio-and-futures-together': (q) => {
        const { v, b } = fund(q);
        const s = q.prompt.text.includes('has fallen') ? -1 : 1;
        const futures = (d(q, /Futures stand at ([\d,]+),/) - d(q, /futures stand at ([\d,]+) and are/)) * d(q, /stands for ₹ (\d+) for/) * d(q, /sells ([\d,]+) lots/);
        return outcome((s * v * b * pc(q)[0]!) / 100 + futures);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both directions come up', () => {
    const want: [string, RegExp[]][] = [
      ['R03.result-of-goods-and-futures', [/^Gain/, /^Loss/]],
      ['R03.lots-for-the-whole-quantity', [/^Buy/, /^Sell/]],
      ['R03.lots-with-the-best-ratio', [/^Buy/, /^Sell/]],
      ['R03.lots-for-another-beta', [/^Buy/, /^Sell/]],
      ['R03.portfolio-and-futures-together', [/^Gain/, /^Loss/]],
    ];
    for (const [id, kinds] of want) {
      const all = Array.from({ length: 300 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
      for (const re of kinds) expect(all.filter((x) => re.test(x)).length, `${id} ${re}`).toBeGreaterThan(75);
    }
  });

  it('percentages take the singular, and no goods whose futures are suspended until March 2027 turn up', () => {
    const all = [JSON.stringify(pack), ...templates.flatMap((t) => Array.from({ length: 150 }, (_, i) => JSON.stringify(build(templates, t.id, i + 1))))];
    for (const text of all) {
      expect(text).not.toMatch(/% (?:of the \w+ )?(?:are|stay)\b|(?<![\d,.])1 (?:lots|points|days)\b/);
      expect(text).not.toMatch(/\bchana\b|soya|wheat|mustard|moong|palm oil/);
    }
  });
  it('rolling over: the reason for the wrong option does not deny that the gaps count', () => {
    for (let s = 1; s <= 100; s++) expect(JSON.stringify(build(templates, 'R03.price-after-rolling-over', s))).not.toContain('no gain or loss of the firm');
  });
});
