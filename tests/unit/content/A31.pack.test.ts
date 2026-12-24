import { describe, expect, it } from 'vitest';
import { amendedOverdraft, pack, passOverdraft } from '@/content/A/A31.pack';
import { templates } from '@/generators/A/A31';
import { packSuite } from './C01.suite';
import { buildQuestion } from '@/generators/api';
import { BANK_LOW } from '@/generators/A/A31.items';
import { makeRng } from '@/generators/rng';

describe('A31 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example', () => {
    expect(amendedOverdraft).toBe(24_000 + 12_200 - 6500 - 300);
    expect(passOverdraft).toBe(29_400 - 9000 + 14_000 + 2500);
  });

  it('from an overdraft in the pass book back to the cash book', () => {
    const q = pack.handwritten.find((x) => x.prompt.text.startsWith('The pass book shows an **overdraft**'))!;
    const [pass, out, wait, charges] = [...q.prompt.text.matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number(m[1]!.replace(/,/g, ''))) as [number, number, number, number];
    // Money of the firm is above zero.
    const before = -pass - out + wait + charges;
    expect(q.kind === 'mcq' && q.options.find((o) => o.id === q.answer)?.text).toBe(`An overdraft of ₹ ${(-before).toLocaleString('en-IN')}`);
  });

  it('a cheque still in the office has one stated treatment in every question', () => {
    for (const make of BANK_LOW) {
      const { kind, text } = make(makeRng('1'));
      if (kind === 'box') expect(text).toContain('The firm lets the entry stand.');
    }
    const words = templates.filter((t) => t.id === 'A31.where-does-it-go').flatMap((t) => Array.from({ length: 200 }, (_, i) => buildQuestion(t, i + 1).question.prompt.text));
    const early = words.filter((x) => x.includes('taken to the bank on 1 April'));
    expect(early.length).toBeGreaterThan(0);
    for (const x of early) expect(x).toContain('The firm lets the entry stand.');
  });

  it('the rule of the float names the advances', () => {
    const t = templates.find((x) => x.id === 'A31.true-petty-cash')!;
    const said = Array.from({ length: 200 }, (_, i) => JSON.stringify(buildQuestion(t, i + 1).question)).join('\n');
    expect(said).toContain('cash, vouchers and unsettled advances together equal the float');
    expect(said).not.toContain('cash and vouchers together always');
  });
});
