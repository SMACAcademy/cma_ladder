/** A27 Consignment: question templates. */
import type { Template } from '../api';
import { numericTemplates } from './A27.numeric';
import { theoryTemplates } from './A27.theory';

export const templates: Template[] = [...theoryTemplates, ...numericTemplates];
