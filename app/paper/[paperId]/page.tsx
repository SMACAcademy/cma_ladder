import { notFound } from 'next/navigation';
import { PAPER_IDS } from '@/content/courseMap';
import { CatalogueScreen } from '@/ui/catalogue/CatalogueScreen';

export const dynamicParams = false;

export function generateStaticParams() {
  return PAPER_IDS.map((id) => ({ paperId: id.toLowerCase() }));
}

export default async function PaperPage({ params }: { params: Promise<{ paperId: string }> }) {
  const { paperId } = await params;
  const id = PAPER_IDS.find((c) => c.toLowerCase() === paperId);
  if (!id) notFound();
  return <CatalogueScreen courseId={id} />;
}
