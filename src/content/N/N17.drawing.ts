/** N17: sales that jump to a new level, and two smoothed forecasts that follow at different speeds. In the colour of the text. */
import { lineChart } from '../T/T02.drawing';

export function twoConstants(sales: readonly number[], quick: readonly number[], slow: readonly number[]): string {
  const points = (xs: readonly number[]) => xs.map((v, i) => [i + 1, v] as const);
  return lineChart({
    x: { from: 1, to: sales.length, ticks: sales.map((_, i) => [i + 1, String(i + 1)] as const), title: 'Month' },
    y: { from: 90, to: 155, ticks: [100, 120, 140].map((v) => [v, String(v)] as const), title: 'Units' },
    curves: [
      { points: points(sales), thick: true, name: { text: 'Sales', at: [4, 144], anchor: 'middle' } },
      { points: points(quick), name: { text: 'Constant 0.5', at: [7.95, 129.5], anchor: 'end' } },
      { points: points(slow), dashed: true, name: { text: 'Constant 0.2', at: [5.3, 105], anchor: 'start' } },
    ],
    dots: points(sales),
  });
}
