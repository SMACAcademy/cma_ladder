/** L01 Sources of law and the legal system: every template of the topic. */
import type { Template } from '../api';
import { BODY_PAIRS, BRANCH_SCENES, COURT_PAIRS, LANDMARKS, MARKET_SCENES, MINISTRY_SCENES, NEAR_SCENES, SECTOR_SCENES, SOURCE_SCENES, VALID_SCENES } from './L01.scenes';
import { CUSTOMS, EARLY, MARKET, MINISTRIES, MODERN, SECTORS, SOURCES, custom, judge3, match, scenes, tf, which } from './L01.shared';
import { err } from './L21.kit';

const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';
const ACTIVITY = 'Ask what is being done, not who is doing it.';
const NAMES = ['SEBI: Securities and Exchange Board of India. IRDAI: Insurance Regulatory and Development Authority of India. PFRDA: Pension Fund Regulatory and Development Authority. AMFI: Association of Mutual Funds in India.'];

/** A template whose id was in use before its questions were rewritten. */
const v = <Q extends Template>(t: Q, version: number): Q => ({ ...t, version });

// ---------------------------------------------------------------- c11: landmarks in order

const LETTERS = ['P', 'Q', 'R', 'S'];
const ORDER_ASK = 'Which order is right, from the earliest to the latest?';
const lettered = (xs: readonly string[]) => xs.map((x, i) => `${LETTERS[i]}. ${x}`).join('\n');

export const landmarkOrder = custom(
  'mcq-landmark-order',
  'c11',
  'complex',
  (rng) => {
    const shown = rng.shuffle(LANDMARKS).slice(0, 4);
    const sorted = [...shown].sort((a, b) => a.year - b.year);
    const code = (xs: typeof shown) => xs.map((x) => LETTERS[shown.indexOf(x)]).join(', ');
    const errors = [0, 1, 2].map((i) => {
      const xs = [...sorted];
      const [x, y] = [xs[i], xs[i + 1]] as [(typeof shown)[number], (typeof shown)[number]];
      [xs[i], xs[i + 1]] = [y, x];
      return err(code(xs), `Put “${y.a}” before “${x.a}”.`, `${x.a}: ${x.year}. ${y.a}: ${y.year}.`);
    });
    const reversed = err(code([...sorted].reverse()), 'Went from the latest to the earliest.', 'The question asks for the earliest first.');
    const [key, ...rest] = rng.shuffle(errors);
    return {
      prompt: { text: `Four landmarks of the Indian legal system:\n${lettered(shown.map((x) => x.a))}\n\n${ORDER_ASK}` },
      hints: ['Place the Company’s courts first, then the Acts passed under the Crown, then the Constitution.'],
      working: sorted.map((x) => ({ title: String(x.year), text: `${x.a}.` })),
      explanation: `${code(sorted)}. ${sorted.map((x) => `${x.a}: ${x.year}`).join('. ')}.`,
      correct: code(sorted),
      errors: [{ ...(key ?? reversed), key: true as const }, ...rng.shuffle([...rest, reversed]).slice(0, 2)],
    };
  },
  (q) => {
    const rows = [...q.prompt.text.matchAll(/^([PQRS])\. (.+)$/gm)].map((m) => ({ letter: m[1] ?? '', year: LANDMARKS.find((x) => x.a === m[2])?.year }));
    if (rows.length !== 4 || rows.some((r) => r.year === undefined) || !q.prompt.text.endsWith(ORDER_ASK)) return undefined;
    return rows.sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).map((r) => r.letter).join(', ');
  },
);

export const templates: Template[] = [
  // Easy
  v(scenes('mcq-source-of-law', 'c1', 'easy', 'Which source of law decides the matter?', SOURCE_SCENES, ['Who made the rule: a legislature, someone acting under an Act, a court, or the people by long practice?']), 2),
  scenes('mcq-branch', 'c1', 'easy', 'Which branch of law is this?', BRANCH_SCENES, ['Is it about an offence, a promise, the powers of the State, or the family?']),
  which('mcq-early-right', 'c10', 'easy', 'law in ancient and medieval India', EARLY, true, ['Think of who judged, and what the law rested on.']),
  which('mcq-custom-right', 'c9', 'easy', 'custom and personal law', CUSTOMS, true, ['A valid custom is old, certain, reasonable and binding, and yields to an Act.']),
  v(scenes('mcq-ministry-role', 'c5', 'easy', 'Whose work is this?', MINISTRY_SCENES, ['Money of the Union, companies, or law-making and justice?'], NAMES), 2),
  v(scenes('mcq-financial-regulator', 'c7', 'easy', 'Which body regulates this?', MARKET_SCENES, ['Shares and funds, or money and banks?'], NAMES), 2),
  scenes('mcq-sector-body', 'c12', 'easy', 'Which body is this about?', SECTOR_SCENES, ['Insurance, pensions, home loans or mutual funds?'], NAMES),
  // Medium
  scenes('mcq-custom-valid', 'c9', 'medium', 'Will a court enforce the practice as a custom?', VALID_SCENES, ['Test it: is it old, certain, reasonable, felt to be binding, and free of conflict with any Act?']),
  match('mcq-match-courts', 'c10', 'medium', 'Name', 'Meaning', COURT_PAIRS, ['Begin with the name you are surest of and strike out its meaning.']),
  match('mcq-match-years', 'c11', 'medium', 'Landmark', 'Year', LANDMARKS.map(({ a, b }) => ({ a, b })), ['Put the landmarks in order first; the years then fall into place.']),
  which('mcq-modern-right', 'c11', 'medium', 'the making of the modern legal system', MODERN, true, ['Fix four dates: 1726, 1772, 1861 and 1950.']),
  v(which('mcq-ministries-wrong', 'c5', 'medium', 'the ministries', MINISTRIES, false, ['Ask whether the work is about money, companies or law.'], NAMES), 2),
  which('mcq-market-wrong', 'c7', 'medium', 'SEBI and the Reserve Bank of India', MARKET, false, ['One looks after securities, the other after money and banks.'], NAMES),
  which('mcq-sectors-wrong', 'c12', 'medium', 'bodies for insurance, pensions, home loans and mutual funds', SECTORS, false, ['Three of the bodies are statutory; one is an association of the industry.'], NAMES),
  match('mcq-match-body', 'c8', 'medium', 'Body', 'Field', BODY_PAIRS, ['Begin with the body you are surest of and strike out its field.'], NAMES),
  v(tf('tf-sources', 'c1', 'medium', SOURCES, ['Rank the sources: the Constitution, then Acts, then rules made under Acts.']), 2),
  tf('tf-modern', 'c11', 'medium', MODERN, ['Place the event before or after 1950 first.']),
  // Complex
  judge3('mcq-sources-three', 'c1', 'complex', 'law and its sources', SOURCES, [ONE_BY_ONE]),
  judge3('mcq-custom-three', 'c9', 'complex', 'custom and personal law', CUSTOMS, [ONE_BY_ONE]),
  judge3('mcq-early-three', 'c10', 'complex', 'law in ancient and medieval India', EARLY, [ONE_BY_ONE]),
  landmarkOrder,
  v(scenes('mcq-regulator-near-miss', 'c8', 'complex', 'Which body is chiefly concerned?', NEAR_SCENES, [ACTIVITY], NAMES), 2),
  v(judge3('mcq-bodies-three', 'c8', 'complex', 'the ministries and regulators', [...MINISTRIES, ...MARKET, ...SECTORS], [ONE_BY_ONE, ACTIVITY], NAMES), 2),
];
