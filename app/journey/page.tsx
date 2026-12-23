import type { Metadata } from 'next';
import { JourneyScreen } from '@/ui/journey/JourneyScreen';
import { shareMetadata } from '@/ui/shareMetadata';

export const metadata: Metadata = {
  ...shareMetadata,
  title: 'The CMA journey: from registration to membership · CMA Ladder',
  description:
    'Every step of the Indian CMA (ICMAI) course in order: who can join, registration and exam form dates, training, exam patterns, pass marks and exemptions, with a pass calculator and dates for your calendar.',
};

export default function JourneyPage() {
  return <JourneyScreen />;
}
