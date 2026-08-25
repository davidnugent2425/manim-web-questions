// Pure grading for the host's data-rendered text questions (multiple-choice and
// matching). Verdicts are computed here from content data and returned as the same
// structured GradeResult the interactive scenes produce; presentation is the caller's
// job. These questions carry no renderer, so the host (not a module) calls this.
import type { GradeResult, MatchingQuestion, MultipleChoiceQuestion } from './question';

/** Grade a single-selection answer against the option data. `selected` is the chosen
 * option index, or null when nothing has been picked. */
export const gradeMultipleChoice = (
  selected: number | null,
  options: MultipleChoiceQuestion['options'],
): GradeResult => {
  const ok = selected !== null && options[selected].isCorrect;
  return { ok, feedback: ok ? ['Correct!'] : ['Not quite.'] };
};

/** Grade a matching answer against the correct pairing in the data. `selection` maps each
 * left-column index to the chosen right-column text. Matching is all-or-nothing: every
 * chosen right must equal the correct pairing. */
export const gradeMatching = (
  selection: Record<number, string>,
  matchPairs: MatchingQuestion['matchPairs'],
): GradeResult => {
  const ok = matchPairs.every((pair, i) => selection[i] === pair.right);
  return {
    ok,
    feedback: ok ? ['Correct!'] : ['Not quite.', 'Every pair must match exactly.'],
  };
};
