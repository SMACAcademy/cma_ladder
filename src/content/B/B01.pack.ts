/**
 * B01 Communication: features and process: the topic pack. The qualities of a good message are taught as
 * the seven usual Cs with coherence added; no question asks how many Cs there are, because lists differ.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock } from '../types';
import { packTools } from './B01.kit';

const T = 'B01';
const { card, hand, check, hwIds } = packTools(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'What communication is', oneLiner: 'Sharing a meaning between two sides, with or without words; it succeeds only when the receiver understands what was meant.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'The elements of communication', oneLiner: 'Sender, encoding, message, channel, receiver, decoding and feedback, with noise able to disturb any of them.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The process, one-way and two-way', oneLiner: 'Idea, encoding, sending, receipt, decoding, feedback: leave out the last step and the process is one-way.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Feedback and feedforward', oneLiner: 'Feedback looks at the past and feedforward at the future; each can affirm (positive) or correct (negative).', links: ['c3'] },
  { id: 'c5', title: 'The Cs of good communication', oneLiner: 'Clarity, conciseness, concreteness, correctness, completeness, courtesy, consideration and coherence.', links: ['c1', 'c3'] },
  { id: 'c6', title: 'Why business needs communication', oneLiner: 'It carries plans, decisions and trust inside the firm, and marketing and goodwill messages outside it.', links: ['c1'] },
];

const lessonChecks = [
  check({
    n: 1, concept: 'c2', difficulty: 'easy', at: 'c',
    text: 'Harish reads a memo and works out that the office will open an hour later. Which step of the process is Harish carrying out?',
    answer: 'Decoding',
    wrong: [
      ['Encoding', 'Mixed up the two steps.', 'Encoding is done by the sender, who puts the idea into words.'],
      ['Feedback', 'Jumped ahead one step.', 'Harish has not yet replied to the sender.'],
      ['Choosing a channel', 'Gave the receiver the sender’s job.', 'The sender chose the memo as the channel.'],
    ],
    hint: 'Is a meaning being put into words, or taken out of them?',
    why: 'Taking the meaning out of the words received is decoding.',
  }),
  check({
    n: 2, concept: 'c5', difficulty: 'easy', at: 'b',
    text: 'A notice says, “Please submit the form soon to the right person.” Which change would help the most?',
    answer: 'Giving the date and the name of the person',
    wrong: [
      ['Making the notice shorter', 'Thought every notice needs cutting.', 'It is short already; it lacks facts.'],
      ['Adding “kindly” before “submit”', 'Worked on the tone.', 'The notice is polite already.'],
      ['Printing it in capital letters', 'Worked on the look.', 'Capitals add no facts.'],
    ],
    hint: 'Could you act on this notice as it stands?',
    why: '“Soon” and “the right person” are vague. A date and a name make the notice definite and complete.',
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Communication means sharing**',
      'The word comes from the Latin “communicare”, to share. You share an idea, a fact or a feeling, and the other person ends up holding the same meaning. If the meaning does not get across, you have only made a noise or a mark on paper.',
      '',
      'Business communication is the same thing with a purpose: it serves the goals of an organisation. It is internal when both sides belong to the organisation and external when one side is outside it, such as a customer, a bank or a supplier.',
      '',
      'Four features to remember: it needs two sides, it can work without words, it never stops while the organisation runs, and it is complete only when it is understood.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: one message, step by step',
    steps: [
      { title: 'Idea', md: 'Kavya, a plant head, wants the night shift to switch off the spare compressor.' },
      { title: 'Encoding', md: 'Kavya puts the idea into words: “From tonight, switch off compressor 2 at 10 p.m.”' },
      { title: 'Channel', md: 'Kavya sends the words through the plant’s messaging app. The app is the channel; the words are the message.' },
      { title: 'Receipt and decoding', md: 'Tenzin, the shift supervisor, receives the text and works out which machine is meant and when. That working out is decoding.' },
      { title: 'Feedback', md: 'Tenzin replies, “Done. It was off at 10.” The reply goes back to Kavya, who now knows the meaning got through.' },
      { title: 'Where noise could enter', md: 'If the text had said only “the compressor”, Tenzin might have switched off the wrong one. Vague wording is noise just as much as a bad signal is.' },
    ],
  },
  { type: 'check', question: lessonChecks[0]! },
  {
    type: 'why',
    md: [
      '**Why does feedback matter so much?**',
      'Without it the sender is guessing. One-way communication is a straight line: a recorded announcement, a video, a poster. It is quick, but nobody can ask a question. Two-way communication is a cycle: the response comes back, a doubt is cleared, and a mistake is caught before it costs money.',
      '',
      'Comments on a person’s work come in four kinds. Feedback is about the past and feedforward is about the future. Positive affirms and negative corrects. “Your last report was clear” is positive feedback. “Do not skip the summary in the next one” is negative feedforward. Negative here means correcting; it does not mean rude.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The Cs: what each asks of a message',
      head: ['Quality', 'The question to ask', 'A line that fails'],
      rows: [
        ['Clarity', 'Can it be read in only one way?', '“I met the driver with the van keys.”'],
        ['Conciseness', 'Is any word doing no work?', '“At this moment of time we are now closed.”'],
        ['Concreteness', 'Are there definite facts?', '“Costs went up a lot.”'],
        ['Correctness', 'Are facts, spelling and grammar right?', '“The bills was paid.”'],
        ['Completeness', 'Can the reader act without asking?', '“Meeting tomorrow.”'],
        ['Courtesy', 'Is the tone polite?', '“Pay at once, you defaulters.”'],
        ['Consideration', 'Is it written from the reader’s side?', '“Your query is a burden on our staff.”'],
        ['Coherence', 'Does each idea lead to the next?', '“Rent is due. The roof is red. So pay.”'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1]! },
  {
    type: 'text',
    md: [
      '**What a business gains from it**',
      'Plans, orders and reports all travel as messages, so no management function works without communication. It gives those who decide the facts they need, builds trust between workers and management, and keeps customers satisfied.',
      '',
      'Marketing speaks to buyers in five main ways. Advertising is paid and goes to a mass audience. Direct marketing contacts chosen customers. Sales promotion gives a short-term reason to buy, such as a coupon. Personal selling is face to face, so the seller gets an answer at once. Public relations aims at goodwill, not at a sale. Advertisements go out by print (newspapers, leaflets), broadcast (television, radio), outdoor (hoardings, posters) and digital media.',
      '',
      'Spoken forms differ too. A group discussion looks for ideas together, a debate sets speakers for and against a motion, a speech is one person addressing an audience, an interview is a planned exchange of questions and answers, and a presentation explains a subject in a planned way. Slides help a presentation but do not define it.',
    ].join('\n'),
  },
];

const cards = [
  card(1, 'c1', 'What does “communicate” mean at its root?', 'It comes from the Latin “communicare”, to share. Communication shares ideas, facts or feelings so that both sides hold the same meaning.', 'A guard shouts a warning in a language the workers do not know: a sound was made but nothing was shared.', 'Thinking that sending a message is the same as communicating.'),
  card(2, 'c1', 'Internal and external business communication', 'Internal: between people inside the organisation. External: with an outside party such as a customer, supplier, bank or government office.', 'A note from the stores to the accounts section is internal; a letter to the bank is external.', 'Calling a message between two departments external.'),
  card(3, 'c1', 'Features of communication', 'It needs a sender and a receiver, may use words or signs, goes on continuously, happens at every level and aims at shared understanding.', 'A raised palm from a traffic officer stops a car without a word.', 'Believing that only speech and writing count as communication.'),
  card(4, 'c2', 'Encoding and decoding', 'Encoding is the sender turning an idea into words, pictures or signs. Decoding is the receiver working out the meaning.', 'Drawing a map for a visitor is encoding; the visitor reading the map is decoding.', 'Swapping the two, or giving both to the sender.'),
  card(5, 'c2', 'Message and channel', 'The message is the content. The channel is the medium that carries it.', '“Stock count on Friday” is the message; the notice board is the channel.', 'Calling the email system the message.'),
  card(6, 'c2', 'Noise in communication', 'Anything that disturbs a message: sound, a poor line, unclear words or a distracted mind.', 'A listener worried about a sick child misses half of a briefing in a silent room.', 'Thinking noise means only loud sound.'),
  card(7, 'c3', 'Steps of the communication process', 'Idea, encoding, sending through a channel, receipt, decoding, feedback.', 'Think of a reminder, type it, send it, it is received, it is understood, a reply comes back.', 'Putting feedback before decoding: a person cannot respond to what is not yet understood.'),
  card(8, 'c3', 'One-way communication', 'A straight line from sender to receiver with no feedback. The sender does not know how it was understood.', 'A recorded safety announcement in a lift.', 'Thinking a one-way message has no receiver.'),
  card(9, 'c3', 'Two-way communication', 'A cycle: the receiver responds, so doubts are cleared and the sender can check the meaning.', 'A job interview or a phone call.', 'Thinking it must be face to face.'),
  card(10, 'c4', 'What feedback does', 'It is the receiver’s response. It tells the sender whether the message was understood as meant.', 'A blank look tells a trainer to explain the point again.', 'Thinking feedback has to be in words.'),
  card(11, 'c4', 'Feedback or feedforward?', 'Feedback comments on past conduct. Feedforward comments on future conduct. Positive affirms; negative corrects.', '“You were late yesterday” is negative feedback; “do not be late tomorrow” is negative feedforward.', 'Taking “negative” to mean impolite. It means correcting.'),
  card(12, 'c5', 'Clarity, conciseness and coherence', 'Clarity: one meaning only. Conciseness: no wasted words. Coherence: ideas in logical order and linked.', '“Owing to the fact that” becomes “because”: the same meaning in fewer words.', 'Cutting words until the meaning goes too.'),
  card(13, 'c5', 'Concreteness and completeness', 'Concreteness: definite facts and figures. Completeness: every fact the reader needs in order to act.', '“Send 40 chairs to the Pune office by 5 May” is both.', 'Thinking a short message is always a complete one.'),
  card(14, 'c5', 'Courtesy and consideration', 'Courtesy is a polite tone. Consideration is writing from the reader’s side.', '“You will get your refund by Monday” looks from the reader’s side; “We process refunds weekly” does not.', 'Thinking a polite letter always meets the reader’s needs.'),
  card(15, 'c5', 'Correctness', 'Right facts, right figures, right spelling and grammar, checked before the message goes out.', 'An invoice total wrong by ₹ 900 fails on correctness even if every word is spelt well.', 'Checking only the spelling and not the figures.'),
  card(16, 'c6', 'Five modes of marketing communication', 'Advertising (paid, mass), direct marketing (chosen customers), sales promotion (short-term offers), personal selling (face to face), public relations (goodwill).', 'A coupon in the pack is sales promotion; a television spot is advertising.', 'Calling every contact with buyers advertising.'),
  card(17, 'c6', 'Group discussion and debate', 'A group discussion explores a topic together. A debate has speakers for and against a motion.', 'Six candidates finding ways to save water: a discussion. Two teams on fixed sides: a debate.', 'Treating a group discussion as a contest to defeat others.'),
  card(18, 'c6', 'Why management needs communication', 'Planning, organising, directing and controlling all work by passing information. It also builds trust and gives decisions a sound base.', 'A good plan that supervisors never hear about produces nothing.', 'Thinking communication matters only with customers.'),
];

const handwritten = [
  hand({
    n: 1, concept: 'c3', difficulty: 'medium', at: 'b',
    text: 'The head of Konark Tools reads out a new policy over the loudspeaker and leaves. Later, half the staff follow the old rule because they misunderstood. Which step would have revealed the mistake in time?',
    answer: 'Feedback from the staff',
    wrong: [
      ['Encoding by the head', 'Named a step that did take place.', 'The policy was put into words. What was missing was a way to learn how it was understood.'],
      ['A louder channel', 'Took misunderstanding for not hearing.', 'The staff heard it but understood it wrongly.'],
      ['Receipt by the staff', 'Named a step that did take place.', 'The staff did receive the message.'],
    ],
    hint: 'What came back to the head after the announcement?',
    why: 'The announcement was one-way. A response from the staff would have shown that they had misunderstood.',
  }),
  hand({
    n: 2, concept: 'c2', difficulty: 'medium', at: 'd',
    text: 'Sneha emails Rahul a sales chart. Rahul thinks a falling line shows profit, but it shows cost. The email arrived in full. Where did the process fail?',
    answer: 'At decoding, because Rahul took a wrong meaning',
    wrong: [
      ['At the channel, because email was used', 'Blamed the medium.', 'The email carried the chart without any loss.'],
      ['At receipt, because the chart did not reach Rahul', 'Overlooked that it arrived.', 'The facts say that the email arrived in full.'],
      ['At feedback, because Rahul replied too late', 'Added a fact.', 'Nothing is said about a reply.'],
    ],
    hint: 'The chart arrived. What did Rahul do with it?',
    why: 'Rahul received the message but drew the wrong meaning from it. Drawing a meaning is decoding. A clear label on the line would have helped.',
  }),
  hand({
    n: 3, concept: 'c5', difficulty: 'complex', at: 'a',
    text: 'A supplier writes: “Your order has been sent, please be ready.” The words are polite, short and correctly spelt. The buyer still has to phone to learn what was sent and when it will arrive. Which quality is missing?',
    answer: 'Completeness',
    wrong: [
      ['Conciseness', 'Took a short message to be at fault for its length.', 'It is concise already. The trouble is that needed facts are missing.'],
      ['Courtesy', 'Overlooked the polite wording.', 'The message says “please” and is not rude.'],
      ['Correctness', 'Took missing facts for wrong facts.', 'Nothing in the message is wrong; it is just not enough.'],
    ],
    hint: 'Why did the buyer have to phone?',
    why: 'A complete message lets the reader act without asking. The goods and the date of arrival were left out.',
  }),
  hand({
    n: 4, concept: 'c4', difficulty: 'complex', at: 'c',
    text: 'Zoya tells a trainee, “Your last two entries had the wrong date. In tomorrow’s entries, carry on using the serial numbers as you plan to.” How are the two sentences classed, in order?',
    answer: 'Negative feedback, then positive feedforward',
    wrong: [
      ['Negative feedforward, then positive feedback', 'Swapped past and future.', 'The first sentence is about past entries and the second about tomorrow’s.'],
      ['Negative feedback, then positive feedback', 'Missed that the second is about the future.', '“Tomorrow’s entries” makes it feedforward.'],
      ['Negative feedback, then negative feedforward', 'Took the second as a correction.', 'The second sentence affirms what the trainee plans to do.'],
    ],
    hint: 'For each sentence: past or future, affirming or correcting?',
    why: 'The first corrects something already done, so it is negative feedback. The second affirms something still to be done, so it is positive feedforward.',
  }),
  hand({
    n: 5, concept: 'c6', difficulty: 'medium', at: 'c',
    text: 'Himadri Paints wants a buyer’s doubts answered on the spot, so that the sale can be closed in the same meeting. Which mode of marketing communication fits this need?',
    answer: 'Personal selling',
    wrong: [
      ['Advertising', 'Chose the mode with the widest reach.', 'An advertisement cannot answer a buyer’s question.'],
      ['Sales promotion', 'Chose a push to buy.', 'A coupon or sample does not answer doubts.'],
      ['Public relations', 'Mixed up goodwill with a sale.', 'Public relations builds the firm’s name; it does not close a sale in a meeting.'],
    ],
    hint: 'Which mode gives the seller an immediate reply?',
    why: 'Personal selling is face to face, so the seller hears each doubt and answers it at once.',
  }),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: getting a meaning across'),
  cardsLevel(T, 2, 'Cards: elements, steps and the Cs'),
  questionLevel(T, 3, 'recognition', 'Spot the element', 8, 0.8, { templateIds: ['B01.meaning', 'B01.element-scene', 'B01.next-step'] }),
  questionLevel(T, 4, 'practice', 'Name what you see', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(1, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Facts and faulty messages', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(2) }),
  questionLevel(T, 7, 'complex', 'Match, order and judge', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(2, 3) }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Business communication', definition: 'The exchange of information inside and outside an organisation to reach its goals.' },
  { term: 'Encoding', definition: 'Putting an idea into words, pictures or signs that can be sent.' },
  { term: 'Decoding', definition: 'The receiver’s work of drawing the meaning from a message.' },
  { term: 'Channel', definition: 'The medium that carries a message, such as a letter, a call or an app.' },
  { term: 'Noise', definition: 'Any disturbance that weakens or changes a message.' },
  { term: 'Feedback', definition: 'The receiver’s response to a message; also a comment on past conduct.' },
  { term: 'Feedforward', definition: 'A comment on future conduct.' },
  { term: 'Monologue', definition: 'Speech by one side only, as in one-way communication.' },
  { term: 'Coherence', definition: 'A logical order in which each idea leads to the next.' },
  { term: 'Consideration', definition: 'Shaping a message from the reader’s point of view.' },
  { term: 'Public relations', definition: 'Work that builds and keeps goodwill between an organisation and its public.' },
  { term: 'Motion (in a debate)', definition: 'The statement that speakers argue for or against.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M5',
    unitTitle: 'Business communication',
    title: 'Communication: features and process',
    summary: 'What communication is, its elements and steps, one-way and two-way models, feedback and feedforward, the Cs of a good message, and how business uses it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
