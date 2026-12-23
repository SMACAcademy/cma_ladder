/** L22 questions built from printed facts: where to sue, which court can pass a sentence, and the next forum on appeal. */
import type { CommonError } from '@/content/types';
import { rich, table } from '@/content/rich';
import { PEOPLE, err } from './L21.kit';
import { custom } from './L22.shared';

// ---------------------------------------------------------------- c2: where to sue

const CITIES = ['Nashik', 'Madurai', 'Rajkot', 'Cuttack', 'Udaipur', 'Hubballi', 'Kozhikode', 'Jabalpur', 'Varanasi', 'Amritsar'] as const;

type Claim = 'land' | 'price' | 'harm';

/** The words of each claim, the label of its third place, and the places where a suit lies. */
const CLAIMS: Record<Claim, { say: (p: string, q: string) => string; third: string; rule: string }> = {
  land: { say: (p, q) => `${p} wants to recover a plot of land from ${q}.`, third: 'Plot of land lies in', rule: 'A suit for land is filed where the land lies, wherever the parties live.' },
  price: { say: (p, q) => `${p} sold machines to ${q} and wants to recover the unpaid price.`, third: 'Contract was made, and the price was payable, in', rule: 'A suit on a contract is filed where the defendant lives or where the cause of action arose.' },
  harm: { say: (p, q) => `${q} carelessly damaged goods belonging to ${p}, who wants compensation.`, third: 'Goods were damaged in', rule: 'A suit for damage to goods is filed where the damage was done or where the defendant lives.' },
};

export const placeOfSuit = custom(
  'mcq-place-of-suit',
  'c2',
  'complex',
  (rng) => {
    const claim = rng.pick<Claim>(['land', 'price', 'harm']);
    const [p, q] = rng.shuffle(PEOPLE) as [string, string];
    const [home, there, spot] = rng.shuffle(CITIES) as [string, string, string];
    const c = CLAIMS[claim];
    const only = (x: string) => `${x} only`;
    const two = (x: string, y: string) => `${x} or ${y}`;
    const right = claim === 'land' ? only(spot) : two(there, spot);
    const errors: CommonError<string>[] =
      claim === 'land'
        ? [
            err(only(there), 'Followed the defendant.', 'For land, the place of the land decides.', true),
            err(two(there, spot), 'Gave a choice that exists for other claims.', 'A suit to recover land lies only where the land is.'),
            err(only(home), 'Followed the plaintiff.', 'The plaintiff’s home does not decide the court.'),
            err(two(home, spot), 'Added the plaintiff’s home.', 'The plaintiff’s home does not decide the court.'),
          ]
        : [
            err(only(home), 'Followed the plaintiff.', 'The plaintiff’s home does not decide the court.', true),
            err(only(there), 'Forgot the place where the cause of action arose.', c.rule),
            err(only(spot), 'Forgot the place where the defendant lives.', c.rule),
            err(two(home, there), 'Allowed the home of either party.', 'Only the defendant’s home counts, along with the place of the cause of action.'),
            err(two(home, spot), 'Took the plaintiff’s home for the defendant’s.', c.rule),
          ];
    return {
      prompt: rich(`${c.say(p, q)} In which place can the suit be filed?`, [table(['Fact', 'Place'], [[`${p} lives in`, home], [`${q} lives in`, there], [c.third, spot]])]),
      conventions: ['Go by territory alone. The parties have not agreed on any court, and the money value is within the power of every court named.'],
      hints: ['Is the claim about land, or against a person?', 'Whose home matters: that of the person suing or of the person sued?'],
      working: [{ title: 'The rule', text: c.rule }, { title: 'On these facts', text: `${right}.` }],
      explanation: `${right}. ${c.rule}`,
      correct: right,
      errors,
    };
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [, defendant, spot] = rows.map((r) => r[1]);
    if (rows[2]?.[0]?.startsWith('Plot of land')) return `${spot} only`;
    return `${defendant} or ${spot}`;
  },
);

// ---------------------------------------------------------------- c3: the lowest court that can pass the sentence

const COURTS = ['Judicial Magistrate of the second class', 'Judicial Magistrate of the first class', 'Chief Judicial Magistrate', 'Court of Session'] as const;
/** Section 23 of the Bharatiya Nagarik Suraksha Sanhita, 2023: the longest term each Magistrate may give, in months. */
const LIMIT_MONTHS = [12, 36, 84, Infinity] as const;
const LIMIT_WORDS = ['one year', 'three years', 'seven years'] as const;

const termText = (m: number) => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  const parts = [y > 0 ? `${y} ${y === 1 ? 'year' : 'years'}` : '', r > 0 ? `${r} months` : ''].filter((x) => x !== '');
  return parts.join(' and ');
};

export const lowestCourt = custom(
  'mcq-lowest-criminal-court',
  'c3',
  'complex',
  (rng) => {
    const right = rng.int(0, 3);
    const months = rng.pick([[6, 8, 9, 10, 12], [15, 18, 24, 30, 36], [42, 48, 60, 72, 84], [90, 96, 108, 120]][right] ?? [12]);
    const who = rng.pick(PEOPLE);
    const key = right === 3 ? 2 : right === 0 ? 1 : rng.pick([right - 1, right + 1]);
    return {
      prompt: { text: `${who} is found guilty of an offence. Imprisonment for ${termText(months)} is thought to be the right sentence. Which is the lowest court that has the power to pass it?` },
      conventions: ['The law allows that term for the offence. Go by the length of imprisonment alone and leave out fines and community service.'],
      hints: ['The limits are one, three and seven years for the three ranks of Magistrate.', 'A term equal to the limit is within the power.'],
      working: [
        { title: 'Limits', text: 'Second class: one year. First class: three years. Chief Judicial Magistrate: seven years. Court of Session: any sentence the law allows.' },
        { title: 'This sentence', text: `${termText(months)} first comes within the power of the ${COURTS[right]}.` },
      ],
      explanation: `${COURTS[right]}. ${right === 0 ? `${termText(months)} is within the limit of one year for the lowest rank.` : `The next court below stops at ${LIMIT_WORDS[right - 1]}.`}`,
      correct: COURTS[right] ?? '',
      errors: COURTS.flatMap((c, i) =>
        i === right
          ? []
          : [err<string>(c, i < right ? 'Gave this court more power than it has.' : 'Went higher than necessary.', i < right ? `Its limit is ${LIMIT_WORDS[i]}.` : `It could pass the sentence, but so can the ${COURTS[right]}, which is lower.`, i === key ? true : undefined)],
      ),
    };
  },
  (q) => {
    const m = /Imprisonment for (?:(\d+) years?)?(?: and )?(?:(\d+) months)? is thought/.exec(q.prompt.text);
    if (m === null) return undefined;
    const months = Number(m[1] ?? 0) * 12 + Number(m[2] ?? 0);
    return COURTS[LIMIT_MONTHS.findIndex((x) => months <= x)];
  },
);

// ---------------------------------------------------------------- c4: two steps up a ladder

interface Ladder {
  matter: string;
  steps: readonly string[];
}

const LADDERS: readonly Ladder[] = [
  { matter: 'A suit for the price of goods was decided by a Civil Judge.', steps: ['Civil Judge', 'District Judge', 'High Court', 'Supreme Court'] },
  { matter: 'A complaint about a faulty lift was decided by a District Consumer Commission.', steps: ['District Consumer Commission', 'State Consumer Commission', 'National Consumer Commission', 'Supreme Court'] },
  { matter: 'A petition about the running of a company was decided by the National Company Law Tribunal.', steps: ['National Company Law Tribunal', 'National Company Law Appellate Tribunal', 'Supreme Court'] },
  { matter: 'A penalty on a stock broker was ordered by SEBI.', steps: ['SEBI', 'Securities Appellate Tribunal', 'Supreme Court'] },
  { matter: 'An income tax appeal was decided by the Income Tax Appellate Tribunal.', steps: ['Income Tax Appellate Tribunal', 'High Court', 'Supreme Court'] },
];

const FORUMS = [...new Set(LADDERS.flatMap((l) => l.steps.slice(1)))];

export const appealPath = custom(
  'mcq-appeal-path',
  'c4',
  'complex',
  (rng) => {
    const l = rng.pick(LADDERS);
    const second = l.steps.length === 4 ? rng.bool() : rng.bool(0.6);
    const at = second ? 1 : 0;
    const right = l.steps[at + 1] ?? '';
    const who = rng.pick(PEOPLE);
    const lost = second ? `${who} appealed to the forum next above and lost there too.` : `${who} lost.`;
    const own = l.steps.filter((s, i) => i !== at + 1 && i > 0);
    const wrong = own.map((s) => {
      const i = l.steps.indexOf(s);
      return i <= at ? err<string>(s, 'Gave the forum that has already decided the appeal.', `${who} has lost there; the next step is the ${right}.`) : err<string>(s, `Missed out the ${right}.`, `The ${right} comes first.`);
    });
    const others = rng.shuffle(FORUMS.filter((f) => !l.steps.includes(f))).map((f) => err<string>(f, 'Took a forum from a different ladder.', `It does not hear appeals in this kind of case. The next step is the ${right}.`));
    const all = [...wrong, ...others];
    return {
      prompt: { text: `${l.matter} ${lost} Where does the next appeal lie?` },
      conventions: ['Take it that the law allows the appeal on the ground raised. Leave out time limits, special leave and writ petitions.'],
      hints: ['Write the ladder for this kind of case from the bottom.', 'Mark the last forum that has decided, then go up one step.'],
      working: [{ title: 'The ladder', text: `${l.steps.join(', then ')}.` }, { title: 'Next step', text: `The last decision came from the ${l.steps[at]}, so the next forum is the ${right}.` }],
      explanation: `${right}. The order is: ${l.steps.join(', then ')}.`,
      correct: right,
      errors: all.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  (q) => {
    const l = LADDERS.find((x) => q.prompt.text.startsWith(x.matter));
    return l?.steps[/lost there too/.test(q.prompt.text) ? 2 : 1];
  },
);
