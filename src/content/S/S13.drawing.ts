import { toDecimals } from '@/engine/math/round';
/** Picture for S13: a loan before (five desks with waits between them) and after (one adviser; experts for the difficult few). */
const box = (x: number, y: number, w: number, h: number, lines: string[], strong = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="currentColor" fill-opacity="${strong ? 0.14 : 0.05}" stroke="currentColor"/>${lines
    .map((t, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 15}" text-anchor="middle">${t}</text>`)
    .join('')}`;
const arrow = (x1: number, y1: number, x2: number, y2: number, dashed = false) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const tip = (d: number) => `${toDecimals(x2 - 8 * Math.cos(a + d), 1)} ${toDecimals(y2 - 8 * Math.sin(a + d), 1)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" fill="none"${dashed ? ' stroke-dasharray="4 3"' : ''}/><path d="M${tip(0.45)}L${x2} ${y2}L${tip(-0.45)}" stroke="currentColor" fill="none"/>`;
};

export const DESKS = ['Receive', 'Enter', 'Check', 'Price', 'Write'] as const;
/** Working minutes at each desk, and waiting hours before each following desk. */
export const MINUTES = [10, 15, 30, 20, 15] as const;
export const WAITS = [10, 12, 14, 10.5] as const;

export function loanPicture(): string {
  const out: string[] = ['<text x="4" y="16" font-weight="700" font-size="14">Before: five desks, 6 working days</text>'];
  DESKS.forEach((d, i) => {
    const y = 28 + i * 52;
    out.push(box(100, y, 160, 30, [`${d}: ${MINUTES[i]} minutes`], true));
    if (i > 0) out.push(arrow(180, y - 22, 180, y, true), `<text x="192" y="${y - 7}" font-style="italic">waits ${WAITS[i - 1]} hours</text>`);
  });
  const y = 318;
  out.push(
    `<text x="4" y="${y}" font-weight="700" font-size="14">After: one adviser</text>`,
    box(4, y + 40, 80, 40, ['Application'], false),
    box(150, y + 14, 206, 40, ['Adviser: whole case, 90 minutes', '(9 of 10 cases)'], true),
    box(150, y + 74, 206, 40, ['Adviser with an expert', '(1 of 10 cases)'], false),
    arrow(84, y + 56, 150, y + 36),
    arrow(84, y + 66, 150, y + 92),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const LOAN_ALT = 'Two pictures of the way of a loan. Before: five desks one below the other, receive 10 minutes, enter 15, check 30, price 20, write 15, with waits of 10, 12, 14 and 10.5 hours between them; six working days in all. After: an application goes straight to one adviser, who does the whole case in 90 minutes in nine of ten cases; in one of ten cases the adviser calls an expert.';
