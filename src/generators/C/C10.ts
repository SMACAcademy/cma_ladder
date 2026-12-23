/**
 * C10 Process costing: losses, gains and equivalent units: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { equivalentTemplates } from './C10.equivalent';
import { lossTemplates } from './C10.figures';
import { wordTemplates } from './C10.words';

export const templates: Template[] = [...wordTemplates, ...lossTemplates, ...equivalentTemplates];
