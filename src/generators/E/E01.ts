/**
 * E01 Nature and scope of economics: question templates, all four-option MCQs as in the Paper 4 exam. The topic is
 * theory only, so they are built from banks of statements, scenes and items to sort. The templates live in
 * helper files by concept; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import * as meaning from './E01.meaning';
import * as words from './E01.words';

export const templates: Template[] = [
  // easy
  words.wantSortTemplate,
  meaning.microOrMacroTemplate,
  meaning.positiveOrNormativeTemplate,
  words.scienceSortTemplate,
  words.definitionTemplate,
  words.partTemplate,
  // medium
  words.choiceTemplate,
  meaning.microMacroStatementTemplate,
  meaning.positiveNormativeStatementTemplate,
  words.definitionFactsTemplate,
  words.partSpotTemplate,
  words.methodSortTemplate,
  words.methodFactsTemplate,
  // complex
  meaning.gridClassifyTemplate,
  words.scienceTwoTemplate,
  words.definitionPairTemplate,
  words.partPairTemplate,
  words.methodTwoTemplate,
] as Template[];
