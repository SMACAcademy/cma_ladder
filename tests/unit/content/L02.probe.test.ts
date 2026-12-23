/**
 * Examiner probe for L02. Every answer is decided again from the printed question alone (prompt text,
 * timeline table and conventions) by a rule table written here: which section applies to the facts
 * and what follows from it. Dates are read back from the printed table with a parser written here.
 * Seeds 1000 to 1300 of every template are probed, and each test records which case of the bank (and
 * which variation) every seed drew, failing if a case the template can produce never appears.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L02';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);

const ACT = 'Answer under the Indian Contract Act, 1872.';
const POST = 'Letters are sent by post, and each event happens on the date shown.';
const PHONE = 'A message given by telephone is heard by the other party at once.';

/** Every template the probe has built, so the last test can check none was left out. */
const probed = new Set<string>();

function build<Q extends Question>(id: string, seed: number): Q {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const optionTexts = (q: McqQuestion) => q.options.map((o) => o.text);
const keyText = (q: McqQuestion) => {
  const k = q.errors.find((e) => e.key === true);
  return q.options.find((o) => o.id === k?.value)?.text ?? '';
};
/** The statement of a true/false question: the text after the fixed instruction. */
const statement = (q: TfQuestion) => q.prompt.text.split('\n\n').slice(1).join('\n\n');

/** Form checks every multiple-choice question must pass: four distinct options, every wrong one named, one key shown. */
function mcqForm(q: McqQuestion) {
  expect(q.options).toHaveLength(4);
  expect(new Set(optionTexts(q)).size).toBe(4);
  const wrong = q.options.filter((o) => o.id !== q.answer).map((o) => o.id).sort();
  expect(q.errors.map((e) => e.value).sort()).toEqual(wrong);
  expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
  for (const e of q.errors) expect(e.mistake.length * e.why.length).toBeGreaterThan(0);
}

/** Conventions: the Act always; the postal and telephone conventions whenever the facts depend on them. */
function conventionsStated(q: Question) {
  expect(q.conventions).toContain(ACT);
  const all = JSON.stringify(q.prompt);
  if (/posts a letter/.test(all) && q.prompt.tables) expect(q.conventions).toContain(POST);
  if (/telephon/.test(all)) expect(q.conventions).toContain(PHONE);
}

// ---------------------------------------------------------------- reading a printed timeline

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Day number of a printed date such as '5 June 2026'. */
function dayNo(s: string): number {
  const m = /(\d{1,2}) (\w+) (\d{4})/.exec(s);
  if (!m) throw new Error(`no date in ${s}`);
  const mi = MONTHS.indexOf(m[2] ?? '');
  if (mi < 0) throw new Error(`bad month in ${s}`);
  return Date.UTC(Number(m[3]), mi, Number(m[1])) / 86400000;
}
const allDates = (s: string) => [...s.matchAll(/\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/g)].map((m) => m[0]);

interface Line {
  offerPosted?: number;
  offerReached?: number;
  accPosted?: number;
  accReached?: number;
  revPosted?: number;
  revReached?: number;
  call?: number;
  proposer: string;
  offeree: string;
}

/** The events of a printed timeline, each recognised by its own words. Dates must be strictly increasing. */
function timeline(q: Question): Line {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  expect(rows.length).toBeGreaterThan(0);
  const out: Line = { proposer: '', offeree: '' };
  let last = -Infinity;
  for (const [date, ev] of rows) {
    const d = dayNo(date ?? '');
    expect(d).toBeGreaterThan(last); // no two events on one day, so no tie ever needs a rule
    last = d;
    const e = ev ?? '';
    let m: RegExpExecArray | null;
    if ((m = /^(.+?) posts a letter offering to sell .+ to (.+?) for ₹/.exec(e))) {
      out.offerPosted = d;
      out.proposer = m[1] ?? '';
      out.offeree = m[2] ?? '';
    } else if (/^The letter of offer reaches /.test(e)) out.offerReached = d;
    else if (/ posts a letter of acceptance\.$/.test(e)) out.accPosted = d;
    else if (/^The letter of acceptance reaches /.test(e)) out.accReached = d;
    else if (/ posts a letter revoking the offer\.$/.test(e)) out.revPosted = d;
    else if (/^The letter of revocation reaches /.test(e)) out.revReached = d;
    else if (/ telephones .+ and revokes the acceptance\.$/.test(e)) out.call = d;
    else throw new Error(`unknown event: ${e}`);
  }
  return out;
}

// ---------------------------------------------------------------- the rule table

/**
 * One row per case of a bank: the marker in the printed facts, the label of the case, the answer
 * the law gives and the key slip expected among the options.
 */
type Row = [RegExp, string, string | ((text: string) => string), string?];

function decide(rows: Row[], text: string): { label: string; answer: string; key?: string } {
  const hits = rows.filter(([re]) => re.test(text));
  expect(hits.map((h) => h[1]), text).toHaveLength(1);
  const [, label, ans, key] = hits[0] as Row;
  const answer = typeof ans === 'function' ? ans(text) : ans;
  return key === undefined ? { label, answer } : { label, answer, key };
}

function probeCaseMcq(id: string, rows: Row[], extra?: (q: McqQuestion, label: string) => void) {
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    mcqForm(q);
    conventionsStated(q);
    const d = decide(rows, q.prompt.text);
    seen.add(d.label);
    expect(answerText(q), `${id} seed ${seed}`).toBe(d.answer);
    if (d.key !== undefined) expect(keyText(q), `${id} seed ${seed} key`).toBe(d.key);
    extra?.(q, d.label);
  }
  expect([...seen].sort()).toEqual(rows.map((r) => r[1]).sort());
}

/** True/false: one row per statement, the marker and the verdict under the stated facts. */
type TfRow = [RegExp, string, boolean];

function probeTf(id: string, rows: TfRow[], extra?: (q: TfQuestion, label: string) => void) {
  const seen = new Set<string>();
  const verdicts = new Set<boolean>();
  for (const seed of SEEDS) {
    const q = build<TfQuestion>(id, seed);
    conventionsStated(q);
    expect(q.marks).toBe(2);
    const s = statement(q);
    const hits = rows.filter(([re]) => re.test(s));
    expect(hits.map((h) => h[1]), s).toHaveLength(1);
    const [, label, verdict] = hits[0] as TfRow;
    seen.add(label);
    verdicts.add(verdict);
    expect(q.answer, `${id} seed ${seed}: ${s}`).toBe(verdict);
    expect(q.errors).toHaveLength(1);
    expect(q.errors[0]?.value).toBe(!verdict);
    expect(q.errors[0]?.key).toBe(true);
    extra?.(q, label);
  }
  expect([...seen].sort()).toEqual(rows.map((r) => r[1]).sort());
  expect(verdicts.size).toBe(2);
}

// ---------------------------------------------------------------- c1 to c3

const CONTRACT = 'A contract: an agreement enforceable by law';
const SOCIAL = 'An agreement, but not a contract: there is no intention to create legal relations';
const INVITE = 'No agreement yet: there is only an invitation to make offers';
const OPEN = 'No agreement yet: there is an offer that has not been accepted';

describe('L02 examiner probe: agreement, essentials and types (c1 to c3)', () => {
  it('mcq-agreement-or-contract: offer plus acceptance in business is a contract (s.2(h)); social promises lack intention', () => {
    probeCaseMcq('L02.mcq-agreement-or-contract', [
      [/accepts the offer in writing/, 'sale accepted', CONTRACT, SOCIAL],
      [/confirms the order in writing/, 'order confirmed', CONTRACT, SOCIAL],
      [/to dinner at home/, 'dinner', SOCIAL, CONTRACT],
      [/family wedding/, 'wedding trip', SOCIAL, CONTRACT],
      [/friendly arrangement/, 'neighbours', SOCIAL, CONTRACT],
      [/shop window with a price tag/, 'display', INVITE, OPEN],
      [/catalogue/, 'catalogue', INVITE, OPEN],
      [/has read the letter but has not replied/, 'unaccepted offer', OPEN, CONTRACT],
    ]);
  });

  it('tf-agreement-contract: verdicts under ss.2(b), 2(e), 2(h) and the presumptions on intention', () => {
    probeTf('L02.tf-agreement-contract', [
      [/^All contracts are agreements, but not all agreements are contracts/, 'all contracts are agreements', true],
      [/two friends, agree to meet for a film.*can sue/, 'film', false],
      [/accepts\. The proposal, once accepted, has become a promise\.$/, 's.2(b)', true],
      [/members of a family are always contracts/, 'family always', false],
      [/agrees to supply .* the law presumes that the parties intend to create legal relations\.$/, 'business presumption', true],
      [/are an agreement only when they are put in writing\.$/, 's.2(e) writing', false],
    ]);
  });

  it('mcq-essential-missing: each case fails exactly one essential, and never offers lawful consideration', () => {
    probeCaseMcq(
      'L02.mcq-essential-missing',
      [
        [/, aged 16, signs an agreement/, 'minor', 'Parties competent to contract', 'Free consent of the parties'],
        [/without paying customs duty/, 'smuggling', 'Lawful object', 'Intention to create legal relations'],
        [/old friends, agree over tea to share the cost of fuel/, 'fuel sharing', 'Intention to create legal relations', 'Certainty of meaning'],
        [/"some quantity" of cardamom at "a fair price"/, 'uncertain', 'Certainty of meaning', 'Possibility of performance'],
        [/mango tree bear ripe fruit overnight/, 'impossible', 'Possibility of performance', 'Lawful object'],
        [/threatens to damage .+ shop/, 'threat', 'Free consent of the parties', 'Lawful object'],
      ],
      (q) => expect(optionTexts(q).some((t) => /consideration/i.test(t))).toBe(false),
    );
  });

  it('tf-essentials: writing not required, s.10, s.29, s.56 and intention', () => {
    probeTf('L02.tf-essentials', [
      [/agrees by word of mouth .* no law requires this sale to be in writing\.$/, 'oral sale', true],
      [/^Every contract must be in writing and signed by both parties, or it is void\.$/, 'writing always', false],
      [/"some cardamom" without fixing .* void for uncertainty\.$/, 's.29', true],
      [/reciting a spell\. Because both agreed freely, this is a valid contract\.$/, 's.56', false],
      [/^Under Section 10, an agreement is a contract if consent is free, both parties are competent/, 's.10', true],
      [/neither of them ever meant it to have legal consequences\. It is still a contract\.$/, 'no intention', false],
    ]);
  });

  it('mcq-validity-type: valid, void ab initio, voidable (s.2(i)), becomes void (s.2(j)), illegal; illegal never sits beside "Void agreement"', () => {
    probeCaseMcq(
      'L02.mcq-validity-type',
      [
        [/Both are adults of sound mind, both agree freely, and nothing in the deal is forbidden/, 'valid', 'Valid contract', 'Voidable contract'],
        [/mango tree bear ripe fruit overnight/, 'impossible', 'Void agreement', 'Contract that becomes void'],
        [/only because .+ threatened to harm .+ family/, 'threat', 'Voidable contract', 'Void agreement'],
        [/After the contract is made, the government bans the export/, 'later ban', 'Contract that becomes void', 'Void agreement'],
        [/to beat up a business rival/, 'crime', 'Illegal agreement', 'Voidable contract'],
      ],
      (q, label) => {
        if (label === 'crime') expect(optionTexts(q)).not.toContain('Void agreement');
        if (label === 'threat') {
          const threatened = /^(\S+) agreed to sell/.exec(q.prompt.text)?.[1];
          expect(q.explanation).toContain(`voidable at ${threatened}’s option`);
        }
      },
    );
  });

  it('mcq-contract-type: the basis asked decides the family of the answer (formation or performance)', () => {
    probeCaseMcq(
      'L02.mcq-contract-type',
      [
        [/replies in writing accepting\. Classify it on the basis of how it was formed\.$/, 'express', 'Express contract', 'Implied contract'],
        [/boards a ferry .* Nothing is said by either side\. Classify it on the basis of how it was formed\.$/, 'implied', 'Implied contract', 'Express contract'],
        [/by mistake\. .* not sent as a gift, uses them .* Classify it on the basis of how it was formed\.$/, 'quasi', 'Quasi-contract', 'Implied contract'],
        [/delivered and the price has been fully paid\. Classify it on the basis of performance\.$/, 'executed', 'Executed contract', 'Executory contract'],
        [/delivery and payment are both fixed for next month\. Classify it on the basis of performance\.$/, 'executory', 'Executory contract', 'Executed contract'],
      ],
      (q) => {
        const perf = /basis of performance/.test(q.prompt.text);
        const family = perf ? ['Executed contract', 'Executory contract'] : ['Express contract', 'Implied contract', 'Quasi-contract'];
        // Exactly one option of the asked family is right; any others of that family are its slips.
        expect(family).toContain(answerText(q));
        expect(optionTexts(q).some((t) => /unilateral|bilateral|partly/i.test(t))).toBe(false);
      },
    );
  });

  it('tf-contract-types: voidable option, illegal and void, s.2(j), quasi and executory', () => {
    probeTf('L02.tf-contract-types', [
      [/only because .+ threatened .+\. The contract can be enforced or set aside at .+’s option, but not at .+’s\.$/, 'voidable option', true],
      [/^Every void agreement is also an illegal agreement\.$/, 'void is illegal', false],
      [/^Every illegal agreement is void\.$/, 'illegal is void', true],
      [/the government banned such exports\. The contract was valid when made and has now become void\.$/, 's.2(j)', true],
      [/^A quasi-contract arises when the parties agree on its terms by their conduct\.$/, 'quasi by conduct', false],
      [/fixed for next month\. Until then the contract is an executed contract\.$/, 'executed', false],
    ]);
  });
});

// ---------------------------------------------------------------- c4 and c5

const OFFER = 'An offer (a proposal)';
const INVITATION = 'An invitation to offer';
const PRICE = 'A mere statement of price, not an offer';

const SCENE_ROWS: Row[] = [
  [/displays .+ in its shop window with a price tag/, 'display', INVITATION, OFFER],
  [/sends .+ its new catalogue/, 'catalogue', INVITATION, OFFER],
  [/advertises in a newspaper inviting tenders for the supply/, 'call for tenders', INVITATION, OFFER],
  [/the auctioneer puts up .+ and asks those present for bids/, 'call for bids', INVITATION, OFFER],
  [/writes to .+: "I will sell you .+ Let me know by Friday if you accept\."/, 'letter', OFFER, INVITATION],
  [/announces in a local newspaper a reward of .+ for anyone who finds and returns/, 'reward', OFFER, INVITATION],
  [/submits a sealed tender to supply/, 'tender', OFFER, INVITATION],
  [/At an auction, .+ calls out a bid/, 'bid', OFFER, INVITATION],
  [/Tell me your lowest price\." .+ replies: "Lowest price ₹/, 'lowest price', PRICE, OFFER],
];

describe('L02 examiner probe: offers, invitations and kinds of offer (c4, c5)', () => {
  it('mcq-offer-or-invitation: every scene classified by the rules on offers (s.2(a)) and invitations', () => {
    probeCaseMcq('L02.mcq-offer-or-invitation', SCENE_ROWS, (q, label) => {
      if (label === 'lowest price') expect(optionTexts(q)).not.toContain(INVITATION);
    });
  });

  it('tf-offer-invitation: displays, tenders, catalogues, quotations, vague statements and auctions', () => {
    probeTf('L02.tf-offer-invitation', [
      [/The display is an offer, so .+ must sell to any customer/, 'display', false],
      [/each tender it receives is an offer, which .+ is free to accept or reject\.$/, 'tenders', true],
      [/A catalogue sent by .+ is an invitation to offer, not an offer\.$/, 'catalogue', true],
      [/"Lowest price ₹ [\d,]+\." This reply is an offer/, 'quotation', false],
      [/"I may sell my .+ if a good price comes along\." This is not an offer\.$/, 'vague', true],
      [/the auctioneer’s call for bids is an offer/, 'auction', false],
    ]);
  });

  it('mcq-kind-of-offer: general, specific, cross, counter and standing offers', () => {
    probeCaseMcq('L02.mcq-kind-of-offer', [
      [/announces in newspapers that it will pay .+ to anyone who gives information/, 'general', 'A general offer', 'A specific offer'],
      [/writes only to (\S+), offering to sell .+ to \1 for/, 'specific', 'A specific offer', 'A general offer'],
      [/not knowing of it, posts a letter offering to buy the same goods .* The letters cross in the post/, 'cross', 'Cross offers', 'An acceptance'],
      [/"I accept, provided you reduce the price to ₹/, 'counter', 'A counter-offer', 'An acceptance'],
      [/by a tender, to supply rice .+ as and when ordered during the next twelve months/, 'standing', 'A standing (continuing) offer', 'An acceptance'],
    ]);
  });

  it('tf-kinds-of-offer: the general-offer statement carries the knowledge condition (Section 8)', () => {
    probeTf(
      'L02.tf-kinds-of-offer',
      [
        [/post identical offers to each other .* A contract arises as soon as both letters are received\.$/, 'cross', false],
        [/with "I will buy at ₹ [\d,]+\." This counter-offer ends .+ original offer\.$/, 'counter ends', true],
        [/After .+ rejects .+ counter-offer of ₹ [\d,]+, .+ can still accept .+ original offer/, 'revival', false],
        [/A general offer, such as .+ can be accepted by anyone who performs its conditions with knowledge of the offer\.$/, 'general', true],
        [/A specific offer made by .+ can be accepted by .+, who learned of it from/, 'specific', false],
        [/tender to supply goods to .+ "as and when required" over a year is a standing offer/, 'standing', true],
      ],
    );
  });
});

// ---------------------------------------------------------------- c6: communication and revocation on a timeline

describe('L02 examiner probe: communication and revocation (c6)', () => {
  /** Section 4 by this probe's own table: offer on arrival; acceptance on posting (proposer) or arrival (acceptor). */
  const completion = (ask: string, t: Line): number | undefined => {
    if (/communication of the offer complete\?/.test(ask)) return t.offerReached;
    const m = /acceptance complete as against (\S+), the (proposer|acceptor)\?/.exec(ask);
    if (!m) return undefined;
    expect(m[1]).toBe(m[2] === 'proposer' ? t.proposer : t.offeree);
    return m[2] === 'proposer' ? t.accPosted : t.accReached;
  };

  it('mcq-communication-complete: the date is the arrival of the offer, or the posting or arrival of the acceptance', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L02.mcq-communication-complete', seed);
      mcqForm(q);
      conventionsStated(q);
      const t = timeline(q);
      const want = completion(q.prompt.text, t);
      expect(want, q.prompt.text).toBeDefined();
      seen.add(/offer complete/.test(q.prompt.text) ? 'offer' : /proposer/.test(q.prompt.text) ? 'proposer' : 'acceptor');
      expect(dayNo(answerText(q))).toBe(want);
      // The key slip for the acceptance questions is the other limb of Section 4.
      if (/proposer\?/.test(q.prompt.text)) expect(dayNo(keyText(q))).toBe(t.accReached);
      if (/acceptor\?/.test(q.prompt.text)) expect(dayNo(keyText(q))).toBe(t.accPosted);
      if (/offer complete/.test(q.prompt.text)) expect(dayNo(keyText(q))).toBe(t.offerPosted);
    }
    expect([...seen].sort()).toEqual(['acceptor', 'offer', 'proposer']);
  });

  it('mcq-revocation-of-offer: a contract exactly when the acceptance was posted before the revocation reached the offeree', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L02.mcq-revocation-of-offer', seed);
      mcqForm(q);
      conventionsStated(q);
      const t = timeline(q);
      expect(t.revPosted).toBeLessThan(t.revReached ?? 0);
      const contract = (t.accPosted ?? 0) < (t.revReached ?? 0);
      seen.add(contract ? 'contract' : 'no contract');
      expect(answerText(q).startsWith(contract ? 'There is a contract:' : 'There is no contract:')).toBe(true);
      // No wrong option reaches the right verdict.
      for (const o of q.options) if (o.id !== q.answer) expect(o.text.startsWith(contract ? 'There is a contract:' : 'There is no contract:')).toBe(false);
      if (contract) expect(keyText(q)).toMatch(/posted the revocation before .+ posted the acceptance/);
      else expect(keyText(q)).toMatch(/cannot be revoked once it has reached the offeree/);
    }
    expect(seen.size).toBe(2);
  });

  it('mcq-revocation-of-acceptance: revoked exactly when the call came before the letter of acceptance arrived', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L02.mcq-revocation-of-acceptance', seed);
      mcqForm(q);
      conventionsStated(q);
      const t = timeline(q);
      expect(t.call).toBeGreaterThan(t.accPosted ?? Infinity);
      const revoked = (t.call ?? 0) < (t.accReached ?? 0);
      seen.add(revoked ? 'revoked' : 'too late');
      expect(answerText(q).startsWith(revoked ? 'There is no contract:' : 'There is a contract:')).toBe(true);
      for (const o of q.options) if (o.id !== q.answer) expect(o.text.startsWith(revoked ? 'There is no contract:' : 'There is a contract:')).toBe(false);
    }
    expect(seen.size).toBe(2);
  });

  it('mcq-revocation-mode: each way an offer ends under Section 6, or by a counter-offer, read from the printed facts', () => {
    probeCaseMcq(
      'L02.mcq-revocation-mode',
      [
        [/sends .+ a message withdrawing the offer, which .+ reads the same day/, 'notice', 'Revocation by notice from the proposer (Section 6(1))', 'Lapse of the time fixed for acceptance (Section 6(2))'],
        [/says the offer is open until/, 'lapse', 'Lapse of the time fixed for acceptance (Section 6(2))', 'Revocation by notice from the proposer (Section 6(1))'],
        [/on condition that .+ first pays an advance .+ does not pay the advance/, 'condition', 'Failure of the acceptor to fulfil a condition precedent (Section 6(3))', 'Rejection by a counter-offer'],
        [/dies, and .+ reads of the death .+ then sends an acceptance/, 'death', 'Death of the proposer, known to the acceptor before acceptance (Section 6(4))', 'Revocation by notice from the proposer (Section 6(1))'],
        [/replies offering ₹ [\d,]+\. .+ refuses, and .+ then writes accepting the original price/, 'counter', 'Rejection by a counter-offer', 'Revocation by notice from the proposer (Section 6(1))'],
      ],
      (q, label) => {
        const ds = allDates(q.prompt.text).map(dayNo);
        if (label === 'notice') expect(ds[0]! < ds[1]! && ds[1]! < ds[2]!).toBe(true); // offer, withdrawal read, then acceptance
        if (label === 'lapse') expect(ds[2]!).toBeGreaterThan(ds[1]!); // acceptance after the time fixed
        // The counter-offer mode has no section number: it is not in Section 6.
        expect(optionTexts(q).filter((x) => /counter-offer/.test(x)).every((x) => !/Section/.test(x))).toBe(true);
      },
    );
  });

  it('tf-communication: each statement judged from the printed dates by Sections 4 and 5', () => {
    const seen = new Set<string>();
    const verdicts = new Set<boolean>();
    for (const seed of SEEDS) {
      const q = build<TfQuestion>('L02.tf-communication', seed);
      conventionsStated(q);
      expect(q.conventions).toContain(PHONE);
      const t = timeline(q);
      const s = statement(q);
      const x = dayNo(allDates(s)[0] ?? '');
      let want: boolean;
      let m: RegExpExecArray | null;
      if (/could still revoke the offer on/.test(s)) {
        want = x < (t.accPosted ?? 0);
        seen.add('offer revoked after posting');
      } else if (/could have revoked the offer by telephoning/.test(s)) {
        want = x < (t.accPosted ?? 0);
        seen.add('offer revoked by phone');
      } else if (/could revoke the acceptance by telephoning/.test(s)) {
        want = x > (t.accPosted ?? 0) && x < (t.accReached ?? 0);
        seen.add('acceptance revoked by phone');
      } else if (/^Communication of the offer was complete on/.test(s)) {
        want = x === t.offerReached;
        seen.add('offer complete');
      } else if ((m = /^As against (\S+), communication of the acceptance was complete on/.exec(s))) {
        want = x === (m[1] === t.proposer ? t.accPosted : t.accReached);
        seen.add(m[1] === t.proposer ? 'against proposer' : 'against acceptor');
      } else throw new Error(`unknown statement: ${s}`);
      verdicts.add(want);
      expect(q.answer, s).toBe(want);
    }
    expect([...seen].sort()).toEqual(['acceptance revoked by phone', 'against acceptor', 'against proposer', 'offer complete', 'offer revoked after posting', 'offer revoked by phone']);
    expect(verdicts.size).toBe(2);
  });
});

// ---------------------------------------------------------------- c7: rules of acceptance

describe('L02 examiner probe: rules of acceptance (c7)', () => {
  it('mcq-acceptance-valid: silence, a qualified reply, a stranger, an unsent letter, rewards and the prescribed manner', () => {
    probeCaseMcq(
      'L02.mcq-acceptance-valid',
      [
        [/"I offer you .+ If I do not hear from you by .+, I shall take it that you accept\." .+ does not reply\./, 'silence', 'No: silence does not amount to acceptance, and the proposer cannot make it so.'],
        [/"I accept, but delivery must be free at my godown\."/, 'new term', 'No: the reply adds a new term, so it is a counter-offer, not an acceptance.'],
        [/a neighbour of .+, hears of the offer and writes .+ accepting it/, 'stranger', 'No: only the person to whom an offer is made can accept it.'],
        [/leaves it on the desk and never sends it/, 'unsent', 'No: a decision to accept that is never communicated is not an acceptance.'],
        [
          /who has not heard of the reward, finds the bag/,
          'reward unknown',
          (t: string) => {
            const who = /\. (\S+), who has not heard of the reward/.exec(t)?.[1];
            return `No: ${who} could not accept an offer that ${who} did not know of when doing the act.`;
          },
        ],
        [/reads the notice, finds the bag and returns it/, 'reward known', 'Yes: performing the conditions of a general offer, knowing of it, is acceptance (Section 8).'],
        [
          /asks that any acceptance be sent by registered post\. .+ says nothing for three weeks/,
          'manner',
          (t: string) => {
            const p = /^(\S+) offers to sell/.exec(t)?.[1];
            return `Yes: ${p} did not insist on the prescribed manner within a reasonable time, so ${p} has accepted the acceptance (Section 7).`;
          },
        ],
      ],
      (q) => {
        // Only the right option reaches the right verdict (yes or no).
        const verdict = answerText(q).slice(0, 3);
        for (const o of q.options) if (o.id !== q.answer) expect(o.text.slice(0, 3)).not.toBe(verdict);
      },
    );
  });

  it('tf-acceptance: the rules of acceptance under Sections 6, 7 and 8, with no clumsy possessives', () => {
    probeTf(
      'L02.tf-acceptance',
      [
        [/"If I do not hear from you within a week, I shall take it that you accept\." .+ silence for a week is an acceptance\.$/, 'silence', false],
        [/asks for acceptance by registered post.* does not insist on registered post within a reasonable time .* is bound\.$/, 's.7 manner', true],
        [/"if the price is cut to ₹ [\d,]+" is not an acceptance, because an acceptance must be absolute and unqualified\.$/, 's.7 absolute', true],
        [/overheard .+ offering .+\. .+ can accept the offer and hold .+ to it\.$/, 'stranger', false],
        [/reads .+ notice of a reward .+ and then returns the parcel\. .+ has accepted the offer without any separate notice of acceptance\.$/, 's.8', true],
        [/wrote a letter accepting .+ but never sent it\. A contract arose when/, 'unsent', false],
        [/can accept .+ offer after the time fixed for acceptance has passed/, 's.6(2)', false],
        [/Once .+ notice revoking the offer reaches .+, .+ can no longer accept it\.$/, 'revoked', true],
      ],
      (q) => expect(statement(q)).not.toMatch(/s’s /),
    );
  });
});

// ---------------------------------------------------------------- learner text and coverage

describe('L02 examiner probe: learner text and coverage', () => {
  it('no source, case report, superseded code or clumsy possessive in any template text, seeds 1000 to 1100', () => {
    for (const t of templates) {
      for (let seed = 1000; seed <= 1100; seed++) {
        const q = build<Question>(t.id, seed);
        for (const s of visibleStrings(q)) {
          expect(s).not.toMatch(/study material|the book|chapter|page \d|\bv\.? |AIR \d|SCC|Penal Code|IPC/);
          expect(s).not.toMatch(/s’s\b/);
        }
      }
    }
  });

  it('every template was probed', () => {
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).sort());
  });
});
