/** A72.d4: theory. The conditions of underwriting commission, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const OFFERS = [
  { who: 'Saveri Ltd', what: 'its first offer of equity shares to the public', fear: 'a poor response in a weak market' },
  { who: 'Kedara Ltd', what: 'an offer of debentures to the public', fear: 'that investors will prefer bank deposits' },
  { who: 'Hindola Ltd', what: 'an offer of preference shares to the public', fear: 'that few investors know this kind of share' },
  { who: 'Lalita Ltd', what: 'an offer of equity shares to pay for a second factory', fear: 'that half of the shares may stay unsold' },
  { who: 'Mohana Ltd', what: 'a large offer of equity shares at a premium', fear: 'that the premium may keep small investors away' },
  { who: 'Devagiri Ltd', what: 'an offer of debentures to repay older loans', fear: 'that the loans fall due before the money has come in' },
] as const;

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const LAW: Part = {
  ask: '(a) State four conditions on which the Companies Act, 2013 and its Rules allow a company to pay underwriting commission. (4 marks)',
  title: '(a) Conditions for paying commission',
  points: [
    '**Articles.** The payment must be authorised by the articles of association.',
    '**Rate.** On shares the commission may not go above 5% of the price of issue, and on debentures 2.5%. If the articles name a lower rate, that rate is the limit.',
    '**Offer to the public.** An underwriter can be paid only on securities that are offered to the public. A placement with chosen investors does not qualify.',
    '**Disclosure.** The prospectus names the underwriters and gives the rate and amount of their commission and the number of securities they underwrite. A copy of the contract goes to the Registrar with it.',
  ],
  guide: ['Authority in the articles', 'Limits of 5% and 2.5% of the issue price, or the lower rate in the articles', 'Securities offered to the public', 'Disclosure in the prospectus, and the contract sent to the Registrar'],
};
const MORE = 'Also accepted for one mark: the commission may come out of the proceeds of the issue, out of profits, or out of both.';

const SECOND: Record<'kinds' | 'stamps' | 'firm', Part> = {
  kinds: {
    ask: '(b) Distinguish full from partial underwriting, sole from joint underwriting, and ordinary from firm underwriting. (3 marks)',
    title: '(b) Three distinctions',
    points: [
      '**Full and partial.** In full underwriting every security offered is covered by a promise. In partial underwriting only a stated part is covered, and the company bears the risk on the rest.',
      '**Sole and joint.** A sole underwriter carries the whole promise. Joint underwriters divide it, each for its own number, and share the credit for unmarked applications.',
      '**Ordinary and firm.** An ordinary underwriter takes only what is left by the public. One who underwrites firm takes a fixed number in any case, even if the issue is over-subscribed.',
    ],
    guide: ['Full or partial: how much of the issue is covered', 'Sole or joint: how many firms carry the promise', 'Ordinary or firm: only what is left, or a fixed number in any case'],
  },
  stamps: {
    ask: '(b) What are marked and unmarked applications, and when does the difference between them matter? (3 marks)',
    title: '(b) Marked and unmarked applications',
    points: [
      '**Marked.** The form bears the stamp of the underwriter who brought in the applicant. Its number is credited to that underwriter alone.',
      '**Unmarked.** The form has no stamp. Joint underwriters of a whole issue share the credit, mostly in the ratio of the shares underwritten. If a part is not underwritten, the credit goes to that part first.',
      '**When it matters.** It matters when several firms underwrite, or when a part is not covered, and the issue is not fully subscribed. A sole underwriter of a whole issue has credit for every application.',
    ],
    guide: ['Marked: stamp of an underwriter, credit to that one', 'Unmarked: no stamp, with the way in which the credit is given', 'No difference for a sole underwriter of the whole issue, or for a fully subscribed one'],
  },
  firm: {
    ask: '(b) An underwriter takes some shares firm. Explain what this means, in which two ways the credit for these shares may be given, and what is added at the end. (3 marks)',
    title: '(b) Shares taken firm',
    points: [
      '**Meaning.** The underwriter promises to take a fixed number of shares whatever the public does. They are allotted to it even if the issue is over-subscribed.',
      '**Credit.** The number may be credited to the taker alone, like marked applications, or to all underwriters in the agreed ratio, like unmarked ones. If the agreement is silent, the way chosen should be stated.',
      '**At the end.** The firm shares are added to the liability under the contract, because the taker must pay for both. The total for all underwriters is the same in either way.',
    ],
    guide: ['A fixed number taken in any case', 'Credit to the taker alone or to all underwriters', 'Firm shares added to the liability under the contract'],
  },
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(OFFERS);
  const b = SECOND[rng.pick(['kinds', 'stamps', 'firm'] as const)];
  const list = (p: Part) => [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n');
  return {
    prompt: { text: `${x.who} plans ${x.what}. The directors fear ${x.fear}, and wish to have the issue underwritten. They ask you for a note.\n\n${LAW.ask}\n${b.ask}` },
    conventions: ['Give each point one to three sentences. No figures of the issue are needed.'],
    checkpoints: [],
    answer: [{ text: `${list(LAW)}\n${MORE}` }, { text: list(b) }],
    guide: [...LAW.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'The limits are a percentage of the issue price, with any premium, and not of the face value.',
      'The articles can lower the limit of the Rules, but cannot raise it.',
      'Keep each point apart, with a short heading. A marker looks for separate points.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return OFFERS.some((x) => s.prompt.text.startsWith(x.who)) && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('A72')(4, 'Theory: commission, and kinds of underwriting', 'Four conditions of the law, then three points on a second question', { build, verify });
