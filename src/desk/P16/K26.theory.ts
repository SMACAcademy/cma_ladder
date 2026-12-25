/** K26.d3: a case without figures. Four faults in the plan of a study, then the choice of a partner, a letter from a rival, or a gap of zero. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  story: string;
  /** [note of the plan, title of the fault, what is wrong and what to do, words for the guide] */
  notes: readonly (readonly [string, string, string, string])[];
  /** What is studied: 'the discharge of patients'. */
  process: string;
  /** A partner of another trade, and why it is good at the process. */
  outside: string;
  because: string;
  /** What must be changed before the practice fits. */
  fit: string;
  inside: string;
  rival: string;
  measure: string;
  higher: string;
}

const CASES: readonly Case[] = [
  {
    firm: 'Sanjivani Hospital', story: 'has 300 beds. Patients who may go home wait half a day for their papers and their bill. The board wants to learn from others.',
    notes: [
      ['The aim is to be “as good as the best hospital in the country” in everything.', 'The aim is too wide', 'Nobody can study a whole hospital. The case names one thing that hurts: patients wait for papers and bill. The study should deal with this process alone.', 'One process, the discharge'],
      ['The measure is the number of bills that a clerk writes in an hour.', 'The measure misses the wait', 'A clerk may write quickly while the papers lie with a doctor for hours. Better: the time from “you may go home” until the patient leaves with the right bill.', 'Time from the decision until the patient leaves'],
      ['Two outside advisers form the team. Nurses and clerks will hear of the results.', 'Those who do the work are missing', 'Nurses and clerks know where papers get stuck, and they have to live with the change. One of each belongs in the team, and all should be told why it is done.', 'Nurses and clerks in the team'],
      ['The team begins with visits next week. Figures of the own hospital can follow.', 'There is no baseline', 'First the hospital has to draw its own steps and measure the wait for some weeks. Without this it does not know what to ask, nor later whether anything has improved.', 'Own steps drawn and measured first'],
    ],
    process: 'the way from the decision to go home to the paid bill', outside: 'a large hotel', because: 'It writes long bills with many small items within minutes, while guests stand at the desk.',
    fit: 'A doctor has to sign papers here, and an insurer may have to agree. No hotel has such steps.', inside: 'The hospital has several wards. If one of them sends patients home sooner, the others can learn from it first.',
    rival: 'Another private hospital of the town', measure: 'the wait of a patient', higher: 'the hotel, where a bill takes minutes',
  },
  {
    firm: 'Nilgiri Tea Packers', story: 'packs tea in three works. Between two kinds of tea a machine stands still for almost two hours. The managing director wants to benchmark this change of the machine.',
    notes: [
      ['The yardstick is the average of the three works.', 'An average is no yardstick', 'It shows what is usual in the firm. Learning needs the best: the quickest of the three works, and later somebody who is quicker still.', 'The best and not the average'],
      ['The measure is the time until the machine runs again.', 'The measure can be tricked', 'A machine may run again after an hour and fill bad packets for another half. Count from the last good packet of one kind to the first good packet of the next.', 'From the last good packet to the first good one'],
      ['Each fitter who beats 60 minutes gets a prize, from the first day.', 'A prize makes it a paper goal', 'Nobody knows yet how 60 minutes can be reached. Fitters may skip the cleaning, and one tea will taste of the other. First find the better way, then think of rewards, and count faults as well.', 'No prize before the way is known, faults counted too'],
      ['The managing director will read the report in a year and has no time before.', 'Nobody at the top stands behind it', 'The change may need tools, training and other lot sizes. Only the managing director can decide this. A short meeting each month keeps the study alive.', 'Time and decisions of the managing director'],
    ],
    process: 'the change of a machine from one kind to another', outside: 'a printing works', because: 'It changes its presses many times a day for small jobs, and prepares everything while the last job still runs.',
    fit: 'Tea is food. The machine has to be cleaned so well that no taste remains, which a printer need not do.', inside: 'The firm has three works with the same task. The quickest one can show its way at once.',
    rival: 'The largest rival in the tea trade', measure: 'the time of a change', higher: 'the printing works, which changes its presses many times a day',
  },
  {
    firm: 'Vayu Couriers', story: 'delivers parcels in twelve cities. One parcel in fifteen goes to a wrong address first. The founder has read about benchmarking and draws up a plan.',
    notes: [
      ['We compare the cost of a parcel, as this is the only figure that counts.', 'Cost alone hides the problem', 'The case is about parcels that go astray. They cost a second trip and a customer. The measure should be the share of parcels that arrive at the first try, beside the cost.', 'Share of right deliveries, beside the cost'],
      ['The best firm of the world uses robots for sorting. We order the same ones.', 'This is copy and paste', 'The robots suit another size and other addresses. First find out why parcels go wrong here: bad labels, old maps, or drivers who do not know the streets? Then take what fits.', 'Find the cause first, take what fits'],
      ['The drivers need not know about it. They would only worry.', 'Secrecy creates the fear', 'Drivers will hear of it anyway and think of their jobs. They also know best why an address is not found. Tell them the aim early, and ask them.', 'Drivers told early and asked'],
      ['When we have reached the figure of the partner, the matter is closed.', 'Benchmarking does not end', 'The partner improves too, and new firms come up. Measure again each year, keep the lessons in writing, and look for a new yardstick from time to time.', 'Results watched and the benchmark renewed'],
    ],
    process: 'finding the right place at the first try', outside: 'an ambulance service', because: 'It has to find an address at once, even with a poor description, and has good maps and short questions for the caller.',
    fit: 'An ambulance looks for one place at a time. A courier has a hundred stops on a tour, so the questions must be asked when the parcel is handed in.', inside: 'Twelve cities are twelve chances to compare. The city with the fewest wrong trips is a cheap first teacher.',
    rival: 'The other large courier in the same cities', measure: 'the share of parcels delivered at the first try', higher: 'the ambulance service, which hardly ever fails to find a house',
  },
  {
    firm: 'Pragati Coaching', story: 'prepares students for examinations in five towns. Many students leave after two months. The head wants to find out what others do better.',
    notes: [
      ['We study the colour of the brochures of six other schools.', 'The object is wrong', 'A brochure brings students in, and here they leave after two months. The study should look at these two months: lessons, questions answered, help for weak students.', 'The first two months, and not the brochures'],
      ['The measure is the number of new students.', 'The measure points at the wrong thing', 'It rises with each advertisement, even if everybody leaves again. Better: the share of the students of one month who are still there after three months.', 'Share of students who stay'],
      ['The teachers get no hours for the study, since teaching comes first.', 'It has no means', 'Who has to compare and visit in spare time will not do it well. Two teachers need some free hours a week for a fixed time. Else the plan is only a wish.', 'Free hours for two teachers'],
      ['We take over the timetable of the school with the best results.', 'Results do not prove the timetable', 'That school may choose its students by a test and take only the best. First compare like with like: students with the same marks at the start. Then ask what really helps them.', 'Like students compared, cause of the results found'],
    ],
    process: 'keeping people who have just joined', outside: 'a gymnasium chain', because: 'Newcomers to a gymnasium often give up early as well. This chain calls those who have missed a week, and agrees on small aims with each one.',
    fit: 'A student is there for an examination and not for pleasure. The small aims have to follow the syllabus.', inside: 'There are five towns. If students stay longer in one of them, its teachers can tell the others what they do.',
    rival: 'The largest coaching firm in the same towns', measure: 'the share of students who stay', higher: 'the gymnasium chain, which keeps most of its newcomers',
  },
  {
    firm: 'Lotus Steel Furniture', story: 'makes office chairs and tables. Its dealers wait five weeks for spare parts. The sales manager has drafted a plan for a benchmarking study.',
    notes: [
      ['We compare ourselves with our own figures of last year.', 'The view from outside is missing', 'The figures of last year can show that the firm is a little better than before. Dealers may still wait far longer than elsewhere. Look for somebody who sends out parts quickly, in whatever trade.', 'A yardstick outside, and not last year'],
      ['The team sends a list of 140 questions to the partner.', 'The questions are too many', 'No partner will answer them, and nobody will use the answers. Six or eight questions on the way of an order for a part are enough. They should go out before the visit.', 'A few questions, sent before the visit'],
      ['Our stores clerks are slow. The study will prove it.', 'The study looks for the guilty', 'Clerks who are accused will hide what they know. Perhaps the order waits three weeks at the sales desk. The study should follow the order through all steps and ask where it waits.', 'Follow the order, do not blame people'],
      ['The partner needs two days. So we promise two days to all dealers from next month.', 'The yardstick is taken for the target', 'The partner may have stores in every state. The firm has to see first which part of the gap it can close, then set a target with a date, and only then promise it to dealers.', 'Target after the causes are known'],
    ],
    process: 'sending out a small part quickly', outside: 'a wholesaler of medicines', because: 'It sends thousands of small items to shops on the day of the order, and seldom a wrong one.',
    fit: 'Medicines are bought ready. The furniture firm makes some parts only on order, so it has to choose which of them to keep in stock.', inside: 'Chairs and tables may have different ways for a part. If one of them is quicker, begin with it.',
    rival: 'The other furniture maker that serves the same dealers', measure: 'the time until a part arrives', higher: 'the wholesaler of medicines, which delivers within a day',
  },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Record<'partner' | 'rival' | 'level', (x: Case) => Part> = {
  partner: (x) => ({
    ask: `(b) Somebody proposes to visit ${x.outside}. The deputy laughs: “That is another trade.” Give your view in three points. (3 marks)`,
    title: '(b) A partner from another trade',
    points: [
      `**The process counts, and not the trade.** What is studied is ${x.process}. ${x.because} It is also no rival, so it can speak openly.`,
      `**Not everything fits.** ${x.fit} The practice has to be fitted before it is used.`,
      `**First look at home.** ${x.inside} This costs little, and the team learns how to compare.`,
    ],
    guide: ['Same process, open partner', 'What has to be fitted', 'Begin inside the firm'],
  }),
  rival: (x) => ({
    ask: `(b) ${x.rival} writes: “Let us benchmark together. We show each other our costs of last year and the prices that we plan for the next one.” What do you advise? Give three points. (3 marks)`,
    title: '(b) The letter of the rival',
    points: [
      '**No prices for the time to come.** Rivals who know each other’s plans can easily act together. As it stands in December 2026, the Competition Act, 2002 forbids agreements on prices, and letters like this one can be taken as a sign of one. The offer has to be refused in this point, in writing.',
      '**Past costs only through a neutral body.** An association or an adviser may collect old figures of several firms and send out averages from which no single firm can be known.',
      `**There is a better way.** Learn from somebody who is no rival. ${x.outside.charAt(0).toUpperCase()}${x.outside.slice(1)} is good at ${x.process} and can show it without this risk.`,
    ],
    guide: ['No future prices, refusal in writing', 'Past figures only through a neutral body', 'A partner that is no rival'],
  }),
  level: (x) => ({
    ask: '(b) Two years later the firm is level with the partner that it has chosen. The head says: “The gap is zero. We can stop.” Answer in three points. (3 marks)',
    title: '(b) A gap of zero',
    points: [
      `**Level is not yet good.** In ${x.measure} both may be far from what is possible. Others may be further, such as ${x.higher}.`,
      '**The partner goes on.** It will improve, or a new firm will overtake both. Who stops falls behind. So the comparison should be repeated from time to time.',
      '**Keep what was won.** Write down what helped, make it the rule for all departments, and watch the figure each month. Then choose the next process that hurts.',
    ],
    guide: ['Zero gap: look for a better yardstick', 'The partner improves, so measure again', 'Keep the gain, then take the next process'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const second = SECOND[rng.pick(['partner', 'rival', 'level'] as const)](x);
  const order = rng.shuffle([...x.notes]);
  return {
    prompt: {
      text: `${x.firm} ${x.story} The plan contains these four notes:\n${order.map(([note], i) => `${i + 1}. ${note}`).join('\n')}\n\n(a) What is wrong with each of the four notes, and what should be done in its place? (4 marks)\n${second.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four notes and their faults**', ...order.map(([, title, text], i) => `${i + 1}. **${title}.** ${text}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...order.map(([, , , g], i) => step(1, `Note ${i + 1}: ${g.charAt(0).toLowerCase()}${g.slice(1)}`)), ...second.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`))],
    watch: [
      'Name the fault and the better way for each note.',
      'A benchmark is a yardstick. The aim is to learn how the work is done.',
      'Use the facts of the case. General sentences on benchmarking earn little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  if (x === undefined) return false;
  const asked = [...s.prompt.text.matchAll(/^(\d)\. (.+)$/gm)].map((m) => m[2]);
  const points = (s.answer[0]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  // Each note is answered under its own number.
  const fits = asked.length === 4 && asked.every((note, i) => { const hit = x.notes.find((y) => y[0] === note); return hit !== undefined && points[i] === `${i + 1}. **${hit[1]}.** ${hit[2]}`; });
  return fits && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l)).length === 3;
}

export const theoryUnit = unitsFor('K26')(3, 'Case: a plan with four faults', 'Faults in the plan of a benchmarking study put right, then a partner from another trade, the letter of a rival, or a gap of zero', { build, verify });
