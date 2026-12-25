/** V05: the feasible shares of two projects under two budgets, drawn from the figures of the lesson. */
import { corners, type Limit } from '@/engine/operations/linear';

const [LEFT, BASE, SIDE] = [50, 220, 180];
const x = (share: number) => LEFT + SIDE * share;
const y = (share: number) => BASE - SIDE * share;
const dot = ([a, b]: readonly [number, number]) => `${Math.round(x(a) * 10) / 10},${Math.round(y(b) * 10) / 10}`;

export const NOW: Limit = { a: 60, b: 40, sense: '<=', rhs: 70 };
export const NEXT: Limit = { a: 30, b: 60, sense: '<=', rhs: 60 };
const ONCE: Limit[] = [{ a: 1, b: 0, sense: '<=', rhs: 1 }, { a: 0, b: 1, sense: '<=', rhs: 1 }];
/** The corners of the region, from the axis of B round to the origin. */
export const CORNERS = corners([NOW, NEXT, ...ONCE]);
export const BEST: readonly [number, number] = [0.75, 0.625];

const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const middle = ' text-anchor="middle"';

export const region =
  '<svg viewBox="0 0 360 256" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<polygon points="${CORNERS.map(dot).join(' ')}" fill="currentColor" fill-opacity="0.12"/>` +
  `<g fill="none" stroke="currentColor"><path d="M${LEFT} 34V${BASE}H236" stroke-width="1.5"/><path d="M${x(1)} ${y(0)}V${y(1)}H${LEFT}" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/><path d="M${dot([0.5, 1]).replace(',', ' ')}L${dot([1, 0.25]).replace(',', ' ')}M${dot([0, 1]).replace(',', ' ')}L${dot([1, 0.5]).replace(',', ' ')}" stroke-width="2"/><path d="M191 104L233 83" stroke-width="1" stroke-opacity="0.6"/></g>` +
  `<circle cx="${x(BEST[0])}" cy="${y(BEST[1])}" r="5" fill="currentColor"/>` +
  `<g fill="currentColor" font-size="12">${text(LEFT, 22, 'Share of B', middle)}${text(44, 44, '100%', ' text-anchor="end"')}${text(44, 224, '0', ' text-anchor="end"')}${text(x(1), 238, '100%', middle)}${text(130, 238, 'Share of A', middle)}${text(240, 134, 'Budget in a year')}${text(240, 180, 'Budget now')}${text(240, 62, 'Best plan:', ' font-weight="700"')}${text(240, 79, '75% of A and')}${text(240, 96, '62.5% of B')}</g></svg>`;
