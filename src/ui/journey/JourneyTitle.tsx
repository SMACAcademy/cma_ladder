'use client';

import { usePageTitle } from '@/ui/shell/TopBar';

/** Names the page in the wide layout's top bar; draws nothing itself. */
export function JourneyTitle() {
  usePageTitle('The CMA journey', 'From registration to membership');
  return null;
}
