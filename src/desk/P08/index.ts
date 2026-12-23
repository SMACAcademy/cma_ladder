import type { DeskUnit } from '../types';
import { units as c06 } from './C06';
import { units as c07 } from './C07';
import { units as c08 } from './C08';
import { units as c09 } from './C09';
import { averageUnit, fifoUnit, noOpeningUnit } from './C10.equivalent';
import { interProcessUnit } from './C10.interProcess';
import { abnormalGainUnit, abnormalLossUnit } from './C10.losses';
import { theoryUnit } from './C10.theory';
import { twoProcessesUnit } from './C10.twoProcesses';
import { units as c11 } from './C11';
import { units as c12 } from './C12';
import { units as c13 } from './C13';
import { units as c14 } from './C14';
import { units as c15 } from './C15';
import { units as c16 } from './C16';
import { units as c17 } from './C17';
import { units as c18 } from './C18';
import { units as c19 } from './C19';
import { units as c20 } from './C20';
import { units as c21 } from './C21';
import { units as c22 } from './C22';
import { units as c23 } from './C23';
import { units as c24 } from './C24';
import { units as c25 } from './C25';
import { units as c26 } from './C26';
import { units as c27 } from './C27';
import { units as c28 } from './C28';

const c10: readonly DeskUnit[] = [abnormalLossUnit, abnormalGainUnit, twoProcessesUnit, noOpeningUnit, fifoUnit, averageUnit, interProcessUnit, theoryUnit];

/** Paper 8, Cost Accounting: the written units of each topic, in syllabus order. */
export const units: readonly DeskUnit[] = [...c06, ...c07, ...c08, ...c09, ...c11, ...c12, ...c13, ...c14, ...c15, ...c16, ...c17, ...c18, ...c19, ...c10, ...c20, ...c21, ...c22, ...c23, ...c24, ...c25, ...c26, ...c27, ...c28];
