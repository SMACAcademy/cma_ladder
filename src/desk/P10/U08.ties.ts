/** U08.d3: four ties between an audit firm and a company in a table: which of them is a bar, and what has to happen before an appointment? */
import type { Rng } from '@/generators/rng';
import { LAKH, LIMITS, rupees } from '@/generators/U/U08.shared';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

interface Tie { who: string; tie: string; amount: number }
const SHARES = 'Holds shares of the company, at face value';
const DEBT = 'Owes money to the company';
const PROMISE = 'Has guaranteed a customer’s debt to the company';

const RELATIVES = ['Sister of partner Asha', 'Mother of partner Asha', 'Son of partner Asha', 'Spouse of partner Asha', 'Daughter’s husband of partner Asha'] as const;
const LOOSE = ['Father-in-law of partner Bimal', 'Uncle of partner Bimal', 'School friend of partner Bimal'] as const;

/** Is this tie a bar for the firm? Read from the words of the row alone, so that the check can use it on the printed table. */
export function barred(r: Tie): boolean {
  if (/^(Father-in-law|Uncle|School friend)/.test(r.who)) return false;
  if (r.tie === SHARES) return /^Partner/.test(r.who) || r.amount > LIMITS.relativeFace;
  return r.amount > (r.tie === DEBT ? LIMITS.debt : LIMITS.guarantee);
}
function because(r: Tie): string {
  if (/^(Father-in-law|Uncle|School friend)/.test(r.who)) return 'This person is not on the Act’s list of relatives';
  if (r.tie === SHARES && /^Partner/.test(r.who)) return 'A partner may hold no share at all';
  const limit = r.tie === SHARES ? `₹ 1 lakh of face value for a relative` : r.tie === DEBT ? '₹ 5 lakh for debts' : '₹ 1 lakh for guarantees';
  return `${barred(r) ? 'Above' : 'Not above'} the limit of ${limit}`;
}

const ONE: readonly Part[] = [
  { ask: 'After the appointment, the brother of a partner inherits shares of the company with a face value of ₹ 1,70,000. How much time do the rules give to put this right?', title: 'Shares acquired later', points: [point('Time', '60 days from the day on which the relative acquired them.', '60 days from the acquisition')] },
  { ask: 'Which two papers does the firm give the company before the appointment?', title: 'Papers', points: [point('Papers', 'its written consent, and a certificate that it meets the conditions of the Act.', 'consent and certificate')] },
  { ask: 'A bar arises after the appointment, and the rules give no extra time for it. What becomes of the office?', title: 'A bar that arises later', points: [point('Office', 'the firm vacates the office, and this counts as a casual vacancy.', 'office vacated, casual vacancy')] },
  { ask: 'Is the market value or the face value of the shares compared with the limit?', title: 'Which value', points: [point('Face value', 'the rules speak of the face value, whatever the price on the market is.', 'face value')] },
];

function build(rng: Rng): DeskSheet {
  const holding: Tie = { who: rng.pick(RELATIVES), tie: SHARES, amount: rng.pick([60, 85, 100, 115, 140, 180]) * 1000 };
  const debt: Tie = { who: rng.pick(['Partner Chitra', 'Brother of partner Chitra', 'Father of partner Chitra']), tie: DEBT, amount: rng.pick([1.5, 3, 4.6, 5, 5.4, 7, 9]) * LAKH };
  const promise: Tie = { who: rng.pick(['Partner Dinesh', 'Spouse of partner Dinesh']), tie: PROMISE, amount: rng.pick([40, 75, 100, 130, 220, 350]) * 1000 };
  const last: Tie = rng.bool() ? { who: 'Partner Bimal', tie: SHARES, amount: rng.pick([100, 500, 2000, 9000]) } : { who: rng.pick(LOOSE), tie: SHARES, amount: rng.pick([150, 260, 400]) * 1000 };
  const drawn = [holding, debt, promise, last];
  // At least one bar and at least one harmless tie, so that the table has to be read.
  if (drawn.every(barred)) debt.amount = 3 * LAKH;
  if (!drawn.some(barred)) holding.amount = 1.4 * LAKH;
  const rows = rng.shuffle(drawn);
  const names = rows.map((_, i) => `Tie ${i + 1}`);
  const bad = names.filter((_, i) => barred(rows[i as 0] as Tie));
  const list = bad.length > 1 ? `${bad.slice(0, -1).map((b) => b.replace('Tie ', '')).join(', ')} and ${bad.at(-1)?.replace('Tie ', '')}` : (bad[0] ?? '').replace('Tie ', '');
  return sheet({
    story: `${rng.pick(FIRMS)}, an unlisted public company, wants to appoint an audit firm with four partners: Asha, Bimal, Chitra and Dinesh. All four are chartered accountants in practice. The table shows all ties between them and the company.`,
    tables: [{ caption: 'Ties to the company', head: ['Tie', 'Person', 'What ties this person to the company', 'Amount (₹)'], rows: rows.map((r, i) => [names[i as 0] as string, r.who, r.tie, r.amount.toLocaleString('en-IN')]) }],
    parts: [
      { ask: 'Which of the ties bar the firm under section 141(3) and the rules? Give the reason.', title: 'Bar or no bar', points: rows.map((r, i) => point(names[i as 0] as string, `${barred(r) ? 'Bar' : 'No bar'} | ${because(r)}`, `${names[i as 0]}: ${barred(r) ? 'bar' : 'no bar'}, with the reason`)), table: { caption: 'The four ties', head: ['Tie', 'Decision', 'Reason'] } },
      {
        ask: 'What has to happen before the firm can be appointed, and can the members waive a bar?',
        title: 'Before the appointment',
        points: [
          point('Ties to be ended', bad.length > 1 ? `ties ${list} have to be brought within the law. The other ties may stay.` : `tie ${list} has to be brought within the law. The other ties may stay.`, bad.length > 1 ? `end or reduce ties ${list}` : `end or reduce tie ${list}`),
          point('Waiver', 'it is not possible. The Act says who is not eligible, and no resolution can change this.', 'the members cannot waive a bar'),
        ],
      },
      rng.pick(ONE),
    ],
    conventions: [LAW],
    watch: ['Ask first: is it a **partner**, a **relative** on the Act’s list, or somebody else?', `Keep the limits apart: ${rupees(LIMITS.relativeFace)} for a relative’s shares and for guarantees, ${rupees(LIMITS.debt)} for debts.`, 'The tie of **one** partner bars the whole firm.'],
  });
}
function check(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r): Tie => ({ who: r[1] ?? '', tie: r[2] ?? '', amount: Number((r[3] ?? '').replace(/,/g, '')) }));
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  const bad = rows.flatMap((r, i) => (barred(r) ? [String(i + 1)] : []));
  const named = /ties? ([\d, and]+?) ha/.exec(s.answer[1]?.text ?? '')?.[1]?.match(/\d/g) ?? [];
  return rows.length === 4 && rows.every((r, i) => out[i]?.[1] === (barred(r) ? 'Bar' : 'No bar')) && bad.length > 0 && bad.length < 4 && named.join() === bad.join();
}

export const tiesUnit = theoryUnit('U08', 3, 'Cases: an audit firm and its ties', 'Four ties in a table, which of them bar the firm, and what has to happen before the appointment', build, check);
