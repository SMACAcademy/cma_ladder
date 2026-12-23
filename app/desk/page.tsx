import type { Metadata } from 'next';
import { DeskHub } from '@/ui/desk/DeskHub';

export const metadata: Metadata = { title: 'Answer Desk · CMA Ladder' };

export default function DeskPage() {
  return <DeskHub />;
}
