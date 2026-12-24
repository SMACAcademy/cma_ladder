/** T22 Total quality management and ISO standards: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T22.figures';
import { isoTemplates } from './T22.iso';
import { wordTemplates } from './T22.words';

export const templates: Template[] = [...wordTemplates, ...isoTemplates, ...figureTemplates];
