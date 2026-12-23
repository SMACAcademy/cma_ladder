import type { DeskUnit } from '../types';
import { averageUnit, fifoUnit, noOpeningUnit } from './C10.equivalent';
import { interProcessUnit } from './C10.interProcess';
import { abnormalGainUnit, abnormalLossUnit } from './C10.losses';
import { theoryUnit } from './C10.theory';
import { twoProcessesUnit } from './C10.twoProcesses';

/** Paper 8, Cost Accounting. */
export const units: readonly DeskUnit[] = [
  abnormalLossUnit,
  abnormalGainUnit,
  twoProcessesUnit,
  noOpeningUnit,
  fifoUnit,
  averageUnit,
  interProcessUnit,
  theoryUnit,
];
