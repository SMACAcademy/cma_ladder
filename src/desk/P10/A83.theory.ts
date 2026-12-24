/** A83.d3: theory. Two of several short questions on the Conceptual Framework and Ind AS 1, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'What is the Conceptual Framework for? What is its status beside the Ind AS?',
    answer: { text: 'The Conceptual Framework sets out the aims and ideas behind financial reporting under Ind AS.\n- **For standard setters.** It helps to write standards that fit together.\n- **For companies.** It helps to choose a policy if no Ind AS covers a deal, or if an Ind AS leaves a choice.\n- **For everybody.** It helps to understand the standards.\n- **Status.** It is not an Ind AS, and nothing in it overrides one. A standard may depart from it on purpose. If the Framework is changed, no Ind AS changes by itself.\n- **Example.** A company makes a new kind of deal that no standard covers. It asks whether it controls a resource or owes one, and uses the definitions of the Framework.' },
    points: ['Help in writing standards', 'Help in choosing policies where the standards are silent or leave a choice', 'Help in understanding the standards', 'Not an Ind AS, and never overrides one'],
    watch: 'If a similar matter is dealt with in another Ind AS, a company looks there first, and at the Framework after that.',
  },
  {
    ask: 'Explain the two fundamental qualities of useful financial information. How do the enhancing qualities relate to them?',
    answer: { text: 'Information is useful only if it has both fundamental qualities.\n- **Relevance.** It can make a difference to a decision, because it helps to predict, or to confirm what was thought before. Materiality is a side of relevance: it depends on the nature and size of an item in the company itself.\n- **Faithful representation.** It shows what it claims to show. It is complete, neutral and free from error. Prudence supports neutrality, but liabilities may not be overstated.\n- **Enhancing qualities.** Comparability, verifiability, timeliness and understandability make useful information more useful. They cannot make information useful that is irrelevant or gives a false picture.\n- **Limit.** The benefit of information has to justify its cost.' },
    points: ['Relevance: predictive and confirmatory value, with materiality', 'Faithful representation: complete, neutral, free from error', 'The four enhancing qualities named', 'They enhance, and cannot replace the fundamental ones'],
    watch: 'Free from error does not mean exact in every way. An estimate can be a faithful picture if it is described as one.',
  },
  {
    ask: 'Define an asset and a liability as the Conceptual Framework does. Test two cases: (i) the skill of the staff, (ii) money received for goods still to be delivered.',
    answer: { text: 'Both definitions ask for something that exists today and comes from past events.\n- **Asset.** A present economic resource that the company controls as a result of past events. An economic resource is a right that has the potential to bring economic benefits.\n- **Liability.** A present duty of the company to hand over an economic resource as a result of past events.\n- **(i) Skill of the staff.** It may bring benefits, but the staff can leave at any time. The company does not control it, so there is no asset.\n- **(ii) Money received in advance.** The company controls the cash, which is an asset. It also owes the goods or the money, and this duty is a liability until the goods are delivered.' },
    points: ['Asset: present economic resource, control, past events', 'Liability: present duty to hand over a resource, past events', 'Staff: no control, so no asset', 'Advance: cash is an asset, and the duty to deliver is a liability'],
    watch: 'The definitions no longer ask that benefits be probable. A low chance matters for recognition and for measurement.',
  },
  {
    ask: 'What does a complete set of financial statements hold under Ind AS 1? When is a third balance sheet needed?',
    answer: { text: 'The set has four statements and notes, all with figures of the year before.\n- **Balance sheet** on the last day of the year.\n- **Statement of profit and loss**, one statement with two sections: profit or loss, and other comprehensive income.\n- **Statement of changes in equity** and **statement of cash flows** for the year.\n- **Notes**, with material accounting policy information and other explanations.\n- **Third balance sheet.** It is dated at the start of the year before. It is needed if a policy is applied to past years, an error is corrected in them or items are reclassified, and this has a material effect on that balance sheet. For the accounts of 2026-27 its date is 1 April 2025.' },
    points: ['Balance sheet and statement of profit and loss with two sections', 'Changes in equity and cash flows', 'Notes, and figures of the year before', 'Third balance sheet: when, and its date'],
    watch: 'All statements have the same prominence. The report of the board of directors is not a part of the set.',
  },
  {
    ask: 'State four general features of financial statements under Ind AS 1.',
    answer: { text: 'These features apply to all accounts under Ind AS 1. Any four of them are enough.\n- **True and fair view.** The notes say without reserve that Ind AS are followed. A note does not put a wrong policy right.\n- **Going concern.** Management looks at least twelve months ahead. Material doubts are disclosed.\n- **Accrual basis.** Effects are shown when they occur, and not when cash moves. Cash flow information is the exception.\n- **Materiality and aggregation.** Each material class of like items is shown separately.\n- **No offsetting**, unless an Ind AS asks for it or allows it.\n- **Comparison and consistency.** Figures of the year before are given, and the layout is kept from year to year.' },
    points: ['Any one feature, explained', 'A second feature, explained', 'A third feature, explained', 'A fourth feature, explained'],
    watch: 'Name each feature and say what it asks for. A bare list of names is not enough.',
  },
  {
    ask: 'What does Ind AS 1 ask for on accounting policies, judgements and estimates in the notes?',
    answer: { text: 'The notes give what users need in order to understand the figures.\n- **Material accounting policy information.** It is material if, together with other information, it can be expected to influence decisions of the main users. Examples are a policy that was changed, one chosen from two that are allowed, or one that is hard to apply.\n- **What to leave out.** Policies on immaterial matters need not be given. If they are, they may not hide what is material. Words that only repeat a standard say little.\n- **Judgements.** Those with the greatest effect on the figures are disclosed, such as the judgement that the company controls another one.\n- **Estimates.** Assumptions that may lead to a material change of assets or liabilities within the next year are disclosed, with the nature and the amount of these items.' },
    points: ['Material accounting policy information: meaning', 'An example, and what may be left out', 'Judgements with the greatest effect', 'Sources of uncertainty in estimates for the next year'],
    watch: 'Before April 2023 the standard spoke of “significant” policies. The word is now “material”.',
  },
];

export const theoryUnit = twoParts('A83', 3, 'Two short answers on the Framework and Ind AS 1', 'Two of: purpose and status, qualities, elements, the set of statements, general features, and notes', BANK);
