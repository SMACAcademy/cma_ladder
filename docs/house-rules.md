# House rules for CMA content

Every lesson, card and question obeys these. The official syllabus of 2022 decides what is in; the map of it is
[courseMap.ts](../src/content/courseMap.ts) and the topics planned for each module are in
[placement.ts](../src/content/placement.ts).

## All papers

1. **Our own words and numbers.** Write from the learning point. Never copy or closely follow the wording, examples,
   figures or question order of any book, study note, past paper or website. No book, author or publisher names, no page
   or chapter references, no "the study material says".
2. **Only what the syllabus asks at this level.** Foundation is an entry level. A point outside the module is left out,
   even if it is true and interesting.
3. **One defensible answer.** State every convention the answer depends on in the question (method, rate, basis,
   rounding, compounding, day count). If two standard sources differ, state the one used or do not ask it.
4. **Wrong options are the exact result of a named mistake**, with a plain reason. The most common mistake is always
   shown (`key: true`). Never offer as wrong something that is right under a convention the question left open.
5. Currency is `₹` with Indian grouping (`₹ 1,20,000`), whole rupees unless paise matter. The year ends on 31 March.
   Dates read `1 April 2026`. Ratios are typed `3:2`.
6. Indian names of people, firms, clubs and companies, all invented. No gendered pronouns: use the name or the role.
7. Believable numbers. Nothing from a later topic is needed.
8. A figure or rule that the law or a regulator can change comes only from `fact()` in
   [facts.ts](../src/content/facts.ts), with the date it took effect. Teach the mechanism, not today's rate.
9. Plain English: short sentences, common words, one idea at a time. Explain a term the first time it is used.

## Foundation (Papers 1 to 4)

The exam is 50 multiple-choice questions of 2 marks a paper, two papers in one 2-hour session, with **no negative
marking**. So:

- **At least 70% of a topic's templates are `mcq`**, spread over easy, medium and complex. A calculation is asked as an
  MCQ whose wrong options are the exact results of named slips.
- Questions must be answerable in about 72 seconds. A complex question has two or three steps, not ten.
- Do not tell learners to skip a question or mention marks lost for a wrong answer.

### Paper 1: law and communication

- Quote a section as the Act numbers it. Use the statute's own wording only where the exact words are the point, and
  keep it to the few words needed.
- Case questions give the facts and ask for the outcome or the rule. Sections must be in force; when a law was
  changed or replaced, teach the present position.
- Communication questions turn on a definite point (a barrier, a channel, the part of a letter), never on taste.

### Paper 2: accounting and costing

- Accounting follows the standards for entities other than companies, as taught at Foundation. Depreciation is by the
  straight-line or the diminishing (written-down value) method only. State part-year treatment every time.
- Bills after date or after sight carry three days of grace.
- Say whether errors are found before or after the final accounts, and whether a Suspense Account exists.
- Final accounts of a sole proprietor use the horizontal form.
- Cost sheets use this order: direct material + direct labour + direct expenses = prime cost; + factory overheads and
  adjustment for work in progress = works cost; + administration overheads related to production = cost of production;
  adjust finished goods = cost of goods sold; + selling and distribution overheads = cost of sales; + profit = sales.
  State what stocks are valued at. Financial items (interest, income tax, dividends, losses on sale of assets) are
  not costs.

### Paper 3: mathematics and statistics

- Logarithms are to base 10 unless written `ln`; in calculus plain `log` is to base e and the question says so.
- Interest is simple unless "compounded" is written, and the frequency is stated. Annuities are paid at the end of
  each period unless "due" is written.
- Standard deviation divides by n unless "sample" is written. State the coefficient or index method by name.
- Use `src/engine/stats` for grouped data; state the rounding.

### Paper 4: economics and management

- Price elasticity is given as a positive number; say point or arc method. Describe a curve in words or in a table.
- Policy rates are taught as mechanisms.
- Management questions name the idea and test it in a small workplace scene. A thinker's name is used only where the
  idea is known by it.

## Intermediate and Final

- MCQs are 2 marks. Written questions are units of 7 marks (a 14-mark question is two of them), or of 14 where the work
  fills a whole question (`wholeQuestion` in `src/desk/desk.ts`), with a marking guide that adds up to the total, checkpoint figures from the working notes, and a full format answer.
- A law answer runs provision, facts, application, conclusion. A theory answer gets its marks from distinct points.
- Guides are ours: always labelled as our guide, never as the institute's scheme.
- Tax and company law content names the exam terms it is right for.
