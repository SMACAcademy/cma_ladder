/** Small helpers of the written questions of R06. */
import { roundTo } from '@/engine/math/round';

export { p2 } from '@/generators/R/R04.shared';
/** Takes the dust off a product of short decimals. */
export const tidyTo = (x: number): number => roundTo(x, 6);
