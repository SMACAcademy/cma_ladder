/** U20 Audit of schools, hospitals and hotels: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { houseTemplates } from './U20.house';
import { schoolTemplates } from './U20.school';

export const templates: Template[] = [...schoolTemplates, ...houseTemplates];
