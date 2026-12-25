/** A81 Accounts of a general insurance company: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A81.figures';
import { tfTemplates, wordTemplates } from './A81.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
