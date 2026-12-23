/**
 * Examiner probe for L14. Every answer is reworked from the printed question alone for seeds 1000 to
 * 1400 of every template. Figures are read from the prompt and recomputed here; a law question is
 * classified by its printed facts through a table written here from the Act (no L14 key table is
 * imported), the shown answer is checked against that table, and the branches reached are counted so
 * that a scenario, variant or true/false statement the template can take cannot go unprobed.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/L/L14';

const SEEDS = Array.from({ length: 401 }, (_, i) => 1000 + i);

function build<Q extends Question>(id: string, seed: number): Q {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const ansText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
/** [branch, a phrase only those facts print, what the shown answer must say]. */
type Row = [string, RegExp, RegExp];

function sweepMcq(id: string, rows: Row[]) {
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    const hits = rows.filter((r) => r[1].test(q.prompt.text));
    expect(hits.map((h) => h[0]), q.prompt.text).toHaveLength(1);
    const [branch, , want] = hits[0] as Row;
    seen.add(branch);
    expect(ansText(q), `${id} ${branch} seed ${seed}`).toMatch(want);
    expect(q.options, q.prompt.text).toHaveLength(4);
    expect(q.errors.filter((e) => e.key === true), q.prompt.text).toHaveLength(1);
    expect(q.errors.map((e) => e.value), q.prompt.text).not.toContain(q.answer);
  }
  expect([...seen].sort(), id).toEqual(rows.map((r) => r[0]).sort());
}

/** [branch, a phrase of the statement, the verdict under the Act]. */
function sweepTf(id: string, rows: [string, RegExp, boolean][]) {
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    const q = build<TfQuestion>(id, seed);
    const statement = q.prompt.text.split('\n\n')[1] ?? '';
    const hits = rows.filter((r) => r[1].test(statement));
    expect(hits.map((h) => h[0]), statement).toHaveLength(1);
    const [branch, , verdict] = hits[0] as [string, RegExp, boolean];
    seen.add(branch);
    expect(q.answer, statement).toBe(verdict);
    expect(q.reason, statement).toMatch(/Section/);
  }
  expect([...seen].sort(), id).toEqual(rows.map((r) => r[0]).sort());
}

describe('L14 examiner probe: multiple choice by the printed facts', () => {
  it('mcq-unpaid-seller', () => {
    sweepMcq('L14.mcq-unpaid-seller', [
      ['part', /has paid all of it except/, /whole price has not been paid/],
      ['cheque', /took a cheque/, /conditional payment has been dishonoured/],
      ['tender', /refused to take it/, /^No one, because .+ has tendered/],
      ['agent', /bill of lading/, /position of a seller/],
      ['absolute', /promissory note/, /^No one, because the promissory note was taken as absolute/],
    ]);
  });
});

describe('L14 examiner probe: true or false by the Act', () => {
  it('tf-unpaid-seller', () => {
    sweepTf('L14.tf-unpaid-seller', [
      ['part-t', /has received part of the price/, true],
      ['part-f', /has received most of the price/, false],
      ['cheque-t', /is an unpaid seller once that cheque/, true],
      ['cheque-f', /stops being an unpaid seller/, false],
      ['property-t', /can have the rights of an unpaid seller/, true],
      ['property-f', /has no rights against the goods/, false],
      ['withhold-t', /right of withholding delivery/, true],
      ['tender-f', /remains an unpaid seller/, false],
    ]);
  });

  it('tf-lien', () => {
    sweepTf('L14.tf-lien', [
      ['possession-t', /depends on .+ being in possession/, true],
      ['price-f', /charges of .+ for storing/, false],
      ['bailee-t', /holding as bailee/, true],
      ['credit-f', /can never have a lien/, false],
      ['decree-f', /obtains a decree/, false],
      ['part-t', /delivered a part of the goods/, true],
      ['carrier-f', /keeps the lien after handing/, false],
      ['subsale-t', /A resale of the goods by/, true],
    ]);
  });

  it('tf-stoppage', () => {
    sweepTf('L14.tf-stoppage', [
      ['insolvent-t', /only if .+ has become insolvent/, true],
      ['unpaid-f', /even though .+ is solvent/, false],
      ['notice-t', /taking actual possession/, true],
      ['cost-f', /at the expense of/, false],
      ['acquired-f', /always defeats/, false],
      ['rejected-t', /rejects the goods/, true],
      ['arrival-f', /always ends the moment/, false],
      ['early-t', /before the goods reach/, true],
    ]);
  });

  it('tf-lien-stoppage', () => {
    sweepTf('L14.tf-lien-stoppage', [
      ['essence-t', /essence of the lien/, true],
      ['solvent-t', /though .+ is solvent/, true],
      ['begins-t', /can begin only when/, true],
      ['possession-f', /Both the lien/, false],
      ['insolvent-f', /without credit only if/, false],
      ['ends-f', /ends as soon as/, false],
    ]);
  });

  it('tf-auction', () => {
    sweepTf('L14.tf-auction', [
      ['retract-t', /may withdraw a bid/, true],
      ['pay-f', /complete only when the buyer has paid/, false],
      ['lots-t', /in lots/, true],
      ['two-f', /as many persons/, false],
      ['silent-f', /bids only once/, false],
      ['pretended-t', /uses pretended bidding/, true],
      ['reserve-t', /reserved or upset price/, true],
      ['void-f', /is void, whatever/, false],
    ]);
  });
});
