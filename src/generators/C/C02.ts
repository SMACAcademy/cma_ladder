/**
 * C02 Cost, cost centre, cost unit and cost driver: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C02.figures';
import { wordTemplates } from './C02.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
