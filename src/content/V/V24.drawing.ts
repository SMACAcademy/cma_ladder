/** V24 drawing: the limits of the base expense ratio fall from slab to slab. */
import { toDecimals } from '@/engine/math/round';
import { SLABS } from './V24.rules';

const NAMES = ['First 500', 'Next 250', 'Next 1,250', 'Next 3,000', 'Next 5,000'] as const;
const bars = SLABS.equity.map(({ rate }, i) => ({ x: 12 + i * 70, h: Math.round(rate * 60), rate, name: NAMES[i as 0] }));

export const slabDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 160H354"/>${bars.map((b) => `<rect x="${b.x}" y="${160 - b.h}" width="54" height="${b.h}"/>`).join('')}</g><g fill="currentColor" font-size="12">${bars.map((b) => `<text x="${b.x + 27}" y="${152 - b.h}" text-anchor="middle" font-weight="700">${toDecimals(b.rate, 2)}%</text><text x="${b.x + 27}" y="176" text-anchor="middle" font-size="11">${b.name}</text>`).join('')}<text x="180" y="194" text-anchor="middle">Daily net assets in ₹ crore, slab by slab</text></g></svg>`;
