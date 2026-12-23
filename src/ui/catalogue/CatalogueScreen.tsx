'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { levelOfPaper, paperNumber } from '@/content/exams';
import { isPartPlanned, modulesOf, type Module } from '@/content/syllabus';
import type { CourseId } from '@/content/types';
import { UPDATED_PAPERS, updateAnchor } from '@/content/updatedPapers';
import { DESK_PAPERS } from '@/desk';
import { Button, ButtonLink } from '@/ui/components/Button';
import { EmptyState } from '@/ui/components/EmptyState';
import { courseTitle } from '@/ui/outline';
import { routes } from '@/ui/routes';
import { DownloadPaper } from '@/ui/pwa/DownloadPaper';
import { LoadingState } from '@/ui/store/StoreGate';
import { useProgressIn } from '@/ui/store/StoreProvider';
import { usePageTitle } from '@/ui/shell/TopBar';
import { useRequiredLearner } from '@/ui/store/useRequiredLearner';
import { paperHue } from '@/ui/theme/hues';
import { catalogueTopics, filterTopics, type CatalogueTopic, type StatusFilter } from './catalogueData';
import { CatalogueFilters } from './CatalogueFilters';
import { TopicCard } from './TopicCard';

interface ModuleGroup {
  module: Module;
  /** The section's heading, on the first module shown of each section of a paper that has more than one. */
  sectionTitle: string | null;
  topics: CatalogueTopic[];
}

/**
 * The paper's modules in order, each with its topics among `shown`. A module with none is left out when the
 * list is narrowed, and otherwise stays, so the page always shows the whole of the official syllabus.
 */
function byModule(courseId: CourseId, shown: readonly CatalogueTopic[], narrowed: boolean): ModuleGroup[] {
  const modules = modulesOf(courseId);
  const sectioned = new Set(modules.map((m) => m.sectionId)).size > 1;
  let section = '';
  return modules.flatMap((module) => {
    const topics = shown.filter((t) => t.unitId === module.id);
    if (narrowed && topics.length === 0) return [];
    const sectionTitle = sectioned && module.sectionId !== section ? `Section ${module.sectionId}: ${module.sectionTitle}` : null;
    section = module.sectionId;
    return [{ module, sectionTitle, topics }];
  });
}

const moduleWeight = (m: Module) => (m.sharedBy > 1 ? `${m.blockWeight}% of the marks, shared by ${m.sharedBy} modules` : `${m.blockWeight}% of the marks`);

/** Every module of a paper's syllabus with its weight, the topics planned for it and which are ready, with search and status filters. */
export function CatalogueScreen({ courseId }: { courseId: CourseId }) {
  const active = useRequiredLearner();
  const progress = useProgressIn(courseId);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const topics = useMemo(() => (progress ? catalogueTopics(courseId, progress) : []), [courseId, progress]);
  // The paper is the page's own title, so the line above it names the exam and the paper's number.
  usePageTitle(courseTitle(courseId), `CMA ${levelOfPaper(courseId).title} · Paper ${paperNumber(courseId)}`);

  if (!active || !progress) return <LoadingState label="Getting things ready…" />;

  const shown = filterTopics(topics, query, status);
  const ready = topics.filter((t) => t.available).length;
  const modules = modulesOf(courseId);
  const partly = isPartPlanned(courseId);
  const groups = byModule(courseId, shown, query.trim() !== '' || status !== 'all');
  const clear = () => {
    setQuery('');
    setStatus('all');
  };

  return (
    // The paper's hue washes its header and marks each topic card.
    <div className={`${paperHue(courseId)} flex flex-col gap-4`}>
      <header className="fl-card fl-card-washed p-4 pt-5">
        <h1 className="text-2xl font-bold">{courseTitle(courseId)}</h1>
        <p className="mt-1 text-sm text-muted">
          {modules.length} modules
          {topics.length === 0 ? ' · not written yet' : partly ? ` · ${ready} ${ready === 1 ? 'topic' : 'topics'} written so far` : ` · ${ready} of ${topics.length} topics ready to learn`}
        </p>
        {partly ? (
          <p className="mt-1 text-sm">
            This is a first taste of the paper: {modules.filter((m) => m.topics.length > 0).length} of its {modules.length} modules {modules.filter((m) => m.topics.length > 0).length === 1 ? 'has' : 'have'} something to study. The rest of the list is the official syllabus with the weight of each module.
          </p>
        ) : null}
        {ready === 0 ? (
          <p className="mt-1 text-sm">
            This paper is not ready here yet. The list below is its full official syllabus with the weight of each module, so you can plan your study from it.
          </p>
        ) : null}
        {UPDATED_PAPERS.includes(courseId) ? (
          <p className="mt-1">
            <Link href={`${routes.updates}#${updateAnchor(courseId)}`} className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">
              What changed in this paper for December 2026
            </Link>
          </p>
        ) : null}
        {DESK_PAPERS.includes(courseId) ? (
          <ButtonLink href={routes.desk} variant="secondary" className="mt-3">
            Written questions at the Answer Desk
          </ButtonLink>
        ) : null}
      </header>
      {topics.length > 0 ? (
        <>
          <CatalogueFilters query={query} onQuery={setQuery} status={status} onStatus={setStatus} />
          <p role="status" className="text-sm text-muted">
            Showing {shown.length} of {topics.length} {topics.length === 1 ? 'topic' : 'topics'}
          </p>
        </>
      ) : null}
      {groups.length > 0 ? (
        <div className="flex flex-col gap-6">
          {groups.map(({ module, sectionTitle, topics: inModule }) => (
            <section key={module.id} aria-labelledby={`unit-${module.id}`} className="flex flex-col gap-3">
              {sectionTitle ? <p className="border-b border-divider pb-1 text-sm font-semibold text-muted">{sectionTitle}</p> : null}
              <div>
                <h2 id={`unit-${module.id}`} className="text-lg font-semibold leading-snug">
                  <span className="text-muted">Module {module.no}</span> {module.title}
                </h2>
                <p className="text-sm text-muted">{moduleWeight(module)}</p>
              </div>
              {inModule.length > 0 ? (
                <ul className="flex flex-col gap-3 lg:grid lg:grid-cols-2 xl:grid-cols-3">
                  {inModule.map((topic) => (
                    <TopicCard key={topic.id} topic={topic} />
                  ))}
                </ul>
              ) : (
                <p className="text-sm font-medium text-muted">Not written yet</p>
              )}
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No topics match"
          action={
            <Button variant="secondary" onClick={clear}>
              Show all topics
            </Button>
          }
        >
          Try another word, or a different filter.
        </EmptyState>
      )}
      {ready > 0 ? <DownloadPaper courseId={courseId} cardTitle="Offline use" /> : null}
    </div>
  );
}
