/** U17 The audit report, and modified opinions: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { opinionTemplates } from './U17.opinion';
import { paragraphTemplates } from './U17.paragraphs';
import { reportTemplates } from './U17.report';

export const templates: Template[] = [...reportTemplates, ...opinionTemplates, ...paragraphTemplates];
