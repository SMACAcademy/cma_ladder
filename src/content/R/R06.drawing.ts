/** R06 drawing: a tree of two periods with the share price and the value of a put at each point. */
import { toDecimals } from '@/engine/math/round';

const n1 = (x: number) => toDecimals(x, 1);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export interface Node { share: string; option: string; note?: string }
/** `columns[i]` holds the i + 1 points after i periods, the highest price first. */
export function tree(columns: readonly (readonly Node[])[], heads: readonly string[], chances: readonly [string, string]): string {
  const [W, H, GAP] = [96, 50, 164];
  const x = (c: number) => 6 + c * GAP;
  const y = (c: number, r: number) => 148 + (r - c / 2) * 96;
  const [lines, words]: [string[], string[]] = [[], []];
  const word = (tx: number, ty: number, text: string, more = '') => words.push(`<text x="${n1(tx)}" y="${n1(ty)}" text-anchor="middle"${more}>${esc(text)}</text>`);
  heads.forEach((h, c) => word(x(c) + W / 2, 14, h, ' font-weight="bold"'));
  columns.forEach((nodes, c) => nodes.forEach((n, r) => {
    const [left, mid] = [x(c), y(c, r)];
    lines.push(`<rect x="${left}" y="${n1(mid - H / 2)}" width="${W}" height="${H}" rx="6" fill="none" stroke="currentColor"${n.note === undefined ? '' : ' stroke-width="2.5"'}/>`);
    word(left + W / 2, mid - 6, n.share);
    word(left + W / 2, mid + 14, n.option, ' font-weight="bold"');
    if (n.note !== undefined) word(left + W / 2, mid + H / 2 + 16, n.note);
    if (c < columns.length - 1) for (const s of [0, 1]) lines.push(`<line x1="${left + W}" y1="${n1(mid)}" x2="${x(c + 1)}" y2="${n1(y(c + 1, r + s))}" stroke="currentColor"/>`);
  }));
  // The chances stand beside the first two branches.
  word(x(0) + W + 22, 110, chances[0]);
  word(x(0) + W + 22, 194, chances[1]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x(columns.length - 1) + W + 6} 276">${lines.join('')}<g fill="currentColor" font-size="12">${words.join('')}</g></svg>`;
}
