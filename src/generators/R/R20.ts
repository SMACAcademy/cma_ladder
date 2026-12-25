/** R20 Translation and operating exposure. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { bookTemplates } from './R20.books';
import { tradeTemplates } from './R20.trade';
import { wordTemplates } from './R20.words';

export const templates: Template[] = [...wordTemplates, ...bookTemplates, ...tradeTemplates];
