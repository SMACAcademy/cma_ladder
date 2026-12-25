/** V11 Sensitivity and scenario analysis: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { caseTemplates } from './V11.cases';
import { marginTemplates } from './V11.margins';
import { wordTemplates } from './V11.words';

export const templates: Template[] = [...wordTemplates, ...marginTemplates, ...caseTemplates];
