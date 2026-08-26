import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$2\\text{D} \\to 3\\text{D}$', isCorrect: false },
  { text: '$3\\text{D} \\to 2\\text{D}$', isCorrect: true },
] as const;

export const dimensionChangeOfAMatrix = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-8/dimension-change-of-a-matrix',
  title: 'The dimension change of a matrix',
  prompt: [
    'What dimension change does this transformation perform?',
    '$\\begin{bmatrix} 1 & 3 & 2 \\\\ 4 & 2 & 5 \\end{bmatrix}$',
  ].join('\n\n'),
  explanation: {
    kind: 'text',
    text: [
      'The dimension of the input space is determined by the number of columns in the matrix, while the dimension of the output space is determined by the number of rows.',
      'This matrix has 3 columns and 2 rows, meaning it takes a 3D input and produces a 2D output.',
    ].join('\n\n'),
  },
  options,
});
