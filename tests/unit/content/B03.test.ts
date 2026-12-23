import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/B/B03.pack';
import { templates } from '@/generators/B/B03';
import { LAYOUT_SCENES, PAPER_SCENES, REPORT_SCENES } from '@/generators/B/B03.bank';
import { answerOf, build, find, templateChecks } from './B01.kit';

templateChecks('B03', templates, pack);

/** The sequences written out again, apart from the bank. */
const LETTER = ['Letterhead', 'Inside address', 'Salutation', 'Body', 'Complimentary close', 'Signature', 'Enclosure note'];
const REPORT = ['Cover page', 'Executive summary', 'Main sections', 'Conclusions and recommendations', 'Appendix'];
const WRITING = [/^Decide/, /^Write/, /^Revise/, /^Proofread/, /^Send/];

const sorted = (q: McqQuestion, place: (s: string) => number) =>
  [...(q.prompt.tables?.[0]?.rows ?? [])].sort((a, b) => place(a[1] ?? '') - place(b[1] ?? '')).map((r) => r[0]).join(', ');

describe('B03 answers worked again from the printed question', () => {
  it('order questions follow the sequences', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const letter = build(find(templates, 'B03.letter-order'), seed);
      expect(answerOf(letter), `letter ${seed}`).toBe(sorted(letter, (s) => LETTER.indexOf(s)));
      const report = build(find(templates, 'B03.report-order'), seed);
      expect(answerOf(report), `report ${seed}`).toBe(sorted(report, (s) => REPORT.indexOf(s)));
      const writing = build(find(templates, 'B03.writing-order'), seed);
      expect(answerOf(writing), `writing ${seed}`).toBe(sorted(writing, (s) => WRITING.findIndex((r) => r.test(s))));
    }
  });

  it('letter-next names the neighbour asked for', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B03.letter-next'), seed);
      const m = /immediately (after|before) “(.+)”/.exec(q.prompt.text);
      expect(answerOf(q), `seed ${seed}`).toBe(LETTER[LETTER.indexOf(m?.[2] ?? '') + (m?.[1] === 'after' ? 1 : -1)]);
    }
  });

  it('letter-match: each line shows who writes and what for', () => {
    const kind: Record<string, RegExp> = {
      'Enquiry letter': /let us know your price|at what rate/,
      'Quotation letter': /Our price is|our rates below/,
      'Order letter': /^\d\. “(Please supply|Kindly send us)/,
      'Complaint letter': /broken legs|red tape and not white/,
      'Recovery letter': /due since|unpaid/,
    };
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B03.letter-match'), seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const code = rows.map((r) => `${r[0]?.charAt(0)}-${rows.findIndex((x) => kind[r[0]?.slice(3) ?? '']?.test(x[1] ?? '')) + 1}`);
      expect(answerOf(q), `seed ${seed}`).toBe(code.join(', '));
    }
  });

  it('scenes carry the word that decides them', () => {
    for (const [text, is] of LAYOUT_SCENES) {
      const noGreeting = /neither “Dear Sir”|replaces the greeting/.test(text);
      const indented = /set in by|indents every/.test(text);
      const moved = /right/.test(text);
      expect(is, text).toBe(noGreeting ? 'simple' : indented ? 'semi' : moved ? 'mod' : 'full');
    }
    for (const [text, is] of REPORT_SCENES) {
      expect(is === 'stat', text).toBe(/law|Act/.test(text));
      expect(is === 'routine', text).toBe(/Every Monday|each month/.test(text));
      expect(is === 'special', text).toBe(/one-time|one-off/.test(text));
    }
    expect(new Set(PAPER_SCENES.map((s) => s[1])).size).toBe(6);
  });
});
