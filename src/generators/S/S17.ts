/** S17 Digital and social marketing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { channelTemplates } from './S17.channels';
import { figureTemplates } from './S17.figures';

export const templates: Template[] = [...channelTemplates, ...figureTemplates];
