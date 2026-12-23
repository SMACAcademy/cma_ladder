/** L23 questions built from printed facts: when a message is sent and received, and where, under Section 13. */
import type { CommonError } from '@/content/types';
import { rich, table } from '@/content/rich';
import { FIRMS, PEOPLE, err } from './L21.kit';
import { custom } from './L23.shared';

const NO_OTHER = 'The parties have not agreed on any other rule of time or place.';

/** 24-hour minutes to "9.05 a.m.". */
export const clock = (m: number): string => {
  const h = Math.floor(m / 60);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}.${String(m % 60).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
};
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'] as const;

interface Log {
  rows: string[][];
  times: { written: string; out: string; into: string; opened: string };
}

function makeLog(rng: { int: (a: number, b: number) => number; pick: <T>(x: readonly T[]) => T }, inbox: string): Log {
  const d = rng.pick([0, 1, 2, 3]);
  const written = rng.int(9 * 12, 14 * 12) * 5 + rng.int(0, 4);
  const out = written + rng.int(6, 50);
  const into = out + rng.int(2, 25);
  const next = rng.pick([0, 1]);
  const opened = next === 1 ? rng.int(8 * 60, 11 * 60) : into + rng.int(40, 170);
  const day = DAYS[d] ?? 'Monday';
  const later = next === 1 ? (['Tuesday', 'Wednesday', 'Thursday', 'Friday'][d] ?? 'Friday') : day;
  const times = { written: `${day}, ${clock(written)}`, out: `${day}, ${clock(out)}`, into: `${day}, ${clock(into)}`, opened: `${later}, ${clock(opened)}` };
  return {
    times,
    rows: [
      ['Message typed and saved as a draft', times.written],
      ['Message leaves the sender’s system for an outside server', times.out],
      [`Message enters ${inbox}`, times.into],
      ['Addressee opens the message', times.opened],
    ],
  };
}

// ---------------------------------------------------------------- time of receipt

type Route = 'named' | 'other' | 'none';
const ROUTES: Record<Route, { say: (q: string) => string; inbox: string; at: 'into' | 'opened'; rule: string }> = {
  named: { say: (q) => `${q} had asked for all orders to be sent to one inbox, and the message was sent there.`, inbox: 'the inbox that was named', at: 'into', rule: 'If the addressee has named an inbox and the message goes there, it is received when it enters that inbox, read or not.' },
  other: { say: (q) => `${q} had asked for all orders to be sent to one inbox, but the message was sent to another inbox of ${q}.`, inbox: 'the other inbox', at: 'opened', rule: 'If the message goes to an inbox other than the one named, it is received when the addressee retrieves it.' },
  none: { say: (q) => `${q} had not named any inbox or fixed any time for messages.`, inbox: 'the addressee’s inbox', at: 'into', rule: 'If no inbox has been named, the message is received when it enters the addressee’s computer resource.' },
};

export const receiptTime = custom(
  'mcq-receipt-time',
  'c4',
  'complex',
  (rng) => {
    const route = rng.pick<Route>(['named', 'other', 'none']);
    const r = ROUTES[route];
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const log = makeLog(rng, r.inbox);
    const t = log.times;
    const right = t[r.at];
    const errors: CommonError<string>[] = [
      r.at === 'into' ? err(t.opened, 'Waited for the message to be opened.', r.rule, true) : err(t.into, 'Applied the rule for the inbox that was named.', r.rule, true),
      err(t.out, 'Took the time of dispatch for the time of receipt.', 'Leaving the sender’s system is dispatch.'),
      err(t.written, 'Took the time of writing.', 'A draft has been neither sent nor received.'),
    ];
    return {
      prompt: rich(`${p} emails an order to ${q}. ${r.say(q)} When is the message received in law?`, [table(['Event', 'Time'], log.rows)]),
      conventions: [NO_OTHER, 'Opening a message counts as retrieving it.'],
      hints: ['Was an inbox named, and was it used?', 'Reading matters in only one of the cases of Section 13.'],
      working: [{ title: 'The rule', text: r.rule }, { title: 'On this log', text: `The event that counts took place on ${right}` }],
      explanation: `${right} ${r.rule}`,
      correct: right,
      errors,
    };
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows[/but the message was sent to another inbox/.test(q.prompt.text) ? 3 : 2]?.[1];
  },
);

// ---------------------------------------------------------------- time of dispatch

export const dispatchTime = custom(
  'mcq-dispatch-time',
  'c4',
  'medium',
  (rng) => {
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const log = makeLog(rng, 'the addressee’s inbox');
    const t = log.times;
    const rule = 'Under Section 13 a record is dispatched when it enters a computer resource outside the control of the originator.';
    return {
      prompt: rich(`${p} emails an acceptance to ${q}. When is the message dispatched in law?`, [table(['Event', 'Time'], log.rows)]),
      conventions: [NO_OTHER],
      hints: ['When does the message pass out of the sender’s control?'],
      working: [{ title: 'The rule', text: rule }, { title: 'On this log', text: `The message left the sender’s system on ${t.out}` }],
      explanation: `${t.out} ${rule}`,
      correct: t.out,
      errors: [
        err(t.written, 'Took writing for sending.', 'A draft is still within the sender’s control.', true),
        err(t.into, 'Took the time of receipt for the time of dispatch.', 'By then the message had already left the sender’s control.'),
        err(t.opened, 'Took the time of reading.', 'Reading matters to neither dispatch nor ordinary receipt.'),
      ],
    };
  },
  (q) => q.prompt.tables?.[0]?.rows.find((r) => r[0]?.includes('outside server'))?.[1],
);

// ---------------------------------------------------------------- place

const CITIES = ['Nagpur', 'Surat', 'Mysuru', 'Patna', 'Indore', 'Guwahati', 'Kochi', 'Bhopal', 'Ranchi', 'Visakhapatnam'] as const;

export const placeOfRecord = custom(
  'mcq-place-of-record',
  'c4',
  'complex',
  (rng) => {
    const sent = rng.bool();
    const home = rng.bool(0.35);
    const [a, b] = rng.shuffle(FIRMS) as [string, string];
    const person = rng.pick(PEOPLE);
    const [main, branch, server, other, now] = rng.shuffle(CITIES) as [string, string, string, string, string];
    const x = home ? person : `${a} Traders`;
    const y = `${b} Limited`;
    const act = sent ? 'sent from' : 'received at';
    const rule = home ? 'A person with no place of business is taken to be at the usual place of residence.' : 'With more than one place of business, the principal one counts.';
    const verb = sent ? `${x} emails an order to ${y}.` : `${y} emails an offer to ${x}.`;
    const rows = home
      ? [[`${x} usually lives in`, main], [`${x} was on holiday, using a phone, in`, now], ['Email server is in', server], [`${y} has its only office in`, other]]
      : [[`Principal office of ${x}`, main], [`Branch of ${x} that handled the email`, branch], ['Email server is in', server], [`${y} has its only office in`, other]];
    return {
      prompt: rich(`${verb} ${home ? `${x} has no place of business. ` : ''}At which place is the email treated as ${act === 'sent from' ? 'sent' : 'received'} by ${x}?`, [table(['Fact', 'Place'], rows)]),
      conventions: [NO_OTHER],
      hints: ['Section 13 looks at the person’s place of business, not at machines.', home ? 'What replaces a place of business when there is none?' : 'Which of the two offices counts?'],
      working: [{ title: 'The rule', text: `The place is that of ${sent ? 'the originator' : 'the addressee'}. ${rule}` }, { title: 'On these facts', text: `${main}.` }],
      explanation: `${main}. ${rule} The place of the server does not matter.`,
      correct: main,
      errors: [
        home ? err(now, 'Looked at where the person was at the time.', rule, true) : err(branch, 'Picked the branch that handled the email.', rule, true),
        err(server, 'Looked at the place of the server.', 'Section 13 applies even if the computer resource is somewhere else.'),
        err(other, 'Took the place of the other party.', `The question is about ${x}.`),
      ],
    };
  },
  (q) => q.prompt.tables?.[0]?.rows.find((r) => /^Principal office|usually lives in$/.test(r[0] ?? ''))?.[1],
);
