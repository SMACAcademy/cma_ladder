'use client';

import { useId } from 'react';
import type { GroupId, LevelId } from '@/content/courseMap';
import { ELECTIVES, LEVELS, levelOf, paperNumber, type StudyChoice } from '@/content/exams';
import { COURSES } from '@/content/pack';
import type { CourseId } from '@/content/types';
import { ChoiceGroup } from '@/ui/components/ChoiceGroup';
import type { SaveResult } from '@/ui/components/useOptimisticValue';

const titleOf = (id: CourseId) => COURSES.find((c) => c.id === id)?.title ?? id;

type GroupsValue = 'first' | 'second' | 'both';

/**
 * What the learner is studying for: the level; for Intermediate and Final, one group or both; and for a
 * Final learner taking Group IV, the elective. Every change hands back a whole valid choice.
 */
export function StudyChoiceFields({ value, onChange }: { value: StudyChoice; onChange: (choice: StudyChoice) => SaveResult | void }) {
  const id = useId();
  const level = levelOf(value);
  const [first, second] = level.groups;
  const withGroups = (groups: readonly GroupId[]): StudyChoice => (value.elective && groups.includes('IV') ? { groups, elective: value.elective } : { groups });

  return (
    <>
      <ChoiceGroup<LevelId>
        legend="Level"
        options={LEVELS.map((l) => ({ value: l.id, label: l.title }))}
        value={level.id}
        columns={3}
        onChange={(next) => {
          const chosen = LEVELS.find((l) => l.id === next);
          return chosen?.groups[0] ? onChange({ groups: [chosen.groups[0].id] }) : undefined;
        }}
      />
      {first && second ? (
        <ChoiceGroup<GroupsValue>
          legend="Group"
          options={[
            { value: 'first', label: first.title },
            { value: 'second', label: second.title },
            { value: 'both', label: 'Both groups' },
          ]}
          value={value.groups.length > 1 ? 'both' : value.groups[0] === second.id ? 'second' : 'first'}
          columns={3}
          onChange={(next) => onChange(withGroups(next === 'both' ? [first.id, second.id] : [next === 'first' ? first.id : second.id]))}
        />
      ) : null}
      {value.groups.includes('IV') ? (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-elective`} className="font-semibold">
            Elective
          </label>
          <select
            id={`${id}-elective`}
            value={value.elective ?? ''}
            onChange={(e) => {
              const elective = ELECTIVES.find((p) => p === e.target.value);
              void onChange(elective ? { groups: value.groups, elective } : { groups: value.groups });
            }}
            aria-describedby={`${id}-elective-hint`}
            className="min-h-11 rounded-xl border border-control bg-surface px-3 py-2 text-base"
          >
            <option value="">Not chosen yet</option>
            {ELECTIVES.map((p) => (
              <option key={p} value={p}>
                Paper {paperNumber(p)}: {titleOf(p)}
              </option>
            ))}
          </select>
          <p id={`${id}-elective-hint`} className="text-sm text-muted">
            You name your elective when you enrol for Final. Choose the same one here.
          </p>
        </div>
      ) : null}
    </>
  );
}
