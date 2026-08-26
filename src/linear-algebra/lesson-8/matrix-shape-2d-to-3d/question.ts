import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} ? & ? \\\\ ? & ? \\\\ ? & ? \\end{bmatrix}$',
    isCorrect: true,
  },
  { text: '$\\begin{bmatrix} ? & ? \\\\ ? & ? \\end{bmatrix}$', isCorrect: false },
  {
    text: '$\\begin{bmatrix} ? & ? & ? \\\\ ? & ? & ? \\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

export const matrixShape2dTo3d = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-8/matrix-shape-2d-to-3d',
  title: 'The shape of a 2D to 3D transformation',
  prompt:
    'A transformation converts a 2D space into a 3D space. What does its transformation matrix look like?',
  explanation: {
    kind: 'text',
    text: [
      'The number of columns in a transformation matrix corresponds to the dimension of the input space, while the number of rows corresponds to the dimension of the output space.',
      'For a 2D to 3D transformation, we need:',
      ['- 2 columns (for 2D input)', '- 3 rows (for 3D output)'].join('\n'),
      'This results in a 3x2 matrix, which matches $\\begin{bmatrix} ? & ? \\\\ ? & ? \\\\ ? & ? \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  options,
});
