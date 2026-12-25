/** V15 Cross-border leases, and sale and lease back. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { abroadTemplates } from './V15.abroad';
import { saleTemplates } from './V15.sale';
import { wordTemplates } from './V15.words';

export const templates: Template[] = [...wordTemplates, ...saleTemplates, ...abroadTemplates];
