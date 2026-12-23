/**
 * C12 Absorbing overheads: rates, and over- or under-absorption: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C12.figures';
import { wordTemplates } from './C12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
