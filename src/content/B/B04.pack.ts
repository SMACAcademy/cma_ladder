/**
 * B04 Internet, social media and intercultural communication: the topic pack. High and low context are
 * taught as styles, never as labels for named countries. The six stages follow Bennett's model.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock } from '../types';
import { packTools } from './B01.kit';

const T = 'B04';
const { card, hand, check, hwIds } = packTools(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'Internet tools for business', oneLiner: 'Email, instant messaging, VoIP, video conferences, cloud computing, e-commerce and FAQ pages, each for its own job.', links: ['c2'] },
  { id: 'c2', title: 'Choosing the right channel', oneLiner: 'Match the channel to the need: speed, record, privacy, feedback, cost and the receiver’s access.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Netiquette and business etiquette', oneLiner: 'Good manners online and in person respect people and their time.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Social media: use and risks', oneLiner: 'It is quick, public and two-way, so verify, be polite, keep secrets and never spam.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Culture, high and low context', oneLiner: 'In high context much is left unsaid; in low context it is put into words. Do not judge or stereotype.', links: ['c6'] },
  { id: 'c6', title: 'Stages of intercultural sensitivity', oneLiner: 'Denial, defence, minimisation, acceptance, adaptation, integration.', links: ['c5'] },
];

const lessonChecks = [
  check({
    n: 1, concept: 'c2', difficulty: 'easy', at: 'a',
    text: 'Two offices must see a drawing, talk about it live and settle the change today. Then they need proof of what was settled. Which plan meets all the needs?',
    answer: 'A video conference, then a written note',
    wrong: [
      ['A video conference with no note', 'Overlooked the need for proof.', 'A talk leaves no text to refer to unless one is made.'],
      ['Two letters, one from each office', 'Overlooked “live” and “today”.', 'Letters are not live and take days.'],
      ['A voice call, then a second voice call', 'Overlooked the need to see and to record.', 'A voice call shows no drawing and leaves no text.'],
    ],
    hint: 'List the needs: see, talk live, today, proof.',
    why: 'The video conference lets both offices see and talk today. The written note is the proof. Channels can be combined.',
  }),
  check({
    n: 2, concept: 'c5', difficulty: 'easy', at: 'c',
    text: 'A partner avoids saying “no” and instead says, “We shall see,” and changes the subject. Everyone from that office understands it as a refusal. Which style is this?',
    answer: 'High-context communication',
    wrong: [
      ['Low-context communication', 'Swapped the two.', 'In low context the refusal would be put into plain words.'],
      ['Ethnocentrism', 'Mixed up a style with an attitude.', 'No culture is being called superior.'],
      ['Netiquette', 'Mixed it up with online manners.', 'Nothing here is about conduct online.'],
    ],
    hint: 'Where does the meaning lie: in the words or around them?',
    why: 'The meaning is carried by the setting and by what is left unsaid. That is high context.',
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Tools and channels**',
      'Email carries messages and files to a mailbox. Instant messaging is short and live. A VoIP call carries voice over the internet, and a video conference adds the picture. Cloud computing lets a firm use storage and software on demand, run by a provider. E-commerce is buying and selling online. An FAQ page answers common questions so that customers need not wait.',
      '',
      'To choose, first list what the message needs. Is it urgent? Must there be a record? Is it private? Is an answer wanted at once? Does it have many figures? Can the receiver use the channel? The best channel is the one that meets the needs, and it need not be the newest.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What the message needs, and a channel that provides it',
      head: ['Need', 'Channel that fits', 'Channel that fails'],
      rows: [
        ['A warning within a minute', 'Siren, loudspeaker', 'Notice board'],
        ['Exact terms to sign and keep', 'Written document', 'Phone call'],
        ['A private and sensitive talk', 'Private meeting', 'Group message'],
        ['Seeing a part together from three cities', 'Video conference', 'Voice call'],
        ['The same words to 500 members, with proof', 'Circular by email, copy kept', 'Word of mouth'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0]! },
  {
    type: 'text',
    md: [
      '**Manners, online and offline**',
      'Netiquette is good manners online. Do not write in all capitals: it reads as shouting. Use reply all only when all need the reply. Do not pass on chain mail or private mail. Do not answer in anger. In business meetings, come on time, have an agenda, and invite those who have a part to play. People are introduced by rank, not by age or gender, and a client comes first.',
      '',
      '**Social media**',
      'A post is quick, public and hard to take back. So verify before sharing, answer criticism politely, keep the profile complete, fit the message to the network and keep official and personal accounts apart. Do not spam, beg for likes, buy false followers or reveal what is confidential.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: an angry post on the firm’s page',
    steps: [
      { title: 'The post', md: 'A customer writes on the page of Tapti Plastics: “Third broken bucket. Do you even check your goods?” Forty people have liked it.' },
      { title: 'Do not delete', md: 'The forty have already seen it. Deleting it looks like hiding, and copies may exist.' },
      { title: 'Verify', md: 'The staff check the order record. Three replacements were indeed sent.' },
      { title: 'Reply in public, politely', md: '“We are sorry. Three broken buckets is not acceptable. Please send us your order number by private message and we will refund you today.”' },
      { title: 'Take the details private', md: 'The address and the bank details are never asked for on the open page.' },
      { title: 'Close the loop', md: 'After the refund the firm posts one line to say that it has been settled. Readers see a firm that listens.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Culture**',
      'In high-context communication, tone, silence, relation and setting carry much of the meaning. In low-context communication, the words carry it. Neither is better. Trouble starts when each side reads the other by its own habit: a direct listener misses a polite refusal, and an indirect listener takes a plain “no” as rude.',
      '',
      'Two attitudes do harm. Ethnocentrism holds one’s own culture to be superior. Stereotyping assumes that all the members of a group are the same. Cultural sensitivity is the cure: learn, accept, and do not judge too soon.',
      '',
      'People grow in this by stages: denial (sees no difference), defence (sees it and rejects it), minimisation (plays it down), acceptance (respects it), adaptation (changes behaviour to suit) and integration (belongs to both cultures).',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1]! },
  {
    type: 'why',
    md: [
      '**Why does minimisation come so late and still fall short?**',
      '“Deep down we are all the same” sounds generous, and it is kinder than defence. But it still brushes the difference aside. A manager who says it will not learn why a partner never says “no” directly. Acceptance begins only when the difference is taken seriously and respected. Then behaviour can change, and that is adaptation.',
      '',
      'To tell the two apart, ask what the person does. Respects but carries on as before: acceptance. Greets, writes and negotiates in the other way: adaptation.',
    ].join('\n'),
  },
];

const cards = [
  card(1, 'c1', 'Cloud computing', 'Storage, software and computing power used on demand over the internet and run by a provider.', 'A firm rents more storage in March, when it needs it, and less in April.', 'Thinking that the user firm has to run and repair the computers.'),
  card(2, 'c1', 'VoIP and video conference', 'VoIP carries voice calls over the internet. A video conference adds live pictures of the people.', 'Use video when a cracked part has to be shown; VoIP is enough for talk.', 'Expecting to see expressions on a voice call.'),
  card(3, 'c1', 'Email and instant messaging', 'Email waits in a mailbox, takes files and leaves an orderly record. Instant messaging is short and live.', 'Quotation by email; “Is the van in?” by instant message.', 'Sending a formal quotation as a string of chat messages.'),
  card(4, 'c1', 'FAQ page', 'A web page with answers to the questions that customers ask most often. FAQ stands for frequently asked questions.', '“How do I return an item?”', 'Using it in place of a reply to an unusual problem.'),
  card(5, 'c1', 'E-commerce', 'Buying and selling goods or services over the internet.', 'A weaver sells sarees across India from a website.', 'Using the word for any message sent online.'),
  card(6, 'c2', 'What to weigh when choosing a channel', 'Speed, need for a record, privacy, need for feedback, length and figures, cost, and whether the receiver can use it.', 'Gas leak: speed. Contract: record. Poor work: privacy.', 'Choosing the newest channel or the one that is handy.'),
  card(7, 'c2', 'Which channel carries the most signals?', 'Face to face: words, tone and body language together, with feedback at once. Video comes next, then voice, then text.', 'A sensitive talk about poor work is held face to face and in private.', 'Thinking that it is also the best for records. It leaves none.'),
  card(8, 'c3', 'Netiquette', 'Rules of good manners for communicating online.', 'No all capitals, no chain mail, no needless reply all.', 'Taking it for a technical or legal rule.'),
  card(9, 'c3', 'All capitals in an email', 'Read as shouting. Use normal sentence case.', '“PLEASE SEND THE FILE” sounds angry; “Please send the file” does not.', 'Using capitals to be clear or polite.'),
  card(10, 'c3', 'Introductions in business', 'By rank or position, with a client or guest given first place. Not by age or gender.', 'A colleague is presented to the client, not the client to the colleague.', 'Following a social custom based on age.'),
  card(11, 'c3', 'Good conduct in meetings', 'Come on time, have an agenda, invite only those with a part to play, do not interrupt, and mute the microphone online when not speaking.', 'A barking dog: mute until it is your turn.', 'Inviting everyone so that no one feels left out.'),
  card(12, 'c4', 'Do’s of social media for a business', 'Complete the profile, choose the network where the buyers are, verify before sharing, answer politely, keep official and personal accounts apart.', 'A maker of machine parts uses a professional network.', 'Posting the same message on every network.'),
  card(13, 'c4', 'Don’ts of social media for a business', 'No spamming, no over-sharing, no begging for likes, no false followers, no careless spelling, no confidential facts.', 'Twelve sales posts a day in every group is spam.', 'Thinking more posts always mean more buyers.'),
  card(14, 'c4', 'Why check before posting?', 'A post can be copied in seconds, so deleting it later does not undo the harm.', 'A wrong price is saved and shared before it is removed.', 'Trusting the delete button.'),
  card(15, 'c5', 'High-context communication', 'Much of the meaning lies in the setting, the relation, tone and silence.', '“That may be difficult” can mean “no”.', 'Thinking “high” means important.'),
  card(16, 'c5', 'Low-context communication', 'The meaning is put fully and directly into words.', '“No. The price is too high by ₹ 40 a unit.”', 'Taking a plain “no” as an insult.'),
  card(17, 'c5', 'Ethnocentrism and stereotyping', 'Ethnocentrism: one’s own culture is superior. Stereotyping: every member of a group has the same fixed traits.', '“Our greeting is the proper one” / “People from there are always late.”', 'Using the two words for the same thing.'),
  card(18, 'c5', 'Speaking across cultures', 'Short sentences, no idioms, months written in words, gestures checked first, and no early judgement.', '“5 June” is safe; “05/06” is not.', 'Speaking louder to someone who does not know the language.'),
  card(19, 'c6', 'Six stages of intercultural sensitivity', 'Denial, defence, minimisation, acceptance, adaptation, integration.', 'From “What differences?” to “I belong to both”.', 'Putting minimisation before defence.'),
  card(20, 'c6', 'Acceptance or adaptation?', 'Acceptance: respects the other way but behaves as before. Adaptation: changes behaviour to suit it.', 'Learning to negotiate in the local way is adaptation.', 'Calling respect alone adaptation.'),
];

const handwritten = [
  hand({
    n: 1, concept: 'c6', difficulty: 'complex', at: 'b',
    text: 'Three managers talk of a foreign partner that never refuses directly. Meera: “It is a dishonest habit.” Arjun: “It is nothing. People are the same everywhere.” Zoya: “It is their way and a valid one, though I still speak plainly.” At which stages are Meera, Arjun and Zoya, in that order?',
    answer: 'Defence, minimisation, acceptance',
    wrong: [
      ['Defence, minimisation, adaptation', 'Took respect for a change in behaviour.', 'Zoya still speaks plainly, so nothing has been adapted.'],
      ['Denial, minimisation, acceptance', 'Took rejection for not noticing.', 'Meera has noticed the habit and condemns it.'],
      ['Defence, acceptance, minimisation', 'Swapped the last two.', 'Arjun plays the difference down; Zoya respects it.'],
    ],
    hint: 'Rejects, plays down, or respects? And has behaviour changed?',
    why: 'Meera sees the difference and rejects it (defence). Arjun plays it down (minimisation). Zoya respects it but has not changed (acceptance).',
  }),
  hand({
    n: 2, concept: 'c2', difficulty: 'medium', at: 'd',
    text: 'Godavari Paper must tell 300 workers of a new shift time from Monday. Half of them have no email. The union may later ask when the notice was given. Which plan meets both conditions?',
    answer: 'A dated notice on the board, with a copy filed',
    wrong: [
      ['An email to all with a copy filed', 'Overlooked access.', 'Half of the workers have no email and would not get it.'],
      ['An announcement by loudspeaker', 'Overlooked proof.', 'It reaches all who are present but leaves no dated text.'],
      ['A word to the supervisors to pass on', 'Overlooked proof and accuracy.', 'It leaves no record, and the wording may change on the way.'],
    ],
    hint: 'Two conditions: every worker can get it, and there is dated proof.',
    why: 'A notice can be read by workers who have no email, and the dated copy shows when it was given.',
  }),
  hand({
    n: 3, concept: 'c4', difficulty: 'medium', at: 'a',
    text: 'A customer of Suvarna Textiles asks on its open page why a refund is late. An employee replies with the customer’s full name, mobile number and account number, “to be transparent”. What is the main fault?',
    answer: 'Personal details were made public',
    wrong: [
      ['The reply was given on the open page at all', 'Took a public reply for the fault.', 'A polite public reply is right; the private details are not.'],
      ['The reply was too quick', 'Took speed for a fault.', 'A prompt reply is good practice.'],
      ['The reply did not ask for a like', 'Named something to be avoided.', 'Begging for likes is itself a “don’t”.'],
    ],
    hint: 'What can strangers now see?',
    why: 'The public reply should say that the matter is being handled. The name, number and account belong in a private message.',
  }),
  hand({
    n: 4, concept: 'c5', difficulty: 'complex', at: 'c',
    text: 'A plain-speaking engineer emails a partner used to high-context communication: “Your plan will not work. Send a new one.” The partner stops replying. Which reading fits best?',
    answer: 'The partner took a plain, low-context message as rude',
    wrong: [
      ['The partner took a hint for a full message', 'Swapped the two styles.', 'The engineer gave no hint; everything was said openly.'],
      ['The partner could not understand the words', 'Took it for a language barrier.', 'The words are simple. It is the manner that offended.'],
      ['The partner has shown ethnocentrism by reading the email', 'Used a term that does not fit.', 'Reading an email makes no claim that one culture is superior.'],
    ],
    hint: 'How would someone who hints at a refusal hear these two sentences?',
    why: 'In a high-context style a rejection is softened to protect the relation. The bare statement, normal in a low-context style, came across as an insult.',
  }),
  hand({
    n: 5, concept: 'c3', difficulty: 'medium', at: 'b',
    text: 'Nandini, a trainee, brings the managing director of a client firm to meet Harish, the head of accounts at Nandini’s own firm. By business etiquette, who is given first place in the introduction?',
    answer: 'The client’s managing director',
    wrong: [
      ['Harish, as the head of accounts', 'Put a colleague above a client.', 'A client or guest is given first place.'],
      ['Whoever of the two is older', 'Used age.', 'Business introductions do not go by age.'],
      ['Nandini, as the one who is introducing', 'Took the introducer for the honoured person.', 'The introducer presents the other two.'],
    ],
    hint: 'Rank decides, and where does a client stand?',
    why: 'Harish is presented to the client’s managing director, because a client is given first place whatever the age or gender.',
  }),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: tools, manners and cultures'),
  cardsLevel(T, 2, 'Cards: tools, rules and stages'),
  questionLevel(T, 3, 'recognition', 'Name the tool, term or stage', 8, 0.8, { templateIds: ['B04.online-tool', 'B04.culture-term', 'B04.stage-next', 'B04.etiquette'] }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(2, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Channels, posts and cultures', 10, 0.7, { templateIds: ['B04.channel-facts', 'B04.social-facts', 'B04.context-facts', 'B04.culture-practice', 'B04.stage-scene'], handwrittenIds: hwIds(3) }),
  questionLevel(T, 7, 'complex', 'Order, match and judge', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(1, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(3, 5) }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Netiquette', definition: 'Rules of good manners for communicating online.' },
  { term: 'VoIP', definition: 'Voice over Internet Protocol: voice calls carried over the internet.' },
  { term: 'Video conference', definition: 'A live meeting in which people in different places see and hear one another.' },
  { term: 'Cloud computing', definition: 'Storage and software used on demand over the internet and run by a provider.' },
  { term: 'E-commerce', definition: 'Buying and selling over the internet.' },
  { term: 'FAQ', definition: 'Frequently asked questions, listed with their answers.' },
  { term: 'Spam', definition: 'Unwanted messages sent again and again or to a great many people.' },
  { term: 'Etiquette', definition: 'The accepted rules of polite conduct.' },
  { term: 'High-context communication', definition: 'A style in which much of the meaning lies in the setting and in what is left unsaid.' },
  { term: 'Low-context communication', definition: 'A style in which the meaning is put fully into words.' },
  { term: 'Ethnocentrism', definition: 'The belief that one’s own culture is superior to others.' },
  { term: 'Stereotype', definition: 'A fixed idea that all the members of a group are alike.' },
  { term: 'Cultural sensitivity', definition: 'Knowing and accepting cultural differences without judging them.' },
  { term: 'Minimisation', definition: 'The stage at which cultural differences are played down.' },
  { term: 'Adaptation', definition: 'The stage at which a person changes behaviour to work well in another culture.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M5',
    unitTitle: 'Business communication',
    title: 'Internet, social media and intercultural communication',
    summary: 'Internet tools and how to choose a channel, manners online and in business, social media and its risks, high and low context, and the six stages of intercultural sensitivity.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
