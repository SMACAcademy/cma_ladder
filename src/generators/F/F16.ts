/** F16 Cost of debt, preference shares, equity and retained earnings: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F16.figures';
import { wordTemplates } from './F16.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
