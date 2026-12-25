# CMA Ladder

**Free, offline practice for the Indian CMA course (ICMAI): Foundation, Intermediate and Final.**
Original lessons and questions, no sign-in, no advertisements.

### [▶ Start learning](https://smacacademy.github.io/cma_ladder/) · [New to CMA? See the whole journey](https://smacacademy.github.io/cma_ladder/journey/) · [Ask a doubt](https://github.com/SMACAcademy/cma_ladder/discussions) · [Report a mistake](https://github.com/SMACAcademy/cma_ladder/issues/new?template=content-error.yml)

Code: [MIT](LICENSE) · Content: [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) (free to share and adapt with credit, not to sell) ·
Not affiliated with or endorsed by ICMAI. Not for the US CMA. [Disclaimer](DISCLAIMER.md) · [Privacy](PRIVACY.md)

![CMA Ladder: free practice for the Indian CMA exams](public/share/cma-ladder.png)

## How it works

1. **Start.** Say which level and papers you are preparing and when you will sit. Nothing leaves your device.
2. **Learn.** Each topic is a short ladder: a lesson, revision cards, then questions that get harder.
3. **Practise.** Questions are generated with new figures every time, so you cannot learn the answers by heart. A wrong
   answer tells you which mistake leads to it, and comes back for review.
4. **Mock.** Foundation papers in the real pattern: 50 questions, 2 marks each, one hour a paper, no negative marking. Intermediate and Final papers that are ready: 15 multiple-choice questions, then five of seven written questions, in three hours; you mark your written answers with a step guide.
5. **Revise.** Cards return when you are about to forget them. Every topic has a one-page sheet to print.

It works on a phone, and offline once a paper is downloaded.

## What is ready

We say what is not written yet, so you can plan around it. For those papers, use the institute's own material.

<!-- status:start -->
| Level | Paper | Title | Lessons and practice | Question patterns |
|---|---|---|---|---|
| Foundation | 1 | Fundamentals of Business Laws and Business Communication | **Complete**: 25 topics | 552 |
| Foundation | 2 | Fundamentals of Financial and Cost Accounting | **Complete**: 20 topics | 634 |
| Foundation | 3 | Fundamentals of Business Mathematics and Statistics | **Complete**: 20 topics | 591 |
| Foundation | 4 | Fundamentals of Business Economics and Management | **Complete**: 24 topics | 553 |
| Intermediate | 5 | Business Laws and Ethics | Not written yet |  |
| Intermediate | 6 | Financial Accounting | **Complete**: 36 topics | 841 |
| Intermediate | 7 | Direct and Indirect Taxation | Not written yet |  |
| Intermediate | 8 | Cost Accounting | **Complete**: 23 topics | 667 |
| Intermediate | 9 | Operations Management and Strategic Management | **Complete**: 47 topics | 1049 |
| Intermediate | 10 | Corporate Accounting and Auditing | **Complete**: 46 topics | 1013 |
| Intermediate | 11 | Financial Management and Business Data Analytics | **Complete**: 40 topics | 903 |
| Intermediate | 12 | Management Accounting | **Complete**: 24 topics | 547 |
| Final | 13 | Corporate and Economic Laws | Not written yet |  |
| Final | 14 | Strategic Financial Management | **Complete**: 59 topics | 1470 |
| Final | 15 | Direct Tax Laws and International Taxation | Not written yet |  |
| Final | 16 | Strategic Cost Management | **Complete**: 51 topics | 1161 |
| Final | 17 | Cost and Management Audit | Not written yet |  |
| Final | 18 | Corporate Financial Reporting | Not written yet |  |
| Final | 19 | Indirect Tax Laws and Practice | Not written yet |  |
| Final | 20A | Strategic Performance Management and Business Valuation | Not written yet |  |
| Final | 20B | Risk Management in Banking and Insurance | Not written yet |  |
| Final | 20C | Entrepreneurship and Start Up | Not written yet |  |
<!-- status:end -->

The order of work is in the [roadmap](docs/roadmap.md). What each paper covers follows the institute's Syllabus 2022.
Questions here are never "expected questions", and we give no certificate and no promise of a result.

## Help

- **Student?** Tell us where you got stuck, or answer someone in [Discussions](https://github.com/SMACAcademy/cma_ladder/discussions).
- **CMA or teacher?** Pick a topic and check it. Being corrected is the most useful thing that can happen to this project.
- **Developer?** Read [CONTRIBUTING.md](CONTRIBUTING.md).
- If it helped you, a star helps the next student find it.

Fixed mistakes are listed in [CORRECTIONS.md](CORRECTIONS.md).

## Run it yourself

```bash
npm ci
npm run dev            # http://localhost:3000
npm run check:core     # lint, types and unit tests
npm run build          # the static site, in out/
```

It is a static [Next.js](https://nextjs.org) site with no server, database or account. Progress is kept in the browser.
Software and fonts by others are listed in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).

Made by SMAC Academy and contributors, © 2026.
