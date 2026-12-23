/**
 * A05 Subsidiary books and cash book including petty cash: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue.
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { bookTemplates } from './A05.books';
import { cashTemplates } from './A05.cash';
import { examStyleTemplates } from './A05.exam';
import { pettyTemplates } from './A05.petty';

export const own: Template[] = [...bookTemplates, ...cashTemplates, ...pettyTemplates, ...examStyleTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A05.tf-subsidiary-books', 'A05.tf-cash-book', 'A05.tf-petty-cash', 'A05.discount-cash-received', 'A05.bank-column-balance', 'A05.format-simple-cash-book', 'A05.entry-opening', 'A05.entry-petty-analysis'],
  noTwin: ['A05.discount-cash-received'],
  entries: { 'A05.entry-post-returns': 'easy', 'A05.entry-settle-with-discount': 'easy', 'A05.entry-post-sales-book': 'medium' },
  pairs: { 'A05.tf-returns-and-bills': 'medium', 'A05.tf-cheques': 'complex', 'A05.tf-bank-book': 'medium' },
});
