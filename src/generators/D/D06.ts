/** D06 Choosing and reading charts, and the tools: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { chooseTemplates } from './D06.choose';
import { readTemplates } from './D06.read';

export const templates: Template[] = [...chooseTemplates, ...readTemplates];
