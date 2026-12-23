/**
 * C21 Operating costing: transport, hotels and healthcare: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C21.figures';
import { wordTemplates } from './C21.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
