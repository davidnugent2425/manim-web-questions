import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$1\\text{D} \\to 2\\text{D}$', isCorrect: true },
  { text: '$2\\text{D} \\to 1\\text{D}$', isCorrect: false },
] as const;

export const dimensionChangeOfAColumnVector = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-8/dimension-change-of-a-column-vector',
  title: 'The dimension change of a column vector',
  prompt: [
    'What dimension change does this transformation perform?',
    '$\\begin{bmatrix} 2 \\\\ 4 \\end{bmatrix}$',
  ].join('\n\n'),
  explanation: {
    kind: 'text',
    text: [
      'The dimension of the input space is determined by the number of columns in the matrix, while the dimension of the output space is determined by the number of rows.',
      'This matrix has 1 column and 2 rows, meaning it takes a 1D input and produces a 2D output.',
    ].join('\n\n'),
  },
  options,
});
