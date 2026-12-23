/**
 * The banks of short facts behind the case questions of L02 to L07. Each scene is keyed here to the words its answer
 * must hold, written from the Indian Contract Act and apart from the banks; the form of the options is checked too.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { bankFaults, type Scene, type Stmt } from '@/generators/L/L21.kit';
import { L02_SCENES } from '@/generators/L/L02.cases';
import { templates as L02 } from '@/generators/L/L02';
import { L03_SCENES, L03_STATEMENTS } from '@/generators/L/L03.cases';
import { templates as L03 } from '@/generators/L/L03';
import { L04_SCENES, L04_STATEMENTS } from '@/generators/L/L04.cases';
import { templates as L04 } from '@/generators/L/L04';
import { L05_SCENES, L05_STATEMENTS } from '@/generators/L/L05.cases';
import { templates as L05 } from '@/generators/L/L05';
import { L06_SCENES, L06_STATEMENTS } from '@/generators/L/L06.cases';
import { templates as L06 } from '@/generators/L/L06';
import { L07_SCENES, L07_STATEMENTS } from '@/generators/L/L07.cases';
import { templates as L07 } from '@/generators/L/L07';

type Keys = Record<string, Record<string, RegExp>>;

const YES = /^Yes/;
const NO = /^No\b/;

const TOPICS: Record<string, { templates: Template[]; scenes: Record<string, Scene[]>; statements?: Record<string, Stmt[]>; keys: Keys }> = {
  L02: {
    templates: L02,
    scenes: L02_SCENES,
    keys: {
      FORM_SCENES: { cat: /^Uni/, ticket: /^Uni/, cycle: /^Bi/, paint: /^Bi/, jetty: /^Multi/, road: /^Multi/, judgment: /^Formal/, seal: /^Formal/ },
      TERM_SCENES: { face: YES, hidden: NO, after: NO, told: YES, tick: YES, room: NO, stamp: NO, signed: YES, board: YES },
      OFFER_SCENES: { enquiry: /^Contract: the question/, figure: /^Contract at \{q\}/, cross: /^Contract: one of/, standing: /first three .* not the fourth/, first: /^Only \{p\}/, third: NO, bid: NO, open: NO },
      ACCEPT_SCENES: { used: YES, member: NO, refused: NO, manner: YES, late: NO, extra: YES, subject: NO, death: YES, part: NO },
    },
  },
  L03: {
    templates: L03,
    scenes: L03_SCENES,
    statements: L03_STATEMENTS,
    keys: {
      PROMISE_SCENES: { boat: YES, fire: YES, plot: YES, wall: NO, half: YES, car: NO, vague: NO, lessons: YES, surety: YES },
      SUE_SCENES: { cake: NO, friday: YES, singer: NO, debt: YES, agent: YES, present: NO, family: YES, marriage: YES, shares: YES },
    },
  },
  L04: {
    templates: L04,
    scenes: L04_SCENES,
    statements: L04_STATEMENTS,
    keys: {
      MINOR_SCENES: { agent: YES, camera: YES, watch: NO, joint: YES, insolvent: NO, parent: YES, plot: NO, firm: NO, nothing: NO },
      CONSENT_SCENES: { suit: NO, tight: NO, ward: YES, expert: NO, horse: YES, affirm: NO, books: YES, clear: NO, lease: YES, resold: NO },
      VOID_SCENES: { lottery: NO, bet: NO, loan: YES, retire: YES, wide: NO, 'while-partner': YES, exclusive: YES, afterwards: NO, stifle: NO, settle: YES },
    },
  },
  L05: {
    templates: L05,
    scenes: L05_SCENES,
    statements: L05_STATEMENTS,
    keys: {
      IMPOSSIBLE_SCENES: { cost: NO, strike: NO, ship: YES, parade: YES, supplier: NO, singer: YES, licence: NO, knew: NO, stock: NO },
      STILL_SCENES: { assent: YES, all: NO, friend: NO, bond: NO, spelling: YES, barred: NO, picture: NO, death: YES, release: YES },
    },
  },
  L06: {
    templates: L06,
    scenes: L06_SCENES,
    statements: L06_STATEMENTS,
    keys: {
      CLAIM_SCENES: { rise: YES, secret: NO, told: YES, waited: NO, remote: NO, fell: NO, hire: YES, punish: NO, cheque: YES },
      REMEDY_SCENES: { land: YES, paint: NO, rival: YES, both: YES, stopped: YES, walked: NO, clause: NO, bond: YES, early: YES, mortgage: NO },
    },
  },
  L07: {
    templates: L07,
    scenes: L07_SCENES,
    statements: L07_STATEMENTS,
    keys: {
      EVENT_SCENES: { posted: YES, reserved: NO, sunk: YES, closed: NO, late: NO, early: YES, marries: NO, dead: NO, burnt: NO },
      QUASI_SCENES: { minor: YES, luxury: NO, rent: YES, stranger: NO, boxes: YES, child: YES, joint: YES, regret: NO, held: YES },
    },
  },
};

describe.each(Object.entries(TOPICS))('%s case banks', (topic, { templates, scenes, statements, keys }) => {
  it('are sound: enough scenes, one mark for each answer, three wrong options with a slip and a reason', () => {
    expect(bankFaults(statements ?? {}, scenes)).toEqual([]);
    for (const s of Object.values(scenes).flat()) {
      expect(s.wrong.length, s.id).toBeGreaterThanOrEqual(3);
      for (const [value, mistake, why] of s.wrong) {
        expect(value, s.id).not.toBe(s.answer);
        expect(value.endsWith('.') || s.answer.endsWith('.'), `${s.id}: an option ends in a full stop`).toBe(false);
        expect([mistake, why].every((x) => x.endsWith('.')), `${s.id}: ${mistake} ${why}`).toBe(true);
      }
    }
  });

  it('give the answer the law gives', () => {
    expect(Object.keys(scenes)).toEqual(Object.keys(keys));
    for (const [name, bank] of Object.entries(scenes)) {
      expect(bank.map((s) => s.id).sort(), name).toEqual(Object.keys(keys[name] ?? {}).sort());
      for (const s of bank) expect(s.answer, `${name}.${s.id}`).toMatch(keys[name]?.[s.id] ?? /^$/);
    }
  });

  it('meets the exam mix: five or more multiple-choice templates at each difficulty, and 70% of all', () => {
    const mcq = templates.filter((t) => t.kind === 'mcq');
    for (const d of ['easy', 'medium', 'complex']) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    expect(templates.filter((t) => ['long', 'set', 'numeric'].includes(t.kind))).toEqual([]);
  });

  it('never lets the longest option give the answer away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      let longest = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        const right = q.options.find((o) => o.id === q.answer)?.text.length ?? 0;
        if (q.options.every((o) => o.id === q.answer || o.text.length < right)) longest++;
      }
      expect(longest / 200, t.id).toBeLessThanOrEqual(0.6);
    }
  });

  it('prints no unfilled token and no doubled full stop', () => {
    for (const t of templates) {
      expect(t.id.startsWith(`${topic}.`)).toBe(true);
      for (let seed = 1; seed <= 40; seed++) for (const s of visibleStrings(buildQuestion(t, seed).question)) expect(s, t.id).not.toMatch(/\{\w+\}|\.\.(?!\.)/);
    }
  });
});
