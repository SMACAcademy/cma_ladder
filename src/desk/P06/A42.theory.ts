/** A42.d4: theory. The Act without a deed, charge against appropriation, and a claim to be answered. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { people } from './A42.kit';
import { step, unitsFor } from './kit';

interface Point { short: string; point: string; guide: string }

const RULES: Point[] = [
  { short: 'sharing of profits and losses', point: '**Profits and losses.** They are shared equally, whatever capital each partner has put in and whatever work each does.', guide: 'profits and losses are shared equally' },
  { short: 'salary of a partner', point: '**Salary.** No partner is entitled to a salary or commission for taking part in the business.', guide: 'no salary or commission for work in the business' },
  { short: 'interest on capital', point: '**Interest on capital.** None is allowed. Even where the deed allows it, it is payable only out of profits unless the deed says otherwise.', guide: 'no interest on capital, and where it is agreed it is paid only out of profits' },
  { short: 'interest on a partner’s loan', point: '**Interest on advances.** A partner who advances money beyond the agreed capital is entitled to interest at 6% a year. It is due even in a year of loss.', guide: 'interest at 6% a year on money advanced beyond the capital' },
];

const CONTRASTS = [
  {
    ask: 'a charge against profit and an appropriation of profit',
    points: [
      { point: '**When it is met.** A charge is an expense, and is met whether there is a profit or a loss. An appropriation is made only if there is a profit, and only up to the profit.', guide: 'a charge is met in a year of loss too; an appropriation only out of profit' },
      { point: '**Where it is shown.** A charge is debited to the Profit and Loss Account, such as interest on a partner’s loan. An appropriation is debited to the Profit and Loss Appropriation Account, such as a partner’s salary.', guide: 'Profit and Loss Account against Appropriation Account, with an example of each' },
    ],
    watch: 'Decide by the role in which the money is received: owner, lender, landlord or employee.',
  },
  {
    ask: 'fixed and fluctuating capitals',
    points: [
      { point: '**Accounts kept.** With fixed capitals each partner has two accounts, a Capital Account and a Current Account. With fluctuating capitals there is one Capital Account.', guide: 'two accounts for each partner against one' },
      { point: '**What moves the capital.** Fixed capital changes only when capital is brought in or taken back for good; profit, salary, interest and drawings pass through the Current Account. Fluctuating capital changes with each of these.', guide: 'the matters of the year go to the Current Account, or to the Capital Account itself' },
    ],
    watch: 'Interest on capital is a matter of the year. With fixed capitals it is credited to the Current Account.',
  },
];

const CLAIMS = [
  {
    say: 'The deed gives me 10% on my capital. We made a loss this year, but my interest must be paid all the same.',
    points: [
      { point: '**The rule.** Interest on capital is an appropriation. Under the Partnership Act it is payable only out of profits, unless the partners have agreed that it is a charge. In a year of loss there is nothing to pay it from.', guide: 'interest on capital is payable only out of profits, so nothing is due in a year of loss' },
      { point: '**What would change it.** If the deed made the interest a charge against profit, it would be credited in full and the larger loss would be shared by all partners.', guide: 'only a deed that makes it a charge would allow it, and the loss would then be larger' },
    ],
  },
  {
    say: 'My salary as a partner is an expense, so it should be debited to the Profit and Loss Account and paid even in a year of loss.',
    points: [
      { point: '**The rule.** A partner is an owner and not an employee of the firm. A salary to a partner is a way of dividing the profit, so it is debited to the Appropriation Account.', guide: 'a partner’s salary divides the profit and goes to the Appropriation Account' },
      { point: '**What follows.** It is paid out of profit. When the profit is too small for all appropriations, it is given out in the proportion of the amounts due. The salary of an employee, by contrast, is a charge.', guide: 'it is limited to the profit, unlike the salary of an employee' },
    ],
  },
];

function build(rng: Rng): DeskSheet {
  const [a, b] = people(rng, 2) as [string, string];
  const [contrast, claim] = [rng.pick(CONTRASTS), rng.pick(CLAIMS)];
  const order = rng.shuffle(RULES);
  const [three, other] = [order.slice(0, 3), order[3] as Point];
  return {
    prompt: {
      text: `${a} and ${b} have carried on business together for a year without a written agreement on money matters.\n\n(a) State three rules of the Indian Partnership Act, 1932 that decide money matters between them. (3 marks)\n(b) Give two differences between ${contrast.ask}. (2 marks)\n(c) A friend of theirs is a partner in another firm, which has a deed. The friend says: “${claim.say}” Answer in two points. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Rules where nothing is agreed**', ...three.map((p, i) => `${i + 1}. ${p.point}`), '', `A rule on ${other.short} would do as well.`].join('\n') },
      { text: [`**(b) ${contrast.ask.charAt(0).toUpperCase()}${contrast.ask.slice(1)}**`, ...contrast.points.map((p, i) => `${i + 1}. ${p.point}`)].join('\n') },
      { text: ['**(c) Answer to the claim**', ...claim.points.map((p, i) => `${i + 1}. ${p.point}`)].join('\n') },
    ],
    guide: [
      ...three.map((p) => step(1, `Part (a): ${p.guide} (or another of the four rules)`)),
      ...contrast.points.map((p) => step(1, `Part (b): ${p.guide}`)),
      ...claim.points.map((p) => step(1, `Part (c): ${p.guide}`)),
    ],
    watch: [
      'The 6% of the Act is for money lent to the firm, not for capital.',
      contrast.watch,
      'In part (c) state the rule first, and then apply it to the claim.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = CONTRASTS.filter((c) => s.prompt.text.includes(c.ask));
  const claims = CLAIMS.filter((c) => s.prompt.text.includes(c.say));
  return (
    s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) &&
    asked.length === 1 && claims.length === 1 && [...asked, ...claims].every((x) => x.points.every((p) => points.some((l) => l.endsWith(p.point))))
  );
}

export const theoryUnit = unitsFor('A42')(4, 'Theory: the Act, the deed and the profit', 'Seven separate points in three parts, with reasons', { build, verify });
