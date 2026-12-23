/**
 * C04 Cost sheet: building up the cost: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C04.figures';
import { sheetTemplates } from './C04.sheets';
import { wordTemplates } from './C04.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...sheetTemplates];
