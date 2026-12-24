/** A78 Final accounts of a banking company: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A78.figures';
import { tfTemplates, wordTemplates } from './A78.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
