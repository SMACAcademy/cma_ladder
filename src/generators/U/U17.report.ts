/** U17 templates, first part: report and certificate (c1), the parts of the report and their order (c2), and how the report is signed and dated (c7). */
import type { McqQuestion } from '@/content/types';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const REPORT: Fact[] = [
  fact('An audit report gives the auditor’s opinion on a set of financial statements.', 'An audit report guarantees that every figure in the financial statements is exact.', 'The accounts hold many estimates, so an opinion with reasonable assurance is all that can be given.'),
  fact('An auditor’s certificate confirms facts that can be checked exactly.', 'An auditor’s certificate gives a personal opinion on estimates of the future.', 'The value of exports in the books, or the number of shares held on a day, can be counted. An estimate cannot be certified.'),
  fact('The report on the yearly accounts of a company is addressed to its members.', 'The report on the yearly accounts of a company is addressed to its managing director.', 'The auditor reports to the owners on accounts for which the directors answer.'),
  fact('A certificate is given when somebody asks for one, for a stated purpose.', 'A certificate has to be given with every set of yearly accounts.', 'A bank, a tender or a tax office may ask for it. The yearly accounts need the report.'),
  fact('An auditor who signs a careless certificate can be held liable for it.', 'An auditor who signs a careless certificate is protected, as no opinion was given.', 'Readers trust the facts that were confirmed, and with good reason.'),
  fact('A good audit report states the opinion clearly and near its beginning.', 'A good audit report keeps the opinion for its last line, so that readers study the whole.', 'The opinion is what readers look for, and SA 700 puts it in the first section.'),
  fact('The audit report has to say why any answer that the Companies Act asks for is negative.', 'The audit report may give a negative answer under the Companies Act without a reason.', 'Section 143(4) asks for the reasons whenever an answer is negative or qualified.'),
  fact('An audit report on the accounts follows a form laid down by the Standards on Auditing.', 'An audit report on the accounts may take any form that the auditor finds handy.', 'A common form lets readers compare reports and notice at once what is unusual.'),
  fact('An audit report covers the financial statements as a whole.', 'An audit report gives a separate opinion on each account in the ledger.', 'Readers want to know whether the statements, taken together, give a true and fair view.'),
];
const report = factTemplate({ id: 'U17.true-of-report-and-certificate', conceptId: 'c1', difficulty: 'easy', about: 'audit reports and certificates', facts: REPORT, hints: ['One gives an opinion, the other confirms facts.'] });
const reportTf = tfTemplate({ id: 'U17.tf-report-and-certificate', conceptId: 'c1', difficulty: 'easy', facts: REPORT, hints: ['Ask whether the matter can be checked exactly, or needs judgement.'] });

const WHICH: Scene[] = [
  scene('A bank asks Girija Traders for a paper, signed by an accountant, that shows the sales entered in its books in each of the last three years. What fits best?', 'A certificate, as sales in the books are facts to be confirmed', 'The figures can be agreed with the books line by line, and no view on fairness is asked for.', ['An audit report, as sales are a part of the yearly accounts', 'Looked at where the figure comes from and not at what is asked.', 'The bank wants a fact confirmed, and not an opinion on whole accounts.'], ['An audit report, as every paper for a bank must be a report', 'Let the reader decide the form.', 'The kind of statement decides, and not who will read it.'], ['Neither of the two, as sales can never be confirmed by anyone', 'Took a recorded figure for an estimate.', 'The sales entered in the books can be added up again.']),
  scene('The members of a company want to know whether its yearly accounts give a true and fair view. What do they need?', 'An audit report, as this calls for an opinion', 'Fairness depends on many estimates, such as useful lives and doubtful debts.', ['A certificate, as this can be proved exactly', 'Took fairness for a fact.', 'No one can prove an estimate of bad debts to the rupee.'], ['A certificate, as the members are the owners', 'Let the reader decide the form.', 'The members receive the audit report every year.'], ['A letter of the directors, as they know the facts best', 'Asked those who prepared the accounts.', 'The members want the view of an independent person.']),
  scene('An exporter needs a paper that confirms the value of goods shipped in a quarter, for a claim to a public body. The accountant has checked each shipping bill. What should be issued?', 'A certificate that names the period, the records seen and the value', 'A certificate should tell the reader exactly what was confirmed, for whom and from which records.', ['A certificate that says only “all claims are in order”', 'Left the reader without the facts.', 'Nobody could tell what had been checked.'], ['An audit report with an opinion on the whole business', 'Answered a question that was not asked.', 'One quarter’s shipments say nothing on the accounts as a whole.'], ['An audit report with an emphasis on the public body', 'Used a part of the audit report for a separate task.', 'The claim is no part of the yearly accounts.']),
  scene('A company asks its auditor to certify that profit will grow by 12% next year. What should the auditor do?', 'Refuse, as a forecast is not a fact that can be verified', 'A certificate confirms what has happened and can be checked. Nobody can confirm the future.', ['Certify it, if the directors sign the forecast as well', 'Leaned on other signatures.', 'A forecast with more signatures is still a forecast.'], ['Certify it, if profit grew by 12% in the past year', 'Took the past for a proof of the future.', 'Growth in one year does not make the next year certain.'], ['Certify it, but add that the opinion is not modified', 'Borrowed a phrase from the audit report.', 'The phrase does not turn a forecast into a fact.']),
  scene('Which of these points is a true difference between an audit report and a certificate?', 'The report rests partly on judgement, the certificate on exact facts', 'That is why a report speaks of an opinion, while a certificate confirms.', ['The report is given to members, the certificate only to directors', 'Took one case for the rule.', 'Certificates go to banks, public bodies and many others.'], ['The report needs a signature, the certificate needs none', 'Left out a signature that both need.', 'Without a signature nobody answers for the paper.'], ['The report needs evidence, the certificate needs only the client’s word', 'Allowed a certificate without checking.', 'Facts have to be verified before they are certified.']),
  scene('A certificate on the stock of a mill turns out to be wrong: the accountant had copied a list and counted nothing. The bank lent money on it. What follows?', 'The accountant can be held liable for carelessness', 'A certificate says that facts were verified. The bank was entitled to rely on that.', ['Nobody is liable, as a certificate is only an opinion', 'Mixed up the two papers.', 'A certificate confirms facts, so a false one is worse, not better.'], ['Only the mill is liable, as its list was copied', 'Freed the person who signed.', 'The signature stands for the check that was not made.'], ['The bank alone must bear it, as it chose to lend', 'Blamed the reader.', 'The certificate was made for the bank to rely on.']),
  scene('A director says, “A clean audit report means that the auditor certifies the accounts as correct.” What is the best reply?', 'It is an opinion that they give a true and fair view, not a guarantee', 'An audit gives reasonable assurance. Tests are made on samples, and many figures rest on judgement.', ['That is right, since a clean report covers each figure to the rupee', 'Took an opinion for a certificate.', 'Small errors may remain, and estimates can never be exact.'], ['That is right, unless the company is listed on a stock exchange', 'Invented an exception.', 'The meaning of the opinion is the same for all companies.'], ['It only means that the books were written up in the right form', 'Made the report say too little.', 'The opinion is on the view that the accounts give.']),
  scene('Before a company reduces its share capital, the Tribunal wants a paper from the auditor on whether the accounting treatment follows the accounting standards. The Act calls it a certificate. What does this show?', 'The law may ask an auditor for certificates besides the report', 'Section 66 asks for such a certificate. The yearly report under section 143 is a separate matter.', ['The yearly audit report is not needed in the year of a reduction', 'Let one paper take the place of the other.', 'The yearly report is due every year.'], ['The Tribunal must give its own opinion on the yearly accounts', 'Gave the audit to the Tribunal.', 'The Tribunal decides on the reduction and not on the accounts.'], ['The auditor may choose freely between a report and a certificate', 'Allowed a choice where the law has made it.', 'The law names the paper that it wants.']),
];
const which = sceneTemplate({ id: 'U17.report-or-certificate', conceptId: 'c1', difficulty: 'medium', scenes: WHICH, hints: ['Can the matter be checked exactly, or is a judgement needed?'] });

// ---------------------------------------------------------------- c2

const parts = matchTemplate({
  id: 'U17.match-parts-of-the-report',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each part of an audit report on yearly accounts (SA 700) with what it holds.',
  heads: ['Part', 'What it holds'],
  hints: ['Read the name of the part. It says whose duty or whose view is meant.'],
  pairs: [
    ['Title', 'Words that show the report comes from an independent auditor'],
    ['Addressee', 'The members of the company, as a rule'],
    ['Opinion', 'Whether the accounts give a true and fair view'],
    ['Basis for Opinion', 'That the Standards on Auditing were followed and the evidence is enough'],
    ['Key Audit Matters', 'The matters of most significance in the audit of the year'],
    ['Responsibilities of Management', 'Who prepares the accounts and keeps up internal control'],
    ['Auditor’s Responsibilities', 'What reasonable assurance means and how an audit is made'],
    ['Report on Other Legal and Regulatory Requirements', 'The answers that the Companies Act asks for'],
  ],
});

const where = classifyTemplate({
  id: 'U17.which-part-holds-this',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    opinion: { label: 'Opinion', means: 'The Opinion section names the accounts that were audited and gives the view on them.' },
    basis: { label: 'Basis for Opinion', means: 'The Basis for Opinion section speaks of the standards followed, of independence and of the evidence.' },
    management: { label: 'Responsibilities of Management', means: 'The section on management tells who prepares the accounts, keeps up controls and judges going concern.' },
    auditor: { label: 'Auditor’s Responsibilities', means: 'The section on the auditor explains reasonable assurance and the work of an audit.' },
    legal: { label: 'Report on Other Legal and Regulatory Requirements', means: 'The last section gives the answers that the Companies Act and the orders under it ask for.' },
  },
  ask: 'In which section of the audit report of a company does this belong?',
  hints: ['Whose view, whose duty, or which law is it about?'],
  items: [
    item('“The accounts give a true and fair view of the position of the company on 31 March 2026 and of its profit.”', 'opinion', 'basis', 'It is the view itself.'),
    item('“We have audited the accounts of Kaveri Tiles Ltd., which comprise the balance sheet, the statement of profit and loss, the cash flow statement and the notes.”', 'opinion', 'auditor', 'The first section names the client and the statements that were audited.'),
    item('“We are independent of the company under the Code of Ethics of our Institute.”', 'basis', 'auditor', 'Independence is part of the ground on which the opinion stands.'),
    item('“We believe that the evidence we have obtained is sufficient and appropriate for our opinion.”', 'basis', 'opinion', 'It says why the view can be trusted.'),
    item('“The board of directors is responsible for accounts that are free from material misstatement and for the internal controls needed for this.”', 'management', 'auditor', 'It tells what the directors have to do.'),
    item('“In preparing the accounts, the board assesses whether the company can continue as a going concern.”', 'management', 'auditor', 'The first assessment is made by those who prepare the accounts.'),
    item('“Reasonable assurance is high, but it does not guarantee that an audit always finds a material misstatement.”', 'auditor', 'basis', 'It explains what an audit can and cannot do.'),
    item('“We exercise professional judgement and keep an attitude of professional scepticism throughout the audit.”', 'auditor', 'basis', 'It describes how the audit is made.'),
    item('“In our opinion, the company has kept proper books of account as required by law.”', 'legal', 'opinion', 'Section 143(3) of the Companies Act asks for this answer.'),
    item('“On the written representations of the directors, none of them is disqualified from being appointed as a director.”', 'legal', 'management', 'Section 143(3) asks for it. The Standards on Auditing do not.'),
    item('“The company has paid dividend in compliance with section 123 of the Act.”', 'legal', 'management', 'Rule 11 of the audit rules asks for this answer.'),
  ],
});

/** The parts in the order of the model reports of SA 700. */
export const ORDER = ['Opinion', 'Basis for Opinion', 'Key Audit Matters', 'Other Information', 'Responsibilities of Management', 'Auditor’s Responsibilities', 'Report on Other Legal and Regulatory Requirements', 'Signature, place and date'] as const;
const line = (xs: readonly string[]) => xs.join(' → ');
const ASK_ORDER = 'Four parts of the audit report of a listed company are listed below in alphabetical order. In which order do they stand in the model reports of SA 700?';
const order = computedTextTemplate({
  id: 'U17.order-of-the-parts',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const at = rng.shuffle(ORDER.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b) as [number, number, number, number];
    const [a, b, c, d] = at.map((i) => ORDER[i] as string) as [string, string, string, string];
    const last = d === 'Signature, place and date';
    const wrongs = [
      err(line([c, a, b, d]), `Put “${c}” in front.`, 'The opinion comes first, and the ground for it comes directly after. Duties and legal answers follow later.', true),
      err(line([b, a, c, d]), `Exchanged “${a}” and “${b}”.`, `“${a}” stands before “${b}”.`),
      err(line([a, c, b, d]), `Exchanged “${b}” and “${c}”.`, `“${b}” stands before “${c}”.`),
      ...(last ? [] : [err(line([a, b, d, c]), `Exchanged “${c}” and “${d}”.`, `“${c}” stands before “${d}”.`)]),
    ];
    return {
      text: ASK_ORDER,
      tables: [{ caption: 'Parts of the report', head: ['Part'], rows: [a, b, c, d].sort().map((x) => [x]) }],
      hints: ['The opinion comes first, and its basis directly after it.', 'Management’s duties stand before the auditor’s, and answers under the Act come after both.'],
      working: [{ title: 'The full order', text: `${line(ORDER)}.` }],
      explanation: `The right order is ${line([a, b, c, d])}.`,
      correct: line([a, b, c, d]),
      errors: [wrongs[0]!, ...rng.shuffle(wrongs.slice(1)).slice(0, 2)],
    };
  },
  check: (q: McqQuestion) => line((q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string).sort((x, y) => ORDER.findIndex((o) => o === x) - ORDER.findIndex((o) => o === y))),
});

// ---------------------------------------------------------------- c7

const SIGN: Fact[] = [
  fact('A partner who signs for an audit firm signs in the partner’s own name and in the name of the firm.', 'A partner who signs for an audit firm writes only the name of the firm.', 'Readers can then see which person answers for the audit.'),
  fact('The auditor’s membership number stands below the signature.', 'The auditor’s bank account number stands below the signature.', 'The number lets anyone check that the signer is a member of the Institute.'),
  fact('The report names the place where it is signed, as a rule a city.', 'The report names every place that the audit team has visited.', 'SA 700 asks for a specific location of signing.'),
  fact('The report must not be dated before the auditor has enough evidence for the opinion.', 'The report may be dated before the auditor has finished collecting evidence.', 'The date tells readers up to which day events have been considered.'),
  fact('The report must not be dated before the directors have approved the accounts.', 'The report must be dated before the directors have approved the accounts.', 'Until then, nobody has taken responsibility for the statements that are being audited.'),
  fact('Audit reports signed by chartered accountants carry a unique document identification number (UDIN).', 'Audit reports signed by chartered accountants carry a number issued by the client company.', 'The number is generated on the portal of the Institute, so that forged reports can be found out.'),
  fact('Anyone who receives a report can use its UDIN to check that a real member has signed it.', 'Anyone who receives a report can use its UDIN to read the working papers of the audit.', 'The number proves who issued the document. The papers stay confidential.'),
  fact('The registration number of the audit firm is given in the report, where a firm has been appointed.', 'The registration number of the client company takes the place of the firm’s number.', 'The firm is identified as well as the member who signs.'),
  fact('An article trainee may not sign the audit report on behalf of the firm.', 'An article trainee may sign the audit report if the partner is travelling.', 'Only a partner who is a chartered accountant may sign for the firm.'),
];
const signing = factTemplate({ id: 'U17.true-of-signature-and-date', conceptId: 'c7', difficulty: 'easy', about: 'signing and dating an audit report', facts: SIGN, hints: ['Think of what a reader must be able to check: who signed, where, when.'] });

const SIGNING: Scene[] = [
  scene('The directors of Malati Foods Ltd. will approve the accounts on 20 May 2026. The auditor has finished all other work on 12 May and wants to date the report 12 May. Is this right?', 'No, the report cannot be dated before 20 May', 'Until the directors have approved the accounts and taken responsibility for them, a part of the evidence is missing.', ['Yes, as the date is the day on which the tests ended', 'Forgot the approval of the accounts.', 'The approval is a part of the evidence that the auditor needs.'], ['Yes, as an earlier date shows that the audit was quick', 'Took the date for a mark of speed.', 'The date tells which events have been considered.'], ['No, the report has to be dated 31 March 2026', 'Took the balance sheet date for the date of the report.', 'The audit went on for weeks after that day.']),
  scene('A firm, Rao and Sen, is the auditor of a company. How should the report be signed?', 'By a partner in the partner’s own name, with the name of the firm', 'The person and the firm are both shown, with the membership number and the firm’s registration number.', ['By a stamp of the firm, without the name of any person', 'Left the reader without a person who answers.', 'The Standard asks for the personal name of the partner.'], ['By the most senior trainee, with the name of the firm', 'Let someone sign who may not.', 'Only a partner who is a chartered accountant may sign.'], ['By a partner alone, without a word about the firm', 'Left out the auditor who was appointed.', 'The firm holds the appointment.']),
  scene('An investor holds a paper that looks like an audit report, but doubts that the accountant named in it has signed it. What is the quickest check?', 'Enter its UDIN on the portal of the Institute', 'The portal shows whether a member has registered a document under that number.', ['Ask the company for the working papers of the audit', 'Asked for papers that are confidential.', 'They belong to the auditor and are not shown to investors.'], ['Compare the profit with that of the year before', 'Tested the figures and not the signature.', 'A forged report may carry sensible figures.'], ['Look for an emphasis of matter in the report', 'Took a paragraph for a proof.', 'A forger can write any paragraph.']),
  scene('A report is dated 3 June 2026. On 28 May a fire had destroyed the only factory of the client. What may a reader assume?', 'That the auditor has considered the fire', 'The date tells the reader that events up to that day, of which the auditor became aware, were taken into account.', ['That the fire is outside the audit, as it came after 31 March', 'Ended the audit work at the balance sheet date.', 'Events between that date and the report have to be looked for.'], ['That the auditor will report on the fire next year', 'Moved the event into the next audit.', 'It is too important for the readers of this report to wait.'], ['That the opinion must be a disclaimer because of the fire', 'Drew the opinion from the event alone.', 'If the fire is properly disclosed, the opinion can stay clean.']),
  scene('A trainee has prepared the draft report and asks why the client’s registered office is not given as the place of signature. What is the best answer?', 'The place is where the auditor signs', 'SA 700 asks for a specific location, as a rule the city in which the report is signed.', ['The place is where the largest branch lies', 'Took the size of a branch for the test.', 'Branches have no part in the signing.'], ['The place is needed only for listed companies', 'Limited a rule that holds for all.', 'Every audit report names the place.'], ['The place is always the capital of the state', 'Invented a rule.', 'The auditor may sign in any city.']),
  scene('Why must the partner’s membership number and the UDIN stand on the report?', 'So that readers can check who has issued it', 'Both numbers lead back to a member of the Institute. A forged report can be found out in this way.', ['So that readers can see how large the firm is', 'Read a size into a number.', 'The numbers identify, they do not measure.'], ['So that the client can claim the audit fee as an expense', 'Took it for a matter of tax.', 'The fee is an expense with or without the numbers.'], ['So that the Registrar can choose the next auditor', 'Gave the Registrar a task of the members.', 'The members appoint the auditor.']),
  scene('Two partners of a firm did the audit. One of them has left the firm and joined a bank before the report is ready. Who may sign?', 'The partner who is still in the firm', 'Only a chartered accountant in practice who is a partner may sign for the firm.', ['The partner who has left, as most of the work was done then', 'Looked at the work and not at the position.', 'Someone who is not a partner can no longer bind the firm.'], ['Either of the two, as both know the papers well', 'Took knowledge for authority.', 'The right to sign goes with the partnership.'], ['Neither of the two, so the client signs the report itself', 'Let the client report on its own accounts.', 'The report must come from the independent auditor.']),
  scene('Accounts for the year to 31 March 2026 were approved by the board on 15 June. The last bank confirmation reached the auditor on 22 June and was needed for the opinion. What is the earliest date for the report?', '22 June 2026, when the evidence was complete', 'The report may not be dated before all the evidence for the opinion is there.', ['15 June 2026, when the board approved', 'Stopped at the approval.', 'The confirmation was still missing on that day.'], ['31 March 2026, the date of the balance sheet', 'Took the end of the year for the end of the audit.', 'Neither the approval nor the letter was there.'], ['30 June 2026, the end of the quarter', 'Chose a date with no meaning here.', 'Nothing in the audit ends with the quarter.']),
];
const signed = sceneTemplate({ id: 'U17.sign-place-and-date', conceptId: 'c7', difficulty: 'medium', scenes: SIGNING, hints: ['What must be complete before the auditor may date the report?'] });

export const reportTemplates = asTwoMarks(report, reportTf, which, parts, where, order, signing, signed);
