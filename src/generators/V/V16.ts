/** V16 Securitisation. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { layerTemplates } from './V16.layers';
import { poolTemplates } from './V16.pools';
import { wordTemplates } from './V16.words';

export const templates: Template[] = [...wordTemplates, ...layerTemplates, ...poolTemplates];
