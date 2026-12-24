/** A80 Accounts of an electricity company: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A80.figures';
import { tfTemplates, wordTemplates } from './A80.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
