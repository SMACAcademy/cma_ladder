/** N16: three years of quarterly sales, their trend by centred averages, and the forecast of the next year. In the colour of the text. */
import { lineChart } from '../T/T02.drawing';

export function trendAndSeason(sales: readonly number[], trend: readonly number[], rise: number, forecast: readonly number[]): string {
  const last = trend.at(-1) as number;
  const n = sales.length;
  return lineChart({
    x: { from: 1, to: 16, ticks: [[2.5, '2023-24'], [6.5, '2024-25'], [10.5, '2025-26'], [14.5, '2026-27']], title: 'Quarters, from April to June 2023' },
    y: { from: 140, to: 320, ticks: [150, 200, 250, 300].map((v) => [v, String(v)] as const), title: 'Ceiling fans' },
    curves: [
      { points: sales.map((s, i) => [i + 1, s] as const), name: { text: 'Sales', at: [11.7, 305], anchor: 'middle' } },
      { points: [[n, sales[n - 1] as number], ...forecast.map((f, i) => [n + 1 + i, f] as const)], dashed: true, name: { text: 'Forecast', at: [16, 305], anchor: 'end' } },
      { points: trend.map((t, i) => [i + 3, t] as const), thick: true, name: { text: 'Trend', at: [8.7, 205], anchor: 'middle' } },
      { points: [[10, last], [16, last + 6 * rise]], thick: true, dashed: true },
    ],
    dots: sales.map((s, i) => [i + 1, s] as const),
  });
}
