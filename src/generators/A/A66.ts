/** A66 Rights issue, bonus issue and sweat equity: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A66.figures';
import { tfTemplates, wordTemplates } from './A66.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
