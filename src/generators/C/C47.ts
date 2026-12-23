/** C47 Economic value added and the balanced scorecard: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C47.figures';
import { wordTemplates } from './C47.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
