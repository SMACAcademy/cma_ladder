/** R16 Parity relationships. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { interestTemplates } from './R16.interest';
import { priceTemplates } from './R16.prices';
import { wordTemplates } from './R16.words';

export const templates: Template[] = [...wordTemplates, ...priceTemplates, ...interestTemplates];
