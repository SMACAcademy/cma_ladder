/** V12 Monte Carlo simulation of a project: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { resultTemplates } from './V12.results';
import { runTemplates } from './V12.runs';
import { wordTemplates } from './V12.words';

export const templates: Template[] = [...wordTemplates, ...runTemplates, ...resultTemplates];
