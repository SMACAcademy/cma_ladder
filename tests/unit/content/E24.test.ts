import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E24.pack';
import { templates } from '@/generators/E/E24';
import { leastSquares, movingForecast, trendForecast } from '@/generators/E/E24.math';
import { METHOD_SCENES, NEW_SCENES, RUN_SCENES, RUN_USES } from '@/generators/E/E24.words';
import { answerText, builderFor, checkFigures, num, nums, rowsOf, topicSuite } from './E24.suite';

describe('E24 demand forecasting', () => {
  topicSuite(pack, templates, true);
});

describe('E24 figures reworked from the printed question', () => {
  const build = builderFor(templates);
  const sales = (q: Parameters<typeof rowsOf>[0]) => rowsOf(q).map((r) => num(r[1])) as [number, number, number, number, number];

  it('helpers give hand-worked results', () => {
    expect(movingForecast([400, 460, 520, 610])).toBe(530);
    expect(trendForecast([500, 0, 0, 0, 620], 2)).toBe(680);
    expect(leastSquares([200, 220, 260, 270, 300])).toEqual({ a: 250, b: 25, sumXY: 250, sumXX: 10 });
  });

  it('moving-average and moving-change', () => {
    checkFigures(templates, 'E24.moving-average', (q) => {
      const y = sales(q);
      return { answer: (y[2] + y[3] + y[4]) / 3, key: (y[0] + y[1] + y[2] + y[3] + y[4]) / 5 };
    });
    checkFigures(templates, 'E24.moving-change', (q) => {
      const y = sales(q);
      const old = (y[1] + y[2] + y[3]) / 3;
      return { answer: (y[2] + y[3] + y[4]) / 3 - old, key: y[4] - old };
    });
  });

  it('trend and growth', () => {
    checkFigures(templates, 'E24.trend', (q) => {
      const y = sales(q);
      const ahead = Number(/forecast for (\d{4})/.exec(q.prompt.text)?.[1]) - 2025;
      return { answer: y[4] + (ahead * (y[4] - y[0])) / 4, key: y[4] + (ahead * (y[4] - y[0])) / 5 };
    });
    checkFigures(templates, 'E24.growth', (q) => {
      const [base, , rate, to] = nums(q.prompt.text) as [number, number, number, number];
      const n = to - 2025;
      return { answer: Math.round(base * (1 + rate / 100) ** n), key: base * (1 + (n * rate) / 100) };
    });
  });

  it('least squares', () => {
    const dot = (y: number[]) => -2 * (y[0] ?? 0) - (y[1] ?? 0) + (y[3] ?? 0) + 2 * (y[4] ?? 0);
    const mean = (y: number[]) => y.reduce((a, b) => a + b, 0) / 5;
    checkFigures(templates, 'E24.ls-slope', (q) => ({ answer: dot(sales(q)) / 10, key: dot(sales(q)) / 5 }));
    checkFigures(templates, 'E24.ls-full', (q) => ({ answer: mean(sales(q)) + (3 * dot(sales(q))) / 10, key: mean(sales(q)) + (3 * dot(sales(q))) / 5 }));
    checkFigures(templates, 'E24.ls-forecast', (q) => {
      const [, , a, b, year] = nums(q.prompt.text) as [number, number, number, number, number];
      return { answer: a + b * (year - 2023), key: a + b * (year - 2025) };
    });
  });

  it('surveys and staff estimates', () => {
    checkFigures(templates, 'E24.survey-scale', (q) => {
      const [sample, yes, all] = nums(q.prompt.text) as [number, number, number];
      return { answer: (all / sample) * yes, key: all };
    });
    const weighted = (q: Parameters<typeof rowsOf>[0]) => rowsOf(q).reduce((s, r) => s + (num(r[1]) * num(r[2])) / 100, 0);
    checkFigures(templates, 'E24.intentions', (q) => ({ answer: weighted(q), key: num(rowsOf(q)[0]?.[1]) + num(rowsOf(q)[1]?.[1]) }));
    checkFigures(templates, 'E24.staff-estimates', (q) => ({ answer: weighted(q), key: rowsOf(q).reduce((s, r) => s + num(r[1]), 0) }));
  });

  it('market tests', () => {
    checkFigures(templates, 'E24.test-effect', (q) => {
      const rise = (i: number) => ((num(rowsOf(q)[i]?.[2]) - num(rowsOf(q)[i]?.[1])) / num(rowsOf(q)[i]?.[1])) * 100;
      return { answer: Math.round(rise(0) - rise(1)), key: rise(0) };
    });
    checkFigures(templates, 'E24.price-test', (q) => {
      const cost = num(q.prompt.text.split('costs')[1]);
      const rows = rowsOf(q).map((r) => ({ p: num(r[0]), u: num(r[1]) }));
      const top = [...rows].sort((a, b) => b.p * b.u - a.p * a.u)[0] as { p: number; u: number };
      return { answer: Math.max(...rows.map((r) => (r.p - cost) * r.u)), key: (top.p - cost) * top.u };
    });
  });

  it('word banks are keyed as planned', () => {
    expect(METHOD_SCENES.filter((s) => s.text.includes('salespeople') || s.text.includes('sales managers')).every((s) => s.is === 'sales')).toBe(true);
    expect(METHOD_SCENES.filter((s) => s.text.includes('specialists') || s.text.includes('professors')).every((s) => s.is === 'expert')).toBe(true);
    expect(NEW_SCENES.filter((s) => s.text.includes('shop owner')).every((s) => s.is === 'dealer')).toBe(true);
    expect(RUN_SCENES.filter((s) => /year|decade/.test(s.text)).every((s) => s.is === 'longRight')).toBe(true);
    expect(RUN_USES.filter((s) => s.in)).toHaveLength(5);
    const q = build('E24.run', 5);
    expect(answerText(q)).toMatch(/^(Short-run forecast: existing|Long-run forecast: capacity)/);
  });
});
