/** U09.d2 and U09.d3: a removal with its dates, and rotation in four companies shown in a table. */
import type { Rng } from '@/generators/rng';
import { day, plusDays, say } from '@/generators/U/U08.shared';
import { DAYS, ROTATE } from '@/generators/U/U09.enter';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

// ---------------------------------------------------------------- d2

const RESOLVED = [day(2026, 1, 12), day(2026, 2, 4), day(2026, 3, 9), day(2026, 4, 15), day(2026, 5, 18), day(2026, 6, 10)] as const;
const REASONS = ['The auditor has qualified the last report', 'The auditor asks for more papers than the management likes', 'The management finds the auditor too slow', 'The auditor and the finance head have quarrelled'] as const;

function buildRemoval(rng: Rng): DeskSheet {
  const resolved = rng.pick(RESOLVED);
  const got = plusDays(resolved, rng.pick([58, 66, 73, 84]));
  return sheet({
    story: `${rng.pick(REASONS)}. On ${say(resolved)}, in the second year of a term of five, the board of ${rng.pick(FIRMS)} resolves to have the auditor removed. The approval of the Central Government reaches the company on ${say(got)}.`,
    parts: [
      {
        ask: 'Set out the steps by which an auditor can be removed before the end of the term.',
        title: 'The steps',
        points: [
          point('Application', `after the board’s resolution the company applies to the Central Government in Form ADT-2 within ${DAYS.applyForRemoval} days.`, 'application in ADT-2 within 30 days of the board’s resolution'),
          point('Hearing', 'the auditor gets a reasonable opportunity of being heard.', 'the auditor is heard'),
          point('Approval', 'the approval of the Central Government must be there before the members vote. Regional Directors use this power for it.', 'approval of the Central Government before the vote'),
          point('Special resolution', `the members pass it at a general meeting held within ${DAYS.meetingForRemoval} days of the receipt of the approval.`, 'special resolution within 60 days of the approval'),
        ],
      },
      {
        ask: 'By which dates did the application have to be made, and must the general meeting be held?',
        title: 'The dates',
        points: [
          point('Application', `${say(resolved)} + ${DAYS.applyForRemoval} days = ${say(plusDays(resolved, DAYS.applyForRemoval))}.`, `application by ${say(plusDays(resolved, DAYS.applyForRemoval))}`),
          point('General meeting', `${say(got)} + ${DAYS.meetingForRemoval} days = ${say(plusDays(got, DAYS.meetingForRemoval))}.`, `meeting by ${say(plusDays(got, DAYS.meetingForRemoval))}`),
        ],
      },
      { ask: 'Why does the law make a removal so difficult?', title: 'The reason', points: [point('Independence', 'an auditor who could be sent away at once would hardly dare to report openly to the members.', 'protects the auditor’s independence')] },
    ],
    conventions: [LAW, 'The day of the event itself is not counted.'],
    watch: ['The approval comes **before** the special resolution. The other order is not valid.', 'The 30 days run from the **board’s resolution**, and the 60 days from the **receipt** of the approval.', 'The board only starts the matter. The members remove.'],
  });
}
function checkRemoval(s: DeskSheet): boolean {
  const [a = 0, b = 0] = [...s.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));
  const t = s.answer[1]?.text ?? '';
  return t.includes(`= ${say(plusDays(a, 30))}.`) && t.includes(`= ${say(plusDays(b, 60))}.`);
}

// ---------------------------------------------------------------- d3

interface Row { kind: string; capital: number; loans: number }
const must = (r: Row): boolean => r.kind === 'Listed' || (r.kind !== 'Small private' && (r.capital >= (r.kind === 'Unlisted public' ? ROTATE.publicCapital : ROTATE.privateCapital) || r.loans >= ROTATE.borrowings));
function reason(r: Row): string {
  if (r.kind === 'Listed') return 'Every listed company has to rotate';
  if (r.kind === 'Small private') return 'Small companies are left out';
  const limit = r.kind === 'Unlisted public' ? ROTATE.publicCapital : ROTATE.privateCapital;
  if (r.capital >= limit) return `Paid-up capital reaches ₹ ${limit} crore`;
  return r.loans >= ROTATE.borrowings ? `Borrowings reach ₹ ${ROTATE.borrowings} crore` : `Capital is below ₹ ${limit} crore, and borrowings are below ₹ ${ROTATE.borrowings} crore`;
}

function buildRotation(rng: Rng): DeskSheet {
  const rows: Row[] = rng.shuffle([
    rng.bool() ? { kind: 'Listed', capital: rng.pick([6, 14, 60]), loans: rng.pick([5, 20, 45]) } : { kind: 'Small private', capital: rng.pick([2, 5, 8]), loans: rng.pick([1, 3, 6]) },
    { kind: 'Unlisted public', capital: rng.pick([4, 7, 9, 10, 15, 32]), loans: rng.pick([12, 28, 44]) },
    { kind: 'Private', capital: rng.pick([14, 22, 35, 48, 50, 72]), loans: rng.pick([10, 26, 41]) },
    { kind: rng.bool() ? 'Private' : 'Unlisted public', capital: rng.pick([3, 6, 8]), loans: rng.pick([50, 58, 75]) },
  ]);
  const firm = rng.bool();
  const y = rng.int(2015, 2021);
  const end = y + (firm ? 10 : 5);
  const names = ['A Ltd.', 'B Ltd.', 'C Ltd.', 'D Ltd.'];
  return sheet({
    story: `The table shows four companies in which no government holds shares. The companies called “private” and “unlisted public” are not small companies. Amounts are in crores of rupees. E Ltd., a listed company, first appointed ${firm ? 'an audit firm' : 'an individual auditor'} at its annual general meeting of ${y}.`,
    tables: [{ caption: 'Four companies (₹ crore)', head: ['Company', 'Kind', 'Paid-up capital', 'Bank borrowings'], rows: rows.map((r, i) => [names[i] as string, r.kind, String(r.capital), String(r.loans)]) }],
    parts: [
      { ask: 'Which of the four have to rotate their auditors? Give the reason.', title: 'Rotation or not', points: rows.map((r, i) => point(names[i] as string, `${must(r) ? 'Yes' : 'No'} | ${reason(r)}`, `${names[i]}: ${must(r) ? 'yes' : 'no'}, with the reason`)), table: { caption: 'Which company has to rotate?', head: ['Company', 'Rotation', 'Reason'] } },
      {
        ask: `Until which annual general meeting may the auditor of E Ltd. serve at the longest, and from which one can ${firm ? 'the firm' : 'this auditor'} be appointed again?`,
        title: 'E Ltd.',
        points: [
          point('Longest service', firm ? `a firm may serve two terms of five years, so until the meeting of ${end}.` : `an individual may serve one term of five years, so until the meeting of ${end}.`, `until the meeting of ${end}`),
          point('Return', `after a break of five years, at the meeting of ${end + 5}.`, `again from the meeting of ${end + 5}`),
        ],
      },
      { ask: 'Name two firms that cannot follow an outgoing audit firm.', title: 'Who cannot follow', points: [point('Barred firms', 'a firm that has a partner in common with the outgoing firm, and a firm of the same network. A firm that the partner in charge has joined is barred too.', 'two of: common partner, same network, firm joined by the partner in charge')] },
    ],
    conventions: [LAW, 'Each company holds its annual general meeting on the same date every year.'],
    watch: ['Public and private companies have different limits of capital: **₹ 10 crore** and **₹ 50 crore**.', 'If the capital is too small, look at the borrowings before you say no.', 'An individual has one term, a firm two.'],
  });
}
function checkRotation(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ kind: r[1] as string, capital: Number(r[2]), loans: Number(r[3]) }));
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  const y = Number(/meeting of (\d{4})\./.exec(s.prompt.text)?.[1]);
  const end = y + (/an audit firm at/.test(s.prompt.text) ? 10 : 5);
  const t = s.answer[1]?.text ?? '';
  return rows.length === 4 && rows.every((r, i) => out[i]?.[1] === (must(r) ? 'Yes' : 'No')) && t.includes(`meeting of ${end}.`) && t.includes(`meeting of ${end + 5}.`);
}

export const removalUnit = theoryUnit('U09', 2, 'Theory: removing an auditor, with dates', 'The four steps, the last dates for the application and the meeting, and the reason for the rule', buildRemoval, checkRemoval);
export const rotationUnit = theoryUnit('U09', 3, 'Cases: who has to rotate?', 'Four companies in a table, the longest service of one auditor, and firms that cannot follow', buildRotation, checkRotation);
