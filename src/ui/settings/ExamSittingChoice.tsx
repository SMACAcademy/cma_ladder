'use client';

import { EXAM_TERMS, sittingCountdown, sittingLabel, type ExamSitting } from '@/content/exams';
import { ChoiceGroup, type Choice } from '@/ui/components/ChoiceGroup';
import type { SaveResult } from '@/ui/components/useOptimisticValue';
import { useLocalDay } from '@/ui/practice/daily/useDailyState';

type SittingValue = ExamSitting | 'not-set';

/** The term the learner is aiming for, from those still to come; "Not set" hands back `undefined`, which clears it. */
export function ExamSittingChoice({
  value,
  onChange,
}: {
  value: ExamSitting | undefined;
  onChange: (sitting: ExamSitting | undefined) => SaveResult | void;
}) {
  const today = useLocalDay();
  const options: Choice<SittingValue>[] = [
    // A term already chosen stays on the list once it is over, so the choice shown is the one saved.
    ...EXAM_TERMS.filter((t) => t === value || sittingCountdown(t, today).kind !== 'over').map((t) => ({ value: t, label: sittingLabel(t) })),
    { value: 'not-set', label: 'Not sure yet' },
  ];
  return <ChoiceGroup legend="Exam term" options={options} value={value ?? 'not-set'} columns={2} onChange={(v) => onChange(v === 'not-set' ? undefined : v)} />;
}
