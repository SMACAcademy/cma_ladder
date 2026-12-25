/** A71 Redemption of debentures: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A71.figures';
import { tfTemplates, wordTemplates } from './A71.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
