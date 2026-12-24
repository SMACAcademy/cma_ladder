/** U03 Engagement, audit programme, documents and evidence: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { evidenceTemplates } from './U03.evidence';
import { paperTemplates } from './U03.papers';

export const templates: Template[] = [...paperTemplates, ...evidenceTemplates];
