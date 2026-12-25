/** V33 Single index, multifactor and arbitrage pricing models: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { factorTemplates } from './V33.factors';
import { indexTemplates } from './V33.index';
import { wordTemplates } from './V33.words';

export const templates: Template[] = [...indexTemplates, ...factorTemplates, ...wordTemplates];
