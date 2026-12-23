/** L24 Crossing of cheques: the frame, the topic's builders and the banks of statements. */
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L24';
export const FRAME = 'Answer under the Negotiable Instruments Act, 1881, as in force now.';

/** Account payee crossing rests on banking usage and Reserve Bank directions and not on the Act. */
export const PAYEE_NOTE = 'For an account payee crossing, take the directions of the Reserve Bank of India to banks as applying.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- c1: open cheques and general crossing

export const GENERAL: Stmt[] = [
  T('lines', 'Two parallel lines drawn across the face of a cheque are enough to cross it generally.', 'Section 123 needs no words between the lines.', 'Thought words are needed between the lines.'),
  F('lines', 'Two parallel lines on a cheque have no effect unless “& Co.” is written between them.', 'The lines alone make a general crossing; the words are optional.', 'Thought words are needed between the lines.'),
  T('counter', 'The holder of a crossed cheque cannot be paid in cash over the counter by the drawee bank.', 'A crossed cheque is paid only through a bank.', 'Thought a crossing makes no difference at the counter.'),
  F('counter', 'A crossed cheque may be paid in cash at the counter if the holder shows proof of identity.', 'Proof of identity does not lift the crossing; the cheque is paid only to a banker.', 'Let proof of identity replace the crossing.'),
  T('open', 'A cheque with no crossing is called an open cheque and may be paid at the counter.', 'Nothing on it tells the bank to pay only through another bank.', 'Thought every cheque must go through an account.'),
  F('invalid', 'An open cheque is invalid until the drawer or some holder of it crosses it.', 'Crossing is a choice. An open cheque is valid.', 'Thought crossing is needed to make a cheque valid.'),
  T('purpose', 'Crossing makes it easier to trace the person for whom payment was collected.', 'The money passes through a bank account, so there is a record.', 'Missed the purpose of crossing.'),
  F('transfer', 'A cheque can no longer be transferred once it has been crossed generally.', 'A general crossing controls how it is paid, not whether it can be transferred.', 'Mixed up payment with transfer.'),
  T('draft', 'The rules on crossing also apply to a bank draft.', 'Section 131A extends the rules on crossed cheques to drafts.', 'Thought only cheques can be crossed.'),
  F('bill', 'The rules on crossing are meant for promissory notes given between traders.', 'The rules are for cheques, and for drafts through Section 131A.', 'Stretched crossing to promissory notes.'),
];

// ---------------------------------------------------------------- c2: special crossing

export const SPECIAL: Stmt[] = [
  T('name', 'The name of a bank written across the face of a cheque crosses it specially to that bank.', 'Section 124 says that adding the name is itself a crossing.', 'Thought the name of a bank needs lines as well.'),
  F('name', 'A special crossing has no effect unless two parallel lines are also drawn.', 'The name of the banker across the face is enough; lines are usual but not essential.', 'Thought the name of a bank needs lines as well.'),
  T('payto', 'A cheque crossed specially is paid only to the bank named or its collecting agent.', 'Section 126 limits payment in this way.', 'Thought any bank may collect it.'),
  F('payto', 'A cheque crossed specially to one bank may be collected by any other bank in the city.', 'Only the bank named, or its agent for collection, may be paid.', 'Treated a special crossing as a general one.'),
  T('two', 'The drawee bank refuses a cheque crossed specially to two banks, unless one is the other’s agent.', 'Section 127 allows a second name only for an agent for collection.', 'Thought either bank may be paid.'),
  F('two', 'If a cheque is crossed specially to two unconnected banks, the first to present it is paid.', 'Section 127 tells the drawee bank to refuse payment.', 'Settled the matter by speed.'),
  T('again', 'The bank named in a special crossing may cross the cheque again to its agent for collection.', 'Section 125 gives this power to the banker to whom the cheque is crossed.', 'Thought a second special crossing is never allowed.'),
  F('person', 'The name of the payee’s father written across the face of a cheque is a special crossing.', 'A special crossing needs the name of a banker.', 'Took any name for the name of a banker.'),
  T('safer', 'A special crossing is stricter than a general crossing.', 'A general crossing allows any bank to collect; a special crossing allows one.', 'Ranked the two crossings the wrong way round.'),
  F('branch', 'A special crossing is valid only if it names the bank on which the cheque is drawn.', 'It names the bank that is to collect the money, not the bank that is to pay.', 'Mixed up the paying bank with the collecting bank.'),
];

// ---------------------------------------------------------------- c3: not negotiable

export const NOTNEG: Stmt[] = [
  T('title', 'A person who takes a cheque crossed “not negotiable” gets no better title than the giver had.', 'Section 130 says so, even for a person who paid value in good faith.', 'Gave the taker the protection of a holder in due course.'),
  F('title', 'An honest buyer of a stolen cheque crossed “not negotiable” becomes its owner.', 'The thief had no title, and Section 130 stops the thief from giving a better one.', 'Gave the taker the protection of a holder in due course.'),
  T('transfer', 'A cheque crossed “not negotiable” can still be transferred.', 'The words limit the title that passes; they do not stop a transfer.', 'Read “not negotiable” as “not transferable”.'),
  F('transfer', 'The words “not negotiable” in a crossing mean that the cheque cannot be given to anyone else.', 'It can be transferred, but the taker gets only the title of the giver.', 'Read “not negotiable” as “not transferable”.'),
  T('add', 'A general crossing and a special crossing can each carry the words “not negotiable”.', 'Sections 123 and 124 both allow the words.', 'Thought the words go with one kind of crossing only.'),
  F('alone', 'The words “not negotiable” alone, without lines or a bank’s name, make a crossing.', 'The words are an addition to a crossing. By themselves they do not cross the cheque.', 'Took the words for a crossing.'),
  T('good', 'If the giver had a good title, the taker of a “not negotiable” cheque also gets a good title.', 'The taker gets whatever title the giver had, and here that was good.', 'Thought the words spoil every title.'),
  F('bank', 'The words “not negotiable” tell the drawee bank not to pay the cheque.', 'The bank pays it like any other crossed cheque; the words concern title.', 'Took a rule about title for an order to stop payment.'),
  T('warn', 'The words “not negotiable” warn a buyer to be sure of the seller’s title.', 'The buyer takes the risk of a defect in that title.', 'Missed the purpose of the words.'),
  F('payee', 'Only the payee’s bank may write “not negotiable” on a crossed cheque.', 'A drawer may write the words, and a holder may add them to a crossed cheque.', 'Gave the power to the wrong person.'),
];

// ---------------------------------------------------------------- c4: account payee

export const PAYEE: Stmt[] = [
  T('source', 'The words “account payee” come from banking practice and are not defined in the Act.', 'Sections 123 to 131A do not mention them; practice and Reserve Bank directions give them their effect.', 'Looked for a definition in the Act.'),
  F('source', 'Section 124 defines an account payee crossing.', 'Section 124 deals with special crossing; the Act does not define account payee.', 'Mixed up account payee with special crossing.'),
  T('credit', 'The words “account payee” direct the collecting bank to credit the account of the named payee.', 'A bank that credits someone else acts against the direction and may be liable.', 'Thought the words are for the paying bank alone.'),
  F('credit', 'A bank may credit an account payee cheque to the account of the payee’s friend on a phone request.', 'The Reserve Bank has told banks not to collect such a cheque for anyone but the payee.', 'Let a request override the direction.'),
  T('cash', 'An account payee cheque is not paid in cash at the counter.', 'It is meant to be credited to the payee’s account.', 'Treated it as an open cheque.'),
  F('cash', 'The payee of an account payee cheque may insist on cash from the drawee bank.', 'The direction is to credit an account, so cash is refused.', 'Treated it as an open cheque.'),
  T('risk', 'A bank that credits an account payee cheque to a stranger can hardly claim to have taken care.', 'Ignoring a plain direction on the cheque is strong evidence of negligence.', 'Thought good faith is enough.'),
  F('same', 'An account payee crossing means the same as an open cheque with the payee’s name.', 'An open cheque may be paid in cash; an account payee cheque goes to the payee’s account.', 'Ignored the crossing.'),
  T('name', 'An account payee crossing is also called a restrictive crossing.', 'It restricts the account to which the money may be credited.', 'Took “restrictive” for a special crossing.'),
  F('bank', 'An account payee crossing must name the bank where the payee has an account.', 'No bank need be named; any bank where the payee has an account may collect.', 'Mixed up account payee with special crossing.'),
];

// ---------------------------------------------------------------- c5: who may cross

export const WHO: Stmt[] = [
  T('drawer', 'The drawer may cross a cheque when drawing it.', 'The drawer may cross it generally or specially.', 'Thought only the holder can cross.'),
  F('drawer', 'Only the drawer of a cheque can cross it.', 'Section 125 also gives the holder, and in one case a bank, the power to cross.', 'Forgot the holder’s power to cross.'),
  T('holder', 'The holder of an open cheque may cross it generally or specially.', 'Section 125 gives the holder this choice.', 'Thought only the drawer can cross.'),
  F('remove', 'The holder of a cheque crossed specially may change the crossing back to a general one.', 'Section 125 lets a holder make a crossing stricter, not looser.', 'Let the holder loosen a crossing.'),
  T('upgrade', 'The holder of a cheque crossed generally may cross it specially.', 'Section 125 lets the holder take this further step.', 'Thought a crossing can never be changed.'),
  F('erase', 'The holder may rub out a crossing in order to collect cash.', 'The crossing is a material part of the cheque, and a holder has no power to remove it.', 'Let the holder loosen a crossing.'),
  T('words', 'The holder may add “not negotiable” to a cheque that is already crossed.', 'Section 125 allows it for general and special crossings.', 'Thought only the drawer can add the words.'),
  F('anybank', 'Any bank through which a cheque passes may cross it specially to a bank of its choice.', 'Only the bank to which it is specially crossed may cross it again, and only to its agent for collection.', 'Gave every bank the power of the named bank.'),
  T('agent', 'A bank named in a special crossing may name another bank as its agent for collection.', 'This is the one case in which a second special crossing is good.', 'Thought a second special crossing is never allowed.'),
  F('court', 'A cheque can be crossed only with the permission of the drawee bank.', 'No permission is needed; the Act gives the power directly.', 'Added a permission that the Act does not ask for.'),
];

// ---------------------------------------------------------------- c6: the paying bank

export const PAYING: Stmt[] = [
  T('duecourse', 'A bank that pays a crossed cheque in due course is placed as if it had paid the true owner.', 'Section 128 protects both the bank and a drawer whose cheque had reached the payee.', 'Thought the bank must pay twice.'),
  F('duecourse', 'A bank that pays a crossed cheque in the proper way must pay again if the cheque was stolen.', 'Section 128 treats the payment as made to the true owner.', 'Thought the bank must pay twice.'),
  T('cash', 'A bank that pays a crossed cheque in cash is liable to the true owner for the loss caused.', 'Section 129 makes the bank answer for payment otherwise than in due course.', 'Thought the bank is always safe.'),
  F('cash', 'A bank that pays a crossed cheque in cash is safe if the person looked honest.', 'The crossing was plain, so paying cash was wrong whatever the person looked like.', 'Let good looks replace the crossing.'),
  T('hidden', 'An honest and careful bank is protected if a crossing had been erased without trace.', 'It paid in good faith and without negligence, and the crossing did not appear at presentment.', 'Held the bank liable for what could not be seen.'),
  F('hidden', 'A bank that took every care is still liable for cash paid on a cheque whose crossing was erased.', 'Payment in good faith and without negligence is protected if the crossing did not appear.', 'Held the bank liable for what could not be seen.'),
  T('general', 'A drawee bank pays a cheque crossed generally only to a banker.', 'Section 126 allows payment to a banker and to nobody else.', 'Thought the payee may be paid directly in cash.'),
  F('general', 'A cheque crossed generally may be paid only to the bank named by the drawer on the telephone.', 'Any bank may collect a cheque crossed generally.', 'Treated a general crossing as a special one.'),
  T('drawer', 'A bank that pays on a forged signature of the drawer cannot charge the drawer’s account.', 'There was never an order from the drawer to pay, and the crossing does not change that.', 'Stretched the protection to a forged cheque.'),
  F('duty', 'The paying bank may ignore a crossing if the drawer has enough money in the account.', 'The balance decides whether to pay; the crossing decides to whom.', 'Mixed up the balance with the crossing.'),
];

// ---------------------------------------------------------------- c7: the collecting bank

export const COLLECT: Stmt[] = [
  T('three', 'A collecting bank is protected if it acts in good faith, without negligence and for a customer.', 'Section 131 sets these conditions for a crossed cheque.', 'Left out one of the conditions.'),
  F('three', 'A collecting bank is protected by good faith alone, however careless it was.', 'Section 131 also asks for the absence of negligence.', 'Left out the duty of care.'),
  T('open', 'Section 131 gives no protection for collecting a cheque that was not crossed.', 'It covers only cheques crossed generally, or specially to that bank.', 'Stretched the section to open cheques.'),
  F('stranger', 'Section 131 protects a bank that collects a crossed cheque for a stranger with no account.', 'The bank must receive the payment for a customer.', 'Forgot that the person must be a customer.'),
  T('credit', 'The bank keeps its protection even if it credits the customer before the cheque is paid.', 'An explanation to Section 131 says so.', 'Thought early credit destroys the protection.'),
  F('check', 'A bank may open an account without checking who the person is and still be free of negligence.', 'Failing to check a new customer is a common form of negligence.', 'Thought care begins only when the cheque arrives.'),
  T('draft', 'The protection of a collecting bank extends to crossed bank drafts.', 'Section 131A applies the same rules to drafts.', 'Thought only cheques are covered.'),
  F('duty', 'The collecting bank is the bank on which the cheque is drawn.', 'That is the paying bank. The collecting bank receives the money for its customer.', 'Swapped the two banks.'),
  T('owner', 'Without the protection of Section 131 a bank may have to pay the true owner of the cheque.', 'Collecting a cheque for a person without title is a wrong against the true owner.', 'Thought only the thief is liable.'),
  F('image', 'A bank that sends an image of a cheque has no duty to look at the cheque itself.', 'An explanation to Section 131 asks it to check that the cheque is genuine on its face.', 'Thought electronic clearing removes the duty of care.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { GENERAL, SPECIAL, NOTNEG, PAYEE, WHO, PAYING, COLLECT };
