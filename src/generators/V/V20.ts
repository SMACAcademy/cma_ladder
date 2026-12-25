/** V20 Valuing shares by free cash flow and multiples: templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { assetTemplates } from './V20.assets';
import { flowTemplates } from './V20.flows';
import { multipleTemplates } from './V20.multiples';
import { wordTemplates } from './V20.words';

export const templates: Template[] = [...flowTemplates, ...multipleTemplates, ...assetTemplates, ...wordTemplates];
