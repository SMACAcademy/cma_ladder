/** U10 Rights, duties and liabilities of the auditor: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { answerTemplates } from './U10.answer';
import { powerTemplates } from './U10.power';

export const templates: Template[] = [...powerTemplates, ...answerTemplates];
