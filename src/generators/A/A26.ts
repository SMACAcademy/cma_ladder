/** A26 Bad debts and provision for doubtful debts: question templates. */
import type { Template } from '../api';
import { numericTemplates } from './A26.numeric';
import { theoryTemplates } from './A26.theory';

export const templates: Template[] = [...theoryTemplates, ...numericTemplates];
