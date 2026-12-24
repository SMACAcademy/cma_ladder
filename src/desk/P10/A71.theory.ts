/** A71.d5: theory. Reserve and deposit under the Rules, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickCompany } from './company.kit';
import { step, unitsFor } from './kit';

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const WORK = ['makes farm tools', 'runs a chain of clinics', 'makes paper bags', 'transports goods', 'makes stainless steel kitchens'] as const;

const RULE: Part = {
  ask: '(a) Explain Debenture Redemption Reserve and the deposit or investment that the Rules ask for: what each is, how much is needed, and by when the deposit is made. How does the answer change if the company is listed? (4 marks)',
  title: '(a) Reserve and deposit',
  points: [
    '**Reserve.** An unlisted company outside banking and finance keeps back 10% of the value of its outstanding debentures. It is taken out of profits available for dividend, and serves only for the redemption.',
    '**Deposit or investment.** At least 15% of the debentures that mature in the year to the next 31 March is kept in bank deposits or named safe securities, free of any charge.',
    '**Time.** The deposit or investment is made on or before 30 April of each year in which debentures will mature. It may be used only to redeem them, and may not fall below 15% of those that mature by 31 March.',
    '**Listed companies.** They need no reserve. For debentures offered to the public they still make the deposit or investment. For debentures placed privately they need neither.',
  ],
  guide: ['Reserve of 10% of outstanding debentures, out of profits', 'Deposit or investment of at least 15% of those that mature', 'By 30 April, and only for the redemption', 'Listed: no reserve, and a deposit only for public issues'],
};

const SECOND: Record<'prices' | 'ways' | 'own', Part> = {
  prices: {
    ask: '(b) A company buys its own debentures in the market. Explain cum-interest and ex-interest prices, and what happens to a profit on cancellation. (3 marks)',
    title: '(b) Prices and profit',
    points: [
      '**Cum-interest.** The price contains the interest earned since the last interest date. This part is debited to Debenture Interest, and the rest is the cost of the debentures.',
      '**Ex-interest.** The price is the cost of the debentures alone. The interest since the last interest date is paid on top of it.',
      '**Profit on cancellation.** It is the face value less the cost without interest. It does not come from trading, and is taken to Capital Reserve.',
    ],
    guide: ['Cum-interest: interest is taken out of the price', 'Ex-interest: interest is paid on top', 'Profit is face value less cost, and goes to Capital Reserve'],
  },
  ways: {
    ask: '(b) Describe redemption by drawings, by conversion, and with the help of a sinking fund. (3 marks)',
    title: '(b) Three ways of redemption',
    points: [
      '**Drawings.** A part of the debentures is chosen by lot each year and repaid. The burden is spread over several years.',
      '**Conversion.** Holders accept shares or new debentures for the sum due. The number depends on the issue price of the new paper, and no money is needed.',
      '**Sinking fund.** A yearly sum out of profits is invested with its interest. On the day of redemption the investments are sold to raise money, and the fund goes to General Reserve.',
    ],
    guide: ['Drawings: a part chosen by lot each year', 'Conversion: new paper in place of money', 'Sinking fund: yearly sums invested and sold at the end'],
  },
  own: {
    ask: '(b) A company may cancel its own debentures at once or keep them as an investment. Explain the entry in each case, and the treatment of interest while they are kept. (3 marks)',
    title: '(b) Own debentures',
    points: [
      '**Cancelled at once.** Debentures is debited with the face value and Bank is credited with the cost. The difference is a profit or loss on cancellation.',
      '**Kept as an investment.** Own Debentures is debited with the cost, without interest. The Debentures Account does not change, and the papers can be sold again.',
      '**Interest while they are kept.** Interest is charged on the whole issue. The part on own debentures is credited to Interest on Own Debentures, and no money is paid for it.',
    ],
    guide: ['Cancellation closes that part of the debt', 'Investment recorded at cost, with the debt unchanged', 'Interest on own debentures is an entry without payment'],
  },
};

function build(rng: Rng): DeskSheet {
  const b = SECOND[rng.pick(['prices', 'ways', 'own'] as const)];
  const list = (p: Part) => [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n');
  return {
    prompt: { text: `${pickCompany(rng)} is an unlisted company that ${rng.pick(WORK)}. Some of its debentures mature on 31 December 2026. Its new finance manager asks you for a note.\n\n${RULE.ask}\n${b.ask}` },
    conventions: ['Take the Companies (Share Capital and Debentures) Rules, 2014, as in force in December 2026.', 'Give each point one to three sentences.'],
    checkpoints: [],
    answer: [{ text: list(RULE) }, { text: list(b) }],
    guide: [...RULE.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Name the base with each percentage: outstanding debentures for the reserve, maturing ones for the deposit.',
      'A reserve is not money. Say this in a few words.',
      'Older books give 25% for the reserve. The Rules changed in August 2019.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return s.prompt.text.includes(RULE.ask) && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('A71')(5, 'Theory: reserve and deposit, and one more topic', 'Four points on the Rules, then three on a second question', { build, verify });
