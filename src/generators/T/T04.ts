/** T04 Facility location and layout: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T04.figures';
import { wordTemplates } from './T04.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
