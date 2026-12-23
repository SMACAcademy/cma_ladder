/** C09.d3: the wages of a gang for one week shared over jobs, overheads and the Costing Profit and Loss Account. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C09');
const CAUSES = ['a storm cut the power lines', 'a fire broke out in the switch room', 'the river flooded the yard', 'the main shaft broke in an accident'] as const;
const CUSTOMERS = ['a hospital', 'a hotel', 'a school', 'a railway workshop'] as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, cause, customer] = [pickFirm(rng), rng.pick(CAUSES), rng.pick(CUSTOMERS)];
  const workers = rng.int(6, 15);
  const normal = workers * 48;
  const rate = rng.step(60, 180, 10);
  const [times, words] = rng.pick([[2, 'double the normal rate'], [1.5, 'one and a half times the normal rate']] as const);
  const [waiting, cleaning, lost] = [rng.int(2, 4) * workers, rng.int(1, 3) * workers, rng.int(4, 10) * workers];
  const onJobs = normal - waiting - cleaning - lost;
  const first = Math.round((onJobs * (0.35 + 0.3 * rng.next())) / 2) * 2;
  const second = onJobs - first;
  const [late1, late2] = [rng.step(10, 40, 2), rng.step(10, 40, 2)];
  const extra = times - 1;
  const [ordinary, premium] = [(normal + late1 + late2) * rate, (late1 + late2) * rate * extra];
  const [j1, j2] = [(first + late1) * rate, (second + late2) * rate + late2 * rate * extra];
  const loss = lost * rate;
  const overheads = (waiting + cleaning) * rate + late1 * rate * extra;
  if (late1 === late2 || waiting === cleaning || !clean(premium, j2, overheads, late1 * rate * extra)) return null;
  const [n1, n2] = [rng.pick([21, 31, 51]), rng.pick([64, 74, 84])];

  return {
    prompt: {
      text: `A gang of ${workers} workers at ${firm} is paid ${inr(rate)} an hour for a normal week of 48 hours each. Overtime is paid at ${words}. The gang made Job ${n1} and Job ${n2} last week. The overtime on Job ${n1} was due to general pressure of work. The overtime on Job ${n2} was worked because the customer, ${customer}, asked for early delivery. During the week ${cause}, and the gang stood idle for some hours.\n\nShow, with working notes:\n(a) the gross wages of the gang for the week, with the overtime premium shown apart, and\n(b) how these wages are charged to the two jobs, to production overheads and to the Costing Profit and Loss Account.`,
      tables: [
        {
          head: ['Time booked by the whole gang', 'Normal hours', 'Overtime hours'],
          rows: [
            [`Job ${n1}`, num(first), num(late1)],
            [`Job ${n2}`, num(second), num(late2)],
            ['Cleaning of machines', num(cleaning), '—'],
            ['Usual waiting for tools and material', num(waiting), '—'],
            ['Idle after the event described', num(lost), '—'],
          ],
        },
      ],
    },
    conventions: ['Usual waiting time and cleaning are charged to production overheads.', 'All hours on a job are charged to it at the normal rate. The premium is treated apart.'],
    checkpoints: [
      { id: 'ordinary', label: 'Wages for all hours at the normal rate', unit: 'rupees', value: ordinary, tolerance: 1, look: `Take ${workers} × 48 hours and add the overtime hours, all at ${inr(rate)}.` },
      { id: 'gross', label: 'Gross wages of the gang', unit: 'rupees', value: ordinary + premium, tolerance: 1, look: 'Add the premium of all the overtime hours.', fromOwn: (own) => (own.ordinary ?? 0) + premium },
      { id: 'first', label: `Wages charged to Job ${n1}`, unit: 'rupees', value: j1, tolerance: 1, look: 'Normal and overtime hours at the normal rate. General pressure leaves the premium to overheads.' },
      { id: 'second', label: `Wages charged to Job ${n2}`, unit: 'rupees', value: j2, tolerance: 1, look: 'All its hours at the normal rate, and the premium as well, because the customer caused it.' },
      { id: 'loss', label: 'Charged to the Costing Profit and Loss Account', unit: 'rupees', value: loss, tolerance: 1, look: 'Only the idle hours with an abnormal cause.' },
      {
        id: 'overheads', label: 'Charged to production overheads', unit: 'rupees', value: overheads, tolerance: 1,
        look: `Cleaning, usual waiting and the premium of the overtime on Job ${n1}. The four charges add up to the gross wages.`,
        fromOwn: (own) => (own.gross ?? 0) - (own.first ?? 0) - (own.second ?? 0) - (own.loss ?? 0),
      },
    ],
    answer: [
      {
        text: `**(a) Gross wages**`,
        tables: [
          {
            head: ['Particulars', 'Hours', '₹'],
            rows: [
              [`Normal hours: ${workers} × 48`, num(normal), num(normal * rate)],
              ['Overtime hours at the normal rate', num(late1 + late2), num((late1 + late2) * rate)],
              ['Wages at the normal rate', num(normal + late1 + late2), num(ordinary)],
              [`Overtime premium: ${num(late1 + late2)} × ${inr(rate * extra)}`, '', num(premium)],
              ['**Gross wages**', '', `**${num(ordinary + premium)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Premium an hour: ${inr(rate * times)} − ${inr(rate)} = ${inr(rate * extra)}.`,
          `2. Job ${n1}: premium ${late1} × ${inr(rate * extra)} = ${inr(late1 * rate * extra)}. The cause is general pressure, so it goes to overheads.`,
          `3. Job ${n2}: premium ${late2} × ${inr(rate * extra)} = ${inr(late2 * rate * extra)}. The customer caused it, so the job bears it.`,
          `4. The ${num(lost)} hours lost after the event are abnormal idle time: ${num(lost)} × ${inr(rate)} = ${inr(loss)}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Where the wages are charged**',
        tables: [
          {
            head: ['Particulars', `Job ${n1} (₹)`, `Job ${n2} (₹)`, 'Production overheads (₹)', 'Costing P&L (₹)'],
            rows: [
              ['Normal hours on jobs', num(first * rate), num(second * rate), '', ''],
              ['Overtime hours at the normal rate', num(late1 * rate), num(late2 * rate), '', ''],
              ['Overtime premium', '', num(late2 * rate * extra), num(late1 * rate * extra), ''],
              ['Cleaning', '', '', num(cleaning * rate), ''],
              ['Usual waiting time', '', '', num(waiting * rate), ''],
              ['Abnormal idle time', '', '', '', num(loss)],
              ['**Total**', `**${num(j1)}**`, `**${num(j2)}**`, `**${num(overheads)}**`, `**${num(loss)}**`],
            ],
          },
        ],
      },
      { text: `Check: ${inr(j1)} + ${inr(j2)} + ${inr(overheads)} + ${inr(loss)} = ${inr(ordinary + premium)}, the gross wages.` },
    ],
    guide: [
      step(1, `Wages at the normal rate of ${inr(ordinary)} for ${num(normal + late1 + late2)} hours`),
      step(0.5, `Overtime premium of ${inr(premium)} shown apart`),
      step(0.5, `Gross wages of ${inr(ordinary + premium)}`),
      step(1, `Job ${n1} charged ${inr(j1)}, without the premium`),
      step(1, `Job ${n2} charged ${inr(j2)}, with its premium of ${inr(late2 * rate * extra)}`),
      step(0.5, 'The reason given for treating the two premiums differently'),
      step(1, `Overheads of ${inr(overheads)}: cleaning, usual waiting and the general premium`),
      step(1, `Abnormal idle time of ${inr(loss)} charged to the Costing Profit and Loss Account`),
      step(0.5, 'The four charges added up and agreed with the gross wages'),
    ],
    watch: [
      'Split every overtime hour into the normal wage and the premium. Only the premium needs a decision.',
      'Cleaning is work and not idle time, even though no job bears it directly.',
      'End with the check that the four charges add up to the gross wages. It shows a missing hour at once.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const read = (re: RegExp) => Number(re.exec(t)?.[1] ?? NaN);
  const [workers, rate] = [read(/gang of (\d+)/), read(/is paid ₹ (\d+)/)];
  const top = /paid at double/.test(t) ? rate : rate / 2;
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] ?? '');
  const hours = rows.map((r) => figure(s, r, 1));
  const late = rows.slice(0, 2).map((r) => figure(s, r, 2)) as [number, number];
  if (hours.reduce((x, y) => x + y, 0) !== workers * 48) return false;
  const [h1, h2, clean1, wait, idle] = hours as [number, number, number, number, number];
  const all = workers * 48 + late[0] + late[1];
  return agrees(s, {
    ordinary: all * rate,
    gross: workers * 48 * rate + (late[0] + late[1]) * (rate + top),
    first: h1 * rate + late[0] * rate,
    second: h2 * rate + late[1] * (rate + top),
    loss: idle * rate,
    overheads: (clean1 + wait) * rate + late[0] * top,
  });
}

export const weekUnit = unitOf(3, 'A week’s wages: jobs, overtime and idle time', 'Gross wages, and a statement of where they are charged', { build, verify });
