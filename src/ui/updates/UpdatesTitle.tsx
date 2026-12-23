'use client';

import { useEffect } from 'react';
import { usePageTitle } from '@/ui/shell/TopBar';

/** Opens the paper an address such as /updates/#p13 points at: a closed <details> does not open by itself. */
function openFromAddress() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target.scrollIntoView();
  }
}

/** Names the page in the wide layout's top bar and opens the paper in the address; draws nothing itself. */
export function UpdatesTitle() {
  usePageTitle('What changed this term', 'For the December 2026 exams');
  useEffect(() => {
    openFromAddress();
    window.addEventListener('hashchange', openFromAddress);
    return () => window.removeEventListener('hashchange', openFromAddress);
  }, []);
  return null;
}
