// MatchingQuestion — the lesson-2 "what does each span look like" item. Pure data: the
// host renders the pairing widget (tiles render markdown + LaTeX, so a pair of column
// vectors reads as maths) and grades all-or-nothing against `matchPairs`.
import { defineQuestion } from '@/lib/question';

/** The correct pairing (left -> right), transcribed from the source question data. */
const matchPairs = [
  {
    left: '$\\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$ and $\\begin{bmatrix} 6 \\\\ 3 \\end{bmatrix}$',
    right: 'A line',
  },
  {
    left: '$\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$ and $\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$',
    right: 'A point',
  },
  {
    left: '$\\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$ and $\\begin{bmatrix} 6 \\\\ 4 \\end{bmatrix}$',
    right: 'An infinite 2D plane',
  },
] as const;

/** The `MatchingQuestion`, addressable by the shell/catalog. */
export const spanShapes = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-2/span-shapes',
  title: 'What each span looks like',
  prompt: 'Match each pair of vectors with the description of what their span looks like',
  explanation: {
    kind: 'text',
    text: [
      '$\\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$ and $\\begin{bmatrix} 6 \\\\ 3 \\end{bmatrix}$ span **a line**: they are co-linear, so every linear combination of them lands on that same line.',
      '$\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$ and $\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$ span **a point**: any linear combination of two zero vectors is the zero vector.',
      '$\\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$ and $\\begin{bmatrix} 6 \\\\ 4 \\end{bmatrix}$ span **an infinite 2D plane**: they are linearly independent, so combining them reaches every vector in the plane.',
    ].join('\n\n'),
  },
  matchPairs,
});
