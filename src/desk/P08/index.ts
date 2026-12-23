import type { DeskUnit } from '../types';
import { units as c07 } from './C07';
import { units as c08 } from './C08';
import { units as c09 } from './C09';
import { averageUnit, fifoUnit, noOpeningUnit } from './C10.equivalent';
import { interProcessUnit } from './C10.interProcess';
import { abnormalGainUnit, abnormalLossUnit } from './C10.losses';
import { theoryUnit } from './C10.theory';
import { twoProcessesUnit } from './C10.twoProcesses';

const c10: readonly DeskUnit[] = [abnormalLossUnit, abnormalGainUnit, twoProcessesUnit, noOpeningUnit, fifoUnit, averageUnit, interProcessUnit, theoryUnit];

/** Paper 8, Cost Accounting: the written units of each topic, in syllabus order. */
export const units: readonly DeskUnit[] = [...c07, ...c08, ...c09, ...c10];
