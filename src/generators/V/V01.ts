/** V01 Project cash flows: tax, working capital and replacement. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { exchangeTemplates } from './V01.exchange';
import { flowTemplates } from './V01.flows';
import { wordTemplates } from './V01.words';

export const templates: Template[] = [...wordTemplates, ...flowTemplates, ...exchangeTemplates];
