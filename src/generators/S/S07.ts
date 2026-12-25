/** S07 Five forces and the value chain: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { chainTemplates } from './S07.chain';
import { forceTemplates } from './S07.forces';

export const templates: Template[] = [...forceTemplates, ...chainTemplates];
