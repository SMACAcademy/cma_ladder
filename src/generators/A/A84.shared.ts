/** Shared by the topics on single standards of Paper 10 (A83 to A88): companies, readers, and the lines that say which set of standards applies. */
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { OptionFormat } from '../C/costing.shared';

export { nos, pickCompany, pickTwoCompanies, rate, sharesIn, signedErrors, twoMarks, whole } from './company.shared';

export const IND_AS = 'The company follows Ind AS.';
export const ONLY_AS = 'The company follows the Accounting Standards (AS), and not Ind AS.';
export const YEAR_END = 'The year ends on 31 March.';

/** Rupees with paise on every option: '₹ 12.50'. */
export const PAISE: OptionFormat = {
  dp: 2,
  text: (n) => formatRupees(n, { paise: true }),
  roundingNote: 'Amounts in the options are rounded to two decimal places.',
};

/** Every number that a pattern captures in the text of the question, in order. */
export const all = (q: Pick<McqQuestion, 'prompt'>, re: RegExp): number[] => [...q.prompt.text.matchAll(re)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
