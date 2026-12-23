import type { Question } from '@/content/types';

/** Where the site is served (GitHub Pages); the base path comes on top. Link previews need full addresses. */
export const SITE_ORIGIN = 'https://smacacademy.github.io';

/** The public repository: source code, licences, the disclaimer, discussions, and where mistakes are reported. */
export const REPO_URL = 'https://github.com/SMACAcademy/cma_ladder';

export const DISCLAIMER_URL = `${REPO_URL}/blob/main/DISCLAIMER.md`;
export const PRIVACY_URL = `${REPO_URL}/blob/main/PRIVACY.md`;
export const CORRECTIONS_URL = `${REPO_URL}/blob/main/CORRECTIONS.md`;
/** Questions, doubts and study plans. Reading needs no account; writing needs a free GitHub one. */
export const DISCUSSIONS_URL = `${REPO_URL}/discussions`;

/** The one-line version of DISCLAIMER.md, shown in the app. */
export const DISCLAIMER_SHORT =
  'Independent and free. Not affiliated with, endorsed or checked by the Institute of Cost Accountants of India (ICMAI). For ICMAI’s Indian CMA exams, not the US CMA. Names belong to their owners. It may contain mistakes and is provided as is, so check anything that matters at icmai.in.';

/**
 * The "Report a mistake" issue form (.github/ISSUE_TEMPLATE/content-error.yml), with the question it is about filled
 * in when there is one. Only the question's ids go into the address: nothing about the learner.
 */
export function reportMistakeUrl(question?: Pick<Question, 'id' | 'topicId'>): string {
  const params = new URLSearchParams({ template: 'content-error.yml' });
  if (question) {
    params.set('title', `Mistake in ${question.topicId}: ${question.id}`);
    params.set('where', `Topic ${question.topicId}, question ${question.id}`);
  }
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
