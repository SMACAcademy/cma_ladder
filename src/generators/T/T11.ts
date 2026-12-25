/** T11 Method study, time study and work measurement: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T11.figures';
import { wordTemplates } from './T11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
