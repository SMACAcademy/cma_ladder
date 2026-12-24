import type { CourseId, RichText } from '@/content/types';
import type { Rng } from '@/generators/rng';

/**
 * The Answer Desk: written questions of the Intermediate and Final papers, answered on paper against the clock, then
 * checked figure by figure and marked by the learner with a step guide. A unit is worth 7 marks, half of an exam
 * question, or 14, a whole one.
 */
export interface Checkpoint {
  id: string;
  /** What the figure is, as it would be labelled in the answer: "Cost per completed unit". */
  label: string;
  unit: 'rupees' | 'units' | 'percent' | 'plain';
  value: number;
  /** How far off a typed figure may be through rounding. */
  tolerance: number;
  /** Where to look in the working when this is the first figure to go wrong. */
  look: string;
  /**
   * What this figure becomes when it is worked correctly from the learner's own earlier figures, for one that builds on
   * them. `own` holds a value for every earlier checkpoint: the typed one, or the right one where nothing was typed.
   */
  fromOwn?: (own: Readonly<Record<string, number>>) => number;
}

export interface GuideStep {
  /** What earns the mark, checkable by eye against one's own paper. */
  text: string;
  marks: 0.5 | 1 | 2;
}

/** One question with its figures, ready to answer. */
export interface DeskSheet {
  prompt: RichText;
  /** Every method, rate and rounding the answer depends on. */
  conventions: string[];
  /** 3 to 6 figures in working order. A theory unit has none. */
  checkpoints: Checkpoint[];
  /** The full answer in exam form: working notes, then accounts or statements. */
  answer: RichText[];
  /** Adds up to the unit's marks. */
  guide: GuideStep[];
  /** What examiners' marks are usually lost on here, in our words. */
  watch: string[];
}

export interface DeskUnit {
  /** `<topicId>.d<n>`, permanent. */
  id: string;
  paperId: CourseId;
  topicId: string;
  title: string;
  /** What the learner has to produce, in one line. */
  asks: string;
  marks: 7 | 14;
  /** 180 minutes for 100 marks, so 7 marks have about 12½ and 14 have 25. */
  minutes: number;
  version: number;
  /** Null rejects an awkward set of numbers; the next attempt draws again. */
  build(rng: Rng): DeskSheet | null;
  /** An independent recomputation from the printed question. */
  verify(sheet: DeskSheet): boolean;
}
