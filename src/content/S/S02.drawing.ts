/** The four layers of culture for S02: ovals one inside the other, in the colour of the text. */
const LAYERS = [
  { name: 'Values', hint: 'often written down' },
  { name: 'Beliefs', hint: 'heard in talk' },
  { name: 'Behaviours', hint: 'seen every day' },
  { name: 'Assumptions', hint: 'taken for granted' },
] as const;

export function culturePicture(): string {
  const body = LAYERS.map((l, i) => {
    const [rx, ry] = [176 - i * 30, 140 - i * 35];
    // All ovals touch at the bottom, so that each name has room at the top of its own ring.
    const cy = 290 - ry;
    const y = cy - ry + (i === 3 ? 32 : 18);
    return `<ellipse cx="180" cy="${cy}" rx="${rx}" ry="${ry}" fill="currentColor" fill-opacity="${0.04 + i * 0.03}" stroke="currentColor" stroke-width="1.4"/>`
      + `<text x="180" y="${y + 2}" text-anchor="middle" font-weight="700">${l.name}</text>`
      + `<text x="180" y="${y + 17}" text-anchor="middle">${l.hint}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 296"><g fill="currentColor" font-size="13">${body}</g></svg>`;
}

export const CULTURE_ALT = 'Four ovals, one inside the other. From the outside to the core: values, often written down; beliefs, heard in talk; behaviours, seen every day; assumptions, taken for granted.';
