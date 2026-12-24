/** U10.d2: a fraud found in the audit: who is told, by which dates, and what protects or threatens the auditor. */
import type { Rng } from '@/generators/rng';
import { day, plusDays, rupees, say } from '@/generators/U/U08.shared';
import { FRAUD } from '@/generators/U/U10.answer';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

const LAKH = 100_000;
const WHO = ['The purchase head took bribes from a supplier', 'Two employees of the pay office drew wages for workers who do not exist', 'A regional manager kept money that customers had paid', 'The stores manager sold goods of the company for a private profit'] as const;
const LEARNT = [day(2026, 1, 13), day(2026, 2, 10), day(2026, 4, 8), day(2026, 5, 6), day(2026, 6, 2), day(2026, 7, 8), day(2026, 8, 5)] as const;

const END: readonly Part[] = [
  { ask: 'The managing director threatens to sue the auditor for breach of secrecy. What is right?', title: 'Secrecy', points: [point('Good faith', 'a report under section 143(12) made in good faith breaks no duty of the auditor.', 'a report in good faith breaks no duty')] },
  { ask: 'What happens if the auditor of this listed company keeps silent about the fraud?', title: 'Silence', points: [point('Penalty', 'the auditor is liable to a penalty of ₹ 5 lakh in a listed company. In other companies it is ₹ 1 lakh.', 'penalty of ₹ 5 lakh in a listed company')] },
  { ask: 'Which two other auditors of a company have the same duty to report a fraud?', title: 'Other auditors', points: [point('Same duty', 'the cost auditor under section 148 and the company secretary who makes the secretarial audit under section 204.', 'cost auditor and secretarial auditor')] },
];

function build(rng: Rng): DeskSheet {
  const big = rng.bool(0.7);
  const amount = (big ? rng.pick([1.2, 1.8, 2.5, 3.4, 6]) * 100 : rng.pick([18, 35, 52, 76, 90])) * LAKH;
  const learnt = rng.pick(LEARNT);
  const told = plusDays(learnt, rng.pick([1, 2]));
  const replied = plusDays(told, rng.pick([17, 24, 31, 38]));
  const d = (n: number, from: number) => `${say(from)} + ${n} days = ${say(plusDays(from, n))}`;
  const parts: Part[] = [
    {
      ask: 'To whom does the auditor have to report this fraud? Give the rule.',
      title: 'Who is told',
      points: [
        point('Inside the company', 'the auditor reports to the audit committee, at once and not later than two days after learning of the fraud.', 'audit committee first, within two days'),
        big ? point('Outside', `${rupees(amount)} is not below ₹ 1 crore, so the Central Government is told as well, in Form ADT-4.`, 'Central Government, as the amount reaches ₹ 1 crore') : point('Outside', `${rupees(amount)} is below ₹ 1 crore, so no report goes to the Central Government. The board’s report discloses the fraud.`, 'not the Central Government, as the amount is below ₹ 1 crore'),
      ],
    },
    big
      ? {
          ask: 'By which dates did the first report, the reply and the report to the Central Government fall due?',
          title: 'The dates',
          points: [
            point('First report', `${d(FRAUD.tell, learnt)}.`, `first report by ${say(plusDays(learnt, FRAUD.tell))}`),
            point('Reply', `${d(FRAUD.reply, told)}, counted from the report.`, `reply by ${say(plusDays(told, FRAUD.reply))}`),
            point('Central Government', `${d(FRAUD.forward, replied)}, counted from the reply.`, `Central Government by ${say(plusDays(replied, FRAUD.forward))}`),
          ],
        }
      : {
          ask: 'By which date was the report due, what has it to contain, and how do the members learn of the fraud?',
          title: 'Date, content and members',
          points: [
            point('Date', `${d(FRAUD.tell, learnt)}.`, `report by ${say(plusDays(learnt, FRAUD.tell))}`),
            point('Content', 'the kind of fraud with a description, the approximate amount, and the parties involved.', 'kind of fraud, approximate amount, parties'),
            point('Members', 'the company discloses the fraud in the board’s report, as the Central Government was not told.', 'disclosure in the board’s report'),
          ],
        },
    { ask: 'Would the same section apply if an outsider, such as a customer, had cheated the company without help from inside?', title: 'Fraud by an outsider', points: [point('No', 'the section covers a fraud by officers or employees. For other frauds the auditor weighs the effect on the accounts and tells those in charge.', 'no, the section covers officers and employees')] },
    rng.pick(END),
  ];
  return sheet({
    story: `${rng.pick(WHO)} and so cheated ${rng.pick(FIRMS)}, a listed company with an audit committee, of ${rupees(amount)}. The auditor learnt of it on ${say(learnt)} and reported it to the audit committee on ${say(told)}. The reply of the committee came on ${say(replied)}.`,
    parts,
    conventions: [LAW, 'The day of the event itself is not counted.'],
    watch: ['Compare the amount with **₹ 1 crore** before anything else.', 'Each time runs from its own day: from the **knowledge**, from the **report**, from the **reply**.', 'The auditor needs a reason to believe, and no proof as in a court.'],
  });
}
function check(s: DeskSheet): boolean {
  const amount = Number((/of ₹ ([\d,]+)\. The auditor/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const [a = 0, b = 0, c = 0] = [...s.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));
  const dates = s.answer[1]?.text ?? '';
  const big = amount >= FRAUD.limit;
  return (s.answer[0]?.text ?? '').includes(big ? 'told as well' : 'no report goes to') && dates.includes(say(plusDays(a, 2))) && (!big || (dates.includes(say(plusDays(b, 45))) && dates.includes(say(plusDays(c, 15)))));
}
export const fraudUnit = theoryUnit('U10', 2, 'Cases: a fraud found in the audit', 'Who is told, by which dates, fraud by an outsider, and the position of the auditor', build, check);
