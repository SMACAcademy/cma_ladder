/** Names of electricity companies for A80. Figures in lakhs come from the helpers of the banks. */
import type { Rng } from '../rng';

const SUPPLY = ['Kiranjyot Electricity Supply Ltd', 'Ujjwal Electricity Supply Ltd', 'Prakashdeep Electricity Supply Ltd', 'Saudamini Electricity Supply Ltd', 'Dipti Electricity Supply Ltd', 'Roshni Electricity Supply Ltd'] as const;
const GENERATION = ['Agnishikha Power Generation Ltd', 'Suryakund Power Generation Ltd', 'Urjasagar Power Generation Ltd', 'Tejomay Power Generation Ltd', 'Vajrapath Power Generation Ltd', 'Shaktipeeth Power Generation Ltd'] as const;
/** A company that sells to consumers. */
export const pickSupplier = (rng: Rng): string => rng.pick(SUPPLY);
/** A company that owns a power station and sells under a tariff. */
export const pickGenerator = (rng: Rng): string => rng.pick(GENERATION);
