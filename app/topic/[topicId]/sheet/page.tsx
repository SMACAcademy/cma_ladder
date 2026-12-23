import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { QuickSheet } from '@/ui/sheet/QuickSheet';
import { TOPIC_IDS, topicHeading } from '@/ui/buildOutlineIds';

export const dynamicParams = false;

// The outline lists only topics that have a pack, so every one of them has a sheet.
export function generateStaticParams() {
  return TOPIC_IDS.map((topicId) => ({ topicId }));
}

export async function generateMetadata({ params }: { params: Promise<{ topicId: string }> }): Promise<Metadata> {
  return { title: `Quick sheet, ${topicHeading((await params).topicId)} · CMA Ladder` };
}

export default async function QuickSheetPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  if (!TOPIC_IDS.includes(topicId)) notFound();
  return <QuickSheet topicId={topicId} />;
}
