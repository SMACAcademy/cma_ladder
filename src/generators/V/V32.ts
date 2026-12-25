/** V32 Capital asset pricing model in depth: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { betaTemplates } from './V32.betas';
import { lineTemplates } from './V32.lines';
import { wordTemplates } from './V32.words';

export const templates: Template[] = [...wordTemplates, ...lineTemplates, ...betaTemplates];
