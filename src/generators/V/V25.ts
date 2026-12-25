/** V25 Net asset value, loads and returns. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { navTemplates } from './V25.nav';
import { returnTemplates } from './V25.returns';
import { wordTemplates } from './V25.words';

export const templates: Template[] = [...wordTemplates, ...navTemplates, ...returnTemplates];
