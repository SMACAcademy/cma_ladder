/** R05 drawing: the result at expiry of four mixtures, in four small fields with one scale. */
import { resultAt, type Leg } from '@/engine/markets/optionPayoff';
import { toDecimals } from '@/engine/math/round';

const n1 = (x: number) => toDecimals(x, 1);
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="currentColor"${more}/>`;

export interface Field { title: string; legs: readonly Leg[]; bends: readonly number[] }
/** A word at a share price: just above or below the nil line, or `dy` below the curve; `side` shifts it to the left or right of that price. */
export interface Mark { at: number; text: string; place: 'over' | 'under' | number; side?: -1 | 1 }

export function fourMixtures(fields: readonly (Field & { marks: readonly Mark[] })[], from: number, to: number): string {
  const [lines, words]: [string[], string[]] = [[], []];
  fields.forEach((f, i) => {
    const [ox, oy] = [4 + (i % 2) * 214, 4 + Math.floor(i / 2) * 146];
    const nil = oy + 72;
    const x = (s: number) => ox + 8 + ((s - from) * 186) / (to - from);
    const y = (s: number) => nil - resultAt(f.legs, s) * 0.75;
    lines.push(line(ox + 8, oy + 22, ox + 8, oy + 134), line(ox + 8, nil, ox + 196, nil));
    lines.push(`<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${[from, ...f.bends, to].map((s) => `${n1(x(s))},${n1(y(s))}`).join(' ')}"/>`);
    words.push(`<text x="${ox + 8}" y="${oy + 13}" font-weight="bold">${f.title}</text>`);
    for (const m of f.marks) {
      const h = m.place === 'over' ? nil - 6 : m.place === 'under' ? nil + 16 : y(m.at) + m.place;
      words.push(`<text x="${n1(x(m.at) + (m.side ?? 0) * 9)}" y="${n1(h)}"${m.side === 1 ? '' : ` text-anchor="${m.side === -1 ? 'end' : 'middle'}"`}>${m.text}</text>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 426 290">${lines.join('')}<g fill="currentColor" font-size="12">${words.join('')}</g></svg>`;
}
