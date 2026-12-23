'use client';

import { useEffect, useState } from 'react';
import type { CourseId } from '@/content/types';
import { DESK_PAPERS, deskUnits } from '@/desk';
import type { DeskUnit } from '@/desk/types';

export type DeskLoad = { status: 'loading' } | { status: 'error' } | { status: 'ready'; papers: { paperId: CourseId; units: readonly DeskUnit[] }[] };

/** Every paper with written questions, and its questions. */
export function useDeskUnits(): DeskLoad {
  const [load, setLoad] = useState<DeskLoad>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    Promise.all(DESK_PAPERS.map(async (paperId) => ({ paperId, units: await deskUnits(paperId) }))).then(
      (papers) => live && setLoad({ status: 'ready', papers }),
      (error: unknown) => {
        console.error('Could not load the written questions.', error);
        if (live) setLoad({ status: 'error' });
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return load;
}

/** A new set of figures. */
export const newSeed = () => 1 + Math.floor(Math.random() * 1_000_000);
