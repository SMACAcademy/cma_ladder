import { sittingDeadlines, sittingLabel, type ExamSitting } from './exams';

/** When the rules below were last read against the institute's own pages. */
export const JOURNEY_CHECKED = '23 December 2026';

export const OFFICIAL = {
  home: 'https://icmai.in',
  prospectus: 'https://cdn.icmai.in/upload/students/Syllabus2022/CMA_Prospectus_Syllabus_2022.pdf',
  circulars: 'https://icmai.in/ClntStudents/Student_Circulars',
  notifications: 'https://icmai.in/ClntStudents/Student_Notifications',
  studyMaterial: 'https://icmai.in/ClntStudents/StudyMaterials/3',
  portal: 'https://eicmai.in/studentportal/Home',
} as const;

export interface JourneyStep {
  id: string;
  title: string;
  /** One line under the title: when, or how long. */
  when: string;
  points: readonly string[];
  /** The slip that costs people a term. */
  trap?: string;
}

export interface JourneyStage {
  id: string;
  title: string;
  steps: readonly JourneyStep[];
}

export const JOURNEY: readonly JourneyStage[] = [
  {
    id: 'begin',
    title: 'Before you begin',
    steps: [
      {
        id: 'entry',
        title: 'Find your starting point',
        when: 'Today',
        points: [
          'Passed Class 10: you can join Foundation now, and sit its exam after passing Class 12.',
          'Graduate in most subjects: you can skip Foundation and register for Intermediate. Engineering students can after their third year.',
          'Waiting for your degree result: provisional registration for Intermediate gives you 18 months to send it.',
          'Passed the CA Intermediate exam: you can go straight to Intermediate.',
        ],
      },
    ],
  },
  {
    id: 'foundation',
    title: 'Foundation',
    steps: [
      {
        id: 'f-register',
        title: 'Register and choose your coaching',
        when: 'By 31 January for June, by 31 July for December',
        points: ['Register online at the institute’s student portal.', 'Coaching by post (e-learning) or in class is compulsory. You choose when you register.'],
        trap: 'Miss the registration date and you wait six months. It is often extended by a few days, but do not count on that.',
      },
      {
        id: 'f-study',
        title: 'Learn all four papers',
        when: 'About 4 to 5 months',
        points: ['All four papers are sat together, so study them side by side.', 'Finish each topic’s ladder here, then sit mocks in the last month.'],
      },
      {
        id: 'f-form',
        title: 'Fill in the exam form',
        when: 'By 10 April for June, by 10 October for December',
        points: ['The form is separate from registration. It is online only.'],
        trap: 'Registering for the course does not enter you for the exam.',
      },
      {
        id: 'f-exam',
        title: 'Sit the exam',
        when: 'June or December, one day, two sessions',
        points: [
          'Papers 1 and 2 in one two-hour session, Papers 3 and 4 in the other.',
          'Each paper: 50 multiple-choice questions of 2 marks. No marks are taken off for a wrong answer, so answer every one.',
          'Pass: 40 in each paper and 200 of 400 in all. There are no exemptions at Foundation.',
        ],
      },
    ],
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    steps: [
      {
        id: 'i-register',
        title: 'Register for Intermediate',
        when: 'By 31 January for June, by 31 July for December',
        points: [
          'Registration lasts 7 years. After that you register afresh and pay again.',
          'December’s Foundation result usually comes in early January, which leaves about three weeks to register for June.',
          'Some degrees and professional exams exempt you from a paper. For most of them you must apply.',
        ],
        trap: 'Have your papers ready before the Foundation result, so that you can register the same week.',
      },
      {
        id: 'i-plan',
        title: 'One group or both?',
        when: 'Decide before you start',
        points: [
          'One group at a time suits people who work or study elsewhere.',
          'Both together can also be passed on the joint total: 40 in each paper and 400 of 800.',
        ],
      },
      {
        id: 'i-skills',
        title: 'Finish coaching and skills training',
        when: '120 hours of skills training, before the exam',
        points: ['You need both before you may sit the exam.', 'If your coaching clearance has lapsed, renew it by 15 March for June or 15 September for December.'],
      },
      {
        id: 'i-training',
        title: 'Start practical training early',
        when: '15 months in all',
        points: ['You can start during Intermediate. It counts towards the experience you need for membership.'],
        trap: 'Those who start training only at Final often wait a term or two for it to finish.',
      },
      {
        id: 'i-exam',
        title: 'Sit each group',
        when: 'June or December, 3 hours a paper',
        points: [
          'Question 1: 15 multiple-choice questions of 2 marks, all compulsory.',
          'Then any 5 of 7 written questions of 14 marks each. Seventy of the hundred marks are written.',
          'Pass a group: 40 in each paper and 200 of 400.',
        ],
      },
    ],
  },
  {
    id: 'final',
    title: 'Final',
    steps: [
      {
        id: 'x-enrol',
        title: 'Enrol for Final and name your elective',
        when: 'By 31 January for June, by 31 July for December',
        points: ['You need both groups of Intermediate.', 'Choose Paper 20A, 20B or 20C when you enrol.'],
        trap: 'One term must pass in between. Passing Intermediate in December means Final the next December, not June.',
      },
      {
        id: 'x-training',
        title: 'Complete the training',
        when: 'Before both groups, or your last group',
        points: [
          '15 months of practical training. The prospectus also gives a form for those with at least 10 months done by the cut-off date, so ask the institute if you are close.',
          'The industry-oriented training programme: 10 days.',
          '80 hours of skills training.',
        ],
      },
      {
        id: 'x-exam',
        title: 'Sit each group',
        when: 'June or December, 3 hours a paper',
        points: ['The same pattern and the same pass rules as Intermediate.'],
      },
    ],
  },
  {
    id: 'member',
    title: 'Membership',
    steps: [
      {
        id: 'm-apply',
        title: 'Apply to become a member',
        when: 'After Final, with 3 years of experience',
        points: ['Practical training counts towards the three years.', 'Members may write ACMA after their name, and need a certificate of practice to practise.'],
      },
    ],
  },
];

export interface Deadline {
  date: string;
  title: string;
}

/** The dates to put in a calendar for a term, still to come on `today`. */
export function deadlinesFor(sitting: ExamSitting, today: string): Deadline[] {
  const { register, apply } = sittingDeadlines(sitting);
  const term = sittingLabel(sitting);
  return [
    { date: register, title: `Last day to register for the ${term} CMA exam` },
    { date: apply, title: `Last day for the ${term} CMA exam form without a late fee` },
  ].filter((d) => d.date >= today);
}

const nextDay = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
const compact = (date: string) => date.replaceAll('-', '');

/** An iCalendar file of all-day events, each with a reminder 14 days and 3 days before. */
export function calendarFile(deadlines: readonly Deadline[], stamp: string): string {
  const alarm = (days: number) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:CMA deadline', `TRIGGER:-P${days}D`, 'END:VALARM'];
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CMA Ladder//Journey//EN',
    ...deadlines.flatMap((d) => [
      'BEGIN:VEVENT',
      `UID:${d.date}@cma-ladder`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(d.date))}`,
      `SUMMARY:${d.title}`,
      'DESCRIPTION:Dates can change. Check the notice at icmai.in.',
      ...alarm(14),
      ...alarm(3),
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
