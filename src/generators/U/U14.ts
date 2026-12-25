/** U14 Audit of income and expenses: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { expenseTemplates } from './U14.expenses';
import { incomeTemplates } from './U14.income';

export const templates: Template[] = [...incomeTemplates, ...expenseTemplates];
