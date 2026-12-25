/** R11.d3: a case without sums. An issuer weighs three bonds abroad by currency, market and papers; then the names of bonds, or the loan of a syndicate beside a bond. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Issuer { firm: string; does: string; earns: 'rupees' | 'dollars' | 'yen'; from: string; plan: string }
const ISSUERS: Issuer[] = [
  { firm: 'Malwa Expressways', does: 'collects tolls on three roads in India', earns: 'rupees', from: 'tolls', plan: 'a fourth road' },
  { firm: 'Konkan Water', does: 'supplies towns on the west coast of India with water', earns: 'rupees', from: 'water bills', plan: 'a treatment plant' },
  { firm: 'Vindhya Metro', does: 'runs an underground railway in an Indian city', earns: 'rupees', from: 'fares', plan: 'a new line' },
  { firm: 'Saraswati Software', does: 'writes programs for customers in the United States', earns: 'dollars', from: 'customers in the United States', plan: 'the purchase of a rival' },
  { firm: 'Cauvery Pharma', does: 'sells medicines to chains of chemists in the United States', earns: 'dollars', from: 'exports to the United States', plan: 'a larger works' },
  { firm: 'Gomti Castings', does: 'supplies parts to makers of machines in Japan', earns: 'yen', from: 'its buyers in Japan', plan: 'a new foundry' },
];
const FIT: Record<Issuer['earns'], { best: string; why: (x: Issuer) => string }> = {
  rupees: { best: 'the masala bond', why: (x) => `${x.firm} earns rupees from ${x.from}. Only a debt in rupees stays the same when the rupee falls. The higher interest is the price for passing the exchange risk to the investors` },
  dollars: { best: 'a bond in dollars, and first the Eurobond, unless the company wants American investors for the long run', why: (x) => `${x.firm} earns dollars from ${x.from}, which serve the debt without any exchange. The Eurobond is quicker and needs fewer papers` },
  yen: { best: 'a Samurai bond or another debt in yen, which is missing from the list', why: (x) => `${x.firm} earns yen from ${x.from}. Of the three on the list, the masala bond is the safest for the debt itself, but it leaves the income in yen open. A debt in yen would cover it` },
};
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) Explain a Samurai, a Shibosai and a Shogun bond so that the board can tell them apart. (3 marks)',
    title: '(b) Three bonds sold in Japan',
    points: ['**Samurai bond.** A foreign issuer sells bonds in yen to the public in Japan. It needs a good rating and full papers, and it reaches many savers.', '**Shibosai bond.** It is in yen too, but placed privately with a few large investors. It is quicker, with fewer papers and fewer buyers.', '**Shogun bond.** A foreign issuer sells it in Japan in another currency, such as dollars. The issuer has no debt in yen.'],
    guide: ['Samurai: yen, public', 'Shibosai: yen, placed privately', 'Shogun: sold in Japan in another currency'],
  },
  {
    ask: '(b) A group of banks offers a syndicated loan in place of a bond. Compare the two in three points. (3 marks)',
    title: '(b) Syndicated loan or bond',
    points: ['**Drawing and repaying.** A loan can be drawn in parts and mostly be repaid early. A bond brings the whole sum on one day and binds until it falls due, unless a call was agreed.', '**Interest.** The loan carries a reference rate and a margin, so its cost moves. Most bonds have a fixed rate, which makes planning easy.', '**Partners and conditions.** Banks watch the borrower and set conditions, but one can talk to them in trouble. Holders of a bond are many and unknown, and changes are hard to agree.'],
    guide: ['Drawing in parts and early repayment against one sum and a fixed term', 'Floating against mostly fixed interest', 'Few partners with conditions against many unknown holders'],
  },
  {
    ask: '(b) What makes a Eurobond different from a Yankee bond, although both may be in dollars? Give three points. (3 marks)',
    title: '(b) Eurobond and Yankee bond',
    points: ['**Place of sale.** The Yankee bond is sold in the United States, the Eurobond outside, for example in London and Singapore.', '**Rules.** The Yankee bond has to follow the American rules on registration and reports, unless it is placed privately with large investors. The Eurobond needs fewer papers and is ready sooner.', '**Buyers.** The Yankee bond reaches the large American insurers and pension funds, which like long terms. The Eurobond is spread over investors of many countries by a group of banks.'],
    guide: ['Sold in the United States against sold outside', 'American registration against fewer papers', 'American investors against buyers of many countries'],
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(ISSUERS);
  const fit = FIT[x.earns];
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `${x.firm} ${x.does}. For ${x.plan} it wants to raise long-term money abroad. The bank has put three ways on the list: a Yankee bond, a Eurobond in US dollars, and a masala bond. The rates asked are lowest for the first, a little higher for the second and clearly higher for the third.\n\n(a) Explain the three bonds in a sentence or two each, and say who bears the exchange risk. Which way do you recommend, and why? (4 marks)\n${second.ask}` },
    conventions: [`Nearly all income of ${x.firm} is in ${x.earns}. It does not hedge.`],
    checkpoints: [],
    answer: [
      { text: [
        '**(a) Three ways and a recommendation**',
        `1. **Yankee bond.** ${x.firm}, a foreign issuer there, sells bonds in US dollars in the United States, by American rules. It owes dollars, so it bears the exchange risk${x.earns === 'dollars' ? ', which its income in dollars covers' : ''}.`,
        `2. **Eurobond in US dollars.** It is sold outside the United States. The debt is in dollars too, so the exchange risk is the same as with the Yankee bond${x.earns === 'dollars' ? ' and is covered in the same way' : ''}. Papers and time are less.`,
        '3. **Masala bond.** It is written in rupees and sold outside India. The issuer owes a fixed number of rupees. The investors bear a fall of the rupee and ask for a higher rate in return.',
        `4. **Recommendation: ${fit.best}.** ${fit.why(x)}. The lowest rate on the list says little as long as the currency is left out.`,
      ].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): Yankee bond, sold in the United States, exchange risk with the issuer'),
      step(1, 'Part (a): Eurobond, sold outside the country of the currency, same exchange risk'),
      step(1, 'Part (a): masala bond, exchange risk with the investors'),
      step(1, `Part (a): recommendation drawn from the income in ${x.earns}`),
      ...second.guide.map((g) => step(1, `Part (b): ${g}`)),
    ],
    watch: [
      'Rates in different currencies cannot be compared without the exchange rate.',
      'The currency of the income decides which debt is safe. No currency is safe for everyone.',
      'The word Eurobond says nothing about the euro.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = ISSUERS.find((i) => s.prompt.text.startsWith(`${i.firm} ${i.does}`));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && points.length === 7 && (points[3] ?? '').includes(FIT[x.earns].best) && (s.conventions[0] ?? '').includes(x.earns) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const bondsUnit = unitsFor('R11')(3, 'Case: three bonds abroad', 'Yankee bond, Eurobond and masala bond explained and weighed by the currency of the income, then bonds in Japan, a syndicated loan, or two bonds in dollars', { build, verify });
