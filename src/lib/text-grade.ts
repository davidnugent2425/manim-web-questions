// Pure grading for the host's data-rendered text questions (multiple-choice and
// matching). Verdicts are computed here from content data and returned as the same
// structured GradeResult the interactive scenes produce; presentation is the caller's
// job. These questions carry no renderer, so the host (not a module) calls this.
import type { GradeResult, MatchingQuestion, MultipleChoiceQuestion } from './question';

/** One verdict wording for every text question: "Correct!", or "Not quite." plus an
 * optional hint at what a complete answer looks like. */
const verdict = (ok: boolean, hint?: string): GradeResult => ({
  ok,
  feedback: ok ? ['Correct!'] : hint ? ['Not quite.', hint] : ['Not quite.'],
});

/** Grade a single-selection answer against the option data. `selected` is the chosen
 * option index, or null when nothing has been picked. */
export const gradeMultipleChoice = (
  selected: number | null,
  options: MultipleChoiceQuestion['options'],
): GradeResult => {
  return verdict(selected !== null && options[selected].isCorrect);
};

/** Grade a "select all that apply" answer against the option data. `selected` is the set of
 * chosen option indexes (order-insensitive); it must equal the set of correct options exactly,
 * so a partial selection or one containing a wrong option is not accepted. */
export const gradeMultiSelect = (
  selected: readonly number[],
  options: MultipleChoiceQuestion['options'],
): GradeResult => {
  const chosen = new Set(selected);
  return verdict(
    options.every((option, i) => option.isCorrect === chosen.has(i)),
    'Select every correct option, and no others.',
  );
};

/** Grade a matching answer against the correct pairing in the data. `selection` maps each
 * left-column index to the chosen right-column text. Matching is all-or-nothing: every
 * chosen right must equal the correct pairing. */
export const gradeMatching = (
  selection: Record<number, string>,
  matchPairs: MatchingQuestion['matchPairs'],
): GradeResult => {
  return verdict(
    matchPairs.every((pair, i) => selection[i] === pair.right),
    'Every pair must match exactly.',
  );
};
