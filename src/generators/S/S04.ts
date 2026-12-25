/** S04 The balanced scorecard: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { balanceTemplates } from './S04.balance';
import { mapTemplates } from './S04.map';

export const templates: Template[] = [...balanceTemplates, ...mapTemplates];
