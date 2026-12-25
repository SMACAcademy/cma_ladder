/** V08 Expected NPV and its standard deviation: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { curveTemplates } from './V08.curve';
import { spreadTemplates } from './V08.spread';
import { wordTemplates } from './V08.words';

export const templates: Template[] = [...wordTemplates, ...spreadTemplates, ...curveTemplates];
