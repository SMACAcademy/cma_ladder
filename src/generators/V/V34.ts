/** V34 Levered and unlevered beta: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { gearTemplates } from './V34.gear';
import { rateTemplates } from './V34.rates';
import { wordTemplates } from './V34.words';

export const templates: Template[] = [...gearTemplates, ...rateTemplates, ...wordTemplates];
