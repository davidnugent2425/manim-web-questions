// MatchingQuestion — the lesson-2 "key terms" item. Pure data: the host renders the
// pairing widget and grades all-or-nothing against `matchPairs`. No renderer lives here.
import { defineQuestion } from '@/lib/question';

/** The correct pairing (left -> right), transcribed from the source question data. */
const matchPairs = [
  {
    left: 'Span',
    right:
      'The set of vectors which can be produced by linear combinations of an initial set of vectors',
  },
  {
    left: 'Basis vectors',
    right: 'Vectors which can be linearly combined to produce any vector in the system',
  },
  {
    left: 'Scalar',
    right:
      'A number that can stretch, squish, and/or reverse the direction of a vector when they are multiplied together',
  },
  { left: 'Linear combination', right: 'A sum of scaled vectors' },
] as const;

/** The `MatchingQuestion`, addressable by the shell/catalog. */
export const keyTerms = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-2/key-terms',
  title: 'Key terms',
  prompt: 'Match the key terms with their descriptions',
  matchPairs,
});
