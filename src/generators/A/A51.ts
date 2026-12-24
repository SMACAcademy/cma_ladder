/** A51 Lease accounting under AS 19, compared with Ind AS 116: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './A51.figures';
import { wordTemplates } from './A51.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
