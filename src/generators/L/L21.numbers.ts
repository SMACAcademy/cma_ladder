/** L21 questions with figures: reading an invented section, the last day of an ordinance, and special majorities. */
import { rich, table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import { FIRMS, PEOPLE, err, numbersIn } from './L21.kit';
import { custom } from './L21.shared';

const INVENTED = 'The section is invented for this question. Read it exactly as printed.';

// ---------------------------------------------------------------- c7: a charge with a proviso and an Explanation

const feeText = (rate: number, limit: number) =>
  `“9. Every store shall pay a yearly fee of ₹ ${rate} for each tonne of its capacity:\nProvided that a store with a capacity of not more than ${limit} tonnes shall pay half that rate.\nExplanation. A cold room kept for the store’s own staff is not counted in its capacity.”`;

export const readFee = custom(
  'mcq-read-fee',
  'c7',
  'complex',
  (rng) => {
    const rate = rng.step(20, 60, 4);
    const limit = rng.step(100, 300, 50);
    const staff = rng.step(10, 30, 5);
    const small = rng.bool();
    // Small: the staff room is what takes the total over the limit. Large: the store is over the limit even without it.
    const own = small ? limit - rng.step(0, staff - 5, 5) : limit + rng.step(20, 90, 5);
    const total = own + staff;
    const right = small ? (own * rate) / 2 : own * rate;
    const m = (n: number) => formatRupees(n);
    return {
      prompt: rich(`${feeText(rate, limit)}\n\n${rng.pick(FIRMS)} Stores has the capacity shown below. What yearly fee must it pay?`, [table(['Space', 'Tonnes'], [['Total space', String(total)], ['Of which: cold room for its own staff', String(staff)]])]),
      conventions: [INVENTED],
      hints: ['Use the Explanation first: what counts as capacity?', 'Then ask whether the proviso applies to that capacity.'],
      working: [
        { title: 'Capacity', text: `${total} − ${staff} = ${own} tonnes, by the Explanation.` },
        { title: 'Rate', text: small ? `${own} tonnes is not more than ${limit}, so the proviso halves the rate to ₹ ${rate / 2}.` : `${own} tonnes is more than ${limit}, so the full rate of ₹ ${rate} applies.` },
        { title: 'Fee', text: `${own} × ₹ ${small ? rate / 2 : rate} = ${m(right)}.` },
      ],
      explanation: `The Explanation leaves ${own} tonnes, and the proviso ${small ? 'applies' : 'does not apply'}, so the fee is ${m(right)}.`,
      correct: m(right),
      errors: [
        small
          ? err(m(total * rate), 'Counted the staff room, so the proviso seemed not to apply.', 'The Explanation leaves the staff room out of the capacity.', true)
          : err(m(total * rate), 'Counted the staff room in the capacity.', 'The Explanation leaves the staff room out.', true),
        small ? err(m(own * rate), 'Missed the proviso.', `A store of not more than ${limit} tonnes pays half the rate.`) : err(m((own * rate) / 2), 'Applied the proviso to a store that is too large.', `The proviso stops at ${limit} tonnes.`),
        err(m((total * rate) / 2), 'Halved the fee on the whole space.', small ? 'The staff room is not counted at all.' : 'The staff room is not counted, and the proviso does not apply.'),
      ],
    };
  },
  (q) => {
    const [, rate, limit] = numbersIn(q.prompt.text);
    const [total, staff] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    if (rate === undefined || limit === undefined || total === undefined || staff === undefined) return undefined;
    const tonnes = total - staff;
    return formatRupees(tonnes * rate * (tonnes > limit ? 1 : 0.5));
  },
);

// ---------------------------------------------------------------- c7: a daily penalty with a ceiling

export const readPenalty = custom(
  'mcq-read-penalty',
  'c7',
  'complex',
  (rng) => {
    const first = rng.step(2000, 6000, 1000);
    const daily = rng.step(200, 500, 100);
    const capDays = rng.int(16, 24);
    const cap = first + daily * capDays;
    const over = rng.bool();
    const days = over ? capDays + rng.int(4, 9) : rng.int(8, capDays - 3);
    const m = (n: number) => formatRupees(n);
    const run = first + daily * (days - 1);
    const right = Math.min(run, cap);
    const who = rng.pick(PEOPLE);
    return {
      prompt: {
        text: `“14. A person who does not file the return on the due date shall pay a penalty of ${m(first)}, and a further ${m(daily)} for each day after the first during which the default continues, but the total penalty shall not exceed ${m(cap)}.”\n\n${who} was in default for ${days} days in all. What is the penalty?`,
      },
      conventions: [INVENTED],
      hints: ['“After the first” means the first day is not charged again.', 'Compare the total with the ceiling.'],
      working: [
        { title: 'Further days', text: `${days} − 1 = ${days - 1} days at ${m(daily)} = ${m(daily * (days - 1))}.` },
        { title: 'Total', text: `${m(first)} + ${m(daily * (days - 1))} = ${m(run)}.` },
        { title: 'Ceiling', text: over ? `This is above ${m(cap)}, so the penalty stops at ${m(cap)}.` : `This is within ${m(cap)}.` },
      ],
      explanation: over ? `The count gives ${m(run)}, but the closing words stop the penalty at ${m(cap)}.` : `The first day carries ${m(first)} and the other ${days - 1} days ${m(daily)} each: ${m(run)}.`,
      correct: m(right),
      errors: over
        ? [
            err(m(run), 'Missed the ceiling in the closing words.', `The total cannot exceed ${m(cap)}.`, true),
            err(m(first + daily * days), 'Charged the first day twice and missed the ceiling.', 'The daily sum starts after the first day, and the total is capped.'),
            err(m(daily * (days - 1)), 'Left out the fixed sum and missed the ceiling.', 'The daily sum is in addition to the fixed sum.'),
          ]
        : [
            err(m(first + daily * days), 'Charged the first day twice.', 'The further sum is for each day after the first.', true),
            err(m(cap), 'Took the ceiling for the penalty.', 'The ceiling is only the most that can be charged.'),
            err(m(daily * (days - 1)), 'Left out the fixed sum.', 'The daily sum is in addition to the fixed sum.'),
          ],
    };
  },
  (q) => {
    const [, first, daily, cap, days] = numbersIn(q.prompt.text);
    if (first === undefined || daily === undefined || cap === undefined || days === undefined) return undefined;
    let sum = first;
    for (let d = 2; d <= days; d++) sum += daily;
    return formatRupees(sum > cap ? cap : sum);
  },
);

// ---------------------------------------------------------------- c3: how long an ordinance lasts

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = 86_400_000;
const words = (t: number) => `${new Date(t).getUTCDate()} ${MONTHS[new Date(t).getUTCMonth()]} ${new Date(t).getUTCFullYear()}`;
const read = (s: string) => {
  const [d, m, y] = s.split(' ');
  return Date.UTC(Number(y), MONTHS.indexOf(m ?? ''), Number(d));
};

export const ordinanceEnd = custom(
  'mcq-ordinance-end',
  'c3',
  'complex',
  (rng) => {
    const made = Date.UTC(2026, rng.int(3, 8), rng.int(1, 27));
    const lok = made + rng.int(30, 75) * DAY;
    const gap = rng.int(2, 6);
    const rajyaLater = rng.bool();
    const raj = rajyaLater ? lok + gap * DAY : lok;
    const lokDate = rajyaLater ? lok : lok + gap * DAY;
    const later = Math.max(lokDate, raj);
    const earlier = Math.min(lokDate, raj);
    const end = later + 42 * DAY;
    return {
      prompt: rich('The President made an ordinance while Parliament was not in session. No Act replaced it, neither House disapproved it, and it was not withdrawn. On which date does its period of six weeks end?', [
        table(['Event', 'Date'], [['Ordinance made', words(made)], ['Lok Sabha reassembled', words(lokDate)], ['Rajya Sabha reassembled', words(raj)]]),
      ]),
      conventions: ['Take six weeks as 42 days and leave out the day the period starts from.'],
      hints: ['From which event do the six weeks run?', 'The two Houses met on different days. Which day counts?'],
      working: [
        { title: 'Starting point', text: `The six weeks run from reassembly, and from the later date when the Houses meet on different days: ${words(later)}.` },
        { title: 'Add 42 days', text: `${words(later)} + 42 days = ${words(end)}.` },
      ],
      explanation: `The later reassembly was on ${words(later)}, so the six weeks end on ${words(end)}.`,
      correct: words(end),
      errors: [
        err(words(earlier + 42 * DAY), 'Counted from the House that met first.', 'When the Houses reassemble on different dates, the later one counts.', true),
        err(words(made + 42 * DAY), 'Counted from the day the ordinance was made.', 'The six weeks begin only when Parliament reassembles.'),
        err(words(later + 60 * DAY), 'Took six weeks for two months.', 'Six weeks are 42 days.'),
        err(words(later + 14 * DAY), 'Used the 14 days given to the Rajya Sabha for a Money Bill.', 'An ordinance lasts six weeks from reassembly.'),
      ],
    };
  },
  (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const at = (label: string) => read(rows.find((r) => r[0] === label)?.[1] ?? '');
    const from = new Date(Math.max(at('Lok Sabha reassembled'), at('Rajya Sabha reassembled')));
    from.setUTCDate(from.getUTCDate() + 6 * 7);
    return words(from.getTime());
  },
);

// ---------------------------------------------------------------- c3: a Bill to amend the Constitution

export const specialMajority = custom(
  'mcq-special-majority',
  'c3',
  'complex',
  (rng) => {
    const total = rng.step(240, 540, 20);
    const half = total / 2 + 1;
    const wantTwoThirds = rng.bool();
    // Present so that two-thirds of those voting is clearly above, or clearly below, half of the whole House.
    const voting = 3 * (wantTwoThirds ? Math.floor((total * rng.int(82, 95)) / 300) : Math.floor((total * rng.int(56, 68)) / 300));
    const twoThirds = (voting * 2) / 3;
    const right = Math.max(half, twoThirds);
    const least = Math.floor(voting / 2) + 1;
    return {
      prompt: { text: `Suppose a House of Parliament has a total membership of ${total}. On a Bill to amend the Constitution, ${voting} members are present and voting. What is the least number of votes in favour that will pass the Bill in this House?` },
      conventions: ['The amendment is of the ordinary kind that needs a special majority in each House. The membership is assumed for this question.'],
      hints: ['There are two tests, and both must be met.', 'One test looks at the whole House and the other at those present and voting.'],
      working: [
        { title: 'More than half of the whole House', text: `${total} ÷ 2 = ${total / 2}, so at least ${half} votes.` },
        { title: 'Two-thirds of those present and voting', text: `${voting} × 2/3 = ${twoThirds} votes.` },
        { title: 'Both tests', text: `The larger figure meets both: ${right}.` },
      ],
      explanation: `The Bill needs a majority of the total membership (${half}) and two-thirds of those present and voting (${twoThirds}), so ${right} votes.`,
      correct: String(right),
      errors: [
        wantTwoThirds ? err(String(half), 'Applied only the test on the total membership.', 'Two-thirds of those present and voting is also needed.', true) : err(String(twoThirds), 'Applied only the two-thirds test.', 'A majority of the total membership is also needed.', true),
        err(String(least), 'Used a simple majority of those voting.', 'That passes an ordinary Bill, not an amendment of the Constitution.'),
        err(String(Math.ceil((total * 2) / 3)), 'Took two-thirds of the whole House.', 'Two-thirds is of the members present and voting.'),
        err(String(voting), 'Asked for every vote.', 'The members need not all agree.'),
      ],
    };
  },
  (q) => {
    const [total, voting] = numbersIn(q.prompt.text);
    if (total === undefined || voting === undefined) return undefined;
    for (let v = 1; v <= voting; v++) if (2 * v > total && 3 * v >= 2 * voting) return String(v);
    return undefined;
  },
);
