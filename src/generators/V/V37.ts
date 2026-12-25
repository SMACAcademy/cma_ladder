/** V37 Efficient market hypothesis: all question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { eventTemplates } from './V37.events';
import { seriesTemplates } from './V37.series';
import { wordTemplates } from './V37.words';

export const templates: Template[] = [...wordTemplates, ...eventTemplates, ...seriesTemplates];
