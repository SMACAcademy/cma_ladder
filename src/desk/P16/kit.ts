/** Pieces shared by the written questions of Paper 16: those of Paper 8, with units that belong to Paper 16. */
import { unitsFor as unitsOfPaper } from '../P08/kit';

export {
  RATE_SLACK,
  UNITS_AND_MONEY,
  account,
  accountFaults,
  agrees,
  clean,
  figure,
  holds,
  inr,
  num,
  pickFirm,
  pickMonth,
  printed,
  slack,
  step,
  type Entry,
} from '../P08/kit';

/** `const unitOf = unitsFor('K06')`, then `unitOf(1, title, asks, { build, verify })`. */
export const unitsFor = (topicId: string) => unitsOfPaper(topicId, 'P16');
