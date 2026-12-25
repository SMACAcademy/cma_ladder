/** R02 Forwards and futures: features, margins and pricing: all question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { marginTemplates } from './R02.margin';
import { priceTemplates } from './R02.price';
import { wordTemplates } from './R02.words';

export const templates: Template[] = [...wordTemplates, ...priceTemplates, ...marginTemplates];
