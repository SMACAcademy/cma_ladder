/**
 * B04 banks: internet tools, choice of channel, etiquette, social media and intercultural communication.
 * The stages of intercultural sensitivity follow Bennett's model: minimisation plays differences down.
 */
import type { Category, Claim, Examples, Facts, Item, Scene, Sequence } from './B01.kit';

// ---------------------------------------------------------------- c1: internet tools

export const TOOLS: Category[] = [
  { id: 'email', label: 'Email', means: 'Email sends written messages and files to a mailbox, to be read when convenient.', near: 'chat', low: 'email' },
  { id: 'chat', label: 'Instant messaging', means: 'Instant messaging exchanges short typed messages in real time.', near: 'email' },
  { id: 'voip', label: 'VoIP call', means: 'Voice over Internet Protocol (VoIP) carries voice calls over the internet.', near: 'chat', clash: ['video'], low: 'a VoIP call' },
  { id: 'video', label: 'Video conference', means: 'A video conference lets people in different places see and hear one another live.', near: 'chat', clash: ['voip'], low: 'a video conference' },
  { id: 'cloud', label: 'Cloud computing', means: 'Cloud computing gives storage and software on demand over the internet, run by a provider.', near: 'email' },
  { id: 'ecom', label: 'E-commerce', means: 'E-commerce is buying and selling over the internet.', near: 'faq', low: 'e-commerce' },
  { id: 'faq', label: 'FAQ page', means: 'An FAQ page answers the questions that customers ask most often.', near: 'chat', low: 'an FAQ page' },
];

export const TOOL_SCENES: Scene[] = [
  ['{f} sends a two-page quotation with drawings attached to a buyer’s mailbox, to be read the next morning.', 'email', 'A written message with files waits in a mailbox.'],
  ['{p} sends a formal message with a subject line and an attachment to a supplier over the internet.', 'email', 'A subject line and an attachment are marks of email.'],
  ['A customer types a question in a small window on the website of {f}, and {p} types back within seconds.', 'chat', 'Short typed messages go back and forth in real time.'],
  ['The branch in Pune speaks to the branch in Kochi by voice alone, over the internet and not over a telephone line.', 'voip', 'Voice is carried over the internet.'],
  ['Six managers of {f} in six cities see and hear one another live to discuss a plan.', 'video', 'They can see and hear one another from different places.'],
  ['{p} shows a machine part to a buyer abroad, live on screen, and watches the buyer’s face for a reaction.', 'video', 'Both can see and hear each other live.'],
  ['{f} no longer buys servers. It stores its files with a provider, uses more space when needed and opens them from any city.', 'cloud', 'Storage is used on demand and run by a provider.'],
  ['Staff of {f} use accounting software that runs on a provider’s computers, and {f} pays by use.', 'cloud', 'Software is used on demand over the internet.'],
  ['A weaver in a small town sells sarees to buyers across India from a website that takes orders and payment.', 'ecom', 'Goods are bought and sold over the internet.'],
  ['{f} lists its goods on an online store, where customers choose, pay and give an address for delivery.', 'ecom', 'Goods are bought and sold over the internet.'],
  ['The website of {f} has a page with ready answers to “How do I return an item?” and nine other common questions.', 'faq', 'It answers the questions asked most often.'],
  ['To save customers’ time, {f} puts answers to its most common queries on one page of its site.', 'faq', 'It answers the questions asked most often.'],
];

export const TOOL_EX: Examples = {
  email: ['A price list sent to a buyer’s mailbox', 'A message with a subject line and a file attached'],
  chat: ['Typed replies within seconds in a chat window', 'Short typed notes passed live between two desks'],
  voip: ['A voice call carried over the internet', 'A call centre whose voice lines run on the internet'],
  video: ['A live meeting on screen between three cities', 'A job interview by live picture and sound'],
  cloud: ['Files kept with a provider and opened from anywhere', 'Software rented by use and run by a provider'],
  ecom: ['An online shop that takes orders and payment', 'Shoes bought and paid for on a website'],
  faq: ['A web page answering ten common questions', 'Ready answers on how to return goods'],
};

export const ONLINE: Facts = {
  about: 'business communication over the internet',
  hint: 'Think of what it changes: distance, cost, time and risk.',
  yes: [
    ['It lets a small firm reach buyers in distant places', 'A website is open to buyers everywhere.'],
    ['It can cut the cost of travel for meetings', 'Video conferences bring people together without a journey.'],
    ['A personal reply helps, because the parties do not meet', 'It shows the customer that a person is at the other end.'],
    ['It lets staff open shared files from another city', 'Files kept in the cloud can be opened wherever there is access.'],
  ],
  no: [
    ['It works only if both sides are online at the same moment', 'Took live tools for all the tools.', 'An email waits in the mailbox until it is read.'],
    ['It has removed the need for data security', 'Reversed the effect.', 'More data online means a greater need for care.'],
    ['It can be used only by large companies', 'Limited it by size.', 'Small firms gain a wide market at low cost.'],
    ['It cannot carry pictures or sound', 'Took it to be text only.', 'Video calls, voice calls and images all use it.'],
  ],
};

// ---------------------------------------------------------------- c2: choosing a channel

export const CHANNEL_ITEMS: Item[] = [
  {
    q: '{f} must tell {p} in private that {p}’s work is below standard. It wants to see the reaction and answer questions. Which channel meets all of this?',
    a: 'A private face-to-face meeting',
    w: [
      ['A post on the staff message group', 'Overlooked the need for privacy.', 'The whole group would see it.'],
      ['A letter left on {p}’s desk', 'Overlooked the need for a live exchange.', 'A letter shows no reaction and answers no question.'],
      ['A short text message', 'Chose speed over depth.', 'A text gives no view of the reaction and little room for questions.'],
    ],
    e: 'Only the private meeting is confidential, live and lets each side see the other.',
    h: 'Tick off each need: private, live, face visible.',
  },
  {
    q: '{f} has to warn 80 workers of a gas leak within a minute. Which channel meets this need?',
    a: 'A siren and a loudspeaker call',
    w: [
      ['An email to every worker', 'Overlooked that mail may lie unread.', 'Workers on the floor may not see an email for hours.'],
      ['A notice on the main board', 'Overlooked the time limit.', 'Workers would have to walk to the board to read it.'],
      ['A printed circular in each tray', 'Overlooked the time limit.', 'Printing and handing out take far more than a minute.'],
    ],
    e: 'The need is speed to all at once, and sound reaches everyone immediately.',
    h: 'Which one reaches everyone at once?',
  },
  {
    q: '{f} and a supplier settle new contract terms. {f} needs an exact text that both can sign and keep. Which channel meets this need?',
    a: 'A written document',
    w: [
      ['A telephone call', 'Looked at speed, not at the record.', 'A call leaves no text to sign.'],
      ['A video meeting', 'Took a live talk for a record.', 'The meeting may help to agree the terms, but it is not a text to sign.'],
      ['A chat over lunch', 'Used an informal channel for a formal need.', 'It leaves no record at all.'],
    ],
    e: 'A contract needs exact words that can be checked later.',
    h: 'What has to exist when the talk is over?',
  },
  {
    q: 'Engineers of {f} in three cities must look at a cracked part together today, and talk about it live. Travel is not possible. Which channel meets this need?',
    a: 'A video conference',
    w: [
      ['A voice call among the three', 'Overlooked the need to see the part.', 'The crack cannot be seen on a voice call.'],
      ['A letter with a drawing', 'Overlooked the need for a live talk today.', 'It is neither live nor quick.'],
      ['A post on a social media page', 'Took a public page for a work meeting.', 'It is public and is not a live discussion.'],
    ],
    e: 'They need to see and to talk, live and from different places.',
    h: 'See, talk, today, from three cities.',
  },
  {
    q: '{f} wants one identical statement to reach the press on the same day. Which channel is made for this purpose?',
    a: 'A press release',
    w: [
      ['A memorandum', 'Used an internal paper for outsiders.', 'A memo stays inside the organisation.'],
      ['A chat with one reporter', 'Reached only one outlet.', 'Others would get the news late or in other words.'],
      ['Minutes of a meeting', 'Took an internal record for a public statement.', 'Minutes record decisions for the members.'],
    ],
    e: 'A press release is a written statement prepared for the media, the same for all.',
    h: 'Who are the readers?',
  },
  {
    q: '{p} has a yes-or-no question for a colleague who is online now, and the answer is needed in two minutes. No record is needed. Which channel fits best?',
    a: 'An instant message',
    w: [
      ['A formal letter', 'Chose a slow channel.', 'It takes far longer than two minutes.'],
      ['A meeting of the department', 'Called many people for one answer.', 'One colleague can answer in one word.'],
      ['A report with an appendix', 'Chose a heavy form for a light need.', 'A yes-or-no question needs no report.'],
    ],
    e: 'The question is small, urgent and needs no record, so a quick live channel fits.',
    h: 'How big is the question, and how soon is the answer needed?',
  },
  {
    q: '{f} must send each of 500 members the same notice and be able to show later what was sent. Which channel meets both needs?',
    a: 'A circular by email, with a copy kept',
    w: [
      ['A phone call to each of the 500 members', 'Overlooked the need for proof.', 'Calls differ in wording and leave no text.'],
      ['A word passed on through the grapevine', 'Used a channel that changes the message.', 'It is neither the same for all nor recorded.'],
      ['A talk to those who happen to be present', 'Left out those who are absent.', 'It does not reach all 500.'],
    ],
    e: 'It reaches everyone in the same words, and the copy shows what was sent.',
    h: 'Same words for all, and proof.',
  },
  {
    q: 'A message is long, full of figures and will be referred to for months. Which channel suits it?',
    a: 'A written report',
    w: [
      ['A voice message', 'Chose sound for figures.', 'Figures are hard to follow and to find again by ear.'],
      ['A phone call', 'Chose speed over reference.', 'Nothing remains to refer to.'],
      ['A hand signal', 'Chose a channel that can carry very little.', 'A signal cannot carry figures.'],
    ],
    e: 'Writing suits length, figures and later reference.',
    h: 'Which one can be opened again next month?',
  },
];

export const CHANNEL: Facts = {
  about: 'choosing a communication channel',
  hint: 'Match the channel to the need: speed, record, privacy, numbers, feedback.',
  yes: [
    ['A message that may be needed as proof should be in writing', 'Only a record can be produced later.'],
    ['An urgent warning needs the fastest channel available', 'Delay defeats the purpose of a warning.'],
    ['A sensitive personal matter calls for a private channel', 'An open channel would expose the person.'],
    ['Face-to-face talk carries words, tone and body language', 'All three reach the listener at once.'],
    ['The receiver’s access to the channel must be considered', 'An email is of no use to a person with no mailbox.'],
    ['Important talks are often followed by a written note', 'The talk settles the matter and the note records it.'],
  ],
  no: [
    ['The newest channel is always the right one', 'Took new for suitable.', 'What counts is the fit with the message and the receiver.'],
    ['A voice call lets each side see the other’s expression', 'Mixed up a voice call with a video call.', 'A voice call carries words and tone only.'],
    ['Cost should never affect the choice of channel', 'Left out a real factor.', 'Cost is weighed along with speed, record and distance.'],
    ['A public post suits a complaint about one employee', 'Overlooked privacy.', 'It should be raised in private.'],
    ['A letter gives quicker feedback than a phone call', 'Reversed the speeds.', 'A phone call brings an answer at once.'],
    ['One channel must be used for the whole life of a firm', 'Made a rule that does not exist.', 'Different messages need different channels.'],
  ],
};

// ---------------------------------------------------------------- c3: netiquette and etiquette

export const ETIQUETTE_ITEMS: Item[] = [
  {
    q: '{p} types a whole email to a client in capital letters. By the usual rules of netiquette, how is this read?',
    a: 'As shouting',
    w: [
      ['As politeness', 'Took large letters for respect.', 'Capitals suggest a raised voice, not respect.'],
      ['As a secret code', 'Read a hidden meaning.', 'Capitals carry no hidden meaning.'],
      ['As a legal notice', 'Took it for a formal mark.', 'A notice is legal because of its content, not its capitals.'],
    ],
    e: 'All capitals are taken as shouting, so normal sentence case should be used.',
    h: 'What does it feel like to read?',
  },
  {
    q: 'What is netiquette?',
    a: 'Rules of good manners for communicating online',
    w: [
      ['Rules for joining a computer to a network', 'Took it for a technical term.', 'It is about manners, not about cables.'],
      ['Laws on the tax to be paid on goods sold on a website', 'Took it for tax law.', 'It is a code of conduct, not a tax.'],
      ['Software that blocks unwanted emails', 'Took it for a spam filter.', 'It is about how people behave.'],
    ],
    e: 'The word joins “net” and “etiquette”.',
    h: 'Split the word into two.',
  },
  {
    q: '{p} gets a chain email that promises luck if it is sent to 20 people. What does good netiquette require at work?',
    a: 'Not forwarding it',
    w: [
      ['Forwarding it to 20 clients', 'Did what the chain asks.', 'It fills other inboxes with useless mail.'],
      ['Forwarding it to close colleagues only', 'Made the nuisance smaller but kept it.', 'It is still useless mail at work.'],
      ['Replying to all who received it', 'Added to the clutter.', 'A reply to all makes even more useless mail.'],
    ],
    e: 'Chain mail wastes time and looks unprofessional.',
    h: 'Does anyone need this message?',
  },
  {
    q: '{p} joins a call with a client and must put the client on hold. What does good telephone manners require?',
    a: 'Asking first and keeping the wait short',
    w: [
      ['Pressing hold without a word to the client', 'Left the client guessing.', 'The client may think that the line is dead.'],
      ['Leaving the client on hold until the client gives up', 'Used the hold to avoid the call.', 'It shows no respect for the client’s time.'],
      ['Talking to others with the line open', 'Let the client hear private talk.', 'It is rude and may reveal private matters.'],
    ],
    e: 'The client’s time and consent should be respected.',
    h: 'What would you want if you were the caller?',
  },
  {
    q: 'In a business setting, on what basis are people introduced to one another?',
    a: 'By rank or position',
    w: [
      ['By age, the eldest first', 'Used a social custom.', 'In business, position decides and age does not.'],
      ['By gender', 'Used an old social custom.', 'In business, position decides and gender does not.'],
      ['By height', 'Chose something with no bearing.', 'It has no place in an introduction.'],
    ],
    e: 'Business introductions follow rank, with a client or guest given the first place.',
    h: 'What matters in an organisation?',
  },
  {
    q: '{p} calls a meeting at {f}. Whom should {p} invite?',
    a: 'Only those with a part to play in it',
    w: [
      ['Everyone in the firm, so that no one feels left out', 'Took numbers for courtesy.', 'It wastes the time of people who are not needed.'],
      ['Only those who are sure to agree', 'Took a meeting for applause.', 'Useful doubts would not be heard.'],
      ['Anyone who is free at that hour', 'Chose by free time.', 'Being free does not make a person relevant.'],
    ],
    e: 'A meeting works best when each person there has a role in it.',
    h: 'Whose presence does the agenda need?',
  },
  {
    q: '{p} receives a rude email and feels angry. What is the sound course?',
    a: 'Wait, then reply politely to the facts',
    w: [
      ['Reply at once in the same tone', 'Answered rudeness with rudeness.', 'The record will show both sides as rude.'],
      ['Send it to the whole firm with a comment', 'Made a private matter public.', 'It spreads the quarrel.'],
      ['Reply with a row of angry symbols', 'Sent a mood in place of an answer.', 'Symbols do not deal with the point.'],
    ],
    e: 'An email lasts. A calm reply to the facts protects both the relation and the record.',
    h: 'How will the reply look next week?',
  },
  {
    q: 'In an online meeting {p} is not speaking, and a dog is barking nearby. What should {p} do?',
    a: 'Mute the microphone until it is time to speak',
    w: [
      ['Leave the microphone on to show attention', 'Took an open microphone for interest.', 'The noise disturbs everyone.'],
      ['Speak louder than the dog all through', 'Fought noise with noise.', '{p} is not due to speak at all.'],
      ['Ask the others to stop talking', 'Put the burden on the others.', 'The noise is on {p}’s side.'],
    ],
    e: 'Muting removes the noise at its source.',
    h: 'Who can remove the noise most easily?',
  },
];

export const NETIQUETTE: Facts = {
  about: 'manners in emails and online messages',
  hint: 'Good manners online save the reader’s time and trust.',
  yes: [
    ['A greeting should fit the relation with the reader', '“Dear Ms Rao” suits a client one has not met.'],
    ['Earlier messages in a thread should be read before replying', 'The answer may already be there.'],
    ['The “high importance” mark should be used rarely', 'If every mail is urgent, none is.'],
    ['Slang and text-speak are out of place in a formal email', '“u” for “you” looks careless to a client.'],
    ['A prompt reply is a courtesy, even if only to say when', 'It tells the sender that the mail was received.'],
  ],
  no: [
    ['A row of exclamation marks makes a request more polite', 'Took excitement for courtesy.', 'It looks excited or impatient, not polite.'],
    ['Reply all should be used for every answer', 'Took more readers for better manners.', 'It fills the inboxes of people who do not need it.'],
    ['A subject line may be left blank in a formal email', 'Dropped a part the reader needs.', 'The reader cannot tell what the mail is about.'],
    ['A large file should be sent to a full mailing list without asking', 'Overlooked the readers’ inboxes.', 'It clogs inboxes; a link is better.'],
    ['Private emails may be passed on without thought for the sender', 'Overlooked the sender’s trust.', 'It breaks the sender’s confidence.'],
  ],
};

export const MANNERS: Facts = {
  about: 'business etiquette',
  hint: 'Respect for people and for their time.',
  yes: [
    ['Arriving on time for a meeting is a mark of respect', 'It shows regard for the time of others.'],
    ['A meeting should have an agenda known to those invited', 'They can then come prepared.'],
    ['A client is given the first place in an introduction', 'In business a client or guest ranks above a colleague.'],
    ['A client’s secrets are not discussed with others', 'Keeping confidence is part of professional conduct.'],
  ],
  no: [
    ['Interrupting a speaker shows interest', 'Took interruption for interest.', 'It is rude; one should wait for a turn.'],
    ['A client may be phoned at any hour', 'Overlooked the client’s time.', 'Calls at odd hours are a disturbance.'],
    ['Etiquette matters with clients but not with colleagues', 'Limited it to outsiders.', 'Colleagues deserve the same courtesy.'],
    ['A person should call oneself “Mr” or “Ms” in an introduction', 'Used a title for oneself.', 'One gives one’s full name; titles are for others.'],
  ],
};

// ---------------------------------------------------------------- c4: social media

export const SOCIAL_ITEMS: Item[] = [
  {
    q: 'A customer posts a polite complaint on the page of {f}. Which first step is right?',
    a: 'Reply politely in public and offer to sort it out',
    w: [
      ['Delete the complaint and say nothing', 'Hid the problem.', 'Others may have seen it, and silence looks like guilt.'],
      ['Post the customer’s phone number in reply', 'Revealed personal data.', 'Personal details must not be made public.'],
      ['Reply that the customer is always complaining', 'Attacked the customer.', 'It harms the firm’s name.'],
    ],
    e: 'A courteous public reply shows that the firm listens. Personal details can be taken up in private.',
    h: 'Everyone is watching how the firm replies.',
  },
  {
    q: '{p} sees a post saying that a rival of {f} has gone bankrupt and wants to share it on the firm’s page. What must {p} do first?',
    a: 'Check that it is true from a reliable source',
    w: [
      ['Share it quickly before others do', 'Put speed before truth.', 'A false statement on a rival can harm it and bring legal trouble.'],
      ['Share it and add “not sure if this is true”', 'Took a doubt for a defence.', 'It still spreads the claim.'],
      ['Share it from a personal account', 'Moved the act to another account.', 'The claim is still unchecked.'],
    ],
    e: 'What is read on social media must be verified before it is repeated.',
    h: 'What if it turns out to be false?',
  },
  {
    q: '{f} posts the same sales message twelve times a day in every group it can join. What is this called?',
    a: 'Spamming',
    w: [
      ['Networking', 'Took repetition for relations.', 'Networking builds relations by two-way contact.'],
      ['Benchmarking', 'Took a term from management.', 'Benchmarking is comparing one’s work with the best.'],
      ['Proofreading', 'Took a term from writing.', 'Proofreading is checking a text for slips.'],
    ],
    e: 'Repeated unwanted messages are spam; they drive followers away.',
    h: 'Did anyone ask for these messages?',
  },
  {
    q: '{f} sells machine parts to other companies only. Which network fits its audience by its nature?',
    a: 'A network made for professional contacts',
    w: [
      ['A popular site for sharing holiday photos', 'Chose by popularity.', 'Its users are there for leisure, not for machine parts.'],
      ['A game played by school children', 'Overlooked who the buyers are.', 'School children do not buy machine parts.'],
      ['A page for sharing home recipes', 'Overlooked who the buyers are.', 'The readers are home cooks.'],
    ],
    e: 'A firm should be where its buyers are. Business buyers are found on professional networks.',
    h: 'Who buys machine parts?',
  },
  {
    q: 'An employee of {f} posts a photo of a product that is not yet launched. Which risk of social media does this show?',
    a: 'Confidential information leaks out',
    w: [
      ['A password is stolen', 'Named a different risk.', 'No one broke into an account.'],
      ['Customers stop using the internet', 'Named something that does not follow.', 'The post does not have that effect.'],
      ['The product becomes the property of the network', 'Mixed up a post with a transfer of the product.', 'Posting a photo does not transfer the product.'],
    ],
    e: 'One careless post can reveal plans to rivals, so firms lay down who may post what.',
    h: 'What did outsiders learn?',
  },
  {
    q: '{p} manages the page of {f} and deletes a wrong post after two hours. Why is the harm not fully undone?',
    a: 'Others may have copied or shared it already',
    w: [
      ['A deleted post always comes back by itself', 'Made up a feature.', 'The post does not return; copies of it may remain.'],
      ['Deleting a post is against the law', 'Made up a rule.', 'A firm may take down its own post.'],
      ['Only the reader can delete a post', 'Mixed up the reader with the owner.', 'The owner of the page can delete it.'],
    ],
    e: 'A post spreads quickly and copies stay, so it must be checked before it is made.',
    h: 'What can readers do in two hours?',
  },
  {
    q: 'Which act by {f} makes its social media page more credible?',
    a: 'Keeping the profile complete and up to date',
    w: [
      ['Buying 10,000 false followers', 'Took numbers for trust.', 'False followers mislead people and do not buy.'],
      ['Asking every visitor to like each post', 'Took begging for engagement.', 'It makes the firm look needy.'],
      ['Leaving the last post as it was three years ago', 'Took silence for dignity.', 'An idle page makes visitors doubt the firm.'],
    ],
    e: 'A full and active profile tells visitors that the firm is real and attentive.',
    h: 'What would you check before trusting a firm’s page?',
  },
  {
    q: 'Which is a gain from social media that a printed leaflet cannot give {f}?',
    a: 'Customers can answer at once and in public',
    w: [
      ['The message can include a picture', 'Named something a leaflet also has.', 'A leaflet can carry pictures too.'],
      ['The message can name the price', 'Named something a leaflet also has.', 'A leaflet can state a price too.'],
      ['The message can be in Tamil, Hindi or English', 'Named something a leaflet also has.', 'A leaflet can be in any language.'],
    ],
    e: 'Social media is two-way and immediate; a leaflet is one-way.',
    h: 'Which one lets the reader talk back?',
  },
];

export const SOCIAL: Facts = {
  about: 'the use of social media by a business',
  hint: 'It is quick, public and two-way.',
  yes: [
    ['A business should keep its official and personal accounts apart', 'A private opinion may otherwise be taken as the firm’s.'],
    ['Spelling mistakes in posts lower the firm’s credibility', 'Readers judge care by the text.'],
    ['Posts should suit the audience of each network', 'Audiences differ from one network to another.'],
    ['Criticism should be answered calmly', 'The whole audience sees how the firm behaves.'],
    ['A post may be copied before it is deleted', 'Readers can share or save it within seconds.'],
    ['It is a two-way channel', 'Customers can answer, ask and complain.'],
  ],
  no: [
    ['The same automatic message suits every network', 'Overlooked the differences in audience.', 'Each network has its own readers and style.'],
    ['A large number of followers proves that they are buyers', 'Took numbers for sales.', 'Followers may be false or not interested.'],
    ['Every post should ask people to buy', 'Took it for a sales counter.', 'Useful and interesting content keeps readers; constant selling loses them.'],
    ['Defamation law does not apply to online posts', 'Thought that the law stops at the internet.', 'A published online statement can be defamatory too.'],
    ['Complaints are best met with silence', 'Took silence for safety.', 'Unanswered complaints harm the firm’s name.'],
    ['What is posted there is always true', 'Trusted without checking.', 'Posts must be verified before being relied on.'],
  ],
};

export const SOCIAL_CLAIMS: Claim[] = [
  { a: 'A firm should check a post before publishing it.', r: 'A post can be copied before it is deleted.', is: 'explains', why: 'Because copies remain, a mistake cannot be fully undone. That is the reason for checking first.' },
  { a: 'Employees need clear rules on what they may post about the firm.', r: 'A careless post can reveal confidential information.', is: 'explains', why: 'The danger of a leak is the reason for the rules.' },
  { a: 'A firm should change its message to suit each network.', r: 'The audience differs from one network to another.', is: 'explains', why: 'The difference in audience is the reason for changing the message.' },
  { a: 'A firm should reply politely to criticism on its page.', r: 'Social media can carry videos.', is: 'no link', why: 'Both are true, but the ability to carry videos does not explain polite replies.' },
  { a: 'Social media can reach a large number of people at low cost.', r: 'A complete profile makes a page more credible.', is: 'no link', why: 'Both are true, but a complete profile does not explain the reach or the cost.' },
  { a: 'Social media lets customers talk back to a firm.', r: 'Social media is a one-way channel.', is: 'reason false', why: 'Customers can talk back because it is two-way, so the reason is false.' },
  { a: 'News seen on social media should be verified.', r: 'Everything on social media is checked before it is posted.', is: 'reason false', why: 'Nobody checks most posts in advance, and that is why the reader must verify them.' },
  { a: 'Buying false followers is a sound way to gain trust.', r: 'False followers do not buy the firm’s goods.', is: 'assertion false', why: 'False followers mislead the public and destroy trust, so the assertion is false.' },
  { a: 'Frequent repetition of one sales message keeps followers.', r: 'Followers may leave a page that spams them.', is: 'assertion false', why: 'Repeated sales messages are spam and drive followers away, so the assertion is false.' },
];

// ---------------------------------------------------------------- c5: culture

export const CULTURE: Category[] = [
  { id: 'high', label: 'High-context communication', means: 'In high-context communication much of the meaning lies in the setting, the relation and what is left unsaid.', near: 'low' },
  { id: 'low', label: 'Low-context communication', means: 'In low-context communication the meaning is put fully and directly into words.', near: 'high' },
  { id: 'ethno', label: 'Ethnocentrism', means: 'Ethnocentrism is the belief that one’s own culture is superior to others.', near: 'stereo' },
  { id: 'stereo', label: 'Stereotyping', means: 'Stereotyping is assuming that every member of a group has the same fixed traits.', near: 'ethno' },
  { id: 'sens', label: 'Cultural sensitivity', means: 'Cultural sensitivity is knowing and accepting cultural differences without judging them.', near: 'ethno' },
];

export const CULTURE_SCENES: Scene[] = [
  ['A partner says, “We will think about it with care,” and pauses. {p}, who knows the setting, understands it as a polite no.', 'high', 'The meaning lies in the pause and the setting, not in the words.'],
  ['In a meeting nobody states the problem. All present understand it from who is silent and who was not invited.', 'high', 'The meaning lies in what is left unsaid.'],
  ['A buyer expects long talks about family first, and takes the way of speaking as seriously as the words of the deal.', 'high', 'The relation and the setting carry much of the meaning.'],
  ['A partner writes, “No. The price is too high by ₹ 40 a unit. Clause 7 must also be changed.”', 'low', 'Everything is said directly in words.'],
  ['A firm’s culture is to spell out every step, date and duty in the contract and to leave nothing to be understood.', 'low', 'The meaning is put fully into words.'],
  ['A manager from abroad says exactly what is meant and expects others to do the same, with no hints.', 'low', 'Nothing is left to the setting.'],
  ['{p} says, “Our way of greeting is the proper one. The others are backward.”', 'ethno', 'One’s own culture is held to be superior.'],
  ['A manager of {f} judges a foreign team’s customs as wrong only because they differ from those at home.', 'ethno', 'One’s own culture is made the standard for all.'],
  ['{p} assumes that a new colleague is fond of music because “everyone from that state is”.', 'stereo', 'One trait is assumed for every member of a group.'],
  ['{q} expects a visitor to be late because “people from that country always are”.', 'stereo', 'One trait is assumed for every member of a group.'],
  ['Before a visit abroad, {p} learns how meetings are run there and follows that way without calling it odd.', 'sens', 'The difference is known and accepted without judging.'],
  ['{f} asks its foreign guests what food they avoid and plans the lunch to suit them, with no remarks.', 'sens', 'The difference is respected without judging.'],
];

export const HIGH: Facts = {
  about: 'high-context communication',
  hint: 'High context: much is understood without being said.',
  yes: [
    ['Much of the meaning is in the setting and the relation', 'The listener reads the situation as well as the words.'],
    ['A refusal may be hinted at and not stated', 'A direct “no” may be avoided to protect the relation.'],
    ['Silence may carry a meaning', 'What is not said is part of the message.'],
    ['An outsider may easily miss part of the message', 'The outsider does not share the background.'],
  ],
  no: [
    ['Every point is stated fully in words', 'Swapped high and low context.', 'That is low-context communication.'],
    ['The relation between the parties has no effect on the meaning', 'Swapped high and low context.', 'The relation carries much of the meaning.'],
    ['It means that the message is of high importance', 'Took “high” to mean important.', '“High” refers to how much meaning lies in the context.'],
    ['It can take place only in writing', 'Tied it to one medium.', 'It relies on setting, tone and silence, which are strongest face to face.'],
  ],
};

export const LOW: Facts = {
  about: 'low-context communication',
  hint: 'Low context: the words carry the meaning.',
  yes: [
    ['The words themselves carry most of the meaning', 'Little is left to be read from the setting.'],
    ['Detailed written terms are preferred', 'What matters is what has been put into words.'],
    ['A plain “no” is acceptable', 'Direct speech is expected and is not taken as an insult.'],
    ['A newcomer can follow it without knowing the background', 'The message explains itself.'],
  ],
  no: [
    ['Hints and silence carry most of the meaning', 'Swapped high and low context.', 'That is high-context communication.'],
    ['It means that the message is of low importance', 'Took “low” to mean unimportant.', '“Low” refers to how little depends on the context.'],
    ['It is a sign that the speaker is uneducated', 'Judged a culture.', 'It is a style of communication, not a lack.'],
    ['Business terms are best left unwritten in it', 'Swapped high and low context.', 'Low-context parties want the terms in words.'],
  ],
};

export const PRACTICE_ITEMS: Item[] = [
  {
    q: 'A manager of {f} from a direct, low-context culture hears a partner from a high-context culture say, “That may be difficult.” What is the main danger?',
    a: 'Missing a polite refusal',
    w: [
      ['Hearing a refusal as an insult', 'Expected the opposite style.', 'The words are gentle; the danger is that the refusal goes unnoticed.'],
      ['Receiving too many written terms', 'Swapped the two styles.', 'The partner has said little, and not too much.'],
      ['Losing the phone connection', 'Named a physical barrier.', 'The trouble lies in culture, not in equipment.'],
    ],
    e: 'In a high-context style a “no” may be only hinted at, and a direct listener may take the words literally.',
    h: 'What might the partner really mean?',
  },
  {
    q: '{p} is to speak through an interpreter to foreign buyers. Which practice helps?',
    a: 'Short sentences and no idioms',
    w: [
      ['Jokes and proverbs from home', 'Overlooked how badly these translate.', 'Humour and idioms often lose their meaning in another language.'],
      ['Ten-minute stretches without a pause', 'Overlooked the interpreter’s task.', 'The interpreter cannot hold so much at a time.'],
      ['A louder voice than usual', 'Treated a language gap as deafness.', 'The buyers can hear; they do not know the language.'],
    ],
    e: 'Plain, short sentences can be translated correctly and quickly.',
    h: 'What is easy to translate?',
  },
  {
    q: 'A thumbs-up is friendly in one country and rude in another. What does this tell a business traveller?',
    a: 'Gestures do not mean the same everywhere',
    w: [
      ['Gestures have no meaning at all', 'Went too far.', 'They do have a meaning; it varies.'],
      ['Gestures are safer than words abroad', 'Drew the opposite lesson.', 'An unknown gesture may offend.'],
      ['Gestures should be made larger abroad', 'Took it for a problem of size.', 'Size does not change what the gesture means there.'],
    ],
    e: 'The meaning of a sign is given by the culture, so it should be learnt before it is used.',
    h: 'One sign, two meanings: why?',
  },
  {
    q: '{f} opens an office in a country where lunch meetings are not held during a month of fasting. Which response shows cultural sensitivity?',
    a: 'Moving its meetings to another hour',
    w: [
      ['Keeping lunch meetings, as at head office', 'Made head office the standard.', 'It ignores the local practice.'],
      ['Asking the staff to drop the practice', 'Asked others to change their culture.', 'Sensitivity means respecting the practice.'],
      ['Closing the office for good', 'Overreacted.', 'A change of hour is all that is needed.'],
    ],
    e: 'The firm respects the practice and still gets its work done.',
    h: 'Respect the practice and keep the work going.',
  },
  {
    q: '{f} writes “the meeting is on 05/06”, meaning 5 June, to a partner abroad. The partner comes on 6 May. What would have prevented this?',
    a: 'Writing the month in words',
    w: [
      ['Writing the date in capitals', 'Changed the look and not the meaning.', '05/06 stays unclear in any style.'],
      ['Sending the same line twice', 'Repeated the doubt.', 'It would be misread twice.'],
      ['Leaving out the date', 'Removed the fact itself.', 'The partner would not know when to come.'],
    ],
    e: 'Some countries write the day first and others the month first. “5 June” can be read in only one way.',
    h: 'How many ways can 05/06 be read?',
  },
  {
    q: 'Which is a sound way to avoid ethnocentrism?',
    a: 'Learn about a culture before judging its practices',
    w: [
      ['Assume that others think just as you do', 'Took one’s own view as universal.', 'That assumption is part of the problem.'],
      ['Treat your own customs as the standard for all others', 'Described ethnocentrism itself.', 'It measures others by one’s own culture.'],
      ['Avoid all contact with other cultures', 'Ran away from the issue.', 'Contact and knowledge reduce prejudice.'],
    ],
    e: 'Premature judgement feeds ethnocentrism; knowledge weakens it.',
    h: 'What comes before a fair judgement?',
  },
  {
    q: 'A buyer in a relationship-centred culture spends the first meeting on tea and family talk. What should {p} of {f} do?',
    a: 'Join in, and raise the business when the host does',
    w: [
      ['Cut it short and open the price list at once', 'Used the direct style everywhere.', 'It may be taken as a lack of respect.'],
      ['Conclude that the buyer has no interest', 'Misread the style.', 'Building the relation is a part of the business there.'],
      ['Leave politely and send the terms by post the next day', 'Walked away from the relation.', 'It throws away the trust being built.'],
    ],
    e: 'Following the host’s lead respects the way in which trust is built there.',
    h: 'What is the host trying to build?',
  },
  {
    q: 'An advertisement of {f} is translated word for word for a foreign market, and people there find it rude. What was left out?',
    a: 'A check by someone who knows the local culture',
    w: [
      ['A larger budget for printing the same words', 'Took money for the cure.', 'More copies would spread the rude text further.'],
      ['A louder version of the text on local radio', 'Took volume for the cure.', 'It is the meaning that offends.'],
      ['A version in capital letters for clarity', 'Took style for the cure.', 'Capitals would make it worse.'],
    ],
    e: 'Words carry local associations. A local reader would have caught the problem.',
    h: 'Who would have noticed?',
  },
];

// ---------------------------------------------------------------- c6: stages of intercultural sensitivity

export const STAGES: Category[] = [
  { id: 'denial', label: 'Denial', means: 'In denial a person does not notice that cultural differences exist.', near: 'min' },
  { id: 'defence', label: 'Defence', means: 'In defence a person sees the differences but treats them as bad and one’s own culture as right.', near: 'denial' },
  { id: 'min', label: 'Minimisation', means: 'In minimisation a person plays the differences down and stresses that all people are alike.', near: 'accept' },
  { id: 'accept', label: 'Acceptance', means: 'In acceptance a person respects the other culture as equally valid while keeping to one’s own.', near: 'adapt' },
  { id: 'adapt', label: 'Adaptation', means: 'In adaptation a person changes behaviour to work well within the other culture.', near: 'accept' },
  { id: 'integ', label: 'Integration', means: 'In integration a person moves easily between cultures and feels part of both.', near: 'adapt' },
];

export const STAGE_SCENES: Scene[] = [
  ['{p} works beside people from four countries and has never noticed any difference in how they work.', 'denial', 'The differences have not even been noticed.'],
  ['Asked about cultural differences with the new branch abroad, a manager of {f} says, “What differences?”', 'denial', 'The person is not aware of any difference.'],
  ['{p} says, “They do it differently, and their way is simply wrong.”', 'defence', 'The difference is seen but treated as bad.'],
  ['A manager of {f} notes every foreign custom and criticises each one as inferior to those at home.', 'defence', 'The difference is seen but treated as bad.'],
  ['{p} says, “Deep down we are all the same, so there is no need to dwell on small differences.”', 'min', 'The differences are played down.'],
  ['A manager of {f} waves away a question on local customs: “People are people everywhere.”', 'min', 'The differences are played down.'],
  ['{p} says, “Their way is different from ours and just as valid,” but goes on working in the old way.', 'accept', 'The other way is respected, but behaviour has not changed.'],
  ['A manager of {f} respects a partner’s customs fully but does not yet practise them.', 'accept', 'There is respect without a change of behaviour.'],
  ['{p}, posted abroad, has learnt to greet, negotiate and write in the local way when working there.', 'adapt', 'Behaviour is changed to suit the other culture.'],
  ['A manager of {f} shifts to indirect, polite refusals when dealing with a partner who expects them.', 'adapt', 'Behaviour is changed to suit the other culture.'],
  ['{p} has lived in two cultures for years, moves between them without effort and feels at home in both.', 'integ', 'The person belongs to both cultures.'],
  ['A senior of {f} no longer sees one culture as “mine” and the other as “theirs”, and switches between the two naturally.', 'integ', 'The person belongs to both cultures.'],
];

export const STAGE_EX: Examples = {
  denial: ['“What differences? I see none.”', '“Culture has never come up here.”'],
  defence: ['“Our way is right and theirs is wrong.”', '“Their customs are inferior to ours.”'],
  min: ['“Deep down, all people are the same.”', '“These differences are too small to matter.”'],
  accept: ['“Their way is as valid as mine, though I keep to mine.”', '“I respect that custom but do not follow it.”'],
  adapt: ['“When I work there, I do it their way.”', '“I have changed how I negotiate with them.”'],
  integ: ['“I belong to both cultures and move freely between them.”', '“Both ways are my own now.”'],
};

export const STAGE_ORDER: Sequence[] = [
  {
    of: 'the model of growing intercultural sensitivity',
    unit: 'stage',
    steps: [
      ['Denial', 'It comes first, because no difference has yet been noticed.'],
      ['Defence', 'A difference must be noticed before it can be attacked.'],
      ['Minimisation', 'Hostility fades first; only then are the differences called small.'],
      ['Acceptance', 'The differences must be taken seriously before they can be respected.'],
      ['Adaptation', 'Respect comes first, and a change in behaviour follows.'],
      ['Integration', 'It comes last, when both cultures have become one’s own.'],
    ],
    hint: 'From not seeing, through rejecting and playing down, to respecting, adjusting and belonging.',
  },
];
