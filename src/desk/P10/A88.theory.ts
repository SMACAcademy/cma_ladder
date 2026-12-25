/** A88.d4: theory. Two of several short questions on provisions and contingencies, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'When is a provision recorded? How does it differ from a contingent liability?',
    answer: { text: 'A provision is recorded if three conditions are met together.\n- **Present duty.** It comes from a past event, so that the company cannot avoid it by acting in another way.\n- **Probable outflow.** A payment is more likely than not.\n- **Reliable estimate.** The amount can be estimated reliably.\n- **Contingent liability.** The duty is only possible, or it is present but a payment is not probable or cannot be measured. It is not recorded. It is disclosed in the notes, unless a payment is remote.\n- **Example.** Repairs under warranty of goods already sold are provided for. A lawsuit that the company will probably win is disclosed.' },
    points: ['Present duty from a past event', 'Probable outflow, meaning more likely than not, and a reliable estimate', 'Contingent liability: meaning, and disclosed only', 'An example of each'],
    watch: 'A company that is likely to spend money next year has no provision for that reason alone. Look for the past event.',
  },
  {
    ask: 'What is a constructive obligation under Ind AS 37? How does AS 29 deal with such cases?',
    answer: { text: 'A constructive obligation is a duty that no contract or law contains.\n- **Meaning.** By a settled practice, a published policy or a clear statement, the company has shown others that it accepts a responsibility. They have good reason to expect that it will act.\n- **Example.** A shop is known for giving refunds to all unhappy customers. It provides for refunds on goods already sold.\n- **A decision alone is not enough.** A board that decides to close a plant and tells nobody has created no such duty.\n- **AS 29.** It does not use the term. But it says that duties may also come from normal practice, custom and a wish to keep good relations or to act fairly. So the shop provides for its refunds under AS 29 as well.' },
    points: ['Meaning: others can expect the company to act', 'Practice, policy or statement as its sources, with an example', 'A decision that nobody else knows of is not enough', 'AS 29: no such term, but duties from practice and custom count'],
    watch: 'Do not write that AS 29 ignores such duties. The term is missing, and the cases are mostly treated alike.',
  },
  {
    ask: 'State four differences between Ind AS 37 and AS 29.',
    answer: { text: 'The conditions for a provision are the same. The two standards differ on these points:\n- **Discounting.** Ind AS 37 takes the present value if the effect of time is material. AS 29 does not, except for decommissioning, restoration and similar liabilities within the cost of property, plant and equipment.\n- **Constructive obligations.** Ind AS 37 defines them. AS 29 does not use the term.\n- **Contingent assets.** If an inflow is probable, Ind AS 37 asks for a note. AS 29 keeps them out of the accounts, and they are usually mentioned in the report of the board.\n- **Restructuring.** Ind AS 37 asks for a detailed formal plan that was started or announced before the year-end. AS 29 applies its general conditions.' },
    points: ['Discounting, with the exception in AS 29', 'Constructive obligations', 'Contingent assets and the place of disclosure', 'Restructuring, or one more, such as the cost of fulfilling a contract'],
    watch: 'The rules on reimbursement and on future losses are alike in both. Do not list them as differences.',
  },
  {
    ask: 'What is an onerous contract, and how is it treated under Ind AS 37?',
    answer: { text: 'An onerous contract is one whose unavoidable costs are higher than what it is expected to bring.\n- **Unavoidable cost.** This is the least net cost of getting out: the lower of the loss in fulfilling the contract and the penalty for breaking it.\n- **Cost of fulfilling.** It holds extra costs, such as materials and wages, and a share in other direct costs, such as the depreciation of a machine used for several contracts.\n- **Treatment.** Assets used for the contract are tested for impairment first. Then a provision is made for the unavoidable loss.\n- **Example.** A contract brings in ₹ 10,00,000 and costs ₹ 11,50,000. The penalty is ₹ 90,000. The provision is ₹ 90,000.' },
    points: ['Meaning: unavoidable costs above the benefits', 'Lower of the loss in fulfilling and the penalty', 'What the cost of fulfilling holds', 'Impairment first, or an example with figures'],
    watch: 'A contract that can be cancelled free of charge is not onerous, however bad its price.',
  },
  {
    ask: 'How is money treated that a company expects from an insurer towards a cost that it has provided for?',
    answer: { text: 'The company owes the whole cost, even if the insurer should fail to pay. So the two sums are looked at one by one.\n- **Test.** The money is recorded only if it is virtually certain that it will come once the company settles. If it is only probable, it is not recorded.\n- **Balance sheet.** It is a separate asset. It is not deducted from the provision.\n- **Limit.** The asset may not be higher than the provision.\n- **Profit or loss.** The expense may be shown net of the money.\n- **Example.** Provision ₹ 6,00,000 and an insurer who has confirmed ₹ 6,50,000: the asset is ₹ 6,00,000, and the net expense is nil.' },
    points: ['Virtually certain, and not only probable', 'A separate asset, not deducted from the provision', 'Not above the provision', 'Expense may be shown net, or an example with figures'],
    watch: 'Ind AS 37 and AS 29 agree here. State the test, “virtually certain”, in these words.',
  },
  {
    ask: 'Explain why no provision is made for (1) losses expected next year and (2) an overhaul that the law requires next year.',
    answer: { text: 'Both are costs of the future. On the last day of the year nobody is owed anything for them.\n- **The test.** A duty exists only if the company could not avoid the payment by acting in another way.\n- **Losses expected.** They come from trading that has not taken place. The company could stop trading. But the losses are a sign that assets may have to be tested for impairment.\n- **Overhaul.** The company could sell the machine before the date. So a law about the future use of a machine creates no duty today. When the overhaul is done, its cost may be an asset, which is depreciated until the next one.\n- **After the date.** If the law has been broken, probable fines are provided for.' },
    points: ['A duty needs a past event that cannot be undone', 'Losses: trading of the future, and a sign of impairment', 'Overhaul: can be avoided, for example by selling the machine', 'Overhaul as an asset when done, or fines once the law is broken'],
    watch: 'A cost may be certain in practice and still not be owed. Ask to whom it is owed today.',
  },
  {
    ask: 'What do the notes tell about provisions and contingent liabilities under Ind AS 37?',
    answer: { text: 'Provisions rest on estimates, so the notes show how the figures moved and how sure they are.\n- **Movement of each class.** Opening and closing amounts, what was added, used and reversed without being used, and the rise through the passage of time or a new discount rate. Figures of the year before are not asked for here.\n- **Description.** What the duty is, when payments are expected, how uncertain they are, and what is expected back from others.\n- **Contingent liabilities.** Their nature and, where practicable, an estimate of the effect, the uncertainties and any reimbursement. Nothing is needed if a payment is remote.\n- **Extremely rare cases.** If details would seriously harm the company in a dispute, it may leave them out. It then states the general nature of the dispute and why the details are missing.\n- **AS 29.** The points are much the same, but small and medium-sized companies need not show the movement and the description of provisions.' },
    points: ['Movement: added, used, reversed, and the discount', 'Nature, timing and uncertainties, and reimbursement', 'Contingent liabilities, unless a payment is remote', 'Extremely rare cases where details may be left out, or the relief in AS 29'],
    watch: 'Warranties and lawsuits are different classes. Do not put them in one line of the movement.',
  },
];

export const theoryUnit = twoParts('A88', 4, 'Theory: provisions and contingencies', 'Two short answers with examples', BANK);
