/** A68 Buy-back of shares: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A68.figures';
import { tfTemplates, wordTemplates } from './A68.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
