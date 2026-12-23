/**
 * Q27 Time and distance: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). Conventions: speeds are steady, average speed is total distance ÷ total time, and a
 * train crosses an object from the moment its front arrives until its rear has cleared.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q27';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

interface OwnSpec {
  id: string;
  conceptId: string;
  difficulty: McqQuestion['difficulty'];
  text: string;
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  /** Options in display order a to d. */
  options: [string, string, string, string];
  answer: OptionId;
  /** Mistakes for the three wrong options, by option id; `key` marks the most important one. */
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

/** A question written by hand: id 'hw:Q27:01' for the topic, 'lesson:Q27:01' for a check inside the lesson. */
function own(s: OwnSpec): McqQuestion {
  return {
    id: s.id,
    templateId: s.id.split(':')[0] as string,
    topicId: T,
    conceptId: s.conceptId,
    kind: 'mcq',
    difficulty: s.difficulty,
    marks: 1,
    prompt: { text: s.text },
    conventions: s.conventions,
    hints: s.hints,
    working: s.working.map(([title, text]) => ({ title, text })),
    explanation: s.explanation,
    options: s.options.map((text, i) => ({ id: IDS[i] as OptionId, text })),
    answer: s.answer,
    errors: IDS.filter((id) => id !== s.answer).map((id) => {
      const e = s.errors[id];
      if (!e) throw new Error(`${s.id}: option ${id} has no mistake`);
      return e.key ? { value: id, mistake: e.mistake, why: e.why, key: true } : { value: id, mistake: e.mistake, why: e.why };
    }),
  };
}

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Speed, distance and time', oneLiner: 'Distance = speed × time; multiply km/h by 5/18 to get m/s, and turn minutes into hours by dividing by 60.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Average speed', oneLiner: 'Average speed is total distance ÷ total time; for two equal distances at u and v it is 2uv ÷ (u + v).', links: ['c1'] },
  { id: 'c3', title: 'Same distance, different speeds', oneLiner: 'Over a fixed distance time varies inversely as speed, so speeds in the ratio 3:4 give times in the ratio 4:3.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Relative speed', oneLiner: 'Two travellers close or open a gap at the sum of their speeds in opposite directions and at the difference in the same direction.', links: ['c5', 'c1'] },
  { id: 'c5', title: 'Trains', oneLiner: 'To cross an object a train covers its own length plus the length of the object, at the speed relative to it.', links: ['c4', 'c1'] },
  { id: 'c6', title: 'Boats and streams', oneLiner: 'Downstream speed is still water plus stream and upstream speed is still water less stream.', links: ['c4', 'c2'] },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: McqQuestion[] = [
  own({
    id: 'lesson:Q27:01',
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A tempo goes 30 km to a warehouse at 30 km/h and returns along the same road at 20 km/h. What is its average speed for the round trip?',
    conventions: ['Average speed is total distance ÷ total time; the halt at the warehouse is left out.'],
    hints: ['The way out takes 1 hour and the way back 1.5 hours.'],
    working: [['Totals', '60 km in 1 + 1.5 = 2.5 hours'], ['Average speed', '60 ÷ 2.5 = 24 km/h']],
    explanation: 'The tempo covers 60 km in 2.5 hours, an average of 24 km/h.',
    options: ['25 km/h', '24 km/h', '12 km/h', '20 km/h'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the simple mean of 30 and 20.', why: 'More time is spent at 20 km/h, so the two speeds do not count equally.', key: true },
      c: { mistake: 'Divided the one-way distance by the total time.', why: 'The round trip is 60 km.' },
      d: { mistake: 'Gave the speed of the way back.', why: 'The average covers both ways.' },
    },
  }),
  own({
    id: 'lesson:Q27:02',
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A train 150 m long runs at 54 km/h. How long does it take to pass a signal post?',
    conventions: ['The time runs from the front reaching the post until the rear has cleared it.'],
    hints: ['54 × 5/18 = 15 m/s.'],
    working: [['Speed', '54 × 5/18 = 15 m/s'], ['Time', '150 ÷ 15 = 10 seconds']],
    explanation: 'The train moves through its own length, 150 m, at 15 m/s: 10 seconds.',
    options: ['15.0 seconds', '20.0 seconds', '10.0 seconds', '2.8 seconds'],
    answer: 'c',
    errors: {
      a: { mistake: 'Gave the speed in m/s as the time.', why: 'Divide the length by the speed.' },
      b: { mistake: 'Used twice the length of the train.', why: 'Between the front arriving and the rear clearing, the train moves one length.' },
      d: { mistake: 'Divided 150 by 54.', why: 'Metres go with metres per second, so the speed is changed first.', key: true },
    },
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The milk van that was never at 45**',
      'A milk van leaves the dairy fully loaded and crawls to a town sixty kilometres away at thirty kilometres an hour. Empty, it hurries home at sixty. The driver writes in the log that the van averaged forty-five.',
      '',
      'The owner looks at the clock instead. The van was on the road for two hours going and one hour coming back. In three hours it covered a hundred and twenty kilometres, so it averaged forty.',
      '',
      'The driver gave both speeds the same importance, but the van spent twice as long at the slower one. Almost every question on time and distance is settled in the same way: ask how far, ask how long, and only then speak of speed.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The rules in one place**',
      '• **Basic rule**: distance = speed × time, so time = distance ÷ speed and speed = distance ÷ time. The units must agree.',
      '• **Units**: 1 km/h = 1,000 m ÷ 3,600 s = 5/18 m/s, so multiply km/h by 5/18 to get m/s, and m/s by 18/5 to get km/h.',
      '• **Average speed**: total distance ÷ total time. For two equal distances at u and v it is 2uv ÷ (u + v).',
      '• **Same distance**: time varies inversely as speed. At 4/5 of the speed the time is 5/4 of the usual time.',
      '• **Relative speed**: add the speeds when two travellers move in opposite directions, and subtract them when they move in the same direction.',
      '• **Trains**: distance covered = length of the train + length of what is crossed (nothing for a pole, a person or a signal post).',
      '• **Boats**: downstream = b + s and upstream = b − s, where b is the speed in still water and s the speed of the stream. So b is half the sum of the two, and s is half their difference.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What a 200 m train at 72 km/h (20 m/s) has to cover',
      head: ['It passes', 'Distance', 'Relative speed', 'Time'],
      rows: [
        ['A signal post', '200 m', '20 m/s', '10 seconds'],
        ['A platform of 300 m', '500 m', '20 m/s', '25 seconds'],
        ['A cyclist going the same way at 18 km/h', '200 m', '15 m/s', '13.3 seconds'],
        ['A 250 m train coming the other way at 90 km/h', '450 m', '45 m/s', '10 seconds'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1] as Question },
  {
    type: 'steps',
    title: 'Worked example: late at one speed, early at another',
    steps: [
      { title: 'The question', md: 'Cycling at 10 km/h, Tenzin reaches the library 9 minutes late; at 12 km/h, Tenzin is 6 minutes early. How far is the library?' },
      { title: 'Gap between the two times', md: 'One ride ends 9 minutes after the fixed time and the other 6 minutes before it, so they differ by 15 minutes, or 1/4 hour.' },
      { title: 'Write both times', md: 'd ÷ 10 − d ÷ 12 = 1/4.' },
      { title: 'Solve', md: 'd × (12 − 10) ÷ 120 = 1/4, so d = 120 ÷ 8 = 15 km.' },
      { title: 'Check', md: '15 km takes 90 minutes at 10 km/h and 75 minutes at 12 km/h: 15 minutes apart, as needed.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the simple mean of two speeds goes wrong**',
      'A simple mean treats the two speeds as equally important. That is fair only when each is kept for the same time.',
      'Over equal distances the slower part always lasts longer, so it pulls the average down. That is why 2uv ÷ (u + v) is always below (u + v) ÷ 2 when the speeds differ.',
      'The same thought explains a river: a boat does not win back downstream what it loses upstream, because it spends longer going against the water.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'example',
    title: 'A ferry on a river',
    md: 'A ferry takes 2 hours to go 36 km downstream and 3 hours to come back. Downstream it makes 36 ÷ 2 = 18 km/h and upstream 36 ÷ 3 = 12 km/h. In still water it does (18 + 12) ÷ 2 = 15 km/h, and the stream flows at (18 − 12) ÷ 2 = 3 km/h. Its average speed for the round trip is 72 ÷ 5 = 14.4 km/h, a little less than 15.',
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card(1, 'c1', 'Speed, distance, time', 'Distance = speed × time. Turn it round for the other two: time = distance ÷ speed, speed = distance ÷ time.', 'At 48 km/h for 2 h 30 min: 48 × 2.5 = 120 km.', 'Writing 2 h 30 min as 2.30 hours instead of 2.5 hours.'),
  card(2, 'c1', 'km/h to m/s and back', 'Multiply km/h by 5/18 to get m/s; multiply m/s by 18/5 to get km/h.', '90 km/h = 90 × 5/18 = 25 m/s, and 25 × 18/5 = 90 km/h.', 'Using the fraction upside down. The m/s figure is always the smaller one.'),
  card(3, 'c1', 'A decimal part of an hour', 'Multiply the decimal part of the hours by 60 to get minutes.', '140 km at 40 km/h takes 3.5 hours, which is 3 h 30 min, not 3 h 50 min.', 'Reading 0.5 hour as 50 minutes.'),
  card(4, 'c2', 'Average speed', 'Total distance ÷ total time, with every part of the trip in both totals.', '80 km in 2 hours and 180 km in 3 hours: 260 ÷ 5 = 52 km/h.', 'Averaging the speeds 40 and 60 to get 50.'),
  card(5, 'c2', 'Equal distances at two speeds', 'Average speed = 2uv ÷ (u + v), the harmonic mean of the two speeds.', 'Out at 20 km/h and back at 30 km/h: 1200 ÷ 50 = 24 km/h.', 'Giving 25, the simple mean, which is right only for equal times.'),
  card(6, 'c2', 'Speed needed on the rest', 'Speed needed = distance left ÷ time left. Find the time allowed for the whole trip first.', 'To average 50 km/h over 200 km, 4 hours are allowed. If 90 km took 2 hours, 110 km are left for 2 hours: 55 km/h.', 'Choosing the speed that makes a simple mean of 50 with the first speed.'),
  card(7, 'c3', 'Ratio of speeds and of times', 'For one distance, speeds in the ratio a:b mean times in the ratio b:a.', 'Speeds 5:7 and a time of 70 minutes for the first: the second needs 70 × 5/7 = 50 minutes.', 'Putting the times in the same ratio as the speeds.'),
  card(8, 'c3', 'Percentage change in time', 'Speed up by p%: time falls by p ÷ (100 + p) × 100%. Speed down by p%: time rises by p ÷ (100 − p) × 100%.', 'Speed up by 25%: time falls by 25 ÷ 125 = 20%.', 'Saying that a 25% rise in speed saves 25% of the time.'),
  card(9, 'c3', 'Late at one speed, early at another', 'Distance = uv ÷ (v − u) × (late + early minutes) ÷ 60.', '4 km/h and 10 minutes late, 5 km/h and 5 minutes early: 20 × 15/60 = 5 km.', 'Subtracting the early minutes from the late minutes. Subtract only when both times are late, or both early.'),
  card(10, 'c4', 'Relative speed', 'Opposite directions: add the speeds. Same direction: subtract the smaller from the larger.', 'Two cars at 50 and 65 km/h separate at 115 km/h in opposite directions and at 15 km/h in the same direction.', 'Subtracting when the two are coming towards each other.'),
  card(11, 'c4', 'Catching up', 'Time to catch up = lead ÷ difference of speeds, counted from the moment the second one starts.', 'A lead of 6 km, speeds 30 and 42 km/h: 6 ÷ 12 = 0.5 hour.', 'Dividing the lead by the faster speed, as if the one in front had stopped.'),
  card(12, 'c5', 'Train and platform', 'Time = (length of train + length of platform) ÷ speed in m/s. For a pole, only the length of the train.', 'A 180 m train at 54 km/h (15 m/s) crosses a 270 m platform in 450 ÷ 15 = 30 seconds.', 'Leaving out the length of the train, or using km/h with metres.'),
  card(13, 'c5', 'Two trains', 'Time to clear each other = sum of the lengths ÷ relative speed.', 'Trains of 100 m and 140 m at 40 and 32 km/h, coming towards each other: 240 m at 72 km/h (20 m/s) takes 12 seconds.', 'Using one length only, or the speed of one train only.'),
  card(14, 'c6', 'Downstream and upstream', 'Downstream = still water + stream. Upstream = still water − stream.', 'Still water 14 km/h, stream 3 km/h: 17 km/h down and 11 km/h up.', 'Leaving the stream out, or adding it in both directions.'),
  card(15, 'c6', 'Still water and stream from two speeds', 'Still water = (downstream + upstream) ÷ 2. Stream = (downstream − upstream) ÷ 2.', '20 km/h down and 14 km/h up: still water 17, stream 3 km/h.', 'Giving the whole difference, 6 km/h, as the speed of the stream.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = [
  own({
    id: 'hw:Q27:01',
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Zoya walks the 1.2 km from home to the metro station in 16 minutes. What is the walking speed in km/h?',
    conventions: ['The speed is steady.', 'Give the answer correct to two decimal places.'],
    hints: ['Find the distance for 60 minutes.'],
    working: [['Speed', '1.2 ÷ 16 × 60 = 4.50 km/h']],
    explanation: 'In one minute Zoya walks 0.075 km, so in 60 minutes 4.5 km.',
    options: ['7.50 km/h', '3.75 km/h', '4.50 km/h', '13.33 km/h'],
    answer: 'c',
    errors: {
      a: { mistake: 'Wrote 16 minutes as 0.16 hour.', why: '16 minutes is 16/60 of an hour.', key: true },
      b: { mistake: 'Divided 60 by 16 and left out the 1.2 km.', why: '60 ÷ 16 is the number of such walks in an hour; each is 1.2 km.' },
      d: { mistake: 'Divided the time by the distance.', why: 'Speed is distance ÷ time; 13.33 is the number of minutes for one km.' },
    },
  }),
  own({
    id: 'hw:Q27:02',
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A courier covers three equal stretches of road at 20 km/h, 30 km/h and 60 km/h. What is the average speed over the three stretches?',
    conventions: ['Average speed is total distance ÷ total time; there are no stops.', 'Give the answer correct to two decimal places.'],
    hints: ['Take each stretch as 60 km.'],
    working: [['Times for 60 km each', '3 + 2 + 1 = 6 hours'], ['Average speed', '180 ÷ 6 = 30.00 km/h']],
    explanation: 'Taking 60 km for each stretch, 180 km need 6 hours: 30 km/h.',
    options: ['30.00 km/h', '36.67 km/h', '40.00 km/h', '33.02 km/h'],
    answer: 'a',
    errors: {
      b: { mistake: 'Took the simple mean of the three speeds.', why: 'The distances are equal, not the times, so the slower stretches count for more.', key: true },
      c: { mistake: 'Took the mean of the lowest and the highest speeds.', why: 'All three stretches belong to the trip, and each counts by the time it takes.' },
      d: { mistake: 'Took the geometric mean of the three speeds.', why: 'Total distance ÷ total time gives the harmonic mean here.' },
    },
  }),
  own({
    id: 'hw:Q27:03',
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A lorry takes 5 hours for its regular run at 48 km/h. By how much must it raise its speed to finish the run in 4 hours?',
    conventions: ['The route is the same and there are no stops.'],
    hints: ['Find the distance first.'],
    working: [['Distance', '48 × 5 = 240 km'], ['New speed', '240 ÷ 4 = 60 km/h'], ['Rise', '60 − 48 = 12.0 km/h']],
    explanation: 'The run is 240 km. In 4 hours that needs 60 km/h, which is 12 km/h more than now.',
    options: ['9.6 km/h', '60.0 km/h', '38.4 km/h', '12.0 km/h'],
    answer: 'd',
    errors: {
      a: { mistake: 'Raised the speed by 20% because the time falls by 20%.', why: 'Time varies inversely as speed: 4/5 of the time needs 5/4 of the speed, a rise of 25%.', key: true },
      b: { mistake: 'Gave the new speed.', why: 'The question asks for the increase over 48 km/h.' },
      c: { mistake: 'Gave 48 × 4/5, reducing the speed in the ratio of the times.', why: 'A shorter time needs a higher speed.' },
    },
  }),
  own({
    id: 'hw:Q27:04',
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A jeep doing 60 km/h is 3 km behind a truck doing 48 km/h on the same highway. How far does the jeep travel before it draws level with the truck?',
    conventions: ['Both keep to their steady speeds.', 'Distances are correct to one decimal place.'],
    hints: ['Find the time to close 3 km at the difference of the speeds.', 'Then find how far the jeep goes in that time.'],
    working: [['Closing speed', '60 − 48 = 12 km/h'], ['Time', '3 ÷ 12 = 1/4 hour'], ['Distance', '60 × 1/4 = 15.0 km']],
    explanation: 'The gap closes at 12 km/h, so it takes a quarter of an hour, in which the jeep goes 15 km.',
    options: ['12.0 km', '15.0 km', '3.0 km', '1.7 km'],
    answer: 'b',
    errors: {
      a: { mistake: 'Gave the distance the truck travels in that time.', why: 'The jeep covers those 12 km and the 3 km gap as well.' },
      c: { mistake: 'Gave the gap itself.', why: 'The truck keeps moving while the jeep closes the gap.', key: true },
      d: { mistake: 'Closed the gap at the sum of the speeds.', why: 'Both move the same way, so the gap closes at the difference of the speeds.' },
    },
  }),
  own({
    id: 'hw:Q27:05',
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A train 240 m long, running at 72 km/h, takes 30 seconds to cross a bridge. How long is the bridge?',
    conventions: ['Crossing is timed from the front reaching the bridge until the rear has left it.'],
    hints: ['Find the distance covered in 30 seconds.', 'Take away the length of the train.'],
    working: [['Speed', '72 × 5/18 = 20 m/s'], ['Distance', '20 × 30 = 600 m'], ['Bridge', '600 − 240 = 360 m']],
    explanation: 'In 30 seconds the train covers 600 m, its own 240 m and the 360 m of the bridge.',
    options: ['600 m', '840 m', '360 m', '1,920 m'],
    answer: 'c',
    errors: {
      a: { mistake: 'Gave the whole distance covered in 30 seconds.', why: 'That distance includes the length of the train.', key: true },
      b: { mistake: 'Added the length of the train.', why: 'Distance covered = train + bridge, so the train is taken away.' },
      d: { mistake: 'Multiplied 72 by 30 without changing km/h to m/s, then took away 240.', why: '72 km/h is 20 m/s.' },
    },
  }),
  own({
    id: 'hw:Q27:06',
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A boat makes 9 km/h against a stream that flows at 2.5 km/h. How long does it need for 42 km with the stream?',
    conventions: ['The boat’s speed in still water and the stream’s speed are steady.', 'Give the answer correct to two decimal places.'],
    hints: ['Still water = upstream speed + stream.', 'Downstream = still water + stream.'],
    working: [['Still water', '9 + 2.5 = 11.5 km/h'], ['Downstream', '11.5 + 2.5 = 14 km/h'], ['Time', '42 ÷ 14 = 3.00 hours']],
    explanation: 'The stream is added twice: once to reach still water and once more for the downstream speed of 14 km/h. The trip takes 3 hours.',
    options: ['3.65 hours', '3.00 hours', '4.67 hours', '6.46 hours'],
    answer: 'b',
    errors: {
      a: { mistake: 'Added the stream only once and used the still-water speed.', why: 'Downstream is one stream above still water, so two streams above upstream.', key: true },
      c: { mistake: 'Used the upstream speed.', why: 'With the stream the boat goes faster than against it.' },
      d: { mistake: 'Took the stream away from the upstream speed.', why: 'The 9 km/h already has the stream taken away.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the milk van'),
  cardsLevel(T, 2, 'Cards: rules and slips'),
  questionLevel(T, 3, 'recognition', 'Units and first steps', 10, 0.8, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    templateIds: ['Q27.convert-speed', 'Q27.distance-hours-minutes', 'Q27.time-in-hours-minutes', 'Q27.distance-apart'],
  }),
  questionLevel(T, 4, 'practice', 'First problems', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(1) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Averages, delays and meetings', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q27.average-speed-there-and-back', 'Q27.percent-change-in-time', 'Q27.usual-time-from-delay', 'Q27.meeting-point', 'Q27.catching-up'],
    handwrittenIds: hwIds(3),
  }),
  questionLevel(T, 7, 'medium', 'Trains and boats', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q27.train-crosses-a-platform', 'Q27.train-passes-a-walker', 'Q27.still-water-and-stream-speed'],
    handwrittenIds: hwIds(6),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(3, 4) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 60 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Speed', definition: 'The distance covered in one unit of time, such as kilometres in an hour or metres in a second.' },
  { term: 'Average speed', definition: 'Total distance divided by total time, whatever the speeds along the way.' },
  { term: 'Harmonic mean', definition: 'For two speeds u and v, 2uv ÷ (u + v): the average speed over two equal distances.' },
  { term: 'Inverse variation', definition: 'One quantity falls in the same ratio as the other rises, so that their product stays fixed; time and speed over one distance vary in this way.' },
  { term: 'Relative speed', definition: 'The speed at which the gap between two moving things changes: the sum of the speeds in opposite directions, the difference in the same direction.' },
  { term: 'Head start', definition: 'The distance or the time by which one traveller is ahead when the other sets out.' },
  { term: 'Speed in still water', definition: 'The speed a boat would have on water that does not flow.' },
  { term: 'Stream', definition: 'The flow of the river; its speed is added to the boat’s downstream and taken away upstream.' },
  { term: 'Downstream', definition: 'In the direction in which the river flows.' },
  { term: 'Upstream', definition: 'Against the direction in which the river flows.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M1',
    unitTitle: 'Arithmetic',
    title: 'Time and distance',
    summary:
      'Speed, distance and time with changes between km/h and m/s, average speed, the effect of a change of speed on time, relative speed, trains crossing poles, platforms and one another, and boats on a stream.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
