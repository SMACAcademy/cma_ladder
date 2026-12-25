/** R08 drawings: the flows of two swaps with a bank in the middle, and the parties of a credit default swap. */
const t = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}"${more}>${s}</text>`;
const MIDDLE = ' text-anchor="middle"';
const box = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
/** A straight arrow; its head points to the second end. */
function arrow(x1: number, y1: number, x2: number, y2: number, dashed = false): string {
  const [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)];
  const head = dx !== 0 ? `${x2},${y2} ${x2 - 8 * dx},${y2 - 4} ${x2 - 8 * dx},${y2 + 4}` : `${x2},${y2} ${x2 - 4},${y2 - 8 * dy} ${x2 + 4},${y2 - 8 * dy}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5"${dashed ? ' stroke-dasharray="5 4"' : ''}/><polygon points="${head}" fill="currentColor"/>`;
}
const open = (w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`;
const WORDS = '<g fill="currentColor" font-size="12">';

/** Dairy, bank and brick maker in a row, their lenders below. */
export function bankPicture(p: { left: string; right: string; toLeft: string; fromRight: string; ownLeft: string; ownRight: string }): string {
  return [
    open(520, 230),
    box(8, 40, 114, 56) + box(208, 40, 104, 56) + box(398, 40, 114, 56),
    box(8, 170, 114, 40) + box(398, 170, 114, 40),
    arrow(206, 54, 124, 54) + arrow(124, 82, 206, 82),
    arrow(396, 54, 314, 54) + arrow(314, 82, 396, 82),
    arrow(65, 98, 65, 168) + arrow(455, 98, 455, 168),
    WORDS,
    t(65, 72, p.left, MIDDLE) + t(260, 72, 'Bank', MIDDLE) + t(455, 72, p.right, MIDDLE),
    t(65, 194, 'Its lender', MIDDLE) + t(455, 194, 'Its lender', MIDDLE),
    t(165, 44, p.toLeft, MIDDLE) + t(355, 44, p.fromRight, MIDDLE),
    t(165, 100, 'floating', MIDDLE) + t(355, 100, 'floating', MIDDLE),
    t(76, 138, p.ownLeft) + t(444, 138, p.ownRight, ' text-anchor="end"'),
    t(260, 20, 'Fixed payments above, floating ones below', MIDDLE),
    '</g></svg>',
  ].join('');
}

/** Buyer and seller of protection on one line, the borrower below the buyer. */
export function protectionPicture(): string {
  return [
    open(480, 236),
    box(8, 40, 150, 56) + box(322, 40, 150, 56) + box(8, 178, 150, 44),
    arrow(160, 54, 320, 54) + arrow(320, 82, 160, 82, true),
    arrow(50, 98, 50, 176) + arrow(110, 176, 110, 98),
    WORDS,
    t(83, 64, 'Protection buyer', MIDDLE) + t(83, 82, '(holds the bonds)', MIDDLE),
    t(397, 72, 'Protection seller', MIDDLE),
    t(83, 204, 'Borrower', MIDDLE),
    t(240, 44, 'Premium', MIDDLE) + t(240, 100, 'After a credit event:', MIDDLE) + t(240, 118, 'loss on face value', MIDDLE),
    t(10, 142, 'Loan') + t(120, 142, 'Interest, principal'),
    t(290, 204, 'Not a party to the contract', MIDDLE),
    '</g></svg>',
  ].join('');
}
