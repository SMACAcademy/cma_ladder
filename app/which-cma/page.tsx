import type { Metadata } from 'next';
import { WhichCma } from '@/ui/which/WhichCma';

export const metadata: Metadata = {
  title: 'Indian CMA or US CMA? The difference in one page · CMA Ladder',
  description: 'The Indian CMA from ICMAI and the US CMA from IMA compared: who awards each, exams, entry, pass marks, experience and which may suit you.',
};

export default function WhichCmaPage() {
  return <WhichCma />;
}
