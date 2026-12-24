/** U15 Audit of inventory and of property, plant and equipment: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { plantTemplates } from './U15.plant';
import { stockTemplates } from './U15.stock';

export const templates: Template[] = [...stockTemplates, ...plantTemplates];
