/** A85 Events after the reporting period, Ind AS 10 and AS 4: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A85.figures';
import { tfTemplates, wordTemplates } from './A85.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
