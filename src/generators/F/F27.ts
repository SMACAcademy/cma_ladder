/** F27 Financing working capital: bank limits, commercial paper and exports: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F27.figures';
import { wordTemplates } from './F27.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
