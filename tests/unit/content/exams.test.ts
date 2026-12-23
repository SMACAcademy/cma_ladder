import { describe, expect, it } from 'vitest';
import {
  choiceTitle, EXAM_TERMS, isExamSitting, LEVELS, levelOf, levelOfPaper, paperNumber, papersOf, sittingCountdown, sittingDeadlines, sittingLabel,
} from '@/content/exams';

describe('levels and groups', () => {
  it('lists the three levels with their groups and papers', () => {
    expect(LEVELS.map((l) => [l.id, l.groups.map((g) => [g.id, g.papers])])).toEqual([
      ['foundation', [['F', ['P01', 'P02', 'P03', 'P04']]]],
      ['intermediate', [['I', ['P05', 'P06', 'P07', 'P08']], ['II', ['P09', 'P10', 'P11', 'P12']]]],
      ['final', [['III', ['P13', 'P14', 'P15', 'P16']], ['IV', ['P17', 'P18', 'P19']]]],
    ]);
  });

  it('gives a choice its papers in paper order, whatever order the groups were picked in', () => {
    expect(papersOf({ groups: ['F'] })).toEqual(['P01', 'P02', 'P03', 'P04']);
    expect(papersOf({ groups: ['II', 'I'] })).toEqual(['P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12']);
  });

  it('adds the elective only for Group IV', () => {
    expect(papersOf({ groups: ['IV'] })).toEqual(['P17', 'P18', 'P19']);
    expect(papersOf({ groups: ['IV'], elective: 'P20B' })).toEqual(['P17', 'P18', 'P19', 'P20B']);
    expect(papersOf({ groups: ['III'], elective: 'P20B' })).toEqual(['P13', 'P14', 'P15', 'P16']);
  });

  it('names what is studied', () => {
    expect(choiceTitle({ groups: ['F'] })).toBe('CMA Foundation');
    expect(choiceTitle({ groups: ['II'] })).toBe('CMA Intermediate · Group II');
    expect(choiceTitle({ groups: ['IV', 'III'] })).toBe('CMA Final · Groups III and IV');
    expect(levelOf({ groups: ['II'] }).id).toBe('intermediate');
    expect(levelOfPaper('P20A').id).toBe('final');
    expect(paperNumber('P02')).toBe('2');
    expect(paperNumber('P20A')).toBe('20A');
  });
});

describe('exam terms', () => {
  it('offers June and December terms and knows one when it sees it', () => {
    for (const t of EXAM_TERMS) expect(isExamSitting(t), t).toBe(true);
    for (const t of ['jan-2027', '2027-05', '2027-6', '']) expect(isExamSitting(t), t).toBe(false);
    expect(sittingLabel('2027-06')).toBe('June 2027');
    expect(sittingLabel('2027-12')).toBe('December 2027');
  });

  it('gives the last days to register and to apply', () => {
    expect(sittingDeadlines('2027-06')).toEqual({ register: '2027-01-31', apply: '2027-04-10' });
    expect(sittingDeadlines('2027-12')).toEqual({ register: '2027-07-31', apply: '2027-10-10' });
  });

  const dates = { firstPaper: '2027-06-11', lastPaper: '2027-06-18' };
  it('counts the days to the first paper, then is under way, then over', () => {
    expect(sittingCountdown('2027-06', '2027-06-01', dates)).toEqual({ kind: 'days', days: 10 });
    expect(sittingCountdown('2027-06', '2027-06-11', dates)).toEqual({ kind: 'now' });
    expect(sittingCountdown('2027-06', '2027-06-18', dates)).toEqual({ kind: 'now' });
    expect(sittingCountdown('2027-06', '2027-06-19', dates)).toEqual({ kind: 'over' });
  });

  it('is to be announced while the term has no dates, and over once its month has passed', () => {
    expect(sittingCountdown('2027-06', '2026-12-23')).toEqual({ kind: 'tba' });
    expect(sittingCountdown('2027-06', '2027-06-30')).toEqual({ kind: 'tba' });
    expect(sittingCountdown('2027-06', '2027-07-01')).toEqual({ kind: 'over' });
    expect(sittingCountdown('2027-06', 'not a date')).toEqual({ kind: 'tba' });
  });
});
