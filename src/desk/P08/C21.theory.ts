/** C21.d5: theory. How services differ, two kinds of tonne-km, and why idle capacity matters. */
import type { Rng } from '@/generators/rng';
import { ABSOLUTE_IS, pickBusFirm } from '@/generators/C/C21.shared';
import type { DeskSheet } from '../types';
import { unitOf } from './C21.shared';
import { step } from './kit';

interface Point {
  point: string;
  guide: string;
}

const FEATURES: Point[] = [
  { point: '**No stock.** A seat that is empty today cannot be sold tomorrow. So there is no closing stock to value, and the whole cost of the month is borne by the service sold in that month.', guide: 'No stock: unsold service is lost, so there is no closing stock to value' },
  { point: '**No physical form.** A journey or a day of care cannot be weighed or counted like a table. The firm has to choose a unit of service, and it is often a composite one.', guide: 'No physical form: a unit of service, often composite, has to be chosen' },
  { point: '**Given and used together.** The customer is present while the service is given. Staff and vehicles must be ready when customers come, so much of the cost is fixed.', guide: 'Given and used together: staff and equipment must be ready, so fixed cost is high' },
  { point: '**Not the same each time.** Two patients or two trips seldom need the same effort. An average cost for each unit is therefore a guide, and unlike services are given weights or are costed apart.', guide: 'Not the same each time: the cost of a unit is an average, and unlike services are weighted or costed apart' },
  { point: '**Little material.** A service uses few materials that become part of a product. Most of the cost is for people, equipment and upkeep, and it is grouped into standing, running and maintenance charges.', guide: 'Little material: cost is mostly people, equipment and upkeep, grouped as standing, running and maintenance' },
];

const KINDS: Point[] = [
  { point: '**Absolute tonne-km.** Each stage of a trip is weighed by its own load, and the stages are added. It shows the work really done.', guide: 'Absolute: load × distance of each stage, added up' },
  { point: '**Commercial tonne-km.** The whole distance is multiplied by the simple average of the loads. It is quick, but it gives a short stage as much weight as a long one. The two figures agree if the load does not change or if all stages are of equal length.', guide: 'Commercial: total distance × average load; the two agree if the load is constant or the stages are equal' },
];

function build(rng: Rng): DeskSheet {
  const firm = pickBusFirm(rng);
  const chosen = rng.shuffle(FEATURES).slice(0, 3);
  const [full, low] = [rng.pick([75, 80, 85, 90]), rng.pick([40, 45, 50, 55])];
  return {
    prompt: {
      text: `(a) Give three features of a service that make its costing different from the costing of goods. Say what each means for the cost accountant. (3 marks)\n(b) Explain absolute tonne-km and commercial tonne-km. When do the two agree? (2 marks)\n(c) The buses of ${firm} ran ${full}% full last year and ${low}% full this year, over the same distance and at about the same total cost. Explain what happened to the cost of a passenger-km, and suggest one step that the firm could take. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences.', 'Other sound features in part (a) earn the same marks.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Features of a service**', ...chosen.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      { text: ['**(b) Two kinds of tonne-km**', ...KINDS.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      {
        text: [
          '**(c) Fewer passengers over the same distance**',
          '1. **The cost of a passenger-km went up.** Crew, tax, depreciation and even diesel hardly depend on how many seats are filled. With fewer passengers the same cost is spread over fewer passenger-km.',
          `2. **What the firm can do.** It can cut trips at quiet hours, or use smaller buses then, so that the kilometres run match the demand. It can also draw more passengers with lower fares at those hours, because an extra passenger adds almost no cost.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...chosen.map((c) => step(1, `Part (a): ${c.guide}`)),
      ...KINDS.map((c) => step(1, `Part (b): ${c.guide}`)),
      step(1, 'Part (c): nearly the same cost over fewer passenger-km, so each costs more'),
      step(1, 'Part (c): one workable step, such as fewer trips or cheaper fares at quiet hours, with its reason'),
    ],
    watch: [
      'In part (a) do not stop at the feature. Each mark needs its effect on costing as well.',
      `In part (b) a short example helps, for instance two stages with different loads. ${ABSOLUTE_IS}`,
      'In part (c) link cost to seats filled. A passenger-km counts only the passengers carried.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const features = points.filter((l) => FEATURES.some((x) => l.endsWith(x.point)));
  return (
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    features.length === 3 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    KINDS.every((k) => points.some((l) => l.endsWith(k.point)))
  );
}

export const theoryUnit = unitOf(5, 'Theory: services, tonne-km and empty seats', 'Seven separate points in three parts, with reasons', { build, verify });
