/** V27 drawing: new ETF units are made in lots between fund and dealer, and pass in small numbers over the exchange to investors. */
const BOXES = [
  { x: 6, a: 'Fund', b: 'holds the shares' },
  { x: 130, a: 'Large dealer', b: 'closes gaps' },
  { x: 254, a: 'Investors', b: 'on the exchange' },
] as const;
const mid = (x: number) => x + 50;
const label = (x: number, y: number, t: string) => `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;

export const etfDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200"><g fill="none" stroke="currentColor" stroke-width="1.5">${BOXES.map((b) => `<rect x="${b.x}" y="70" width="100" height="50" rx="4"/>`).join('')}<path d="M172 70V44H64V66M60 60L64 67L68 60"/><path d="M50 120V146H166V124M162 130L166 123L170 130"/><path d="M194 120V146H310V124M306 130L310 123L314 130"/><path d="M304 70V44H190V66M186 60L190 67L194 60"/></g><g fill="currentColor" font-size="12">${BOXES.map((b) => `<text x="${mid(b.x)}" y="91" text-anchor="middle" font-weight="700">${b.a}</text>${label(mid(b.x), 109, b.b)}`).join('')}${label(118, 34, 'Basket of shares')}${label(247, 34, 'Money')}${label(108, 164, 'Units in large lots')}${label(252, 164, 'Single units')}${label(180, 190, 'If the units are cheap, all arrows turn round')}</g></svg>`;
