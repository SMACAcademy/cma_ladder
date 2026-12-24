/** A35 Bills of exchange, renewal, retirement, accommodation and insolvency: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './A35.figures';
import { wordTemplates } from './A35.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
