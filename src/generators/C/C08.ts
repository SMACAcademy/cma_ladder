/**
 * C08 Material: issue prices, stock checks and losses: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { lossTemplates } from './C08.losses';
import { priceTemplates } from './C08.prices';
import { wordTemplates } from './C08.words';

export const templates: Template[] = [...wordTemplates, ...priceTemplates, ...lossTemplates];
