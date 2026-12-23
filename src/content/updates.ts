import type { CourseId } from './types';

/** When the institute's supplements and its clarification were last read for this page. */
export const CHECKED = '23 December 2026';

export const CUTOFF = 'For the December 2026 term, amendments up to 31 May 2026 apply. Anything later is outside that term.';

export const SUPPLEMENTS_URL = 'https://icmai.in/ClntStudents/Supplementary_currentterm';

export interface UpdateItem {
  id: string;
  title: string;
  /** The old rule where the supplement gives it, and the rule now. */
  change: string;
  /** When it took effect. "Notified on" where the supplement gives no separate start date. */
  from: string;
  /** What it alters in an answer. */
  why: string;
  /** The Act, section or notification. */
  authority: string;
}

export interface PaperUpdates {
  paperId: CourseId;
  items: readonly UpdateItem[];
  /** Points to check in the institute's own text: no clear date or detail there, two statements that differ, or more to read. */
  readThere?: readonly string[];
}

/** What changed for the December 2026 term, from the institute's nine supplements (Paper 7 has two). In our own words. */
export const UPDATES: readonly PaperUpdates[] = [
  {
    paperId: 'P05',
    items: [
      {
        id: 'p05-small-company',
        title: 'Small company: higher limits',
        change: 'The limits were ₹ 4 crore of paid-up capital and ₹ 40 crore of turnover. They are now ₹ 10 crore and ₹ 100 crore, and a company must be within both. Holding, subsidiary and Section 8 companies, and those under a special Act, still cannot be small.',
        from: '1 December 2025',
        why: 'Test the facts against the new figures first, then check whether the company is one of the excluded kinds.',
        authority: 'Companies Act, 2013, Section 2(85); G.S.R. 880(E)',
      },
      {
        id: 'p05-director-kyc',
        title: 'Director KYC: every three years, not every year',
        change: 'A person with a DIN used to complete KYC each year. Now a short filing in DIR-3 KYC Web is due by 30 June after every third financial year in a row. A new mobile number, email or home address must be reported within 30 days.',
        from: '31 March 2026',
        why: 'An answer that says “every year” is now wrong. Give the three-year cycle and the 30-day rule.',
        authority: 'Rule 12A, Appointment and Qualification of Directors Rules, 2014; G.S.R. 943(E)',
      },
      {
        id: 'p05-kyc-fee',
        title: 'Fees for the director KYC filing',
        change: 'Filing on time is free. Filing late, or bringing a DIN back to life, costs ₹ 5,000. Each later filing to report changed details costs ₹ 500.',
        from: '21 April 2026',
        why: 'Decide first which of the three cases the director is in; the fee follows from that.',
        authority: 'Registration Offices and Fees Rules, 2014; G.S.R. 300(E)',
      },
      {
        id: 'p05-csr-zczp',
        title: 'CSR through zero coupon zero principal instruments',
        change: 'A company can now meet part of its CSR duty by subscribing to these instruments, issued by a non-profit body registered with the Social Stock Exchange. At most 10% of the year’s CSR spending may go this way. No impact assessment is needed for a project paid for like this.',
        from: '27 May 2026',
        why: 'Work out 10% of total CSR spending for the year; money above that cannot be routed this way.',
        authority: 'CSR Policy Rules, 2014, as amended in 2026; G.S.R. 415(E)',
      },
      {
        id: 'p05-schedule-vii',
        title: 'Schedule VII has a new entry',
        change: 'The list of CSR activities now names money put into zero coupon zero principal instruments through the Social Stock Exchange.',
        from: '27 May 2026',
        why: 'You can point to Schedule VII itself for this activity, and to the CSR Rules for its conditions.',
        authority: 'Companies Act, 2013, Schedule VII; G.S.R. 416(E)',
      },
      {
        id: 'p05-csr-1',
        title: 'Form CSR-1 replaced',
        change: 'Agencies that carry out CSR work for companies register in a new electronic Form CSR-1. It asks for more about the agency and how it is governed, and a practising professional must certify it.',
        from: '14 July 2025',
        why: 'When an agency does the work, mention its registration in the new form before the work begins.',
        authority: 'CSR Policy Amendment Rules, 2025',
      },
      {
        id: 'p05-board-report',
        title: 'Two more statements in the Board’s report',
        change: 'The report must now give the number of sexual harassment complaints received, disposed of, and open for over 90 days. It must also state that the company follows the Maternity Benefit Act, 1961.',
        from: '14 July 2025',
        why: 'Add both to a list of what the Board’s report contains.',
        authority: 'Companies (Accounts) Second Amendment Rules, 2025',
      },
      {
        id: 'p05-accounts-forms',
        title: 'Accounts filed in new electronic forms',
        change: 'There are new e-forms for filing accounts, including AOC-1, AOC-2, AOC-4 and AOC-4 CFS. Extracts of the Board’s and auditor’s reports go in too, along with the signed accounts in PDF or XBRL.',
        from: '14 July 2025',
        why: 'A question on filing accounts now needs the extracts as well as the statements.',
        authority: 'Companies (Accounts) Second Amendment Rules, 2025',
      },
      {
        id: 'p05-adt-4',
        title: 'Auditor’s fraud report goes in electronically',
        change: 'An auditor who finds fraud that must be reported now does so electronically in Form ADT-4.',
        from: '14 July 2025',
        why: 'Name Form ADT-4 and electronic filing when you describe the auditor’s duty.',
        authority: 'Companies (Audit and Auditors) Amendment Rules, 2025',
      },
      {
        id: 'p05-section-186',
        title: 'Section 186: what counts as financing industry',
        change: 'The Rules now spell out the business of financing industrial enterprises. It takes in lending by NBFCs, guarantees and securities given in the normal course of a financing business, and financing by units in an International Financial Services Centre.',
        from: 'Notified on 3 November 2025',
        why: 'Check whether the lender falls in one of these three groups before you apply the limits of Section 186.',
        authority: 'Companies Act, 2013, Section 186; Rule 11(2), Meetings of Board and its Powers Rules',
      },
      {
        id: 'p05-strike-off',
        title: 'Closing a government company',
        change: 'When a government company, or its subsidiary, applies to be struck off, an official of its ministry may sign the indemnity bond in Form STK-3A. The official must be an Under Secretary or higher. This applies where the government appointed or nominated one or more directors.',
        from: '1 January 2026',
        why: 'The bond need not come from the government’s own nominee directors.',
        authority: 'Companies Act, 2013, Section 248(2); G.S.R. 940(E)',
      },
      {
        id: 'p05-rd-1',
        title: 'New Form RD-1',
        change: 'Applications to the Regional Director, such as for a change of financial year, a correction of the company’s name or a conversion of its status, use a revised Form RD-1.',
        from: '15 September 2025',
        why: 'Name the revised form when you set out how one of these applications is made.',
        authority: 'Companies (Incorporation) Second Amendment Rules, 2025',
      },
      {
        id: 'p05-leap-1',
        title: 'Listing abroad: revised Form LEAP-1',
        change: 'An unlisted public company that wants to list its shares abroad files a revised Form LEAP-1, with details of its capital and approvals. The form is due within seven days of the prospectus being finalised.',
        from: '4 July 2025',
        why: 'Give the form and the seven-day limit in a question on overseas listing.',
        authority: 'Rules on listing equity shares in permissible jurisdictions, as amended in 2025',
      },
    ],
    readThere: [
      'Company verification: a web-based check is said to replace the older INC-22A form, but no exact start date is given.',
      'CCFS-2026: named in the revision list as a temporary scheme, with no details.',
    ],
  },
  {
    paperId: 'P06',
    items: [
      {
        id: 'p06-pillar-two-exception',
        title: 'AS 22: no deferred tax on the global minimum tax',
        change: 'AS 22 now covers taxes under laws that follow the OECD’s Pillar Two rules, the global minimum tax for large groups. But it makes an exception: do not record, or give details of, deferred tax on them. The enterprise must say that it has used the exception.',
        from: 'At once on issue (notified 10 March 2026), and for past periods too',
        why: 'Leave these taxes out of a deferred tax working, and add the one-line disclosure.',
        authority: 'AS 22, paragraphs 2A and 32A; G.S.R. 169(E)',
      },
      {
        id: 'p06-pillar-two-disclosure',
        title: 'AS 22: what to disclose about it',
        change: 'Current tax under these rules is shown separately. If the law has been passed but is not yet in force, the enterprise describes how far it is exposed; a range is enough. Small and medium-sized companies may skip the details of exposure.',
        from: 'Years beginning on or after 1 April 2025; not for interim periods ending by 31 March 2026',
        why: 'A theory answer on AS 22 disclosures has new points, with relief for smaller companies.',
        authority: 'AS 22, paragraphs 32B to 32D; G.S.R. 169(E)',
      },
    ],
  },
  {
    paperId: 'P07',
    items: [
      {
        id: 'p07-itr',
        title: 'Section A: ITR-1 and ITR-4 allow two house properties',
        change: 'These two simple return forms were open to a person with one house property. The limit is now two.',
        from: 'Returns for assessment year 2026-27',
        why: 'A second house no longer rules out the simple form by itself. The other conditions still apply.',
        authority: 'Income-tax Rules, 1962, Rule 12; Notification No. 45/2026',
      },
      {
        id: 'p07-rsp',
        title: 'Section B: GST on pan masala and tobacco uses the printed price',
        change: 'For these goods the value of supply is no longer what the buyer pays. It is the retail price on the pack less the tax inside it. If a pack shows more than one price take the highest, and if the price is later raised take the raised one.',
        from: '1 February 2026',
        why: 'Ignore the invoice price. Tax = printed price × rate ÷ (100 + rate).',
        authority: 'CGST Rules, 2017, Rule 31D; Notifications 19/2025 and 20/2025-Central Tax',
      },
      {
        id: 'p07-86b',
        title: 'Section B: relief from the 1% cash rule for traders in these goods',
        change: 'Rule 86B does not apply to a trader’s supplies of these goods if the supplier has already paid tax on the printed retail price. A manufacturer gets no such relief.',
        from: '1 February 2026',
        why: 'Leave the tax on these goods out when you work out the least that must be paid in cash.',
        authority: 'CGST Rules, 2017, Rule 86B; Notification No. 20/2025-Central Tax',
      },
      {
        id: 'p07-intermediary',
        title: 'Section B: place of supply of an intermediary',
        change: 'It was the place of the supplier, that is, the intermediary. The special rule has been removed, so the general rule applies: the place of the recipient.',
        from: '30 March 2026',
        why: 'Where one party is outside India, look at where the recipient is, not where the agent sits.',
        authority: 'IGST Act, 2017, Section 13(8)(b) (words removed) and Section 13(2)',
      },
      {
        id: 'p07-cess',
        title: 'Section B: no more Compensation Cess',
        change: 'GST Compensation Cess is not payable on any item now.',
        from: '1 February 2026',
        why: 'Do not add cess in a working for a supply after this date.',
        authority: 'Stated in the Paper 7 Section B supplement, which gives no notification number',
      },
    ],
  },
  {
    paperId: 'P13',
    items: [
      {
        id: 'p13-small-company',
        title: 'Small company: higher limits',
        change: 'The limits are now ₹ 10 crore of paid-up capital and ₹ 100 crore of turnover. Holding, subsidiary and Section 8 companies, and those under a special Act, stay outside the definition.',
        from: '1 December 2025',
        why: 'Reliefs that depend on being a small company now reach more companies.',
        authority: 'Companies Act, 2013, Section 2(85); G.S.R. 880(E)',
      },
      {
        id: 'p13-director-kyc',
        title: 'Director KYC every three years',
        change: 'The yearly KYC of directors has ended. A filing is due by 30 June after every third financial year in a row, and changes in personal details must be reported within 30 days.',
        from: '31 March 2026',
        why: 'Use the three-year cycle when you judge whether a director is in default.',
        authority: 'Rule 12A, Appointment and Qualification of Directors Rules, 2014; G.S.R. 943(E)',
      },
      {
        id: 'p13-csr-zczp',
        title: 'CSR through the Social Stock Exchange',
        change: 'Subscribing to a zero coupon zero principal instrument of a registered non-profit body is now a CSR activity in Schedule VII. No more than 10% of the year’s total CSR spending can be made in this way.',
        from: '27 May 2026',
        why: 'Say that the activity is allowed, then test the amount against 10%.',
        authority: 'G.S.R. 415(E) and G.S.R. 416(E)',
      },
      {
        id: 'p13-ibc-owner',
        title: 'Insolvency: who is behind the resolution plan',
        change: 'A person offering a resolution plan must now name the people who finally own or control it, and give an affidavit about eligibility under Section 32A.',
        from: '23 December 2025',
        why: 'A plan without these two papers is incomplete; say so when you judge it.',
        authority: 'Insolvency and Bankruptcy Code, 2016, Section 32A; amendment notified on 22 December 2025',
      },
      {
        id: 'p13-ibc-date',
        title: 'Insolvency: several applications against one company',
        change: 'If more than one application to start the process is pending against the same debtor, the date of the first one counts.',
        from: '26 May 2026',
        why: 'Take the earliest date as the start date when you work through the case.',
        authority: 'Insolvency and Bankruptcy Code (Amendment) Act, 2026',
      },
      {
        id: 'p13-ibc-12a',
        title: 'Insolvency: withdrawing an admitted case',
        change: 'Section 12A has been revised. Withdrawal needs the approval of 90% of the votes in the Committee of Creditors, along with the conditions of the amended Code.',
        from: '26 May 2026',
        why: 'Compare the votes in the question with 90%, then mention the conditions.',
        authority: 'Insolvency and Bankruptcy Code, 2016, Section 12A; Amendment Act, 2026',
      },
      {
        id: 'p13-ibc-avoidance',
        title: 'Insolvency: “avoidance transaction” made clear',
        change: 'The term now clearly refers to preferential, undervalued and extortionate credit transactions. Fraudulent and wrongful trading are covered as well.',
        from: '26 May 2026',
        why: 'Name the type of transaction before you discuss what can be done about it.',
        authority: 'Insolvency and Bankruptcy Code (Amendment) Act, 2026',
      },
      {
        id: 'p13-takeover',
        title: 'Takeovers: an independent valuer sets the price',
        change: 'Where the target’s shares are rarely traded, or the usual tests cannot give an offer price, the price now rests on measures used by an independent registered valuer. SEBI can also ask for such a valuation, and the acquirer pays for it.',
        from: '2 January 2026',
        why: 'In such a case name the valuer as the source of the offer price.',
        authority: 'SEBI Takeover (Amendment) Regulations, 2025',
      },
      {
        id: 'p13-hvdle',
        title: 'High value debt listed entity: ₹ 5,000 crore',
        change: 'The level at which an entity with listed debt falls in this class has gone up from ₹ 1,000 crore to ₹ 5,000 crore.',
        from: '22 January 2026',
        why: 'An entity between the two figures no longer comes under the extra governance rules.',
        authority: 'SEBI Listing Obligations and Disclosure Requirements Regulations, as amended',
      },
      {
        id: 'p13-icdr',
        title: 'Public issues: a draft abridged prospectus',
        change: 'A company making a public issue must file a short draft prospectus together with its draft offer document. It was also made clear that shares held before the issue stay locked in even if they are pledged.',
        from: '21 March 2026',
        why: 'Add this document to the steps of an issue, and do not treat a pledge as a way out of the lock-in.',
        authority: 'SEBI ICDR (Amendment) Regulations, 2026',
      },
      {
        id: 'p13-guarantees',
        title: 'FEMA: new rules on guarantees',
        change: 'New regulations replace the earlier ones. A resident generally cannot guarantee the debt of a non-resident unless FEMA allows it or the RBI has agreed beforehand. They also say when a non-resident may guarantee a resident’s debt, and how payment is made if a guarantee is called.',
        from: '6 January 2026',
        why: 'Start from the general bar, then look for a permitted case or RBI approval.',
        authority: 'FEMA (Guarantees) Regulations, 2026; FEMA 8(R)/2026-RB',
      },
      {
        id: 'p13-ecb',
        title: 'FEMA: borrowing from abroad made simpler',
        change: 'Any entity that may receive foreign investment can now raise an external commercial borrowing, in rupees or foreign currency. The loan must generally run for an average of at least 3 years. Some uses of the money are still barred.',
        from: '16 February 2026',
        why: 'Check in order: borrower, lender, currency, average maturity, cost and use of the money.',
        authority: 'FEMA borrowing and lending regulations, as amended by FEMA 3(R)(5)/2026-RB',
      },
      {
        id: 'p13-land-border',
        title: 'FEMA: investment from countries that share a land border',
        change: 'This investment still needs government approval unless exempted. The amendment makes clear how the rule applies when the person who finally owns the investment is linked to such a country.',
        from: 'Notified on 1 May 2026',
        why: 'Look through to the final owner, not only at the investor named in the question.',
        authority: 'FEMA (Non-debt Instruments) framework, as amended',
      },
      {
        id: 'p13-fema-insurance',
        title: 'FEMA: 100% foreign holding in an insurer',
        change: 'The foreign exchange rules now match the insurance law: foreign investors may hold up to 100% of an Indian insurance company, on conditions.',
        from: 'Notified on 2 May 2026',
        why: 'The insurance law and FEMA now give the same limit, so cite both.',
        authority: 'FEMA (Non-debt Instruments) framework, as amended',
      },
      {
        id: 'p13-insurance-fdi',
        title: 'Insurance law: foreign holding from 74% to 100%',
        change: 'The most that foreign investors may hold in an Indian insurance company was 74%. It is now 100%, with conditions and safeguards.',
        from: '5 February 2026 (the whole Act except its Section 25)',
        why: 'A holding above 74% is no longer a breach by itself.',
        authority: 'Insurance laws amendment Act of 2025 (Sabka Bima Sabki Raksha)',
      },
      {
        id: 'p13-insurance-shares',
        title: 'Insurance law: share transfers and foreign reinsurers',
        change: 'Approval before a transfer of an insurer’s shares is now needed from 5%, up from 1%. A foreign reinsurer needs net owned funds of ₹ 1,000 crore, down from ₹ 5,000 crore.',
        from: '5 February 2026 (the whole Act except its Section 25)',
        why: 'Use the new figures to decide whether approval is needed or a reinsurer qualifies.',
        authority: 'Insurance laws amendment Act of 2025 (Sabka Bima Sabki Raksha)',
      },
      {
        id: 'p13-sgi',
        title: 'IT Rules: content made or altered by computer',
        change: 'Online platforms have new duties for sound, pictures and video that are made or changed so as to look real. They must label it, build in technical marks that show its origin, and act against unlawful content of this kind.',
        from: '20 February 2026',
        why: 'Give the meaning first, then the three duties: label, trace, act.',
        authority: 'IT (Intermediary Guidelines and Digital Media Ethics Code) Rules; G.S.R. 120(E)',
      },
    ],
    readThere: [
      'Insolvency Code, Sections 30 and 53, and personal guarantors: the supplement says these changed on 26 May 2026 but does not give the new rule.',
    ],
  },
  {
    paperId: 'P15',
    items: [
      {
        id: 'p15-din',
        title: 'Every tax department letter carries a DIN',
        change: 'A new circular replaces the one of 2019. Notices, orders and letters to a person must carry a computer-made Document Identification Number, in the email or in an attached paper. If one goes out without it for a listed reason, it must say so, and a senior officer must approve within 15 days.',
        from: 'Circular dated 31 March 2026',
        why: 'If a notice has no DIN, ask whether a listed exception applies and whether the approval came in time.',
        authority: 'CBDT Circular No. 4/2026; Income-tax Act, 1961, Sections 292B and 292BA',
      },
      {
        id: 'p15-reporting',
        title: 'Reporting of financial accounts now covers digital money',
        change: 'The terms used for reporting accounts now take in central bank digital currency, crypto-assets and certain electronic money. Institutions must also report joint accounts with the number of holders, and whether each holder gave a valid self-certificate. Sale proceeds already reported under the crypto framework are not reported twice.',
        from: '1 January 2026',
        why: 'A question on what a bank must report may now include digital assets.',
        authority: 'Income-tax Rules, 1962, Rules 114F to 114H; Notification No. 19/2026',
      },
      {
        id: 'p15-itr',
        title: 'ITR-1 and ITR-4 allow two house properties',
        change: 'The limit for using these simple return forms goes up from one house property to two.',
        from: 'Returns for assessment year 2026-27',
        why: 'Owning a second house does not by itself push a person to a longer form.',
        authority: 'Income-tax Rules, 1962, Rule 12; Notification No. 45/2026',
      },
    ],
    readThere: [
      'GAAR and investments made before 1 April 2017 (Rule 10U, Notification No. 54/2026): income from selling them is kept out of GAAR, even if it arises later. The supplement gives two dates for this notification, 30 and 31 March 2026.',
    ],
  },
  {
    paperId: 'P17',
    items: [
      {
        id: 'p17-cas25',
        title: 'A new standard: CAS 25, Valuation of Inventory',
        change: 'The list of cost accounting standards used to end at CAS 24. CAS 25 now covers the value of stock. It leaves out construction work in progress, land and buildings, intangible assets, shares held for sale, and livestock and farm or forest produce.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'Quote CAS 25 when a question on cost statements turns on the value of stock.',
        authority: 'CAS 25, paragraphs 3 and 9',
      },
      {
        id: 'p17-cas25-ownership',
        title: 'CAS 25: count what you own, not what you hold',
        change: 'Stock belongs in the value if the entity owns it, even when it lies elsewhere. Goods in hand that belong to others, such as consignment stock or a customer’s material, are left out.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'Sort the list of items by owner before you value anything.',
        authority: 'CAS 25, paragraph 5.1',
      },
      {
        id: 'p17-cas25-cost',
        title: 'CAS 25: what goes into cost',
        change: 'Cost is purchase cost plus the cost of conversion. Fixed costs are taken at normal capacity, so the cost of idle capacity is an expense of the period. Interest, selling and distribution costs, abnormal losses and general administration stay out.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'When output is below normal, charge only the used share of fixed cost to stock.',
        authority: 'CAS 25, paragraphs 5.5 and 5.15',
      },
      {
        id: 'p17-cas25-formula',
        title: 'CAS 25: FIFO, LIFO or weighted average',
        change: 'The standard accepts all three ways of assigning cost, but says the choice must fit the law that applies. Standard cost or the retail method may be used in suitable cases.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'State the method used, and do not call LIFO wrong under CAS 25 without giving the law that bars it.',
        authority: 'CAS 25, paragraphs 5.7.2 and 5.16',
      },
      {
        id: 'p17-cas25-nrv',
        title: 'CAS 25: the lower of cost and net realisable value',
        change: 'Stock is written down item by item when it will fetch less than it cost. Material for production is not written down if the finished product will still recover its cost. The write-down is an expense, and it goes to the reconciliation with the financial accounts, not into cost.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'In a reconciliation, treat a stock write-down as a separate item.',
        authority: 'CAS 25, paragraphs 5.17 and 5.18',
      },
      {
        id: 'p17-cas25-disclosure',
        title: 'CAS 25: a statement, a certificate and disclosures',
        change: 'The value of stock is shown in a set form that a cost accountant certifies. Among the disclosures are the basis of valuation, items that make up 5% or more of their class, shortages and excesses, and any gap from the figure given to a bank for a loan.',
        from: 'Periods beginning on or after 12 February 2026',
        why: 'These are ready points for a theory answer on what to disclose.',
        authority: 'CAS 25, paragraphs 7 and 8, and Appendix 1',
      },
    ],
    readThere: [
      'The notice of 15 September 2026 names CAS 1 to 24 for this paper, and the supplement adds CAS 25. Study all of them.',
      'The same notice says the Companies Act and the cost records and audit rules apply as amended up to 31 May 2026.',
    ],
  },
  {
    paperId: 'P18',
    items: [
      {
        id: 'p18-schedule-vii',
        title: 'CSR reporting: a new permitted activity',
        change: 'Schedule VII has a new item (xiii), for money put into zero coupon zero principal instruments through the Social Stock Exchange. They are securities that a registered non-profit body issues to raise funds.',
        from: '27 May 2026',
        why: 'Count this as valid CSR spending when you list permitted activities.',
        authority: 'Companies Act, 2013, Schedule VII, item (xiii); G.S.R. 416(E)',
      },
      {
        id: 'p18-limit',
        title: 'CSR reporting: the 10% limit',
        change: 'Spending through these instruments may not go above 10% of the company’s total CSR spending for the year. The company need not carry out an impact assessment of the project.',
        from: '27 May 2026',
        why: 'Cap the amount at 10% before you add up CSR spending.',
        authority: 'CSR Policy Rules, 2014, Rule 4A(1) and (2); G.S.R. 415(E)',
      },
      {
        id: 'p18-npo',
        title: 'CSR reporting: duties of the non-profit body',
        change: 'The project must finish within three financial years after the issue. When the listing ends, money not spent goes to a fund named in Schedule VII, and the body reports to SEBI.',
        from: '27 May 2026',
        why: 'These duties fall on the body that raised the money, not on the company that paid it.',
        authority: 'CSR Policy Rules, 2014, Rule 4A(3); G.S.R. 415(E)',
      },
    ],
  },
  {
    paperId: 'P19',
    items: [
      {
        id: 'p19-local-delivery',
        title: 'GST: the app pays tax on local delivery',
        change: 'Local delivery through an online platform joins the services on which the platform itself pays GST. The exception is a delivery person who must register because of turnover; that person pays.',
        from: '22 September 2025',
        why: 'Split delivery partners by the registration limit. The platform is taxed only on those below it.',
        authority: 'CGST Act, 2017, Section 9(5); Notifications 17/2025-CT(R) and 17/2025-IT(R)',
      },
      {
        id: 'p19-rsp',
        title: 'GST: pan masala and tobacco valued on the printed price',
        change: 'The value is the printed retail price less the tax inside it, whatever the buyer pays. With several prices on a pack use the highest, and after an increase use the new one. If packs for different areas carry different prices, use the one for the area of sale.',
        from: '1 February 2026',
        why: 'Tax = printed price × rate ÷ (100 + rate). At 40%, that is 40/140 of the price.',
        authority: 'CGST Act, 2017, Section 15(5); Rule 31D; Notifications 19/2025 and 20/2025-Central Tax',
      },
      {
        id: 'p19-rsp-reporting',
        title: 'GST: how those supplies are shown on the portal',
        change: 'In the e-invoice, e-way bill and GSTR-1, the taxable value box shows the real sale price, while the tax box shows tax worked out on the printed price. The two will not match the rate.',
        from: '1 February 2026',
        why: 'Keep the legal value and the reported value apart; a question may ask for either.',
        authority: 'GSTN advisory on Rule 31D supplies',
      },
      {
        id: 'p19-86b',
        title: 'GST: relief from the 1% cash rule for traders',
        change: 'A registered person who is not the manufacturer need not follow Rule 86B for goods taxed on the printed price, if the supplier paid tax on that basis. Other goods of the same trader stay under the rule.',
        from: '1 February 2026',
        why: 'Split output tax in two and apply 1% only to the ordinary goods.',
        authority: 'CGST Rules, 2017, Rule 86B, first proviso, clause (f); Notification No. 20/2025-Central Tax',
      },
      {
        id: 'p19-tobacco-import',
        title: 'Cigars, cigarettes and tobacco: cess nil, IGST 40%',
        change: 'Compensation Cess on these tobacco products is nil. Goods under heading 2402, which covers cigars and cigarettes, now bear IGST at 40%.',
        from: '1 February 2026',
        why: 'In an import duty working after this date, leave out the cess line and use the new IGST rate.',
        authority: 'Notification No. 19/2025-Integrated Tax (Rate)',
      },
      {
        id: 'p19-provisional-limit',
        title: 'Customs: provisional assessment must end in two years',
        change: 'The Finance Act, 2025 set a time limit. The duty must be finally fixed within 2 years, and a Commissioner may add 1 year. For cases already open on 29 March 2025, the 2 years run from that date.',
        from: 'Regulations in force from 12 September 2025',
        why: 'Choose the right starting date, then add two years, or three if extended.',
        authority: 'Customs Act, 1962, Section 18; Notification No. 55/2025-Customs (N.T.)',
      },
      {
        id: 'p19-provisional-steps',
        title: 'Customs: steps while an assessment is provisional',
        change: 'The officer has 15 days to say which papers are needed. The importer then has 2 months, which can be extended, but not past 14 months from the provisional assessment. If the papers never come, the officer decides on what is on record.',
        from: '12 September 2025',
        why: 'Set the dates out as a timeline and test each step.',
        authority: 'Finalisation of Provisional Assessment Regulations, 2025, Regulation 4; Circular No. 22/2025-Customs',
      },
      {
        id: 'p19-deferred-who',
        title: 'Customs: approved manufacturers can pay duty later',
        change: 'Besides AEO Tier 2 and 3 importers and authorised public undertakings, an approved manufacturer who imports may now clear goods first and pay duty later. This class has the facility up to 31 March 2028.',
        from: '1 April 2026',
        why: 'Check the conditions, such as turnover above ₹ 5 crore and at least 25 import or export documents in the last year (10 for an MSME).',
        authority: 'Notification No. 12/2026-Customs (N.T.); Circular No. 08/2026-Customs',
      },
      {
        id: 'p19-deferred-dates',
        title: 'Customs: one due date a month for deferred duty',
        change: 'Duty used to fall due twice a month. Now it is due once, on the 1st of the next month. For March it is due on 31 March.',
        from: '1 March 2026',
        why: 'A bill of entry returned on the 5th is no longer payable on the 16th.',
        authority: 'Deferred Payment of Import Duty Rules, 2016, Rule 4; Notification No. 13/2026-Customs (N.T.)',
      },
      {
        id: 'p19-baggage-allowance',
        title: 'Baggage Rules, 2026: the free allowance',
        change: 'New rules replace those of 2016. The allowance is ₹ 75,000 for a resident, a tourist of Indian origin or a foreigner on a visa other than a tourist visa, and ₹ 25,000 for other tourists. Infants and people who arrive by land get none.',
        from: '2 February 2026',
        why: 'Take the allowance from the value and charge 35% on the rest of ordinary baggage. A family cannot add its allowances together.',
        authority: 'Baggage Rules, 2026, Rule 5; Notification No. 14/2026-Customs (N.T.)',
      },
      {
        id: 'p19-baggage-laptop',
        title: 'Baggage Rules, 2026: one laptop free',
        change: 'A passenger aged 18 or over, other than crew, may bring one new laptop free of duty. It does not use up the general allowance.',
        from: '2 February 2026',
        why: 'Take the laptop out first, then apply the allowance to the other goods.',
        authority: 'Baggage Rules, 2026, Rule 5',
      },
      {
        id: 'p19-baggage-jewellery',
        title: 'Baggage Rules, 2026: jewellery by weight only',
        change: 'The limits in rupees are gone. After more than one year abroad, a woman may bring 40 grams of jewellery free and any other passenger 20 grams. This is for residents and tourists of Indian origin.',
        from: '2 February 2026',
        why: 'Test the stay and the weight; the value does not matter within the limit. Gold bars do not count as jewellery.',
        authority: 'Baggage Rules, 2026, Rule 6',
      },
      {
        id: 'p19-baggage-residence',
        title: 'Baggage Rules, 2026: moving home to India',
        change: 'A resident or tourist of Indian origin may bring household goods free up to ₹ 1,50,000 after 3 to 12 months abroad, ₹ 3,00,000 after at least 1 year in the last 2, and ₹ 7,50,000 after 2 years or more. A foreigner who comes on a visa other than a tourist visa has a separate table.',
        from: '2 February 2026',
        why: 'This is on top of used personal effects and the general allowance. Only one unit of each listed appliance qualifies.',
        authority: 'Baggage Rules, 2026, Rule 7',
      },
      {
        id: 'p19-baggage-forms',
        title: 'Baggage: electronic declarations',
        change: 'Dutiable or prohibited goods are declared online in form CBD-I, up to three days before arrival. CBD-II is for baggage sent separately, CBD-III for valuables taken out and brought back, CBD-IV for a tourist’s temporary import and CBD-V for detained goods.',
        from: '2 February 2026',
        why: 'Name the right form for the facts, and send a declaring passenger to the Red Channel.',
        authority: 'Customs Baggage (Declaration and Processing) Regulations, 2026; Notification No. 15/2026-Customs (N.T.)',
      },
      {
        id: 'p19-gold',
        title: 'Gold and silver brought by an eligible passenger',
        change: 'Basic customs duty under this scheme has gone up from 5% to 10%. With the 5% agriculture cess the total is 15%, and there is no surcharge or IGST.',
        from: '13 May 2026',
        why: 'The date of arrival decides the rate. The passenger must have been abroad for at least 6 months.',
        authority: 'Notification No. 45/2025-Customs, as amended by Notifications 15/2026 and 16/2026-Customs',
      },
      {
        id: 'p19-rodtep',
        title: 'Foreign trade: RoDTEP extended',
        change: 'The scheme that refunds taxes on exported goods ran to 31 March 2026. It now covers exports up to 30 September 2026, at the same rates and value caps.',
        from: '1 April 2026',
        why: 'Check that the export date falls inside the period before you allow the benefit.',
        authority: 'DGFT Notifications 35/2025 and 74/2025-26',
      },
    ],
    readThere: [
      'The June 2026 supplement for this paper also still applies, so read both.',
      'Television and moving home: the supplement lists a television among the goods that get no concession, and also among the household goods that do. Its worked examples go both ways.',
    ],
  },
];

/** Papers with no supplement of their own, where the clarification of 15 September 2026 still says what applies. */
export const NO_SUPPLEMENT: readonly { papers: string; note: string }[] = [
  { papers: 'Paper 8', note: 'No supplement. The institute’s notice says CAS 1 to 24 apply as amended up to 31 May 2026.' },
  {
    papers: 'Paper 10',
    note: 'No supplement of its own. The notice says the Companies Act, the cost records and audit rules of 2014 and the Ind AS in the syllabus apply as amended up to 31 May 2026. So the company law changes under Paper 5 can matter here too.',
  },
  { papers: 'Papers 1 to 4 (Foundation)', note: 'No supplement.' },
  { papers: 'Papers 9, 11, 12, 14, 16 and 20', note: 'No supplement.' },
];

/** What the institute has not said yet for the June 2027 term. */
export const UNDECIDED: { term: string; expected: string; points: readonly { id: string; papers: string; text: string }[] } = {
  term: 'June 2027',
  expected: 'The institute’s circular for the June term is expected around March 2027. Until then, do not switch to the new law on the word of a video or a friend.',
  points: [
    {
      id: 'income-tax-act',
      papers: 'Papers 7 and 15',
      text: 'Will they move to the Income-tax Act, 2025? It has been in force since 1 April 2026, but these papers still follow the Act of 1961 for December 2026.',
    },
    {
      id: 'labour-codes',
      papers: 'Paper 5',
      text: 'Will it move from the older labour Acts to the four labour codes? The codes have been in force since 21 November 2025.',
    },
  ],
};
