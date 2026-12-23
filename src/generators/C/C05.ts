/**
 * C05 Cost sheet: stocks, profit and quotations: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C05.figures';
import { sheetTemplates } from './C05.sheets';
import { wordTemplates } from './C05.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...sheetTemplates];
