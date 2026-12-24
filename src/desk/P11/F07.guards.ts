/** F07.d1: theory. The road of a trade, or demat and the depositories, in four points; insiders or ratings in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; share: string; secret: string; debt: string }

const STORIES: Story[] = [
  { firm: 'the Banyan Investors’ Club', tells: 'The Banyan Investors’ Club has forty members who have just opened their first accounts. They have many questions about what happens behind the screen.', share: 'Kosi Ltd', secret: 'the loss of its largest customer', debt: 'bonds of a road company, rated AA' },
  { firm: 'Lakshmi, a retired teacher', tells: 'Lakshmi, a retired teacher, has found share certificates in an old trunk and has also begun to buy shares through a bank.', share: 'Tapti Ltd', secret: 'an unpublished bid for the company', debt: 'debentures of a housing company, rated BBB' },
  { firm: 'the staff of Meridian Broking', tells: 'New staff join Meridian Broking in April. The compliance officer wants them to know the basic rules before they speak to a single client.', share: 'Ravi Ltd', secret: 'very good results before their date', debt: 'notes of a finance company, rated A+' },
  { firm: 'the trustees of a hospital fund', tells: 'The trustees of a hospital fund may now put money into listed shares and bonds. None of them has done this before.', share: 'Jhelum Ltd', secret: 'a large bonus issue still to be announced', debt: 'bonds of a power company, rated AAA' },
  { firm: 'the works council of Nilgiri Motors', tells: 'Many workers of Nilgiri Motors, a listed company, own its shares. The works council asks for a talk on what they may and may not do.', share: 'Nilgiri Motors', secret: 'the closing of a plant, not yet made public', debt: 'bonds of a supplier, rated BB' },
  { firm: 'Yusuf, who inherited shares', tells: 'Yusuf has inherited shares, some on paper and some in an account. A cousin who works at the company likes to talk about it at dinner.', share: 'Manjira Ltd', secret: 'a merger planned for next month', debt: 'debentures of a hotel chain, rated A−' },
];

export const guardsUnit = theoryUnit('F07', 1, 'Theory: trades, demat, insiders and ratings', 'Four points on the road of a trade or on demat accounts, then three on insider trading or credit ratings', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to ${x.firm} what happens from the order to buy shares of ${x.share} until they are in the account, and why the buyer need not fear that the seller fails.`,
      title: 'From order to settlement',
      points: [
        `**Order and trade.** A broker places the order on the exchange, where it meets the best offer. With the trade the price for the shares of ${x.share} is fixed, whatever happens later.`,
        '**Clearing.** The clearing corporation nets all trades of the day. Each broker owes, or gets, only the difference in shares and in money.',
        '**Settlement at T+1.** Shares and money change hands one working day after the trade. The trades of each day are settled apart from those of other days, which is called rolling settlement.',
        '**Guarantee.** The clearing corporation is the other side to buyer and seller. It collects margins from both. If shares are not delivered, it buys them at an auction at the cost of the seller.',
      ],
      guide: ['Order and trade, and that the price is fixed', 'Clearing and netting', 'Settlement one working day later', 'Role of the clearing corporation if one side fails'],
    },
    {
      ask: `Explain to ${x.firm} what a demat account is, which parties take part, how paper certificates of ${x.share} get into it, and who owns the shares afterwards.`,
      title: 'Demat and the depositories',
      points: [
        '**Meaning.** In a demat account securities exist as entries and not as paper. This ends the danger of lost, forged or delayed certificates.',
        '**Parties.** A depository, NSDL or CDSL, keeps the records. A depository participant, such as a bank or a broker, opens and serves the account. The registrar keeps the register for the company.',
        `**Steps.** The holder gives the certificates of ${x.share} and a request to the participant, who passes it on. The registrar checks and confirms it and cancels the paper. Then the account is credited.`,
        '**Ownership.** The depository is registered owner only so that transfers are simple. The holder is the beneficial owner, with votes, dividends and risk.',
      ],
      guide: ['Meaning, with an advantage', 'Depository, participant and registrar', 'Steps of dematerialisation in order', 'Registered and beneficial owner'],
    },
  ],
  second: (x) => [
    {
      ask: `Somebody at ${x.share} knows of ${x.secret}. What may this person not do, and why does the law forbid it?`,
      title: 'What an insider may not do',
      points: [
        `**The information.** The news about ${x.share} is not public, and it would probably move the price. This makes it unpublished price sensitive information, and whoever has it is an insider.`,
        '**Two bans.** An insider may not trade in the shares while holding the secret. An insider may not pass it on either, unless somebody needs it for a legitimate purpose, such as legal advice for the company.',
        '**The reason.** The other side of the trade does not know what the insider knows and loses by it. If this were common, the public would stay away and companies could hardly raise capital.',
      ],
      guide: ['Why the information is unpublished and price sensitive', 'Ban on trading and on passing it on', 'Reason for the ban'],
    },
    {
      ask: `Name three safeguards by which a listed company such as ${x.share} keeps its staff from insider trading, and say how each works.`,
      title: 'Three safeguards, any that apply',
      points: [
        '**Trading window.** Staff with access to results may not trade from the end of the quarter until 48 hours after they are published. The company closes the window for other secrets too.',
        '**Need to know and a record.** Secrets go only to those who need them for their work. A digital record shows who was told and when.',
        '**Bar on opposite trades.** Such staff may not sell within six months after a purchase, or buy within six months after a sale. Quick gains then become impossible. A trading plan published in advance is a further way.',
      ],
      guide: ['First safeguard, and how it works', 'Second safeguard, and how it works', 'Third safeguard, and how it works'],
    },
    {
      ask: `A friend recommends ${x.debt}. What does this rating tell a buyer, what does it leave out, and why should it be read with some care?`,
      title: 'What a rating says',
      points: [
        '**What it tells.** It is the opinion of an agency on whether interest and principal will be paid in full and in time. The scale runs from AAA, the safest, to D for default. Grades down to BBB count as investment grade.',
        '**What it leaves out.** It is neither advice to buy nor a guarantee. It does not say whether the price is fair, and it does not cover the risk that market rates rise.',
        '**Why care is needed.** The issuer pays the agency, which may lead to kind grades. A grade can also change, and a downgrade may come too late for the holder.',
      ],
      guide: ['Opinion on payment in time, with the scale', 'No advice, no guarantee, no view on price or rates', 'Issuer pays, or grades change'],
    },
  ],
  watch: [
    'T+1 counts **working days**. Saturdays, Sundays and holidays are passed over.',
    'Anyone who has the secret is an insider, not directors alone.',
    'Do not write that a rating guarantees anything.',
  ],
});
