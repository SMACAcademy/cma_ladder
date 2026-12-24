/** A69 Redemption of preference shares: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A69.figures';
import { tfTemplates, wordTemplates } from './A69.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
