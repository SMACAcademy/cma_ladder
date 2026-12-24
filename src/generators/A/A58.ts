/** A58 Repossession, hire purchase trading, and instalment sales: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A58.figures';
import { tfTemplates, wordTemplates } from './A58.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
