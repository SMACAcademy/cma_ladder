import Link from 'next/link';
import { PAPERS } from '@/content/courseMap';
import { LEVELS } from '@/content/exams';
import { OFFICIAL } from '@/content/journey';
import { updateAnchor } from '@/content/updatedPapers';
import { CHECKED, CUTOFF, NO_SUPPLEMENT, SUPPLEMENTS_URL, UNDECIDED, UPDATES, type PaperUpdates } from '@/content/updates';
import { Card } from '@/ui/components/Card';
import { routes } from '@/ui/routes';
import { UpdatesTitle } from './UpdatesTitle';

const OFFICIAL_LINKS = [
  { href: SUPPLEMENTS_URL, label: 'Supplements for the current term' },
  { href: OFFICIAL.circulars, label: 'Circulars and what applies to a term' },
  { href: OFFICIAL.studyMaterial, label: 'Free study material' },
];

const paperOf = (id: PaperUpdates['paperId']) => PAPERS.find((p) => p.id === id) as (typeof PAPERS)[number];

/** Each level that has changes, with its papers in order. */
const BY_LEVEL = LEVELS.map((level) => ({ level, papers: UPDATES.filter((u) => paperOf(u.paperId).level === level.id) })).filter((l) => l.papers.length > 0);

/** One paper, closed until asked for, so the page stays short on a phone. */
function PaperChanges({ updates }: { updates: PaperUpdates }) {
  const paper = paperOf(updates.paperId);
  const count = updates.items.length;
  return (
    <details id={updateAnchor(updates.paperId)} className="fl-card min-w-0">
      <summary className="min-h-11 cursor-pointer p-4">
        <h3 className="inline text-lg font-semibold leading-snug">
          Paper {paper.number}: {paper.title}
        </h3>{' '}
        <span className="text-sm whitespace-nowrap text-muted">
          {count} {count === 1 ? 'change' : 'changes'}
        </span>
      </summary>
      <ul className="flex flex-col gap-4 px-4 pb-4">
        {updates.items.map((item) => (
          <li key={item.id} className="border-t border-divider pt-4">
            <h4 className="font-semibold">{item.title}</h4>
            <p className="text-sm font-medium text-muted">From: {item.from}</p>
            <p className="mt-1">{item.change}</p>
            <p className="mt-2 rounded-control bg-surface-2 px-3 py-2">
              <strong>In your answer:</strong> {item.why}
            </p>
            <p className="mt-1 text-sm text-muted">{item.authority}</p>
          </li>
        ))}
      </ul>
      {updates.readThere ? (
        <div className="border-t border-divider p-4">
          <h4 className="font-semibold">Check these in the institute’s own text</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {updates.readThere.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </details>
  );
}

/** The changes a printed book may not have, paper by paper. Works without a learner; the text is in the static page. */
export function UpdatesScreen() {
  return (
    <div className="flex flex-col gap-6">
      <UpdatesTitle />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">What changed for December 2026</h1>
        <p>
          Law and standards change after a book is printed. Here is what is new in each paper, when it began and what it alters in an answer. <strong>{CUTOFF}</strong>
        </p>
        <p className="text-muted">
          Checked on {CHECKED}. This is our summary, in our own words. The institute’s own text decides, so read its supplement for your paper too. A later reprint of your book may already have some of these changes.
        </p>
      </header>

      {BY_LEVEL.map(({ level, papers }) => (
        <section key={level.id} aria-labelledby={`updates-${level.id}`} className="flex flex-col gap-3">
          <h2 id={`updates-${level.id}`} className="text-xl font-bold">
            {level.title}
          </h2>
          {papers.map((updates) => (
            <PaperChanges key={updates.paperId} updates={updates} />
          ))}
        </section>
      ))}

      <Card title="Papers with no supplement">
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {NO_SUPPLEMENT.map((entry) => (
            <li key={entry.papers}>
              <strong>{entry.papers}:</strong> {entry.note}
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`Still undecided for ${UNDECIDED.term}`}>
        <p className="mt-1">The institute has not yet said:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {UNDECIDED.points.map((point) => (
            <li key={point.id}>
              <strong>{point.papers}:</strong> {point.text}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-control bg-surface-2 px-3 py-2">{UNDECIDED.expected}</p>
      </Card>

      <Card title="Check with the institute">
        <p className="mt-1 text-muted">These pages open on the institute’s own site. We are not connected with it.</p>
        <ul className="mt-2 flex flex-col">
          {OFFICIAL_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Card>
      <p>
        <Link href={routes.journey} className="font-medium text-accent underline underline-offset-4">
          See every step of the Indian CMA course
        </Link>
      </p>
    </div>
  );
}
