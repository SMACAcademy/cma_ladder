/** R14 Cross rates and arbitrage in the spot market. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { arbitrageTemplates } from './R14.arbitrage';
import { crossTemplates } from './R14.cross';
import { wordTemplates } from './R14.words';

export const templates: Template[] = [...wordTemplates, ...crossTemplates, ...arbitrageTemplates];
