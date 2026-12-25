/** U06 Sampling, techniques and analytical procedures: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { analysisTemplates } from './U06.analysis';
import { samplingTemplates } from './U06.sampling';

export const templates: Template[] = [...samplingTemplates, ...analysisTemplates];
