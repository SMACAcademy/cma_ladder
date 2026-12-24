/** V02 drawing: net present value of two rivals at rising rates, with the crossover. Drawn in the colour of the text. */
import { crossovers, npvAt, ratesOfReturn } from '@/engine/investment/rates';
import { toDecimals } from '@/engine/math/round';

/** `quick` and `slow` in thousands of rupees; both cost the same. */
export function profilePicture(quick: readonly number[], slow: readonly number[]): string {
  const x = (rate: number) => 44 + rate * 12;
  const y = (npv: number) => 250 - npv * 0.31;
  const curve = (f: readonly number[], dash: string) =>
    `<polyline fill="none" stroke="currentColor" stroke-width="2"${dash} points="${Array.from({ length: 16 }, (_, i) => `${x(i * 2)},${toDecimals(y(npvAt(f, i * 2)), 1)}`).join(' ')}"/>`;
  const [cross, a, b] = [crossovers(quick, slow)[0] ?? 0, ratesOfReturn(quick)[0] ?? 0, ratesOfReturn(slow)[0] ?? 0];
  const [cx, cy] = [Math.round(x(cross)), Math.round(y(npvAt(quick, cross)))];
  const t = (tx: number, ty: number, s: string, more = '') => `<text x="${tx}" y="${ty}"${more}>${s}</text>`;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 312">',
    `<line x1="44" y1="22" x2="44" y2="300" stroke="currentColor" stroke-width="1.5"/><line x1="44" y1="250" x2="420" y2="250" stroke="currentColor" stroke-width="1.5"/>`,
    curve(quick, ' stroke-dasharray="7 4"'),
    curve(slow, ''),
    `<circle cx="${cx}" cy="${cy}" r="4" fill="currentColor"/><line x1="${cx}" y1="${cy - 7}" x2="${cx}" y2="152" stroke="currentColor"/>`,
    '<g fill="currentColor" font-size="12">',
    t(6, 14, 'Net present value'),
    t(130, 60, `Plan Slow, IRR ${toDecimals(b, 1)}%`),
    t(56, 226, `Plan Quick, IRR ${toDecimals(a, 1)}%`),
    t(cx, 142, `Crossover at ${toDecimals(cross, 1)}%`, ' text-anchor="middle"'),
    t(x(10), 268, '10%', ' text-anchor="middle"'),
    t(x(20), 268, '20%', ' text-anchor="middle"'),
    t(x(30), 240, '30%', ' text-anchor="middle"'),
    t(110, 300, 'Cost of capital, to the right'),
    '</g></svg>',
  ].join('');
}
