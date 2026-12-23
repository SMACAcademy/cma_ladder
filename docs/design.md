# CMA Ladder: design

## Purpose

A free site that takes a person from "what is CMA?" to the finished qualification under the Institute of Cost Accountants
of India (ICMAI): what to do next, how to learn it, how to practise it the way it is examined, and which date must not be
missed. It works offline on a cheap phone, needs no sign-in and costs nothing to run.

**Not goals:** replacing compulsory coaching or training, predicting a pass, certificates, live classes, a private forum.

## How a student moves through it

1. **Welcome.** What the Indian CMA is, that this is not the US CMA and that the site is independent. One button: Start.
2. **Start.** Three questions: your level, your group or groups (and elective), your term. "Just let me look" skips them.
3. **Home.** The countdown, the next deadline, one Continue button, and only the papers you chose.
4. **Paper, module, topic.** Each paper shows its weights and how much is ready. Each topic is a ladder: learn the idea,
   recall it with cards, practise with fresh numbers, then face exam-style questions.
5. **Practise, Mock, Revise.** Mistakes come back until fixed. Mocks follow the level's real pattern.
6. **Answer Desk** (Intermediate and Final). A timed written question on paper, checkpoint figures from the working
   notes, then self-marking against a guide of half and one-mark steps.
7. **Journey.** Every gate from registration to membership, with its deadline and the official link, and a calculator for
   pass, exemption and carry-forward. Passing a level leads straight to the next one.

## Exam patterns the site follows

| | Foundation | Intermediate and Final |
|---|---|---|
| Paper | 50 MCQs of 2 marks, two papers in a 2-hour session | 3 hours: 15 MCQs of 2 marks, then 5 of 7 questions of 14 marks |
| Wrong answers | No negative marking | No negative marking stated in the model papers |
| Pass | 40% each paper and 50% overall | 40% each paper and 50% of the group |

## Structure of the content

- **`src/content/courseMap.ts`** holds the official structure: levels, groups, papers, sections, modules and weights.
  Weights shared by several modules stay shared.
- **A topic belongs to a subject and has a permanent id** (`A01` accounting, `C01` costing, `L02` law). A paper maps its
  modules to topics. If the syllabus changes, the map changes and the topics and learners' progress stay.
- **Status is worked out, not typed:** a module is Ready when all its planned topics are published, Partly ready when some
  are, and otherwise Not written yet.
- **Rule-dependent facts** (rates, limits, dates) carry their value, source, effective date, date checked and the terms
  they cover.

### A module is ready when it has

- every syllabus sub-topic taught, with its weight;
- two worked examples, one of them correcting a common mistake;
- 25 or more MCQs (40 at Foundation) with a reason for each wrong option;
- for Intermediate and Final, four 7-mark questions with marking guides, two sample answers to mark, and one 14-mark question;
- a one-page revision sheet;
- numbers recomputed by code, and law checked against the source by a second pass.

We do not publish "expected questions", copied or lightly changed book examples, past papers, or law without its date.

## Technical decisions

- **A one-time fork of CA Ladder** (our own MIT code), chosen over a shared package (risk to CA learners) and a new build
  (the engine is already tested).
- **Isolation.** CA Ladder and CMA Ladder share one browser origin. The database, caches, stored keys and backup format
  have their own names here, and a test guards that.
- **Offline.** The shell stays under 3,000,000 bytes. Topics download by paper.
- **Lessons are in the page's HTML**, so search engines and link previews can read them.
- **No analytics, embedded comments, embedded video or web fonts from other sites.**
- **Deploys** run by hand after all tests pass on the same commit.

## Trust

- Pages say "Prepared with AI help and checked against the source" until a named, qualified person has reviewed them.
- Every answer has "Report a mistake". A suspected wrong answer is withdrawn first and investigated second.
- `CORRECTIONS.md` lists every correction.
- The footer says the site is independent and is for the Indian CMA, not the US one.
