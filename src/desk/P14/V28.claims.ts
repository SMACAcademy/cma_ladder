/** V28.d4: a case of words. Four sentences from a report on risk; for each what is right in it, what is wrong, and what to look at instead. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickTrust, step, unitsFor } from './V28.kit';

interface Claim {
  tell: string;
  wrong: string;
  right: string;
  look: string;
  /** For the guide. */
  point: string;
}
const CLAIMS: Claim[] = [
  { tell: '“Our forty shares are all from banks and finance firms. With so many holdings, own risk is gone.”', wrong: 'The number of holdings is not enough. Firms of one trade are hit by the same events, so much of their risk moves together and cannot be spread away inside the group.', right: 'With forty holdings from many trades, most of the own risk would indeed be gone.', look: 'The part of the variance that the market does not explain, and the correlations inside the group.', point: 'risks of one trade go together, so many holdings do not remove them' },
  { tell: '“The gold fund swings more than our portfolio. So adding a little of it must make us riskier.”', wrong: 'The risk of a new holding by itself does not decide. What counts is its covariance with what is already held.', right: 'A large holding of gold would bring its own swings with it.', look: 'Correlation with the portfolio × risk of gold, compared with the risk of the portfolio.', point: 'covariance with the portfolio decides, not the risk of gold alone' },
  { tell: '“Our beta is 0.7, so we carry only 70% of the risk of the market.”', wrong: 'Beta measures market risk alone. The own risk that has not been spread away comes on top, and total risk can even be above that of the market.', right: 'The market part of the standard deviation is 70% of the risk of the market.', look: 'The standard deviation of the portfolio, and its two parts as variances.', point: 'own risk comes on top of the market part' },
  { tell: '“Total risk is 20% and market risk 16%. That leaves 4% for own risk, which we may ignore.”', wrong: 'The two parts add up as variances: 400 − 256 = 144. The own risk is 12%, and that is no small figure.', right: 'It is right to split total risk into these two parts.', look: 'Variances first, and the root at the end.', point: 'subtract variances: own risk is 12% and not 4%' },
  { tell: '“Over two years we gained 40% and then lost 30%. On average that is a gain of 5% a year.”', wrong: 'The money has shrunk: 1.40 × 0.70 = 0.98. The owner has lost 2% in all, or about 1% a year.', right: 'The arithmetic mean is 5%. It is of use as an estimate for one single year.', look: 'The geometric mean, whenever growth over several years is reported.', point: 'growth factors are multiplied, and the owner has lost 2%' },
  { tell: '“One fifth of our money is in shares of small firms. So they bring one fifth of our risk.”', wrong: 'Parts of the money and parts of the risk are different things. Shares with wide swings and close ties to the rest bring more risk than money.', right: 'For the expected return, each holding does count with its part of the money.', look: 'Weight × covariance with the portfolio, as a part of the variance.', point: 'part of the risk is weight × covariance with the portfolio' },
  { tell: '“Our bonds are from the government. They are free of risk, so we have put the money for next year’s building into bonds of fifteen years.”', wrong: 'Default is not the only risk. If rates rise, the price of long bonds falls, and the trust has to sell next year.', right: 'A default of the government in rupees is hardly to be feared.', look: 'The day on which the money is needed. A bond that ends on this day has no such price risk.', point: 'interest rate risk hits a holder who has to sell early' },
  { tell: '“Correlations between our shares were low in the last five quiet years. We can rely on this in the next crisis.”', wrong: 'In a crisis most shares fall together, so correlations rise just when low ones are needed. Five quiet years say little about bad ones.', right: 'Low correlations are what makes spreading work, and past figures are a place to start.', look: 'Correlations in earlier bad years, and what the portfolio would lose if they rose.', point: 'correlations tend to rise in a crisis' },
];

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(CLAIMS).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The board of the ${pickTrust(rng)} has received a report on the risk of its investments. Four sentences of it read:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each sentence, explain what is wrong, say what is nevertheless right in it, and name what the board should look at instead.\n\nThen explain in two or three sentences why the risk of a portfolio is not the average of the risks of its parts.`,
    },
    conventions: ['Figures are needed only where a sentence contains some.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Wrong:** ${x.wrong}\n- **Right:** ${x.right}\n- **To look at:** ${x.look}` })),
      { text: '**Why no average?**\nHoldings do not have their bad years at the same time. When one falls, another may stand still or rise, and the swings offset each other in part. The average of the risks would be reached only if every pair moved in perfect step, with a correlation of +1.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(1, `Sentence (${letter(i)}): ${x.point}`), step(0.5, `Sentence (${letter(i)}): what is right in it, and a fitting measure or question`)]),
      step(1, 'Bad years do not come together, and only a correlation of +1 would give the average'),
    ],
    watch: [
      'Say what is wrong before you say what is better.',
      'A sentence can hold a true part. Name it, and the answer gains weight.',
      'Where figures are given, use them. One line of working proves the point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CLAIMS.filter((c) => s.prompt.text.includes(c.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((c) => s.answer.some((a) => a.text.includes(c.wrong) && a.text.includes(c.right) && a.text.includes(c.look)) && s.guide.some((x) => x.text.endsWith(c.point)));
}

export const claimsUnit = unitsFor('V28')(4, 'Four sentences from a report on risk', 'What is wrong, what is right and what to look at in four claims, and why risks are not averaged', { build, verify });
