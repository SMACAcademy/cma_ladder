'use client';

import { useEffect, useState } from 'react';
import type { CourseId } from '@/content/types';
import { deskUnit, deskUnits } from '@/desk';
import type { DeskUnit } from '@/desk/types';

export type DeskLoad = { status: 'loading' } | { status: 'error' } | { status: 'ready'; units: readonly DeskUnit[] };

/** The written questions of one paper. Only that paper's are loaded, so a paper downloaded for offline use opens alone. */
export function useDeskUnits(paperId: CourseId): DeskLoad {
  const [found, setFound] = useState<{ paperId: CourseId; load: DeskLoad } | null>(null);
  useEffect(() => {
    let live = true;
    deskUnits(paperId).then(
      (units) => live && setFound({ paperId, load: { status: 'ready', units } }),
      (error: unknown) => {
        console.error('Could not load the written questions.', error);
        if (live) setFound({ paperId, load: { status: 'error' } });
      },
    );
    return () => {
      live = false;
    };
  }, [paperId]);
  return found?.paperId === paperId ? found.load : { status: 'loading' };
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
