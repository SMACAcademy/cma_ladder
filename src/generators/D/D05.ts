/** D05 Presenting data: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { boardTemplates } from './D05.board';
import { showTemplates } from './D05.show';

export const templates: Template[] = [...showTemplates, ...boardTemplates];
