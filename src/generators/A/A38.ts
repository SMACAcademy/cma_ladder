/**
 * A38 Final accounts of a trader or manufacturer with adjustments: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A38.figures';
import { wordTemplates } from './A38.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
