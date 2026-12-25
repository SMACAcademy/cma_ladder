/** V23 drawing: who founds, watches, invests and keeps, around the pool that belongs to the unit holders. */
const box = (x: number, y: number, w: number, s: string, bold = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="${bold ? 2.5 : 1.5}"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
const word = (x: number, y: number, s: string) => `<text x="${x}" y="${y}">${s}</text>`;

export const partiesDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 290"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M160 38L90 84M200 38L262 84M130 98H160M72 112V160M270 112V160M60 188V244M292 188V244M230 258H246"/></g><g fill="currentColor" font-size="12">${[
  box(140, 10, 80, 'Sponsor'),
  box(8, 84, 122, 'Trustee company'),
  box(160, 84, 192, 'Asset management company'),
  box(30, 160, 300, 'The pool: securities of a scheme', true),
  box(8, 244, 92, 'Custodian'),
  box(140, 244, 90, 'Registrar'),
  box(246, 244, 106, 'Unit holders'),
  word(40, 62, 'founds'),
  word(244, 62, 'founds, pays in'),
  word(80, 140, 'holds in trust'),
  word(278, 140, 'invests'),
  word(68, 220, 'keeps safe'),
  word(222, 220, 'belongs to'),
].join('')}</g></svg>`;
