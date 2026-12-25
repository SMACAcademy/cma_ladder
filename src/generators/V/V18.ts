/** V18 Technical analysis: templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { averageTemplates } from './V18.averages';
import { signalTemplates } from './V18.signals';
import { wordTemplates } from './V18.words';

export const templates: Template[] = [...averageTemplates, ...signalTemplates, ...wordTemplates];
