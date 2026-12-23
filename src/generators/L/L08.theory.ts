/**
 * L08 theory templates: true/false with reason over statement banks, and the differences between an
 * indemnity and a guarantee.
 */
import type { CommonError } from '@/content/types';
import type { Template } from '../api';
import { err, scenarioMcqTemplate, tfBankTemplate, type McqScenario, type TfStatement } from './L08.shared';

const t = (statement: string, reason: string, mistake: string, why: string): TfStatement => ({ statement, answer: true, reason, mistake, why });
const f = (statement: string, reason: string, mistake: string, why: string): TfStatement => ({ statement, answer: false, reason, mistake, why });

// ---------------------------------------------------------------- c1: definitions

export const DEFINITION_BANK: TfStatement[] = [
  t(
    'A contract of indemnity has two parties, while a contract of guarantee has three.',
    'Under Section 124 the only parties are the indemnifier and the indemnity holder, while under Section 126 there are the surety, the principal debtor and the creditor.',
    'Counted the person whose conduct causes the loss as a party to the indemnity.',
    'The person who causes the loss is not a party to the contract of indemnity.',
  ),
  t(
    'In a contract of guarantee the liability of the surety is secondary: it arises only when the principal debtor defaults.',
    'Under Section 126 the surety promises to perform or discharge the liability of a third person in case of that person’s default, so the principal debtor is liable first.',
    'Took the surety’s liability as primary.',
    'The principal debtor is primarily liable; the surety answers only for the debtor’s default.',
  ),
  t(
    'A contract of guarantee involves three contracts: between the creditor and the principal debtor, between the creditor and the surety, and an implied one between the principal debtor and the surety.',
    'Section 126 links three parties, so there is the main contract, the surety’s promise to the creditor and the principal debtor’s implied promise to indemnify the surety.',
    'Treated a guarantee as a single contract.',
    'Besides the surety’s promise to the creditor there is the main debt and the debtor’s implied promise to the surety.',
  ),
  t(
    'The person who gives a guarantee is the surety, and the person in respect of whose default it is given is the principal debtor.',
    'Section 126 names the giver of the guarantee the surety, the person whose default is covered the principal debtor, and the person to whom it is given the creditor.',
    'Mixed up the names of the parties to a guarantee.',
    'The surety gives the guarantee; the principal debtor is the one whose liability is secured.',
  ),
  t(
    'A promise to make good a loss that may be caused by the conduct of the promisor can be a contract of indemnity.',
    'Section 124 covers loss caused by the conduct of the promisor or by the conduct of any other person.',
    'Thought an indemnity covers only loss caused by someone other than the promisor.',
    'The definition in Section 124 expressly includes loss from the promisor’s own conduct.',
  ),
  f(
    'A contract of guarantee is enforceable only if it is in writing.',
    'Section 126 states that a guarantee may be either oral or written.',
    'Assumed a guarantee must be written to be valid.',
    'The Act allows an oral guarantee; writing only makes it easier to prove.',
  ),
  f(
    'A contract of indemnity involves three contracts, one between each pair of parties.',
    'A contract of indemnity under Section 124 is a single contract between the indemnifier and the indemnity holder.',
    'Carried the three-contract structure of a guarantee over to an indemnity.',
    'An indemnity has only two parties and one contract between them.',
  ),
  f(
    'The person to whom a guarantee is given is called the surety.',
    'Under Section 126 the creditor is the one to whom the guarantee is given; the surety is the person who gives it.',
    'Called the creditor the surety.',
    'The surety is the one who gives the guarantee, not the one who receives it.',
  ),
  f(
    'In a contract of indemnity the indemnifier is liable only if a third person fails to pay a debt owed to the indemnity holder.',
    'Under Section 124 the indemnifier promises to save the indemnity holder from loss; no debt of a third person need exist, and the indemnifier’s liability is primary.',
    'Described a guarantee and called it an indemnity.',
    'Answering for another person’s debt on default is the mark of a guarantee, not of an indemnity.',
  ),
  f(
    'The liability of an indemnifier is secondary, like that of a surety.',
    'The indemnifier’s liability is primary and independent, because no principal debtor stands in front of the indemnifier as in Section 126.',
    'Treated the indemnifier as answering for someone else’s liability.',
    'The indemnifier’s promise is the only promise to the indemnity holder, so the liability is primary.',
  ),
];

export const tfDefinitionsTemplate = tfBankTemplate({
  id: 'L08.tf-definitions',
  conceptId: 'c1',
  difficulty: 'easy',
  bank: DEFINITION_BANK,
  version: 2,
  hints: ['Count the parties and ask whose liability is primary.', 'Section 124 defines indemnity; Section 126 defines guarantee.'],
});

// ---------------------------------------------------------------- c4: continuing guarantee

export const CONTINUING_BANK: TfStatement[] = [
  t(
    'A guarantee that extends to a series of transactions is a continuing guarantee.',
    'Section 129 defines a continuing guarantee as one which extends to a series of transactions.',
    'Thought every guarantee covers just one debt.',
    'Section 129 recognises guarantees that cover a series of transactions.',
  ),
  t(
    'A continuing guarantee may be revoked by the surety at any time, as to future transactions, by notice to the creditor.',
    'Section 130 lets the surety revoke a continuing guarantee as to future transactions by notice to the creditor.',
    'Thought a continuing guarantee binds until its period ends.',
    'Section 130 allows revocation by notice at any time for transactions not yet entered into.',
  ),
  t(
    'Unless the contract says otherwise, the death of the surety revokes a continuing guarantee as to future transactions.',
    'Section 131 makes the surety’s death operate as a revocation for later transactions unless there is a contract to the contrary.',
    'Thought death has no effect on a continuing guarantee.',
    'Section 131 treats the surety’s death as revoking the guarantee for the future.',
  ),
  t(
    'A specific guarantee cannot be revoked once the debt it covers has been incurred.',
    'A specific guarantee covers one debt, so once that debt is incurred there is no future transaction left for a revocation to act on.',
    'Applied the notice rule for continuing guarantees to a specific one.',
    'Section 130 speaks only of continuing guarantees and future transactions.',
  ),
  f(
    'When a surety revokes a continuing guarantee by notice, the surety is freed from liability for transactions entered into before the notice.',
    'Under Section 130 revocation operates only as to future transactions; liability for earlier transactions remains.',
    'Treated revocation as cancelling past liability.',
    'Revocation acts only on transactions after the notice.',
  ),
  f(
    'The death of the surety ends the liability of the surety’s estate even for transactions entered into before the death.',
    'Section 131 revokes a continuing guarantee only as to future transactions, so the estate remains liable for earlier ones.',
    'Treated death as wiping out the guarantee entirely.',
    'Only transactions after the death fall outside the guarantee.',
  ),
  f(
    'A guarantee for a single loan repaid in monthly instalments is a continuing guarantee because several payments are involved.',
    'It is a specific guarantee: it secures one debt, and repayment in instalments does not make it a series of transactions under Section 129.',
    'Mistook instalments for a series of transactions.',
    'Instalments are parts of one debt, not separate transactions.',
  ),
  f(
    'A continuing guarantee with a fixed upper limit becomes a specific guarantee.',
    'The limit only caps the surety’s liability; the guarantee still extends to a series of transactions under Section 129.',
    'Took the limit to fix a single debt.',
    'Whether a guarantee is continuing depends on the series of transactions, not on a ceiling amount.',
  ),
];

export const tfContinuingTemplate = tfBankTemplate({
  id: 'L08.tf-continuing',
  conceptId: 'c4',
  difficulty: 'medium',
  bank: CONTINUING_BANK,
  version: 2,
  hints: ['Section 129 defines a continuing guarantee.', 'Revocation under Sections 130 and 131 acts only on future transactions.'],
});

// ---------------------------------------------------------------- c5: discharge of surety

export const DISCHARGE_BANK: TfStatement[] = [
  t(
    'A variance in the terms of the contract between the creditor and the principal debtor, made without the surety’s consent, discharges the surety as to transactions after the variance.',
    'Section 133 discharges the surety as to transactions subsequent to a variance made without the surety’s consent.',
    'Thought only a change in the amount of the debt affects the surety.',
    'Any variance in the terms without consent discharges the surety under Section 133.',
  ),
  t(
    'A contract between the creditor and the principal debtor by which the principal debtor is released discharges the surety.',
    'Section 134 discharges the surety by any contract between the creditor and the principal debtor by which the principal debtor is released.',
    'Thought the surety remains liable after the debtor is released.',
    'The surety’s liability is secondary, so it falls away when the principal debtor is released.',
  ),
  t(
    'A contract between the creditor and the principal debtor to give the principal debtor time discharges the surety, unless the surety assents.',
    'Section 135 discharges the surety where the creditor contracts with the principal debtor to give time, unless the surety assents.',
    'Thought giving time can only help the surety.',
    'Section 135 protects the surety from a binding extension agreed without consent.',
  ),
  t(
    'If the creditor does an act inconsistent with the surety’s rights and the surety’s eventual remedy against the principal debtor is impaired, the surety is discharged.',
    'Section 139 discharges the surety where the creditor’s act or omission, inconsistent with the surety’s rights, impairs the surety’s eventual remedy against the principal debtor.',
    'Thought the creditor owes no duty to the surety.',
    'Section 139 discharges the surety when the creditor’s conduct damages the surety’s remedy.',
  ),
  f(
    'A contract between the creditor and a third person to give the principal debtor time discharges the surety.',
    'Under Section 136 the surety is not discharged where the contract to give time is made with a third person and not with the principal debtor.',
    'Applied Section 135 to an agreement with a third person.',
    'Section 135 needs a contract with the principal debtor; Section 136 covers third persons.',
  ),
  f(
    'Mere forbearance by the creditor to sue the principal debtor discharges the surety.',
    'Under Section 137 mere forbearance to sue, or to enforce any other remedy, does not discharge the surety unless the guarantee provides otherwise.',
    'Treated delay in suing as giving time.',
    'Only a contract to give time discharges the surety; forbearance alone does not.',
  ),
  f(
    'Where there are co-sureties, the release of one of them by the creditor discharges the others.',
    'Under Section 138 the release of one co-surety does not discharge the others.',
    'Treated the co-sureties as one guarantee that falls together.',
    'Section 138 keeps the other co-sureties bound.',
  ),
  f(
    'A surety remains bound after the creditor and the principal debtor raise the rate of interest without the surety’s consent, because the debt guaranteed is the same.',
    'Under Section 133 any variance in the terms of the contract without the surety’s consent discharges the surety as to later transactions.',
    'Thought a change in the rate of interest is not a variance.',
    'A higher rate changes the terms the surety agreed to secure.',
  ),
];

export const tfDischargeTemplate = tfBankTemplate({
  id: 'L08.tf-discharge',
  conceptId: 'c5',
  difficulty: 'medium',
  bank: DISCHARGE_BANK,
  hints: ['Sections 133 to 139 list the ways a surety is or is not discharged.', 'Ask who made the agreement, and whether the surety consented.'],
});

// ---------------------------------------------------------------- c7: co-sureties

export const CO_SURETY_BANK: TfStatement[] = [
  t(
    'Co-sureties for the same debt are liable to contribute equally, unless there is a contract to the contrary.',
    'Section 146 makes co-sureties liable, as between themselves, to pay an equal share of the whole debt or of the part unpaid by the principal debtor.',
    'Thought each co-surety bears what the creditor happens to collect from that surety.',
    'Section 146 shares the burden equally between co-sureties.',
  ),
  t(
    'Co-sureties bound in different sums pay equally as far as the limits of their respective obligations permit.',
    'Section 147 makes co-sureties bound in different sums pay equally, subject to the limit of each one’s obligation.',
    'Thought the shares follow the ratio of the limits.',
    'Section 147 keeps equal shares and uses the limits only as caps.',
  ),
  t(
    'The release of one co-surety by the creditor does not discharge the other co-sureties.',
    'Under Section 138 the other co-sureties remain bound when one is released.',
    'Thought the release of one co-surety frees all.',
    'Section 138 keeps the others bound.',
  ),
  t(
    'A co-surety who pays more than an equal share of the guaranteed debt may recover the excess from the other co-sureties.',
    'Section 146 fixes equal contribution between co-sureties, so one who pays more than an equal share may call on the others for the excess.',
    'Thought a co-surety who pays has a claim only against the principal debtor.',
    'The right of contribution under Section 146 runs between the co-sureties.',
  ),
  f(
    'Co-sureties who give guarantees by separate contracts, without knowing of each other, need not contribute to each other’s payments.',
    'Section 146 applies whether the co-sureties are bound jointly or severally, under one contract or different contracts, and whether or not they know of each other.',
    'Thought contribution needs a joint contract.',
    'Section 146 covers separate contracts and co-sureties unaware of each other.',
  ),
  f(
    'Co-sureties bound in different sums always share the loss in the ratio of the sums for which they are bound.',
    'Section 147 makes them pay equally, subject only to the limit of each one’s obligation.',
    'Shared the loss in the ratio of the limits.',
    'Section 147 shares equally and uses each limit only as a ceiling.',
  ),
  f(
    'A co-surety released by the creditor is also freed from liability to contribute to the other co-sureties.',
    'Section 138 provides that the release does not free the released surety from responsibility to the other sureties.',
    'Treated the creditor’s release as binding the other co-sureties.',
    'The creditor cannot give up the rights the other co-sureties hold.',
  ),
  f(
    'Co-sureties for the same debt always share equally, even when each is bound for a different maximum sum.',
    'Section 147 shares equally only as far as each co-surety’s limit permits; a co-surety never pays beyond that limit.',
    'Ignored the limits of the co-sureties.',
    'A co-surety’s limit caps that co-surety’s share under Section 147.',
  ),
];

export const tfCoSuretiesTemplate = tfBankTemplate({
  id: 'L08.tf-co-sureties',
  conceptId: 'c7',
  difficulty: 'easy',
  bank: CO_SURETY_BANK,
  hints: ['Section 146: equal contribution; Section 147: equal shares within each limit.', 'Section 138 deals with the release of a co-surety.'],
});

const difference = (feature: string, correct: string, wrong: CommonError<string>[], working: string): McqScenario => ({
  facts: () => `Compare a contract of indemnity with a contract of guarantee as to ${feature}.`,
  correct,
  wrong,
  working,
  explanation: working,
});

export const DIFFERENCE_BANK: McqScenario[] = [
  difference(
    'the number of parties',
    'An indemnity has two parties; a guarantee has three',
    [
      err('An indemnity has three parties; a guarantee has two', 'Reversed the two contracts.', 'The indemnifier and the indemnity holder are the only parties to an indemnity; a guarantee adds the principal debtor.', true),
      err('Both have three parties', 'Counted the person who causes the loss as a party to the indemnity.', 'That person is not a party to the contract of indemnity.'),
      err('Both have two parties', 'Counted only the surety and the creditor.', 'The principal debtor is a party to a guarantee.'),
    ],
    'Section 124 involves the indemnifier and the indemnity holder; Section 126 involves the surety, the principal debtor and the creditor.',
  ),
  difference(
    'the nature of the promisor’s liability',
    'The indemnifier’s liability is primary; the surety’s liability is secondary',
    [
      err('The indemnifier’s liability is secondary; the surety’s liability is primary', 'Reversed the two contracts.', 'The surety answers only on the principal debtor’s default, so the surety’s liability is the secondary one.', true),
      err('Both are primarily liable', 'Overlooked the principal debtor who stands in front of the surety.', 'The surety is liable only if the principal debtor defaults.'),
      err('Both are secondarily liable', 'Thought the indemnifier also answers for someone else’s liability.', 'No one stands in front of the indemnifier; the indemnifier’s liability is primary.'),
    ],
    'The indemnifier alone promises to make good the loss, so the liability is primary; the surety answers only for the principal debtor’s default, so the liability is secondary.',
  ),
  difference(
    'the number of contracts',
    'An indemnity is one contract; a guarantee involves three contracts',
    [
      err('An indemnity involves three contracts; a guarantee is one contract', 'Reversed the two contracts.', 'A guarantee links the main debt, the surety’s promise and the debtor’s implied promise to the surety.', true),
      err('Each is a single contract', 'Saw only the surety’s promise to the creditor.', 'A guarantee also involves the main debt and the debtor’s implied promise to indemnify the surety.'),
      err('Each involves three contracts', 'Carried the structure of a guarantee over to an indemnity.', 'An indemnity has only two parties and one contract.'),
    ],
    'An indemnity is a single contract between the indemnifier and the indemnity holder; a guarantee involves the creditor–debtor contract, the surety–creditor contract and the debtor’s implied promise to the surety.',
  ),
  difference(
    'the rights of the promisor after paying',
    'A surety who pays steps into the creditor’s shoes against the principal debtor; an indemnifier who pays cannot sue third parties in the indemnifier’s own name without an assignment',
    [
      err('An indemnifier who pays steps into the indemnity holder’s shoes against third parties; a surety who pays has no claim against anyone', 'Reversed the two contracts.', 'Section 140 gives the paying surety the creditor’s rights; an indemnifier has no such statutory right.', true),
      err('Neither can claim against anyone after paying', 'Overlooked the surety’s rights under Sections 140 and 145.', 'A surety who pays may proceed against the principal debtor.'),
      err('Both automatically take over every right of the person they paid', 'Gave the indemnifier the surety’s right of subrogation.', 'An indemnifier can sue a third party in the indemnifier’s own name only if the rights are assigned.'),
    ],
    'Under Section 140 the paying surety is invested with the creditor’s rights against the principal debtor; an indemnifier has no privity with a third person and can sue only on an assignment.',
  ),
  difference(
    'the form of the contract',
    'Both may be made orally or in writing',
    [
      err('A guarantee must be in writing; an indemnity may be oral', 'Assumed a guarantee must be written.', 'Section 126 says a guarantee may be oral or written.', true),
      err('Both must be in writing', 'Assumed contracts about another’s loss or debt must be written.', 'Neither Section 124 nor Section 126 requires writing.'),
      err('An indemnity must be in writing; a guarantee may be oral', 'Imposed a form on indemnities that the Act does not.', 'An indemnity may be oral or written like any other contract.'),
    ],
    'Section 126 states that a guarantee may be oral or written, and the Act prescribes no form for an indemnity.',
  ),
  difference(
    'the purpose of the contract',
    'An indemnity protects against loss; a guarantee secures a third person’s promise or liability',
    [
      err('An indemnity secures a third person’s liability; a guarantee protects against loss', 'Reversed the two contracts.', 'Securing a third person’s liability on default is what Section 126 describes.', true),
      err('Both only protect against loss', 'Missed the third person’s debt behind a guarantee.', 'A guarantee secures the liability of the principal debtor.'),
      err('Both only secure a third person’s debt', 'Missed that an indemnity needs no third person’s debt.', 'An indemnity protects against loss from the conduct of the promisor or anyone else.'),
    ],
    'Section 124 is about saving the indemnity holder from loss; Section 126 is about securing the performance or liability of a third person on default.',
  ),
];

export const mcqDifferencesTemplate: Template = scenarioMcqTemplate({
  id: 'L08.mcq-differences',
  conceptId: 'c1',
  difficulty: 'medium',
  bank: DIFFERENCE_BANK,
  question: 'Which statement is correct?',
  hints: ['Picture the people involved in each contract.', 'Whose liability comes first in a guarantee?'],
});

export const theoryTemplates: Template[] = [
  tfDefinitionsTemplate,
  tfContinuingTemplate,
  tfDischargeTemplate,
  tfCoSuretiesTemplate,
  mcqDifferencesTemplate,
];
