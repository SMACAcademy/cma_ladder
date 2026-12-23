'use client';

import { useEffect, useState } from 'react';
import type { CourseId } from '@/content/types';
import { DESK_PAPERS, deskUnit, deskUnits } from '@/desk';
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

export type UnitLoad = { status: 'loading' } | { status: 'error' } | { status: 'ready'; unit: DeskUnit | undefined };

/** One written question, loading only its own topic's. `unit` is undefined when there is none with that id. */
export function useDeskUnit(unitId: string): UnitLoad {
  const [found, setFound] = useState<{ unitId: string; load: UnitLoad } | null>(null);
  useEffect(() => {
    let live = true;
    deskUnit(unitId).then(
      (unit) => live && setFound({ unitId, load: { status: 'ready', unit } }),
      (error: unknown) => {
        console.error('Could not load the written question.', error);
        if (live) setFound({ unitId, load: { status: 'error' } });
      },
    );
    return () => {
      live = false;
    };
  }, [unitId]);
  return found?.unitId === unitId ? found.load : { status: 'loading' };
}

/** A new set of figures. */
export const newSeed = () => 1 + Math.floor(Math.random() * 1_000_000);
