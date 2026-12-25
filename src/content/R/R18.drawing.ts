/** R18 drawing: what a bill in dollars costs on the due date without cover, with a forward contract and with a call option, against the spot rate of that day. */
import { grown } from '@/engine/markets/exposure';
import { toDecimals } from '@/engine/math/round';

const text = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, more = '') => `<line x1="${toDecimals(x1, 1)}" y1="${toDecimals(y1, 1)}" x2="${toDecimals(x2, 1)}" y2="${toDecimals(y2, 1)}" stroke="currentColor"${more}/>`;

/** Cost of one dollar on the due date, in rupees. */
export function coverPicture(p: { forward: number; strike: number; premium: number; rate: number; months: number }): string {
  const [low, high] = [88, 98];
  const x = (s: number) => 44 + ((s - low) / (high - low)) * 206;
  const y = (c: number) => 190 - ((c - 88) / (98.5 - 88)) * 170;
  const with_ = (s: number) => Math.min(s, p.strike) + p.premium * grown(p.rate, p.months);
  const lines = [
    line(44, 190, 254, 190), line(44, 190, 44, 14),
    line(x(low), y(low), x(high), y(high), ' stroke-width="1.5"'),
    line(x(low), y(p.forward), x(high), y(p.forward), ' stroke-width="2.5"'),
    line(x(low), y(with_(low)), x(p.strike), y(with_(p.strike)), ' stroke-width="2" stroke-dasharray="6 4"'),
    line(x(p.strike), y(with_(p.strike)), x(high), y(with_(high)), ' stroke-width="2" stroke-dasharray="6 4"'),
  ];
  const right = 260;
  const words = [
    text(right, y(high) + 4, 'No cover'),
    text(right, y(with_(high)) + 1, 'Call option'),
    text(right, y(p.forward) + 8, 'Forward', ' font-weight="700"'),
    ...[90, 92, 94, 96, 98].map((s) => text(x(s), 206, String(s), ' text-anchor="middle"')),
    ...[90, 94, 98].map((c) => text(38, y(c) + 4, String(c), ' text-anchor="end"')),
    text(150, 226, 'Spot rate on the due date, ₹ per US $', ' text-anchor="middle"'),
    text(52, 24, '₹ paid for one dollar'),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 232"><g fill="none">${lines.join('')}</g><g fill="currentColor" font-size="12">${words.join('')}</g></svg>`;
}
