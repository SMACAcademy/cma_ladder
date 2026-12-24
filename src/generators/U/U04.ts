/** U04 Audit risk, internal control and internal check: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { checkTemplates } from './U04.check';
import { riskTemplates } from './U04.risk';

export const templates: Template[] = [...riskTemplates, ...checkTemplates];
