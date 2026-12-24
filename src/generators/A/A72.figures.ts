/** A72 figure templates: shares that underwriters must take up, commission, and what is settled in cash. Each `check` works from the printed question. */
import type { McqQuestion } from '@/content/types';
import { COMMISSION_CAP, partLiability, underwrite, underwritingCommission } from '@/engine/accounting/underwriting';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, percents, readNumber, rupees, sum } from '../C/costing.shared';
import type { Rng } from '../rng';
import { BY_GROSS, BY_LEFT, COMPANY_FIRST, EXCESS, FIRM_ALL, FIRM_OWN, jointTable, pickCompany, pickJoint, pickJointByLeft, pickUnderwriters, twoMarks, whole, type Joint } from './A72.shared';

/** The rows of the printed table as numbers: underwritten, marked, firm. */
const rowsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readNumber));
const asked = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).findIndex((r) => q.prompt.text.includes(`must ${r[0]} `));
const price = (rng: Rng) => rng.pick([[10, 2], [10, 5], [10, 10], [10, 15], [100, 20], [100, 25], [100, 50]] as const);
const worth = (face: number, premium: number) => `${rupees(face)} each at a premium of ${rupees(premium)}`;

// ---------------------------------------------------------------- c6: commission

const commission = figureTemplate({
  id: 'A72.commission-of-the-underwriter',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const issue = rng.step(1_00_000, 5_00_000, 50_000);
    const part = rng.pick([40, 50, 60, 70, 80]);
    const [face, premium] = price(rng);
    const r = rng.pick([2, 3, 4, 5]);
    const gross = (issue * part) / 100;
    const taken = 1000 * rng.int(3, Math.round(gross / 5000));
    const answer = underwritingCommission(gross, face + premium, r);
    return {
      text: `${pickCompany(rng)} issues ${count(issue)} shares of ${worth(face, premium)}. ${pickUnderwriters(rng, 1)[0]} underwrites ${part}% of the issue at a commission of ${r}%. In the end it has to take up ${count(taken)} shares. How much commission has it earned?`,
      conventions: ['Commission is worked on the issue price, and is within the limits of the law and the articles.'],
      hints: ['What is the commission paid for: the risk, or the shares taken up?'],
      working: [
        { title: 'Shares underwritten', text: `${count(issue)} × ${part}% = ${count(gross)}` },
        { title: 'Issue price', text: `${rupees(face)} + ${rupees(premium)} = ${rupees(face + premium)}` },
        { title: 'Commission', text: `${count(gross)} × ${rupees(face + premium)} × ${r}% = ${rupees(answer)}` },
      ],
      explanation: 'The commission pays for the promise to take up shares. It is earned on every share underwritten, even if the public takes them all.',
      answer,
      errors: [
        err(underwritingCommission(gross, face, r), 'Worked the commission on the face value.', 'The rate applies to the price at which the shares are issued, with the premium.', true),
        err(underwritingCommission(issue, face + premium, r), 'Took the whole issue.', `Only ${part}% of it was underwritten.`),
        err(underwritingCommission(taken, face + premium, r), 'Took only the shares that had to be taken up.', 'The commission is for the risk on all shares underwritten.'),
        err(underwritingCommission(gross - taken, face + premium, r), 'Left out the shares that had to be taken up.', 'The commission covers them as well: they are part of the promise.'),
      ],
    };
  },
  check: (q) => {
    const [part = NaN, r = NaN] = percents(q);
    const [face = NaN, premium = NaN] = amounts(q);
    return (((grab(q, /issues ([\d,]+) shares/) * part) / 100) * (face + premium) * r) / 100;
  },
});

const cap = figureTemplate({
  id: 'A72.highest-commission-allowed',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const debentures = rng.bool();
    const [face, premium] = debentures ? ([100, rng.pick([5, 10, 20])] as const) : price(rng);
    const limit = debentures ? COMMISSION_CAP.debentures : COMMISSION_CAP.shares;
    const articles = rng.pick(debentures ? [2, 3, 4] : [3, 4, 6, 7]);
    const n = rng.step(20_000, 2_00_000, 10_000);
    const rate = Math.min(limit, articles);
    const what = debentures ? 'debentures' : 'shares';
    const answer = underwritingCommission(n, face + premium, rate);
    const other = Math.max(limit, articles);
    return {
      text: `${pickCompany(rng)} offers ${count(n)} ${what} of ${worth(face, premium)} to the public, and the whole issue is underwritten. The articles allow a commission of up to ${articles}% on ${what}. What is the highest commission that the company may lawfully pay?`,
      conventions: ['Use the limits of the Companies (Prospectus and Allotment of Securities) Rules, 2014.'],
      hints: ['Two limits hold at once. Which is lower?'],
      working: [
        { title: 'Limit of the Rules', text: `${limit}% of the issue price for ${what}` },
        { title: 'Rate that holds', text: `The lower of ${limit}% and ${articles}% = ${rate}%` },
        { title: 'Commission', text: `${count(n)} × ${rupees(face + premium)} × ${rate}% = ${rupees(answer)}` },
      ],
      explanation: 'The commission may not go above the rate in the Rules or the rate in the articles, whichever is less. Both are measured on the issue price.',
      answer,
      errors: [
        err(underwritingCommission(n, face + premium, other), articles > limit ? 'Took the rate in the articles.' : 'Took the rate in the Rules.', articles > limit ? 'The articles cannot allow more than the Rules do.' : 'The company’s own articles set a lower limit, and that binds it.', true),
        err(underwritingCommission(n, face, rate), 'Worked on the face value.', 'The limit is a percentage of the price at which the securities are issued.'),
        err(underwritingCommission(n, face + premium, debentures ? COMMISSION_CAP.shares : COMMISSION_CAP.debentures), debentures ? 'Used the limit for shares.' : 'Used the limit for debentures.', 'The Rules set 5% for shares and 2.5% for debentures.'),
        err(underwritingCommission(n, face, other), 'Used the higher rate and the face value.', 'The lower rate holds, and it is worked on the issue price.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, premium = NaN] = amounts(q);
    const legal = /\d debentures of/.test(q.prompt.text) ? 2.5 : 5;
    return (grab(q, /offers ([\d,]+)/) * (face + premium) * Math.min(legal, percents(q)[0] as number)) / 100;
  },
});

const subUnderwriting = figureTemplate({
  id: 'A72.what-the-principal-underwriter-keeps',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const gross = rng.step(1_00_000, 4_00_000, 20_000);
    const [face, premium] = price(rng);
    const p = face + premium;
    const r = rng.pick([2, 3, 4]);
    const extra = 1;
    const part = rng.pick([25, 40, 60]);
    const handed = (gross * part) / 100;
    const [a, b] = pickUnderwriters(rng, 2);
    const answer = underwritingCommission(gross, p, r + extra) - underwritingCommission(handed, p, r);
    return {
      text: `${a} underwrites ${count(gross)} shares of ${worth(face, premium)}. The company pays it a commission of ${r}%, and an over-riding commission of ${extra}% on all the shares it underwrites. ${a} has ${part}% of its shares sub-underwritten by ${b}, to whom it pays ${r}% on them. How much is left for ${a}?`,
      conventions: ['All commission is worked on the issue price.'],
      hints: ['What does the company pay, and to whom? What is passed on?'],
      working: [
        { title: 'Received from the company', text: `${count(gross)} × ${rupees(p)} × ${r + extra}% = ${rupees(underwritingCommission(gross, p, r + extra))}` },
        { title: 'Paid to the sub-underwriter', text: `${count(handed)} × ${rupees(p)} × ${r}% = ${rupees(underwritingCommission(handed, p, r))}` },
        { title: 'Left', text: `${rupees(answer)}` },
      ],
      explanation: 'The company deals only with the principal underwriter. The over-riding commission stays with it as pay for arranging the sub-underwriting.',
      answer,
      errors: [
        err(underwritingCommission(gross - handed, p, r + extra), 'Passed on the over-riding commission as well.', `${b} gets ${r}% on its shares. The extra ${extra}% stays with ${a}.`, true),
        err(underwritingCommission(gross - handed, p, r), 'Left out the over-riding commission.', 'It is paid on all the shares underwritten.'),
        err(underwritingCommission(gross, p, r + extra), 'Left out what is paid to the sub-underwriter.', `${a} pays it out of its own commission.`),
        err(underwritingCommission(gross, face, r + extra) - underwritingCommission(handed, face, r), 'Worked on the face value.', 'The commission is a percentage of the issue price.'),
        err(underwritingCommission(gross, p, r) - underwritingCommission(handed, p, extra), 'Exchanged the two rates.', 'The company pays both rates on all shares, and only the first is passed on.'),
      ],
    };
  },
  check: (q) => {
    const [r = NaN, extra = NaN, part = NaN] = percents(q);
    const [face = NaN, premium = NaN] = amounts(q);
    return (grab(q, /underwrites ([\d,]+) shares/) * (face + premium) * (r + extra - (part * r) / 100)) / 100;
  },
});

// ---------------------------------------------------------------- c2: marked and unmarked applications

const soleFull = figureTemplate({
  id: 'A72.sole-underwriter-of-the-whole-issue',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const issue = rng.step(1_00_000, 5_00_000, 20_000);
    const received = 500 * Math.round((issue * (0.6 + 0.3 * rng.next())) / 500);
    const marked = 500 * Math.round((received * (0.35 + 0.5 * rng.next())) / 500);
    const [who] = pickUnderwriters(rng, 1);
    return {
      text: `An issue of ${count(issue)} shares is underwritten in full by ${who} alone. Applications arrive for ${count(received)} shares, and ${count(marked)} of these bear the stamp of ${who}. How many shares must ${who} take up?`,
      hints: ['Nobody else could claim credit for an application here.'],
      working: [{ title: 'Not subscribed', text: `${count(issue)} − ${count(received)} = ${count(issue - received)}` }],
      explanation: 'With one underwriter for the whole issue, the stamp makes no difference. Every application reduces its liability.',
      answer: issue - received,
      errors: [
        err(issue - marked, 'Gave credit only for the marked applications.', 'A sole underwriter of the whole issue has credit for all applications.', true),
        err(received - marked, 'Took the unmarked applications as the liability.', 'Those shares have been applied for, so nobody needs to take them up.'),
        err(issue - received + (received - marked) / 2, 'Gave credit for only half of the unmarked applications.', 'There is no other underwriter with whom to share them.'),
        err(marked, 'Took the marked applications as the liability.', 'They are applications from the public, brought in by the underwriter.'),
        err(((issue - received) * marked) / received, 'Took a part of the unsold shares, in step with the marked applications.', 'One firm underwrote the whole issue, so it answers for all shares that are left.'),
        err(((issue - received) * received) / issue, 'Took a part of the unsold shares, in step with the applications received.', 'All the shares that are left fall to the only underwriter.'),
      ],
    };
  },
  check: (q) => grab(q, /issue of ([\d,]+)/) - grab(q, /arrive for ([\d,]+)/),
});

const pickIndex = (rng: Rng, j: Joint, ok: (i: number) => boolean = () => true) => {
  const all = [0, 1, 2].filter(ok);
  return all.length > 0 ? rng.pick(all) : -1;
};
const arrive = (j: Joint) => `An issue of ${count(j.issue)} shares is underwritten in full as shown. Applications arrive for ${count(j.received)} shares in all`;

const creditForUnmarked = figureTemplate({
  id: 'A72.credit-for-unmarked-applications',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const j = pickJoint(rng);
    const i = pickIndex(rng, j);
    const u = j.us[i]!;
    const name = j.names[i]!;
    const answer = (j.pool * u.gross) / j.issue;
    const marked = sum(j.us.map((x) => x.marked));
    if (!whole(answer)) return null;
    return {
      text: `${arrive(j)}. How many of the unmarked applications are credited to ${name}?`,
      tables: [jointTable(j)],
      conventions: [BY_GROSS],
      hints: ['First find how many applications bear no stamp.'],
      working: [
        { title: 'Unmarked', text: `${count(j.received)} − ${count(marked)} = ${count(j.pool)}` },
        { title: `Credit of ${name}`, text: `${count(j.pool)} × ${count(u.gross)} ÷ ${count(j.issue)} = ${count(answer)}` },
      ],
      explanation: 'An application without a stamp was brought in by nobody in particular. So all underwriters have credit for it, in the ratio agreed.',
      answer,
      errors: [
        err(j.pool / 3, 'Shared them equally.', 'The three did not underwrite the same number of shares.', true),
        err((j.pool * u.marked) / marked, 'Shared them in the ratio of marked applications.', 'The ratio stated is that of the shares underwritten.'),
        err((j.received * u.gross) / j.issue, 'Shared all applications, marked ones too.', 'A marked application is credited to the underwriter whose stamp it bears.'),
        err(j.pool, 'Gave the credit for all of them to one underwriter.', 'It is shared by the three.'),
        err(((j.issue - marked) * u.gross) / j.issue, 'Shared the part of the issue that is not marked.', 'Some of those shares were not applied for at all.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const rows = rowsOf(q);
    const i = (q.prompt.tables?.[0]?.rows ?? []).findIndex((r) => q.prompt.text.endsWith(`credited to ${r[0]}?`));
    const pool = grab(q, /arrive for ([\d,]+)/) - sum(rows.map((r) => r[1] as number));
    return (pool * (rows[i]?.[0] as number)) / sum(rows.map((r) => r[0] as number));
  },
});

// ---------------------------------------------------------------- c3: joint underwriters

const jointPlain = figureTemplate({
  id: 'A72.liability-of-a-joint-underwriter',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const j = pickJoint(rng);
    const lines = underwrite(j.us, { received: j.received });
    if (lines.some((l) => l.before <= 500 || !whole(l.before))) return null;
    const i = pickIndex(rng, j);
    const [u, l, name] = [j.us[i]!, lines[i]!, j.names[i]!];
    const missing = j.issue - j.received;
    return {
      text: `${arrive(j)}. How many shares must ${name} take up?`,
      tables: [jointTable(j)],
      conventions: [BY_GROSS],
      hints: ['Shares underwritten, less two credits.'],
      working: [
        { title: 'Unmarked', text: `${count(j.received)} − ${count(sum(j.us.map((x) => x.marked)))} = ${count(j.pool)}` },
        { title: `Credit of ${name}`, text: `Marked ${count(u.marked)}, unmarked ${count(l.unmarked)}` },
        { title: 'To take up', text: `${count(u.gross)} − ${count(u.marked)} − ${count(l.unmarked)} = ${count(l.contract)}` },
      ],
      explanation: `The three together take up the ${count(missing)} shares that the public left.`,
      answer: l.contract,
      errors: [
        err((missing * u.gross) / j.issue, 'Shared the unsubscribed shares by the ratio underwritten.', 'That gives no reward for bringing in marked applications.', true),
        err(u.gross - u.marked, 'Left out the credit for unmarked applications.', 'Each underwriter has its share of these.'),
        err(u.gross - u.marked - j.pool / 3 > 0 ? u.gross - u.marked - j.pool / 3 : missing / 3, 'Shared the unmarked applications equally.', 'The ratio stated is that of the shares underwritten.'),
        err(missing / 3, 'Shared the unsubscribed shares equally.', 'Each one answers for what it underwrote.'),
        err(missing, 'Charged one underwriter with all unsubscribed shares.', 'The other two answer for their own parts.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const rows = rowsOf(q);
    const [g = NaN, m = NaN] = rows[asked(q)] ?? [];
    return g - m - ((grab(q, /arrive for ([\d,]+)/) - sum(rows.map((r) => r[1] as number))) * g) / sum(rows.map((r) => r[0] as number));
  },
});

const jointByLeft = figureTemplate({
  id: 'A72.unmarked-shared-by-what-is-left',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const j = pickJointByLeft(rng);
    const lines = underwrite(j.us, { received: j.received, shareBy: 'gross less marked' });
    const byGross = underwrite(j.us, { received: j.received });
    const i = pickIndex(rng, j);
    const [u, l, name] = [j.us[i]!, lines[i]!, j.names[i]!];
    if (!whole(...lines.map((x) => x.contract)) || Math.abs(l.contract - byGross[i]!.contract) < 60) return null;
    const left = j.us.map((x) => x.gross - x.marked);
    return {
      text: `${arrive(j)}. How many shares must ${name} take up?`,
      tables: [jointTable(j)],
      conventions: [BY_LEFT],
      hints: ['Read the note on the ratio before you share anything.'],
      working: [
        { title: 'Unmarked', text: `${count(j.received)} − ${count(sum(j.us.map((x) => x.marked)))} = ${count(j.pool)}` },
        { title: 'Ratio', text: left.map((x) => count(x)).join(' : ') },
        { title: 'To take up', text: `${count(left[i]!)} − ${count(j.pool)} × ${count(left[i]!)} ÷ ${count(sum(left))} = ${count(l.contract)}` },
      ],
      explanation: 'On this basis the credit follows what each one still has to place after its marked applications.',
      answer: l.contract,
      errors: [
        err(byGross[i]!.contract > 0 ? byGross[i]!.contract : left[i]!, byGross[i]!.contract > 0 ? 'Shared the unmarked applications by the shares underwritten.' : 'Left out the unmarked applications.', 'The agreement takes the shares underwritten less marked applications as the ratio.', true),
        err(left[i]!, 'Left out the credit for unmarked applications.', 'Each underwriter has a share of these.'),
        err((j.pool * left[i]!) / sum(left), 'Gave the credit for unmarked applications as the liability.', 'The credit is deducted from what is left.'),
        err(((j.issue - j.received) * u.gross) / j.issue, 'Shared the unsubscribed shares by the shares underwritten.', 'Marked applications must be credited to those who brought them in.'),
        err((j.issue - j.received) / 3, 'Shared the unsubscribed shares equally.', 'Each one answers for its own part.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const left = rowsOf(q).map((r) => (r[0] as number) - (r[1] as number));
    return ((grab(q, /issue of ([\d,]+)/) - grab(q, /arrive for ([\d,]+)/)) * (left[asked(q)] as number)) / sum(left);
  },
});

const jointExcess = figureTemplate({
  id: 'A72.excess-credit-passed-to-the-others',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const j = pickJoint(rng, { over: true });
    const lines = underwrite(j.us, { received: j.received });
    const over = lines.filter((l) => l.before < 0);
    if (over.length !== 1 || lines.some((l) => l.before >= 0 && l.contract <= 0) || !whole(...lines.filter((l) => l.contract > 0).map((l) => l.contract))) return null;
    const i = pickIndex(rng, j, (k) => lines[k]!.contract > 0);
    const [u, l, name] = [j.us[i]!, lines[i]!, j.names[i]!];
    const excess = -over[0]!.before;
    const others = lines.filter((x) => x.before > 0);
    const base = sum(others.map((x) => x.gross));
    return {
      text: `${arrive(j)}. How many shares must ${name} take up?`,
      tables: [jointTable(j)],
      conventions: [BY_GROSS, EXCESS],
      hints: ['Work the row of every underwriter first. Is one of them below zero?'],
      working: [
        { title: 'Before the excess', text: j.names.map((n, k) => `${n}: ${lines[k]!.before < 0 ? `−${count(-lines[k]!.before)}` : count(lines[k]!.before)}`).join('. ') },
        { title: `Share of the excess for ${name}`, text: `${count(excess)} × ${count(u.gross)} ÷ ${count(base)} = ${count((excess * u.gross) / base)}` },
        { title: 'To take up', text: `${count(l.before)} − ${count((excess * u.gross) / base)} = ${count(l.contract)}` },
      ],
      explanation: 'One underwriter brought in more than it had promised. The excess helps the others, so the three together take up just what the public left.',
      answer: l.contract,
      errors: [
        err(l.before, 'Left out the excess of the other underwriter.', 'The three would then take up more shares than are left.', true),
        err(l.before - excess / 2, 'Shared the excess equally.', 'It is passed on in the ratio of the shares underwritten.'),
        err(l.before - (excess * u.gross) / j.issue, 'Kept a part of the excess for the underwriter who has it.', 'That underwriter needs no more credit. Only the other two share it.'),
        err(l.before - excess, 'Gave the whole excess to one underwriter.', 'Two underwriters still have shares to take up.'),
        err(((j.issue - j.received) * u.gross) / base, 'Shared the unsubscribed shares by the shares underwritten.', 'Each must first have credit for its own marked applications.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const rows = rowsOf(q);
    const total = sum(rows.map((r) => r[0] as number));
    const pool = grab(q, /arrive for ([\d,]+)/) - sum(rows.map((r) => r[1] as number));
    const before = rows.map((r) => (r[0] as number) - (r[1] as number) - (pool * (r[0] as number)) / total);
    const [excess, base] = [-sum(before.filter((x) => x < 0)), sum(rows.filter((_, k) => (before[k] as number) > 0).map((r) => r[0] as number))];
    return (before[asked(q)] as number) - (excess * (rows[asked(q)]?.[0] as number)) / base;
  },
});

// ---------------------------------------------------------------- c5: firm underwriting

const firmQuestion = (own: boolean) =>
  figureTemplate({
    id: own ? 'A72.firm-shares-credited-to-their-taker' : 'A72.firm-shares-credited-to-all',
    conceptId: 'c5',
    difficulty: 'complex',
    format: COUNT,
    build(rng) {
      const j = pickJoint(rng, { firm: true });
      const [mine, theirs] = (own ? (['own', 'all'] as const) : (['all', 'own'] as const)).map((firmCredit) => underwrite(j.us, { received: j.received, firmCredit }));
      if (!mine || !theirs || mine.some((l) => l.before <= 0 || !whole(l.before)) || theirs.some((l) => l.before <= 0 || !whole(l.before))) return null;
      const i = pickIndex(rng, j, (k) => Math.abs(mine[k]!.total - theirs[k]!.total) >= 100);
      if (i < 0) return null;
      const [u, l, name] = [j.us[i]!, mine[i]!, j.names[i]!];
      const shared = own ? j.pool : j.pool + sum(j.us.map((x) => x.firm));
      return {
        text: `${arrive(j)}, with the shares that the underwriters take firm. Counting these, how many shares must ${name} take up in all?`,
        tables: [jointTable(j)],
        conventions: [own ? FIRM_OWN : FIRM_ALL, BY_GROSS],
        hints: ['Find the liability under the contract first. The firm shares come on top.'],
        working: [
          { title: own ? 'Unmarked' : 'Unmarked, with all firm shares', text: `${count(j.received)} − ${count(j.received - shared)} = ${count(shared)}` },
          { title: `Contract liability of ${name}`, text: `${count(u.gross)} − ${count(u.marked)}${own ? ` − ${count(u.firm)}` : ''} − ${count(l.unmarked)} = ${count(l.contract)}` },
          { title: 'With the firm shares', text: `${count(l.contract)} + ${count(u.firm)} = ${count(l.total)}` },
        ],
        explanation: own
          ? 'The taker gets the credit for its firm shares, and then takes those shares as well.'
          : 'All three share the credit for the firm shares, but each one still takes its own firm shares in full.',
        answer: l.total,
        errors: [
          err(l.contract, 'Left out the firm shares.', 'They are taken whatever happens, on top of the liability under the contract.', true),
          err(theirs[i]!.total, own ? 'Shared the credit for firm shares among all.' : 'Gave the credit for firm shares to the taker alone.', own ? 'The question gives this credit to the underwriter who takes the shares.' : 'The question shares this credit like that for unmarked applications.'),
          err(theirs[i]!.contract, 'Shared the credit in another way than stated, and left out the firm shares.', 'Read the note on firm shares, and add them at the end.'),
          err(u.gross - u.marked + (own ? 0 : u.firm), 'Left out the credit for unmarked applications.', 'Each underwriter has its share of these.'),
          err(l.contract + 2 * u.firm, 'Added the firm shares twice.', 'They are taken up once.'),
        ],
      };
    },
    check: (q) => {
      const rows = rowsOf(q);
      const col = (k: number) => sum(rows.map((r) => r[k] as number));
      const [g = NaN, m = NaN, f = NaN] = rows[asked(q)] ?? [];
      const pool = grab(q, /arrive for ([\d,]+)/) - col(1) - (own ? col(2) : 0);
      return g - m - (own ? f : 0) - (pool * g) / col(0) + f;
    },
  });
const [firmOwn, firmAll] = [firmQuestion(true), firmQuestion(false)];

/** One underwriter for a part of the issue. The unsubscribed shares or its own shortfall may set the limit. */
const pickPart = (rng: Rng) => {
  const issue = rng.step(1_00_000, 4_00_000, 20_000);
  const part = rng.pick([50, 60, 70, 75, 80]);
  const gross = (issue * part) / 100;
  const marked = 500 * Math.round((gross * (0.5 + 0.35 * rng.next())) / 500);
  const unmarked = 500 * Math.round((issue * (0.05 + 0.4 * rng.next())) / 500);
  const received = marked + unmarked;
  return { issue, part, gross, marked, received, short: gross - marked, open: issue - received, answer: partLiability({ issue, gross, marked, received }) };
};

const abatement = figureTemplate({
  id: 'A72.firm-shares-and-the-liability-of-a-part-underwriter',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = pickPart(rng);
    const counts = rng.bool();
    const firm = rng.step(2000, 20_000, 500);
    if (p.answer < 3000 || p.answer + firm > p.open || Math.abs(p.answer - firm) < 1000) return null;
    const answer = counts ? Math.max(p.answer, firm) : p.answer + firm;
    const [who] = pickUnderwriters(rng, 1);
    return {
      text: `${who} underwrites ${p.part}% of an issue of ${count(p.issue)} shares, and also agrees to take ${count(firm)} shares firm. The public applies for ${count(p.received)} shares, of which ${count(p.marked)} bear the stamp of ${who}. Under the agreement, the firm shares ${counts ? 'count towards' : 'do not reduce'} what ${who} is liable to take up under the contract. How many shares must ${who} take up in all?`,
      conventions: [COMPANY_FIRST, 'The applications of the public do not include the firm shares.'],
      hints: ['Find the liability under the contract first. Then read what the agreement says of firm shares.'],
      working: [
        { title: 'Liability under the contract', text: `${count(p.gross)} − ${count(p.marked)} = ${count(p.short)}; unsubscribed: ${count(p.open)}. The lower is ${count(p.answer)}` },
        { title: 'In all', text: counts ? `The higher of ${count(p.answer)} and ${count(firm)} = ${count(answer)}` : `${count(p.answer)} + ${count(firm)} = ${count(answer)}` },
      ],
      explanation: counts ? 'The firm shares are part of the performance of the contract, so only the larger number counts.' : 'The firm shares are a second promise. They are taken in addition to the liability under the contract.',
      answer,
      errors: [
        err(counts ? p.answer + firm : Math.max(p.answer, firm), counts ? 'Added the firm shares to the liability.' : 'Set the firm shares off against the liability.', counts ? 'The agreement lets them count towards it.' : 'The agreement does not allow this.', true),
        err(counts ? Math.min(p.answer, firm) : p.answer, counts ? 'Took the smaller of the two numbers.' : 'Left out the firm shares.', counts ? 'Both promises must be met, so the larger number holds.' : 'They must be taken whatever the public does.'),
        err(Math.abs(p.answer - firm), 'Deducted one number from the other.', 'The firm shares are taken up too.'),
        err(p.short === p.answer ? p.open + (counts ? 0 : firm) : p.short + (counts ? 0 : firm), p.short === p.answer ? 'Charged the underwriter with all unsubscribed shares.' : 'Took the shortfall of the underwriter, though fewer shares are left.', 'The liability is the lower of the underwriter’s own shortfall and the shares unsubscribed.'),
        err(p.gross - firm, 'Deducted the firm shares from the shares underwritten.', 'The applications decide how much is left to take up.'),
      ],
    };
  },
  check: (q) => {
    const [issue, firm, received, marked] = [/issue of ([\d,]+)/, /take ([\d,]+) shares firm/, /applies for ([\d,]+)/, /of which ([\d,]+)/].map((re) => grab(q, re)) as [number, number, number, number];
    const l = Math.min((issue * (percents(q)[0] as number)) / 100 - marked, issue - received);
    return q.prompt.text.includes('count towards') ? Math.max(l, firm) : l + firm;
  },
});

// ---------------------------------------------------------------- c4: a part of the issue

const solePart = figureTemplate({
  id: 'A72.sole-underwriter-of-a-part',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = pickPart(rng);
    if (p.answer < 3000 || Math.abs(p.short - p.open) < 2000) return null;
    const [who] = pickUnderwriters(rng, 1);
    const low = p.short < p.open;
    return {
      text: `${who} underwrites ${p.part}% of an issue of ${count(p.issue)} shares. Nobody underwrites the rest. Applications arrive for ${count(p.received)} shares, of which ${count(p.marked)} bear the stamp of ${who}. How many shares must ${who} take up?`,
      conventions: [COMPANY_FIRST],
      hints: ['Compare two numbers: what the underwriter is short of, and what the public left.'],
      working: [
        { title: 'Shortfall of the underwriter', text: `${count(p.issue)} × ${p.part}% − ${count(p.marked)} = ${count(p.short)}` },
        { title: 'Unsubscribed', text: `${count(p.issue)} − ${count(p.received)} = ${count(p.open)}` },
        { title: 'To take up', text: `The lower of the two: ${count(p.answer)}` },
      ],
      explanation: low ? 'More shares are left, but they fall in the part that nobody underwrote.' : 'The underwriter is short by more than this, but nobody can be made to take shares that have been sold.',
      answer: p.answer,
      errors: [
        err(low ? p.open : p.short, low ? 'Charged the underwriter with all unsubscribed shares.' : 'Took the shortfall of the underwriter.', low ? 'It answers only for its own part, which is short by less than that.' : 'Fewer shares than this are left.', true),
        err((p.open * p.part) / 100, `Took ${p.part}% of the unsubscribed shares.`, 'The liability is measured from the underwriter’s own marked applications, not by a share of what is left.'),
        err(p.gross - (p.received * p.part) / 100, `Gave credit for ${p.part}% of all applications.`, 'Credit is given for marked applications. The rest goes first to the part not underwritten.'),
        err(Math.abs(p.gross - p.received), 'Compared the shares underwritten with all applications.', 'The applications are for the whole issue, not for the part underwritten.'),
        err(Math.abs(p.short - p.open), 'Deducted one of the two numbers from the other.', 'The lower one is the answer.'),
      ],
    };
  },
  check: (q) => {
    const [issue, received, marked] = [/issue of ([\d,]+)/, /arrive for ([\d,]+)/, /of which ([\d,]+)/].map((re) => grab(q, re)) as [number, number, number];
    return Math.min((issue * (percents(q)[0] as number)) / 100 - marked, issue - received);
  },
});

const pickPartJoint = (rng: Rng) => {
  const j = pickJoint(rng);
  // The three underwrote ten parts; the company answers for two or more parts of its own.
  const own = rng.pick([0.25, 0.4, 0.5]) * j.issue;
  const unmarked = 500 * Math.round((own * (0.25 + 0.5 * rng.next())) / 500);
  const marked = sum(j.us.map((u) => u.marked));
  const issue = j.issue + own;
  const taken = sum(j.us.map((u) => u.gross - u.marked));
  return { ...j, issue, own, unmarked, received: marked + unmarked, marked, taken, left: own - unmarked };
};

const unissued = figureTemplate({
  id: 'A72.shares-that-remain-unissued',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const j = pickPartJoint(rng);
    if (!whole(j.issue, j.left)) return null;
    return {
      text: `${pickCompany(rng)} offers ${count(j.issue)} shares. Three firms underwrite a part of them as shown, and nobody the rest. Applications arrive for ${count(j.received)} shares in all. After the underwriters have taken up what they must, how many shares remain unissued?`,
      tables: [jointTable(j)],
      conventions: [COMPANY_FIRST],
      hints: ['Some of the shares belong to nobody’s promise.'],
      working: [
        { title: 'Taken up by the underwriters', text: `${j.us.map((u) => `${count(u.gross)} − ${count(u.marked)}`).join(' + ')} = ${count(j.taken)}` },
        { title: 'Remain', text: `${count(j.issue)} − ${count(j.received)} − ${count(j.taken)} = ${count(j.left)}` },
      ],
      explanation: `The part without an underwriter is ${count(j.own)} shares, and ${count(j.unmarked)} unmarked applications came for it. The rest cannot be issued.`,
      answer: j.left,
      errors: [
        err(j.own, 'Took the whole part that is not underwritten.', 'The unmarked applications have filled some of it.', true),
        err(j.issue - j.received, 'Left out what the underwriters take up.', 'They must place the shares they promised.'),
        err(0, 'Expected the underwriters to take all shares that are left.', 'They answer only for what they underwrote.'),
        err(j.taken, 'Gave the shares that the underwriters take up.', 'Those are issued to them.'),
        err(((j.issue - j.received) * j.own) / j.issue, 'Shared the unsubscribed shares by the size of the two parts.', 'Each part has its own applications, so each has its own shortfall.'),
        err(Math.abs(j.own - j.taken), 'Set the shares of the underwriters off against the part not underwritten.', 'They take up shares of their own part only.'),
      ].filter((e) => e.value !== 0),
    };
  },
  check: (q) => {
    const rows = rowsOf(q);
    const [gross, marked] = [0, 1].map((k) => sum(rows.map((r) => r[k] as number))) as [number, number];
    return grab(q, /offers ([\d,]+)/) - gross - (grab(q, /arrive for ([\d,]+)/) - marked);
  },
});

const cashOfIssue = figureTemplate({
  id: 'A72.cash-that-the-issue-brings-in',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPart(rng);
    const [face, premium] = price(rng);
    const at = face + premium;
    const r = rng.pick([2, 3, 4, 5]);
    if (p.answer < 3000 || Math.abs(p.short - p.open) < 2000) return null;
    const fee = underwritingCommission(p.gross, at, r);
    const answer = (p.received + p.answer) * at - fee;
    const [who] = pickUnderwriters(rng, 1);
    const low = p.short < p.open;
    return {
      text: `${pickCompany(rng)} offers ${count(p.issue)} shares of ${worth(face, premium)}, payable in full at once. ${who} underwrites ${p.part}% of the issue at a commission of ${r}% of the issue price. Applications arrive for ${count(p.received)} shares, of which ${count(p.marked)} are marked. ${who} takes up what it must, and its commission is settled. How much cash does the company have from the issue?`,
      conventions: [COMPANY_FIRST],
      hints: ['How many shares are issued in the end? On how many is commission paid?'],
      working: [
        { title: 'Taken up by the underwriter', text: `The lower of ${count(p.short)} (own shortfall) and ${count(p.open)} (unsubscribed) = ${count(p.answer)}` },
        { title: 'Shares issued', text: `${count(p.received)} + ${count(p.answer)} = ${count(p.received + p.answer)}, at ${rupees(at)}` },
        { title: 'Commission', text: `${count(p.gross)} × ${rupees(at)} × ${r}% = ${rupees(fee)}` },
        { title: 'Cash', text: `${rupees((p.received + p.answer) * at)} − ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: 'The company is paid for every share that finds a taker, and pays commission on every share that was underwritten.',
      answer,
      errors: [
        err((low ? p.issue : p.received + p.short) * at - fee, low ? 'Took the whole issue as subscribed.' : 'Let the underwriter take up more shares than were left.', low ? 'The part that nobody underwrote is not fully taken.' : 'The liability cannot be more than the shares unsubscribed.', true),
        err((p.received + p.answer) * at - underwritingCommission(p.answer, at, r), 'Paid commission only on the shares taken up.', 'It is due on all shares underwritten.'),
        err((p.received + p.answer) * at, 'Left out the commission.', 'It is paid out of the proceeds.'),
        err(p.received * at - fee, 'Left out the shares taken up by the underwriter.', 'The underwriter pays the full price for them.'),
        err((p.received + p.answer) * at - underwritingCommission(p.gross, face, r), 'Worked the commission on the face value.', 'The rate is on the issue price.'),
      ],
    };
  },
  check: (q) => {
    const [issue, received, marked] = [/offers ([\d,]+)/, /arrive for ([\d,]+)/, /of which ([\d,]+)/].map((re) => grab(q, re)) as [number, number, number];
    const [part = NaN, r = NaN] = percents(q).map((x) => x / 100);
    const at = sum(amounts(q).slice(0, 2));
    return at * (received + Math.min(issue * part - marked, issue - received) - issue * part * r);
  },
});

// ---------------------------------------------------------------- c7: settlement

const settlement = figureTemplate({
  id: 'A72.cash-paid-by-the-underwriter',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const gross = rng.step(40_000, 2_00_000, 10_000);
    const [face, premium] = price(rng);
    const at = face + premium;
    const r = rng.pick([2, 3, 4, 5]);
    const taken = 500 * Math.round((gross * (0.15 + 0.25 * rng.next())) / 500);
    const fee = underwritingCommission(gross, at, r);
    const answer = taken * at - fee;
    const [who] = pickUnderwriters(rng, 1);
    if (answer < fee / 5) return null;
    return {
      text: `${who} underwrote ${count(gross)} shares of ${worth(face, premium)} for a commission of ${r}% of the issue price. It has to take up ${count(taken)} shares, on which the full price is due at once. The commission is set off. How much does ${who} pay to the company?`,
      hints: ['Write the account of the underwriter: the shares on one side, the commission on the other.'],
      working: [
        { title: 'Due for the shares', text: `${count(taken)} × ${rupees(at)} = ${rupees(taken * at)}` },
        { title: 'Commission', text: `${count(gross)} × ${rupees(at)} × ${r}% = ${rupees(fee)}` },
        { title: 'Paid', text: `${rupees(taken * at)} − ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: 'The underwriter’s account is debited with the price of the shares and credited with the commission. The balance is settled in cash.',
      answer,
      errors: [
        err(taken * at - underwritingCommission(taken, at, r), 'Worked the commission on the shares taken up.', 'It is earned on all shares underwritten.', true),
        err(taken * at, 'Left out the commission.', 'The question sets it off.'),
        err(taken * at + fee, 'Added the commission.', 'The company owes it to the underwriter, so it lowers the payment.'),
        err(taken * face - underwritingCommission(gross, face, r), 'Left out the premium.', 'An underwriter pays the same price as the public.'),
        err(taken * at - underwritingCommission(gross, face, r), 'Worked the commission on the face value.', 'The rate is on the issue price.'),
      ],
    };
  },
  check: (q) => {
    const at = sum(amounts(q).slice(0, 2));
    return at * (grab(q, /take up ([\d,]+)/) - (grab(q, /underwrote ([\d,]+)/) * (percents(q)[0] as number)) / 100);
  },
});

export const figureTemplates: Template[] = [
  commission, soleFull, creditForUnmarked,
  cap, jointPlain, jointByLeft, solePart, unissued, abatement, settlement,
  subUnderwriting, jointExcess, firmOwn, firmAll, cashOfIssue,
].map(twoMarks);
