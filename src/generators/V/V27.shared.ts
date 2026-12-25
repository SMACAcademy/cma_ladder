/** V27 shared pieces: invented trusts, and the note that dates the rules. */
import type { Rng } from '../rng';
import { unitsText } from './V23.shared';

export { keyed, listOf, patiently, rowsOf, scene, tidy, twoMarks, unitsText, whole, PAISE } from './V23.shared';
export { CRORE, NOW, crore, dated, g, two } from './V24.shared';

const REITS = ['Palash REIT', 'Amaltas REIT', 'Chameli REIT', 'Gulmohar REIT', 'Champak REIT'] as const;
const INVITS = ['Jarul InvIT', 'Sissoo InvIT', 'Semal InvIT', 'Khejri InvIT', 'Mahua InvIT'] as const;
export const pickReit = (rng: Rng): string => rng.pick(REITS);
export const pickInvit = (rng: Rng): string => rng.pick(INVITS);

/** An ETF of its own invented house. */
export const pickEtf = (rng: Rng): string => `${rng.pick(['Parijat', 'Kadamba', 'Shalmali', 'Ketaki', 'Tamala', 'Bakula'])} ${rng.pick(['Top 50', 'Large 100', 'Banking'])} ETF`;
export const units = (n: number): string => `${unitsText(n, 0)} units`;
