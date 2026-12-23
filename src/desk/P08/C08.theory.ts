/** C08.d4: theory. Losses in the workshop with their treatment, and one matter from the store. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('C08');

interface Scene {
  firm: string;
  makes: string;
  /** One case for each kind of loss, in the words of the report. */
  waste: string;
  scrap: string;
  spoiled: string;
  defective: string;
}

const SCENES: Scene[] = [
  { firm: 'Kaveri Garments', makes: 'shirts', waste: 'lint and dust swept up each evening', scrap: 'strips of cloth sold to a maker of quilts', spoiled: 'shirts burnt by an iron, as happens to a few in each lot', defective: 'shirts with missing buttons, sewn on later' },
  { firm: 'Malwa Foods', makes: 'biscuits', waste: 'moisture that leaves the dough in the oven', scrap: 'dough trimmings sold as cattle feed', spoiled: 'trays burnt black when the oven fan failed', defective: 'packets with a crooked seal, sealed again' },
  { firm: 'Sahyadri Castings', makes: 'iron pipes', waste: 'fumes and ash from the furnace', scrap: 'ends of pipes that are melted again', spoiled: 'pipes cracked right through, as a few in each cast are', defective: 'pipes with rough edges, ground smooth by hand' },
  { firm: 'Ganga Woodcraft', makes: 'tables', waste: 'fine dust drawn off by the fans', scrap: 'offcuts sold as firewood', spoiled: 'table tops split because green wood was used by mistake', defective: 'tables with a dull polish, polished again' },
  { firm: 'Narmada Glass', makes: 'jars', waste: 'gas that leaves the molten sand', scrap: 'glass drops from the moulds, melted again', spoiled: 'jars cracked when a worker opened the cooling oven too soon', defective: 'jars with a loose lid, fitted again' },
  { firm: 'Tapti Leather', makes: 'school bags', waste: 'solvent that dries off the glue', scrap: 'leather pieces bought by a maker of key rings', spoiled: 'bags cut from the wrong pattern by a new cutter', defective: 'bags with a loose strap, stitched again' },
];
const isNormal = (x: Scene) => /^\w+ (burnt by|cracked right)/.test(x.spoiled);

const slow = (x: Scene) => ({
  ask: '(b) Explain how slow-moving, non-moving and obsolete stock differ, and what should be done with each. (3 marks)',
  title: '(b) Three kinds of stock that lies idle',
  points: [
    '**Slow-moving stock** is still drawn, but seldom for the quantity held, so its turnover ratio is low. Its reorder quantity is cut, and the stock in hand is used up first.',
    `**Non-moving stock** has not been drawn for a long time, though it may still be of use in making ${x.makes}. Keep what is likely to be needed, and look for another use or a buyer for the rest.`,
    '**Obsolete stock** has lost its use, for example after a change of design. It is sold or scrapped soon, and the loss goes to the Costing Profit and Loss Account.',
  ],
  guide: ['slow-moving stock: low turnover, smaller orders', 'non-moving stock: idle but of use, kept only as far as needed', 'obsolete stock: no use left, sold soon and the loss written off'],
});
const count = (x: Scene) => ({
  ask: `(b) The count in the store of ${x.firm} does not agree with the stores ledger. Give the three steps by which the difference is dealt with. (3 marks)`,
  title: '(b) A difference between the count and the ledger',
  points: [
    '**Look for a slip in the record.** An entry may be missing, made twice or put on the wrong card. If the goods are right, only the record is corrected.',
    '**Find the normal loss.** Drying, handling and cutting small lots from large ones always cost a little. This part stays in the cost of production.',
    '**Write off what is abnormal.** Theft, fire or careless storing is no cost of the output. The loss, less anything recovered, goes to the Costing Profit and Loss Account, and the cause is reported.',
  ],
  guide: ['slips in the record are looked for first and corrected', 'the normal part of a shortage stays in the cost of production', 'the abnormal part is written off, less any recovery'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const b = rng.pick([slow, count])(x);
  const normal = isNormal(x);
  const points = [
    `**Waste:** ${x.waste}. It has no value. As it is normal, the good ${x.makes} bear its cost, and there is nothing to credit.`,
    `**Scrap:** ${x.scrap}. It is left-over material with a small value. That value is credited to the job or to overheads, so it lowers the cost of the good output.`,
    normal
      ? `**Spoilage:** ${x.spoiled}. These cannot be put right. The number is normal, so the good ${x.makes} bear the cost, less anything the spoiled ones bring in.`
      : `**Spoilage:** ${x.spoiled}. These cannot be put right. The cause is not normal, so their cost up to that point, less anything they bring in, goes to the Costing Profit and Loss Account.`,
    `**Defectives:** ${x.defective}. These can be put right. The cost of the extra work, if the number is normal, is added to the cost of the output or to overheads.`,
  ];
  const mixed = rng.shuffle([x.waste, x.scrap, x.spoiled, x.defective]);
  return {
    prompt: {
      text: `The weekly report of ${x.firm}, which makes ${x.makes}, lists four kinds of loss:\n\n${mixed.map((m, i) => `${['i', 'ii', 'iii', 'iv'][i]}. ${m}`).join('\n')}\n\n(a) Name the kind of loss in each case and explain its treatment in the cost accounts. (4 marks)\n${b.ask}`,
    },
    conventions: ['Take a case as normal unless its cause shows that it is not.', 'Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four kinds of loss**', ...points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      { text: [`**${b.title}**`, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): waste named, and its cost left with the good output'),
      step(1, 'Part (a): scrap named, and its sale value credited'),
      step(1, `Part (a): spoilage named, and ${normal ? 'borne by the good output as normal' : 'written off as abnormal'}`),
      step(1, 'Part (a): defectives named, and the cost of putting them right treated'),
      ...b.guide.map((g) => step(1, `Part (b): ${g}`)),
    ],
    watch: [
      'Name the kind first, then give the treatment. A name alone earns only part of the mark.',
      'Ask of each case: was it normal? The answer decides between the good output and the Costing Profit and Loss Account.',
      'Spoiled units cannot be repaired and defective units can. Do not mix them up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.includes(`report of ${v.firm},`));
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. \*\*/.test(l));
  return (
    x !== undefined &&
    [x.waste, x.scrap, x.spoiled, x.defective].every((k, i) => s.prompt.text.includes(k) && (points[i] ?? '').includes(k)) &&
    /mistake|too soon|wrong pattern|fan failed/.test(x.spoiled) === (points[2] ?? '').includes('Costing Profit and Loss') &&
    s.checkpoints.length === 0 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1)
  );
}

export const theoryUnit = unitOf(4, 'Theory: kinds of loss, and idle stock or stock differences', 'Seven explained points in two parts', { build, verify });
