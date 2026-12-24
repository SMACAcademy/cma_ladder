/** C30 Activity based costing: pools, drivers and product cost: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C30.figures';
import { wordTemplates } from './C30.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
