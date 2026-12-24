/** U09 Appointing, rotating, paying and removing the auditor: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { enterTemplates } from './U09.enter';
import { leaveTemplates } from './U09.leave';

export const templates: Template[] = [...enterTemplates, ...leaveTemplates];
