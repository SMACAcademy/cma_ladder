/** R12 drawing: how a depository receipt links the company, the custodian, the depository and the investor. */
const box = (x: number, y: number, w: number, a: string, b: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${a}</text><text x="${x + w / 2}" y="${y + 34}" text-anchor="middle" font-size="12" fill="currentColor">${b}</text>`;
const arrow = (x1: number, y1: number, x2: number, y2: number) => {
  const [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)];
  const head = dx !== 0 ? `${x2},${y2} ${x2 - 7 * dx},${y2 - 4} ${x2 - 7 * dx},${y2 + 4}` : `${x2},${y2} ${x2 - 4},${y2 - 7 * dy} ${x2 + 4},${y2 - 7 * dy}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - 6 * dx}" y2="${y2 - 6 * dy}" stroke="currentColor" stroke-width="1.5"/><polygon points="${head}" fill="currentColor"/>`;
};
const word = (x: number, y: number, t: string, at = 'middle') => `<text x="${x}" y="${y}" text-anchor="${at}" font-size="12" fill="currentColor">${t}</text>`;

export const receiptDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190">${box(4, 22, 120, 'Company', 'in India')}${box(236, 22, 120, 'Custodian', 'in India')}${box(4, 124, 120, 'Investor', 'abroad')}${box(236, 124, 120, 'Depository', 'abroad')}${arrow(124, 43, 236, 43)}${word(180, 36, 'shares')}${arrow(296, 64, 296, 124)}${word(288, 98, 'says: shares are here', 'end')}${arrow(236, 138, 124, 138)}${word(180, 131, 'receipts')}${arrow(124, 156, 236, 156)}${word(180, 172, 'dollars')}</svg>`;
