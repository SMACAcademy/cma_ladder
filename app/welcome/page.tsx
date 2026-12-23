import type { Metadata } from 'next';
import { landingStats } from '@/ui/buildOutlineIds';
import { shareMetadata } from '@/ui/shareMetadata';
import { WelcomePage } from '@/ui/welcome/WelcomePage';

export const metadata: Metadata = {
  ...shareMetadata,
  title: 'CMA Ladder · The Indian CMA course, one rung at a time',
  description:
    'A clear path through the Indian CMA (ICMAI) course, with lessons, fresh questions on every attempt and mocks. Foundation first. Free, no sign-in, and it works offline.',
};

export default function Welcome() {
  return <WelcomePage stats={landingStats()} />;
}
