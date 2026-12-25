/** R09 drawings: the days of a 3 × 9 agreement on a line, and the cost of a loan with and without the agreement. */
import { toDecimals } from '@/engine/math/round';

const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const MIDDLE = ' text-anchor="middle"';
const line = (x1: number, y1: number, x2: number, y2: number, more = ' stroke-width="1.5"') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;

export function timePicture(): string {
  const [a, b, c] = [70, 200, 460];
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 176">',
    line(a, 84, c, 84),
    `<rect x="${b}" y="76" width="${c - b}" height="16" fill="currentColor" fill-opacity="0.18"/>`,
    ...[a, b, c].map((x) => line(x, 74, x, 94, ' stroke-width="2"')),
    '<g fill="currentColor" font-size="12">',
    t(a, 64, 'Today', MIDDLE) + t(b, 64, 'Month 3', MIDDLE) + t(c, 64, 'Month 9', MIDDLE),
    t(a, 114, 'Rate agreed,', MIDDLE) + t(a, 130, 'nothing paid', MIDDLE),
    t(b, 114, 'Settlement:', MIDDLE) + t(b, 130, 'difference,', MIDDLE) + t(b, 146, 'discounted', MIDDLE),
    t(c, 114, 'Interest on', MIDDLE) + t(c, 130, 'the loan is due', MIDDLE),
    t(330, 114, 'Six months covered', MIDDLE),
    t(265, 24, 'Agreement 3 × 9', MIDDLE),
    '</g></svg>',
  ].join('');
}

/** Cost of the loan against the reference rate: `agreed` and `margin` in per cent. */
export function costPicture(agreed: number, margin: number): string {
  const x = (r: number) => 60 + (r - 5) * 68;
  const h = (cost: number) => 220 - (cost - 5) * 32;
  const fixed = agreed + margin;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 268">',
    line(60, 24, 60, 220) + line(60, 220, 420, 220),
    line(x(5), h(5 + margin), x(10), h(10 + margin), ' stroke-width="1.5" stroke-dasharray="7 4"'),
    line(x(5), h(fixed), x(10), h(fixed), ' stroke-width="2.5"'),
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Cost of the loan, % a year'),
    t(52, h(fixed) + 4, toDecimals(fixed, 2), ' text-anchor="end"'),
    t(290, h(fixed) + 20, 'With agreement') + t(172, 198, 'Without agreement'),
    ...[5, 6, 7, 8, 9, 10].map((r) => t(x(r), 236, String(r), MIDDLE)),
    t(240, 258, 'Reference rate on the settlement date, %', MIDDLE),
    '</g></svg>',
  ].join('');
}
