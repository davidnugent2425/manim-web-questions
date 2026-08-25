// MatchingQuestion — the chapter-1 "three characters" item. Pure data: the host renders
// the pairing widget and grades all-or-nothing against `matchPairs`. No renderer lives
// here (interactivity is the only thing a question module carries, and only when custom).
import { defineQuestion } from '@/lib/question';

/** The correct pairing (left -> right), transcribed from the source question data. */
const matchPairs = [
  { left: 'Physics student', right: 'Arrows in space, defined by length and direction' },
  { left: 'Computer science student', right: 'Ordered lists of numbers' },
  {
    left: 'Mathematician',
    right: 'Anything that is apt for vector addition and multiplication',
  },
] as const;

/** The `MatchingQuestion`, addressable by the shell/catalog. */
export const matching = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/chapter-1/matching',
  title: 'How different fields view vectors',
  prompt:
    'To illustrate multiple ways of thinking about vectors, the video introduces three hypothetical characters. Match the characters with the ways of thinking about vectors.',
  matchPairs,
});
