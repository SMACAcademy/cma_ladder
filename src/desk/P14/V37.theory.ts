/** V37.d3: a case without figures. Remarks at a meeting are judged in the light of the three forms; then what the board should do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Remark { who: string; say: string; reply: string; guide: string }
const REMARKS: Remark[] = [
  { who: 'The treasurer', say: 'Our share has fallen for four months. It must turn soon, so let us put off the share issue', reply: 'The treasurer reads the future from past prices. Even the weak form rules this out: the price has no memory, and a rise is no more likely after a fall. If the firm needs the money and no news is being held back, today’s price is as good a base as any.', guide: 'past prices do not foretell a turn (weak form), so they are no reason to wait' },
  { who: 'The chief accountant', say: 'If we spread the cost of our plant over more years in the published accounts, profit goes up, and so will the share price', reply: 'The change brings no cash, and the notes show it. In the semi-strong form, readers of the accounts see through it at once. The price should not rise. If investors suspect that weak results are being hidden, it may even fall.', guide: 'a change in the books without a change in cash is seen through (semi-strong form)' },
  { who: 'A director', say: 'We know of the new contract and the public does not. The market has surely priced it in, so we may buy shares for ourselves', reply: 'Only the strong form says that secret facts are in the price, and findings on insiders speak against it. The directors would gain at the cost of the sellers. Whatever one thinks of the theory, trading on unpublished price sensitive information is against the law.', guide: 'secret facts are in the price only in the strong form, and such a purchase is an offence' },
  { who: 'The head of planning', say: 'The rival’s share is below its price of last year. It is a bargain, so a premium of 40% for a takeover is no problem', reply: 'The lower price holds what has become known since last year. In the semi-strong form it is a fair price and not a bargain. The premium of 40% is a loss to our holders, unless savings or better management bring back more than it costs.', guide: 'a price below last year’s is no bargain, so the premium must be earned by real savings' },
  { who: 'The secretary', say: 'When the good results came out on Monday, the price jumped by 9% in ten minutes. That shows how unreasonable the market is', reply: 'It shows the opposite. A quick and full answer to surprising public news is what the semi-strong form expects. A slow climb over weeks would be the fault, as anyone could then buy after the news and gain.', guide: 'a quick jump on surprising news is a sign of efficiency, a slow drift would speak against it' },
  { who: 'The fund adviser', say: 'My method beat the index in three of the last four years. This proves that the market is not efficient', reply: 'Four years prove little, as half of all guesses beat the index in any year. The adviser must also show the costs, the risk that was taken, and results on fresh years. And if the method carries more market risk, a higher return is only the pay for it.', guide: 'a short record may be luck, and costs and risk have to be allowed for' },
  { who: 'The sales manager', say: 'If the market is efficient, nobody needs to explain our plans to investors, as the price knows everything', reply: 'The price can hold only what somebody has made known. In the semi-strong form, plans that stay inside the firm are not in the price. Clear and early news helps the price to be fair. It has to go to all investors at the same time.', guide: 'the price holds only what is public, so open and equal news matters' },
  { who: 'The pension trustee', say: 'If prices are fair, it does not matter which shares we hold. Let us put all the money into one', reply: 'A fair price does not remove risk. A single share carries its own risk, for which the market pays nothing. In an efficient market, spreading, the choice of the level of risk and low costs are just what is left for a trustee to do.', guide: 'fair prices do not remove own risk, so spreading still matters' },
];
const FIRMS = [
  { firm: 'Uttarayan Hotels', plan: 'raise ₹ 200 crore for six new hotels' }, { firm: 'Dakshin Dairy', plan: 'raise ₹ 80 crore for a cheese plant' }, { firm: 'Brahmi Paints', plan: 'raise ₹ 150 crore for a second factory' },
  { firm: 'Vasudha Seeds', plan: 'raise ₹ 60 crore for a cold store' }, { firm: 'Garuda Buses', plan: 'raise ₹ 120 crore for electric buses' }, { firm: 'Tarang Radios', plan: 'raise ₹ 90 crore for a new product line' },
] as const;
const CLOSE = [
  '**Issue when the project needs the money.** At a fair price, new shares take nothing from the old holders. The worth of the plan decides, not the last move of the price.',
  '**Tell the market what the money is for.** Give the expected cash flows and risks to all investors at the same time. News that stays inside cannot help the price.',
] as const;

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const used = rng.shuffle(REMARKS).slice(0, 4);
  return {
    prompt: {
      text: `The board of ${f.firm}, a listed company, meets to ${f.plan}. Four remarks are made:\n\n${used.map((r, i) => `${i + 1}. ${r.who}: “${r.say}.”`).join('\n')}\n\nStudies of the exchange on which the share is listed suggest that it comes close to the semi-strong form of efficiency.\n\n(a) Explain the three forms of market efficiency in one sentence each. (1 mark)\n(b) Judge each remark in the light of these forms. (4 marks)\n(c) Give the board two pieces of advice on the issue that follow from the semi-strong form. (2 marks)`,
    },
    conventions: ['For each remark, name the information it relies on and say whether the price holds it already. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Three forms**\n- **Weak:** prices hold all information from past prices and volumes.\n- **Semi-strong:** prices hold all public information, past prices included.\n- **Strong:** prices hold all information, whether it is public or not.' },
      { text: ['**(b) The remarks**', ...used.map((r, i) => `${i + 1}. **${r.who}.** ${r.reply}`)].join('\n') },
      { text: `**(c) Advice**\n${CLOSE.map((c) => `- ${c}`).join('\n')}` },
    ],
    guide: [
      step(1, 'Three forms, each with its own set of information'),
      ...used.map((r, i) => step(1, `Remark ${i + 1}: ${r.guide}`)),
      step(1, 'Advice: time the issue by the project and not by the last move of the price'),
      step(1, 'Advice: give open news to all investors at the same time'),
    ],
    watch: [
      'Name the form that a remark touches. “The market is efficient” alone earns little.',
      'Efficient does not mean that prices are always right, or that they stand still.',
      'Keep apart what the theory says and what the law allows.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((r) => s.prompt.text.includes(r.say));
  const text = s.answer.map((p) => p.text).join('\n');
  return used.length === 4 && used.every((r) => text.includes(r.reply) && s.guide.some((g) => g.text.endsWith(r.guide))) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('V37')(3, 'Case: four remarks before a share issue', 'The three forms, four remarks judged by the information they rely on, and advice to the board', { build, verify });
