/** V19 Valuing shares by dividends: templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { basicTemplates } from './V19.basic';
import { stageTemplates } from './V19.stages';
import { wordTemplates } from './V19.words';

export const templates: Template[] = [...basicTemplates, ...stageTemplates, ...wordTemplates];
