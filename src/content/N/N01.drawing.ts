/** The graph of N01: the melt of Tamra Foundry. Lines carry numbers and corners letters, explained in a list under the axis, so that no line runs through a word. In the colour of the text. */
import type { Point } from '@/engine/operations/linear';

export function meltPicture(region: readonly [Point, Point, Point], costs: readonly string[]): string {
  const X = (x: number) => 38 + 2.3 * x;
  const Y = (y: number) => 255 - 2.3 * y;
  const line = (p: Point, q: Point, more = '') => `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="currentColor" stroke-width="1.5"${more}/>`;
  const text = (x: number, y: number, s: string, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
  const [a, b, c] = region;
  const list = [
    ['1', 'Order: x + y ≥ 90', 'A', `(${a[0]}, ${a[1]}): ${costs[0]}`],
    ['2', 'Copper: 2x ≥ y', 'B', `(${b[0]}, ${b[1]}): ${costs[1]}`],
    ['3', 'Impurity: x ≤ 2y', 'C', `(${c[0]}, ${c[1]}): ${costs[2]}`],
    ['4', 'Supply: y ≤ 50', 'Z', `Cost of ${costs[0]}`],
  ] as const;
  const body = [
    `<polygon points="${region.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" opacity="0.18"/>`,
    line([0, 0], [120, 0]), line([0, 0], [0, 90]),
    line([0, 90], [90, 0]), line([0, 0], [41, 82]), line([0, 0], [112, 56]), line([0, 50], [120, 50]),
    // 45x + 30y = 3,300 passes through A.
    line([18, 83], [54, 29], ' stroke-dasharray="5 4"'),
    ...region.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4"/>`),
    text(X(4), Y(90) - 8, '1'), text(X(41) + 8, Y(82) + 4, '2'), text(X(112) + 8, Y(56) + 4, '3'), text(X(120) + 8, Y(50) + 4, '4'), text(X(18), Y(83) - 7, 'Z', 'middle'),
    text(X(a[0]) + 9, Y(a[1]) - 8, 'A'), text(X(b[0]) - 8, Y(b[1]) - 10, 'B', 'middle'), text(X(c[0]), Y(c[1]) + 21, 'C', 'middle'),
    text(X(64), Y(42), 'Feasible', 'middle'),
    ...[20, 40, 60, 80, 100].map((k) => text(X(k), Y(0) + 17, String(k), 'middle')),
    ...[20, 40, 60, 80].map((k) => text(X(0) - 7, Y(k) + 4, String(k), 'end')),
    text(X(60), Y(0) + 34, 'x: tonnes of grade P', 'middle'), text(4, 14, 'y: tonnes of grade Q'),
    ...list.flatMap(([i, s, j, t], k) => [text(12, 312 + 19 * k, i), text(28, 312 + 19 * k, s), text(200, 312 + 19 * k, j), text(216, 312 + 19 * k, t)]),
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 380"><g fill="currentColor" font-size="12">${body}</g></svg>`;
}
