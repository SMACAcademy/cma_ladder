'use client';

import { usePageTitle } from '@/ui/shell/TopBar';

/** Names the page in the wide layout's top bar; draws nothing itself. */
export function PageTitle() {
  usePageTitle('Indian CMA or US CMA?', 'Two qualifications, one name');
  return null;
}
