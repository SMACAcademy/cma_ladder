'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { DeskRun } from '@/ui/desk/DeskRun';
import { LoadingState } from '@/ui/store/StoreGate';

function RunFromQuery() {
  const params = useSearchParams();
  const unitId = params.get('unit') ?? '';
  const seed = Number(params.get('seed'));
  // Another question or another set of figures is another screen: nothing carries over.
  return <DeskRun key={`${unitId}:${seed}`} unitId={unitId} seed={Number.isSafeInteger(seed) && seed > 0 ? seed : 1} />;
}

export default function DeskRunPage() {
  return (
    <Suspense fallback={<LoadingState label="Getting the question ready…" />}>
      <RunFromQuery />
    </Suspense>
  );
}
