/** Shared by the questions on clubs and societies (A39): their names. */
import type { Rng } from '../rng';

const CLUBS = ['Hilltop Club', 'Riverside Club', 'Sangam Club', 'Udaan Club', 'Malhar Club', 'Samanvay Club', 'Lakeview Club', 'Aravali Club'] as const;
/** A club whose name says nothing of what it does. */
export const pickClub = (rng: Rng): string => rng.pick(CLUBS);
