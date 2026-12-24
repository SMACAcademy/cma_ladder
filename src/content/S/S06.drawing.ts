import { toDecimals } from '@/engine/math/round';
/** The layers of the business environment for S06: frames one inside the other, in the colour of the text. */
const LAYERS = [
  { name: 'Macro-environment', hint: 'politics, economy, society, technology, nature, law' },
  { name: 'Industry', hint: 'all who sell the same kind of goods' },
  { name: 'Competitors and markets', hint: 'close rivals, groups of buyers' },
  { name: 'The firm', hint: 'its own people and means' },
] as const;

export function layersPicture(): string {
  const body = LAYERS.map((l, i) => {
    const [x, y, w, h] = [4 + i * 28, 4 + i * 56, 352 - i * 56, 252 - i * 60];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="currentColor" fill-opacity="${toDecimals(0.03 + i * 0.03, 2)}" stroke="currentColor" stroke-width="1.4"/>`
      + `<text x="180" y="${y + 23}" text-anchor="middle" font-weight="700">${l.name}</text>`
      + `<text x="180" y="${y + 41}" text-anchor="middle">${l.hint}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260"><g fill="currentColor" font-size="13">${body}</g></svg>`;
}

export const LAYERS_ALT = 'Four frames, one inside the other. From the outside to the core: the macro-environment with politics, economy, society, technology, nature and law; the industry, all who sell the same kind of goods; competitors and markets, that is close rivals and groups of buyers; and the firm with its own people and means.';
