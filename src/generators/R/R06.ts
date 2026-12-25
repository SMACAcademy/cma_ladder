/** R06 Put-call parity and the binomial tree: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { parityTemplates } from './R06.parity';
import { priceTemplates } from './R06.prices';
import { treeTemplates } from './R06.trees';
import { wordTemplates } from './R06.words';

export const templates: Template[] = [...wordTemplates, ...parityTemplates, ...treeTemplates, ...priceTemplates];
