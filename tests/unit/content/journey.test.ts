import { describe, expect, it } from 'vitest';
import { JOURNEY, calendarFile, deadlinesFor } from '@/content/journey';
import { bothGroupsResult, groupResult, type PaperMark } from '@/content/passRules';

const sat = (...marks: number[]): PaperMark[] => marks.map((m) => ({ kind: 'sat', marks: m }));

describe('pass rules', () => {
  it('needs 40 in each paper and half the total', () => {
    expect(groupResult(sat(40, 60, 50, 50))).toMatchObject({ passed: true, total: 200, needed: 200, below: [] });
    expect(groupResult(sat(40, 60, 50, 49))).toMatchObject({ passed: false, below: [] });
    expect(groupResult(sat(39, 90, 90, 90))).toMatchObject({ passed: false, below: [0] });
  });

  it('carries actual marks forward only when every other paper reached 40', () => {
    expect(groupResult(sat(62, 45, 44, 41)).papers).toEqual(['carry-forward', 'sit-again', 'sit-again', 'sit-again']);
    expect(groupResult(sat(62, 45, 44, 39)).papers).toEqual(['exempted', 'sit-again', 'sit-again', 'sit-again']);
    expect(groupResult(sat(59, 45, 44, 41)).papers).toEqual(['sit-again', 'sit-again', 'sit-again', 'sit-again']);
  });

  it('counts an exempted paper as 50 and a carried one at its marks', () => {
    expect(groupResult([{ kind: 'exempt' }, ...sat(50, 50, 50)])).toMatchObject({ passed: true, total: 200 });
    expect(groupResult([{ kind: 'carried', marks: 72 }, ...sat(40, 44, 44)])).toMatchObject({ passed: true, total: 200 });
    expect(groupResult([{ kind: 'exempt' }, ...sat(40, 44, 44)])).toMatchObject({ passed: false, total: 178 });
  });

  it('has no exemption at Foundation', () => {
    expect(groupResult(sat(80, 30, 60, 50), false).papers).toEqual(['sit-again', 'sit-again', 'sit-again', 'sit-again']);
  });

  it('passes both groups on the joint total', () => {
    const joint = bothGroupsResult(sat(45, 45, 45, 45), sat(60, 55, 55, 50));
    expect(joint).toMatchObject({ passed: true, onJointTotal: true, total: 400, needed: 800 / 2 });
    expect(joint.groups.map((g) => g.passed)).toEqual([false, true]);
    expect(bothGroupsResult(sat(39, 90, 90, 90), sat(90, 90, 90, 90))).toMatchObject({ passed: false, onJointTotal: false });
    expect(bothGroupsResult(sat(50, 50, 50, 50), sat(50, 50, 50, 50))).toMatchObject({ passed: true, onJointTotal: false });
  });
});

describe('journey', () => {
  it('has steps with unique ids in every stage', () => {
    const ids = JOURNEY.flatMap((s) => s.steps.map((x) => x.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const stage of JOURNEY) expect(stage.steps.length).toBeGreaterThan(0);
  });

  it('lists only the dates still to come', () => {
    expect(deadlinesFor('2027-06', '2026-12-23').map((d) => d.date)).toEqual(['2027-01-31', '2027-04-10']);
    expect(deadlinesFor('2027-06', '2027-02-01').map((d) => d.date)).toEqual(['2027-04-10']);
    expect(deadlinesFor('2027-12', '2027-10-11')).toEqual([]);
  });

  it('writes a calendar file with all-day events that end the next day', () => {
    const text = calendarFile(deadlinesFor('2027-06', '2026-12-23'), '20261223T000000Z');
    expect(text).toContain('DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201');
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(text.match(/BEGIN:VALARM/g)).toHaveLength(4);
    expect(text.split('\r\n').every((l) => l.length <= 75)).toBe(true);
    const uids = [...text.matchAll(/^UID:(.*)$/gm)].map((m) => m[1]);
    expect(new Set(uids).size).toBe(2);
  });
});
