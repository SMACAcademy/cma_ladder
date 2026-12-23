/**
 * C07 Material: buying, stock levels and order size: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { levelTemplates } from './C07.levels';
import { orderTemplates } from './C07.orders';
import { wordTemplates } from './C07.words';

export const templates: Template[] = [...wordTemplates, ...levelTemplates, ...orderTemplates];
