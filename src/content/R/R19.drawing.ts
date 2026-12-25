/** R19 drawing: the life of a forward contract on a line of time, with what can be done before, on and after the due date. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const MIDDLE = ' text-anchor="middle"';
const BOLD = ' font-weight="700"';

export function lifePicture(): string {
  const [made, due, end] = [40, 226, 370];
  const tick = (x: number) => `<line x1="${x}" y1="46" x2="${x}" y2="62" stroke="currentColor" stroke-width="2"/>`;
  const column = (x: number, pairs: readonly (readonly [string, string])[], more: string) => pairs.map(([a, b], i) => t(x, 92 + i * 44, a, more + BOLD) + t(x, 108 + i * 44, b, more)).join('');
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 204">',
    `<line x1="${made}" y1="54" x2="${end}" y2="54" stroke="currentColor" stroke-width="2"/>`,
    tick(made), tick(due), tick(end),
    '<g fill="currentColor" font-size="12">',
    t(4, 34, 'Contract made'), t(due, 34, 'Due date', MIDDLE), t(end, 18, '3 working days', MIDDLE), t(end, 34, 'later', MIDDLE),
    column(24, [['Early delivery', 'swap and interest'], ['Cancellation', 'forward rate']], ''),
    column(due, [['Delivery', 'contract rate'], ['Cancellation', 'spot rate'], ['Extension', 'spot, then new rate']], MIDDLE),
    column(end, [['Closed by bank', 'loss to be paid'], ['Swap cost', 'to be paid'], ['Gain', 'kept back']], MIDDLE),
    '</g></svg>',
  ].join('');
}
