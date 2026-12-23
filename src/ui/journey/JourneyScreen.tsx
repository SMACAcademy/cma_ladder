import { JOURNEY, JOURNEY_CHECKED, OFFICIAL } from '@/content/journey';
import Link from 'next/link';
import { Card } from '@/ui/components/Card';
import { routes } from '@/ui/routes';
import { JourneyTitle } from './JourneyTitle';
import { PassCalculator } from './PassCalculator';
import { TermDates } from './TermDates';

const OFFICIAL_LINKS = [
  { href: OFFICIAL.prospectus, label: 'Prospectus and syllabus (PDF)' },
  { href: OFFICIAL.notifications, label: 'Exam notices and timetables' },
  { href: OFFICIAL.circulars, label: 'Circulars and what applies to a term' },
  { href: OFFICIAL.studyMaterial, label: 'Free study material' },
  { href: OFFICIAL.portal, label: 'Student portal: register and fill in forms' },
];

/** The whole course in order, for someone who has just heard of it. Works without a learner; the text is in the static page. */
export function JourneyScreen() {
  return (
    <div className="flex flex-col gap-6">
      <JourneyTitle />
      <header className="flex flex-col gap-2 lg:mt-0">
        <h1 className="text-2xl font-bold">The CMA journey</h1>
        <p className="text-muted">
          Every step of the Indian CMA course, from joining to membership, with the dates and rules that decide each one.
          Rules checked on {JOURNEY_CHECKED}. The institute can change them, so confirm any date or fee on its own site
          before you act.
        </p>
        <p>
          Not sure this is the right CMA?{' '}
          <Link href={routes.whichCma} className="font-medium text-accent underline underline-offset-4">
            Indian CMA or US CMA?
          </Link>
        </p>
      </header>

      <TermDates />

      {JOURNEY.map((stage, s) => (
        <section key={stage.id} aria-labelledby={`stage-${stage.id}`} className="flex flex-col gap-3">
          <h2 id={`stage-${stage.id}`} className="text-xl font-bold">
            <span className="text-muted">{s + 1}.</span> {stage.title}
          </h2>
          <ol className="flex flex-col gap-3">
            {stage.steps.map((step) => (
              <li key={step.id}>
                <Card level={3} title={step.title} eyebrow={step.when}>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {step.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {step.trap ? (
                    <p className="mt-3 rounded-control bg-surface-2 px-3 py-2">
                      <strong>Watch out:</strong> {step.trap}
                    </p>
                  ) : null}
                </Card>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <PassCalculator />

      <Card title="Check with the institute">
        <p className="mt-1 text-muted">These pages open on the institute’s own site. We are not connected with it.</p>
        <p className="mt-2">
          <Link href={routes.updates} className="font-medium text-accent underline underline-offset-4">
            What changed in each paper for December 2026
          </Link>
        </p>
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
    </div>
  );
}
