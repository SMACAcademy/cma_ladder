/** S02 Vision, mission, objectives and culture: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { aimTemplates } from './S02.aims';
import { cultureTemplates } from './S02.culture';

export const templates: Template[] = [...aimTemplates, ...cultureTemplates];
