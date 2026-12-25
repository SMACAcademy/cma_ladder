/** F15.d1: theory. The next source of money for a start-up at its stage, and the kinds of crowdfunding open to it in India. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('F15');

interface Firm {
  name: string;
  what: string;
  /** What early backers could get as a reward. */
  reward: string;
}
const FIRMS: Firm[] = [
  { name: 'Neem Leaf Labs', what: 'a low-cost water tester for villages', reward: 'one of the first testers' },
  { name: 'Mridang Audio', what: 'headphones for people who are hard of hearing', reward: 'a pair of the first headphones' },
  { name: 'Pagdandi Cycles', what: 'a folding cycle for short trips', reward: 'one of the first cycles' },
  { name: 'Kulhad Works', what: 'cups made of rice husk', reward: 'a set of the first cups' },
  { name: 'Lok Lamp', what: 'a solar lamp for street sellers', reward: 'one of the first lamps' },
  { name: 'Chakki Robotics', what: 'a small, silent flour mill for homes', reward: 'one of the first mills' },
  { name: 'Beej Box', what: 'a sensor that tells farmers when to water', reward: 'one of the first sensors' },
  { name: 'Tana Bana Prints', what: 'a machine that prints on hand-woven cloth', reward: 'a scarf from the first run' },
];

const early = (f: Firm) => ({
  state: 'It has a working model and forty test users, but hardly any sales. The founders have used up their savings.',
  points: [
    `**Incubator.** It offers ${f.name} space, a laboratory and advice, and at times a small grant. It costs little or no stake, but the sum is small.`,
    '**Angel investor.** A wealthy person puts in private money for shares, at a stage when funds and banks still say no, and brings advice and contacts. The founders give up a part of the firm.',
    '**Venture capital fund: too early.** It wants proof of fast growth and invests larger sums than the firm can use now. It may come in at the next stage.',
    '**Bank loan: not suitable yet.** There are no steady sales to pay interest from, and little to offer as security.',
  ],
  guide: [
    'Incubator: space, advice and a small grant fit a firm with a first model',
    'Angel investor: private money and advice for shares, before funds and banks step in',
    'Venture capital: comes later, once growth is proved, and in larger sums',
    'Bank loan: no steady income yet to pay interest from',
  ],
});

const later = (f: Firm) => ({
  state: 'Its sales have doubled in each of the last two years, and it wants to sell in ten more states. An angel investor holds 15% of the shares.',
  points: [
    `**Venture capital fund.** Fast-growing sales are what it looks for. It can pay for the push of ${f.name} into new states, and brings skill in building a large firm.`,
    '**The price of such money.** The fund wants shares, a seat on the board and an exit after some years. The founders and the angel investor all hold a smaller part afterwards.',
    '**Venture debt or a bank loan.** With steady sales the firm can now pay interest. Debt does not dilute anybody, and suits stock and equipment. But it must be repaid even if the plan fails.',
    '**Own profits only: too slow.** Growth out of its own sales keeps control in full, but rivals may take the new states first.',
  ],
  guide: [
    'Venture capital fund: large sums and skill for a firm with proved, fast growth',
    'Its price: shares, a say on the board, a planned exit and dilution',
    'Debt: possible now that sales are steady, without dilution, but it must be repaid',
    'Own profits: full control but slow growth',
  ],
});

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const a = rng.pick([early, later])(f);
  return {
    prompt: {
      text: `${f.name}, a private company, makes ${f.what}. ${a.state} One of the founders has a further idea: “Let us put up a website and sell our shares to ten thousand small savers.”\n\n(a) Judge four possible sources of money for ${f.name} at its present stage. (4 marks)\n(b) Explain the kinds of crowdfunding, and advise on the founder’s idea. (3 marks)`,
    },
    conventions: ['Go by the position in India in December 2026.', 'Give each point one or two sentences. Another sound point, with its reason, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Sources at this stage**', ...a.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      {
        text: [
          '**(b) Crowdfunding**',
          'Crowdfunding means raising small sums from many people, mostly through a website. There are four kinds.',
          '- **Donation**: people give and expect nothing back.',
          `- **Reward**: people pay in advance and get a product, for example ${f.reward}.`,
          '- **Peer-to-peer lending**: people lend small sums at interest. In India the platform must be registered with the Reserve Bank.',
          '- **Equity**: people get shares.',
          '',
          `**The founder’s idea is of the last kind, and it is not allowed in India.** ${f.name} is a private company, and a private company may not invite the public to buy its shares. SEBI has also warned against platforms that it has not recognised. The firm may offer shares only privately, to a limited number of chosen persons.`,
          '',
          `**Better: a reward campaign.** ${f.name} could ask for payment in advance and promise ${f.reward}. This brings in money without giving up shares, tests the market and wins early customers. But the firm must then deliver on time and at the price named, and rivals will see the idea.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g}`)),
      step(1, 'Part (b): the four kinds of crowdfunding, told apart by what people get'),
      step(1, 'Part (b): shares may not be offered to the public by a private company through a website'),
      step(1, 'Part (b): a lawful way named, such as a reward campaign, with one gain and one burden'),
    ],
    watch: [
      'Name the stage of the firm first. The same source can be right at one stage and wrong at another.',
      'Do not write that all crowdfunding is unlawful. The bar is on **shares** offered to the public.',
      'Tie each source to this firm. A bare list earns little.',
    ],
  };
}

const verify = (s: DeskSheet): boolean =>
  s.guide.reduce((sum, g) => sum + g.marks, 0) === 7 && s.checkpoints.length === 0 && FIRMS.some((f) => s.prompt.text.startsWith(f.name) && s.answer[1]?.text.includes(f.reward) === true);

export const startupUnit = unitOf(1, 'Money for a start-up, and shares by website', 'Theory: sources that fit the stage of a young firm, the kinds of crowdfunding, and what India allows', { build, verify });
