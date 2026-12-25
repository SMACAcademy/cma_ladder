/** D07 Data analysis and data mining: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { analyseTemplates } from './D07.analyse';
import { mineTemplates } from './D07.mine';

export const templates: Template[] = [...analyseTemplates, ...mineTemplates];
