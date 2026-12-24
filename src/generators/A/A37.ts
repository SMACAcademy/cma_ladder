/** A37 Joint venture, every method of keeping the accounts: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './A37.figures';
import { wordTemplates } from './A37.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
