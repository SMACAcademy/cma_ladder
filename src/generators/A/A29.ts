/** A29 Accounting frameworks, principles, and capital against revenue: all templates of the topic. */
import type { Template } from '../api';
import { classTemplates } from './A29.classes';
import { figureTemplates } from './A29.figures';
import { principleTemplates } from './A29.principles';

export const templates: Template[] = [...principleTemplates, ...classTemplates, ...figureTemplates];
