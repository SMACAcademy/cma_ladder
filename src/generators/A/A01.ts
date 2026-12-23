/**
 * A01 Meaning and scope of accounting; concepts, principles and conventions: question templates.
 * The templates live in helper files grouped by concept; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { basicsTemplates } from './A01.basics';
import { conceptsTemplates } from './A01.concepts';
import { conventionsTemplates } from './A01.conventions';

const own: Template[] = [...basicsTemplates, ...conceptsTemplates, ...conventionsTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own)];
