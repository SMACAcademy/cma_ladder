'use client';

import { useCallback, useEffect, useState } from 'react';
import { deskUnit } from '@/desk';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import type { WrittenQuestion } from '@/storage/types';

export interface WrittenSheet {
  unit: DeskUnit;
  sheet: DeskSheet;
}

export type WrittenSheets =
  | { status: 'loading' }
  | { status: 'error' }
  /** The two parts of each question, or the one that fills it; null for a question that has changed since the paper was set. */
  | { status: 'ready'; questions: (WrittenSheet[] | null)[] };

/** The written questions of a mock paper with their figures, worked out again from the units and seeds it was set with. */
export function useWrittenSheets(written: readonly WrittenQuestion[]): { sheets: WrittenSheets; retry: () => void } {
  const [sheets, setSheets] = useState<WrittenSheets>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  // The questions of a paper never change once it is set.
  const [asked] = useState(written);

  useEffect(() => {
    let live = true;
    Promise.all(
      asked.map(async (q) => {
        const parts = await Promise.all(
          q.parts.map(async (part) => {
            const unit = await deskUnit(part.unitId);
            return unit && unit.version === part.version ? { unit, sheet: deskSheet(unit, part.seed) } : null;
          }),
        );
        return parts.every((p) => p !== null) ? parts : null;
      }),
    ).then(
      (questions) => {
        if (live) setSheets({ status: 'ready', questions });
      },
      (error: unknown) => {
        console.error('Could not load the written questions of the paper.', error);
        if (live) setSheets({ status: 'error' });
      },
    );
    return () => {
      live = false;
    };
  }, [asked, attempt]);

  const retry = useCallback(() => {
    setSheets({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { sheets, retry };
}
