# Contributing

Thank you for helping make CMA Ladder accurate. The most valuable help is reporting and fixing mistakes in the
content, with evidence. You do not need to be a programmer, and you do not need to be a CMA.

| You have | You can |
|---|---|
| 2 minutes | Report a mistake (below), or answer a doubt in [Discussions](https://github.com/SMACAcademy/cma_ladder/discussions) |
| 20 minutes | Test one topic as a student and tell us where you got stuck |
| An evening | Fix a mistake with a pull request |
| A qualification | Review a topic: look for the label `needs-review` |

## Report a mistake (no coding needed)

Open an issue with the **Report a mistake** form:
<https://github.com/SMACAcademy/cma_ladder/issues/new?template=content-error.yml>.
In the app, the "Report a mistake" link under an answered question opens this form with the question's id filled in.

Please give:

- **where:** the paper and topic, and the question id (it looks like `gen:A09.slm-annual:1:42`) or the lesson or card;
- **what is wrong:** quote the text or figure that is wrong;
- **what it should be:** the corrected answer or wording;
- **evidence:** the source that supports it, precisely: the Act and section, the rule or notification and its date, or
  the official study material with chapter, unit and page. "I think" is a start, a citation is what gets it merged.

## Fix it yourself (pull request)

1. Fork the repository and create a branch, for example `fix/A09-slm-rounding`.
2. Install and run the checks:

   ```bash
   npm ci
   npm run check:core
   ```

3. Make the change. Content lives in `src/content/<subject letter>/<topic>.pack.ts` (lessons, cards, hand-written questions) and
   `src/generators/<subject letter>/` (generated questions). Read the
   [house rules](docs/house-rules.md) and the [authoring guide](docs/authoring-questions.md).
   - Changing a released question template: raise its `version`, then run `npm run content:hash`.
   - Every wrong option must be a real, named mistake with its exact value; a question must have one defensible answer.
   - Write in your own words: never copy text, examples or figures from any book or study material.
4. Run `npm run check:core` again, and `npm run test:e2e:static` if you changed a screen.
5. Open a pull request. The template asks for the evidence; fill it in. CI runs every test on your pull request.

A maintainer reviews the evidence and the change. When both hold up, it is merged and released in the next deploy.

## Your own work, and AI tools

- Everything you send must be **your own work**. Do not paste or closely rewrite study material, books, coaching notes,
  past papers or another website. We cannot accept it, even with a credit.
- You may use an AI tool to help. Say so in the pull request, and check every fact, figure and section number yourself
  before you send it.
- Do not add the logo of any institute, or anything that suggests the site is official.

## Be kind

Many readers are studying alone, after work, in a second language. Answer the question that was asked, never mock a
doubt, and never share exam papers, paid notes or personal details.

## Licences

By contributing you confirm that you have the right to give your work, and you agree that your code is released under the
MIT licence ([LICENSE](LICENSE)) and your content under CC BY-NC-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)). Read
the [disclaimer](DISCLAIMER.md) too.
