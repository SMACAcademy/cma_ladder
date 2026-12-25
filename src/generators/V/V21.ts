/** V21 Bond prices and yields. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { curveTemplates } from './V21.curve';
import { moveTemplates } from './V21.moves';
import { priceTemplates } from './V21.price';
import { wordTemplates } from './V21.words';
import { yieldTemplates } from './V21.yields';

export const templates: Template[] = [...wordTemplates, ...priceTemplates, ...yieldTemplates, ...moveTemplates, ...curveTemplates];
