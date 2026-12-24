/** A69.d4: theory. The conditions of section 55, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickCompany } from './company.kit';
import { step, unitsFor } from './kit';

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const WORK = ['makes school bags', 'runs tea gardens', 'makes water pumps', 'builds small houses', 'makes glass bottles'] as const;

const RULE: Part = {
  ask: '(a) Explain the conditions that section 55 of the Companies Act, 2013 sets for the redemption of preference shares. (4 marks)',
  title: '(a) Conditions of section 55',
  points: [
    '**Permission and time.** The articles authorise the issue of redeemable preference shares. They are redeemed within 20 years of issue, or within 30 years for infrastructure projects on the terms of the Rules.',
    '**Fully paid.** Only fully paid shares may be redeemed. Any unpaid part is called and received first.',
    '**Source of the face value.** It comes out of profits available for dividend, or out of new shares issued for the redemption. For the part out of profits, an equal sum is transferred to Capital Redemption Reserve.',
    '**Source of the premium.** It is provided for before the redemption. Companies of the prescribed class use profits only, for shares issued after 1 April 2014. Others may use profits or Securities Premium.',
  ],
  guide: ['Articles, and the limit of 20 years', 'Only fully paid shares', 'Profits or a fresh issue, with Capital Redemption Reserve', 'Premium out of profits, or Securities Premium where allowed'],
};

const SECOND: Record<'reserve' | 'late' | 'cases', Part> = {
  reserve: {
    ask: '(b) What is Capital Redemption Reserve for? State how its amount is found and how it may be used. (3 marks)',
    title: '(b) Capital Redemption Reserve',
    points: [
      '**Purpose.** It takes the place of the share capital that was repaid, so that the protection of creditors does not shrink. It cannot be paid out as dividend.',
      '**Amount.** It is the face value redeemed less the face value of the new shares issued for the redemption. Premiums on either side are left out.',
      '**Use.** It may be used to issue fully paid bonus shares to members. For a reduction of capital it is treated like paid-up share capital.',
    ],
    guide: ['Keeps the capital base for the creditors', 'Face value redeemed less face value of new shares', 'Fully paid bonus shares'],
  },
  late: {
    ask: '(b) The company finds that it cannot redeem its preference shares on time and has not paid dividends on them. What does section 55(3) allow it to do? (3 marks)',
    title: '(b) No money on the day of redemption',
    points: [
      '**The way out.** The company may issue further redeemable preference shares for the sum it owes, with the unpaid dividends.',
      '**Two approvals.** Holders of three-fourths in value of these preference shares must consent. The Tribunal must approve the step on a petition by the company.',
      '**Effect.** When the further shares are issued, the old ones count as redeemed. The Tribunal orders at once the redemption of shares of holders who have not consented.',
    ],
    guide: ['Further shares for the sum due and unpaid dividends', 'Consent of three-fourths in value, and the Tribunal', 'Old shares count as redeemed; those who refused are paid'],
  },
  cases: {
    ask: '(b) Explain the treatment of preference shares with an unpaid call, of holders who cannot be found, and of a premium on the new shares. (3 marks)',
    title: '(b) Three special points',
    points: [
      '**Unpaid call.** These shares are not fully paid. They are left out of the redemption, and out of Capital Redemption Reserve, until the call is received.',
      '**Holders not found.** Their shares are redeemed with the others. The sum due stays as a liability, and goes to the Investor Education and Protection Fund if nobody claims it for seven years.',
      '**Premium on the new shares.** It is credited to Securities Premium and does not lower the transfer to Capital Redemption Reserve. Where the law allows it, it may bear the premium on redemption.',
    ],
    guide: ['Shares with an unpaid call wait', 'Shares redeemed, and the sum kept as a liability', 'Premium goes to Securities Premium and does not replace capital'],
  },
};

function build(rng: Rng): DeskSheet {
  const b = SECOND[rng.pick(['reserve', 'late', 'cases'] as const)];
  const list = (p: Part) => [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n');
  return {
    prompt: { text: `${pickCompany(rng)} ${rng.pick(WORK)}. Its preference shares fall due for redemption next year, and the board asks you for a note.\n\n${RULE.ask}\n${b.ask}` },
    conventions: ['Take the law as in force in December 2026.', 'Give each point one to three sentences.'],
    checkpoints: [],
    answer: [{ text: list(RULE) }, { text: list(b) }],
    guide: [...RULE.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Name both sources for the face value. Debentures and loans are not among them.',
      'Treat the face value and the premium apart: they have different sources.',
      'Write the full name, Capital Redemption Reserve. Debentures have a reserve of their own.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return s.prompt.text.includes(RULE.ask) && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('A69')(4, 'Theory: conditions of section 55, and one more topic', 'Four points on the conditions, then three on a second question', { build, verify });
