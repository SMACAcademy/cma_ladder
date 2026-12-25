/** V36.d4: a case of words. Four voices from a round table on timing, choice, style and plans; for each an answer and its ground. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const EVENTS = ['a savings week in Mysuru', 'a finance evening in Patna', 'a college fair in Shillong', 'a members’ day in Rajkot', 'a radio talk in Panaji'] as const;

interface Voice {
  tell: string;
  reply: string;
  ground: string;
  test: string;
  look: string;
}
const VOICES: Voice[] = [
  { tell: '“I go into cash before the market falls and come back before it rises. Every holder should do so.”', reply: 'It would be wonderful, but **hardly anybody can do it for long**.', ground: 'Two forecasts have to be right, the exit and the return. The best days often lie close to the worst ones, and whoever misses a few of them loses most of the gain of a year.', test: 'Look for a bend in the line of returns: more beta in rising than in falling markets, by the test of Henriksson and Merton or that of Treynor and Mazuy.', look: 'two right forecasts, and a test for a bend' },
  { tell: '“Our fund beat the index by four points. That shows how well we choose shares.”', reply: 'The lead **does not yet show where it came from**.', ground: 'It may come from the weights of the classes, from the style or from more market risk. Only the rest belongs to the choice of shares.', test: 'Split the lead into allocation, selection and interaction effect, class by class.', look: 'several sources of a lead, and attribution' },
  { tell: '“The name of the fund says large firms, so I know what I hold.”', reply: 'The name is a promise, and **the content can drift**.', ground: 'A manager who looks for higher returns may slowly buy other shares. The holder then carries risks that were not planned.', test: 'Sort the holdings by size and price, or find the mix of indices that has moved like the fund.', look: 'style drift, and the two ways to find it' },
  { tell: '“With rupee cost averaging I cannot lose.”', reply: 'The plan is sensible, but **it can lose**.', ground: 'Equal sums buy more units on cheap days, so the cost lies below the average price. If the last price is lower still, there is a loss.', test: 'Compare the average cost with the price of today and not with the average price of the past.', look: 'cost below the average price is no protection' },
  { tell: '“My plan sells after every rise and buys after every fall. It must beat doing nothing.”', reply: 'Only **if prices turn again and again**.', ground: 'In a long rise the plan has sold too early each time. In a long fall it has bought too early and may run out of money.', test: 'Play the plan through a swinging market, a rising one and a falling one, with fees and tax.', look: 'plans live on turns' },
  { tell: '“I shall sell this share as soon as it is back at the price I paid.”', reply: 'The price once paid is **no reason to wait**.', ground: 'The share does not know what it has cost. The question is whether the money would do better elsewhere from today on.', test: 'Ask: would I buy this share today with this money? If not, sell, and mind the tax.', look: 'the price once paid is no yardstick' },
  { tell: '“A better share is always worth a switch.”', reply: 'Only if it is better **by more than the switch costs**.', ground: 'Fees, spread and tax are certain and fall due at once. The better return is a forecast and may last for a short time only.', test: 'Set the better return × the years of the forecast against all costs of the switch.', look: 'certain costs against a hoped-for gain' },
  { tell: '“An index fund never needs a revision, so its holders can forget it.”', reply: 'The fund looks after itself, **but the portfolio of the holder does not**.', ground: 'After a long rise the part in shares, and with it the risk, is larger than planned. Goals and time also change.', test: 'Once a year compare the weights with the plan, and mend them with new money first.', look: 'weights and goals of the holder move' },
];

function build(rng: Rng): DeskSheet {
  const event = rng.pick(EVENTS);
  const four = rng.shuffle([...VOICES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You chair a round table at ${event}. Four guests speak:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nAnswer each guest: what is right or wrong, on what ground, and by which test or question could the matter be settled?\n\nThen explain in a few sentences how an active and a passive revision of a portfolio differ, and when each makes sense.`,
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Answer:** ${x.reply}\n- **Ground:** ${x.ground}\n- **Test:** ${x.test}` })),
      { text: '**Active and passive revision**\nAn active revision follows a view: some prices seem wrong, or the market seems to be about to turn. It makes sense only for somebody whose view is better than that of the market, and by more than fees and tax. A passive revision follows a rule. It brings weights back to the plan, follows changes of an index, or adapts the plan to new goals. It needs no forecast and keeps the risk at the chosen level. It makes sense for nearly everybody, once or twice a year or when a weight has left its band.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(1, `Guest (${letter(i)}): ${x.look}`), step(0.5, `Guest (${letter(i)}): a test or question that settles the matter`)]),
      step(1, 'Active revision by a view, passive revision by a rule, and when each makes sense'),
    ],
    watch: ['Say first whether the guest is right, partly right or wrong.', 'A test is something that can be looked up or worked out.', 'Do not condemn a plan because it is no wonder.'],
  };
}

function verify(s: DeskSheet): boolean {
  const used = VOICES.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.reply) && a.text.includes(x.ground) && a.text.includes(x.test)) && s.guide.some((g) => g.text.endsWith(x.look)));
}

export const theoryUnit = unitsFor('V36')(4, 'Four voices at a round table', 'An answer, its ground and a test for four views on timing, choice of shares, style and plans; active and passive revision', { build, verify });
