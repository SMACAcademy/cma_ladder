/** S06 The business environment and PESTEL: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { factorTemplates } from './S06.factors';
import { layerTemplates } from './S06.layers';

export const templates: Template[] = [...layerTemplates, ...factorTemplates];
