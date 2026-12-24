/** A69 word templates: conditions of section 55, reserves that may be used, source of the premium, entries, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A69.shared';

const CONDITION_FACTS: Fact[] = [
  fact('Only fully paid preference shares can be redeemed.', 'Partly paid preference shares can be redeemed if the holders agree.', 'Section 55 of the Companies Act, 2013 makes no exception. The rest is called first.'),
  fact('A company may not issue preference shares that can never be redeemed.', 'A company may issue preference shares that can never be redeemed if its articles allow this.', 'Section 55 forbids irredeemable preference shares for companies limited by shares.'),
  fact('The face value of preference shares may be redeemed out of profits available for dividend.', 'The face value of preference shares may be redeemed out of a bank loan alone, without profits or new shares.', 'The law names two sources: such profits, and a fresh issue of shares made for the purpose.'),
  fact('The face value of preference shares may be redeemed out of a fresh issue of shares made for this purpose.', 'The face value of preference shares may be redeemed out of a fresh issue of debentures made for this purpose.', 'New share capital replaces the old. Debentures are a debt and replace nothing for the creditors.'),
  fact('Preference shares must in general be redeemed within 20 years of issue.', 'Preference shares must in general be redeemed within 10 years of issue.', 'Section 55 sets this limit. For infrastructure projects the Rules allow up to 30 years.'),
  fact('A redemption out of profits needs a transfer to Capital Redemption Reserve.', 'A redemption out of profits needs a transfer to Debenture Redemption Reserve.', 'The transfer equals the face value redeemed out of profits, so that the capital base stays the same.'),
  fact('The issue of redeemable preference shares must be authorised by the articles.', 'The issue of redeemable preference shares must be authorised by the preference shareholders of another class.', 'The articles are the first condition that section 55 names.'),
  fact('Redemption of preference shares under section 55 does not need the procedure for a reduction of capital.', 'Redemption of preference shares under section 55 needs the Tribunal’s approval for a reduction of capital.', 'New capital or Capital Redemption Reserve takes the place of the shares redeemed.'),
];
const conditions = factTemplate({ id: 'A69.true-about-the-conditions', conceptId: 'c1', difficulty: 'easy', about: 'the redemption of preference shares', facts: CONDITION_FACTS, hints: ['The law protects creditors: the capital base must not become smaller.'] });

const TERMS = [
  ['Redemption at par', 'The holders get back the face value and no more'],
  ['Redemption at a premium', 'The holders get more than the face value'],
  ['Capital Redemption Reserve', 'Profits that take the place of share capital that was repaid'],
  ['Fresh issue for the redemption', 'New share capital that takes the place of the old'],
  ['Securities Premium', 'Money received above the face value of shares'],
  ['Profits available for dividend', 'General Reserve and surplus, for example'],
  ['Final call', 'It makes partly paid shares ready for redemption'],
  ['Fully paid bonus shares', 'The one use that the law allows for Capital Redemption Reserve'],
  ['Preference Shareholders Account', 'What is owed to the holders from the day of redemption until they are paid'],
] as const;
const terms = matchTemplate({ id: 'A69.match-term-and-meaning', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Begin with the two kinds of reserve.'] });

const LAW_FACTS: Fact[] = [
  fact('Preference shares for infrastructure projects may be issued for up to 30 years.', 'Preference shares for infrastructure projects may be issued for up to 50 years.', 'The Rules allow more than the general 20 years, with yearly redemption from the 21st year for holders who choose it.'),
  fact('A company that cannot redeem on time may issue further redeemable preference shares with the consent of holders of three-fourths in value and the approval of the Tribunal.', 'A company that cannot redeem on time may issue further redeemable preference shares with the consent of its directors alone.', 'Section 55(3) asks for both steps. The old shares are then taken as redeemed.'),
  fact('Capital Redemption Reserve is treated like paid-up share capital when a company wants to reduce capital.', 'Capital Redemption Reserve is treated like a free reserve when a company wants to pay a dividend.', 'It stands in the place of the shares that were redeemed.'),
  fact('Capital Redemption Reserve may be used to issue fully paid bonus shares.', 'Capital Redemption Reserve may be used to pay the unpaid part of partly paid shares.', 'Section 55(4) names this use: unissued shares issued to members as fully paid.'),
  fact('Redemption money that holders of preference shares do not claim for seven years goes to the Investor Education and Protection Fund.', 'Redemption money that holders of preference shares do not claim for seven years becomes a profit of the company.', 'Section 125 of the Act names such sums. The holders can still claim them from the Fund.'),
  fact('Preference shares may be redeemed at a time chosen by the company, if the terms of issue say so.', 'Preference shares may be redeemed at a time chosen by the company, whatever the terms of issue say.', 'Redemption follows the terms on which the shares were issued, or as varied with the consent of the holders.'),
];
const law = factTemplate({ id: 'A69.true-about-the-law', conceptId: 'c1', difficulty: 'medium', about: 'the Companies Act, 2013 and its Rules on redeemable preference shares', facts: LAW_FACTS, hints: ['Who is protected by each rule: creditors, holders or members?'] });

type Use = 'yes' | 'no';
const reserves = pickTemplate<Use>({
  id: 'A69.reserves-that-may-be-transferred',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    yes: { label: 'May go to Capital Redemption Reserve', chosen: 'Chose a reserve that is available for dividend.', means: 'It could have been paid as dividend.' },
    no: { label: 'May not go to Capital Redemption Reserve', chosen: 'Chose a reserve that is not available for dividend.', means: 'It could not have been paid as dividend.' },
  },
  asks: {
    yes: 'Preference shares are redeemed without a fresh issue. Which of these may be transferred to Capital Redemption Reserve?',
    no: 'Preference shares are redeemed without a fresh issue. Which of these may NOT be transferred to Capital Redemption Reserve?',
  },
  hints: ['Could the company have paid a dividend out of it?'],
  items: [
    item('General Reserve', 'yes', 'no', 'General Reserve was built out of trading profits and is free for dividends.'),
    item('Surplus in Statement of Profit and Loss', 'yes', 'no', 'The surplus is the first source of dividends.'),
    item('Dividend Equalisation Reserve', 'yes', 'no', 'Dividend Equalisation Reserve was set aside for dividends of poor years.'),
    item('Workmen’s Compensation Reserve above all claims', 'yes', 'no', 'The part of this reserve that no claim needs is a free profit.'),
    item('A general Contingency Reserve that is no longer needed', 'yes', 'no', 'Such a reserve is profit kept back by choice, and is free again.'),
    item('Investments Fluctuation Reserve above any fall in value', 'yes', 'no', 'The part of this reserve that no fall in value needs is a free profit.'),
    item('Securities Premium', 'no', 'yes', 'Securities Premium came from holders and not from profits. Section 52 names its uses, and a dividend is not one of them.'),
    item('Revaluation Reserve', 'no', 'yes', 'Revaluation Reserve shows a gain that has not been realised.'),
    item('Capital Reserve from the reissue of forfeited shares', 'no', 'yes', 'This gain came from members in dealings with share capital, and not from trading.'),
    item('Debenture Redemption Reserve for debentures still outstanding', 'no', 'yes', 'The Act ties this reserve to the redemption of debentures until they are gone.'),
    item('Balance of Forfeited Shares for shares not yet reissued', 'no', 'yes', 'This balance is money paid on shares, and it is shown with share capital.'),
  ],
});

const SOURCE_FACTS: Fact[] = [
  fact('A company that section 55(2)(d)(i) covers charges the premium on redemption of shares issued in 2020 to profits.', 'A company that section 55(2)(d)(i) covers charges the premium on redemption of shares issued in 2020 to Securities Premium.', 'Only for shares issued up to 1 April 2014 may such a company use Securities Premium as well.'),
  fact('A company that section 55(2)(d)(i) does not cover may charge the premium on redemption to Securities Premium or to profits.', 'A company that section 55(2)(d)(i) does not cover must charge the premium on redemption to profits.', 'Section 55(2)(d)(ii) leaves it both sources.'),
  fact('The premium on redemption is provided for before the shares are redeemed.', 'The premium on redemption is provided for in the year after the shares are redeemed.', 'The Act says so in each of its cases.'),
  fact('A premium on new shares can bear the premium on redemption only if the company may use Securities Premium for it.', 'A premium on new shares can always bear the face value of the preference shares redeemed.', 'It is credited to Securities Premium and follows the rules for that account.'),
  fact('The premium on redemption does not enter Capital Redemption Reserve.', 'The premium on redemption is added to Capital Redemption Reserve.', 'The reserve takes the place of share capital, which is the face value.'),
  fact('If profits bear the premium on redemption, less of them is left for Capital Redemption Reserve.', 'If profits bear the premium on redemption, more of them must be moved to Capital Redemption Reserve.', 'The same rupee of profit cannot serve two purposes.'),
];
const source = statementsTemplate({ id: 'A69.statements-on-the-premium', conceptId: 'c3', difficulty: 'medium', about: 'the premium payable on the redemption of preference shares', facts: SOURCE_FACTS, hints: ['Is the premium share capital? And which account may bear it?'] });

type Entry = 'due' | 'paid' | 'crr' | 'premium';
const entries = classifyTemplate<Entry>({
  id: 'A69.entry-on-redemption',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    due: { label: 'Dr. Preference Share Capital and Premium on Redemption; Cr. Preference Shareholders', chosen: 'Chose the entry for the sum that falls due.', means: 'This entry turns share capital into a sum owed to the holders.' },
    paid: { label: 'Dr. Preference Shareholders; Cr. Bank', chosen: 'Chose the entry for the payment.', means: 'This entry records money that goes to the holders.' },
    crr: { label: 'Dr. General Reserve; Cr. Capital Redemption Reserve', chosen: 'Chose the entry that replaces capital by a reserve.', means: 'This entry puts profits in the place of share capital.' },
    premium: { label: 'Dr. Securities Premium; Cr. Premium on Redemption', chosen: 'Chose the entry that writes off the premium.', means: 'This entry shows which account bears the premium.' },
  },
  ask: 'Which entry records this?',
  conventions: ['The company may use Securities Premium for the premium on redemption. Its free profits are in General Reserve.'],
  hints: ['Is it about the holders, about money, or about the reserves?'],
  items: [
    item('The day has come: the preference shares are redeemed at ₹ 110 each.', 'due', 'paid', 'The shares end, and the holders become creditors for ₹ 110 a share.'),
    item('The board resolves to redeem all fully paid preference shares at a premium. No cheque has been sent yet.', 'due', 'premium', 'The capital account is closed, and the full sum is owed to the holders.'),
    item('Cheques are sent to all holders of the redeemed shares who have been found.', 'paid', 'due', 'The sum owed to these holders is settled.'),
    item('A holder who could not be found earlier now claims the redemption money and is paid.', 'paid', 'due', 'The sum had stayed in the account of the holders, and is now settled.'),
    item('No new shares were issued, so profits equal to the face value must be locked in.', 'crr', 'premium', 'The transfer keeps the capital base for the creditors.'),
    item('A new issue replaced half of the capital. Profits have to stand in for the other half.', 'crr', 'due', 'Only the part that new shares do not replace is transferred.'),
    item('The company decides which account bears the extra ₹ 10 that is paid on each share.', 'premium', 'crr', 'The premium is a loss of the redemption, and here Securities Premium takes it.'),
    item('Premium on Redemption Account has a debit balance that must be written off.', 'premium', 'due', 'The account is closed against the source that the company may use.'),
  ],
});

const tf = tfTemplate({ id: 'A69.tf-redemption', conceptId: 'c1', difficulty: 'easy', facts: [...CONDITION_FACTS, LAW_FACTS[3]!, SOURCE_FACTS[4]!], hints: ['What does the law ask for before capital is repaid?'] });

const SCENES: Scene[] = [
  {
    stem: 'A company redeems preference shares of ₹ 5,00,000. It pays the holders with money from a new bank loan and has large free reserves. The accountant says that no transfer to Capital Redemption Reserve is needed, “as the bank has paid”. What is right?',
    correct: 'A transfer of ₹ 5,00,000 is needed, as no new shares replace the capital',
    wrong: [
      err('No transfer is needed, as profits were not used to pay the holders', 'Mixed the source of the money with the source in law.', 'Where the cash comes from does not matter. In law only profits or new shares can stand behind the redemption.', true),
      err('A transfer of ₹ 5,00,000 is needed, and it is paid to the bank', 'Took a reserve for a payment.', 'The transfer moves profits between reserves, and no money moves.'),
      err('A transfer is needed only when the bank loan is repaid', 'Tied the reserve to the loan.', 'It belongs to the redemption and is made with it.'),
    ],
    why: 'A loan brings money but no share capital. So free profits must be locked in for the face value.',
  },
  {
    stem: 'A company redeems preference shares of ₹ 6,00,000 at par and issues equity shares with a face value of ₹ 6,00,000 at a premium for this purpose. What goes to Capital Redemption Reserve?',
    correct: 'Nothing, as new share capital replaces all of the old',
    wrong: [
      err('₹ 6,00,000, as every redemption needs the transfer', 'Made a rule of one of two ways.', 'The transfer is needed only for the part redeemed out of profits.', true),
      err('The premium on the new shares, as it is not share capital', 'Took one reserve for another.', 'The premium goes to Securities Premium.'),
      err('Nothing now, but ₹ 6,00,000 when the new shares are redeemed', 'Thought of equity shares as redeemable.', 'The new shares are equity shares, and they are not redeemed.'),
    ],
    why: 'The face value of the new shares equals the face value redeemed. The capital base is the same as before.',
  },
  {
    stem: 'Two companies each redeem preference shares of ₹ 10,00,000 at a premium of 10%. Both have free profits of ₹ 10,00,000 and Securities Premium of ₹ 1,00,000. Company A may use Securities Premium for the premium, and company B may not. Which one needs a new issue of shares?',
    correct: 'Only B, as its profits must bear the premium as well',
    wrong: [
      err('Neither, as both have profits equal to the face value', 'Forgot who bears the premium in company B.', 'After ₹ 1,00,000 for the premium, B has only ₹ 9,00,000 of profits for the face value.', true),
      err('Only A, as Securities Premium cannot be used for the face value', 'Turned the case round.', 'A uses its profits for the face value and Securities Premium for the premium. Both are enough.'),
      err('Both, as a premium on redemption always needs new shares', 'Made up a rule.', 'The premium can be borne by profits or, where allowed, by Securities Premium.'),
    ],
    why: 'In A, the two sources cover the two sums. In B, ₹ 11,00,000 must come out of profits of ₹ 10,00,000.',
  },
  {
    stem: 'Preference shares are redeemed, but holders of 200 shares cannot be found. The bookkeeper leaves these shares in Preference Share Capital. All shares were fully paid and have fallen due. What is right?',
    correct: 'All shares are redeemed, and the sum due to these holders is shown as a liability',
    wrong: [
      err('These shares stay in the capital, as nobody has been paid for them', 'Tied the redemption to the payment.', 'The shares have fallen due. What is open is only the payment.', true),
      err('These shares are forfeited, as their holders have not come forward', 'Took silence for a default.', 'Shares are forfeited for unpaid calls. These holders owe nothing.'),
      err('All shares are redeemed, and the sum that is not claimed is a profit', 'Took a debt for a gain.', 'The holders can still claim it. After seven years it goes to the Investor Education and Protection Fund.'),
    ],
    why: 'The share capital ends for all. The account of the preference shareholders keeps the sum for those who have not been found.',
  },
  {
    stem: 'A company has preference shares of ₹ 100, with ₹ 80 paid. It proposes to redeem them by paying ₹ 80 for each share. What is right?',
    correct: 'It must call ₹ 20 first, and can then redeem the shares at ₹ 100',
    wrong: [
      err('It may pay ₹ 80, as the holders get back what they have paid', 'Overlooked the condition of full payment.', 'Partly paid shares cannot be redeemed at all.', true),
      err('It may pay ₹ 80, if ₹ 80 a share goes to Capital Redemption Reserve', 'Thought that the reserve heals a missing condition.', 'The reserve is one condition. Full payment is another.'),
      err('It must forfeit the shares first, and can then repay the ₹ 80', 'Took a call not yet made for a default.', 'The holders have paid all that was called.'),
    ],
    why: 'Section 55 allows the redemption of fully paid shares only. The last call makes them so.',
  },
  {
    stem: 'After a redemption, a company has a Capital Redemption Reserve of ₹ 4,00,000 and General Reserve of ₹ 6,00,000. It wants to give fully paid bonus shares of ₹ 4,00,000 and to keep its power to pay dividends. Which reserve should it use?',
    correct: 'Capital Redemption Reserve, as it can be used for nothing else',
    wrong: [
      err('General Reserve, as Capital Redemption Reserve may never be touched', 'Overlooked the one use that the law allows.', 'Section 55(4) allows its use for fully paid bonus shares.', true),
      err('General Reserve, as it is the larger of the two', 'Chose by size.', 'Dividends can be paid out of General Reserve, so using it would lower that power.'),
      err('Half from each, as members have a claim to both reserves', 'Shared the burden without a reason.', 'The company wants to keep the reserve that can pay dividends.'),
    ],
    why: 'Bonus shares are the only use of Capital Redemption Reserve. General Reserve stays free for dividends.',
  },
  {
    stem: 'A company needs the smallest possible new issue for a redemption at a premium of 5%. It may use Securities Premium, which is large enough for the premium. A director proposes to issue the new shares at a high premium, “so that fewer are needed for the face value”. What is right?',
    correct: 'The number stays the same, as only the face value of new shares replaces capital',
    wrong: [
      err('Fewer are needed, as all the money raised counts for the redemption', 'Counted the premium as share capital.', 'It goes to Securities Premium, which cannot stand in for the face value redeemed.', true),
      err('More are needed, as a premium must be locked in a reserve', 'Made up a second reserve.', 'The premium goes to Securities Premium. It asks for no further shares.'),
      err('None are needed, as Securities Premium can bear the face value too', 'Used Securities Premium for the wrong sum.', 'It may bear the premium on redemption but not the face value.'),
    ],
    why: 'The premium on redemption is covered already. For the face value, a new share counts only with its own face value.',
  },
  {
    stem: 'A company sells investments at a loss of ₹ 30,000 in order to redeem preference shares. Its surplus was ₹ 3,00,000 before the sale. It uses all its profits for the redemption. What does the loss change?',
    correct: 'It lowers the profits available, so more new share capital is needed',
    wrong: [
      err('Nothing, as the loss is not a part of the redemption', 'Left the effect on profits out.', 'The loss lowers the surplus to ₹ 2,70,000, and with it the source for the face value.', true),
      err('It is added to the premium on redemption and paid to the holders', 'Gave the holders something that is not theirs.', 'They get the agreed sum. The loss belongs to the company.'),
      err('It is charged to Capital Redemption Reserve after the redemption', 'Used the reserve for a loss.', 'That reserve may be used only for fully paid bonus shares.'),
    ],
    why: 'Profits available for dividend are counted after the loss. What they no longer cover must come from new shares.',
  },
];
const scenes = sceneTemplate({ id: 'A69.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Keep money, profits and share capital apart.'] });

export const wordTemplates: Template[] = [conditions, terms, law, reserves, source, entries, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tf)];
