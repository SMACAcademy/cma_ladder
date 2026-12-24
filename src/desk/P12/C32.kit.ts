/** Small pieces shared by the written questions of C32 to C35. */
import type { Rng } from '@/generators/rng';

/** Makers whose names do not tie them to one kind of goods. */
const MAKERS = ['Aravalli Makers', 'Chambal Works', 'Deccan Products', 'Godavari Industries', 'Kaveri Makers', 'Malwa Works', 'Narmada Products', 'Nilgiri Industries', 'Sahyadri Works', 'Teesta Enterprises', 'Vaigai Products', 'Vindhya Makers'] as const;
export const pickMaker = (rng: Rng): string => rng.pick(MAKERS);

export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** The number in a printed cell: '₹ 1,200 a unit', '45%'. */
export const read = (x: string | undefined): number => Number((/\d[\d,]*(?:\.\d+)?/.exec(x ?? '')?.[0] ?? 'NaN').replace(/,/g, ''));
