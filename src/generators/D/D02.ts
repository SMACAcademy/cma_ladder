/** D02 Doubting data, and using it ethically: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { doubtTemplates } from './D02.doubt';
import { ethicsTemplates } from './D02.ethics';

export const templates: Template[] = [...doubtTemplates, ...ethicsTemplates];
