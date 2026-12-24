/** U21 Audit of banks: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { auditTemplates } from './U21.audit';
import { balanceTemplates } from './U21.balances';
import { loanTemplates } from './U21.loans';

export const templates: Template[] = [...auditTemplates, ...loanTemplates, ...balanceTemplates];
