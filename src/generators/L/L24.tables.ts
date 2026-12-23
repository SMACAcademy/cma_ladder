/** L24 questions with a table of cheques: which steps are allowed, which cheques may be paid, and who bears a theft. */
import type { CommonError } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Rng } from '../rng';
import { FIRMS, PEOPLE, err } from './L21.kit';
import { custom } from './L24.shared';

const NOS = ['1', '2', '3', '4'] as const;

/** '1 and 3 only', 'All four', 'None of the four'. */
export function named(flags: readonly boolean[]): string {
  const on = NOS.filter((_, i) => flags[i]);
  if (on.length === 0) return 'None of the four';
  if (on.length === 4) return 'All four';
  if (on.length === 1) return `${on[0]} only`;
  return `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]} only`;
}

interface Row {
  id: string;
  cells: readonly [string, string];
  ok: boolean;
  why: string;
  slip: string;
}

/** Four rows, two or three of them allowed; each wrong option misjudges the rows it names. */
function fourRows(rng: Rng, bank: Row[]) {
  const yes = rng.pick([1, 2, 2, 3]);
  const rows = rng.shuffle([...rng.shuffle(bank.filter((r) => r.ok)).slice(0, yes), ...rng.shuffle(bank.filter((r) => !r.ok)).slice(0, 4 - yes)]);
  const flags = rows.map((r) => r.ok);
  const slip = (at: number[]): CommonError<string> => ({
    value: named(flags.map((f, i) => (at.includes(i) ? !f : f))),
    mistake: at.map((i) => `Cheque ${NOS[i]}: ${rows[i]?.slip}`).join(' '),
    why: at.map((i) => `Cheque ${NOS[i]}: ${rows[i]?.why}`).join(' '),
  });
  const [key, ...rest] = rng.shuffle([[0], [1], [2], [3]]);
  const pairs = rng.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]);
  return { rows, correct: named(flags), errors: [{ ...slip(key ?? [0]), key: true as const }, ...rest.slice(0, 1).map(slip), ...pairs.map(slip)] };
}

// ---------------------------------------------------------------- c5: which steps does Section 125 allow?

const OPEN = 'Not crossed';
const GEN = 'Two lines only';
const speOf = (bank: string) => `Crossed specially to ${bank}`;

const stepRows = (a: string, b: string): Row[] => [
  { id: 'open-gen', cells: [OPEN, 'Holder draws two lines'], ok: true, why: 'the holder of an uncrossed cheque may cross it generally.', slip: 'Thought only the drawer can cross.' },
  { id: 'open-spe', cells: [OPEN, `Holder writes the name of ${a} across it`], ok: true, why: 'the holder of an uncrossed cheque may cross it specially.', slip: 'Thought a holder can cross only generally.' },
  { id: 'gen-spe', cells: [GEN, `Holder adds the name of ${a}`], ok: true, why: 'the holder may turn a general crossing into a special one.', slip: 'Thought a crossing can never be made stricter.' },
  { id: 'gen-nn', cells: [GEN, 'Holder adds “not negotiable”'], ok: true, why: 'the holder may add these words to a general crossing.', slip: 'Thought only the drawer can add the words.' },
  { id: 'spe-nn', cells: [speOf(a), 'Holder adds “not negotiable”'], ok: true, why: 'the holder may add these words to a special crossing.', slip: 'Thought the words go only with a general crossing.' },
  { id: 'spe-agent', cells: [speOf(a), `${a} crosses it to ${b}, its agent for collection`], ok: true, why: 'the bank named may cross it again to its agent for collection.', slip: 'Thought a second special crossing is never allowed.' },
  { id: 'gen-erase', cells: [GEN, 'Holder rubs out the lines to get cash'], ok: false, why: 'a holder has no power to remove a crossing.', slip: 'Let the holder loosen a crossing.' },
  { id: 'spe-swap', cells: [speOf(a), `Holder replaces ${a} with ${b}`], ok: false, why: 'a holder cannot change the bank named in a special crossing.', slip: 'Let the holder change the bank.' },
  { id: 'spe-gen', cells: [speOf(a), 'Holder strikes out the bank’s name and leaves the lines'], ok: false, why: 'a holder may make a crossing stricter, not looser.', slip: 'Let the holder loosen a crossing.' },
  { id: 'spe-second', cells: [speOf(a), `Holder also crosses it to ${b}`], ok: false, why: 'only the bank named may add a second bank, and only as its agent.', slip: 'Gave the holder the power of the named bank.' },
  { id: 'nn-strike', cells: ['Two lines with “not negotiable”', 'Holder strikes out the two words'], ok: false, why: 'the holder may add these words but has no power to remove them.', slip: 'Let the holder loosen a crossing.' },
];

const ROWS_A = stepRows('A Bank', 'B Bank');

export const stepsAllowed = custom(
  'mcq-steps-allowed',
  'c5',
  'complex',
  (rng) => {
    const { rows, correct, errors } = fourRows(rng, ROWS_A);
    return {
      prompt: rich('Four cheques have already been issued. The table shows how each one stands and what is done next. In which of them is the step allowed?', [table(['Cheque', 'Position now', 'Next step'], rows.map((r, i) => [NOS[i] ?? '', ...r.cells]))]),
      conventions: ['A Bank and B Bank are different banks. The drawer has not agreed to any of these steps.'],
      hints: ['A holder may make a crossing stricter.', 'Who may name a second bank, and for what?'],
      working: rows.map((r, i) => ({ title: `Cheque ${NOS[i]}: ${r.ok ? 'allowed' : 'not allowed'}`, text: `Section 125: ${r.why}` })),
      explanation: `${correct}. ${rows.map((r, i) => (r.ok ? '' : `Cheque ${NOS[i]}: ${r.why}`)).filter((x) => x !== '').join(' ')}`,
      correct,
      errors,
    };
  },
  (q) => readRows(q, ROWS_A),
);

function readRows(q: { prompt: { tables?: { rows: string[][] }[] } }, bank: Row[]): string | undefined {
  const shown = (q.prompt.tables?.[0]?.rows ?? []).map((r) => bank.find((b) => b.cells[0] === r[1] && b.cells[1] === r[2]));
  if (shown.length !== 4 || shown.some((x) => x === undefined)) return undefined;
  return named(shown.map((x) => x?.ok === true));
}

// ---------------------------------------------------------------- c6: which cheques may the drawee bank pay?

const PAY_ROWS: Row[] = [
  { id: 'open-cash', cells: ['Not crossed; payable to bearer', 'The bearer, for cash'], ok: true, why: 'an open cheque may be paid at the counter.', slip: 'Thought every cheque must go through a bank.' },
  { id: 'gen-any', cells: ['Two lines only', 'A Bank, for its customer'], ok: true, why: 'any bank may collect a cheque crossed generally.', slip: 'Thought a bank must be named.' },
  { id: 'gen-nn', cells: ['Two lines with “not negotiable”', 'B Bank, for its customer'], ok: true, why: 'the words affect title, not payment to a bank.', slip: 'Took “not negotiable” for an order not to pay.' },
  { id: 'spe-right', cells: ['Crossed specially to A Bank', 'A Bank, for its customer'], ok: true, why: 'the bank named may be paid.', slip: 'Thought a special crossing stops payment.' },
  { id: 'spe-agent', cells: ['Crossed specially to A Bank, and by A Bank to C Bank as its agent for collection', 'C Bank'], ok: true, why: 'an agent for collection of the bank named may be paid.', slip: 'Forgot the exception for an agent.' },
  { id: 'gen-cash', cells: ['Two lines only', 'The payee, for cash'], ok: false, why: 'a cheque crossed generally is paid only to a banker.', slip: 'Paid the right person in the wrong way.' },
  { id: 'spe-wrong', cells: ['Crossed specially to A Bank', 'B Bank, for its customer'], ok: false, why: 'B Bank is neither the bank named nor its agent.', slip: 'Treated a special crossing as a general one.' },
  { id: 'spe-two', cells: ['Crossed specially to A Bank and to B Bank, neither being an agent', 'A Bank, for its customer'], ok: false, why: 'Section 127 says that it shall be refused.', slip: 'Thought either of the two banks may be paid.' },
  { id: 'spe-cash', cells: ['Crossed specially to A Bank', 'The payee, for cash'], ok: false, why: 'it is paid only to the bank named or its agent.', slip: 'Paid the right person in the wrong way.' },
  { id: 'name-only', cells: ['“A Bank” across the face, with no lines', 'The holder, for cash'], ok: false, why: 'the name of a bank across the face is a special crossing even without lines.', slip: 'Thought a crossing always needs lines.' },
];

export const mayBePaid = custom(
  'mcq-may-be-paid',
  'c6',
  'complex',
  (rng) => {
    const { rows, correct, errors } = fourRows(rng, PAY_ROWS);
    return {
      prompt: rich('Four cheques are presented to the bank on which they are drawn. Which of them may it pay as they are presented?', [table(['Cheque', 'Crossing', 'Presented by'], rows.map((r, i) => [NOS[i] ?? '', ...r.cells]))]),
      conventions: ['A Bank, B Bank and C Bank are different banks. In all other respects each cheque is in order, and the drawer has enough money.'],
      hints: ['No crossing: anyone entitled. General: any bank. Special: one bank or its agent.'],
      working: rows.map((r, i) => ({ title: `Cheque ${NOS[i]}: ${r.ok ? 'pay' : 'do not pay'}`, text: `Here ${r.why}` })),
      explanation: `${correct}. ${rows.map((r, i) => (r.ok ? '' : `Cheque ${NOS[i]}: ${r.why}`)).filter((x) => x !== '').join(' ')}`,
      correct,
      errors,
    };
  },
  (q) => readRows(q, PAY_ROWS),
);

// ---------------------------------------------------------------- c3: who owns the cheque at the end?

export const whoOwns = custom(
  'mcq-who-owns',
  'c3',
  'complex',
  (rng) => {
    const nn = rng.bool(0.6);
    const theft = rng.bool(0.7);
    const long = rng.bool();
    const [a, b, c] = rng.shuffle(PEOPLE) as [string, string, string];
    const drawer = `${rng.pick(FIRMS)} Traders`;
    const cross = nn ? 'crossed with two lines and the words “not negotiable”' : 'crossed with two lines and no words';
    const first = theft ? `A thief steals it from ${a} and passes it to ${b} for goods.` : `${a} passes it to ${b} for goods.`;
    const last = long ? ` ${b} passes it to ${c} in payment of a debt.` : '';
    const end = long ? c : b;
    const right = theft && nn ? a : end;
    const why = !theft
      ? `Nobody in the chain lacked a title, so the title of ${a} passed on to ${end}.${nn ? ' The words “not negotiable” do not stop a transfer.' : ''}`
      : nn
        ? 'The thief had no title. Under Section 130 nobody who takes a cheque crossed “not negotiable” gets a better title than the giver had.'
        : `A bearer cheque passes by delivery, and ${b} took it as a holder in due course. A general crossing without “not negotiable” does not change that.`;
    const others = [a, b, ...(long ? [c] : [])].filter((x) => x !== right);
    const errors: CommonError<string>[] = [
      ...(right === a
        ? [err<string>(end, 'Gave an honest taker the protection of a holder in due course.', why, true)]
        : [err<string>(a, theft ? 'Read a simple crossing as “not negotiable”.' : 'Read the crossing as a bar on transfer.', why, true)]),
      ...others.filter((x) => x !== a && x !== end).map((x) => err<string>(x, right === a ? 'Stopped the search at the first honest taker.' : 'Stopped one transfer too early.', why)),
      err<string>(drawer, 'Gave the cheque back to the drawer.', 'The drawer gave the cheque away when it was issued.'),
      err<string>('The bank on which it is drawn', 'Took the bank for an owner.', 'The bank only carries out the order to pay.'),
      ...(theft ? [err<string>('The thief', 'Gave a thief a title.', 'A thief never has a title.')] : [err<string>('Nobody', 'Thought a crossing ends all title.', why)]),
    ];
    return {
      prompt: { text: `${drawer} issues a bearer cheque to ${a}, ${cross}. ${first}${last} Who has the right to the cheque now?` },
      conventions: ['Each person who takes the cheque, apart from any thief, gives value, takes it before it is overdue and has no reason to suspect anything.'],
      hints: ['Look for the words “not negotiable” first.', 'Then ask whether anyone in the chain had no title.'],
      working: [{ title: 'Is there a break in the title?', text: theft ? 'Yes. The thief had none.' : 'No. Each person who passed the cheque on had a good title.' }, { title: 'Effect of the crossing', text: why }],
      explanation: `${right}. ${why}`,
      correct: right,
      errors,
    };
  },
  (q) => {
    const t = q.prompt.text;
    const a = /cheque to ([^,]+),/.exec(t)?.[1];
    const takers = [...t.matchAll(/passes it to (.+?) (?:for goods|in payment)/g)].map((m) => m[1]);
    return t.includes('not negotiable') && t.includes('thief') ? a : takers[takers.length - 1];
  },
);
