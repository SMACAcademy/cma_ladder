import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TopicScreen } from '@/ui/ladder/TopicScreen';
import { TOPIC_IDS, topicHeading, topicSummary } from '@/ui/buildOutlineIds';

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPIC_IDS.map((topicId) => ({ topicId }));
}

export async function generateMetadata({ params }: { params: Promise<{ topicId: string }> }): Promise<Metadata> {
  const { topicId } = await params;
  const summary = topicSummary(topicId);
  return { title: `${topicHeading(topicId)} · CMA Ladder`, ...(summary ? { description: summary } : {}) };
}

export default async function TopicPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  if (!TOPIC_IDS.includes(topicId)) notFound();
  return <TopicScreen topicId={topicId} summary={topicSummary(topicId)} />;
}
