/** C26.d4: theory. Which labour variances some events of the month show up in, why idle time is kept apart, and what a gang's variances mean. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Event {
  text: string;
  answer: string;
  guide: string;
}

const RATE: Event[] = [
  { text: 'An urgent order was finished at night, with extra pay for each hour.', answer: '**Night work: rate variance, adverse.** Each hour cost more than the standard rate. Whoever accepted the urgent order should explain it, and not the workers.', guide: 'Night work named as an adverse rate variance, with a person or reason' },
  { text: 'A new pay agreement raised all wages from the first day of the month.', answer: '**Pay agreement: rate variance, adverse.** The rise was agreed for the whole firm, so no foreman can control it. The standard rate should be revised.', guide: 'Pay agreement named as an adverse rate variance outside the foreman’s control' },
];
const IDLE: Event[] = [
  { text: 'Power failed for five hours, and nobody could work.', answer: '**Power failure: idle time variance, adverse.** Wages were paid for hours in which no work was possible. Maintenance should look into a stand-by supply.', guide: 'Power failure named as an adverse idle time variance, with who should act' },
  { text: 'Two teams waited half a day for material that the stores had not ordered in time.', answer: '**Waiting for material: idle time variance, adverse.** The hours were paid but could not be worked. The stores or the buyers should explain it.', guide: 'Waiting for material named as an adverse idle time variance, with who should act' },
];
const PACE: Event[] = [
  { text: 'After a short course, workers needed less time for each unit than the standard allows.', answer: '**Course: efficiency variance, favourable.** The same output took fewer hours. The credit goes to the workers and to those who arranged the course.', guide: 'Course named as a favourable efficiency variance' },
  { text: 'Poor material, bought cheaply, was slow to work with.', answer: '**Poor material: efficiency variance, adverse.** Work went on, but slowly. The cause lies with the buying of the material, and a favourable price variance may stand against it.', guide: 'Poor material named as an adverse efficiency variance caused by buying' },
];
const FIRMS = ['Kesari Foods', 'Malwa Garments', 'Sahyadri Furniture', 'Narmada Coolers', 'Tapti Castings', 'Vaigai Umbrellas', 'Ganga Woollens', 'Kaveri Papers'] as const;

function build(rng: Rng): DeskSheet {
  const events = rng.shuffle([rng.pick(RATE), rng.pick(IDLE), rng.pick(PACE)]);
  const cheap = rng.bool();
  return {
    prompt: {
      text: `The labour report of ${rng.pick(FIRMS)} shows only one figure, the labour cost variance, which is adverse. Three things happened in the month:\n${events.map((e, i) => `${i + 1}. ${e.text}`).join('\n')}\n\n(a) For each event, name the labour variance in which it shows, say whether it is adverse or favourable, and say who could act on it or why it arose. (3 marks)\n(b) Give two reasons for showing idle time apart from efficiency. (2 marks)\n(c) A gang was sent with ${cheap ? 'fewer skilled and more unskilled' : 'more skilled and fewer unskilled'} workers than planned. Explain its likely mix (gang composition) and yield (sub-efficiency) variances. (2 marks)`,
    },
    conventions: ['Idle time is reported apart from efficiency.', 'Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Where the events show**', ...events.map((e, i) => `${i + 1}. ${e.answer}`)].join('\n') },
      {
        text: [
          '**(b) Why idle time is shown apart**',
          '1. **Fairness.** The workers cannot help it when no work is possible. Left inside efficiency, the lost hours would look like slow work.',
          '2. **Action.** Lost hours call for a different remedy, such as repairs or better planning of deliveries. A separate figure sends the question to the person who can deal with it.',
        ].join('\n'),
      },
      {
        text: [
          '**(c) The gang**',
          cheap
            ? '1. **Mix: favourable.** At standard rates, a gang with more unskilled workers costs less an hour than the standard gang.'
            : '1. **Mix: adverse.** At standard rates, a gang with more skilled workers costs more an hour than the standard gang.',
          cheap
            ? '2. **Yield: probably adverse.** With less skill the gang is likely to turn out less in the hours worked. Only the two together show whether the change paid.'
            : '2. **Yield: probably favourable.** With more skill the gang is likely to turn out more in the hours worked. Only the two together show whether the change paid.',
        ].join('\n'),
      },
    ],
    guide: [
      ...events.map((e) => step(1, `Part (a): ${e.guide}`)),
      step(1, 'Part (b): fairness, as the workers cannot help hours in which no work is possible'),
      step(1, 'Part (b): action, as lost hours need another remedy and another person'),
      step(1, `Part (c): mix ${cheap ? 'favourable' : 'adverse'}, because the gang is ${cheap ? 'cheaper' : 'dearer'} an hour at standard rates`),
      step(1, `Part (c): yield probably ${cheap ? 'adverse' : 'favourable'}, and the two read together`),
    ],
    watch: [
      'Name the variance **and** its direction for each event.',
      'Idle time is for hours in which no work was possible. Slow work belongs to efficiency.',
      'Another grade in the gang changes the mix and not the rate, as long as each grade gets its own rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  const asked = [RATE, IDLE, PACE].every((k) => k.filter((e) => s.prompt.text.includes(e.text) && text.includes(e.answer) && s.guide.some((g) => g.text.includes(e.guide))).length === 1);
  const cheap = s.prompt.text.includes('fewer skilled');
  return asked && text.includes(cheap ? '**Mix: favourable.**' : '**Mix: adverse.**') && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('C26')(4, 'Theory: what lies behind labour variances', 'Events traced to variances, idle time shown apart, and the make-up of a gang', { build, verify });
