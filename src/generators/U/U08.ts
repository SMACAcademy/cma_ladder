/** U08 Who may be an auditor: eligibility and disqualification: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { tieTemplates } from './U08.ties';
import { workTemplates } from './U08.work';

export const templates: Template[] = [...tieTemplates, ...workTemplates];
