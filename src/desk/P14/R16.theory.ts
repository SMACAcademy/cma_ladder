/** R16.d4: a case of words. Four observations are set against the parities: which rule, does the observation contradict it, and why; and which rule to trust for which purpose. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './R13.kit';

type Rule = 'Purchasing power parity' | 'Interest rate parity' | 'The Fisher effect' | 'The international Fisher effect';
export interface Seen { seen: string; rule: Rule; fits: boolean; reason: string; more: string; look: string }
export const SEEN: readonly Seen[] = [
  { seen: 'Within ten years, prices rose by 80% in Kasuria and by 20% in Belmar. The money of Kasuria now buys a third less of the money of Belmar.', rule: 'Purchasing power parity', fits: true, reason: 'The rule expects 1.20 ÷ 1.80 = 0.67 of the old worth, a loss of one third.', more: 'Over ten years and with a large gap in inflation, the relative form usually comes close.', look: 'loss of one third expected and seen' },
  { seen: 'Prices rise by 3% a year in Norland and in Belmar. Within four weeks, the money of Norland has risen by 6%, after oil was found there.', rule: 'Purchasing power parity', fits: false, reason: 'With equal inflation, the rule expects no change. The rate moved because investors bought the currency.', more: 'In a few weeks, news and flows of capital count, and prices do not. The rule is meant for long periods.', look: 'no change expected, 6% seen' },
  { seen: 'A coffee and a sandwich cost twice as much in Norland as in Kasuria, changed at the market rate. This has been so for twenty years.', rule: 'Purchasing power parity', fits: false, reason: 'The absolute form expects equal prices. But the price of a coffee is mostly wages and rent, and these are not traded.', more: 'The relative form can hold all the same, as the gap in levels has not changed.', look: 'absolute form fails for services' },
  { seen: 'One-year interest is 9% in Kasuria and 4% in Belmar. Banks sell the money of Belmar for delivery in one year 4.8% above the spot rate.', rule: 'Interest rate parity', fits: true, reason: '1.09 ÷ 1.04 = 1.048, a premium of 4.8%.', more: 'Dealers would close any gap within seconds by covered deals.', look: 'premium of 4.8% expected and seen' },
  { seen: 'One-year interest is 9% in Kasuria and 4% in Belmar, but the forward premium is only 3%. The government of Kasuria does not let foreigners lend there.', rule: 'Interest rate parity', fits: false, reason: 'The rule expects a premium of 4.8%. The covered deals that would close the gap are forbidden.', more: 'The rule needs free movement of money. Taxes and controls leave gaps that nobody can use.', look: 'premium too small, as covered deals are barred' },
  { seen: 'Expected inflation in Belmar goes up from 2% to 5%. Within the year, interest on long loans climbs from 4% to about 7%.', rule: 'The Fisher effect', fits: true, reason: 'With a steady real rate of 1.96%, the rule expects 1.0196 × 1.05 − 1 = 7.06%.', more: 'Lenders want to be paid for the loss in worth. For long loans the effect is clearer than for loans of a few weeks.', look: 'interest follows expected inflation' },
  { seen: 'Inflation in Norland is 6%, but the central bank holds its rate at 3%, since it wants to help the economy.', rule: 'The Fisher effect', fits: false, reason: 'The real rate is 1.03 ÷ 1.06 − 1 = −2.8%. Lenders lose in goods, which the rule does not expect to last.', more: 'For short periods, a central bank can set interest without regard to inflation. The rule speaks of the long run.', look: 'negative real rate set by the central bank' },
  { seen: 'For five years, investors borrowed at 1% in Belmar and lent at 8% in Kasuria without cover. The rate hardly moved, and they gained each year. In the sixth year, the money of Kasuria lost 25% in a month.', rule: 'The international Fisher effect', fits: false, reason: 'The rule expects a loss of about 6.5% a year. It came late and all at once.', more: 'Over six years, 1.08 to the power of 6 × 0.75 = 1.19 against 1.06 at home. Gains were a pay for a risk that nobody wanted to see.', look: 'expected yearly loss came late and all at once' },
  { seen: 'Two years ago, interest was 9% in Kasuria and 4% in Belmar. Since then, the money of Belmar has risen by 9.8% against that of Kasuria.', rule: 'The international Fisher effect', fits: true, reason: '(1.09 ÷ 1.04) to the power of 2 = 1.098.', more: 'One case proves little. The same rule has missed by wide margins at other times.', look: 'rise of 9.8% expected and seen' },
];
const RULES: readonly Rule[] = ['Purchasing power parity', 'Interest rate parity', 'The Fisher effect', 'The international Fisher effect'];

const LETTER = 'abcd';
function build(rng: Rng): DeskSheet | null {
  const four = rng.shuffle(RULES.map((r) => rng.pick(SEEN.filter((s) => s.rule === r))));
  const yes = four.filter((s) => s.fits).length;
  if (yes < 1 || yes > 3) return null;
  return {
    prompt: {
      text: `Kasuria, Belmar and Norland are three countries with currencies of their own. A student has collected four observations:\n${four.map((s, i) => `(${LETTER.charAt(i)}) ${s.seen}`).join('\n')}\n\nFor each observation, name the parity or effect that it touches. Say whether the observation fits the rule, and give the reason with the figures.\n\nThen advise a firm: which of the four rules can it use for the price of a payment in three months, and which for a plan over ten years? Which should it never use to justify an open loan in a currency with low interest?`,
    },
    conventions: ['Each observation touches a different rule. Use growth factors where figures are given, and round to one decimal place.'],
    checkpoints: [],
    answer: [
      ...four.map((s, i) => ({ text: `**(${LETTER.charAt(i)}) ${s.rule}: ${s.fits ? 'it fits' : 'it does not fit'}.**\n- **Reason:** ${s.reason}\n- **Remark:** ${s.more}` })),
      { text: '**Which rule for which purpose?**\n- **Payment in three months:** interest rate parity. It gives the forward rate, and a bank will deal at it.\n- **Plan over ten years:** purchasing power parity in its relative form. It keeps costs, prices and rate in step. The plan should still be tested with other rates.\n- **Open loan in a currency with low interest:** the international Fisher effect says that the low interest is paid for by a dearer currency later. Whoever takes such a loan because the currency did not rise in the last years hopes that the rule stays wrong. This is a bet and no saving.\nThe Fisher effect helps to understand interest, and not to forecast it for next month.' },
    ],
    guide: [
      ...four.flatMap((s, i) => [step(0.5, `(${LETTER.charAt(i)}) ${s.rule} named`), step(1, `(${LETTER.charAt(i)}) ${s.fits ? 'Fits' : 'Does not fit'}: ${s.look}`)]),
      step(1, 'Advice: interest rate parity for three months, relative purchasing power parity for ten years, no open loan because of low interest'),
    ],
    watch: [
      'Name the rule before you judge the observation.',
      'A case that does not fit does not kill a rule. Ask what the rule assumes, and for which time it is meant.',
      'Keep interest rate parity and the international Fisher effect apart: a dealt rate and an expected rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = SEEN.filter((x) => s.prompt.text.includes(x.seen));
  return used.length === 4 && new Set(used.map((x) => x.rule)).size === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => {
      const letter = (s.prompt.text.split('\n').find((l) => l.includes(x.seen)) ?? '').slice(0, 3);
      return s.answer.some((a) => a.text.startsWith(`**${letter} ${x.rule}: ${x.fits ? 'it fits' : 'it does not fit'}.**`) && a.text.includes(x.reason)) && s.guide.some((g) => g.text.startsWith(letter) && g.text.endsWith(x.look));
    });
}

export const theoryUnit = unitsFor('R16')(4, 'Four observations and four rules', 'Which parity or effect an observation touches, whether it fits, and why; and which rule serves a short payment, a long plan and an open loan', { build, verify });
