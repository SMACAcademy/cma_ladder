/** R13 Foreign exchange market and quotations. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { bookTemplates } from './R13.books';
import { quoteTemplates } from './R13.quotes';
import { wordTemplates } from './R13.words';

export const templates: Template[] = [...wordTemplates, ...quoteTemplates, ...bookTemplates];
