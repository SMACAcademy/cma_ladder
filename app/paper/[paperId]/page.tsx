import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PAPERS, PAPER_IDS } from '@/content/courseMap';
import { modulesOf } from '@/content/syllabus';
import { paperHeading } from '@/ui/buildOutlineIds';
import { CatalogueScreen } from '@/ui/catalogue/CatalogueScreen';

export const dynamicParams = false;

export function generateStaticParams() {
  return PAPER_IDS.map((id) => ({ paperId: id.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ paperId: string }> }): Promise<Metadata> {
  const { paperId } = await params;
  const paper = PAPERS.find((p) => p.id.toLowerCase() === paperId);
  if (!paper) return {};
  return {
    title: `${paper.title}: ${paperHeading(paper.id)} · CMA Ladder`,
    description: `What ${paperHeading(paper.id)} covers and how it is weighed: ${modulesOf(paper.id).map((m) => m.title).join('; ')}.`,
  };
}

export default async function PaperPage({ params }: { params: Promise<{ paperId: string }> }) {
  const { paperId } = await params;
  const id = PAPER_IDS.find((c) => c.toLowerCase() === paperId);
  if (!id) notFound();
  return <CatalogueScreen courseId={id} />;
}
