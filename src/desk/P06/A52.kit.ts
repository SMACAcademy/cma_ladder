/** Pieces shared by the written questions of A52: terms of invoice and the year they belong to. */
import type { DeskSheet } from '../types';
import { loadShare, type Terms } from '@/generators/A/A52.shared';

export { drawPrice, pickCostPlus, pickOffice, pickTerms, pickTown } from '@/generators/A/A52.shared';
export { costIn, loadIn } from '@/engine/accounting/branch';

/** The load as a share of the invoice price, read from the question. */
export const share = (s: DeskSheet): number => loadShare([s.prompt.text, ...s.conventions].join(' '));
export const loadNote = (t: Terms): string => `Load: ${t.price - t.cost} ${t.price - t.cost === 1 ? 'part' : 'parts'} in ${t.price} of the invoice price.`;
