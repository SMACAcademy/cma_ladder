/** V35.d4: a case of words. Four sentences from a consultant's report on funds; what is wrong in each, and how it should read. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const READERS = ['the board of a hospital trust', 'the investment committee of a college', 'the trustees of a provident fund', 'the finance committee of a cooperative', 'the council of a charity'] as const;

interface Line {
  tell: string;
  fault: string;
  better: string;
  look: string;
}
const LINES: Line[] = [
  { tell: '“Last year all funds earned less than Treasury bills. Fund K has the highest Sharpe ratio, −0.2, and is therefore the best.”', fault: 'With a negative extra return, **more risk brings the ratio closer to nil**. K may be first only because it swung the most.', better: 'Compare loss and risk one by one, or rank the funds over a time in which they earned more than bills.', look: 'negative ratios reward risk' },
  { tell: '“Fund L is a narrow fund of fifteen shares. Its Treynor ratio is the highest, so it is the right single investment for a retired teacher.”', fault: 'The Treynor ratio sees only beta. Somebody with **a single fund bears its own risk** as well.', better: 'For this holder rank the funds by the Sharpe ratio or by M squared.', look: 'own risk that a single holder bears' },
  { tell: '“The manager has an alpha of 3% against an index of large firms. The portfolio holds mostly small firms.”', fault: 'The index **does not fit the shares**. In good years for small firms any such portfolio shows an alpha.', better: 'Measure the manager against an index of small firms, or with a model that has a factor for size.', look: 'an index that does not fit' },
  { tell: '“Fund M led by 1.5 points a year over four years, with a tracking error of 5%. Skill is proved.”', fault: 'The standard error of the average is 5 ÷ √4 = 2.5 points. **A lead of 1.5 can well be chance.**', better: 'Speak of a good start. A lead twice its standard error would need about 44 years of such a record.', look: 'a record that is too short' },
  { tell: '“Our trust earned 4% on its money, while the index made 9%. The manager should be replaced.”', fault: 'The 4% are **weighted by the money of the trust**, which decided itself when to pay in and take out.', better: 'Compare the time weighted return of the manager with the index, and look at the payments of the trust apart from that.', look: 'the money weighted return used against the manager' },
  { tell: '“Fund N returned 19% and fund O 14%. So N was the better fund.”', fault: 'The two returns were earned with **different risks**, and these are not mentioned.', better: 'Bring both to the same risk, for example with M squared, or give the ratio that suits the holder.', look: 'returns without risk' },
  { tell: '“Fund P sold options and gained in 47 of 48 months. Its Sharpe ratio of 2 shows that it carries hardly any risk.”', fault: 'Such a plan has **small frequent gains and rare large losses**. The standard deviation of calm months does not show this.', better: 'Ask for the loss in a sharp fall of the market, for the largest fall so far, and for the downside deviation against a target.', look: 'rare large losses that the standard deviation does not show' },
  { tell: '“Fund Q has an alpha of 4 with a beta of 2, fund R an alpha of 3 with a beta of 0.8. Q picks shares better.”', fault: '**Alpha grows with the size of the bet.** For each unit of beta, Q brought 2 points and R 3.75.', better: 'Rank them by the Treynor ratio, or by alpha for each point of own risk if they are added to an index fund.', look: 'alphas at different betas' },
];

function build(rng: Rng): DeskSheet {
  const reader = rng.pick(READERS);
  const four = rng.shuffle([...LINES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `A consultant has written a report on funds for ${reader}. You are asked to check it. Four sentences catch your eye:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nTake each sentence in turn. Say what is wrong with the conclusion, and how it should be drawn.\n\nThen explain in a few sentences why the Sharpe and the Treynor ratio can rank the same funds differently, and what a reader learns from that.`,
    },
    conventions: ['No figures have to be worked out beyond those that you need as a reason.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Fault:** ${x.fault}\n- **Better:** ${x.better}` })),
      { text: '**Two ratios, two rankings**\nBoth ratios have the same figure above the line, the extra return over bills. The Sharpe ratio divides it by total risk, the Treynor ratio by beta. For fully spread funds total risk and beta stand in one fixed proportion, so the ranking is the same. A fund with much own risk has a large standard deviation for its beta. It drops in the ranking by Sharpe and climbs in that by Treynor. So a gap between the two ranks shows a narrow portfolio. Such a fund can still be a good addition for a holder with a wide spread, and a poor choice for one who holds nothing else.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(1, `Sentence (${letter(i)}): ${x.look}`), step(0.5, `Sentence (${letter(i)}): how to draw the conclusion properly`)]),
      step(1, 'Two ratios: own risk as the reason for different ranks, and what this means for two holders'),
    ],
    watch: ['Name the fault before the cure.', 'Say for whom a measure is right. No ratio is wrong for everybody.', 'A sentence can hold right figures and a wrong conclusion.'],
  };
}

function verify(s: DeskSheet): boolean {
  const used = LINES.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.fault) && a.text.includes(x.better)) && s.guide.some((g) => g.text.endsWith(x.look)));
}

export const theoryUnit = unitsFor('V35')(4, 'A report with four faults', 'What is wrong in four conclusions from performance figures, how they should be drawn, and why two ratios can rank funds differently', { build, verify });
