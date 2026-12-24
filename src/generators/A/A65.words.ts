/** A65 word templates: kinds of capital, the price of an issue, uses of the premium, entries, calls, forfeiture, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const capitalMatch = matchTemplate({
  id: 'A65.match-kind-of-capital',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each kind of share capital with what it means.',
  heads: ['Kind', 'Meaning'],
  pairs: [
    ['Authorised capital', 'The most that the memorandum lets the company issue'],
    ['Issued capital', 'The part that has been offered to investors'],
    ['Subscribed capital', 'The part that investors have agreed to take'],
    ['Called-up capital', 'The part that shareholders have been asked to pay so far'],
    ['Paid-up capital', 'The part asked for that has really come in'],
    ['Reserve capital', 'The part that may be asked for only if the company is wound up'],
  ],
  hints: ['Put them in order of time: permitted, offered, taken, asked for, received.'],
});

const PRICE_FACTS: Fact[] = [
  fact('Shares that a company issues at a discount are void, unless the Act makes an exception.', 'Shares that a company issues at a discount are valid if the members approve the price.', 'Section 53 forbids such an issue. The money must be returned with interest at 12% a year.'),
  fact('The premium on an issue is the part of the issue price above the face value.', 'The premium on an issue is the part of the market price above the issue price.', 'Both figures are fixed by the company. The market price does not enter the books.'),
  fact('A premium received on shares is credited to an account of its own.', 'A premium received on shares is credited to Share Capital with the face value.', 'Section 52 wants it in Securities Premium, as it may be used only for certain purposes.'),
  fact('Preference shares as well as equity shares may be issued at a premium.', 'Only equity shares, and not preference shares, may be issued at a premium.', 'Section 52 speaks of shares in general.'),
  fact('A forfeited share may be sold again below its face value.', 'A forfeited share may not be sold again below its face value.', 'The money kept from the first holder makes up the difference, so the company has received the full value in all.'),
  fact('Subscribed capital may be less than the capital issued.', 'Subscribed capital is always equal to the capital issued.', 'Investors may ask for fewer shares than the company has offered.'),
  fact('In a book-built issue the final price is fixed after the bids have come in.', 'In a book-built issue the final price is fixed before bids are invited.', 'Investors bid within a price band, and the bids show what price the issue can bear.'),
  fact('Lenders whose debt becomes shares under a restructuring scheme that follows Reserve Bank rules may be given those shares below face value.', 'Lenders whose debt becomes shares under any private agreement may be given those shares below face value.', 'Section 53 has an exception for a statutory resolution plan or restructuring scheme that follows those rules.'),
];
const priceFacts = factTemplate({ id: 'A65.true-on-the-issue-price', conceptId: 'c1', difficulty: 'easy', about: 'the price at which a company issues shares', facts: PRICE_FACTS, hints: ['Compare what the company receives with the face value.'] });

type Use = 'every' | 'wide' | 'none';
const usePick = pickTemplate<Use>({
  id: 'A65.pick-a-use-of-the-premium',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    every: { label: 'Open to every company', chosen: 'Chose a use that every company may make of the premium.', means: 'It is in both sub-sections.' },
    wide: { label: 'Open to companies outside section 52(3)', chosen: 'Chose a use open only to companies outside section 52(3).', means: 'It is in section 52(2) only.' },
    none: { label: 'Open to no company', chosen: 'Chose a use that is on neither list.', means: 'It is in neither sub-section.' },
  },
  asks: {
    every: 'Section 52(2) lists the uses of securities premium. For a prescribed class of companies, section 52(3) puts a narrower list in its place. Which of these uses is on both lists?',
    wide: 'Section 52(2) lists the uses of securities premium. For a prescribed class of companies, section 52(3) puts a narrower list in its place. Which of these uses is in section 52(2) but not in section 52(3)?',
    none: 'Section 52(2) lists the uses of securities premium. For a prescribed class of companies, section 52(3) puts a narrower list in its place. Which of these uses is on neither list?',
  },
  hints: ['The narrower list is about equity shares only: bonus shares, the cost of an issue, and a buy-back.'],
  items: [
    item('Paying up new equity shares to be given as fully paid bonus shares', 'every', 'wide', 'A fully paid bonus issue is a use open to every company.'),
    item('Writing off the commission on an issue of equity shares', 'every', 'wide', 'The cost of issuing equity shares is on both lists.'),
    item('Writing off the printing and legal costs of an issue of equity shares', 'every', 'none', 'The expenses of issuing equity shares are on both lists.'),
    item('Buying back equity shares under section 68', 'every', 'none', 'A buy-back is on both lists.'),
    item('Writing off the preliminary expenses of forming the company', 'wide', 'none', 'Preliminary expenses are in section 52(2) alone.'),
    item('Writing off the discount allowed on an issue of debentures', 'wide', 'every', 'The narrower list has nothing on debentures.'),
    item('Providing the premium payable when debentures are redeemed', 'wide', 'every', 'Premium on redemption is in section 52(2) alone.'),
    item('Writing off the commission on an issue of debentures', 'wide', 'every', 'The narrower list covers the cost of equity issues only.'),
    item('Paying a cash dividend to the holders of equity shares', 'none', 'every', 'Securities premium is not a profit, so no dividend comes out of it.'),
    item('Paying the last call for holders of partly paid shares', 'none', 'every', 'Both lists speak of fully paid bonus shares, not of partly paid shares made full.'),
    item('Writing off a trading loss of the year', 'none', 'wide', 'A trading loss is on neither list.'),
    item('Writing off obsolete stock of the company', 'none', 'wide', 'The lists cover dealings in the company’s own securities and its formation, not losses on goods.'),
  ],
});

const PREMIUM_FACTS: Fact[] = [
  fact('Securities premium may be used to issue fully paid bonus shares.', 'Securities premium may be used to pay a dividend in cash.', 'A bonus issue keeps the money in the company. A dividend would pay out what is treated like capital.'),
  fact('Using securities premium for a purpose outside the law’s list counts as a reduction of share capital.', 'Using securities premium for a purpose outside the law’s list needs only a decision of the Board.', 'Section 52 applies the rules on reduction of capital to it.'),
  fact('Premium that was called but not received is taken out of Securities Premium when the shares are forfeited.', 'Premium that was called but not received stays in Securities Premium when the shares are forfeited.', 'It was credited when it fell due. As it will not come in, the credit is cancelled.'),
  fact('Premium already received stays in Securities Premium when the shares are forfeited.', 'Premium already received moves to Forfeited Shares when the shares are forfeited.', 'The money has come in for a purpose fixed by law, and the forfeiture does not change that.'),
  fact('In the Balance Sheet, securities premium is part of Reserves and Surplus.', 'In the Balance Sheet, securities premium is part of Share Capital.', 'Share Capital shows face value. The premium is shown apart from it.'),
  fact('A company bound by section 52(3) may charge the cost of an equity issue to securities premium.', 'A company bound by section 52(3) may charge the cost of a debenture issue to securities premium.', 'The narrower list allows the cost of issuing equity shares alone.'),
  fact('A reissue of forfeited shares above the face value adds to securities premium.', 'A reissue of forfeited shares above the face value adds the excess to Share Capital.', 'Share Capital never takes more than the face value.'),
  fact('A company outside section 52(3) may write off preliminary expenses against securities premium.', 'A company outside section 52(3) must charge preliminary expenses to Share Capital.', 'Section 52(2) names preliminary expenses among the uses.'),
];
const premiumStatements = statementsTemplate({ id: 'A65.statements-on-securities-premium', conceptId: 'c2', difficulty: 'medium', about: 'securities premium', facts: PREMIUM_FACTS, hints: ['Treat the premium almost like capital.'] });

type E = 'due' | 'late' | 'gone' | 'again';
const entries = classifyTemplate<E>({
  id: 'A65.entry-for-the-event',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    due: { label: 'Debit the call account, credit Share Capital', chosen: 'Chose the entry for a call that is made.', means: 'This entry records money that shareholders are asked to pay.' },
    late: { label: 'Debit Calls in Arrears, credit the call account', chosen: 'Chose the entry for a call that is not paid.', means: 'This entry moves money that has not come in to an account of its own.' },
    gone: { label: 'Debit Share Capital, credit Calls in Arrears and Forfeited Shares', chosen: 'Chose the entry for a forfeiture.', means: 'This entry takes shares away from a holder who has not paid.' },
    again: { label: 'Debit Bank and Forfeited Shares, credit Share Capital', chosen: 'Chose the entry for a reissue at a discount.', means: 'This entry sells forfeited shares again below their paid-up value.' },
  },
  ask: 'The shares were issued at par, and the company keeps a Calls in Arrears Account. What is the entry?',
  hints: ['Is money asked for, missing, or coming in? Is a holder losing shares or gaining them?'],
  items: [
    item('The Board makes the first call on all the shares.', 'due', 'late', 'The call becomes a debt of the shareholders and a part of called-up capital.'),
    item('The last instalment on the shares falls due today.', 'due', 'again', 'What is asked for is credited to capital, whether or not it has been paid.'),
    item('The Board resolves to ask for the unpaid ₹ 3 on every share.', 'due', 'gone', 'This makes a call. No holder has yet failed to pay it.'),
    item('The call was made last month. One holder has not paid it.', 'late', 'gone', 'The sum is moved out of the call account. The holder still has the shares.'),
    item('All but 200 shares have paid the second call. The Board gives these holders more time.', 'late', 'gone', 'The call account is closed, and the missing sum is shown as arrears.'),
    item('The books are closed for the year with a part of the last call still not received.', 'late', 'due', 'The arrears are shown apart and are deducted from called-up capital.'),
    item('After due notice, a holder who has not paid two calls loses the shares.', 'gone', 'late', 'The capital called on them is taken back, the arrears end, and the money received is kept.'),
    item('The Board cancels the holding of a member whose calls have been unpaid for a year.', 'gone', 'again', 'The shares return to the company, which keeps what was paid on them.'),
    item('The company takes back 500 shares, as the notice to pay the call has run out.', 'gone', 'late', 'Capital falls by what was called up. The money received is credited to an account of its own.'),
    item('Shares taken back from one member are sold to another for less than their face value.', 'again', 'gone', 'The new holder’s money and a part of the sum kept make up the paid-up value.'),
    item('Forfeited shares of ₹ 10 each are given to a new holder as fully paid for ₹ 8 each.', 'again', 'due', 'The missing ₹ 2 a share is met from the money kept on forfeiture.'),
    item('A buyer is found for shares that were forfeited last year. The buyer pays ₹ 60 for a fully paid share of ₹ 100.', 'again', 'gone', 'Share Capital is credited in full, and ₹ 40 comes from the sum kept.'),
  ],
});

const CALL_FACTS: Fact[] = [
  fact('Table F limits interest on calls in arrears to 10% a year.', 'Table F limits interest on calls in arrears to 12% a year.', 'The 12% is for calls paid in advance, unless a general meeting decides otherwise.'),
  fact('A company needs power in its articles to accept calls in advance.', 'A company may accept calls in advance even if its articles are silent.', 'Section 50 asks for this power. Table F contains it.'),
  fact('A member has no votes for money paid in advance of a call.', 'A member has extra votes for money paid in advance of a call.', 'Section 50 gives votes for it only once the money has been called up.'),
  fact('Calls in advance are shown as a liability until the call is made.', 'Calls in advance are shown as part of Share Capital until the call is made.', 'The money has not been called, so it is not capital yet. It goes under Other Current Liabilities.'),
  fact('The note on Share Capital shows calls in arrears as a deduction.', 'The note on Trade Receivables shows calls in arrears as an asset.', 'Share Capital must show what has really been paid.'),
  fact('Interest on calls in advance is a cost to the company even in a year of loss.', 'Interest on calls in advance is paid only in a year of profit.', 'It is interest on money lent to the company, not a dividend.'),
  fact('The Board may waive interest on calls in arrears where Table F applies.', 'The Board must charge interest on calls in arrears where Table F applies.', 'Table F lets the Board charge a lower rate or none.'),
  fact('Money paid in advance of a call earns no dividend under Table F.', 'Money paid in advance of a call earns the same dividend as paid-up capital under Table F.', 'Such money earns interest, and is not treated as paid on the share.'),
];
const callStatements = statementsTemplate({ id: 'A65.statements-on-calls', conceptId: 'c4', difficulty: 'medium', about: 'calls in arrears and calls in advance', facts: CALL_FACTS, hints: ['One sum is owed to the company, the other is held by it before its time.'] });

const FORFEIT_FACTS: Fact[] = [
  fact('On forfeiture, Share Capital is debited with the sum called up on the shares.', 'On forfeiture, Share Capital is debited with the face value, called up or not.', 'Only what was called had been credited to it.'),
  fact('A company may forfeit shares only if its articles give the power.', 'A company may forfeit shares even if its articles do not give the power.', 'Forfeiture takes away property, so the power must be there, and the notice they ask for must be given.'),
  fact('Until the shares are reissued, the balance of Forfeited Shares is shown under Share Capital.', 'Until the shares are reissued, the balance of Forfeited Shares is shown as Capital Reserve.', 'Nobody knows the profit before the shares are sold again.'),
  fact('The discount on a reissue may not be more than the sum forfeited on those shares.', 'The discount on a reissue may be any sum that the Board thinks fit.', 'Both sums together must make up the paid-up value of the share.'),
  fact('If only some of the forfeited shares are reissued, the profit on those alone goes to Capital Reserve.', 'If only some of the forfeited shares are reissued, the whole balance of Forfeited Shares goes to Capital Reserve.', 'The money received on the other shares is needed for the day when they are sold.'),
  fact('A holder may surrender shares of free will if the articles allow it, and the entries are like those of a forfeiture.', 'A holder may surrender shares only after the company has sent the notice that comes before a forfeiture.', 'In a surrender the holder acts first, so the company need not take the shares away.'),
  fact('The person whose shares were forfeited has no claim to the profit on a reissue.', 'The person whose shares were forfeited is paid the profit on a reissue.', 'The shares belong to the company. Its profit is of a capital nature.'),
  fact('Profit on the reissue of forfeited shares is not credited to the Statement of Profit and Loss.', 'Profit on the reissue of forfeited shares is credited to the Statement of Profit and Loss.', 'It comes from the company’s own shares, so it is a capital profit.'),
  fact('Money received on a share before it is forfeited is not returned to the holder.', 'Money received on a share before it is forfeited is returned to the holder.', 'The company keeps it and credits the part that was capital to Forfeited Shares.'),
];
const forfeitFacts = factTemplate({ id: 'A65.true-on-forfeiture', conceptId: 'c5', difficulty: 'medium', about: 'the forfeiture of shares', facts: FORFEIT_FACTS, hints: ['The company keeps the money, but it is not a profit until the shares are sold again.'] });
const reissueTf = tfTemplate({ id: 'A65.tf-forfeited-shares', conceptId: 'c6', difficulty: 'easy', facts: FORFEIT_FACTS, hints: ['Follow the money received from the first holder.'] });

const SCENES: Scene[] = [
  {
    stem: 'A public company in need of cash offers its shares of ₹ 10 each at ₹ 9 to anyone who applies. The members have passed a special resolution for it. The shares are not sweat equity. What is the position?',
    correct: 'The shares are void, and the money goes back with interest',
    wrong: [
      err('The issue stands, as the members have approved the price', 'Thought that the members can allow a discount.', 'Section 53 does not depend on their consent.', true),
      err('The issue stands if ₹ 1 a share is charged to Securities Premium', 'Tried to cover the discount from the premium.', 'Section 52 does not list this use, and the price itself is against the law.'),
      err('The issue stands once the Registrar has been told of the discount', 'Thought that a filing makes it lawful.', 'A return filed with the Registrar does not lift the ban in section 53.'),
    ],
    why: 'Section 53 forbids an issue at a discount. Shares issued so are void, and the company has to refund the money with interest at 12% a year.',
  },
  {
    stem: 'A company forfeits 300 shares of ₹ 10 each on which ₹ 7 of capital a share has been received. It sells all of them again as fully paid at ₹ 4 each. Has it issued shares at a discount in breach of section 53?',
    correct: 'No, as ₹ 11 in all has been received for each share',
    wrong: [
      err('Yes, as ₹ 4 is below the face value of ₹ 10', 'Looked at the second price alone.', 'The sum kept from the first holder counts as well.', true),
      err('No, as section 53 is about preference shares only', 'Limited the section to one class.', 'It covers every share. The reason lies in the money already received.'),
      err('Yes, unless the first holder agrees to the price', 'Asked for the consent of the first holder.', 'That holder has lost the shares and has no say in the reissue.'),
    ],
    why: '₹ 7 from the first holder and ₹ 4 from the second make ₹ 11, which is more than the face value.',
  },
  {
    stem: 'A company pays its promoters for their work in forming it by giving them 5,000 fully paid shares of ₹ 10 each. The company has other intangible assets, but this work gives it none that it controls. It charges such costs at once to the Statement of Profit and Loss. Which entry records the issue?',
    correct: 'Debit an expense of formation, credit Share Capital',
    wrong: [
      err('Debit Goodwill, credit Share Capital', 'Recorded the cost of formation as an asset.', 'Goodwill arises when a business is bought. The cost of starting one is an expense under AS 26.', true),
      err('Debit Bank, credit Share Capital', 'Recorded a receipt of cash.', 'The promoters paid with their work, not with money.'),
      err('Debit Share Capital, credit Bank', 'Recorded a return of capital.', 'Shares have been given, so capital rises.'),
    ],
    why: 'The shares pay for services. The cost of starting a business gives the company no asset of its own under AS 26, so it is an expense.',
  },
  {
    stem: 'A shareholder of a company that has adopted Table F sends ₹ 40,000 with the allotment money for a call that is not yet due. The company’s year ends before the call is made. How is this ₹ 40,000 shown in the Balance Sheet?',
    correct: 'As a current liability, outside Share Capital',
    wrong: [
      err('As Share Capital, because it was paid on shares', 'Took money received as money called up.', 'It becomes capital only when the call is made.', true),
      err('As Securities Premium, because it is above the sum asked for', 'Took an early payment as a premium.', 'It is a part of the face value that was paid too soon.'),
      err('As a deduction from calls in arrears of other members', 'Set one member’s money against another’s debt.', 'Each member’s account stands alone.'),
    ],
    why: 'Until the call is made the company owes this money to the shareholder. It is held under Other Current Liabilities.',
  },
  {
    stem: 'A company has forfeited 1,000 shares. ₹ 6,000 stands in Forfeited Shares. It reissues 400 of them at their face value. All 1,000 had brought in the same sum a share. What happens to the ₹ 6,000?',
    correct: '₹ 2,400 goes to Capital Reserve and ₹ 3,600 stays',
    wrong: [
      err('All of it goes to Capital Reserve, as there was no discount', 'Took the profit on shares that are not yet sold.', 'They may still have to be sold at a discount.', true),
      err('All of it stays until the last share is reissued', 'Waited for the whole lot.', 'The profit on the 400 shares is certain now.'),
      err('₹ 2,400 goes to Securities Premium and ₹ 3,600 stays', 'Took the profit as a premium.', 'A premium is the part of the new price above the face value, and there is none.'),
    ],
    why: 'The 400 shares carry ₹ 6 each, and no discount had to be met. The other 600 shares keep their ₹ 3,600.',
  },
  {
    stem: 'A company bought a machine and paid with 8,000 equity shares of ₹ 10 each. Similar shares were sold for cash at ₹ 15 on the same day, and the machine was priced at ₹ 1,20,000 on that footing. The accountant debits Machinery with ₹ 80,000. What should be done?',
    correct: 'Debit Machinery with ₹ 1,20,000 and credit ₹ 40,000 to the premium',
    wrong: [
      err('Leave the entry, as only the face value was given', 'Valued the shares at their face value.', 'Each share given up was worth ₹ 15.', true),
      err('Debit Machinery with ₹ 1,20,000 and credit it all to Share Capital', 'Credited the premium to capital.', 'Share Capital takes ₹ 10 a share and no more.'),
      err('Debit Machinery with ₹ 1,20,000 and credit ₹ 40,000 to Capital Reserve', 'Took the premium as a capital profit.', 'It is a premium on shares, whether they are paid for in cash or in kind.'),
    ],
    why: 'The machine costs what the shares were worth: 8,000 × ₹ 15. The part above the face value is securities premium even though no cash came in.',
  },
  {
    stem: 'Pro rata, a holder was allotted 80 shares on an application for 100. The holder paid ₹ 3 a share on application and nothing more. The shares are forfeited after all calls. The excess counts as capital. Which sum does Forfeited Shares receive?',
    correct: '₹ 300, all the money sent with the application',
    wrong: [
      err('₹ 240, the application money on 80 shares', 'Counted only the shares allotted.', 'The company also kept ₹ 60 on the other 20 shares and used it on allotment.', true),
      err('₹ 60, the application money on the other 20 shares', 'Counted only the excess.', 'The ₹ 240 on the shares allotted was received too.'),
      err('₹ 560, the face value less the money on 80 shares', 'Took what was not paid.', 'Unpaid sums are credited to the arrears.'),
    ],
    why: 'The company received 100 × ₹ 3 from this holder and keeps all of it.',
  },
  {
    stem: 'A company called ₹ 8 on shares of ₹ 10 each and then forfeited some of them. The new holder is to have them as ₹ 8 paid up, for a price of ₹ 9 a share. How is the ₹ 9 recorded?',
    correct: '₹ 8 to Share Capital and ₹ 1 to Securities Premium',
    wrong: [
      err('₹ 9 to Share Capital, as the face value is ₹ 10', 'Compared the price with the face value.', 'The shares are reissued with ₹ 8 paid up, so capital takes ₹ 8.', true),
      err('₹ 8 to Share Capital and ₹ 1 to Calls in Advance', 'Took the extra ₹ 1 as an early call.', 'The holder pays it as part of the price, not towards the ₹ 2 still uncalled.'),
      err('₹ 8 to Share Capital and ₹ 1 to Capital Reserve', 'Took a premium as profit on forfeiture.', 'Capital Reserve gets the sum forfeited. What a buyer pays above the paid-up value is a premium.'),
    ],
    why: 'What is paid above the paid-up value of a share is a premium, also on a reissue.',
  },
];
const scenes = sceneTemplate({ id: 'A65.judge-the-case', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Ask what the company has received in all for each share, and what the law lets it do with the money.'] });

export const wordTemplates: Template[] = [capitalMatch, priceFacts, entries, usePick, premiumStatements, callStatements, forfeitFacts, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(reissueTf)];
