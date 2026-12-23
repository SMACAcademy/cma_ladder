import type { Metadata } from 'next';
import { UpdatesScreen } from '@/ui/updates/UpdatesScreen';

export const metadata: Metadata = {
  title: 'What changed for December 2026, paper by paper · CMA Ladder',
  description:
    'The changes in law and standards for the December 2026 Indian CMA (ICMAI) exams, for Papers 5, 6, 7, 13, 15, 17, 18 and 19, with the date of each, and what is still undecided for June 2027.',
};

export default function UpdatesPage() {
  return <UpdatesScreen />;
}
