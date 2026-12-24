/** Shared by the topics on insurers (A81, A82): names of insurers. Figures in lakhs come from the helpers of the banks. */
import type { Rng } from '../rng';

const GENERAL = ['Suraksha General Insurance Ltd', 'Neelgiri General Insurance Ltd', 'Chhaya General Insurance Ltd', 'Aashray General Insurance Ltd', 'Kavach General Insurance Ltd', 'Sahyadri General Insurance Ltd', 'Prahari General Insurance Ltd', 'Tapti General Insurance Ltd'] as const;
const LIFE = ['Jeevandhara Life Insurance Ltd', 'Akshay Life Insurance Ltd', 'Deepshikha Life Insurance Ltd', 'Vatsalya Life Insurance Ltd', 'Nandadeep Life Insurance Ltd', 'Chirayu Life Insurance Ltd', 'Mangalam Life Insurance Ltd', 'Sanjivani Life Insurance Ltd'] as const;
export const pickInsurer = (rng: Rng): string => rng.pick(GENERAL);
export const pickLifeInsurer = (rng: Rng): string => rng.pick(LIFE);
