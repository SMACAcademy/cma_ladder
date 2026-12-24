/** A70.d5: theory. How debentures differ from shares, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickCompany } from './company.kit';
import { step, unitsFor } from './kit';

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const NEEDS = ['a new factory', 'a second warehouse', 'a line of cold stores', 'machines for a night shift', 'the repayment of older loans'] as const;

const FIRST: Part = {
  ask: '(a) State four ways in which debentures differ from equity shares. (4 marks)',
  title: '(a) Debentures and equity shares',
  points: [
    '**Position of the holder.** The holder of a debenture has lent money and is a creditor. A shareholder is a member and owns a part of the company.',
    '**Return.** Debentures earn interest at a fixed rate, which is due even in a year of loss. A dividend depends on profits and on the decision to declare it.',
    '**Control.** Debentures carry no votes: section 71 of the Companies Act, 2013 forbids it. Equity shares carry votes.',
    '**Repayment.** Debentures are repaid on the date in the terms of issue, and before the shareholders in a winding up. Equity capital stays until the end and comes last.',
  ],
  guide: ['Creditor against member', 'Interest as a charge against dividend out of profits', 'No votes against votes', 'Repayment on a date and before shareholders'],
};
const MORE = 'Also accepted for one mark: debentures may be issued at a discount, and shares in general may not. Debentures may carry a charge on assets, and shares cannot.';

const SECOND: Record<'security' | 'law' | 'loss', Part> = {
  security: {
    ask: '(b) A bank asks for debentures as collateral security for a loan. Explain what this means, whether interest is due on them, and how the company may show them. (3 marks)',
    title: '(b) Debentures as collateral security',
    points: [
      '**Meaning.** The debentures are a further cover for the loan. The bank can use the rights under them only if the company defaults, and returns them when the loan is repaid.',
      '**Interest.** None is due on them while the loan is in order, as no money was borrowed on them. Interest is paid on the loan.',
      '**In the books.** The company may make no entry and disclose the security with the loan. Or it debits Debenture Suspense and credits Debentures, and deducts the one from the other in the notes.',
    ],
    guide: ['A further cover, used only on default', 'No interest on them, only on the loan', 'Disclosure only, or an entry through Debenture Suspense'],
  },
  law: {
    ask: '(b) What does the Companies Act, 2013 with its Rules say on convertible debentures, on a debenture trustee, and on the life of secured debentures? (3 marks)',
    title: '(b) Three rules of law',
    points: [
      '**Convertible debentures.** An issue with an option to convert into shares, wholly or partly, needs a special resolution at a general meeting.',
      '**Trustee.** One or more debenture trustees must be appointed before debentures are offered to the public, or to more than 500 members. They protect the holders.',
      '**Life.** Secured debentures must be redeemable within 10 years of issue. Companies that build infrastructure, and some others named in the Rules, may go up to 30 years.',
    ],
    guide: ['Special resolution for convertible debentures', 'Trustee before an offer to the public or to more than 500 members', 'Ten years, or thirty for infrastructure companies and some others'],
  },
  loss: {
    ask: '(b) Debentures are issued at a discount and redeemable at a premium. Explain what the loss on issue contains, how it is spread if all are redeemed together, and how if they are redeemed by yearly drawings. The company follows the Accounting Standards. (3 marks)',
    title: '(b) Loss on issue of debentures',
    points: [
      '**What it contains.** The discount allowed on issue, and the premium that is payable on redemption. Both are known on the day of issue and are recorded then.',
      '**All redeemed together.** The same debt serves every year, so equal amounts are charged over the life of the debentures.',
      '**Redeemed by drawings.** The debt falls from year to year. The loss is charged in the ratio of the debentures outstanding during each year.',
    ],
    guide: ['Discount and premium on redemption together', 'Equal amounts when all are redeemed at the end', 'Ratio of the debentures outstanding for drawings'],
  },
};

function build(rng: Rng): DeskSheet {
  const b = SECOND[rng.pick(['security', 'law', 'loss'] as const)];
  const who = pickCompany(rng);
  const list = (p: Part) => [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n');
  return {
    prompt: { text: `${who} needs long-term money for ${rng.pick(NEEDS)}. Its directors have so far used only equity shares, and now think of debentures. Prepare a short note for them.\n\n${FIRST.ask}\n${b.ask}` },
    conventions: ['Give each point one to three sentences.'],
    checkpoints: [],
    answer: [{ text: `${list(FIRST)}\n${MORE}` }, { text: list(b) }],
    guide: [...FIRST.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'In part (a), say something on both sides in every point.',
      'Give each point a short heading, so that it can be marked by itself.',
      'Do not write that interest depends on profits.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return s.prompt.text.includes(FIRST.ask) && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('A70')(5, 'Theory: debentures and shares, and one more topic', 'Four differences, then three points on a second question', { build, verify });
