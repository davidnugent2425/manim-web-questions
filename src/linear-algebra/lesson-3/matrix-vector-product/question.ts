// MultipleChoiceQuestion — the lesson-3 "expand a matrix-vector product" item. Pure data:
// the host renders the options and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$1\\begin{bmatrix}4 \\\\ 2\\end{bmatrix} + 2\\begin{bmatrix}3 \\\\ 2\\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$2\\begin{bmatrix}4 \\\\ 2\\end{bmatrix} + 1\\begin{bmatrix}3 \\\\ 2\\end{bmatrix}$',
    isCorrect: false,
  },
  {
    text: '$1\\begin{bmatrix}4 & 3\\end{bmatrix} + 2\\begin{bmatrix}2 & 2\\end{bmatrix}$',
    isCorrect: false,
  },
  {
    text: '$2\\begin{bmatrix}4 & 3\\end{bmatrix} + 1\\begin{bmatrix}2 & 2\\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const matrixVectorProduct = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-3/matrix-vector-product',
  title: 'Expanding a matrix-vector product',
  prompt:
    'Which of the following equals $\\begin{bmatrix}4 & 3 \\\\ 2 & 2 \\end{bmatrix}\\begin{bmatrix}1 \\\\ 2\\end{bmatrix}$?',
  explanation: {
    kind: 'text',
    // One derivation over three lines: `\phantom` of the left-hand side indents the
    // continuations, so each `+` and `=` lines up under the first line's `=`.
    text: [
      '$\\begin{bmatrix}4 & 3 \\\\ 2 & 2 \\end{bmatrix}\\begin{bmatrix}1 \\\\ 2\\end{bmatrix} = 1 (\\text{Transformed } \\hat{\\imath}) \\\\ \\phantom{\\begin{bmatrix}4 & 3 \\\\ 2 & 2 \\end{bmatrix}\\begin{bmatrix}1 \\\\ 2\\end{bmatrix} =}+ 2 (\\text{Transformed } \\hat{\\jmath})$',
      '$\\phantom{\\begin{bmatrix}4 & 3 \\\\ 2 & 2 \\end{bmatrix}\\begin{bmatrix}1 \\\\ 2\\end{bmatrix}} = 1 \\begin{bmatrix}4 \\\\ 2\\end{bmatrix} + 2 \\begin{bmatrix}3 \\\\ 2\\end{bmatrix}$',
    ].join('\n\n'),
  },
  options,
});
