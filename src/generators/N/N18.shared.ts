/** N18 shared pieces: the helpers of N17 for printed tables, invented firms, and the date that goes with every named program. */
export { again, at, column, noise, plain, plus, readSigned, sg, total, twoMarks } from './N17.shared';

export const FIRMS = [
  ['Meghana Kitchens', 'kitchen goods'], ['Nirupama Books', 'books'], ['Zubeda Spices', 'spices'], ['Bindiya Gifts', 'gifts'],
  ['Dhriti Sports', 'sports goods'], ['Gulnar Perfumes', 'perfumes'], ['Jagriti Lights', 'lamps'], ['Aishani Shoes', 'shoes'],
] as const;
/** Goes with every question that names a program. */
export const AS_OF = 'The programs are described as of December 2026. Names and functions may change.';
