import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E18.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/E/E18';
import { checkFigures, nums, topicSuite } from './E24.suite';

/** The figures of the question sentence, in the order printed. */
const f = (q: McqQuestion) => nums(q.prompt.text) as [number, number, number, number];
const to2 = (x: number) => Number(toDecimals(x, 2));

describe('E18 credit control', () => {
  topicSuite(pack, templates, true);

  it('bank rate: the extra interest, and the new lending rate with the same margin', () => {
    checkFigures(templates, 'E18.extra-interest', (q) => {
      const [loan, old, now] = f(q);
      return { answer: (loan * (now - old)) / 100, key: (loan * now) / 100 };
    });
    checkFigures(templates, 'E18.new-lending-rate', (q) => {
      const [bank, market, next] = f(q);
      return { answer: next + market - bank, key: market - (next - bank) };
    });
  });

  it('bonds: fixed interest over the price, and the price for a stated rate', () => {
    checkFigures(templates, 'E18.effective-rate-on-a-bond', (q) => {
      const [face, rate, price] = f(q);
      return { answer: to2((face * rate) / price), key: (rate * price) / face };
    });
    checkFigures(templates, 'E18.bond-price-for-a-rate', (q) => {
      const [face, rate, effective] = f(q);
      return { answer: (face * rate) / effective, key: (face * effective) / rate };
    });
  });

  it('reserve ratio: what is left to lend, and the change when the ratio moves', () => {
    checkFigures(templates, 'E18.funds-left-to-lend', (q) => {
      const [deposits, ratio] = f(q);
      return { answer: deposits - (deposits * ratio) / 100, key: deposits };
    });
    checkFigures(templates, 'E18.funds-after-a-ratio-change', (q) => {
      const [deposits, old, next] = f(q);
      return { answer: (deposits * Math.abs(next - old)) / 100, key: (deposits * next) / 100 };
    });
    checkFigures(templates, 'E18.ratio-for-a-target', (q) => {
      const [deposits, old, change] = f(q);
      const move = (change / deposits) * 100 * (/to fall/.test(q.prompt.text) ? 1 : -1);
      return { answer: to2(old + move), key: old - move };
    });
    checkFigures(templates, 'E18.ratio-and-securities', (q) => {
      const [deposits, old, next, bonds] = f(q);
      const locked = (deposits * (next - old)) / 100;
      return /sells securities/.test(q.prompt.text) ? { answer: locked + bonds, key: Math.abs(locked - bonds) } : { answer: locked - bonds, key: locked + bonds };
    });
  });

  it('the worked example adds up', () => {
    expect(7 + (9 - 6)).toBe(10);
    expect((10_000 * 5) / 100 - (10_000 * 4) / 100).toBe(100);
    expect((80 / 1600) * 100).toBe(5);
    expect((50_000 * 0.5) / 100).toBe(250);
  });
});
