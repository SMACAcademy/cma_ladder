/** U18 Reporting under the Companies Act, and CARO: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { actTemplates } from './U18.act';
import { orderTemplates } from './U18.order';

export const templates: Template[] = [...actTemplates, ...orderTemplates];
