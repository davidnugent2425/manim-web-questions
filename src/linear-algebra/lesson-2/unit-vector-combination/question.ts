// MultipleChoiceQuestion — the lesson-2 "vector as a combination of the unit vectors"
// item. Pure data: the host renders the options and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$5\\hat{\\imath} - 3\\hat{\\jmath}$', isCorrect: true },
  { text: '$-3\\hat{\\imath} + 5\\hat{\\jmath}$', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const unitVectorCombination = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-2/unit-vector-combination',
  title: 'A vector as a combination of the unit vectors',
  prompt:
    'Which of the following equals the vector $\\begin{bmatrix} 5 \\\\ -3 \\end{bmatrix}$, where $\\hat{\\imath} = \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$ and $\\hat{\\jmath} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$?',
  explanation: {
    kind: 'text',
    text: [
      '$5 \\hat{\\imath} = 5 \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 0 \\end{bmatrix}$',
      '$-3 \\hat{\\jmath} = -3 \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ -3 \\end{bmatrix}$',
      'Adding these gives:',
      '$\\begin{bmatrix} 5 \\\\ 0 \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ -3 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ -3 \\end{bmatrix}$',
    ].join('\n\n'),
  },
  options,
});
