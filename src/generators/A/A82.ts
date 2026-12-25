/** A82 Accounts of a life insurance company: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A82.figures';
import { tfTemplates, wordTemplates } from './A82.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
