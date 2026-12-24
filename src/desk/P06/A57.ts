import type { DeskUnit } from '../types';
import { ledgerUnit, suspenseUnit } from './A57.buyer';
import { accrualUnit, sellerUnit } from './A57.seller';

/** A57 Hire purchase: cash price, interest and the accounts of both parties. */
export const units: readonly DeskUnit[] = [ledgerUnit, sellerUnit, suspenseUnit, accrualUnit];
