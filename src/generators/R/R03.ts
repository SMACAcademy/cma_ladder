/** R03 Hedging with futures: all question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { goodsTemplates } from './R03.goods';
import { indexTemplates } from './R03.index';
import { wordTemplates } from './R03.words';

export const templates: Template[] = [...wordTemplates, ...goodsTemplates, ...indexTemplates];
