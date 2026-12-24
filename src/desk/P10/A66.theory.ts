/** A66.d5: theory. The conditions for a bonus issue, then rights against bonus, the rules of a rights offer, or sweat equity. */
import { theoryOf } from './shares.theory';

export const theoryUnit = theoryOf('A66', 5, 'Theory: conditions for a bonus issue, and one more topic', 'Four points on section 63, then three on a second question', {
  why: 'Its board thinks of giving new shares to the members free of charge, and asks you for a note.',
  main: {
    ask: 'Explain what section 63 of the Companies Act, 2013 and the rules ask of a company that wants to issue bonus shares.',
    title: 'Bonus shares',
    points: [
      '**Sources.** Fully paid bonus shares may be paid up from free reserves, Securities Premium or Capital Redemption Reserve. A reserve made by revaluing assets may not be used.',
      '**Authority.** The articles must allow the issue. The Board recommends it and the members approve it in general meeting. Once the Board has announced its advice, the company cannot withdraw it.',
      '**No default.** The company must not have defaulted on interest or principal of fixed deposits or debt securities. The same holds for dues of its employees, such as provident fund, gratuity and bonus.',
      '**Nature of the shares.** Any partly paid shares have to be fully paid up before the bonus shares are allotted. Bonus shares may not be given in place of a dividend.',
    ],
    guide: ['Three sources, and no revaluation reserve', 'Articles, advice of the Board, approval by the members', 'No default on deposits, debt securities or staff dues', 'Shares fully paid, and no bonus in place of a dividend'],
  },
  seconds: [
    {
      ask: 'Distinguish a rights issue from a bonus issue.',
      title: 'Rights issue and bonus issue',
      points: [
        '**Payment.** Holders pay a price for rights shares, often below the market price. Bonus shares cost them nothing.',
        '**Effect on the company.** A rights issue brings in cash and raises total equity. A bonus issue only moves a sum from reserves to Share Capital.',
        '**Choice of the holder.** A rights offer may be taken up, renounced or left to lapse. Bonus shares go to all holders in proportion, so nobody’s part of the company changes.',
      ],
      guide: ['A price against no payment', 'New cash against a move within equity', 'Accept, renounce or lapse, against shares for all'],
    },
    {
      ask: 'State the main rules of section 62 for an offer of new shares to present shareholders.',
      title: 'Rules for a rights offer',
      points: [
        '**Who and how much.** The new shares are offered to equity shareholders in proportion to the paid-up capital on their shares.',
        '**Notice and time.** A notice states the number of shares offered. The offer stays open for at least 7 days under the rules, and for at most 30 days.',
        '**Renouncing and the rest.** Unless the articles provide otherwise, a holder may pass the offer on, and the notice must say so. The Board disposes of shares not taken up in a way that does not harm the members or the company.',
      ],
      guide: ['Equity holders in proportion to paid-up capital', 'Notice, with 7 to 30 days to accept', 'Right to renounce, and disposal of the rest by the Board'],
    },
    {
      ask: 'What are sweat equity shares? State the main rules for an unlisted company.',
      title: 'Sweat equity shares',
      points: [
        '**Meaning.** They are equity shares given to directors or employees at a discount or for something other than cash. They reward know-how, rights in an intellectual property or other value added.',
        '**Approval and value.** The members pass a special resolution, which holds for allotments within 12 months. A registered valuer finds the fair price of the shares and the value of what is received.',
        '**Limits and lock-in.** In a year the company may issue 15% of its paid-up equity capital or shares with an issue value of ₹ 5 crore, whichever is higher. In all the limit is 25%, and higher for start-ups. The shares are locked in for three years.',
      ],
      guide: ['Shares to directors or employees for know-how or value added', 'Special resolution and registered valuer', '15% or ₹ 5 crore, 25% in all, three years’ lock-in'],
    },
  ],
  watch: [
    'Do not name the reserves only. The question asks for approval and defaults as well.',
    'Securities Premium and Capital Redemption Reserve pay up new, fully paid shares. They may not meet a call on old ones.',
    'A bonus issue does not make the members richer. Do not call it a gain.',
  ],
});
