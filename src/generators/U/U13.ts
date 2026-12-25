/** U13 Secretarial audit: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { reportTemplates } from './U13.report';
import { whoTemplates } from './U13.who';

export const templates: Template[] = [...whoTemplates, ...reportTemplates];
