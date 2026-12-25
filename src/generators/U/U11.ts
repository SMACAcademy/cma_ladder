/** U11 Branch audit, joint audit and the audit committee: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { committeeTemplates } from './U11.committee';
import { severalTemplates } from './U11.several';

export const templates: Template[] = [...severalTemplates, ...committeeTemplates];
