/** R19 Forward contracts: early delivery, cancellation and extension. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { closeTemplates } from './R19.close';
import { earlyTemplates } from './R19.early';
import { wordTemplates } from './R19.words';

export const templates: Template[] = [...wordTemplates, ...closeTemplates, ...earlyTemplates];
