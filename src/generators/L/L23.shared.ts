/** L23 E-contracts and electronic signatures: the frame, the topic's builders and the banks of statements. */
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L23';
export const FRAME = 'Answer on the Information Technology Act, 2000 as amended and the Indian Contract Act, 1872, as in force now.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- c1: validity

export const VALID: Stmt[] = [
  T('form', 'A contract is not unenforceable merely because it was made by electronic means.', 'Section 10A says that electronic form alone is no reason to refuse enforcement.', 'Thought an online contract has no legal force.'),
  F('form', 'A contract made by email has to be repeated on paper before it can be enforced.', 'Section 10A accepts offers and acceptances sent in electronic form.', 'Thought paper is always needed.'),
  T('contract', 'An online contract still needs free consent, capacity and a lawful object.', 'Section 10A deals only with the form; the Indian Contract Act supplies the other tests.', 'Thought the electronic form replaces the ordinary tests.'),
  F('minor', 'An online purchase by a person aged 15 binds that person like any other.', 'A minor is not competent to contract, on paper or online.', 'Let the electronic form cure a lack of capacity.'),
  T('sign', 'Many contracts, online and on paper, are valid without any signature at all.', 'A signature is needed only where a law or the parties require one; most contracts may even be oral.', 'Thought every contract must be signed.'),
  F('sign', 'Every electronic contract is void unless both parties sign it digitally.', 'Consent may be shown by conduct such as a click; a digital signature is needed only where a law or the parties ask for it.', 'Made a signature a condition of every contract.'),
  T('stage', 'Section 10A covers proposals, acceptances and revocations sent electronically.', 'It names proposals, acceptances and the revocation of either, expressed in electronic form.', 'Thought only the final contract may be electronic.'),
  F('record', 'A law that asks for writing can never be satisfied by an electronic record.', 'Section 4 accepts an electronic record that can be used later, unless the document is excluded.', 'Forgot the legal recognition of electronic records.'),
  T('proof', 'An electronic record can be used as evidence if the law of evidence is followed.', 'The Bharatiya Sakshya Adhiniyam, 2023 allows it and asks for a certificate in certain cases.', 'Thought a court accepts only paper.'),
  F('void', 'An agreement for an unlawful object becomes enforceable if it is made on a website.', 'Electronic form does not cure an unlawful object.', 'Let the electronic form cure an unlawful object.'),
];

// ---------------------------------------------------------------- c2: click-wrap, browse-wrap, shrink-wrap

export const WRAPS: Stmt[] = [
  T('click', 'In a click-wrap agreement the user accepts by an act such as clicking “I agree”.', 'The click is the acceptance.', 'Mixed up click-wrap with browse-wrap.'),
  F('click', 'A click on “I agree” can never be an acceptance, because nothing is written by hand.', 'Acceptance may be shown by conduct, and electronic form is no bar.', 'Thought acceptance needs handwriting.'),
  T('browse', 'In a browse-wrap arrangement, use of the site is treated as consent to its terms.', 'No click on the terms is asked for.', 'Mixed up browse-wrap with click-wrap.'),
  F('browse', 'Browse-wrap terms bind a user who had no reasonable notice that any terms existed.', 'Without notice of the terms there is no real consent to them.', 'Thought terms on a site bind everyone who opens it.'),
  T('shrink', 'In a shrink-wrap agreement, terms in a package are accepted by opening or using it.', 'The name comes from the plastic wrapping of boxed software.', 'Mixed up shrink-wrap with click-wrap.'),
  F('shrink', 'A shrink-wrap agreement is one that buyer and seller negotiate line by line before the sale.', 'Its terms are fixed by the seller and come with the product.', 'Thought standard terms are negotiated.'),
  T('cart', 'Goods displayed on a website with a price are ordinarily an invitation to make an offer.', 'The buyer’s order is the offer, which the seller may accept or refuse.', 'Took a display for an offer.'),
  F('cart', 'A shop is bound to sell as soon as a visitor puts an item in the online cart.', 'Putting an item in the cart is not yet an order, and an order still has to be accepted.', 'Took a cart for a concluded contract.'),
  T('unfair', 'A court may refuse to enforce a hidden and grossly unfair term even after a click.', 'A click shows assent, but standard terms can still be tested for undue influence, public policy and fairness.', 'Thought a click ends every question.'),
  F('edit', 'A seller can change the terms of a completed online order without the buyer’s consent.', 'A contract is changed only by the agreement of both sides, or as its own terms allow.', 'Thought the owner of the site can rewrite a contract.'),
];

// ---------------------------------------------------------------- c3: attribution and acknowledgment

export const SENDER: Stmt[] = [
  T('auto', 'A message sent by a program that the originator set up counts as sent by the originator.', 'Section 11 attributes it to the originator, whether the program was set up by the originator or for the originator.', 'Thought only a message typed by a person counts.'),
  F('auto', 'An automatic reply can never be treated as coming from the person whose system sent it.', 'Section 11 attributes the output of a programmed system to the originator.', 'Thought a machine’s message belongs to nobody.'),
  T('agent', 'A message sent by a person with authority to act for the originator is attributed to the originator.', 'This is one of the three cases in Section 11.', 'Thought the originator must press the key.'),
  F('agent', 'A message sent by a stranger who stole a password is attributed to the account holder in every case.', 'A stranger has no authority, so Section 11 by itself does not attribute the message to the account holder.', 'Looked at the account and not at authority.'),
  T('mode', 'If no form of acknowledgment is agreed, any communication or conduct that shows receipt is enough.', 'Section 12 accepts an automatic reply, a message or conduct such as sending the goods.', 'Thought only a signed receipt will do.'),
  F('mode', 'An acknowledgment of receipt has no effect unless it is signed with a digital signature.', 'Section 12 asks for no special form unless the parties have agreed on one.', 'Added a condition that the section does not contain.'),
  T('bind', 'If the originator says that a message binds only on acknowledgment, it is treated as unsent until acknowledged.', 'Section 12 deems the record never sent if the acknowledgment does not come.', 'Thought sending is enough whatever the originator said.'),
  F('bind', 'If acknowledgment was requested but not made a condition, silence cancels the message at once.', 'The originator may first give notice, fix a reasonable time, and only then treat the message as never sent.', 'Skipped the notice.'),
  T('who', 'The person who sends an electronic record, or on whose behalf it is sent, is the originator.', 'An intermediary that only carries the message is not the originator.', 'Took the carrier for the sender.'),
  F('who', 'The company whose network carries an email from one person to another is its originator.', 'It is an intermediary; the originator is the person who sends the record.', 'Took the carrier for the sender.'),
];

// ---------------------------------------------------------------- c4: time and place

export const CLOCK: Stmt[] = [
  T('out', 'A message is dispatched when it enters a computer resource that the originator does not control.', 'Section 13 fixes the moment of dispatch in this way.', 'Took the moment of writing for the moment of dispatch.'),
  F('out', 'A message is dispatched when it is typed and saved in the originator’s own drafts folder.', 'It is still under the originator’s control at that point.', 'Took saving for sending.'),
  T('named', 'A message sent to the inbox that the addressee named is received once it enters that inbox.', 'It need not have been opened or read.', 'Waited for the message to be read.'),
  F('named', 'A message sent to the inbox that the addressee named is received only when it is read.', 'Entry into the named inbox is enough.', 'Waited for the message to be read.'),
  T('other', 'A message sent to an inbox other than the named one is received when it is retrieved.', 'The sender did not use the agreed route, so entry alone is not enough.', 'Applied the rule for the named inbox.'),
  F('other', 'A message sent to an inbox other than the named one is never received, even if it is opened.', 'It is received when the addressee retrieves it.', 'Thought a wrong route defeats the message for good.'),
  T('place', 'A message is received at the addressee’s place of business, wherever the server is.', 'Section 13 looks at the place of business and not at the machines.', 'Looked at the place of the server.'),
  F('place', 'A message is treated as sent from the city where the originator happens to be travelling.', 'It is treated as sent from the originator’s place of business, unless otherwise agreed.', 'Looked at where the person was.'),
  T('main', 'Where a trader has several places of business, the principal one is the one that counts.', 'Section 13 picks the principal place of business.', 'Picked the branch that handled the message.'),
  F('agree', 'The parties can never agree on a time of receipt that is different from the one in the Act.', 'The rules on time and place apply unless the originator and the addressee agree otherwise.', 'Thought the rules cannot be changed by agreement.'),
];

// ---------------------------------------------------------------- c5: signatures

export const SIGNS: Stmt[] = [
  T('kind', 'A digital signature is one kind of electronic signature.', 'Electronic signature is the wider term and includes a digital signature.', 'Reversed the wider and the narrower term.'),
  F('kind', 'Digital signature is the wider term, and an electronic signature is one form of it.', 'It is the other way round.', 'Reversed the wider and the narrower term.'),
  T('keys', 'A digital signature is made with the private key and checked with the public key.', 'The two keys form a pair: one is kept secret and the other is shared.', 'Swapped the two keys.'),
  F('keys', 'A digital signature is made with the public key so that anyone can make it.', 'Only the holder of the private key can make it; the public key is for checking.', 'Swapped the two keys.'),
  T('change', 'If a digitally signed record is altered, checking the signature shows that something has changed.', 'The signature is tied to the hash result of the record, which changes with the record.', 'Thought a signature only names the signer.'),
  F('scan', 'A photograph of a handwritten signature pasted into a file is a digital signature.', 'A digital signature uses a key pair and a hash function; a picture does neither.', 'Took a picture of a signature for a digital signature.'),
  T('equal', 'Where a law asks for a signature, an electronic signature of the prescribed kind satisfies it.', 'Section 5 gives it the same standing, except for documents that the Act excludes.', 'Thought only ink satisfies the law.'),
  F('issuer', 'Any business may issue Digital Signature Certificates to the public without a licence.', 'Certifying Authorities need a licence from the Controller of Certifying Authorities.', 'Forgot the licence.'),
  T('proof', 'A court presumes that an electronic agreement signed electronically by both sides was made by them.', 'Section 85 of the Bharatiya Sakshya Adhiniyam, 2023 says so. The other side may still prove that it was not.', 'Thought an electronic signature must be proved afresh in every case.'),
  F('proof', 'A court must accept what a signature certificate says, even against clear proof that it is wrong.', 'Section 87 of the Bharatiya Sakshya Adhiniyam, 2023 only presumes it to be correct until the contrary is proved.', 'Took a presumption for final proof.'),
  T('aadhaar', 'Signing online through Aadhaar e-KYC is a recognised form of electronic signature.', 'The Second Schedule to the Act lists this technique.', 'Thought only a token with a key pair is recognised.'),
  F('share', 'The holder of a digital signature may freely give the private key to colleagues.', 'The holder must take reasonable care to keep control of the private key.', 'Treated the private key like the public key.'),
];

// ---------------------------------------------------------------- c6: excluded documents

export const EXCLUDED: Stmt[] = [
  T('will', 'A will cannot be made as an electronic record under the Act.', 'The First Schedule keeps wills outside the Act.', 'Thought the Act covers every document.'),
  F('will', 'A will is valid if the person making it signs it with a digital signature.', 'Wills are listed in the First Schedule, so the Act does not apply to them.', 'Thought a digital signature brings a will within the Act.'),
  T('trust', 'A trust deed is outside the Act, so it cannot be made electronically under it.', 'Trusts are listed in the First Schedule.', 'Forgot that trusts are listed.'),
  F('cheque', 'A cheque can never exist in electronic form, as every negotiable instrument is excluded.', 'Cheques are left out of the exclusion, and the Negotiable Instruments Act provides for a cheque in electronic form.', 'Read the exclusion of negotiable instruments as covering cheques.'),
  T('note', 'A demand promissory note in favour of a bank regulated by the Reserve Bank may be electronic.', 'The change made in 2022 took such notes out of the exclusion.', 'Forgot the exception in the Schedule.'),
  F('note', 'A promissory note between two friends may be made as an electronic record.', 'Only notes in favour of, or endorsed by, the regulated bodies named in the Schedule are let in.', 'Stretched the exception for regulated lenders to everyone.'),
  T('land', 'A contract for the sale of land is not on the list of excluded documents.', 'The list has no such entry, though the laws on stamps and registration still apply.', 'Added a document that is not on the list.'),
  F('land', 'As electronic form is now allowed, a sale deed of land needs no registration.', 'The removal of the entry did not touch the Registration Act; the deed must still be registered.', 'Thought the Act replaces registration.'),
  T('poa', 'A power of attorney between two individuals is outside the Act.', 'Only a power given to a regulated body, such as a bank, is let in.', 'Stretched the exception for regulated lenders to everyone.'),
  F('lease', 'A contract for the supply of goods is one of the documents excluded from the Act.', 'It is not in the First Schedule; ordinary trade contracts may be electronic.', 'Added a document that is not on the list.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { VALID, WRAPS, SENDER, CLOCK, SIGNS, EXCLUDED };
