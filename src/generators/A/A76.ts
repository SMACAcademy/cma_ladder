/** A76 Cash flows under AS 3 and Ind AS 7: what goes where: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A76.figures';
import { wordTemplates } from './A76.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
