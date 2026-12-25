/** R22 drawing: three blocks, each with its entries, its own fingerprint and that of the block before. */
const line = (x: number, y: number, t: string, bold = false) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12"${bold ? ' font-weight="700"' : ''} fill="currentColor">${t}</text>`;
const block = (x: number, n: number, own: string, before: string) =>
  `<rect x="${x}" y="24" width="100" height="106" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>${line(x + 50, 42, `Block ${n}`, true)}${line(x + 50, 62, 'entries')}<line x1="${x}" y1="72" x2="${x + 100}" y2="72" stroke="currentColor" stroke-width="1"/>${line(x + 50, 90, `before: ${before}`)}${line(x + 50, 116, `own: ${own}`)}`;
const link = (x: number) => `<line x1="${x}" y1="86" x2="${x + 20}" y2="86" stroke="currentColor" stroke-width="1.5"/><polygon points="${x},86 ${x + 7},82 ${x + 7},90" fill="currentColor"/>`;

export const chainDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190">${block(4, 1, '7F2', 'none')}${link(108)}${block(130, 2, 'C41', '7F2')}${link(234)}${block(256, 3, '9AE', 'C41')}${line(180, 156, 'Change an entry in block 1, and 7F2 is wrong.')}${line(180, 176, 'Then blocks 2 and 3 no longer fit.')}</svg>`;
