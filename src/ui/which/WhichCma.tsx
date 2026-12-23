import Link from 'next/link';
import { Card } from '@/ui/components/Card';
import { TableView } from '@/ui/question/RichTextView';
import { routes } from '@/ui/routes';
import { PageTitle } from './PageTitle';

/** When the two bodies' own pages were last read for this page. */
const CHECKED = '23 December 2026';

const ROWS = [
  ['Full name', 'Cost and Management Accountant', 'Certified Management Accountant'],
  ['Awarded by', 'The Institute of Cost Accountants of India (ICMAI), set up by an Act of Parliament', 'The Institute of Management Accountants (IMA), a professional body in the United States'],
  ['Exams', 'Three levels: Foundation (4 papers), Intermediate (8) and Final (8)', 'Two parts'],
  ['Where you can start', 'After Class 10 or 12 with Foundation, or as a graduate with Intermediate', 'You can sit the exam as a student; the certificate needs a degree or an accepted qualification'],
  ['When exams are held', 'June and December', 'Three windows a year: January to February, May to June, September to October'],
  ['Kind of question', 'Foundation is all multiple choice. Intermediate and Final are mostly written answers', 'Multiple choice, and questions built on a business case'],
  ['To pass', '40% in each paper and 50% overall in the group', '360 on a scale of 0 to 500 in each part'],
  ['Practical experience', '15 months of training during the course', 'Two years of related work, before or within seven years of passing'],
  ['Law and tax', 'Indian company law, direct tax and GST are examined in depth', 'No Indian law or tax papers'],
  ['Signing cost audit reports in India', 'Yes, as a member holding a certificate of practice', 'No'],
];

/** Two qualifications share three letters. Says which is which, so nobody studies for the wrong one. */
export function WhichCma() {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Indian CMA or US CMA?</h1>
        <p>
          They are two different qualifications from two different bodies. <strong>This site is only for the Indian CMA, from ICMAI.</strong> If a coaching centre or a video says just “CMA”, ask which one it means before you pay.
        </p>
      </header>
      <TableView table={{ head: ['', 'Indian CMA', 'US CMA'], rows: ROWS }} label="The two CMA qualifications compared" />
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="The Indian CMA may suit you if">
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>you want to work in costing, finance or taxation in India;</li>
            <li>you want to practise in your own name and sign cost audit reports;</li>
            <li>you have finished school and want to begin a profession now.</li>
          </ul>
        </Card>
        <Card title="The US CMA may suit you if">
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>you want to work for a multinational company or abroad;</li>
            <li>you have a degree, or are close to one;</li>
            <li>you want a shorter course with no Indian law or tax.</li>
          </ul>
        </Card>
      </div>
      <p className="text-sm text-muted">
        Checked on {CHECKED}. Rules and fees change, so confirm them at{' '}
        <a href="https://icmai.in" target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
          icmai.in<span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        and{' '}
        <a href="https://www.imanet.org" target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
          imanet.org<span className="sr-only"> (opens in a new tab)</span>
        </a>
        . We are not connected with either body.
      </p>
      <p>
        <Link href={routes.journey} className="font-medium text-accent underline underline-offset-4">
          See every step of the Indian CMA course
        </Link>
      </p>
    </div>
  );
}
