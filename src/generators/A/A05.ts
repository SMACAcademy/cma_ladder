/**
 * A05 Subsidiary books and cash book including petty cash: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue.
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { bookTemplates } from './A05.books';
import { cashTemplates } from './A05.cash';
import { pettyTemplates } from './A05.petty';

const own: Template[] = [...bookTemplates, ...cashTemplates, ...pettyTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A05.discount-cash-received',
])];
